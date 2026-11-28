import { useEffect, useRef } from "react";
import { catalogCategories, type CatalogProduct } from "@/types/catalog";
import { CatalogImage, catalogPrice, confirmation, priceStatus } from "./catalog-product-card";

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
    ["Status harga", priceStatus(product.price_status)],
    ["Persetujuan produk", confirmation(product.approval_status)],
    ["Validasi data", confirmation(product.validation_status)],
    ["Asal data", `${product.source_file}, halaman ${product.source_page}`],
    ["Stok", "Stok belum tercatat."],
  ];

  return (
    <dialog ref={dialog} className="catalog-dialog panel" aria-labelledby="catalog-detail-title"
      onCancel={event => { event.preventDefault(); close(); }}>
      <div className="mb-3 flex items-center justify-end">
        <button type="button" className="catalog-control" autoFocus onClick={close}>Tutup</button>
      </div>
      <div className="grid min-w-0 gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="overflow-hidden rounded-xl"><CatalogImage path={product.image_path} name={product.name} eager /></div>
        <div className="min-w-0 space-y-3">
          <h2 id="catalog-detail-title" className="catalog-heading">{product.name}</h2>
          <p>Harga katalog <strong className="text-[var(--catalog-ink)]">{catalogPrice(product.price_idr)}</strong></p>
          <p>{product.description ?? "Deskripsi belum tersedia pada katalog."}</p>
          <dl className="catalog-facts">
            {fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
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
          {product.price_validation.action_needed && <p>{product.price_validation.action_needed}</p>}
        </div>
      </div>
    </dialog>
  );
}
