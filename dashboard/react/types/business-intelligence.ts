/**
 * KALEROSE Business Intelligence Data Contract
 *
 * Schema version: 1.0.0-draft
 * Data classification: Internal
 * Financial scope: Recorded, not payment verified
 */

export type BIDateQuality =
  | "original"
  | "inferred"
  | "not_recorded";

export type BusinessSegment =
  | "Budget"
  | "Standard"
  | "Premium"
  | "Luxury"
  | "Exclusive";

export type BusinessPriority =
  | "High"
  | "Medium"
  | "Low";

export interface BIMetadata {
  project: string;
  data_scope: string;
  currency: string;
  source_sha256: string;
  financial_status: string;
  data_classification: string;
  publication_status: string;
  database_status: string;
  api_contract_status: string;
  forecasting_status: string;
  product_semantic_review: string;
  product_report_inventory: string;
}

// 1. Financial Intelligence

export interface FinancialSummary {
  total_transactions: number;
  recorded_product_amount: number;
  recorded_shipping_amount: number;
  recorded_order_amount: number;
  average_order_value: number;
  median_order_value: number;
  minimum_order_value: number;
  maximum_order_value: number;
  shipping_share_pct: number;
  zero_shipping_records: number;
  zero_shipping_rate_pct: number;
  positive_shipping_records: number;
  median_positive_shipping: number | null;
}

// Shared financial metrics

export interface FinancialMetrics {
  transactions: number;
  recorded_product_amount: number;
  recorded_shipping_amount: number;
  recorded_order_amount: number;
  average_order_value: number;
  median_order_value: number;
}

export interface ContributionMetrics
  extends FinancialMetrics {
  transaction_share_pct: number;
  product_amount_share_pct: number;
  order_amount_share_pct: number;
}

// 2. Temporal Intelligence

export interface MonthlyPerformance
  extends FinancialMetrics {
  month: string;
  original_dates: number;
  inferred_dates: number;
  mom_growth_pct: number | null;
  reporting_completeness: string;
}

export interface TemporalIntelligence {
  observed_months: number;
  dated_transactions: number;
  dated_amount: number;
  unallocated_amount: number;
  peak_months: string[];
  reporting_completeness: string;
  monthly_performance: MonthlyPerformance[];
}

// 3. Product Intelligence

export interface ProductPerformance
  extends ContributionMetrics {
  business_product_label: string;
}

// 4. Order Segmentation

export interface OrderSegmentPerformance
  extends ContributionMetrics {
  business_segment: BusinessSegment;
}

// 5. Value Concentration

export interface ValueConcentration {
  top_percentage: number;
  transactions: number;
  recorded_order_amount: number;
  amount_share_pct: number;
}

// 6. Shipping Intelligence

export interface ShippingCorrelation {
  index: number;
  population: string;
  method: string;
  transactions: number;
  coefficient: number | null;
  p_value: number | null;
  status: string;
  p_value_holm: number | null;
  decision: string;
}

export interface ShippingHypothesisTest {
  index: number;
  population: string;
  test: string;
  comparison: string;
  group_sizes: string;
  statistic: number | null;
  p_value: number | null;
  effect_size: number | null;
  effect_size_method: string;
  status: string;
  p_value_holm: number | null;
  decision: string;
}

export interface ShippingSensitivity {
  index: number;
  population: string;
  transactions: number;
  recorded_shipping_amount: number;
  mean_shipping: number;
  median_shipping: number;
  spearman_coefficient: number | null;
}

export interface ShippingBySegment {
  business_segment: BusinessSegment;
  transactions: number;
  recorded_product_amount: number;
  recorded_shipping_amount: number;
  recorded_order_amount: number;
  mean_shipping: number;
  median_shipping: number;
  average_order_value: number;
  zero_shipping_records: number;
  positive_shipping_records: number;
  mean_positive_shipping: number | null;
  median_positive_shipping: number | null;
  transaction_share_pct: number;
  zero_shipping_rate_pct: number;
  shipping_share_of_order_pct: number;
}

export interface ShippingIntelligence {
  recorded_shipping_amount: number;
  mean_shipping_all: number;
  median_shipping_all: number;
  mean_positive_shipping: number | null;
  median_positive_shipping: number | null;
  zero_shipping_records: number;
  zero_shipping_rate_pct: number;
  positive_shipping_records: number;
  shipping_share_pct: number;
  review_candidates: number;
  outlier_review_status: string;
  correlations: ShippingCorrelation[];
  hypothesis_tests: ShippingHypothesisTest[];
  sensitivity: ShippingSensitivity[];
  by_segment: ShippingBySegment[];
  inference_status: string;
  shipping_price_estimator: string;
}

// 7. Data Quality Intelligence

export interface DateQualityBreakdown {
  date_quality: BIDateQuality;
  transactions: number;
  recorded_order_amount: number;
  transaction_share_pct: number;
  amount_share_pct: number;
}

export interface DataQualityIntelligence {
  total_transactions: number;
  original_dates: number;
  inferred_dates: number;
  missing_dates: number;
  dated_transactions: number;
  dated_transaction_coverage_pct: number;
  original_date_coverage_pct: number;
  period_allocatable_amount: number;
  unallocated_amount: number;
  unallocated_amount_share_pct: number;
  missing_product_names: number;
  missing_product_name_pct: number;
  shipping_review_candidates: number;
  product_semantic_review: string;
  payment_verification: string;
  reporting_completeness: string;
  date_quality_breakdown: DateQualityBreakdown[];
}

// 8. Business Risk Intelligence

export interface BusinessRisk {
  risk_id: string;
  risk: string;
  evidence: string;
  impact: string;
  proposed_priority: BusinessPriority;
}

// 9. Business Recommendations

export interface BusinessRecommendation {
  insight_id: string;
  dimension: string;
  finding: string;
  recommended_action: string;
  proposed_priority: BusinessPriority;
  suggested_responsible_role: string;
  status: string;
}

// 10. KPI Governance

export interface KPIDefinition {
  kpi_id: string;
  display_name: string;
  formula: string;
  unit: string;
  population: string;
  interpretation_limit: string;
  target: number | null;
  target_status: string;
}

// 11. Unsupported Analytics

export interface UnsupportedMetric {
  metric: string;
  required_data: string;
}

// 12. Master Business Intelligence Contract

export interface BusinessIntelligenceData {
  schema_version: string;
  metadata: BIMetadata;
  financial_summary: FinancialSummary;
  temporal: TemporalIntelligence;
  product_performance: ProductPerformance[];
  order_segments: OrderSegmentPerformance[];
  value_concentration: ValueConcentration[];
  shipping: ShippingIntelligence;
  data_quality: DataQualityIntelligence;
  business_risks: BusinessRisk[];
  recommendations: BusinessRecommendation[];
  kpi_dictionary: KPIDefinition[];
  unsupported_metrics: UnsupportedMetric[];
}
