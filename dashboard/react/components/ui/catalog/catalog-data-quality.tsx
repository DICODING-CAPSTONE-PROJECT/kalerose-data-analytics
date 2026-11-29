import { pricingStatus, productPhotos } from "@/services/catalog-business";
import type { CatalogData } from "@/types/catalog";
import { confirmation, priceStatus } from "./catalog-product-card";

export function catalogMetrics(data: CatalogData) {
  const missing = data.products.filter(product => pricingStatus(product) === "unavailable");
  return {
    total: data.products.length,
    priced: data.products.filter(product => product.price_idr !== null).length,
    custom: data.products.filter(product => pricingStatus(product) === "custom_price").length,
    byRequest: data.products.filter(product => pricingStatus(product) === "by_request").length,
    missing,
    images: new Set(data.products.flatMap(productPhotos)).size,
  };
}

export function CatalogDataQuality({ data }: { data: CatalogData }) {
  const metrics = catalogMetrics(data);
  const statuses = new Map<string, number>();
  for (const product of data.products) {
    statuses.set(product.approval_status, (statuses.get(product.approval_status) ?? 0) + 1);
  }
  const businessReferences = new Set(data.products.flatMap(product => [
    ...(product.business_validation_reference ? [product.business_validation_reference] : []),
    ...(product.legacy_id_mappings ?? []).map(mapping => mapping.business_validation_reference),
  ]));
  const register = data.business_validations;
  const pending = register?.filter(entry => entry.implementation_status === "pending").length;
  const unresolved = register?.filter(entry => entry.implementation_status === "unresolved").length;
  const passed = data.quality.checks.filter(check => check.passed).length;
  return (
    <div className="space-y-4">
      <section className="panel space-y-3">
        <h2 className="catalog-heading">Validasi dan persetujuan</h2>
        <dl className="catalog-facts">
          <div><dt>Produk kanonis</dt><dd>{metrics.total}</dd></div>
          {data.quality.counts.source_candidates !== undefined && <div><dt>Kandidat pada sumber</dt><dd>{data.quality.counts.source_candidates}</dd></div>}
          {data.quality.counts.variants !== undefined && <div><dt>Varian</dt><dd>{data.quality.counts.variants}</dd></div>}
          <div><dt>ID produk unik</dt><dd>{new Set(data.products.map(product => product.product_id)).size}</dd></div>
          <div><dt>Harga tercatat</dt><dd>{metrics.priced}</dd></div>
          <div><dt>Harga menyesuaikan</dt><dd>{metrics.custom}</dd></div>
          <div><dt>By Request</dt><dd>{metrics.byRequest}</dd></div>
          <div><dt>Harga belum tersedia</dt><dd>{metrics.missing.length}</dd></div>
          <div><dt>Produk dengan foto</dt><dd>{data.products.filter(product => product.image_path).length} / {metrics.total}</dd></div>
          <div><dt>Foto unik berdasarkan jalur sumber</dt><dd>{metrics.images + data.money_gallery.length}</dd></div>
          <div><dt>Validasi struktur snapshot</dt><dd>Lulus</dd></div>
          <div><dt>Pemeriksaan sumber yang lulus</dt><dd>{passed} / {data.quality.checks.length}</dd></div>
          {[...statuses].map(([status, count]) => <div key={status}><dt>{confirmation(status)}</dt><dd>{count}</dd></div>)}
        </dl>
        <h3 className="font-semibold">Harga yang perlu konfirmasi</h3>
        {metrics.missing.length ? <ul className="list-inside list-disc text-sm">
          {metrics.missing.map(product => <li key={product.product_id}>{product.name} · {product.product_id} · {priceStatus(product.price_status)}</li>)}
        </ul> : <p>Tidak ada harga yang belum terselesaikan pada snapshot ini.</p>}
      </section>
      <section className="panel space-y-3">
        <h2 className="catalog-heading">Klarifikasi bisnis</h2>
        <dl className="catalog-facts">
          <div><dt>Klarifikasi diterima pada snapshot</dt><dd>{pending === undefined ? businessReferences.size : businessReferences.size + pending}</dd></div>
          <div><dt>Klarifikasi diterapkan</dt><dd>{businessReferences.size}</dd></div>
          <div><dt>Menunggu sinkronisasi</dt><dd>{pending ?? "Lihat register internal"}</dd></div>
          <div><dt>Pertanyaan bisnis terbuka</dt><dd>{unresolved ?? "Lihat register internal"}</dd></div>
          <div><dt>Harga yang masih perlu ditinjau</dt><dd>{metrics.missing.length}</dd></div>
        </dl>
      </section>
      <details className="panel">
        <summary className="cursor-pointer font-semibold">Catatan pengecualian dari sumber ({data.exceptions.length})</summary>
        <ul className="divide-rows">
          {data.exceptions.map(entry => <li key={entry.exception_id} className="py-2">
            <strong className="text-sm">{entry.exception_id} · {entry.item_ref}</strong>
            <p>{entry.description}</p>
            {entry.question && <p>{entry.question}</p>}
            <span className="pill">{confirmation(entry.status)}</span>
          </li>)}
        </ul>
      </details>
      <details className="panel">
        <summary className="cursor-pointer font-semibold">Rincian pemeriksaan, versi dan manifest</summary>
        <dl className="catalog-facts my-3">
          <div><dt>Sumber</dt><dd>{data.metadata.source}</dd></div>
          <div><dt>Revisi</dt><dd>{data.metadata.revision || "Tidak tercatat"}</dd></div>
          <div><dt>Waktu sinkronisasi</dt><dd>{new Date(data.metadata.synced_at).toLocaleString("id-ID")}</dd></div>
          <div><dt>SHA-256 manifest</dt><dd>{data.metadata.manifest_sha256}</dd></div>
          <div><dt>ID snapshot</dt><dd>{data.metadata.snapshot}</dd></div>
        </dl>
        <ul className="divide-rows">
          {data.quality.checks.map(check => <li key={check.check_id} className="py-2 text-sm">
            <strong>{check.check_id} · {check.passed ? "Lulus" : "Ada catatan"}</strong>
            <p>{check.description} · {check.rows_with_issue} baris dengan catatan</p>
          </li>)}
        </ul>
      </details>
    </div>
  );
}
