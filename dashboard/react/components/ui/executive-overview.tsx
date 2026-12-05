import { ChartGuide, MetricInfo } from "./guidance/context";
import { money, number, percent, productLabel, segmentLabel, dateTime } from "@/lib/format-id";
import {
  Wallet,
  ShoppingBag,
  Flower2,
  Truck,
  ChartNoAxesCombined,
  ChartColumn,
  RefreshCw,
  ShieldCheck,
  Lightbulb,
  AlertCircle
} from "lucide-react";

import {
  useBusinessIntelligence
} from "@/hooks/useBusinessIntelligence";

const cardClass =
  "rounded-2xl border border-[#986573]/20 " +
  "bg-[#986573]/[0.035] p-5";

function MetricCard({
  label,
  value,
  description,
  icon: Icon
}: {
  label: string;
  value: string;
  description: string;
  icon: typeof Wallet;
}) {
  return (
    <div className={cardClass}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1">
          <span className="text-sm opacity-70">{label}</span>
          <MetricInfo label={label} />
        </div>

        <div className="rounded-xl bg-[#986573]/15 p-2.5">
          <Icon className="h-5 w-5 text-[#986573]" />
        </div>
      </div>

      <div className="break-words text-2xl font-semibold tracking-tight">
        {value}
      </div>

      <p className="mt-2 text-xs opacity-60">
        {description}
      </p>
    </div>
  );
}

