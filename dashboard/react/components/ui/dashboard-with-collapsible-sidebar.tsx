
"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Database,
  FileText,
  Flower2,
  LayoutDashboard,
  Moon,
  Package,
  Receipt,
  ShoppingBag,
  Sun,
  Tags,
  TrendingUp,
  Wallet,
  CalendarDays,
  Info,
  AlertTriangle,
} from "lucide-react";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import inventory from "@/data/baseline.json";
import salesData from "@/data/sales_summary.json";
import logo from "@/assets/kalerose-logo.png";
import { SalesReports } from "@/components/ui/sales-reports";

// ========================================
// FORMATTERS
// ========================================

const number = new Intl.NumberFormat("id-ID");

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const compactRupiah = (value: number) => {
  if (value >= 1_000_000_000) {
    return `Rp${(value / 1_000_000_000).toFixed(1)} M`;
  }
  if (value >= 1_000_000) {
    return `Rp${(value / 1_000_000).toFixed(0)} jt`;
  }
  return `Rp${number.format(value)}`;
};

const monthLabel = (month: string) => {
  const names = [
    "Jan", "Feb", "Mar", "Apr",
    "Mei", "Jun", "Jul", "Agu",
    "Sep", "Okt", "Nov", "Des",
  ];

  const index = Number(month.split("-")[1]) - 1;
  return names[index] ?? month;
};

// ========================================
// DATA
// ========================================

const monthlySales = salesData.monthly_sales.map((item) => ({
  ...item,
  label: monthLabel(item.month),
}));

const hasSales = monthlySales.length > 0;

const totalRevenue = salesData.summary.total_revenue;
const totalTransactions = salesData.summary.total_transactions;
const averageOrder = salesData.summary.average_order_value;

const peakMonth = hasSales
  ? monthlySales.reduce((best, current) =>
      current.revenue > best.revenue ? current : best
    )
  : null;

const latestMonth = hasSales
  ? monthlySales[monthlySales.length - 1]
  : null;

const previousMonth =
  monthlySales.length >= 2
    ? monthlySales[monthlySales.length - 2]
    : null;

const monthlyGrowth =
  latestMonth && previousMonth && previousMonth.revenue > 0
    ? ((latestMonth.revenue - previousMonth.revenue) /
        previousMonth.revenue) *
      100
    : null;

const navigation = [
  {
    id: "overview",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "sales",
    label: "Penjualan",
    icon: ShoppingBag,
  },
  {
    id: "reports",
    label: "Sales Reports",
    icon: FileText,
  },
  {
    id: "catalog",
    label: "Katalog",
    icon: Package,
  },
  {
    id: "quality",
    label: "Kualitas data",
    icon: ClipboardCheck,
  },
] as const;

type Page = (typeof navigation)[number]["id"];

const catalogCards = [
  {
    id: "product_master",
    title: "Kandidat produk",
    icon: Package,
    tone: "rose",
  },
  {
    id: "product_price_reference",
    title: "Referensi harga",
    icon: Receipt,
    tone: "sage",
  },
  {
    id: "product_mapping",
    title: "Pemetaan produk",
    icon: Tags,
    tone: "neutral",
  },
  {
    id: "product_descriptions",
    title: "Konten katalog",
    icon: FileText,
    tone: "rose",
  },
] as const;

const status: Record<string, string> = {
  candidate: "Kandidat",
  audited_reference: "Referensi audit",
  pending_mapping: "Menunggu review",
  section_content: "Konten bagian",
  audited_baseline: "Baseline audit",
  awaiting_input: "Belum tersedia",
};

const kpis = [
  {
    title: "Total Pendapatan",
    value: rupiah.format(totalRevenue),
    note: "Akumulasi transaksi provisional",
    icon: Wallet,
  },
  {
    title: "Total Transaksi",
    value: number.format(totalTransactions),
    note: "Transaksi lolos validasi awal",
    icon: ShoppingBag,
  },
  {
    title: "Average Order Value",
    value: rupiah.format(averageOrder),
    note: "Rata-rata nilai per transaksi",
    icon: BarChart3,
  },
  {
    title: "Periode Data",
    value: `${monthlySales.length} bulan`,
    note: "Cakupan data tahun 2026",
    icon: CalendarDays,
  },
];

