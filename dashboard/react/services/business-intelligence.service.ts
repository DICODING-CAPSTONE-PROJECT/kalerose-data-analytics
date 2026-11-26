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

/**
 * Local development transport.
 * The protected local endpoint will be configured
 * after contract validation succeeds.
 */
export async function getLocalBusinessIntelligence():
  Promise<BusinessIntelligenceData> {

  if (!import.meta.env.DEV) {
    throw new Error(
      "Data internal hanya tersedia di server pengembangan lokal."
    );
  }

  const mode =
    import.meta.env.VITE_DATA_SOURCE || "local";

  if (mode !== "local") {
    throw new Error(
      "Integrasi API untuk data analisis masih menunggu persetujuan."
    );
  }

  return getBusinessIntelligence(async () => {

    const response = await fetch(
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
