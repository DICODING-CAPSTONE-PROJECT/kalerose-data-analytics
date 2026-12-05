import { useState, type FormEvent } from "react";
import { categories, idr, prices, type Photo, type Product } from "./model";
import { Modal, problem, Status } from "./controls";

const blank = (): Product => ({ id: "", name: "", category: categories[0], description: "", priceType: "fixed", price: null, priceNote: "", variants: [], images: [], available: true, publication: "draft", created: "", updated: "" });

async function readPhoto(file: File): Promise<Photo> {
  if (!file.size || file.size > 3 * 1024 * 1024) throw new Error("Pilih foto dengan ukuran maksimal 3 MB.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte);
  const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const webp = String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (!((png && file.type === "image/png") || (jpeg && file.type === "image/jpeg") || (webp && file.type === "image/webp"))) {
    throw new Error("Gunakan foto PNG, JPEG, atau WebP yang valid.");
  }
  const image = await createImageBitmap(file).catch(() => { throw new Error("Isi foto tidak dapat dibaca."); });
  const tooLarge = image.width * image.height > 16_000_000;
  image.close();
  if (tooLarge) throw new Error("Dimensi foto terlalu besar. Pilih foto hingga 16 megapiksel.");
  const url = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Foto belum berhasil dibaca."));
    reader.readAsDataURL(file);
  });
  return { id: crypto.randomUUID(), label: "Foto latihan", url };
}

export function ProductManager({ products, save, startAdd }: { products: Product[]; save: (product: Product) => void; startAdd: boolean }) {
  const [draft, setDraft] = useState<Product | null>(() => startAdd ? blank() : null);
  const [view, setView] = useState<"table" | "grid">("table");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [includeArchived, setIncludeArchived] = useState(false);
  const [archive, setArchive] = useState<Product | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const visible = products.filter(product => (includeArchived || product.publication !== "archived")
    && (!category || product.category === category) && (product.name + " " + product.id).toLowerCase().includes(query.trim().toLowerCase()));

  const openEditor = (product: Product) => { setError(""); setMessage(""); setDraft(product); };
  function submit(product: Product) {
    save(product);
    setDraft(null); setArchive(null); setError(""); setMessage("Produk tersimpan untuk sesi simulasi ini.");
  }
  const actions = (product: Product) => <div className="store-actions">
    <button type="button" className="text-button" onClick={() => openEditor(product)}>{product.publication === "archived" ? "Lihat detail" : "Lihat dan edit"}</button>
    {product.publication !== "archived" && <button type="button" className="text-button" onClick={() => { setError(""); setArchive(product); }}>Arsipkan</button>}
  </div>;

  return <section className="panel store-panel" aria-label="Produk operasional simulasi">
    <div className="panel-heading"><div><h2>Produk operasional simulasi</h2><p>Data latihan ada di sini. Katalog Kalerose yang tervalidasi tersedia di bawah.</p></div>
      <button type="button" className="guide-primary" onClick={() => openEditor(blank())}>Tambah produk</button></div>
    <div className="store-fields">
      <label>Cari produk<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>Kategori<select value={category} onChange={event => setCategory(event.target.value)}><option value="">Semua kategori</option>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Tampilan<select value={view} onChange={event => setView(event.target.value === "grid" ? "grid" : "table")}><option value="table">Tabel</option><option value="grid">Kartu</option></select></label>
      <label className="store-check"><input type="checkbox" checked={includeArchived} onChange={event => setIncludeArchived(event.target.checked)} /> Tampilkan arsip</label>
    </div>
    {!visible.length && <p role="status">Tidak ada produk yang sesuai. Ubah pencarian atau kategori.</p>}
    {view === "table" && visible.length > 0 && <div className="directory-table" tabIndex={0} role="region" aria-label="Daftar produk simulasi">
      <table><thead><tr><th>Produk</th><th>Kategori</th><th>Harga</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>
      {visible.map(product => <tr key={product.id}><th scope="row">{product.name}</th><td>{product.category}</td><td>{product.price === null ? prices[product.priceType] : idr(product.price)}</td>
        <td>{product.publication === "archived" ? "Arsip" : product.publication === "draft" ? "Draf" : product.available ? "Tersedia" : "Tidak tersedia"}</td><td>{actions(product)}</td></tr>)}
      </tbody></table></div>}
    {view === "grid" && <div className="store-grid">{visible.map(product => <article className="panel" key={product.id}>
      {product.images[0] && <img className="store-photo" src={product.images[0].url} alt={product.images[0].label} />}
      <h3>{product.name}</h3><p>{product.category} · {product.price === null ? prices[product.priceType] : idr(product.price)}</p>{actions(product)}
    </article>)}</div>}
    <Status message={message} />
    {draft && <ProductEditor initial={draft} close={() => setDraft(null)} submit={submit} />}
    {archive && <Modal title="Arsipkan produk?" close={() => setArchive(null)}>
      <p>{archive.name} akan hilang dari pilihan kasir. Nama dan harga yang sudah tersimpan pada pesanan tetap tersedia.</p>
      <Status error={error} />
      <button type="button" className="guide-primary mt-3" onClick={() => {
        try { submit({ ...archive, publication: "archived" }); setMessage("Produk diarsipkan untuk sesi simulasi ini."); }
        catch (cause) { setError(problem(cause)); }
      }}>Konfirmasi arsip</button>
    </Modal>}
  </section>;
}

