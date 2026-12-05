import { isPortfolio } from "@/lib/portfolio-mode";
import { Banknote, ClipboardList, Image, Package, RefreshCw } from "lucide-react";
import { useId, useRef, useState } from "react";
import { useCatalogData } from "@/hooks/useCatalogData";
import { CatalogProducts } from "./catalog/catalog-products";
import { CatalogAddons, MoneyBouquet } from "./catalog/catalog-services";
import { CatalogDataQuality, catalogMetrics } from "./catalog/catalog-data-quality";
import "./catalog/catalog.css";

const tabs = ["Daftar Produk", "Buket Uang", "Layanan Tambahan", "Kelengkapan Data"];

export default function ProductCatalog() {
  const { data, loading, error, refresh } = useCatalogData();
  const [tab, setTab] = useState(0);
  const id = useId();
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const metrics = data ? catalogMetrics(data) : null;
  const cards = metrics && data ? [
    { title: "Produk Kanonis", value: metrics.total, Icon: Package },
    { title: "Harga Tercatat", value: metrics.priced, Icon: Banknote },
    { title: "Harga Belum Tersedia", value: metrics.missing.length, Icon: ClipboardList },
    { title: "Harga Menyesuaikan", value: metrics.custom, Icon: Banknote },
    { title: "By Request", value: metrics.byRequest, Icon: ClipboardList },
    { title: "Foto Katalog", value: metrics.images + data.money_gallery.length, Icon: Image },
  ] : [];

  return (
    <div className="catalog-page grid min-w-0 grid-cols-1 gap-5" aria-busy={loading}>
      <section className="catalog-header panel flex flex-wrap items-center justify-between gap-3" aria-label="Sumber katalog">
        {data && <div className="min-w-0">
          <h2 className="font-semibold">{data.metadata.source}</h2>
          <p>Snapshot <span title={data.metadata.revision ?? data.metadata.snapshot}>{(data.metadata.revision ?? data.metadata.snapshot).slice(0, 12)}</span> · Sinkronisasi {new Date(data.metadata.synced_at).toLocaleString("id-ID")}</p>
        </div>}
        <button type="button" className="catalog-control catalog-primary inline-flex items-center gap-2" disabled={loading} onClick={refresh}>
          <RefreshCw size={16} aria-hidden="true" className={loading ? "motion-safe:animate-spin" : ""} /> Perbarui Data
        </button>
      </section>
      {error && <p className="panel" role="alert">{error}{data && " Snapshot sebelumnya masih ditampilkan."}</p>}
      {loading && !data && <section className="space-y-4" role="status">
        <p>Memuat katalog dan foto produk…</p>
        <div aria-hidden="true" className="catalog-grid">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="catalog-photo aspect-[4/5] rounded-xl motion-safe:animate-pulse" />)}
        </div>
      </section>}
      {data && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            {cards.map(({ title, value, Icon }) => <article key={title} className="panel stat">
              <span className="tile-icon rose"><Icon size={18} aria-hidden="true" /></span>
              <h2>{title}</h2><strong>{value.toLocaleString("id-ID")}</strong>
            </article>)}
          </div>
          <div role="tablist" aria-label="Bagian katalog" className="flex flex-wrap gap-2 border-b border-border pb-2">
            {tabs.map((label, index) => (
              <button key={label} role="tab" type="button" id={`${id}-tab-${index}`} aria-selected={tab === index}
                aria-controls={`${id}-panel`} tabIndex={tab === index ? 0 : -1} className="catalog-control catalog-choice"
                ref={element => { tabButtons.current[index] = element; }}
                onClick={() => setTab(index)}
                onKeyDown={event => {
                  const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
                  if (next === undefined) return;
                  event.preventDefault();
                  setTab(next);
                  tabButtons.current[next]?.focus();
                }}>{label}</button>
            ))}
          </div>
          <div id={`${id}-panel`} role="tabpanel" tabIndex={0} aria-labelledby={`${id}-tab-${tab}`} className="min-w-0">
            {tab === 0 && <CatalogProducts products={data.products} />}
            {tab === 1 && <MoneyBouquet data={data} />}
            {tab === 2 && <CatalogAddons addons={data.addons} />}
            {tab === 3 && <CatalogDataQuality data={data} />}
          </div>
          {isPortfolio ? <p>Produk, harga, dan ilustrasi katalog ini dibuat untuk demonstrasi.</p> : <p>Data katalog bersumber dari katalog resmi Kalerose Florist dan hasil validasi tim Data Science. Pengelolaan harga dan ketersediaan produk dilakukan melalui halaman manajemen produk admin setelah integrasi backend.</p>}
        </>
      )}
    </div>
  );
}
