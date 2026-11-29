import { useEffect, useState } from "react";
import { BackendApiError, operationalMonthly, operationalProducts, operationalQuality, operationalSummary } from "@/services/backend-api.service";

type Row = [string, string | number, ...(string | number)[]];
type Panel = { headers: string[]; rows: Row[]; note?: string };
type Loader = (token: string, signal: AbortSignal) => Promise<Panel>;
const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

const availabilityLabels = {
  available: "Tersedia",
  unavailable: "Tidak tersedia",
  unknown: "Belum diketahui",
} as const;

const loaders: Partial<Record<string, Loader>> = {
  overview: async (token, signal) => {
    const data = await operationalSummary(token, signal);
    return {
      headers: ["Metrik", "Nilai"],
      rows: [["Pesanan", data.orders], ["Nilai pesanan tercatat", rupiah.format(data.amount)], ["Rata-rata nilai pesanan", rupiah.format(data.average)]],
      note: "Mencakup pesanan historis dan operasional yang tidak dibatalkan, termasuk status pembayaran yang belum diketahui.",
    };
  },
  sales: async (token, signal) => ({
    headers: ["Bulan", "Pesanan", "Nilai pesanan tercatat", "Ongkir"],
    rows: (await operationalMonthly(token, signal)).map(row => [row.month, row.orders, rupiah.format(row.amount), rupiah.format(row.shipping)]),
    note: "Mencakup pesanan historis dan operasional bertanggal asli atau inferensi yang tidak dibatalkan.",
  }),
  quality: async (token, signal) => {
    const data = await operationalQuality(token, signal);
    return {
      headers: ["Metrik", "Jumlah"],
      rows: [["Seluruh pesanan", data.orders], ["Historis", data.historical], ["Operasional", data.live], ["Tanpa tanggal", data.undated]],
    };
  },
  catalog: async (token, signal) => ({
    headers: ["ID produk", "Nama", "Harga", "Ketersediaan", "Stok tercatat"],
    rows: (await operationalProducts(token, signal)).map(product => [product.id, product.name, rupiah.format(product.price), availabilityLabels[product.availability], product.stock ?? "Belum diketahui"]),
    note: "Daftar produk API. Galeri katalog, varian, dan layanan tambahan menunggu kontrak backend.",
  }),
};

export function BackendDashboardPanel({ page, token, refresh }: { page: string; token: string; refresh: number }) {
  const loader = loaders[page];
  const [result, setResult] = useState<Panel | BackendApiError | null>(null);

  useEffect(() => {
    if (!loader) return;
    const controller = new AbortController();
    setResult(null);
    loader(token, controller.signal).then(data => {
      if (!controller.signal.aborted) setResult(data);
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setResult(error instanceof BackendApiError
        ? error : new BackendApiError("Data API gagal dimuat."));
    });
    return () => controller.abort();
  }, [loader, token, refresh]);

  if (!loader) return <section className="panel">Halaman ini memerlukan kontrak analitik historis yang belum tersedia melalui API.</section>;
  if (result instanceof BackendApiError) return <section className="panel" role="alert">{result.message}
    {result.status === 401 && " Keluar dan masuk kembali untuk memperbarui sesi."}
  </section>;
  if (!result) return <section className="panel" role="status">Memuat data API…</section>;

  return (
    <section className="panel space-y-3">
      {result.note && <p>{result.note}</p>}
      {!result.rows.length ? <p>Belum ada data.</p> : (
        <div className="overflow-x-auto">
          <table className="catalog-table w-full text-left">
            <thead><tr>{result.headers.map(header => <th key={header} scope="col" className="px-3 py-2">{header}</th>)}</tr></thead>
            <tbody>{result.rows.map(([key, ...values]) => <tr key={key} className="border-t border-border">
              <th scope="row" className="px-3 py-2 font-medium">{key}</th>
              {values.map((value, index) => <td key={result.headers[index + 1]} className="px-3 py-2">{value}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
