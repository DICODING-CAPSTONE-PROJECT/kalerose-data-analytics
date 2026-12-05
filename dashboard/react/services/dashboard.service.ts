import { isPortfolio } from "../lib/portfolio-mode";
import { getSnapshotBusinessIntelligence } from "./business-intelligence.service";
import type { BusinessIntelligenceData } from "../types/business-intelligence";
import type { DashboardData, DataSource } from "../types/dashboard";

export function getDataSource(): DataSource {
  if (isPortfolio) return "portfolio";
  const source = import.meta.env.VITE_DATA_SOURCE;
  if (import.meta.env.DEV && (source === undefined || source === "local")) return "local";
  if (source === undefined || source === "local" || source === "standalone") return "standalone";
  if (source === "api") return "api";
  throw new Error("Konfigurasi sumber data dasbor tidak valid.");
}

export function toDashboardData(bi: BusinessIntelligenceData): DashboardData {
  const financial = bi.financial_summary;
  return {
    metadata: {
      financial_status: bi.metadata.financial_status,
      data_scope: bi.metadata.data_scope,
      source: "business_intelligence"
    },
    summary: {
      total_revenue: financial.recorded_order_amount,
      total_transactions: financial.total_transactions,
      average_order_value: financial.average_order_value
    },
    monthly_sales: bi.temporal.monthly_performance.map(row => ({
      month: row.month,
      transactions: row.transactions,
      revenue: row.recorded_order_amount
    }))
  };
}

export async function getDashboardData(): Promise<DashboardData> {
  if (getDataSource() === "api") {
    throw new Error("Mode API masih menunggu kesepakatan integrasi dan autentikasi.");
  }
  return toDashboardData(await getSnapshotBusinessIntelligence());
}
