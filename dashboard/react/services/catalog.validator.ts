import { catalogCategories, type CatalogData } from "../types/catalog";

export const snapshotId = /^[a-f0-9]{64}$/;
export const catalogImagePath = /^([a-f0-9]{64})\/((?:fresh|artificial|special|money)\/[a-z0-9_]+\.jpg)$/;

export const portfolioImagePath = /^([a-f0-9]{64})\/((?:fresh|artificial|special|money)\/[a-z0-9_]+\.png)$/;

type Row = Record<string, unknown>;
const row = (value: unknown): value is Row => typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === "string";
const required = (value: unknown) => text(value) && value.trim().length > 0;
const strings = (value: unknown, keys: string) => row(value) && keys.split(" ").every(key => text(value[key]));
const optionalText = (value: unknown) => value === null || text(value);
const int = (value: unknown, min = 0): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= min;
const price = (value: unknown) => value === null || int(value);
const items = (value: unknown, key: string, check: (entry: Row) => boolean): value is Row[] => {
  if (!Array.isArray(value) || !value.every(entry => row(entry) && required(entry[key]) && check(entry))) return false;
  return new Set(value.map(entry => entry[key])).size === value.length;
};

const productId = (id: unknown) => text(id) && /^KR-(FRE|ART|SPC)-[0-9]{4,}$/.test(id);
const variantId = (id: unknown) => text(id) && /^[A-Za-z0-9_-]+$/.test(id);
const businessFields = "source_price_idr pricing_note requires_admin_contact explicitly_free business_validation_status business_validation_reference availability_note";

function sourcePrice(status: unknown, amount: unknown) {
  return status === "ok" ? int(amount, 1)
    : amount === null && (status === "missing_in_source" || status === "zero_in_source");
}

function validPricing(product: Row, revised: boolean) {
  const status = product.business_pricing_status;
  if (status === undefined) return businessFields.split(" ").every(key => !Object.hasOwn(product, key))
    && sourcePrice(product.price_status, product.price_idr);
  const amount = product.price_idr;
  const contact = product.requires_admin_contact;
  return revised && price(amount) && sourcePrice(product.price_status, product.source_price_idr)
    && product.explicitly_free === (amount === 0)
    && product.business_validation_status === "confirmed" && required(product.business_validation_reference)
    && strings(product, "pricing_note availability_note")
    && (status === "fixed_price" && amount !== null && contact === false
      || status === "custom_price" && amount === null && contact === true && required(product.pricing_note)
      || status === "by_request" && amount === null && contact === true && required(product.pricing_note)
      || status === "unavailable" && amount === null && contact === false);
}

function validBusinessRelationships(products: Row[], image: (path: unknown, category?: string) => boolean) {
  const canonical = new Set(products.map(product => product.product_id));
  const legacy = new Set<unknown>();
  const variantIds = new Set<unknown>();
  return products.every(product => {
    const id = product.product_id;
    const mappings = product.legacy_id_mappings === undefined ? [] : product.legacy_id_mappings;
    const variants = product.variants === undefined ? [] : product.variants;
    const photos = product.images;
    if (!items(mappings, "legacy_product_id", mapping => productId(mapping.legacy_product_id)
      && !canonical.has(mapping.legacy_product_id) && mapping.canonical_product_id === id
      && variantId(mapping.variant_id) && mapping.mapping_status === "approved"
      && required(mapping.mapping_reason) && required(mapping.business_validation_reference)
      && required(mapping.source_key) && required(mapping.raw_id))) return false;
    for (const mapping of mappings) {
      if (legacy.has(mapping.legacy_product_id)) return false;
      legacy.add(mapping.legacy_product_id);
    }
    const linked = (source: unknown) => source === id || mappings.some(mapping => mapping.legacy_product_id === source);
    if (!items(photos, "image_path", photo => linked(photo.source_product_id)
      && image(photo.image_path, { FRE: "fresh", ART: "artificial", SPC: "special" }[String(photo.source_product_id).split("-")[1]])
      && required(photo.source_catalog) && required(photo.source_file) && int(photo.source_page, 1)
      && required(photo.source_image_file))) return false;
    if (!photos.some(photo => photo.image_path === product.image_path && photo.source_product_id === id
      && photo.source_file === product.source_file && photo.source_page === product.source_page
      && photo.source_catalog === product.source_catalog)) return false;
    if (!items(variants, "variant_id", variant => variantId(variant.variant_id) && variant.product_id === id
      && linked(variant.source_product_id) && required(variant.variant_name) && optionalText(variant.availability_status)
      && (variant.price_override_idr === null || (product.price_idr !== null && int(variant.price_override_idr, 1)))
      && row(variant.variant_attributes) && Object.entries(variant.variant_attributes).every(([key, value]) => required(key) && required(value))
      && (variant.image_path === null || photos.some(photo => photo.image_path === variant.image_path
        && photo.source_product_id === variant.source_product_id))
      && (variant.source_product_id === id || (variant.image_path !== null && mappings.some(mapping =>
        mapping.legacy_product_id === variant.source_product_id && mapping.variant_id === variant.variant_id))))) return false;
    for (const variant of variants) {
      if (variantIds.has(variant.variant_id)) return false;
      variantIds.add(variant.variant_id);
    }
    return mappings.every(mapping => variants.some(variant => variant.variant_id === mapping.variant_id
      && variant.source_product_id === mapping.legacy_product_id));
  });
}

