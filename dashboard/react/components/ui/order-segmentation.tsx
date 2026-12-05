import { ChartGuide } from "./guidance/context";
import { chartTooltip, chartLegend, Explanation } from "./analytics-presentation";
import { money, number, percent, segmentLabel } from "@/lib/format-id";
import {
  Layers,
  ShoppingBag,
  Wallet,
  TrendingUp,
  Lightbulb
} from "lucide-react";

import {
  ResponsiveContainer,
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

const colors: Record<string, string> = {
  Budget: "#D6B4BE",
  Standard: "#800000",
  Premium: "#986573",
  Luxury: "#C8A577",
  Exclusive: "#849C86"
};

export function OrderSegmentation() {

  const { data, loading, error } =
    useBusinessIntelligence();

  if (loading && !data) {
    return (
      <div role="status">
        Memuat kelompok nilai pesanan…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={card} role="alert">
        {error || "Kelompok nilai pesanan belum tersedia."}
      </div>
    );
  }

  const f = data.financial_summary;

  const segments = [...data.order_segments].sort(
    (a, b) =>
      segmentOrder.indexOf(a.business_segment) -
      segmentOrder.indexOf(b.business_segment)
  );

  const dominant = [...segments].sort(
    (a, b) => b.transactions - a.transactions
  )[0];

  const core = segments.filter(
    row =>
      row.business_segment === "Standard" ||
      row.business_segment === "Premium"
  );

  const highValue = segments.filter(
    row =>
      row.business_segment === "Luxury" ||
      row.business_segment === "Exclusive"
  );

  const coreCount = core.reduce(
    (sum, row) => sum + row.transactions, 0
  );

  const coreAmount = core.reduce(
    (sum, row) => sum + row.recorded_product_amount, 0
  );

  const highCount = highValue.reduce(
    (sum, row) => sum + row.transactions, 0
  );

  const highAmount = highValue.reduce(
    (sum, row) => sum + row.recorded_product_amount, 0
  );

  const share = (value: number, total: number) =>
    total > 0 ? value / total * 100 : 0;

  const coreCountShare = share(
    coreCount, f.total_transactions
  );

  const coreAmountShare = share(
    coreAmount, f.recorded_product_amount
  );

  const highCountShare = share(
    highCount, f.total_transactions
  );

  const highAmountShare = share(
    highAmount, f.recorded_product_amount
  );

  const chartData = segments.map(row => ({
    ...row,
    name: segmentLabel(row.business_segment),
    aov_thousand: row.average_order_value / 1000,
    median_thousand: row.median_order_value / 1000
  }));

  const metrics = [
    {
      label: "Jumlah Kelompok",
      value: number(segments.length),
      detail: "Rentang nilai untuk analisis",
      icon: Layers
    },
    {
      label: "Kelompok Terbanyak",
      value: dominant ? segmentLabel(dominant.business_segment) : "—",
      detail: dominant
        ? number(dominant.transactions) + " transaksi"
        : "Belum ada catatan",
      icon: ShoppingBag
    },
    {
      label: "Persentase Transaksi Standar dan Premium",
      value: percent(coreCountShare),
      detail: "Transaksi pada kelompok Standar dan Premium",
      icon: Wallet
    },
    {
      label: "Kontribusi Kelompok Bernilai Tinggi",
      value: percent(highAmountShare),
      detail: "Nilai produk kelompok Mewah dan Eksklusif",
      icon: TrendingUp
    }
  ];

  return (
    <section className="space-y-6">

      <div>
        <h2 className="text-xl font-semibold">
          Sebaran Nilai Pesanan
        </h2>
        <p className="mt-1 text-sm opacity-70">
          Lihat rentang harga tempat sebagian besar pesanan berada.
        </p>
      </div>

      <div className="rounded-xl border border-[#C8A577]/30 bg-[#C8A577]/10 p-4 text-sm">
        <p className="font-medium">
          Dasar pengelompokan
        </p>
        <p className="mt-1 opacity-80">
          Pesanan dikelompokkan menurut nilai produk sebelum ongkir. Rentang ini digunakan untuk analisis pesanan. Penetapan harga memerlukan keputusan pemilik.
        </p>
      </div>

      {/* KPI cards */}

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

      {/* Transaction and product amount distribution */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        <div className={card}>
          <h3 className="font-semibold">
            Sebaran Transaksi
          </h3>
          <ChartGuide chart="segmentVolume" />

          <p className="mb-5 mt-1 text-xs opacity-70">
            Bagian dari seluruh transaksi historis
          </p>

          <div className="space-y-5">
            {segments.map(row => (
              <div
                key={row.business_segment}
                className="space-y-2"
              >
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span>{segmentLabel(row.business_segment)}</span>
                  <span className="font-medium">
                    {number(row.transactions)}
                    {" "}({percent(row.transaction_share_pct)})
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-[#986573]/10">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${row.transaction_share_pct}%`,
                      backgroundColor: colors[row.business_segment]
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={card}>
          <h3 className="font-semibold">
            Kontribusi Nilai Produk
          </h3>
          <ChartGuide chart="segmentShare" />

          <p className="mb-5 mt-1 text-xs opacity-70">
            Bagian dari total nilai produk sebelum ongkir
          </p>

          <div className="space-y-5">
            {segments.map(row => (
              <div
                key={row.business_segment}
                className="space-y-2"
              >
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span>{segmentLabel(row.business_segment)}</span>
                  <span className="font-medium">
                    {money(row.recorded_product_amount)}
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-[#986573]/10">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${row.product_amount_share_pct}%`,
                      backgroundColor: colors[row.business_segment]
                    }}
                  />
                </div>

                <p className="text-right text-xs opacity-70">
                  {percent(row.product_amount_share_pct)}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Segment contribution comparison */}

      <div className={card}>
        <h3 className="font-semibold">
          Perbandingan Jumlah Transaksi dan Kontribusi Produk
        </h3>
          <ChartGuide chart="segmentComparison" />

        <p className="mb-5 mt-1 text-xs opacity-70">
          Persentase dihitung terhadap total historis masing-masing ukuran.
        </p>

        <div className="h-[320px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="name" tick={{ fill: "var(--chart-tick)", fontSize: 11 }} />
              <YAxis tickFormatter={value => `${number(Number(value))}%`} />
              <Tooltip {...chartTooltip}
                formatter={value => percent(Number(value))}
              />
              <Legend {...chartLegend} />

              <Bar
                dataKey="transaction_share_pct"
                name="Persentase Transaksi"
                fill="#986573"
                radius={[4, 4, 0, 0]}
              />

              <Bar
                dataKey="product_amount_share_pct"
                name="Persentase Nilai Produk"
                fill="#800000"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Order value comparison */}

      <div className={card}>
        <h3 className="font-semibold">
          Rata-rata dan Nilai Tengah Pesanan
        </h3>
          <ChartGuide chart="segmentTypical" />

        <p className="mb-5 mt-1 text-xs opacity-70">
          Ribu rupiah per transaksi, termasuk ongkir
        </p>
        <Explanation>Nilai tengah diperoleh setelah pesanan diurutkan dari terkecil hingga terbesar. Nilai ini membantu membaca pesanan yang lazim saat beberapa pesanan jauh lebih besar dari yang lain.</Explanation>

        <div className="h-[320px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="name" tick={{ fill: "var(--chart-tick)", fontSize: 11 }} />
              <YAxis tick={{ fill: "var(--chart-tick)", fontSize: 11 }} tickFormatter={value => number(Number(value))} />

              <Tooltip {...chartTooltip}
                formatter={value => money(Number(value) * 1000)}
              />

              <Legend {...chartLegend} />

              <Bar
                dataKey="aov_thousand"
                name="Rata-rata Nilai Pesanan"
                fill="#800000"
                radius={[4, 4, 0, 0]}
              />

              <Bar
                dataKey="median_thousand"
                name="Nilai Tengah Pesanan"
                fill="#C8A577"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Value concentration */}

      <div className={card}>
        <h3 className="font-semibold">
          Konsentrasi Nilai Pesanan
        </h3>

        <p className="mb-5 mt-1 text-xs opacity-70">
          Bagian dari total nilai pesanan, termasuk ongkir, yang berasal dari pesanan bernilai tertinggi.
        </p>

        <div className="space-y-5">
          {[...data.value_concentration]
            .sort((a, b) => a.top_percentage - b.top_percentage)
            .map(row => (
              <div
                key={row.top_percentage}
                className="space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>
                    {number(row.top_percentage)}% pesanan teratas
                    {" "}({number(row.transactions)} pesanan)
                  </span>

                  <span className="font-medium">
                    {percent(row.amount_share_pct)}
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-[#986573]/10">
                  <div
                    className="h-full rounded-full bg-[#986573]"
                    style={{
                      width: `${row.amount_share_pct}%`
                    }}
                  />
                </div>

                <p className="text-right text-xs opacity-70">
                  {money(row.recorded_order_amount)}
                </p>
              </div>
            ))}
        </div>

        <p className="mt-5 text-xs opacity-70">
          Kelompok yang lebih besar mencakup kelompok yang lebih kecil, sehingga persentasenya dibaca satu per satu. Dasarnya adalah pesanan.
        </p>
      </div>

      {/* Segment breakdown */}

      <div className={card}>
        <h3 className="font-semibold">
          Rincian Kinerja per Kelompok
        </h3>

        <p className="mb-5 mt-1 text-xs opacity-70">
          Nilai dan jumlah pesanan historis di setiap kelompok
        </p>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-sm">
            <thead>
              <tr className="border-b border-[#986573]/20 text-left">
                <th className="p-3">Kelompok</th>
                <th className="p-3 text-right">Jumlah Pesanan</th>
                <th className="p-3 text-right">Nilai Produk</th>
                <th className="p-3 text-right">Ongkir</th>
                <th className="p-3 text-right">Nilai Pesanan</th>
                <th className="p-3 text-right">Rata-rata Nilai Pesanan</th>
                <th className="p-3 text-right">Nilai Tengah</th>
                <th className="p-3 text-right">Persentase Nilai Produk</th>
              </tr>
            </thead>

            <tbody>
              {segments.map(row => (
                <tr
                  key={row.business_segment}
                  className="border-b border-[#986573]/10 hover:bg-[#986573]/5"
                >
                  <td className="p-3 font-medium">
                    <span className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{
                          backgroundColor: colors[row.business_segment]
                        }}
                      />
                      {segmentLabel(row.business_segment)}
                    </span>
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

                  <td className="whitespace-nowrap p-3 text-right">
                    {money(row.recorded_order_amount)}
                  </td>

                  <td className="whitespace-nowrap p-3 text-right">
                    {money(row.average_order_value)}
                  </td>

                  <td className="whitespace-nowrap p-3 text-right">
                    {money(row.median_order_value)}
                  </td>

                  <td className="p-3 text-right">
                    {percent(row.product_amount_share_pct)}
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
                  {money(f.recorded_product_amount)}
                </td>

                <td className="whitespace-nowrap p-3 text-right">
                  {money(f.recorded_shipping_amount)}
                </td>

                <td className="whitespace-nowrap p-3 text-right">
                  {money(f.recorded_order_amount)}
                </td>

                <td className="whitespace-nowrap p-3 text-right">
                  {money(f.average_order_value)}
                </td>

                <td className="whitespace-nowrap p-3 text-right">
                  {money(f.median_order_value)}
                </td>

                <td className="p-3 text-right">
                  {f.recorded_product_amount > 0 ? "100%" : "—"}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Business recommendations */}

      <div className={card}>
        <div className="flex items-center gap-3">
          <Lightbulb className="h-5 w-5 text-[#986573]" />
          <h3 className="font-semibold">
            Peluang per Kelompok Pesanan
          </h3>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">

          <div className="rounded-xl border border-[#986573]/20 p-4">
            <h4 className="font-medium">
              Pesanan Standar dan Premium
            </h4>

            <p className="mt-3 text-2xl font-semibold">
              {percent(coreCountShare)}
            </p>

            <p className="mt-1 text-sm opacity-70">
              Persentase transaksi kelompok Standar dan Premium
            </p>

            <p className="mt-3 text-sm">
              {number(coreCount)} transaksi menyumbang
              {" "}{percent(coreAmountShare)} dari total nilai produk.
            </p>

            <p className="mt-3 text-sm opacity-80">
              Tinjau ketersediaan produk, kecocokan paket, dan peluang menawarkan tambahan pada pesanan kelompok ini.
            </p>
          </div>

          <div className="rounded-xl border border-[#986573]/20 p-4">
            <h4 className="font-medium">
              Pesanan Bernilai Tinggi
            </h4>

            <p className="mt-3 text-2xl font-semibold">
              {percent(highAmountShare)}
            </p>

            <p className="mt-1 text-sm opacity-70">
              Persentase nilai produk kelompok Mewah dan Eksklusif
            </p>

            <p className="mt-3 text-sm">
              {number(highCount)} transaksi mencakup
              {" "}{percent(highCountShare)} dari pesanan historis.
            </p>

            <p className="mt-3 text-sm opacity-80">
              Pertimbangkan rangkaian sesuai permintaan, layanan premium, dan penanganan khusus pesanan bernilai tinggi.
            </p>
          </div>

        </div>

        <p className="mt-5 text-xs opacity-70">
          Pemilik perlu meninjau dan menguji saran ini. Data tambahan diperlukan untuk menilai margin, kesediaan pelanggan membayar, dan permintaan mendatang.
        </p>
      </div>

    </section>
  );
}