function ProductEditor({ initial, close, submit }: { initial: Product; close: () => void; submit: (product: Product) => void }) {
  const [product, setProduct] = useState(initial);
  const [variant, setVariant] = useState("");
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const archived = product.publication === "archived";
  const set = <K extends keyof Product>(key: K, value: Product[K]) => setProduct(current => ({ ...current, [key]: value }));
  function onSubmit(event: FormEvent) {
    event.preventDefault();
    try { submit(product); } catch (cause) { setError(problem(cause)); }
  }

  return <Modal title={archived ? "Detail produk arsip" : product.id ? "Edit produk" : "Tambah produk"} close={close}>
    {product.id && <p>ID {product.id} · Diperbarui {new Date(product.updated).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</p>}
    <form onSubmit={onSubmit} className="store-panel">
      <fieldset disabled={archived || reading} className="store-fields">
        <label>Nama produk<input required maxLength={150} value={product.name} onChange={e => set("name", e.target.value)} /></label>
        <label>Kategori<select value={product.category} onChange={e => set("category", e.target.value as Product["category"])}>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
        <label>Deskripsi<textarea value={product.description} maxLength={500} onChange={e => set("description", e.target.value)} /></label>
        <label>Jenis harga<select value={product.priceType} onChange={e => {
          const priceType = e.target.value as Product["priceType"];
          setProduct(row => ({ ...row, priceType, price: priceType === "fixed" ? row.price : null }));
        }}>{Object.entries(prices).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>
        {product.priceType === "fixed" && <label>Harga tetap (Rp)<input required type="number" step="1" min="0" max="2147483647" value={product.price ?? ""} onChange={e => set("price", e.target.value === "" ? null : e.target.valueAsNumber)} /></label>}
        <label>Catatan harga<input maxLength={200} value={product.priceNote} onChange={e => set("priceNote", e.target.value)} /></label>
        <label>Status publikasi<select value={product.publication} onChange={e => set("publication", e.target.value as Product["publication"])}><option value="draft">Draf</option><option value="published">Aktif untuk kasir simulasi</option>{archived && <option value="archived">Arsip</option>}</select></label>
        <label className="store-check"><input type="checkbox" checked={product.available} onChange={e => set("available", e.target.checked)} /> Tersedia secara manual</label>
      </fieldset>
      <div className="store-fields"><label>Nama varian<input disabled={archived} value={variant} onChange={e => setVariant(e.target.value)} maxLength={80} placeholder="Contoh Reguler" /></label>
        <button type="button" className="text-button" disabled={archived || !variant.trim()} onClick={() => { set("variants", [...product.variants, { id: crypto.randomUUID(), name: variant.trim() }]); setVariant(""); }}>Tambah varian</button></div>
      <ul>{product.variants.map(v => <li key={v.id}>{v.name} {!archived && <button type="button" className="text-button" onClick={() => set("variants", product.variants.filter(row => row.id !== v.id))}>Hapus varian {v.name}</button>}</li>)}</ul>
      <div className="store-fields"><label>Pratinjau foto sintetis<input disabled={archived || reading || product.images.length >= 4} type="file" accept="image/png,image/jpeg,image/webp" onChange={async e => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        setReading(true); setError(""); setMessage("Memeriksa foto…");
        try { const photo = await readPhoto(file); setProduct(current => ({ ...current, images: [...current.images, photo] })); setMessage("Pratinjau siap. Foto hanya ada di sesi ini."); }
        catch (cause) { setError(problem(cause)); setMessage(""); }
        finally { setReading(false); }
      }} /></label></div>
      <p>Gunakan aset sintetis. Maksimal empat foto, 3 MB per foto. Foto pertama adalah foto utama.</p>
      <div className="store-grid">{product.images.map((photo, index) => <div key={photo.id}>
        <img className="store-photo" src={photo.url} alt={index === 0 ? "Foto utama simulasi" : "Foto galeri simulasi"} />
        {!archived && <div className="store-actions">
          {index > 0 && <button className="text-button" type="button" onClick={() => set("images", [photo, ...product.images.filter(row => row.id !== photo.id)])}>Jadikan utama</button>}
          <button className="text-button" type="button" onClick={() => set("images", product.images.filter(row => row.id !== photo.id))}>Hapus foto</button>
        </div>}
      </div>)}</div>
      <Status error={error} message={message} />
      {!archived && <button type="submit" className="guide-primary" disabled={reading}>Simpan produk simulasi</button>}
    </form>
  </Modal>;
}