export function validateCatalog(value: unknown, portfolio = false): value is CatalogData {
  if (!row(value) || !row(value.metadata)) return false;
  const meta = value.metadata;
  if (portfolio ? meta.classification !== "public_demo" : Object.hasOwn(meta, "classification")) return false;
  const revised = meta.schema_version === "1.1.0-draft";
  if ((meta.schema_version !== 1 && !revised) || !text(meta.snapshot) || !snapshotId.test(meta.snapshot)
      || !(meta.revision === null || (text(meta.revision) && /^[a-f0-9]{40}$/.test(meta.revision)))
      || !required(meta.source) || !text(meta.synced_at) || !Number.isFinite(Date.parse(meta.synced_at))
      || !text(meta.manifest_sha256) || !snapshotId.test(meta.manifest_sha256)) return false;

  const image = (path: unknown, category?: string) => text(path) && (portfolio ? portfolioImagePath : catalogImagePath).test(path)
    && path.startsWith(meta.snapshot + "/") && path.split("/")[1] === category;
  const productKinds = {
    fresh_flower: ["FRE", "fresh"],
    artificial_flower: ["ART", "artificial"],
    special_arrangement: ["SPC", "special"],
  } as const;
  if (!items(value.products, "product_id", product => {
    if (!text(product.product_type) || !Object.hasOwn(catalogCategories, product.product_type)) return false;
    const [prefix, folder] = productKinds[product.product_type as keyof typeof productKinds];
    return text(product.product_id) && new RegExp(`^${portfolio ? "DEMO" : "KR"}-${prefix}-[0-9]{4,}$`).test(product.product_id)
      && required(product.name) && optionalText(product.collection) && optionalText(product.description)
      && validPricing(product, revised)
      && (revised || ["images", "variants", "legacy_id_mappings"].every(key => !Object.hasOwn(product, key)))
      && image(product.image_path, folder) && int(product.source_page, 1)
      && strings(product, "source_catalog source_file approval_status validation_status")
      && strings(product.attributes, "material material_status color_theme flower_type_collection arrangement_type product_line hint_color hint_flower hint_occasion hint_material hint_status")
      && strings(product.knowledge, "knowledge_text collection_key rag_status")
      && strings(product.price_validation, "validation_result action_needed");
  })) return false;

  if (revised && !validBusinessRelationships(value.products, image)) return false;
  if (Object.hasOwn(value, "business_validations")) {
    if (!revised || !items(value.business_validations, "validation_id", entry =>
      ["implemented", "pending", "unresolved"].some(status => status === entry.implementation_status))) return false;
    const references = new Set(value.products.flatMap(product => {
      const mappings = Array.isArray(product.legacy_id_mappings) ? product.legacy_id_mappings : [];
      return [product.business_validation_reference, ...mappings.map(mapping => mapping.business_validation_reference)]
        .filter(required);
    }));
    const implemented = value.business_validations.filter(entry => entry.implementation_status === "implemented");
    if (references.size !== implemented.length || !implemented.every(entry => references.has(entry.validation_id))) return false;
  }

  if (!items(value.money_rates, "rate_id", rate => int(rate.min_units, 1) && required(rate.tier_raw)
    && (rate.price_type === "fixed" ? int(rate.max_units, Number(rate.min_units)) && int(rate.price_idr)
      : rate.price_type === "contact_us" && rate.max_units === null && rate.price_idr === null))) return false;
  let next: number | null = 1;
  for (const rate of value.money_rates) {
    if (rate.min_units !== next) return false;
    next = rate.max_units === null ? null : Number(rate.max_units) + 1;
  }

  return next === null
    && items(value.money_gallery, "image_path", entry => image(entry.image_path, "money") && text(entry.name_raw) && int(entry.source_page, 1))
    && items(value.collections, "collection_key", entry => strings(entry, "collection source_catalog intro_text persona_text"))
    && items(value.addons, "addon_id", entry => price(entry.price_idr) && strings(entry, "name_std price_type condition_note validation_status")
      && (entry.price_type !== "free" || entry.price_idr === 0))
    && items(value.rules, "rule_id", entry => strings(entry, "rule_summary verified status"))
    && value.rules.some(rule => rule.rule_id === "BR11" && rule.verified === "True")
    && items(value.exceptions, "exception_id", entry => strings(entry, "item_ref category description evidence question status"))
    && row(value.quality) && row(value.quality.counts) && Object.values(value.quality.counts).every(count => int(count))
    && items(value.quality.checks, "check_id", entry => text(entry.description) && typeof entry.passed === "boolean" && int(entry.rows_with_issue));
}
