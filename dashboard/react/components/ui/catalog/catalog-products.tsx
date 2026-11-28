import { useId, useMemo, useState } from "react";
import { catalogCategories, type CatalogCategory, type CatalogProduct } from "@/types/catalog";
import { CarouselCards } from "../carousel-cards";
import { CatalogImage, CatalogProductCard, catalogPrice, confirmation, priceStatus } from "./catalog-product-card";
import { CatalogProductDetail } from "./catalog-product-detail";

const pageSize = 18;
const previewSize = 12;
const categories = Object.entries(catalogCategories) as [CatalogCategory, (typeof catalogCategories)[CatalogCategory]][];
const defaultFilters = { query: "", category: "", collection: "", availability: "", sort: "" };
type Filters = typeof defaultFilters;
type View = "carousel" | "grid" | "table";
const collator = new Intl.Collator("id-ID", { sensitivity: "base", numeric: true });

function compareProducts(left: CatalogProduct, right: CatalogProduct, order: string) {
  const name = collator.compare(left.name, right.name) || collator.compare(left.product_id, right.product_id);
  if (order === "name-desc") return -name;
  if (order === "name-asc") return name;
  if (left.price_idr === null || right.price_idr === null) {
    return Number(left.price_idr === null) - Number(right.price_idr === null) || name;
  }
  return (left.price_idr - right.price_idr) * (order === "price-desc" ? -1 : 1) || name;
}

function ProductTable({ products, open }: { products: CatalogProduct[]; open: (product: CatalogProduct) => void }) {
  return (
    <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label="Tabel katalog yang bisa digeser">
      <table className="catalog-table min-w-[780px] w-full text-sm">
        <thead><tr>{["Foto", "ID produk", "Nama", "Kategori", "Koleksi", "Harga katalog", "Status harga", "Persetujuan", "Aksi"].map(label => (
          <th key={label} scope="col">{label}</th>
        ))}</tr></thead>
        <tbody>{products.map(product => <tr key={product.product_id}>
          <td><div className="w-11 overflow-hidden rounded-md"><CatalogImage path={product.image_path} name={product.name} /></div></td>
          <td>{product.product_id}</td><th scope="row">{product.name}</th>
          <td>{catalogCategories[product.product_type].label}</td><td>{product.collection || "—"}</td>
          <td>{catalogPrice(product.price_idr)}</td><td>{priceStatus(product.price_status)}</td>
          <td>{confirmation(product.approval_status)}</td>
          <td><button type="button" className="text-button" onClick={() => open(product)} aria-label={`Lihat Detail ${product.name} (${product.product_id})`}>Lihat Detail</button></td>
        </tr>)}</tbody>
      </table>
    </div>
  );
}

