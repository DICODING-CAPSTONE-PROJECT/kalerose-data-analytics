import { parseBusinessIntelligence } from "./business-intelligence.validator";
import { validateCatalog } from "./catalog.validator";

async function loadSnapshot(file: "bi" | "catalog", signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(`/portfolio-data/${file}.json`, { signal });
  if (!response.ok) throw new Error("Snapshot demonstrasi tidak tersedia.");
  return response.json();
}

export async function loadPortfolioBI() {
  return parseBusinessIntelligence(await loadSnapshot("bi"), true);
}

export async function loadPortfolioCatalog(signal: AbortSignal) {
  const data = await loadSnapshot("catalog", signal);
  if (!validateCatalog(data, true)) throw new Error("Katalog demonstrasi tidak valid.");
  return data;
}
