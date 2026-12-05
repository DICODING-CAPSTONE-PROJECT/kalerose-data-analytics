import { calculateMoneyBouquet } from "@/services/catalog-business";
import { useCatalogData } from "@/hooks/useCatalogData";
import { useRef, useState } from "react";
import { categories, emptyDraft, idr, prices, quoteOrder, type Draft, type LineInput, type Order, type Product, type Quote } from "./model";
import { Modal, problem, Status } from "./controls";
import { Receipt } from "./receipt";

export function Pos({ products, save }: { products: Product[]; save: (draft: Draft, key: string, quote: Quote) => Order }) {
  const [draft, setDraft] = useState(emptyDraft);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<string | null>(null);
  const submitting = useRef(false);
  const visible = products.filter(product => product.available && product.publication === "published"
    && (!category || product.category === category) && (product.name + " " + product.id).toLowerCase().includes(query.trim().toLowerCase()));
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    request.current = null;
    setDraft(current => ({ ...current, [key]: value }));
  };
  const changeLine = (index: number, patch: Partial<LineInput>) => set("lines", draft.lines.map((line, i) => i === index ? { ...line, ...patch } : line));

  function review() {
    try { setQuote(quoteOrder(draft, products)); request.current ??= crypto.randomUUID(); setError(""); }
    catch (cause) { setError(problem(cause)); }
  }

  async function confirm() {
    if (!quote || !request.current || submitting.current) return;
    submitting.current = true;
    setBusy(true); setError("");
    try {
      const saved = await Promise.resolve().then(() => save(draft, request.current!, quote));
      setOrder(saved); setQuote(null); setDraft(emptyDraft()); request.current = null;
    } catch (cause) { setError(problem(cause) + " Keranjang tetap tersedia. Periksa pesanan dan coba lagi."); }
    finally { submitting.current = false; setBusy(false); }
  }

  return <section className="panel store-panel">
    <h2>Pesanan baru</h2>
    <p>Gunakan data rekaan selama latihan. Setiap bagian dapat diperiksa kembali sebelum menyimpan.</p>
    <section className="store-panel" aria-label="Informasi pesanan">
      <h3>1. Isi informasi pesanan</h3>
      <div className="store-fields">
        <label>Nama pelanggan (opsional)<input value={draft.customer} maxLength={100} onChange={e => set("customer", e.target.value)} /></label>
        <label>Kontak rekaan (opsional)<input value={draft.contact} maxLength={40} onChange={e => set("contact", e.target.value)} /></label>
        <label>Tanggal pesanan (WIB)<input type="date" value={draft.date} onChange={e => set("date", e.target.value)} /></label>
        <label>Kanal pesanan<select value={draft.channel} onChange={e => set("channel", e.target.value as Draft["channel"])}><option>Toko</option><option>WhatsApp</option></select></label>
        <label>Terima pesanan<select value={draft.fulfillment} onChange={e => {
          const fulfillment = e.target.value as Draft["fulfillment"];
          request.current = null; setDraft(row => ({ ...row, fulfillment, shipping: fulfillment === "Ambil sendiri" ? 0 : row.shipping }));
        }}><option>Ambil sendiri</option><option>Kirim</option></select></label>
        <label>Catatan (opsional)<textarea maxLength={500} value={draft.notes} onChange={e => set("notes", e.target.value)} /></label>
      </div>
    </section>
    <section className="store-panel" aria-label="Pilihan produk">
      <h3>2. Tambah produk</h3>
      <div className="store-fields">
        <label>Cari produk kasir<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
        <label>Kategori produk<select value={category} onChange={e => setCategory(e.target.value)}><option value="">Semua kategori</option>{categories.map(row => <option key={row}>{row}</option>)}</select></label>
      </div>
      <div className="store-grid">{visible.map(product => <article className="panel" key={product.id}>
        {product.images[0] && <img className="store-photo" src={product.images[0].url} alt="Foto produk simulasi" />}
        <h4>{product.name}</h4><p>{product.price === null ? prices[product.priceType] : idr(product.price)}</p>
        <button type="button" className="text-button" aria-label={`Tambah ${product.name}`} onClick={() => set("lines", [...draft.lines,
          { productId: product.id, variantId: "", quantity: 1, custom: null, reason: "" }])}>Tambah ke keranjang</button>
      </article>)}</div>
      {!visible.length && <p role="status">Produk belum ditemukan. Ubah pencarian atau kategori, atau periksa status produk.</p>}
      {draft.lines.map((line, index) => {
        const product = products.find(row => row.id === line.productId);
        return <fieldset className="panel store-fields" key={index}>
          <legend>{product?.name ?? "Produk tidak tersedia"} · Baris {index + 1}</legend>
          {!!product?.variants.length && <label>Varian<select value={line.variantId} onChange={e => changeLine(index, { variantId: e.target.value })}><option value="">Pilih varian</option>{product.variants.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>}
          <label>Jumlah<input type="number" min="1" max="999" step="1" value={Number.isFinite(line.quantity) ? line.quantity : ""} onChange={e => changeLine(index, { quantity: e.target.valueAsNumber })} /></label>
          {product?.category === "Money Bouquet" && product.priceType !== "fixed" && <UseBouquetPrice apply={value => changeLine(index, { custom: value })} />}
          {product && product.priceType !== "fixed" && <>
            <label>Harga disepakati (Rp)<input type="number" min="1" step="1" value={line.custom ?? ""} onChange={e => changeLine(index, { custom: e.target.value === "" ? null : e.target.valueAsNumber })} /></label>
            <label>Alasan harga khusus<input value={line.reason} maxLength={150} onChange={e => changeLine(index, { reason: e.target.value })} /></label>
          </>}
          <button className="text-button" type="button" onClick={() => set("lines", draft.lines.filter((_, i) => i !== index))}>Hapus baris {index + 1}</button>
        </fieldset>;
      })}
      <details className="guide-details"><summary>Buket Uang dan layanan tambahan</summary>
        <p>Periksa kalkulator Buket Uang dan ketentuan tambahan di <a className="text-button" href="#catalog">Manajemen Produk</a>. Untuk latihan, gunakan produk simulasi dengan harga khusus dan catat alasan. Harga tambahan kandidat memerlukan konfirmasi sebelum dipakai pada pesanan nyata.</p>
      </details>
    </section>
    <section className="store-panel" aria-label="Biaya dan pembayaran">
      <h3>3. Isi biaya dan pembayaran</h3>
      <div className="store-fields">
        {draft.fulfillment === "Kirim" && <label>Ongkir (Rp)<input type="number" min="0" step="1" value={Number.isFinite(draft.shipping) ? draft.shipping : ""} onChange={e => set("shipping", e.target.valueAsNumber)} /></label>}
        <label>Diskon simulasi (Rp)<input type="number" min="0" step="1" value={Number.isFinite(draft.discount) ? draft.discount : ""} onChange={e => set("discount", e.target.valueAsNumber)} /></label>
        {draft.discount > 0 && <label>Alasan diskon<input value={draft.discountReason} maxLength={150} onChange={e => set("discountReason", e.target.value)} /></label>}
        <label>Metode pembayaran<select value={draft.method} onChange={e => {
          const method = e.target.value as Draft["method"];
          request.current = null; setDraft(row => ({ ...row, method, payment: "pending", cash: 0, paymentReference: "" }));
        }}><option>Tunai</option><option>QRIS</option><option>Transfer</option></select></label>
        <label>Status pembayaran<select value={draft.payment} onChange={e => set("payment", e.target.value as Draft["payment"])}><option value="pending">Belum dibayar</option><option value="paid">Konfirmasi lunas dalam simulasi</option></select></label>
        {draft.payment === "paid" && (draft.method === "Tunai" ?
          <label>Uang diterima (Rp)<input type="number" min="0" step="1" value={Number.isFinite(draft.cash) ? draft.cash : ""} onChange={e => set("cash", e.target.valueAsNumber)} /></label> :
          <label>Referensi pembayaran rekaan<input maxLength={100} value={draft.paymentReference} onChange={e => set("paymentReference", e.target.value)} /></label>)}
      </div>
      <p>Memilih QRIS atau Transfer tetap memerlukan konfirmasi pembayaran terpisah.</p>
    </section>
    <Status error={!quote ? error : undefined} />
    <button className="guide-primary" type="button" onClick={review}>Periksa pesanan</button>
    {quote && <Modal title="4. Periksa sebelum menyimpan" close={() => { if (!busy) setQuote(null); }}>
      <p>{draft.date} · {draft.fulfillment} · {draft.method} · {draft.payment === "paid" ? "Lunas dalam simulasi" : "Belum dibayar"}</p>
      <ul>{quote.items.map((item, index) => <li key={index}>{item.name}{item.variant && " · " + item.variant} × {item.quantity} · {idr(item.subtotal)}</li>)}</ul>
      <p>Subtotal produk {idr(quote.subtotal - quote.addOns)} · Tambahan {idr(quote.addOns)} · Ongkir {idr(draft.shipping)} · Diskon {idr(draft.discount)}</p>
      <p><strong>Total {idr(quote.total)}</strong>{quote.change !== null && " · Kembalian " + idr(quote.change)}</p>
      <Status error={error} />
      <button type="button" className="guide-primary mt-3" disabled={busy} onClick={() => void confirm()}>{busy ? "Menyimpan…" : "Simpan pesanan simulasi"}</button>
    </Modal>}
    {order && <Receipt order={order} isNew close={() => setOrder(null)} />}
  </section>;
}

