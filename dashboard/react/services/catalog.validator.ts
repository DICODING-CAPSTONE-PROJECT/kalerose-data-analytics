import { catalogCategories, type CatalogData } from "../types/catalog";

export const snapshotId = /^[a-f0-9]{64}$/;
export const catalogImagePath = /^([a-f0-9]{64})\/((?:fresh|artificial|special|money)\/[a-z0-9_]+\.jpg)$/;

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

export function validateCatalog(value: unknown): value is CatalogData {
  if (!row(value) || !row(value.metadata)) return false;
  const meta = value.metadata;
  if (meta.schema_version !== 1 || !text(meta.snapshot) || !snapshotId.test(meta.snapshot)
      || !(meta.revision === null || (text(meta.revision) && /^[a-f0-9]{40}$/.test(meta.revision)))
      || !required(meta.source) || !text(meta.synced_at) || !Number.isFinite(Date.parse(meta.synced_at))
      || !text(meta.manifest_sha256) || !snapshotId.test(meta.manifest_sha256)) return false;

  const image = (path: unknown, category?: string) => text(path) && catalogImagePath.test(path)
    && path.startsWith(meta.snapshot + "/") && path.split("/")[1] === category;
  const productKinds = {
    fresh_flower: ["FRE", "fresh"],
    artificial_flower: ["ART", "artificial"],
    special_arrangement: ["SPC", "special"],
  } as const;
  if (!items(value.products, "product_id", product => {
    if (!text(product.product_type) || !Object.hasOwn(catalogCategories, product.product_type)) return false;
    const [prefix, folder] = productKinds[product.product_type as keyof typeof productKinds];
    return text(product.product_id) && new RegExp(`^KR-${prefix}-[0-9]{4,}$`).test(product.product_id)
      && required(product.name) && optionalText(product.collection) && optionalText(product.description)
      && (product.price_status === "ok" ? int(product.price_idr, 1)
        : product.price_idr === null && (product.price_status === "missing_in_source" || product.price_status === "zero_in_source"))
      && image(product.image_path, folder) && int(product.source_page, 1)
      && strings(product, "source_catalog source_file approval_status validation_status")
      && strings(product.attributes, "material material_status color_theme flower_type_collection arrangement_type product_line hint_color hint_flower hint_occasion hint_material hint_status")
      && strings(product.knowledge, "knowledge_text collection_key rag_status")
      && strings(product.price_validation, "validation_result action_needed");
  })) return false;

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
