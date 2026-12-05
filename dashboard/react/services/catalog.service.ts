import { fetchPrivateData } from "./standalone.service";
import type { CatalogData } from "../types/catalog";
import { catalogImagePath, validateCatalog } from "./catalog.validator";

const endpoint = "/__kalerose/catalog";

export interface CatalogProvider {
  load(signal: AbortSignal): Promise<CatalogData>;
}

export const snapshotCatalogProvider: CatalogProvider = {
  async load(signal) {
    const response = await fetchPrivateData(endpoint, { signal, cache: "no-store" });
    if (response.status === 404) throw new Error("Snapshot katalog belum tersedia. Hubungi pengelola data.");
    if (!response.ok) throw new Error("Katalog gagal dimuat. Periksa snapshot dan coba lagi.");
    const data: unknown = await response.json();
    if (!validateCatalog(data)) throw new Error("Format data katalog tidak valid.");
    return data;
  },
};

export function catalogImageUrl(path: string) {
  return catalogImagePath.test(path) ? `${endpoint}/images/${path}` : undefined;
}