function UseBouquetPrice({ apply }: { apply: (amount: number) => void }) {
  const { data } = useCatalogData();
  const [units, setUnits] = useState("");
  const [currency, setCurrency] = useState("");
  const estimate = calculateMoneyBouquet(data?.money_rates ?? [], units, currency);
  return <details className="guide-details">
    <summary>Hitung Buket Uang dari aturan katalog</summary>
    <div className="store-fields">
      <label>Jumlah lembar<input inputMode="numeric" value={units} onChange={e => setUnits(e.target.value)} /></label>
      <label>Pecahan rupiah<input inputMode="numeric" value={currency} onChange={e => setCurrency(e.target.value)} /></label>
    </div>
    {estimate.valid && <p>{estimate.total !== null && Number.isSafeInteger(estimate.total) ? "Perkiraan " + idr(estimate.total) : "Tarif perlu konfirmasi."}</p>}
    <button type="button" className="text-button" disabled={estimate.total === null || !Number.isSafeInteger(estimate.total)} onClick={() => { if (estimate.total !== null) apply(estimate.total); }}>Gunakan estimasi pada simulasi</button>
    <p>Konfirmasi harga dan isi alasan sebelum menyimpan. Nominal ini belum termasuk ongkir dan tambahan.</p>
  </details>;
}