// ========================================
// CHART TOOLTIP
// ========================================

type TooltipEntry = {
  name?: string;
  value?: number | string;
  dataKey?: string | number;
};

function SalesTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: readonly TooltipEntry[];
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div
      className="rounded-xl border p-3 shadow-lg"
      style={{
        backgroundColor: "#FFFFFF",
        borderColor: "#E8DCD5",
        color: "#55382F",
      }}
    >
      <p className="mb-2 text-sm font-semibold">
        {label}
      </p>

      {payload.map((item, index) => (
        <p
          key={`${item.dataKey ?? index}`}
          className="text-sm"
        >
          {item.name}:{" "}
          <strong>
            {item.dataKey === "revenue"
              ? rupiah.format(Number(item.value ?? 0))
              : number.format(Number(item.value ?? 0))}
          </strong>
        </p>
      ))}
    </div>
  );
}

// ========================================
// REUSABLE COMPONENTS
// ========================================

function KPIGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map(({ title, value, note, icon: Icon }) => (
        <article className="panel stat" key={title}>
          <span className="tile-icon rose">
            <Icon size={19} />
          </span>
          <h2>{title}</h2>
          <strong className="break-words">{value}</strong>
          <p>{note}</p>
        </article>
      ))}
    </div>
  );
}

function EmptyData() {
  return (
    <div className="py-12 text-center">
      <Database
        size={28}
        className="mx-auto mb-3 opacity-50"
      />
      <h3 className="font-semibold">
        Data penjualan belum tersedia
      </h3>
      <p className="mt-2 text-sm opacity-70">
        Grafik akan muncul setelah data transaksi
        berhasil diproses.
      </p>
    </div>
  );
}

