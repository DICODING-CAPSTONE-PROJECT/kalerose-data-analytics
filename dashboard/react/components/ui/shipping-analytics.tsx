import { ChartGuide } from "./guidance/context";
import { biLabel } from "@/lib/bi-labels";
import { chartTooltip, chartLegend, Explanation } from "./analytics-presentation";
import { money, number, percent, decimal, pValue, segmentLabel } from "@/lib/format-id";
import {
  Truck,
  Wallet,
  Percent,
  Package,
  AlertCircle,
  BarChart3,
  Info
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import {
  useBusinessIntelligence
} from "@/hooks/useBusinessIntelligence";

const statistic = (value: number | null) => value === null ? "—" : decimal(value, 3);

const card =
  "rounded-2xl border border-[#986573]/20 " +
  "bg-[#986573]/[0.035] p-5";

const segmentOrder = [
  "Budget",
  "Standard",
  "Premium",
  "Luxury",
  "Exclusive"
];

export function ShippingAnalytics() {

  const { data, loading, error } =
    useBusinessIntelligence();

  if (loading && !data) {
    return (
      <div role="status">
        Memuat analisis ongkir…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={card} role="alert">
        {error || "Analisis ongkir belum tersedia."}
      </div>
    );
  }

  const s = data.shipping;
  const f = data.financial_summary;

  const segments = [...s.by_segment].sort(
    (a, b) =>
      segmentOrder.indexOf(a.business_segment) -
      segmentOrder.indexOf(b.business_segment)
  );

  const population = [
    {
      name: "Ongkir di Atas Nol",
      value: s.positive_shipping_records,
      color: "#800000"
    },
    {
      name: "Ongkir Nol",
      value: s.zero_shipping_records,
      color: "#D6B4BE"
    }
  ];

  const segmentChart = segments.map(row => ({
    ...row,
    name: segmentLabel(row.business_segment),
    shipping_million:
      row.recorded_shipping_amount / 1000000,
    mean_thousand:
      row.mean_shipping / 1000,
    median_thousand:
      row.median_shipping / 1000,
    positive_median_thousand:
      row.median_positive_shipping === null
        ? null
        : row.median_positive_shipping / 1000
  }));

  const metrics = [
    {
      label: "Total Ongkir",
      value: money(s.recorded_shipping_amount),
      detail: "Seluruh transaksi historis",
      icon: Truck
    },
    {
      label: "Bagian Ongkir dari Nilai Pesanan",
      value: percent(s.shipping_share_pct),
      detail: "Persentase dari total nilai pesanan",
      icon: Percent
    },
    {
      label: "Rata-rata Ongkir di Atas Nol",
      value: money(s.mean_positive_shipping),
      detail:
        number(s.positive_shipping_records) +
        " transaksi dengan ongkir di atas nol",
      icon: Wallet
    },
    {
      label: "Nilai Tengah Ongkir Berbayar",
      value: money(s.median_positive_shipping),
      detail: "Khusus transaksi dengan ongkir tercatat di atas nol",
      icon: BarChart3
    },
    {
      label: "Transaksi dengan Ongkir Nol",
      value: number(s.zero_shipping_records),
      detail:
        percent(s.zero_shipping_rate_pct) +
        " dari transaksi historis",
      icon: Package
    },
    {
      label: "Catatan Ongkir Perlu Diperiksa",
      value: number(s.review_candidates),
      detail: "Menunggu Pemeriksaan",
      icon: AlertCircle
    }
  ];

  return (
    <section className="space-y-6">

      <div>
        <h2 className="text-xl font-semibold">
          Pola Biaya Pengiriman
        </h2>

        <p className="mt-1 text-sm opacity-70">
          Lihat pola ongkir yang tercatat dan catatan yang perlu diperiksa.
        </p>
      </div>

      <div className="rounded-xl border border-[#C8A577]/30 bg-[#C8A577]/10 p-4 text-sm">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0" />
          <p className="font-medium">
            Cara membaca data ongkir
          </p>
        </div>

        <p className="mt-2 opacity-80">
          Ongkir tercatat perlu dicocokkan dengan biaya pengiriman aktual. Ongkir nol belum tentu berarti gratis ongkir atau pesanan diambil sendiri.
        </p>
      </div>

      {/* Financial KPIs */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(item => (
          <div key={item.label} className={card}>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm opacity-70">
                {item.label}
              </span>
              <item.icon className="h-5 w-5 shrink-0 text-[#986573]" />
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

      {/* Shipping population and financial summary */}

      <div className="grid gap-5 xl:grid-cols-2">

        <div className={card}>
          <h3 className="font-semibold">
            Sebaran Transaksi menurut Ongkir
          </h3>
          <ChartGuide chart="shippingDistribution" />

          <p className="mt-1 text-xs opacity-70">
            Transaksi dengan ongkir nol dan di atas nol
          </p>

          <div className="h-[260px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={population}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="58%"
                  outerRadius="85%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {population.map(row => (
                    <Cell key={row.name} fill={row.color} />
                  ))}
                </Pie>

                <Tooltip {...chartTooltip}
                  formatter={value => number(Number(value))}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            {population.map(row => (
              <div
                key={row.name}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-sm"
                    style={{ backgroundColor: row.color }}
                  />
                  {row.name}
                </span>

                <span className="font-medium">
                  {number(row.value)}
                  {" "}(
                  {percent(
                    f.total_transactions > 0
                      ? row.value / f.total_transactions * 100
                      : null
                  )})
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={card}>
          <h3 className="font-semibold">
            Ringkasan Nilai Ongkir
          </h3>

          <p className="mt-1 text-xs opacity-70">
            Ringkasan seluruh transaksi dan transaksi dengan ongkir di atas nol
          </p>

          <div className="mt-5 space-y-5">
            {[
              {
                label: "Rata-rata — semua transaksi",
                value: s.mean_shipping_all
              },
              {
                label: "Nilai tengah — semua transaksi",
                value: s.median_shipping_all
              },
              {
                label: "Rata-rata — ongkir di atas nol",
                value: s.mean_positive_shipping
              },
              {
                label: "Nilai tengah — ongkir di atas nol",
                value: s.median_positive_shipping
              }
            ].map(row => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 border-b border-[#986573]/10 pb-4"
              >
                <span className="text-sm opacity-80">
                  {row.label}
                </span>

                <span className="font-semibold">
                  {money(row.value)}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs opacity-70">
            Ringkasan semua transaksi mencakup ongkir nol. Ringkasan ongkir berbayar hanya mencakup ongkir tercatat di atas nol.
          </p>
        </div>
      </div>

      {/* Shipping contribution by segment */}

      <div className={card}>
        <h3 className="font-semibold">
          Total Ongkir per Kelompok Pesanan
        </h3>
          <ChartGuide chart="shippingTotal" />

        <p className="mb-5 mt-1 text-xs opacity-70">
          Juta rupiah per kelompok
        </p>

        <div className="h-[300px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={segmentChart}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />

              <XAxis dataKey="name" tick={{ fill: "var(--chart-tick)", fontSize: 11 }} />

              <YAxis tick={{ fill: "var(--chart-tick)", fontSize: 11 }} tickFormatter={value => number(Number(value))} />

              <Tooltip {...chartTooltip}
                formatter={value => money(Number(value) * 1000000)}
              />

              <Bar
                dataKey="shipping_million"
                name="Total Ongkir"
                fill="#800000"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Shipping value comparison */}

      <div className={card}>
        <h3 className="font-semibold">
          Perbandingan Nilai Ongkir
        </h3>
          <ChartGuide chart="shippingTypical" />

        <p className="mb-5 mt-1 text-xs opacity-70">
          Ribu rupiah per transaksi
        </p>
        <Explanation>Rata-rata dan nilai tengah ongkir mencakup seluruh transaksi di setiap kelompok. Nilai tengah ongkir berbayar hanya memakai transaksi dengan ongkir tercatat di atas nol. Ongkir nol belum tentu berarti gratis ongkir.</Explanation>

        <div className="h-[320px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={segmentChart}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />

              <XAxis dataKey="name" tick={{ fill: "var(--chart-tick)", fontSize: 11 }} />

              <YAxis tick={{ fill: "var(--chart-tick)", fontSize: 11 }} tickFormatter={value => number(Number(value))} />

              <Tooltip {...chartTooltip}
                formatter={value =>
                  value === null
                    ? "—"
                    : money(Number(value) * 1000)
                }
              />

              <Legend {...chartLegend} />

              <Bar
                dataKey="mean_thousand"
                name="Rata-rata Ongkir"
                fill="#800000"
                radius={[4, 4, 0, 0]}
              />

              <Bar
                dataKey="median_thousand"
                name="Nilai Tengah Ongkir"
                fill="#986573"
                radius={[4, 4, 0, 0]}
              />

              <Bar
                dataKey="positive_median_thousand"
                name="Nilai Tengah Ongkir Berbayar"
                fill="#C8A577"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Segment breakdown */}

      <div className={card}>
        <h3 className="font-semibold">
          Rincian Ongkir per Kelompok
        </h3>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[1100px] text-sm">
            <thead>
              <tr className="border-b border-[#986573]/20 text-left">
                <th className="p-3">Kelompok</th>
                <th className="p-3 text-right">Jumlah Pesanan</th>
                <th className="p-3 text-right">Ongkir</th>
                <th className="p-3 text-right">Rata-rata Ongkir</th>
                <th className="p-3 text-right">Nilai Tengah Ongkir Berbayar</th>
                <th className="p-3 text-right">Ongkir Nol</th>
                <th className="p-3 text-right">Ongkir di Atas Nol</th>
                <th className="p-3 text-right">Persentase Ongkir Nol</th>
                <th className="p-3 text-right">Persentase Nilai Ongkir</th>
              </tr>
            </thead>

            <tbody>
              {segments.map(row => (
                <tr
                  key={row.business_segment}
                  className="border-b border-[#986573]/10 hover:bg-[#986573]/5"
                >
                  <td className="p-3 font-medium">
                    {segmentLabel(row.business_segment)}
                  </td>
                  <td className="p-3 text-right">
                    {number(row.transactions)}
                  </td>
                  <td className="whitespace-nowrap p-3 text-right">
                    {money(row.recorded_shipping_amount)}
                  </td>
                  <td className="whitespace-nowrap p-3 text-right">
                    {money(row.mean_shipping)}
                  </td>
                  <td className="whitespace-nowrap p-3 text-right">
                    {money(row.median_positive_shipping)}
                  </td>
                  <td className="p-3 text-right">
                    {number(row.zero_shipping_records)}
                  </td>
                  <td className="p-3 text-right">
                    {number(row.positive_shipping_records)}
                  </td>
                  <td className="p-3 text-right">
                    {percent(row.zero_shipping_rate_pct)}
                  </td>
                  <td className="p-3 text-right">
                    {percent(row.shipping_share_of_order_pct)}
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr className="border-t border-[#986573]/20 font-semibold">
                <td className="p-3">Total</td>
                <td className="p-3 text-right">
                  {number(f.total_transactions)}
                </td>
                <td className="whitespace-nowrap p-3 text-right">
                  {money(s.recorded_shipping_amount)}
                </td>
                <td className="whitespace-nowrap p-3 text-right">
                  {money(s.mean_shipping_all)}
                </td>
                <td className="whitespace-nowrap p-3 text-right">
                  {money(s.median_positive_shipping)}
                </td>
                <td className="p-3 text-right">
                  {number(s.zero_shipping_records)}
                </td>
                <td className="p-3 text-right">
                  {number(s.positive_shipping_records)}
                </td>
                <td className="p-3 text-right">
                  {percent(s.zero_shipping_rate_pct)}
                </td>
                <td className="p-3 text-right">
                  {percent(s.shipping_share_pct)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <p className="mt-4 text-xs opacity-70">
          Persentase nilai ongkir dihitung dari nilai pesanan pada kelompok yang sama.
        </p>
      </div>

      {/* Advanced statistics */}

      <details className={card}>
        <summary className="cursor-pointer font-semibold">
          Analisis Statistik Lanjutan
        </summary>

        <div className="mt-5 space-y-6">

          <p className="text-sm">Hasil ini membantu meninjau kaitan nilai produk dengan ongkir dan membandingkan ongkir antar kelompok pesanan. Gunakan temuan sebagai bahan pemeriksaan catatan sebelum menentukan kebijakan tarif.</p>
          <div>
            <h4 className="font-medium">
              Analisis Korelasi
            </h4>

            <p className="mt-1 text-xs opacity-70">
              Korelasi menunjukkan hubungan antara nilai produk dan ongkir pada skala −1 hingga +1. Hubungan ini belum menunjukkan sebab-akibat.
            </p>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {s.correlations.map(row => (
                <div
                  key={row.index}
                  className="rounded-xl border border-[#986573]/20 p-4"
                >
                  <p className="text-sm font-medium">
                    {row.method}
                  </p>

                  <p className="mt-1 text-xs opacity-70">
                    {biLabel(row.population)}
                  </p>

                  <p className="mt-3 text-2xl font-semibold">
                    {statistic(row.coefficient)}
                  </p>

                  <div className="relative mt-3 h-3 overflow-hidden rounded-full bg-[#986573]/10">
                    <div
                      className="absolute inset-y-0 w-px bg-current opacity-40"
                      style={{ left: "50%" }}
                    />

                    {row.coefficient !== null && (
                      <div
                        className="absolute h-full rounded-full bg-[#986573]"
                        style={{
                          left: `${
                            row.coefficient >= 0
                              ? 50
                              : 50 + row.coefficient * 50
                          }%`,
                          width: `${
                            Math.min(
                              Math.abs(row.coefficient),
                              1
                            ) * 50
                          }%`
                        }}
                      />
                    )}
                  </div>

                  <div className="mt-1 flex justify-between text-xs opacity-60">
                    <span>-1</span>
                    <span>0</span>
                    <span>+1</span>
                  </div>

                  <div className="mt-4 space-y-1 text-xs opacity-80">
                    <p>
                      Jumlah transaksi: {number(row.transactions)}
                    </p>
                    <p>
                      Nilai p terkoreksi Holm:
                      {" "}{pValue(row.p_value_holm)}
                    </p>
                    <p>
                      Keputusan:
                      {" "}{biLabel(row.decision)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hypothesis testing */}

          <div>
            <h4 className="font-medium">
              Uji Hipotesis
            </h4>

            <p className="mt-1 text-xs opacity-70">
              Uji ini membandingkan kelompok. Koreksi Holm memperhitungkan beberapa uji sekaligus. Ukuran efek membantu melihat besarnya perbedaan.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[1000px] text-sm">
                <thead>
                  <tr className="border-b border-[#986573]/20 text-left">
                    <th className="p-3">Cakupan Transaksi</th>
                    <th className="p-3">Uji</th>
                    <th className="p-3">Perbandingan</th>
                    <th className="p-3 text-right">Statistik Uji</th>
                    <th className="p-3 text-right">Nilai p Terkoreksi</th>
                    <th className="p-3">Ukuran Efek</th>
                    <th className="p-3">Keputusan</th>
                  </tr>
                </thead>

                <tbody>
                  {s.hypothesis_tests.map(row => (
                    <tr
                      key={row.index}
                      className="border-b border-[#986573]/10"
                    >
                      <td className="p-3">
                        {biLabel(row.population)}
                      </td>
                      <td className="p-3 font-medium">
                        {row.test}
                      </td>
                      <td className="p-3">
                        {biLabel(row.comparison)}
                      </td>
                      <td className="p-3 text-right">
                        {statistic(row.statistic)}
                      </td>
                      <td className="p-3 text-right">
                        {pValue(row.p_value_holm)}
                      </td>
                      <td className="p-3">
                        {statistic(row.effect_size)}
                        <p className="text-xs opacity-70">
                          {biLabel(row.effect_size_method)}
                        </p>
                      </td>
                      <td className="p-3">
                        {biLabel(row.decision)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-3 text-xs opacity-70">
              Tinjau besar perbedaan dan kondisi operasional sebelum mengambil keputusan. Setiap metode ukuran efek memiliki cara baca tersendiri. Hasil masih bersifat eksploratif.
            </p>
          </div>

          {/* Sensitivity analysis */}

          <div>
            <h4 className="font-medium">
              Analisis Sensitivitas
            </h4>

            <p className="mt-1 text-xs opacity-70">
              Bandingkan hasil ketika cakupan analisis berbeda, termasuk saat catatan ongkir yang tidak biasa dikeluarkan dari perbandingan.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[850px] text-sm">
                <thead>
                  <tr className="border-b border-[#986573]/20 text-left">
                    <th className="p-3">Cakupan Transaksi</th>
                    <th className="p-3 text-right">Jumlah Catatan</th>
                    <th className="p-3 text-right">Ongkir</th>
                    <th className="p-3 text-right">Rata-rata</th>
                    <th className="p-3 text-right">Nilai Tengah</th>
                    <th className="p-3 text-right">Spearman</th>
                  </tr>
                </thead>

                <tbody>
                  {s.sensitivity.map(row => (
                    <tr
                      key={row.index}
                      className="border-b border-[#986573]/10"
                    >
                      <td className="p-3 font-medium">
                        {biLabel(row.population)}
                      </td>
                      <td className="p-3 text-right">
                        {number(row.transactions)}
                      </td>
                      <td className="whitespace-nowrap p-3 text-right">
                        {money(row.recorded_shipping_amount)}
                      </td>
                      <td className="whitespace-nowrap p-3 text-right">
                        {money(row.mean_shipping)}
                      </td>
                      <td className="whitespace-nowrap p-3 text-right">
                        {money(row.median_shipping)}
                      </td>
                      <td className="p-3 text-right">
                        {statistic(row.spearman_coefficient)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </details>

      {/* Quality and recommendations */}

      <div className={card}>
        <h3 className="font-semibold">
          Kualitas Data Ongkir dan Saran
        </h3>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#986573]/20 p-4">
            <p className="text-sm opacity-70">
              Catatan Perlu Diperiksa
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {number(s.review_candidates)}
            </p>
            <p className="mt-2 text-xs capitalize opacity-70">
              {biLabel(s.outlier_review_status)}
            </p>
          </div>

          <div className="rounded-xl border border-[#986573]/20 p-4">
            <p className="text-sm opacity-70">
              Status Analisis Statistik
            </p>
            <p className="mt-2 font-semibold capitalize">
              {biLabel(s.inference_status)}
            </p>
          </div>

          <div className="rounded-xl border border-[#986573]/20 p-4">
            <p className="text-sm opacity-70">
              Perkiraan Tarif Pengiriman
            </p>
            <p className="mt-2 font-semibold capitalize">
              {biLabel(s.shipping_price_estimator)}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3 text-sm">
          <p>
            <strong>Saran 1</strong>
            {" "}Periksa alasan ongkir nol, misalnya pengambilan sendiri, promosi, biaya yang dibebaskan, atau informasi yang belum dicatat.
          </p>

          <p>
            <strong>Saran 2</strong>
            {" "}Cocokkan nilai ongkir yang tidak biasa dengan dokumen sumber sebelum melakukan koreksi.
          </p>

          <p>
            <strong>Saran 3</strong>
            {" "}Catat wilayah, jarak, kurir, jenis layanan, dan biaya aktual untuk analisis pengiriman berikutnya.
          </p>
        </div>

        <p className="mt-5 text-xs opacity-70">
          Saran ini dapat ditinjau oleh pemilik.
        </p>
      </div>

    </section>
  );
}