export function CatalogProducts({ products }: { products: CatalogProduct[] }) {
  const resultsId = useId();
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [view, setView] = useState<View>("carousel");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<CatalogProduct | null>(null);
  const collectionOptions = useMemo(() => [...new Set(products.flatMap(product =>
    product.collection && (!filters.category || product.product_type === filters.category) ? [product.collection] : [],
  ))].sort(collator.compare), [products, filters.category]);
  const active = Boolean(filters.query.trim() || filters.category || filters.collection || filters.availability || filters.sort);
  const effectiveView = view === "carousel" && active ? "grid" : view;
  const results = useMemo(() => {
    const query = filters.query.trim().toLocaleLowerCase("id-ID");
    const matching = products.filter(product =>
      (!query || product.name.toLocaleLowerCase("id-ID").includes(query) || product.product_id.toLowerCase().includes(query))
      && (!filters.category || product.product_type === filters.category)
      && (!filters.collection || product.collection === filters.collection)
      && (!filters.availability || (filters.availability === "available") === (product.price_idr !== null)),
    );
    return filters.sort ? matching.sort((left, right) => compareProducts(left, right, filters.sort)) : matching;
  }, [products, filters]);

  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  const currentPage = Math.min(page, pages);
  const start = (currentPage - 1) * pageSize;
  const visible = results.slice(start, start + pageSize);

  const change = (key: keyof Filters, value: string) => {
    setFilters(previous => ({ ...previous, ...(key === "category" ? { collection: "" } : {}), [key]: value }));
    setPage(1);
  };
  const showAll = (category: CatalogCategory) => {
    change("category", category);
    setView("grid");
    document.getElementById(resultsId)?.focus();
  };

  return (
    <section className="grid min-w-0 grid-cols-1 gap-6">
      <div className="catalog-toolbar panel space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[1.4fr_repeat(4,minmax(0,1fr))]">
          <label className="catalog-label">Cari produk
            <input className="catalog-control" type="search" placeholder="Nama atau ID produk" value={filters.query}
              onChange={event => change("query", event.target.value)} />
          </label>
          <label className="catalog-label"><span id={resultsId + "-category"}>Kategori</span>
            <select className="catalog-control" aria-labelledby={resultsId + "-category"} value={filters.category} onChange={event => change("category", event.target.value)}>
              <option value="">Semua kategori</option>
              {categories.map(([key, category]) => <option key={key} value={key}>{category.label}</option>)}
            </select>
          </label>
          <label className="catalog-label"><span id={resultsId + "-collection"}>Koleksi</span>
            <select className="catalog-control" aria-labelledby={resultsId + "-collection"} value={filters.collection} onChange={event => change("collection", event.target.value)}>
              <option value="">Semua koleksi</option>
              {collectionOptions.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="catalog-label"><span id={resultsId + "-availability"}>Ketersediaan harga</span>
            <select className="catalog-control" aria-labelledby={resultsId + "-availability"} value={filters.availability} onChange={event => change("availability", event.target.value)}>
              <option value="">Semua status</option><option value="available">Harga tercatat</option><option value="missing">Harga belum tersedia</option>
            </select>
          </label>
          <label className="catalog-label"><span id={resultsId + "-sort"}>Urutkan</span>
            <select className="catalog-control" aria-labelledby={resultsId + "-sort"} value={filters.sort} onChange={event => change("sort", event.target.value)}>
              <option value="">Urutan katalog</option><option value="name-asc">Nama A–Z</option><option value="name-desc">Nama Z–A</option>
              <option value="price-asc">Harga terendah</option><option value="price-desc">Harga tertinggi</option>
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <p id={resultsId} tabIndex={-1} aria-live="polite">{results.length} produk</p>
            <button type="button" className="text-button min-h-8 disabled:opacity-40" disabled={!active}
              onClick={() => { setFilters(defaultFilters); setPage(1); setView("carousel"); }}>Atur ulang filter</button>
          </div>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Tampilan daftar produk">
            {([["carousel", "Karusel"], ["grid", "Kartu"], ["table", "Tabel"]] as const).map(([key, label]) => (
              <button key={key} type="button" className="catalog-control catalog-choice"
                aria-pressed={effectiveView === key} disabled={key === "carousel" && active}
                onClick={() => { setView(key); setPage(1); }}>{label}</button>
            ))}
          </div>
        </div>
      </div>
      {!results.length ? <div className="panel empty"><h2>{products.length ? "Tidak ada hasil pencarian" : "Belum ada produk dalam snapshot ini"}</h2></div>
        : effectiveView === "carousel" ? categories.map(([key, category]) => {
          const group = results.filter(product => product.product_type === key);
          return group.length ? (
            <CarouselCards key={key} label={category.label} summary={`${category.source} · ${group.length} produk`}
              action={<button type="button" className="catalog-control" onClick={() => showAll(key)} aria-label={`Lihat Semua ${category.label}`}>Lihat Semua</button>}>
              {group.slice(0, previewSize).map(product => <div key={product.product_id} className="catalog-slide">
                <CatalogProductCard product={product} open={() => setSelected(product)} />
              </div>)}
            </CarouselCards>
          ) : <section key={key} className="panel"><h2 className="catalog-heading">{category.label}</h2><p>Belum ada produk dalam kategori ini.</p></section>;
        }) : (
          <section className="min-w-0 space-y-3" aria-label="Hasil katalog">
            {effectiveView === "table" ? <ProductTable products={visible} open={setSelected} /> : (
              <div className="catalog-grid">
                {visible.map(product => <CatalogProductCard key={product.product_id} product={product} open={() => setSelected(product)} />)}
              </div>
            )}
            <nav className="flex flex-wrap items-center justify-between gap-2" aria-label="Halaman produk">
              <p aria-live="polite">{start + 1}–{start + visible.length} dari {results.length} produk · Halaman {currentPage}/{pages}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="catalog-control" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Sebelumnya</button>
                <button type="button" className="catalog-control" disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>Berikutnya</button>
              </div>
            </nav>
          </section>
        )}
      {selected && <CatalogProductDetail product={selected} close={() => setSelected(null)} />}
    </section>
  );
}
