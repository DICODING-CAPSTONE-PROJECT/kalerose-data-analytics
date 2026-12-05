import { ChartGuide } from "./guidance/context";
import { biLabel } from "@/lib/bi-labels";
import { chartTooltip, Explanation } from "./analytics-presentation";
import { money, number, percent, productLabel as label } from "@/lib/format-id";
import { useMemo, useState } from "react";

import {
  Flower2,
  ShoppingBag,
  Wallet,
  AlertCircle,
  Search
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

import {
  useBusinessIntelligence
} from "@/hooks/useBusinessIntelligence";

import type {
  ProductPerformance
} from "@/types/business-intelligence";

const card =
  "rounded-2xl border border-[#986573]/20 " +
  "bg-[#986573]/[0.035] p-5";

const colors = [
  "#800000",
  "#986573",
  "#C8A577",
  "#B6B9AB",
  "#D6B4BE"
];

type RankingMetric =
  | "recorded_product_amount"
  | "transactions";

type SortMetric =
  | RankingMetric
  | "average_order_value"
  | "median_order_value"
  | "recorded_order_amount";

const emptyProducts: ProductPerformance[] = [];

export function ProductAnalytics() {

  const { data, loading, error } =
    useBusinessIntelligence();

  const [query, setQuery] = useState("");

  const [rankingMetric, setRankingMetric] =
    useState<RankingMetric>("recorded_product_amount");

  const [sortMetric, setSortMetric] =
    useState<SortMetric>("recorded_product_amount");

  const products =
    data?.product_performance ?? emptyProducts;

  const ranked = useMemo(
    () => [...products].sort(
      (a, b) =>
        b.recorded_product_amount -
        a.recorded_product_amount
    ),
    [products]
  );

  const chartRanking = useMemo(
    () => [...products]
      .sort((a, b) => b[rankingMetric] - a[rankingMetric])
      .slice(0, 8)
      .map(row => ({
        name: label(row.business_product_label),
        value: rankingMetric === "recorded_product_amount"
          ? row.recorded_product_amount / 1000000
          : row.transactions
      })),
    [products, rankingMetric]
  );

  const filtered = useMemo(
    () => products
      .filter(row =>
        [row.business_product_label, label(row.business_product_label)]
          .some(value => value.toLowerCase().includes(query.trim().toLowerCase()))
      )
      .sort((a, b) => b[sortMetric] - a[sortMetric]),
    [products, query, sortMetric]
  );

  if (loading && !data) {
    return <div role="status">Memuat analisis produk…</div>;
  }

  if (error || !data) {
    return (
      <div className={card} role="alert">
        {error || "Analisis produk belum tersedia."}
      </div>
    );
  }

  const f = data.financial_summary;
  const q = data.data_quality;

  const fresh = products.find(
    row => row.business_product_label === "fresh"
  );

  const artificial = products.find(
    row => row.business_product_label === "artificial"
  );

  const unknown = products.find(
    row => row.business_product_label === "unknown_label"
  );

  const others = products
    .filter(row => ![
      "fresh",
      "artificial",
      "unknown_label"
    ].includes(row.business_product_label))
    .reduce(
      (sum, row) => sum + row.recorded_product_amount,
      0
    );

  const pieData = [
    {
      name: "Bunga Segar",
      value: fresh?.recorded_product_amount ?? 0
    },
    {
      name: "Bunga Artifisial",
      value: artificial?.recorded_product_amount ?? 0
    },
    {
      name: "Jenis Produk Belum Diketahui",
      value: unknown?.recorded_product_amount ?? 0
    },
    {
      name: "Jenis produk historis lainnya",
      value: others
    }
  ].map((row, index) => ({
    ...row,
    color: colors[index]
  })).filter(row => row.value > 0);

  const combinedShare = f.recorded_product_amount > 0
    ? (
        (fresh?.recorded_product_amount ?? 0) +
        (artificial?.recorded_product_amount ?? 0)
      ) / f.recorded_product_amount * 100
    : 0;

  const leading = ranked[0];

  const metrics = [
    {
      name: "Total Nilai Produk",
      value: money(f.recorded_product_amount),
      detail: "Di luar ongkir",
      icon: Wallet
    },
    {
      name: "Jenis Produk Historis",
      value: number(products.length),
      detail: "Termasuk jenis produk yang belum diketahui",
      icon: Flower2
    },
    {
      name: "Jenis Produk dengan Nilai Tertinggi",
      value: leading
        ? label(leading.business_product_label)
        : "—",
      detail: leading
        ? percent(leading.product_amount_share_pct) +
          " dari total nilai produk"
        : "Belum ada catatan produk",
      icon: ShoppingBag
    },
    {
      name: "Jenis Produk Tidak Tercatat",
      value: number(q.missing_product_names),
      detail: percent(q.missing_product_name_pct) +
        " dari seluruh transaksi",
      icon: AlertCircle
    }
  ];

  return (
    <section className="space-y-6">

      <div>
        <h2 className="text-xl font-semibold">
          Kinerja Produk
        </h2>

        <p className="mt-1 text-sm opacity-70">
          Lihat jenis produk yang paling sering dipesan dan yang memberi kontribusi nilai terbesar.
        </p>
      </div>

      <div className="rounded-xl border border-[#C8A577]/30 bg-[#C8A577]/10 p-4 text-sm">
        <p className="font-medium">
          Jenis produk pada catatan historis
        </p>

        <p className="mt-1 opacity-80">
          Kecocokan label historis dengan kode produk katalog masih perlu diperiksa. Label yang mirip tetap ditampilkan terpisah. Jumlah transaksi menghitung pesanan, sedangkan jumlah unit terjual belum diketahui. Status pembayaran dan laba belum dapat dipastikan.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(item => (
          <div key={item.name} className={card}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm opacity-70">
                {item.name}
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

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        <div className={card}>
          <h3 className="font-semibold">
            Kontribusi Nilai Produk
          </h3>
          <ChartGuide chart="productShare" />

          <p className="mt-1 text-xs opacity-70">
            Persentase nilai produk dari tiap jenis, di luar ongkir
          </p>
          <Explanation>Nilai produk pada tiap jenis dibagi total nilai seluruh produk. Ongkir tidak masuk perhitungan.</Explanation>

          <div className="h-[280px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="58%"
                  outerRadius="85%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {pieData.map(row => (
                    <Cell
                      key={row.name}
                      fill={row.color}
                    />
                  ))}
                </Pie>

                <Tooltip {...chartTooltip}
                  formatter={value => money(Number(value))}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            {pieData.map(row => (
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
                  {percent(
                    f.recorded_product_amount > 0
                      ? row.value /
                        f.recorded_product_amount * 100
                      : 0
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-semibold">
              Peringkat Jenis Produk
            </h3>

            <select
              aria-label="Dasar peringkat produk"
              value={rankingMetric}
              onChange={event =>
                setRankingMetric(
                  event.target.value as RankingMetric
                )
              }
              className="min-w-0 max-w-full rounded-lg border border-[#986573]/20 bg-transparent px-3 py-2 text-sm"
            >
              <option value="recorded_product_amount">
                Nilai Produk
              </option>
              <option value="transactions">
                Jumlah Transaksi
              </option>
            </select>
          </div>

          <p className="mt-2 text-xs opacity-70">
            Delapan jenis produk historis teratas.
            {rankingMetric === "recorded_product_amount"
              ? " Nilai dalam juta rupiah."
              : " Jumlah transaksi tercatat."}
          </p>

          <ChartGuide chart="productRank" observation={chartRanking[0] ? `Peringkat pertama pada pilihan ini adalah ${chartRanking[0].name} (${chartRanking[0].value.toLocaleString("id-ID", { maximumFractionDigits: 2 })} ${rankingMetric === "transactions" ? "transaksi" : "juta rupiah"}).` : undefined} />

          <div className="mt-4 h-[350px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartRanking}
                layout="vertical"
                margin={{ left: 10, right: 15 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  opacity={0.15}
                />

                <XAxis
                  type="number"
                  tick={{ fill: "var(--chart-tick)", fontSize: 10 }}
                  tickFormatter={value => number(Number(value))}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  tickFormatter={value => value === "Jenis Produk Belum Diketahui" ? "Belum Diketahui" : value}
                  width={120}
                  tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
                />

                <Tooltip {...chartTooltip}
                  formatter={value =>
                    rankingMetric === "recorded_product_amount"
                      ? money(Number(value) * 1000000)
                      : number(Number(value))
                  }
                />

                <Bar
                  dataKey="value"
                  name={
                    rankingMetric === "recorded_product_amount"
                      ? "Nilai Produk"
                      : "Jumlah Transaksi"
                  }
                  radius={[0, 5, 5, 0]}
                >
                  {chartRanking.map((row, index) => (
                    <Cell
                      key={row.name}
                      fill={index === 0 ? "#800000" : "#986573"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      <div className={card}>
        <h3 className="font-semibold">
          Perbandingan Bunga Segar dan Bunga Artifisial
        </h3>

        <p className="mt-1 text-sm opacity-70">
          Kontribusi gabungan terhadap total nilai produk:
          {" "}{percent(combinedShare)}
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {[fresh, artificial].map((row, index) => (
            <div
              key={index}
              className="product-comparison rounded-xl p-5"
              style={{
                backgroundColor: index === 0
                  ? "#800000"
                  : "#895667"
              }}
            >
              <h4 className="text-lg font-semibold">
                {index === 0 ? "Bunga Segar" : "Bunga Artifisial"}
              </h4>

              {row ? (
                <div className="mt-4 space-y-4">

                  <div>
                    <p className="text-xs opacity-80">
                      Total Nilai Produk
                    </p>
                    <p className="text-xl font-semibold">
                      {money(row.recorded_product_amount)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs opacity-80">
                        Jumlah Transaksi
                      </p>
                      <p className="font-semibold">
                        {number(row.transactions)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs opacity-80">
                        Kontribusi Nilai Produk
                      </p>
                      <p className="font-semibold">
                        {percent(row.product_amount_share_pct)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs opacity-80">
                        Rata-rata Nilai Pesanan
                      </p>
                      <p className="font-semibold">
                        {money(row.average_order_value)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs opacity-80">
                        Nilai Tengah Pesanan
                      </p>
                      <p className="font-semibold">
                        {money(row.median_order_value)}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm">
                  Data jenis produk ini belum tersedia.
                </p>
              )}
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs opacity-70">
          Nilai pesanan mencakup ongkir. Data biaya diperlukan untuk menghitung laba.
        </p>
      </div>

      <div className={card}>
        <h3 className="font-semibold">
          Rincian Kinerja Produk
        </h3>

        <div className="my-5 flex flex-wrap gap-3">

          <div className="flex items-center gap-2 rounded-lg border border-[#986573]/20 px-3 py-2">
            <Search className="h-4 w-4 opacity-60" />

            <input
              aria-label="Cari jenis produk historis"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Cari jenis produk…"
              className="bg-transparent text-sm outline-none"
            />
          </div>

          <select
            aria-label="Urutkan kinerja produk"
            value={sortMetric}
            onChange={event =>
              setSortMetric(event.target.value as SortMetric)
            }
            className="min-w-0 max-w-full rounded-lg border border-[#986573]/20 bg-transparent px-3 py-2 text-sm"
          >
            <option value="recorded_product_amount">
              Urutkan menurut nilai produk
            </option>
            <option value="transactions">
              Urutkan menurut jumlah transaksi
            </option>
            <option value="average_order_value">
              Urutkan menurut rata-rata nilai pesanan
            </option>
            <option value="median_order_value">
              Urutkan menurut nilai tengah pesanan
            </option>
            <option value="recorded_order_amount">
              Urutkan menurut total nilai pesanan
            </option>
          </select>

        </div>

        <p className="mb-3 text-xs opacity-70">
          Menampilkan {number(filtered.length)} dari {number(products.length)} jenis produk
        </p>

        {(query || sortMetric !== "recorded_product_amount") && <button type="button" className="text-button mb-3" onClick={() => { setQuery(""); setSortMetric("recorded_product_amount"); }}>Atur ulang rincian produk</button>}
        {!filtered.length && <p role="status" className="mb-3">Tidak ada jenis produk yang cocok. Ubah kata pencarian atau atur ulang rincian.</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">

            <thead>
              <tr className="border-b border-[#986573]/20 text-left">
                <th className="p-3">Jenis Produk</th>
                <th className="p-3 text-right">Jumlah Pesanan</th>
                <th className="p-3 text-right">Nilai Produk</th>
                <th className="p-3 text-right">Ongkir</th>
                <th className="p-3 text-right">Nilai Pesanan</th>
                <th className="p-3 text-right">Rata-rata Nilai Pesanan</th>
                <th className="p-3 text-right">Nilai Tengah</th>
                <th className="p-3 text-right">Kontribusi</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(row => (
                <tr
                  key={row.business_product_label}
                  className="border-b border-[#986573]/10 hover:bg-[#986573]/5"
                >
                  <td className="whitespace-nowrap p-3 font-medium">
                    {label(row.business_product_label)}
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

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-6 text-center opacity-70">
                    Jenis produk tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>

            <tfoot>
              <tr className="border-t border-[#986573]/20 font-semibold">
                <td className="p-3">Semua jenis</td>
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

        <p className="mt-3 text-xs opacity-70">
          Baris total mencakup semua jenis produk, termasuk yang tidak muncul dalam hasil pencarian. Kontribusi dihitung dari nilai produk.
        </p>
      </div>

      <div className={card}>
        <h3 className="font-semibold">
          Kualitas Data Produk
        </h3>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm opacity-70">
              Jenis Produk Tidak Tercatat
            </p>
            <p className="mt-1 text-xl font-semibold">
              {number(q.missing_product_names)}
            </p>
          </div>

          <div>
            <p className="text-sm opacity-70">
              Nilai Produk dengan Jenis Belum Diketahui
            </p>
            <p className="mt-1 text-xl font-semibold">
              {money(unknown?.recorded_product_amount ?? 0)}
            </p>
          </div>

          <div>
            <p className="text-sm opacity-70">
              Pemeriksaan Kesesuaian Label
            </p>
            <p className="mt-1 font-semibold capitalize">
              {biLabel(q.product_semantic_review)}
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm opacity-70">
          Kemiripan label historis perlu diperiksa sebelum label digabung atau dikaitkan dengan kode produk katalog.
        </p>
      </div>

    </section>
  );
}
