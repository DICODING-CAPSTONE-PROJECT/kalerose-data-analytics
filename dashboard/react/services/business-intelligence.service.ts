import { isPortfolio } from "../lib/portfolio-mode";
import { fetchPrivateData } from "./standalone.service";
import type {
  BusinessIntelligenceData
} from "../types/business-intelligence";

import {
  parseBusinessIntelligence
} from "./business-intelligence.validator";

export type BusinessIntelligenceLoader =
  () => Promise<unknown>;

/**
 * Shared service for all BI dashboard components.
 * Every payload must pass runtime validation.
 */
export async function getBusinessIntelligence(
  loader: BusinessIntelligenceLoader
): Promise<BusinessIntelligenceData> {

  const payload = await loader();

  return parseBusinessIntelligence(payload);
}

/** Same-origin data transport for local middleware and the standalone server. */
export async function getSnapshotBusinessIntelligence():
  Promise<BusinessIntelligenceData> {

  if (isPortfolio) return (await import("./portfolio-data.service")).loadPortfolioBI();
  return getBusinessIntelligence(async () => {

    const response = await fetchPrivateData(
      "/__kalerose/bi",
      {
        cache: "no-store",
        credentials: "same-origin",
        headers: {
          Accept: "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(
        `Data analisis gagal dimuat. Kode HTTP ${response.status}`
      );
    }

    const payload: unknown = await response.json();

    return payload;
  });
}
