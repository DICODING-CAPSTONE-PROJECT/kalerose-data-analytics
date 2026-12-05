import { fetchPrivateData } from "@/services/standalone.service";
import AdminGuidance from "./guidance/admin-guidance";
import { PageGuide, QuickActionPanel, ChartGuide } from "./guidance/context";
import { decimal, money, shortMonth } from "@/lib/format-id";

import {
  useEffect,
  lazy as kaleroseLazy,
  Suspense as KaleroseSuspense
} from "react";

// KALEROSE_LAZY_MODULES_V1

function KalerosePageLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[240px] flex-col items-center justify-center gap-4 rounded-2xl border border-[#986573]/20 p-8"
    >
      <div
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-2 border-[#986573]/20 border-t-[#986573] motion-reduce:animate-none"
      />

      <p className="text-sm opacity-70">
        Memuat analisis…
      </p>
    </div>
  );
}

const StoreWorkspace = import.meta.env.MODE === "store-review"
  ? kaleroseLazy(() => import("./store/workspace")) : null;

const EventDirectory = kaleroseLazy(() => import("./event-directory"));

const ProductCatalog = kaleroseLazy(() => import("@/components/ui/product-catalog"));

const SalesAnalytics = kaleroseLazy(() =>
  import("@/components/ui/sales-analytics").then(module => ({
    default: module.SalesAnalytics
  }))
);

const ProductAnalytics = kaleroseLazy(() =>
  import("@/components/ui/product-analytics").then(module => ({
    default: module.ProductAnalytics
  }))
);

const OrderSegmentation = kaleroseLazy(() =>
  import("@/components/ui/order-segmentation").then(module => ({
    default: module.OrderSegmentation
  }))
);

const ShippingAnalytics = kaleroseLazy(() =>
  import("@/components/ui/shipping-analytics").then(module => ({
    default: module.ShippingAnalytics
  }))
);

const BusinessIntelligenceInsights = kaleroseLazy(() =>
  import("@/components/ui/business-intelligence-insights").then(module => ({
    default: module.BusinessIntelligenceInsights
  }))
);

const SalesReports = kaleroseLazy(() =>
  import("@/components/ui/sales-reports").then(module => ({
    default: module.SalesReports
  }))
);





import { BusinessIntelligenceProvider } from "@/hooks/useBusinessIntelligence";

import { ExecutiveOverview } from "@/components/ui/executive-overview";

"use client";

