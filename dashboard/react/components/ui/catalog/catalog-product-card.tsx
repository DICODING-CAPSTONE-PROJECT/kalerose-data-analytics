import { Eye, ImageOff } from "lucide-react";
import { useState } from "react";
import { catalogImageUrl } from "@/services/catalog.service";
import { pricingStatus } from "@/services/catalog-business";
import { businessPricingLabels, catalogCategories, type CatalogProduct } from "@/types/catalog";

const currency = new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
});

export function catalogPrice(price: number | null) {
  return price === null ? "Harga belum tersedia" : currency.format(price).replace(/\s/g, "");
}

export function productPrice(product: CatalogProduct) {
  return pricingStatus(product) === "fixed_price" ? catalogPrice(product.price_idr) : businessPricingLabels[pricingStatus(product)];
}

export function priceStatus(status: CatalogProduct["price_status"]) {
  return { ok: "Tercatat di katalog", zero_in_source: "Nol pada sumber", missing_in_source: "Kosong pada sumber" }[status];
}

export function confirmation(status: string) {
  return {
    pending: "Menunggu persetujuan",
    approved: "Disetujui",
    needs_confirmation: "Perlu konfirmasi",
    candidate: "Kandidat katalog",
    open: "Menunggu tindak lanjut",
    closed: "Ditutup",
  }[status] ?? status;
}

export function CatalogImage({ path, name, eager = false }: { path: string; name: string; eager?: boolean }) {
  const [failedPath, setFailedPath] = useState<string>();
  const src = catalogImageUrl(path);
  return (
    <div className="catalog-photo relative grid aspect-[4/5] w-full place-items-center overflow-hidden">
      {src && failedPath !== path ? (
        <img src={src} alt={name} loading={eager ? "eager" : "lazy"} decoding="async"
          className="absolute inset-0 h-full w-full object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.035]"
          onError={() => setFailedPath(path)} />
      ) : (
        <span className="flex flex-col items-center gap-1 px-1 text-center text-xs text-muted-foreground">
          <ImageOff size={18} aria-hidden="true" /> Foto tidak tersedia
        </span>
      )}
    </div>
  );
}

export function CatalogProductCard({ product, open }: { product: CatalogProduct; open: () => void }) {
  const status = pricingStatus(product);
  const supportingLabel = {
    fixed_price: null,
    custom_price: "Konfirmasi ke admin",
    by_request: "Tersedia berdasarkan permintaan",
    unavailable: null,
  }[status];
  return (
    <article className="catalog-card group flex h-full min-w-0 flex-col">
      <button type="button" className="block w-full cursor-pointer" aria-label={`Buka foto ${product.name} (${product.product_id})`} onClick={open}>
        <CatalogImage path={product.image_path} name={product.name} />
      </button>
      <div className="flex flex-1 flex-col gap-1 px-3 py-3 sm:px-4">
        <p className="text-xs">{product.collection || catalogCategories[product.product_type].label}</p>
        <h3 className="min-h-10 text-base leading-tight font-semibold">{product.name}</h3>
        <strong className="text-sm text-[var(--catalog-ink)]">{productPrice(product)}</strong>
        {supportingLabel && <p className="text-xs">{supportingLabel}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-2">
          <span className="text-xs text-muted-foreground">{product.product_id}</span>
          <button type="button" className="text-button min-h-8" onClick={open} aria-label={`Lihat Detail ${product.name} (${product.product_id})`}>
            <Eye size={15} aria-hidden="true" /> Lihat Detail
          </button>
        </div>
      </div>
    </article>
  );
}
