import type { CatalogData } from "../types/catalog";
import { catalogImagePath, validateCatalog } from "./catalog.validator";

const endpoint = "/__kalerose/catalog";

export interface CatalogProvider {
  load(signal: AbortSignal): Promise<CatalogData>;
}

export const localCatalogProvider: CatalogProvider = {
  async load(signal) {
    if (!import.meta.env.DEV) throw new Error("Katalog lokal tersedia di server pengembangan.");
    const response = await fetch(endpoint, { signal, cache: "no-store" });
    if (response.status === 404) throw new Error("Snapshot katalog lokal belum tersedia. Jalankan sinkronisasi katalog.");
    if (!response.ok) throw new Error("Katalog gagal dimuat. Periksa snapshot lokal dan coba lagi.");
    const data: unknown = await response.json();
    if (!validateCatalog(data)) throw new Error("Format data katalog tidak valid.");
    return data;
  },
};

export function catalogImageUrl(path: string) {
  return catalogImagePath.test(path) ? `${endpoint}/images/${path}` : undefined;
}