import { useState } from "react";
import { BackendDashboardPanel } from "./backend-dashboard-panel";
import type { BackendSession } from "@/services/backend-api.service";
import {
  ArrowUpRight,
  Layers,
  Truck,
  Lightbulb,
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
  ShoppingBag,
  Sun,
  TrendingUp,
  Wallet,
  CalendarDays,
  Info,
  Users,
  LogOut,
  ReceiptText,
  ShoppingCart,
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
import { useDashboardData } from "@/hooks/useDashboardData";
import type { DashboardData } from "@/types/dashboard";
import logo from "@/assets/rosma-logo-white.png";


// ========================================
// FORMATTERS
// ========================================

const number = new Intl.NumberFormat("id-ID");



const compactRupiah = (value: number) => {
  if (value >= 1_000_000_000) {
    return `Rp ${decimal(value / 1_000_000_000, 1)} M`;
  }
  if (value >= 1_000_000) {
    return `Rp ${decimal(value / 1_000_000, 0)} jt`;
  }
  return `Rp ${number.format(value)}`;
};

const monthLabel = (month: string) => {
  return shortMonth(month).split(" ")[0] ?? month;
};

// ========================================
// DATA
// ========================================

function createDashboardModel(salesData: DashboardData) {
  const monthlySales = [...salesData.monthly_sales].sort((a, b) => a.month.localeCompare(b.month)).map((item) => ({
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

  return {
    monthlySales,
    hasSales,
    totalRevenue,
    totalTransactions,
    averageOrder,
    peakMonth,
    latestMonth,
    previousMonth,
    monthlyGrowth,
  };
}

type DashboardModel = ReturnType<typeof createDashboardModel>;

const navigation = [
  {
    id: "overview",
    label: "Ringkasan Bisnis",
    icon: LayoutDashboard,
    group: "Ringkasan",
  },
  {
    id: "pos",
    label: "Kasir",
    icon: ShoppingCart,
    group: "Operasional Toko",
  },
  {
    id: "transactions",
    label: "Riwayat Transaksi",
    icon: ReceiptText,
    group: "Operasional Toko",
  },
  {
    id: "catalog",
    label: "Manajemen Produk",
    icon: Package,
    group: "Operasional Toko",
  },
  {
    id: "events",
    label: "Kelola Acara",
    icon: CalendarDays,
    group: "Operasional Toko",
  },
  {
    id: "participants",
    label: "Peserta Acara",
    icon: Users,
    group: "Operasional Toko",
  },
  {
    id: "sales",
    label: "Analisis Penjualan",
    icon: BarChart3,
    group: "Analisis Bisnis",
  },
  {
    id: "products",
    label: "Analisis Produk",
    icon: Flower2,
    group: "Analisis Bisnis",
  },
  {
    id: "segments",
    label: "Kelompok Nilai Pesanan",
    icon: Layers,
    group: "Analisis Bisnis",
  },
  {
    id: "shipping",
    label: "Analisis Ongkir",
    icon: Truck,
    group: "Analisis Bisnis",
  },
  {
    id: "insights",
    label: "Evaluasi & Saran Bisnis",
    icon: Lightbulb,
    group: "Analisis Bisnis",
  },
  {
    id: "reports",
    label: "Laporan Penjualan",
    icon: FileText,
    group: "Pelaporan",
  },
  {
    id: "quality",
    label: "Kualitas Data",
    icon: ClipboardCheck,
    group: "Pelaporan",
  },
] as const;

type Page = (typeof navigation)[number]["id"];

const status: Record<string, string> = {
  candidate: "Kandidat",
  audited_reference: "Referensi audit",
  pending_mapping: "Menunggu pemeriksaan",
  section_content: "Konten bagian",
  audited_baseline: "Acuan audit",
  awaiting_input: "Belum tersedia",
};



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
              ? money(Number(item.value ?? 0))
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

function KPIGrid({ model }: { model: DashboardModel }) {
  const {
    totalRevenue,
    totalTransactions,
    averageOrder,
    monthlySales,
  } = model;

  const kpis = [
    {
      title: "Total Nilai Pesanan",
      value: money(totalRevenue),
      note: "Akumulasi transaksi historis",
      icon: Wallet,
    },
    {
      title: "Jumlah Transaksi",
      value: number.format(totalTransactions),
      note: "Transaksi lolos validasi awal",
      icon: ShoppingBag,
    },
    {
      title: "Rata-rata Nilai Pesanan",
      value: money(averageOrder),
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

function RevenueChart({ model }: { model: DashboardModel }) {
  const { hasSales, monthlySales } = model;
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
            name="Total Nilai Pesanan"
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

function TransactionChart({ model }: { model: DashboardModel }) {
  const { hasSales, monthlySales } = model;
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

function BusinessInsights({ model }: { model: DashboardModel }) {
  const {
    hasSales,
    peakMonth,
    latestMonth,
    monthlyGrowth,
  } = model;
  if (!hasSales) return <EmptyData />;

  return (
    <div className="flex flex-col gap-4">
      {peakMonth && (
        <div className="readiness">
          <div className="flex items-start gap-3">
            <TrendingUp size={18} />
            <div>
              <h3 className="font-semibold">
                Bulan dengan Nilai Pesanan Tertinggi
              </h3>
              <p className="mt-1 text-sm opacity-70">
                {peakMonth.label} {peakMonth.month.slice(0, 4)} mencatat{" "}
                {money(peakMonth.revenue)}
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
                {latestMonth.label} {latestMonth.month.slice(0, 4)}:{" "}
                {money(latestMonth.revenue)}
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
                Perubahan Bulanan
              </h3>
              <p className="mt-1 text-sm opacity-70">
                {monthlyGrowth >= 0 ? "Naik" : "Turun"}{" "}
                {decimal(Math.abs(monthlyGrowth), 1)}%
                {" "}dibanding periode sebelumnya.
              </p>
            </div>
          </div>
        </div>
      )}

      <p className="text-xs opacity-70">
        Temuan ini merangkum transaksi historis yang masih dalam pemeriksaan.
      </p>
    </div>
  );
}

// ========================================
// MAIN DASHBOARD
// ========================================

function DashboardWithData({ onLogout }: { onLogout?: () => void }) {
  const {
    data,
    loading,
    error,
    refresh,
  } = useDashboardData();

  if (error) {
    return (
      <div className="shell flex min-h-dvh items-center justify-center p-6">
        <section className="panel max-w-md text-center">
          <AlertTriangle
            size={32}
            className="mx-auto mb-4"
          />
          <h2 className="font-semibold">
            Data dashboard gagal dimuat
          </h2>
          <p className="mt-3 text-sm opacity-70">
            {error}
          </p>
          <button
            type="button"
            className="text-button mx-auto mt-5"
            onClick={refresh}
          >
            Coba lagi
          </button>
          {onLogout && <button type="button" className="text-button" onClick={onLogout}>Keluar</button>}
        </section>
      </div>
    );
  }

  if (!data) {
    return (
      <div
        role="status"
        className="shell flex min-h-dvh items-center justify-center"
      >
        <div className="panel text-center">
          <Flower2
            size={32}
            className="mx-auto mb-4 animate-pulse"
          />
          <p>Memuat data Kalerose...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardContent
      salesData={data}
      onLogout={onLogout}
      loading={loading}
      refresh={refresh}
    />
  );
}

function DashboardContent({
  salesData,
  loading,
  refresh,
  apiSession,
  onLogout,
}: {
  salesData?: DashboardData;
  loading: boolean;
  refresh: () => void;
  apiSession?: BackendSession;
  onLogout?: () => void;
}) {
  const model = salesData ? createDashboardModel(salesData) : null;
  const { monthlySales = [], hasSales = false, totalTransactions = 0 } = model ?? {};
  const [apiRefresh, setApiRefresh] = useState(0);

  const [open, setOpen] = useState(() =>
    window.matchMedia("(min-width: 768px)").matches
  );

  const [route, setRoute] = useState(() => window.location.hash);
  const page: Page = navigation.find(item => "#" + item.id === route.split("?")[0])?.id ?? "overview";
  const setPage = (next: Page) => { window.location.hash = next; };
  useEffect(() => {
    const synchronize = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", synchronize);
    return () => window.removeEventListener("hashchange", synchronize);
  }, []);

  const [dark, setDark] = useState(false);

  const active = navigation.find(
    (item) => item.id === page
  )!;

  const operational = page === "events" || page === "participants";
  const storePage = page === "pos" || page === "transactions";
  const [fixtureEnabled, setFixtureEnabled] = useState(false);
  useEffect(() => {
    if (!StoreWorkspace || apiSession) return;
    const request = new AbortController();
    fetchPrivateData("/__kalerose/operations/store-review", { signal: request.signal })
      .then(response => { if (!request.signal.aborted) setFixtureEnabled(response.status === 204); })
      .catch(() => {});
    return () => request.abort();
  }, [apiSession]);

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
              ({ id, label, icon: Icon, group }, index) => (
                <div key={id}>
                  {navigation[index - 1]?.group !== group && (
                    open ? (
                      <div className="nav-group-label">
                        {group}
                      </div>
                    ) : (
                      <div
                        className="nav-group-divider"
                        aria-hidden="true"
                      />
                    )
                  )}

                  <button
                    type="button"
                    title={label}
                    aria-label={label}
                    aria-current={
                      page === id ? "page" : undefined
                    }
                    onClick={() => {
                      setPage(id);

                      if (
                        window.matchMedia("(max-width: 767px)").matches
                      ) {
                        setOpen(false);
                      }

                      window.scrollTo({
                        top: 0,
                        behavior: "instant"
                      });
                    }}
                    className={`nav-item ${
                      page === id ? "selected" : ""
                    }`}
                  >
                    <Icon size={18} />
                    {open && <span>{label}</span>}
                  </button>
                </div>
              )
            )}
          </nav>

          {onLogout && <div className="sidebar-account">
            {open && <div className="nav-group-label">Akun</div>}
            <button type="button" className="nav-item logout" aria-label="Keluar" title="Keluar" onClick={onLogout}>
              <LogOut size={18} />{open && <span>Keluar</span>}
            </button>
          </div>}
          <button
            type="button"
            className="nav-item sidebar-toggle mt-auto"
            onClick={() => setOpen(!open)}
            aria-controls="sidebar"
            aria-expanded={open}
            title={open ? "Ciutkan menu" : "Buka menu"}
            aria-label={open ? "Ciutkan menu" : "Buka menu"}
          >
            {open ? (
              <ChevronLeft size={19} />
            ) : (
              <ChevronRight size={19} />
            )}

            {open && <span>Ciutkan menu</span>}
          </button>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1">
          <header className="topbar flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1>{active.label}</h1>
              <p>KALEROSE Florist</p>
            </div>

            {apiSession && !operational && !storePage && (
              <button type="button" className="text-button ml-auto" onClick={() => setApiRefresh(value => value + 1)}>Perbarui Data API</button>
            )}
            {!apiSession && !operational && !storePage && page !== "catalog" && (
              <button
                type="button"
                className="text-button ml-auto shrink-0"
                onClick={refresh}
                disabled={loading}
              >
                {loading ? "Memuat..." : "Perbarui Data"}
              </button>
            )}

            <button
              type="button"
              className={`icon-button shrink-0 ${page === "catalog" || operational || storePage ? "ml-auto" : ""}`}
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
            <AdminGuidance page={page} navigate={setPage} />
          </header>

          <div className="main-content mx-auto">

            {/* PAGE TITLE */}
            <div className="page-intro">

              {!apiSession && page === "overview" && <p>Pantau nilai pesanan, produk, dan kualitas catatan bisnis dalam satu halaman.</p>}
              {!apiSession && page === "catalog" && <p>Lihat informasi produk, harga katalog, foto, dan layanan tambahan Kalerose.</p>}
            </div>

            <PageGuide page={page} />
            {storePage && !fixtureEnabled && <section className="panel empty">
              <h2>Operasional toko belum terhubung</h2>
              <p>Kasir dan riwayat transaksi memerlukan koneksi backend dan otorisasi yang disetujui.</p>
            </section>}
            {page === "catalog" && !fixtureEnabled && <p className="mb-4">Katalog tersedia untuk dilihat. Perubahan produk dan foto memerlukan backend yang disetujui.</p>}
            {StoreWorkspace && fixtureEnabled && <KaleroseSuspense fallback={<KalerosePageLoading />}>
              <StoreWorkspace page={page} route={route} />
            </KaleroseSuspense>}
            {operational && <KaleroseSuspense fallback={<KalerosePageLoading />}>
              <EventDirectory key={route} view={page} />
            </KaleroseSuspense>}
            {apiSession && !operational && !storePage && <BackendDashboardPanel key={page} page={page} token={apiSession.token} refresh={apiRefresh} />}
            {model && salesData && <>
            {/* DATA STATUS */}
            {(["overview", "sales", "products", "segments", "shipping", "insights", "reports", "quality"].includes(page)) && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="pill">
                  Data Sementara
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
                <ExecutiveOverview />
                <QuickActionPanel />

                <section className="panel mt-6">
                  <div className="panel-heading">
                    <div>
                      <h2>Kinerja Penjualan</h2>
                      <p className="mt-1 text-sm opacity-70">
                        Total Nilai Pesanan per Bulan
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

                  <ChartGuide chart="monthlyValue" observation={model.peakMonth ? `Nilai tertinggi dalam catatan bulanan adalah ${money(model.peakMonth.revenue)} pada ${shortMonth(model.peakMonth.month)}.` : undefined} />
                  <RevenueChart model={model} />
                </section>

                <div className="mt-6 grid gap-5 xl:grid-cols-2">

                  <section className="panel min-w-0">
                    <div className="panel-heading">
                      <div>
                        <h2>Sebaran Transaksi</h2>
                        <p className="mt-1 text-sm opacity-70">
                          Jumlah transaksi per bulan
                        </p>
                      </div>
                    </div>

                    <ChartGuide chart="monthlyOrders" />
                    <TransactionChart model={model} />
                  </section>

                  <section className="panel min-w-0">
                    <div className="panel-heading">
                      <div>
                        <h2>Evaluasi & Saran Bisnis</h2>
                        <p className="mt-1 text-sm opacity-70">
                          Temuan dari data penjualan
                        </p>
                      </div>

                      <TrendingUp size={18} />
                    </div>

                    <BusinessInsights model={model} />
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
                        Sebagian tanggal diperkirakan dari dokumen sumber. Transaksi tanpa tanggal hanya masuk dalam total historis.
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
                <KaleroseSuspense fallback={<KalerosePageLoading />}>
<SalesAnalytics />
</KaleroseSuspense>




                <section className="panel mt-6">
                  <div className="panel-heading">
                    <h2>Tren Total Nilai Pesanan</h2>
                    <span className="pill">
                      Bulanan
                    </span>
                  </div>

                  <ChartGuide chart="monthlyValue" observation={model.peakMonth ? `Nilai tertinggi dalam catatan bulanan adalah ${money(model.peakMonth.revenue)} pada ${shortMonth(model.peakMonth.month)}.` : undefined} />
                  <RevenueChart model={model} />
                </section>

                <section className="panel mt-6">
                  <div className="panel-heading">
                    <h2>Jumlah Transaksi per Bulan</h2>
                  </div>

                  <ChartGuide chart="monthlyOrders" />
                    <TransactionChart model={model} />
                </section>




              </>
            )}

            {/* ================================= */}
            {/* CATALOG */}
            {/* ================================= */}


            {page === "products" && <KaleroseSuspense fallback={<KalerosePageLoading />}>
<ProductAnalytics />
</KaleroseSuspense>}

            {page === "segments" && <KaleroseSuspense fallback={<KalerosePageLoading />}>
<OrderSegmentation />
</KaleroseSuspense>}

            {page === "shipping" && <KaleroseSuspense fallback={<KalerosePageLoading />}>
<ShippingAnalytics />
</KaleroseSuspense>}

            {page === "insights" && (
              <KaleroseSuspense fallback={<KalerosePageLoading />}>
<BusinessIntelligenceInsights view="insights" />
</KaleroseSuspense>
            )}

            {page === "catalog" && (
              <KaleroseSuspense fallback={<KalerosePageLoading />}>
                <ProductCatalog />
              </KaleroseSuspense>
            )}

            {/* ================================= */}
            {/* DATA QUALITY */}
            {/* ================================= */}

            {page === "reports" && <KaleroseSuspense fallback={<KalerosePageLoading />}>
<SalesReports salesData={salesData} />
</KaleroseSuspense>}


            {page === "quality" && (
              <KaleroseSuspense fallback={<KalerosePageLoading />}>
<BusinessIntelligenceInsights view="quality" />
</KaleroseSuspense>
            )}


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

                    <p>Data Sementara</p>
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
                      Acuan katalog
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
                      Sementara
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
                        Data masih sementara. Sebagian tanggal adalah perkiraan dan sejumlah transaksi masih perlu diperiksa. Nilai pesanan tercatat perlu dicocokkan dengan bukti pembayaran.
                      </p>
                    </div>
                  </div>
                </section>
              </>
            )}

            </>}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Example;


export function Example({ apiSession, onLogout }: { apiSession?: BackendSession; onLogout?: () => void } = {}) {
  if (apiSession) return <DashboardContent loading={false} refresh={() => {}} apiSession={apiSession} onLogout={onLogout} />;
  return (
    <BusinessIntelligenceProvider>
      <DashboardWithData onLogout={onLogout} />
    </BusinessIntelligenceProvider>
  );
}
