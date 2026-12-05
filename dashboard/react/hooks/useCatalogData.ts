import { useCallback, useEffect, useState } from "react";
import { snapshotCatalogProvider, type CatalogProvider } from "../services/catalog.service";
import type { CatalogData } from "../types/catalog";

export function useCatalogData(provider: CatalogProvider = snapshotCatalogProvider) {
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<CatalogData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    provider.load(controller.signal).then(payload => {
      if (!controller.signal.aborted) setData(payload);
    }).catch(() => {
      if (!controller.signal.aborted) {
        setError("Katalog belum berhasil dimuat. Pilih Perbarui Data. Jika masalah berlanjut, hubungi pengelola sistem.");
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [provider, version]);

  const refresh = useCallback(() => {
    setError(null);
    setLoading(true);
    setVersion(current => current + 1);
  }, []);

  return { data, error, loading, refresh };
}
