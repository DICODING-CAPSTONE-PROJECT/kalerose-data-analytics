export type DataSource = "local" | "api" | "standalone" | "portfolio";

export type DateQuality =
  | "original"
  | "inferred"
  | "not_recorded";

export type UserRole = "admin" | "superadmin";

export interface DashboardSummary {
  total_revenue: number;
  total_transactions: number;
  average_order_value: number;
}

export interface MonthlySales {
  month: string;
  transactions: number;
  revenue: number;
}

export interface DashboardData {
  metadata?: Record<string, unknown>;
  summary: DashboardSummary;
  monthly_sales: MonthlySales[];
}

export interface DateQualityMetric {
  date_quality: DateQuality;
  transactions: number;
  total_amount: number;
}

export interface HistoricalDataQuality {
  total_transactions: number;
  original_dates: number;
  inferred_dates: number;
  missing_dates: number;
  missing_product_names: number;
  unallocated_amount: number;
  period_allocatable_amount: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface SalesReportFilter {
  year: number;
  month?: number;
}
