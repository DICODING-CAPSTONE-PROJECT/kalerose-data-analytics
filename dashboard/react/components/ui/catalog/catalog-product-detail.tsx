import { useEffect, useRef, useState } from "react";
import { productPhotos } from "@/services/catalog-business";
import { catalogCategories, type CatalogProduct } from "@/types/catalog";
import { CatalogImage, catalogPrice, confirmation, priceStatus, productPrice } from "./catalog-product-card";

export function CatalogProductDetail({ product, close }: { product: CatalogProduct; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement;
    element?.showModal();
    return () => {
      element?.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, []);

  const photos = productPhotos(product);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [variantId, setVariantId] = useState("");
  const variant = product.variants?.find(item => item.variant_id === variantId);
  const changePhoto = (direction: number) => setPhotoIndex(current => (current + direction + photos.length) % photos.length);
  const attr = product.attributes;
  const facts = [
    ["Material", { fresh: "Segar", artificial: "Artifisial" }[attr.material] ?? attr.material],
    ["Tema warna koleksi", attr.color_theme],
    ["Jenis bunga koleksi", attr.flower_type_collection],
    ["Jenis rangkaian", attr.arrangement_type],
    ["Lini produk", attr.product_line],
  ].filter(([, value]) => value && value !== "unknown");
  const hints = [
    ["Warna", attr.hint_color], ["Jenis bunga", attr.hint_flower],
    ["Kesempatan", attr.hint_occasion], ["Material", attr.hint_material],
  ].filter(([, value]) => value);
  const fields = [
    ["ID produk", product.product_id],
    ["Kategori", catalogCategories[product.product_type].label],
    ["Koleksi", product.collection || "Belum tercatat"],
    ["Validasi bisnis", product.business_validation_status === "confirmed" || product.legacy_id_mappings?.length ? "Dikonfirmasi" : "Belum tercatat"],
    ["Persetujuan produk", confirmation(product.approval_status)],
  ];

  return (
    <dialog ref={dialog} className="catalog-dialog panel" aria-labelledby="catalog-detail-title"
      onCancel={event => { event.preventDefault(); close(); }}>
      <div className="mb-3 flex items-center justify-end">
        <button type="button" className="catalog-control" autoFocus onClick={close}>Tutup</button>
      </div>
      <div className="grid min-w-0 gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-label="Foto produk" className="min-w-0 space-y-2" onKeyDown={event => {
          if (photos.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          changePhoto(event.key === "ArrowRight" ? 1 : -1);
        }}>
          <div className="overflow-hidden rounded-xl"><CatalogImage path={photos[photoIndex]} name={product.name} eager /></div>
          {photos.length > 1 && <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button type="button" className="catalog-control" onClick={() => changePhoto(-1)}>Foto sebelumnya</button>
              <p aria-live="polite">{photoIndex + 1} / {photos.length}</p>
              <button type="button" className="catalog-control" onClick={() => changePhoto(1)}>Foto berikutnya</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {photos.map((path, index) => <button key={path} type="button" className="catalog-choice catalog-control w-14 p-1"
                aria-label={`Pilih foto ${index + 1}`} aria-pressed={photoIndex === index} onClick={() => setPhotoIndex(index)}>
                <CatalogImage path={path} name={`${product.name} · Foto ${index + 1}`} />
              </button>)}
            </div>
          </>}
        </section>
        <div className="min-w-0 space-y-3">
          <h2 id="catalog-detail-title" className="catalog-heading">{product.name}</h2>
          <p><strong className="text-[var(--catalog-ink)]">{productPrice(product)}</strong></p>
          {product.pricing_note && <p>{product.pricing_note}</p>}
          {product.requires_admin_contact && <p className="font-semibold">Perlu konfirmasi admin</p>}
          {product.availability_note && <p>{product.availability_note}</p>}
          <p>{product.description ?? "Deskripsi belum tersedia pada katalog."}</p>
          <dl className="catalog-facts">
            {fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          {!!product.variants?.length && <div className="space-y-2">
            <label className="catalog-label">Varian
              <select className="catalog-control" value={variantId} onChange={event => {
                const id = event.target.value;
                setVariantId(id);
                const image = product.variants?.find(item => item.variant_id === id)?.image_path;
                if (image) setPhotoIndex(photos.indexOf(image));
                else if (!id) setPhotoIndex(0);
              }}>
                <option value="">Pilih varian</option>
                {product.variants.map(item => <option key={item.variant_id} value={item.variant_id}>{item.variant_name}</option>)}
              </select>
            </label>
            {variant && <dl className="catalog-facts">
              {Object.entries(variant.variant_attributes).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              {variant.price_override_idr !== null && <div><dt>Harga varian</dt><dd>{catalogPrice(variant.price_override_idr)}</dd></div>}
              {variant.availability_status && <div><dt>Ketersediaan varian</dt><dd>{variant.availability_status}</dd></div>}
            </dl>}
          </div>}
          {facts.length > 0 && (
            <div><h3 className="font-semibold">Atribut katalog</h3><dl className="catalog-facts">
              {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl></div>
          )}
          {hints.length > 0 && (
            <div><h3 className="font-semibold">Petunjuk dari nama produk</h3><p>Hasil inferensi yang perlu konfirmasi.</p>
              <dl className="catalog-facts">
                {hints.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
            </div>
          )}
          <details>
            <summary className="cursor-pointer font-semibold">Informasi sumber dan validasi</summary>
            <dl className="catalog-facts mt-2">
              <div><dt>Harga pada sumber</dt><dd>{priceStatus(product.price_status)}</dd></div>
              <div><dt>Validasi data sumber</dt><dd>{confirmation(product.validation_status)}</dd></div>
              <div><dt>Asal data</dt><dd>{product.source_file}, halaman {product.source_page}</dd></div>
              {product.business_validation_reference && <div><dt>Referensi validasi</dt><dd>{product.business_validation_reference}</dd></div>}
              {product.legacy_id_mappings?.map(mapping => <div key={mapping.legacy_product_id}>
                <dt>ID lama · {mapping.variant_id}</dt><dd>{mapping.legacy_product_id} · {mapping.business_validation_reference}</dd>
              </div>)}
              {product.images?.map((photo, index) => <div key={photo.image_path}>
                <dt>Sumber foto {index + 1}</dt><dd>{photo.source_product_id} · {photo.source_file}, halaman {photo.source_page}</dd>
              </div>)}
            </dl>
            {product.price_validation.action_needed && <p>{product.price_validation.action_needed}</p>}
          </details>
        </div>
      </div>
    </dialog>
  );
}
