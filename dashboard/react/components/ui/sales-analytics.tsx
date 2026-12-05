import { ChartGuide } from "./guidance/context";
import { chartTooltip, chartLegend, Explanation } from "./analytics-presentation";
import { money, number, percent, monthName, shortMonth } from "@/lib/format-id";
import {
  CalendarDays,
  ShoppingBag,
  Wallet,
  AlertCircle
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from "recharts";

import {
  useBusinessIntelligence
} from "@/hooks/useBusinessIntelligence";

const card =
  "rounded-2xl border border-[#986573]/20 " +
  "bg-[#986573]/[0.035] p-5";

const monthlyAxis = {
  dataKey: "month",
  tickFormatter: shortMonth,
  tick: { fill: "var(--chart-tick)", fontSize: 12 },
  angle: -35,
  textAnchor: "end" as const,
  interval: 0,
  height: 68,
  padding: { left: 16, right: 10 },
};

export function SalesAnalytics() {

  const { data, loading, error } =
    useBusinessIntelligence();

  if (loading && !data) {
    return <div role="status">Memuat analisis penjualan…</div>;
  }

  if (error || !data) {
    return (
      <div className={card} role="alert">
        {error || "Analisis penjualan belum tersedia."}
      </div>
    );
  }

  const t = data.temporal;
  const f = data.financial_summary;
  const q = data.data_quality;

  const months = [...t.monthly_performance].sort(
    (a, b) => a.month.localeCompare(b.month)
  );

  const peakAmount = [...months].sort(
    (a, b) =>
      b.recorded_order_amount - a.recorded_order_amount
  )[0];

  const peakVolume = [...months].sort(
    (a, b) => b.transactions - a.transactions
  )[0];

  const allocatedShare = f.recorded_order_amount > 0
    ? t.dated_amount / f.recorded_order_amount * 100
    : 0;

  const chartData = months.map(row => ({
    ...row,
    product_million: row.recorded_product_amount / 1000000,
    shipping_million: row.recorded_shipping_amount / 1000000,
    aov_thousand: row.average_order_value / 1000
  }));

  const metrics = [
    {
      label: "Bulan dengan Nilai Pesanan Tertinggi",
      value: peakAmount
        ? monthName(peakAmount.month)
        : "—",
      detail: peakAmount
        ? money(peakAmount.recorded_order_amount)
        : "Belum ada data bulanan",
      icon: CalendarDays
    },
    {
      label: "Bulan dengan Pesanan Terbanyak",
      value: peakVolume
        ? monthName(peakVolume.month)
        : "—",
      detail: peakVolume
        ? number(peakVolume.transactions) + " transaksi"
        : "Belum ada data bulanan",
      icon: ShoppingBag
    },
    {
      label: "Nilai Pesanan Bertanggal",
      value: money(t.dated_amount),
      detail: number(t.dated_transactions) + " transaksi bertanggal",
      icon: Wallet
    },
    {
      label: "Nilai Pesanan Tanpa Tanggal",
      value: money(t.unallocated_amount),
      detail: number(q.missing_dates) + " transaksi tanpa tanggal",
      icon: AlertCircle
    }
  ];

  return (
    <section className="space-y-6">

      <div>
        <h2 className="text-xl font-semibold">
          Kinerja Penjualan Bulanan
        </h2>
        <p className="mt-1 text-sm opacity-70">
          Lihat perubahan nilai dan jumlah pesanan dari bulan ke bulan.
        </p>
      </div>

      <div className="rounded-xl border border-[#C8A577]/30 bg-[#C8A577]/10 p-4 text-sm">
        <p className="font-medium">
          Kelengkapan catatan bulanan belum diverifikasi
        </p>
        <p className="mt-1 opacity-80">
          Analisis bulanan memakai tanggal tercatat dan tanggal perkiraan. Nilai pesanan yang tampil belum dicocokkan dengan pembayaran. Perubahan bulanan juga dapat dipengaruhi oleh kelengkapan catatan.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(item => (
          <div key={item.label} className={card}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm opacity-70">
                {item.label}
              </span>
              <item.icon className="h-5 w-5 text-[#986573]" />
            </div>
            <p className="mt-4 break-words text-xl font-semibold">
              {item.value}
            </p>
            <p className="mt-2 text-xs opacity-70">
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      <div className={card}>
        <h3 className="font-semibold">
          Cakupan Nilai Pesanan Bulanan
        </h3>

        <div className="mt-5 flex h-5 overflow-hidden rounded-full bg-[#986573]/10">
          <div
            style={{
              width: `${allocatedShare}%`,
              backgroundColor: "#986573"
            }}
          />
          <div
            style={{
              width: `${f.recorded_order_amount > 0 ? 100 - allocatedShare : 0}%`,
              backgroundColor: "#C8A577"
            }}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm opacity-70">
              Nilai pesanan yang masuk laporan bulanan
            </p>
            <p className="font-semibold">
              {money(t.dated_amount)} ({percent(allocatedShare)})
            </p>
          </div>
          <div>
            <p className="text-sm opacity-70">
              Nilai Pesanan Tanpa Tanggal
            </p>
            <p className="font-semibold">
              {money(t.unallocated_amount)}
              {" "}({percent(q.unallocated_amount_share_pct)})
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 min-[1380px]:grid-cols-2">

        <div className={card}>
          <h3 className="font-semibold">
            Tren Rata-rata Nilai Pesanan
          </h3>
          <ChartGuide chart="average" />
          <p className="mb-5 mt-1 text-xs opacity-70">
            Ribu rupiah per pesanan bertanggal
          </p>
          <Explanation>Nilai pesanan dibagi jumlah transaksi bertanggal pada bulan tersebut, termasuk ongkir.</Explanation>

          <div className="monthly-chart-scroll" tabIndex={0} role="region" aria-label="Grafik bulanan, geser untuk melihat semua periode">
            <div className="monthly-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis {...monthlyAxis} />
                    <YAxis tick={{ fill: "var(--chart-tick)", fontSize: 10 }} tickFormatter={value => number(Number(value))} />
                    <Tooltip {...chartTooltip}
                      labelFormatter={label => monthName(String(label))}
                      formatter={value => money(Number(value) * 1000)}
                    />
                    <Line
                      type="linear"
                      dataKey="aov_thousand"
                      name="Rata-rata Nilai Pesanan"
                      stroke="#986573"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className={card}>
          <h3 className="font-semibold">
            Perbandingan Nilai Produk dan Ongkir
          </h3>
          <ChartGuide chart="productShipping" />
          <p className="mb-5 mt-1 text-xs opacity-70">
            Juta rupiah per bulan
          </p>

          <div className="monthly-chart-scroll" tabIndex={0} role="region" aria-label="Grafik bulanan, geser untuk melihat semua periode">
            <div className="monthly-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis {...monthlyAxis} />
                    <YAxis tick={{ fill: "var(--chart-tick)", fontSize: 10 }} tickFormatter={value => number(Number(value))} />
                    <Tooltip {...chartTooltip}
                      labelFormatter={label => monthName(String(label))}
                      formatter={value => money(Number(value) * 1000000)}
                    />
                    <Legend {...chartLegend} />
                    <Bar
                      dataKey="product_million"
                      name="Nilai Produk"
                      stackId="amount"
                      fill="#800000"
                    />
                    <Bar
                      dataKey="shipping_million"
                      name="Ongkir"
                      stackId="amount"
                      fill="#C8A577"
                    />
                  </BarChart>
                </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>

      <div className={card}>
        <h3 className="font-semibold">
          Perubahan Bulanan
        </h3>
          <ChartGuide chart="monthlyChange" />

        <p className="mb-5 mt-1 text-xs opacity-70">
          Perubahan dibandingkan bulan sebelumnya dalam data. Bagian kosong berarti pembanding yang valid belum tersedia.
        </p>

        <div className="monthly-chart-scroll" tabIndex={0} role="region" aria-label="Grafik bulanan, geser untuk melihat semua periode">
            <div className="monthly-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis {...monthlyAxis} />
                  <YAxis
                    tick={{ fill: "var(--chart-tick)", fontSize: 10 }}
                    tickFormatter={value => `${number(Number(value))}%`}
                  />
                  <Tooltip {...chartTooltip}
                    labelFormatter={label => monthName(String(label))}
                    formatter={value => percent(Number(value))}
                  />
                  <Bar
                    dataKey="mom_growth_pct"
                    name="Perubahan Bulanan"
                    fill="#986573"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
        </div>
      </div>

      <div className={card}>

        <h3 className="font-semibold">
          Rincian Kinerja Bulanan
        </h3>

        <p className="mb-5 mt-1 text-xs opacity-70">
          {number(t.observed_months)} bulan tercatat. Kelengkapan catatan bulanan masih perlu diperiksa.
        </p>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[900px] text-sm">

            <thead>
              <tr className="border-b border-[#986573]/20 text-left">
                <th className="p-3">Bulan</th>
                <th className="p-3 text-right">Jumlah Pesanan</th>
                <th className="p-3 text-right">Produk</th>
                <th className="p-3 text-right">Ongkir</th>
                <th className="p-3 text-right">Nilai Pesanan</th>
                <th className="p-3 text-right">Rata-rata Nilai Pesanan</th>
                <th className="p-3 text-right">Perubahan Bulanan</th>
                <th className="p-3 text-right">Tanggal Tercatat</th>
                <th className="p-3 text-right">Tanggal Perkiraan</th>
              </tr>
            </thead>

            <tbody>
              {months.map(row => (
                <tr
                  key={row.month}
                  className="border-b border-[#986573]/10 hover:bg-[#986573]/5"
                >
                  <td className="whitespace-nowrap p-3">
                    {monthName(row.month)}
                  </td>
                  <td className="p-3 text-right">
                    {number(row.transactions)}
                  </td>
                  <td className="whitespace-nowrap p-3 text-right">
                    {money(row.recorded_product_amount)}
                  </td>
                  <td className="whitespace-nowrap p-3 text-right">
                    {money(row.recorded_shipping_amount)}
                  </td>
                  <td className="whitespace-nowrap p-3 text-right font-medium">
                    {money(row.recorded_order_amount)}
                  </td>
                  <td className="whitespace-nowrap p-3 text-right">
                    {money(row.average_order_value)}
                  </td>
                  <td className="p-3 text-right">
                    {row.mom_growth_pct === null
                      ? "—"
                      : percent(row.mom_growth_pct)}
                  </td>
                  <td className="p-3 text-right">
                    {number(row.original_dates)}
                  </td>
                  <td className="p-3 text-right">
                    {number(row.inferred_dates)}
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr className="font-semibold">
                <td className="p-3">Total Bertanggal</td>
                <td className="p-3 text-right">
                  {number(t.dated_transactions)}
                </td>
                <td className="whitespace-nowrap p-3 text-right">
                  {money(months.reduce(
                    (sum, row) => sum + row.recorded_product_amount, 0
                  ))}
                </td>
                <td className="whitespace-nowrap p-3 text-right">
                  {money(months.reduce(
                    (sum, row) => sum + row.recorded_shipping_amount, 0
                  ))}
                </td>
                <td className="whitespace-nowrap p-3 text-right">
                  {money(t.dated_amount)}
                </td>
                <td className="whitespace-nowrap p-3 text-right">
                  {t.dated_transactions > 0
                    ? money(t.dated_amount / t.dated_transactions)
                    : "—"}
                </td>
                <td className="p-3 text-right">—</td>
                <td className="p-3 text-right">
                  {number(q.original_dates)}
                </td>
                <td className="p-3 text-right">
                  {number(q.inferred_dates)}
                </td>
              </tr>
            </tfoot>

          </table>
        </div>
      </div>

    </section>
  );
}
