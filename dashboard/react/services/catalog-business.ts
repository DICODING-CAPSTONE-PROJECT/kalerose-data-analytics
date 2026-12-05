import type { MoneyBouquetRate } from "@/types/catalog";
import type { CatalogProduct, ManualAvailability } from "../types/catalog";

export function pricingStatus(product: CatalogProduct) {
  return product.business_pricing_status ?? (product.price_idr === null ? "unavailable" : "fixed_price");
}

export function productPhotos(product: CatalogProduct) {
  return [product.image_path, ...(product.images ?? []).map(photo => photo.image_path)
    .filter(path => path !== product.image_path)];
}

export function matchesCatalogQuery(product: CatalogProduct, query: string) {
  const keys = [product.name, product.product_id, ...(product.legacy_id_mappings ?? []).map(mapping => mapping.legacy_product_id),
    ...(product.variants ?? []).flatMap(variant => [variant.variant_name, ...Object.keys(variant.variant_attributes),
      ...Object.values(variant.variant_attributes)])];
  return keys.some(key => key.toLocaleLowerCase("id-ID").includes(query));
}

export function resolveCatalogProduct(products: CatalogProduct[], id: string) {
  return products.find(product => product.product_id === id
    || product.legacy_id_mappings?.some(mapping => mapping.legacy_product_id === id));
}

const collator = new Intl.Collator("id-ID", { sensitivity: "base", numeric: true });

export function compareProducts(left: CatalogProduct, right: CatalogProduct, order: string) {
  const name = collator.compare(left.name, right.name) || collator.compare(left.product_id, right.product_id);
  if (order === "name-desc") return -name;
  if (order === "name-asc") return name;
  if (left.price_idr === null || right.price_idr === null) {
    return Number(left.price_idr === null) - Number(right.price_idr === null) || name;
  }
  return (left.price_idr - right.price_idr) * (order === "price-desc" ? -1 : 1) || name;
}

export function inCatalogPriceRange(product: CatalogProduct, min: string, max: string) {
  if (!min && !max) return true;
  return product.price_idr !== null
    && (!min || product.price_idr >= Number(min))
    && (!max || product.price_idr <= Number(max));
}

/** Only an explicit manual status supplies availability. Legacy stock fields have separate semantics. */
export function normalizeManualAvailability(status: unknown): ManualAvailability {
  return status === "available" || status === "unavailable" ? status : "unknown";
}

export function calculateMoneyBouquet(rates: MoneyBouquetRate[], units: string, denomination: string) {
  const count = Number(units);
  const value = Number(denomination);
  const nominal = count * value;
  const valid = /^[0-9]+$/.test(units) && /^[0-9]+$/.test(denomination)
    && count > 0 && value > 0 && Number.isSafeInteger(nominal);
  const rate = valid ? rates.find(item => count >= item.min_units && (item.max_units === null || count <= item.max_units)) : undefined;
  return { valid, nominal, rate, total: rate?.price_idr != null ? nominal + rate.price_idr : null };
}