function RevenueChart() {
  if (!hasSales) return <EmptyData />;

  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={monthlySales}
          margin={{
            top: 12,
            right: 12,
            left: 0,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient
              id="kaleroseRevenue"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#A36D59"
                stopOpacity={0.32}
              />
              <stop
                offset="100%"
                stopColor="#A36D59"
                stopOpacity={0.02}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            vertical={false}
            stroke="#E8DCD5"
            strokeDasharray="3 3"
          />

          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12 }}
          />

          <YAxis
            tickLine={false}
            axisLine={false}
            width={66}
            tick={{ fontSize: 11 }}
            tickFormatter={compactRupiah}
          />

          <Tooltip content={<SalesTooltip />} />

          <Area
            type="monotone"
            dataKey="revenue"
            name="Pendapatan"
            stroke="#A36D59"
            strokeWidth={3}
            fill="url(#kaleroseRevenue)"
            dot={{ r: 3, fill: "#A36D59" }}
            activeDot={{ r: 6 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function TransactionChart() {
  if (!hasSales) return <EmptyData />;

  return (
    <div className="h-64 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={monthlySales}
          margin={{
            top: 8,
            right: 8,
            left: -20,
            bottom: 0,
          }}
        >
          <CartesianGrid
            vertical={false}
            stroke="#E8DCD5"
            strokeDasharray="3 3"
          />

          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11 }}
          />

          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11 }}
          />

          <Tooltip content={<SalesTooltip />} />

          <Bar
            dataKey="transactions"
            name="Transaksi"
            fill="#A36D59"
            radius={[5, 5, 0, 0]}
            maxBarSize={36}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function BusinessInsights() {
  if (!hasSales) return <EmptyData />;

  return (
    <div className="flex flex-col gap-4">
      {peakMonth && (
        <div className="readiness">
          <div className="flex items-start gap-3">
            <TrendingUp size={18} />
            <div>
              <h3 className="font-semibold">
                Pendapatan bulanan tertinggi
              </h3>
              <p className="mt-1 text-sm opacity-70">
                {peakMonth.label} 2026 mencatat{" "}
                {rupiah.format(peakMonth.revenue)}
                {" "}dari{" "}
                {number.format(peakMonth.transactions)}
                {" "}transaksi.
              </p>
            </div>
          </div>
        </div>
      )}

      {latestMonth && (
        <div className="readiness">
          <div className="flex items-start gap-3">
            <CalendarDays size={18} />
            <div>
              <h3 className="font-semibold">
                Periode data terakhir
              </h3>
              <p className="mt-1 text-sm opacity-70">
                {latestMonth.label} 2026:{" "}
                {rupiah.format(latestMonth.revenue)}
                {" "}dari{" "}
                {number.format(latestMonth.transactions)}
                {" "}transaksi.
              </p>
            </div>
          </div>
        </div>
      )}

      {monthlyGrowth !== null && (
        <div className="readiness">
          <div className="flex items-start gap-3">
            <BarChart3 size={18} />
            <div>
              <h3 className="font-semibold">
                Perubahan pendapatan bulanan
              </h3>
              <p className="mt-1 text-sm opacity-70">
                {monthlyGrowth >= 0 ? "Naik" : "Turun"}{" "}
                {Math.abs(monthlyGrowth).toFixed(1)}%
                {" "}dibanding periode sebelumnya.
              </p>
            </div>
          </div>
        </div>
      )}

      <p className="text-xs opacity-70">
        Insight bersifat deskriptif berdasarkan
        transaksi provisional, bukan prediksi
        penjualan atau laporan keuangan final.
      </p>
    </div>
  );
}

function CatalogRows() {
  return (
    <ul className="divide-rows">
      {catalogCards.map(({ id, icon: Icon, tone }) => {
        const row = inventory.datasets.find(
          (item) => item.id === id
        );

        if (!row || row.records === null) return null;

        return (
          <li className="source-row" key={id}>
            <span className={`tile-icon ${tone}`}>
              <Icon size={17} />
            </span>

            <div className="min-w-0 flex-1">
              <h3>{row.filename}</h3>
              <p>
                {number.format(row.records)} entri ·{" "}
                {status[row.status]}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// ========================================
// MAIN DASHBOARD
// ========================================

export function Example() {
  const [open, setOpen] = useState(() =>
    window.matchMedia("(min-width: 768px)").matches
  );

  const [page, setPage] = useState<Page>("overview");
  const [dark, setDark] = useState(false);

  const active = navigation.find(
    (item) => item.id === page
  )!;

  const ActiveIcon = active.icon;

  return (
    <div className={dark ? "dark" : ""}>
      <div className="shell flex min-h-dvh">

        {/* SIDEBAR */}
        <aside
          id="sidebar"
          className={`sidebar sticky top-0 flex h-dvh shrink-0 flex-col ${
            open ? "expanded" : ""
          }`}
        >
          <div className="brand flex items-center gap-3">
            {open ? (
              <div className="brand-logo">
                <img
                  src={logo}
                  alt="Kalerose Florist"
                />
              </div>
            ) : (
              <span
                className="brand-mark"
                role="img"
                aria-label="Kalerose Florist"
              >
                <Flower2 size={21} />
              </span>
            )}
          </div>

          <nav
            aria-label="Navigasi dashboard"
            className="nav flex flex-col gap-1"
          >
            {navigation.map(
              ({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  title={label}
                  aria-label={label}
                  aria-current={
                    page === id ? "page" : undefined
                  }
                  onClick={() => setPage(id)}
                  className={`nav-item ${
                    page === id ? "selected" : ""
                  }`}
                >
                  <Icon size={18} />
                  {open && <span>{label}</span>}
                </button>
              )
            )}
          </nav>

          <button
            type="button"
            className="nav-item collapse mt-auto"
            onClick={() => setOpen(!open)}
            aria-controls="sidebar"
            aria-expanded={open}
            title={open ? "Lipat sidebar" : "Buka sidebar"}
            aria-label={open ? "Lipat sidebar" : "Buka sidebar"}
          >
            {open ? (
              <ChevronLeft size={19} />
            ) : (
              <ChevronRight size={19} />
            )}

            {open && <span>Lipat sidebar</span>}
          </button>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1">
          <header className="topbar flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <ActiveIcon size={16} />
              {active.label}
            </span>

            <button
              type="button"
              className="icon-button"
              aria-label={
                dark
                  ? "Aktifkan mode terang"
                  : "Aktifkan mode gelap"
              }
              onClick={() => setDark(!dark)}
            >
              {dark ? (
                <Sun size={18} />
              ) : (
                <Moon size={18} />
              )}
            </button>
          </header>

          <div className="main-content mx-auto">

            {/* PAGE TITLE */}
            <div className="page-title">
              <h1>
                {page === "overview"
                  ? "KALEROSE — Owner Dashboard"
                  : active.label}
              </h1>

              {page === "overview" && (
                <p>
                  Sales Performance & Business Insights · 2026
                </p>
              )}
            </div>

            {/* DATA STATUS */}
            {(page === "overview" || page === "sales") && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="pill">
                  Data provisional
                </span>
                <span className="text-xs opacity-70">
                  Angka belum merupakan laporan
                  keuangan final.
                </span>
              </div>
            )}

            {/* ================================= */}
            {/* OVERVIEW */}
            {/* ================================= */}

            {page === "overview" && (
              <>
                <KPIGrid />

                <section className="panel mt-6">
                  <div className="panel-heading">
                    <div>
                      <h2>Sales Performance</h2>
                      <p className="mt-1 text-sm opacity-70">
                        Tren pendapatan bulanan 2026
                      </p>
                    </div>

                    <button
                      type="button"
                      className="text-button"
                      onClick={() => setPage("sales")}
                    >
                      Detail
                      <ArrowUpRight size={15} />
                    </button>
                  </div>

                  <RevenueChart />
                </section>

                <div className="mt-6 grid gap-5 xl:grid-cols-2">

                  <section className="panel min-w-0">
                    <div className="panel-heading">
                      <div>
                        <h2>Transaction Distribution</h2>
                        <p className="mt-1 text-sm opacity-70">
                          Jumlah transaksi per bulan
                        </p>
                      </div>
                    </div>

                    <TransactionChart />
                  </section>

                  <section className="panel min-w-0">
                    <div className="panel-heading">
                      <div>
                        <h2>Business Insights</h2>
                        <p className="mt-1 text-sm opacity-70">
                          Temuan dari data penjualan
                        </p>
                      </div>

                      <TrendingUp size={18} />
                    </div>

                    <BusinessInsights />
                  </section>
                </div>

                <section className="panel mt-6">
                  <div className="flex items-start gap-3">
                    <Info
                      size={19}
                      className="shrink-0"
                    />

                    <div>
                      <h2 className="font-semibold">
                        Catatan kualitas data
                      </h2>
                      <p className="mt-2 text-sm opacity-70">
                        Sebagian tanggal transaksi
                        direkonstruksi dari dokumen
                        sumber. Hanya transaksi yang
                        lolos validasi awal yang
                        masuk dalam perhitungan.
                        Data yang masih perlu review
                        belum dimasukkan.
                      </p>

                      <button
                        type="button"
                        className="text-button mt-3"
                        onClick={() => setPage("quality")}
                      >
                        Lihat kualitas data
                        <ArrowUpRight size={15} />
                      </button>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* ================================= */}
            {/* SALES */}
            {/* ================================= */}

            {page === "sales" && (
              <>
                <KPIGrid />

                <section className="panel mt-6">
                  <div className="panel-heading">
                    <h2>Tren Pendapatan</h2>
                    <span className="pill">
                      Bulanan
                    </span>
                  </div>

                  <RevenueChart />
                </section>

                <section className="panel mt-6">
                  <div className="panel-heading">
                    <h2>Volume Transaksi</h2>
                  </div>

                  <TransactionChart />
                </section>

                <section className="panel mt-6">
                  <div className="panel-heading">
                    <h2>Rincian Penjualan Bulanan</h2>
                  </div>

                  {hasSales ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="py-3 pr-4">
                              Bulan
                            </th>
                            <th className="py-3 pr-4">
                              Transaksi
                            </th>
                            <th className="py-3">
                              Pendapatan
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {monthlySales.map((item) => (
                            <tr
                              key={item.month}
                              className="border-b"
                            >
                              <td className="py-3 pr-4">
                                {item.label} 2026
                              </td>

                              <td className="py-3 pr-4">
                                {number.format(
                                  item.transactions
                                )}
                              </td>

                              <td className="py-3 font-medium">
                                {rupiah.format(item.revenue)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyData />
                  )}
                </section>

                <section className="panel mt-6">
                  <div className="panel-heading">
                    <h2>Analisis Produk Terlaris</h2>
                  </div>

                  <div className="flex items-start gap-3">
                    <AlertTriangle size={19} />
                    <p className="text-sm opacity-70">
                      Belum tersedia. Nama dan kategori
                      produk perlu distandardisasi
                      sebelum peringkat produk
                      terlaris dapat dihitung.
                    </p>
                  </div>
                </section>
              </>
            )}

            {/* ================================= */}
            {/* CATALOG */}
            {/* ================================= */}

            {page === "catalog" && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {catalogCards.map(
                    ({ id, title, icon: Icon, tone }) => {
                      const dataset =
                        inventory.datasets.find(
                          (row) => row.id === id
                        );

                      return (
                        <article
                          className="panel stat"
                          key={id}
                        >
                          <span
                            className={`tile-icon ${tone}`}
                          >
                            <Icon size={19} />
                          </span>

                          <h2>{title}</h2>

                          <strong>
                            {dataset?.records == null
                              ? "—"
                              : number.format(
                                  dataset.records
                                )}
                          </strong>

                          <p>Dataset katalog</p>
                        </article>
                      );
                    }
                  )}
                </div>

                <section className="panel mt-6">
                  <div className="panel-heading">
                    <h2>Dataset Katalog</h2>
                    <span className="pill">
                      Baseline Phase 2.3
                    </span>
                  </div>

                  <CatalogRows />
                </section>
              </>
            )}

            {/* ================================= */}
            {/* DATA QUALITY */}
            {/* ================================= */}

            {page === "reports" && <SalesReports />}

            {page === "quality" && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <article className="panel stat">
                    <span className="tile-icon sage">
                      <ClipboardCheck size={19} />
                    </span>

                    <h2>
                      Transaksi validasi awal
                    </h2>

                    <strong>
                      {number.format(totalTransactions)}
                    </strong>

                    <p>Status provisional</p>
                  </article>

                  <article className="panel stat">
                    <span className="tile-icon rose">
                      <CalendarDays size={19} />
                    </span>

                    <h2>Periode tercakup</h2>

                    <strong>
                      {monthlySales.length} bulan
                    </strong>

                    <p>Rekap penjualan 2026</p>
                  </article>
                </div>

                <section className="panel mt-6">
                  <div className="panel-heading">
                    <h2>Status Kesiapan Data</h2>
                    <Database size={18} />
                  </div>

                  <div className="readiness">
                    <div>
                      <BookOpen size={16} />
                      Baseline katalog
                    </div>

                    <span className="pill ready">
                      Teraudit
                    </span>
                  </div>

                  <div className="readiness">
                    <div>
                      <ShoppingBag size={16} />
                      Data transaksi
                    </div>

                    <span className="pill">
                      Provisional
                    </span>
                  </div>

                  <div className="readiness">
                    <div>
                      <CircleHelp size={16} />
                      Skema aktual
                    </div>

                    <span className="pill">
                      Menunggu konfirmasi
                    </span>
                  </div>
                </section>

                <section className="panel mt-6">
                  <div className="panel-heading">
                    <h2>Inventaris Sumber</h2>
                  </div>

                  <ul className="divide-rows">
                    {inventory.sources.map((source) => (
                      <li
                        className="source-row"
                        key={source.id}
                      >
                        <FileText size={18} />

                        <div className="min-w-0 flex-1">
                          <h3>
                            {source.filename ??
                              "Rekap transaksi anonim"}
                          </h3>

                          {"pages" in source && (
                            <p>
                              {source.pages} halaman
                            </p>
                          )}
                        </div>

                        <span className="pill">
                          {status[source.status]}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="panel mt-6">
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      size={19}
                      className="shrink-0"
                    />

                    <div>
                      <h2 className="font-semibold">
                        Batasan Validasi
                      </h2>

                      <p className="mt-2 text-sm opacity-70">
                        Data masih provisional.
                        Sebagian tanggal merupakan
                        hasil rekonstruksi, dan
                        sejumlah transaksi masih
                        memerlukan review.
                        Angka pada dashboard tidak
                        boleh dianggap sebagai
                        total penjualan final.
                      </p>
                    </div>
                  </div>
                </section>
              </>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}

export default Example;
