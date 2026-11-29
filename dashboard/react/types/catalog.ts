export const catalogCategories = {
  fresh_flower: { label: "Bunga Segar", source: "Fresh Flower" },
  artificial_flower: { label: "Bunga Artifisial", source: "Artificial Flower" },
  special_arrangement: { label: "Rangkaian Khusus", source: "Special Arrangements" },
} as const;

export type CatalogCategory = keyof typeof catalogCategories;
export type CatalogPriceStatus = "ok" | "zero_in_source" | "missing_in_source";

export const businessPricingLabels = {
  fixed_price: "Harga tetap",
  custom_price: "Harga menyesuaikan",
  by_request: "By Request",
  unavailable: "Harga belum tersedia",
} as const;
export type BusinessPricingStatus = keyof typeof businessPricingLabels;
export type ManualAvailability = "available" | "unavailable" | "unknown";

export interface CatalogProductImage {
  image_path: string;
  source_product_id: string;
  source_catalog: string;
  source_file: string;
  source_page: number;
  source_image_file: string;
}

export interface CatalogVariant {
  variant_id: string;
  product_id: string;
  source_product_id: string;
  variant_name: string;
  variant_attributes: Record<string, string>;
  image_path: string | null;
  price_override_idr: number | null;
  availability_status: string | null;
}

export interface CatalogIdMapping {
  legacy_product_id: string;
  canonical_product_id: string;
  variant_id: string;
  mapping_reason: string;
  mapping_status: "approved";
  source_key: string;
  raw_id: string;
  business_validation_reference: string;
}

export interface CatalogMetadata {
  schema_version: 1 | "1.1.0-draft";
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
  source_price_idr?: number | null;
  business_pricing_status?: BusinessPricingStatus;
  pricing_note?: string;
  requires_admin_contact?: boolean;
  explicitly_free?: boolean;
  business_validation_status?: "confirmed";
  business_validation_reference?: string;
  availability_note?: string;
  images?: CatalogProductImage[];
  variants?: CatalogVariant[];
  legacy_id_mappings?: CatalogIdMapping[];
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
  business_validations?: { validation_id: string; implementation_status: "implemented" | "pending" | "unresolved" }[];
  products: CatalogProduct[];
  collections: CatalogCollection[];
  money_rates: MoneyBouquetRate[];
  money_gallery: MoneyBouquetGallery[];
  addons: CatalogAddon[];
  rules: CatalogBusinessRule[];
  exceptions: CatalogException[];
  quality: CatalogQualitySummary;
}
