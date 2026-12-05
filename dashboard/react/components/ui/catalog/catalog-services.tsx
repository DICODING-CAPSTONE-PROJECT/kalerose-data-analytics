import { useState } from "react";
import { Gift } from "lucide-react";
import type { CatalogData } from "@/types/catalog";
import { CarouselCards } from "../carousel-cards";
import { CatalogImage, catalogPrice, confirmation } from "./catalog-product-card";

export function MoneyBouquet({ data }: { data: CatalogData }) {
  const [units, setUnits] = useState("");
  const [denomination, setDenomination] = useState("");
  const count = Number(units);
  const value = Number(denomination);
  const valid = /^[0-9]+$/.test(units) && /^[0-9]+$/.test(denomination)
    && count > 0 && value > 0 && Number.isSafeInteger(count * value);
  const rate = valid ? data.money_rates.find(item => count >= item.min_units && (item.max_units === null || count <= item.max_units)) : undefined;
  const total = rate?.price_idr != null ? count * value + rate.price_idr : null;
  const terms = data.rules.find(rule => rule.rule_id === "BR11");
  return (
    <div className="space-y-6">
      <CarouselCards label="Galeri Buket Uang" summary={`${data.money_gallery.length} foto katalog`}>
        {data.money_gallery.map((item, index) => {
          const label = item.name_raw || `Foto galeri ${index + 1}`;
          return <figure key={item.image_path} className="catalog-slide catalog-card">
            <CatalogImage path={item.image_path} name={label} />
            <figcaption className="px-3 py-2 text-sm">{label} <span className="text-muted-foreground">· Hal. {item.source_page}</span></figcaption>
          </figure>;
        })}
      </CarouselCards>
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="panel space-y-3">
          <h2 className="catalog-heading">Tarif rangkaian</h2>
          <p>{terms?.rule_summary}</p>
          <table className="catalog-table w-full text-sm">
            <thead><tr><th scope="col">Jumlah lembar</th><th scope="col">Tarif</th></tr></thead>
            <tbody>{data.money_rates.map(item => (
              <tr key={item.rate_id}><td>{item.tier_raw}</td><td>{item.price_type === "contact_us" ? "Hubungi admin" : catalogPrice(item.price_idr)}</td></tr>
            ))}</tbody>
          </table>
        </section>
        <section className="panel space-y-3">
          <h2 className="catalog-heading">Kalkulator Buket Uang</h2>
          <details className="guide-details">
            <summary>Cara menghitung perkiraan biaya</summary>
            <ol className="list-decimal space-y-1 pl-5 text-sm">
              <li>Masukkan jumlah lembar uang yang ingin dirangkai.</li>
              <li>Masukkan nilai satu lembar uang dalam rupiah.</li>
              <li>Baca estimasi total, yaitu nominal seluruh uang ditambah tarif rangkaian sesuai jumlah lembar.</li>
            </ol>
            <p>Jika tarif perlu konfirmasi, estimasi total belum tersedia. Periksa ongkir dan tambahan sebelum memberi penawaran.</p>
          </details>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="catalog-label">Jumlah lembar uang
              <input className="catalog-control" inputMode="numeric" value={units} onChange={event => setUnits(event.target.value)} placeholder="Contoh 20" />
            </label>
            <label className="catalog-label">Pecahan uang (Rp)
              <input className="catalog-control" inputMode="numeric" value={denomination} onChange={event => setDenomination(event.target.value)} placeholder="Contoh 50000" />
            </label>
          </div>
          <div aria-live="polite">
            {valid && <dl className="catalog-facts">
              <div><dt>Nominal uang</dt><dd>{catalogPrice(count * value)}</dd></div>
              <div><dt>Tarif rangkaian</dt><dd>{rate?.price_idr == null ? "Hubungi admin" : catalogPrice(rate.price_idr)}</dd></div>
              <div><dt>Estimasi total</dt><dd>{total === null ? "Menunggu informasi tarif" : Number.isSafeInteger(total) ? catalogPrice(total) : "Nominal melampaui batas kalkulasi"}</dd></div>
            </dl>}
            {rate?.price_type === "contact_us" && <p>Hubungi admin untuk informasi tarif.</p>}
            {!valid && units && denomination && <p>Gunakan bilangan bulat positif dalam rentang kalkulasi.</p>}
          </div>
          <p>Simulasi belum termasuk ongkir, tambahan lainnya, dan konfirmasi akhir owner.</p>
        </section>
      </div>
    </div>
  );
}

export function CatalogAddons({ addons }: { addons: CatalogData["addons"] }) {
  return (
    <section className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Layanan tambahan">
      {addons.map(item => <article className="panel space-y-2" key={item.addon_id}>
        <span className="tile-icon rose"><Gift size={19} aria-hidden="true" /></span>
        <h2 className="text-base font-semibold">{item.name_std}</h2>
        <strong className="text-[var(--catalog-ink)]">{item.price_type === "free" ? "Gratis" : catalogPrice(item.price_idr)}</strong>
        {item.validation_status === "needs_confirmation" && <span className="pill mx-2">{confirmation(item.validation_status)}</span>}
        {item.condition_note && <p>{item.condition_note}</p>}
      </article>)}
      {addons.length === 0 && <p>Belum ada layanan tambahan dalam snapshot ini.</p>}
    </section>
  );
}
