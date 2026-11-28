export const catalogCategories = {
  fresh_flower: { label: "Bunga Segar", source: "Fresh Flower" },
  artificial_flower: { label: "Bunga Artifisial", source: "Artificial Flower" },
  special_arrangement: { label: "Rangkaian Khusus", source: "Special Arrangements" },
} as const;

export type CatalogCategory = keyof typeof catalogCategories;
export type CatalogPriceStatus = "ok" | "zero_in_source" | "missing_in_source";

export interface CatalogMetadata {
  schema_version: 1;
  snapshot: string;
  revision: string | null;
  source: string;
  synced_at: string;
  manifest_sha256: string;
}

export interface CatalogProductAttributes {
  material: string;
  material_status: string;
  color_theme: string;
  flower_type_collection: string;
  arrangement_type: string;
  product_line: string;
  hint_color: string;
  hint_flower: string;
  hint_occasion: string;
  hint_material: string;
  hint_status: string;
}

export interface CatalogProduct {
  product_id: string;
  name: string;
  product_type: CatalogCategory;
  collection: string | null;
  price_idr: number | null;
  price_status: CatalogPriceStatus;
  image_path: string;
  description: string | null;
  source_catalog: string;
  source_file: string;
  source_page: number;
  approval_status: string;
  validation_status: string;
  attributes: CatalogProductAttributes;
  knowledge: { knowledge_text: string; collection_key: string; rag_status: string };
  price_validation: { validation_result: string; action_needed: string };
}

export interface CatalogCollection {
  collection_key: string;
  collection: string;
  source_catalog: string;
  intro_text: string;
  persona_text: string;
}

export interface MoneyBouquetRate {
  rate_id: string;
  min_units: number;
  max_units: number | null;
  price_idr: number | null;
  price_type: "fixed" | "contact_us";
  tier_raw: string;
}

export interface MoneyBouquetGallery {
  image_path: string;
  name_raw: string;
  source_page: number;
}

export interface CatalogAddon {
  addon_id: string;
  name_std: string;
  price_idr: number | null;
  price_type: string;
  condition_note: string;
  validation_status: string;
}

export interface CatalogBusinessRule {
  rule_id: string;
  rule_summary: string;
  verified: string;
  status: string;
}

export interface CatalogException {
  exception_id: string;
  item_ref: string;
  category: string;
  description: string;
  evidence: string;
  question: string;
  status: string;
}

export interface CatalogQualitySummary {
  counts: Record<string, number>;
  checks: { check_id: string; description: string; passed: boolean; rows_with_issue: number }[];
}

export interface CatalogData {
  metadata: CatalogMetadata;
  products: CatalogProduct[];
  collections: CatalogCollection[];
  money_rates: MoneyBouquetRate[];
  money_gallery: MoneyBouquetGallery[];
  addons: CatalogAddon[];
  rules: CatalogBusinessRule[];
  exceptions: CatalogException[];
  quality: CatalogQualitySummary;
}