function ProgressRow({
  label,
  value,
  share,
  color = "#986573"
}: {
  label: string;
  value: string;
  share: number;
  color?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="capitalize">{label}</span>
        <span className="text-right font-medium">
          {value}
        </span>
      </div>

      <div
        className="h-2.5 overflow-hidden rounded-full bg-[#986573]/10"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.max(0, Math.min(100, share))}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.max(0, Math.min(100, share))}%`,
            backgroundColor: color
          }}
        />
      </div>
    </div>
  );
}

export function ExecutiveOverview() {

  const {
    data,
    loading,
    error,
    lastUpdated,
    refresh
  } = useBusinessIntelligence();

  if (loading && !data) {
    return (
      <div
        className={cardClass}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-3">
          <RefreshCw className="h-5 w-5 animate-spin text-[#986573]" />
          <span>Memuat ringkasan bisnis…</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={cardClass} role="alert">
        <div className="flex items-center gap-2 font-medium">
          <AlertCircle className="h-5 w-5 text-[#986573]" />
          Ringkasan bisnis gagal dimuat
        </div>

        <p className="mt-2 text-sm opacity-70">
          {error || "Data analisis belum tersedia."}
        </p>

        <button
          type="button"
          onClick={refresh}
          className="mt-4 rounded-lg border border-[#986573]/30 px-4 py-2 text-sm"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  const f = data.financial_summary;
  const q = data.data_quality;
  const t = data.temporal;

  const products = [...data.product_performance]
    .sort(
      (a, b) =>
        b.recorded_product_amount -
        a.recorded_product_amount
    );

  const topProducts = products.slice(0, 5);

  const standardPremium = data.order_segments
    .filter(row =>
      row.business_segment === "Standard" ||
      row.business_segment === "Premium"
    )
    .reduce(
      (total, row) => total + row.transactions,
      0
    );

  const segmentShare = f.total_transactions > 0
    ? standardPremium / f.total_transactions * 100
    : 0;

  const metrics = [
    {
      label: "Total Nilai Pesanan",
      value: money(f.recorded_order_amount),
      description: "Nilai produk ditambah ongkir",
      icon: Wallet
    },
    {
      label: "Jumlah Transaksi",
      value: number(f.total_transactions),
      description: "Catatan transaksi historis",
      icon: ShoppingBag
    },
    {
      label: "Total Nilai Produk",
      value: money(f.recorded_product_amount),
      description: "Di luar ongkir",
      icon: Flower2
    },
    {
      label: "Total Ongkir",
      value: money(f.recorded_shipping_amount),
      description: percent(f.shipping_share_pct) +
        " dari total nilai pesanan",
      icon: Truck
    },
    {
      label: "Rata-rata Nilai Pesanan",
      value: money(f.average_order_value),
      description: "Rata-rata per transaksi, termasuk ongkir",
      icon: ChartNoAxesCombined
    },
    {
      label: "Nilai Tengah Pesanan",
      value: money(f.median_order_value),
      description: "Nilai di tengah urutan pesanan",
      icon: ChartColumn
    }
  ];

  const dateColors: Record<string, string> = {
    original: "#849C86",
    inferred: "#C8A577",
    not_recorded: "#986573"
  };

  return (
    <section className="space-y-6">

      {/* Executive heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-xl font-semibold">
            Indikator Utama Bisnis
          </h2>

          <p className="mt-1 text-sm opacity-60">
            Ringkasan transaksi historis Kalerose
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-[#986573]/25 px-4 py-2 text-sm disabled:opacity-50"
        >
          <RefreshCw
            className={
              "h-4 w-4 " +
              (loading ? "animate-spin" : "")
            }
          />
          {loading ? "Memperbarui data…" : "Perbarui Data"}
        </button>

      </div>

      {/* Financial interpretation notice */}

      <div className="flex items-start gap-3 rounded-xl border border-[#C8A577]/30 bg-[#C8A577]/10 p-4">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#986573]" />

        <div className="text-sm">
          <p className="font-medium">
            Nilai pesanan historis
          </p>

          <p className="mt-1 opacity-70">
            Status pembayaran dan kelengkapan data masih perlu diperiksa. Nilai pesanan tercatat belum tentu merupakan pembayaran yang sudah diterima.
          </p>
        </div>
      </div>

      {/* Financial KPI cards */}

      <div id="tour-metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(metric => (
          <MetricCard
            key={metric.label}
            {...metric}
          />
        ))}
      </div>

      {/* Product and segment analytics */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        <div className={cardClass}>

          <h3 className="font-semibold">
            Kontribusi Nilai Produk
          </h3>
          <ChartGuide chart="productShare" />

          <p className="mb-5 mt-1 text-xs opacity-60">
            Lima jenis produk dengan nilai produk tertinggi
          </p>

          <div className="space-y-5">

            {topProducts.map(row => (
              <ProgressRow
                key={row.business_product_label}
                label={productLabel(row.business_product_label)}
                value={percent(row.product_amount_share_pct)}
                share={row.product_amount_share_pct}
              />
            ))}

          </div>

          <p className="mt-5 text-xs opacity-60">
            Jenis produk mengikuti label pada catatan transaksi. Kecocokannya dengan kode produk katalog masih perlu diperiksa.
          </p>

        </div>

        <div className={cardClass}>

          <h3 className="font-semibold">
            Kelompok Nilai Pesanan
          </h3>
          <ChartGuide chart="segmentVolume" />

          <p className="mb-5 mt-1 text-xs opacity-60">
            Jumlah transaksi menurut rentang nilai produk sebelum ongkir
          </p>

          <div className="space-y-5">

            {data.order_segments.map(row => (
              <ProgressRow
                key={row.business_segment}
                label={segmentLabel(row.business_segment)}
                value={
                  number(row.transactions) +
                  " (" +
                  percent(row.transaction_share_pct) +
                  ")"
                }
                share={row.transaction_share_pct}
              />
            ))}

          </div>

          <p className="mt-5 text-xs opacity-60">
            Rentang ini digunakan untuk analisis. Penetapan harga tetap memerlukan keputusan pemilik.
          </p>

        </div>

      </div>

      {/* Data quality and temporal coverage */}

      <div className={cardClass}>

        <div className="mb-5 flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-[#986573]" />
          <h3 className="font-semibold">
            Ringkasan Kualitas Data
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <div>
            <p className="text-xs opacity-60">
              Cakupan Tanggal Transaksi
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {percent(q.dated_transaction_coverage_pct)}
            </p>
          </div>

          <div>
            <p className="text-xs opacity-60">
              Cakupan Tanggal Tercatat
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {percent(q.original_date_coverage_pct)}
            </p>
          </div>

          <div>
            <p className="text-xs opacity-60">
              Jenis Produk Tidak Tercatat
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {number(q.missing_product_names)}
            </p>
          </div>

          <div>
            <p className="text-xs opacity-60">
              Nilai Pesanan Tanpa Tanggal
            </p>
            <p className="mt-2 break-words text-xl font-semibold">
              {money(q.unallocated_amount)}
            </p>
          </div>

        </div>

        <div className="mt-6 flex h-4 overflow-hidden rounded-full">
          {q.date_quality_breakdown.map(row => (
            <div
              key={row.date_quality}
              title={
                row.date_quality + ": " +
                number(row.transactions)
              }
              style={{
                width: `${row.transaction_share_pct}%`,
                backgroundColor:
                  dateColors[row.date_quality]
              }}
            />
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-5">
          {q.date_quality_breakdown.map(row => (
            <div
              key={row.date_quality}
              className="flex items-center gap-2 text-xs"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor:
                    dateColors[row.date_quality]
                }}
              />
              <span className="capitalize">
                {row.date_quality.replaceAll("_", " ")}
              </span>
              <span className="font-medium">
                {number(row.transactions)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 border-t border-[#986573]/15 pt-4 text-sm opacity-70">
          {number(t.dated_transactions)} transaksi dari {number(t.observed_months)} bulan yang tercatat bernilai {money(t.dated_amount)} . Transaksi tanpa tanggal hanya masuk dalam total historis.
        </div>

      </div>

      {/* Strategic intelligence */}

      <div className={cardClass}>

        <div className="flex items-center gap-3">
          <Lightbulb className="h-5 w-5 text-[#986573]" />
          <h3 className="font-semibold">
            Temuan dan Saran Bisnis
          </h3>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div>
            <p className="text-xs opacity-60">
              Standar dan Premium
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {percent(segmentShare)}
            </p>
            <p className="mt-1 text-xs opacity-60">
              Persentase transaksi historis
            </p>
          </div>

          <div>
            <p className="text-xs opacity-60">
              Saran untuk ditinjau
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {number(data.recommendations.length)}
            </p>
          </div>

          <div>
            <p className="text-xs opacity-60">
              Risiko bisnis teridentifikasi
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {number(data.business_risks.length)}
            </p>
          </div>

        </div>

        <div className="mt-5 space-y-3">

          {data.recommendations
            .filter(row => row.proposed_priority === "High")
            .slice(0, 2)
            .map(row => (
              <div
                key={row.insight_id}
                className="rounded-xl border border-[#986573]/15 p-4"
              >
                <p className="text-xs font-medium uppercase tracking-wide opacity-60">
                  {row.dimension}
                </p>

                <p className="mt-2 text-sm font-medium">
                  {row.finding}
                </p>

                <p className="mt-2 text-sm opacity-70">
                  {row.recommended_action}
                </p>
              </div>
            ))}

        </div>

      </div>

      <div className="flex flex-wrap justify-between gap-2 text-xs opacity-50">
        <span>
          Analisis historis internal · {data.schema_version}
        </span>

        <span>
          {lastUpdated
            ? "Terakhir dimuat: " +
              dateTime(lastUpdated)
            : "Waktu pemuatan belum tersedia"}
        </span>
      </div>

    </section>
  );
}
