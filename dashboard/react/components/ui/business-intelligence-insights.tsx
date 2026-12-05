import { glossary, insightContext, metricByKpiId, pageGuides } from "./guidance/content";
import { biLabel } from "@/lib/bi-labels";
import { money, number, percent } from "@/lib/format-id";
import { useState } from "react";

import {
  Database,
  CalendarDays,
  AlertCircle,
  Wallet,
  Lightbulb,
  ShieldAlert,
  BookOpen,
  Search
} from "lucide-react";

import {
  useBusinessIntelligence
} from "@/hooks/useBusinessIntelligence";

const card =
  "rounded-2xl border border-[#986573]/20 " +
  "bg-[#986573]/[0.035] p-5";

const dateColors: Record<string, string> = {
  original: "#849C86",
  inferred: "#C8A577",
  not_recorded: "#986573"
};

const dateLabels: Record<string, string> = {
  original: "Tanggal Tercatat",
  inferred: "Tanggal Perkiraan",
  not_recorded: "Tanggal Tidak Tersedia"
};

const priorityClass = (priority: string) =>
  priority === "High"
    ? "bg-[#800000]/10 text-[#B85C70]"
    : priority === "Medium"
      ? "bg-[#C8A577]/15 text-[#A38454]"
      : "bg-[#849C86]/15 text-[#849C86]";

export function BusinessIntelligenceInsights({
  view = "quality"
}: {
  view?: "insights" | "quality"
}) {

  const { data, loading, error } =
    useBusinessIntelligence();

  const [priority, setPriority] = useState("all");
  const [query, setQuery] = useState("");

  if (loading && !data) {
    return (
      <div role="status">
        Memuat evaluasi bisnis…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={card} role="alert">
        {error || "Data analisis bisnis belum tersedia."}
      </div>
    );
  }

  const q = data.data_quality;
  const s = data.shipping;
  const f = data.financial_summary;

  const recommendations = data.recommendations.filter(
    row =>
      priority === "all" ||
      row.proposed_priority === priority
  );

  const search = query.trim().toLowerCase();

  const kpis = data.kpi_dictionary.filter(row =>
    [
      row.kpi_id,
      metricByKpiId[row.kpi_id] ?? row.display_name,
      row.display_name,
      row.formula,
      row.population,
      row.interpretation_limit
    ].some(value =>
      [value, biLabel(value)].some(label => label.toLowerCase().includes(search))
    )
  );

  const metrics = [
    {
      label: "Cakupan Tanggal Transaksi",
      value: percent(q.dated_transaction_coverage_pct),
      detail:
        number(q.dated_transactions) +
        " transaksi dengan tanggal tercatat atau perkiraan",
      icon: CalendarDays
    },
    {
      label: "Cakupan Tanggal Tercatat",
      value: percent(q.original_date_coverage_pct),
      detail: number(q.original_dates) + " transaksi",
      icon: Database
    },
    {
      label: "Jenis Produk Tidak Tercatat",
      value: percent(q.missing_product_name_pct),
      detail: number(q.missing_product_names) + " catatan",
      icon: AlertCircle
    },
    {
      label: "Nilai Pesanan Tanpa Tanggal",
      value: percent(q.unallocated_amount_share_pct),
      detail: money(q.unallocated_amount),
      icon: Wallet
    }
  ];

  const governance = [
    {
      label: "Verifikasi Pembayaran",
      value: q.payment_verification
    },
    {
      label: "Kelengkapan Catatan",
      value: q.reporting_completeness
    },
    {
      label: "Pemeriksaan Kesesuaian Label",
      value: q.product_semantic_review
    },
    {
      label: "Pemeriksaan Ongkir yang Tidak Biasa",
      value: s.outlier_review_status
    },
    {
      label: "Proyeksi Penjualan",
      value: data.metadata.forecasting_status
    },
    {
      label: "Klasifikasi Data",
      value: data.metadata.data_classification
    },
    {
      label: "Status Publikasi",
      value: data.metadata.publication_status
    },
    {
      label: "Integrasi API",
      value: data.metadata.api_contract_status
    }
  ];

  return (
    <section className="space-y-6">

      <div>
        <h2 className="text-xl font-semibold">
          {view === "quality"
            ? "Kelengkapan dan Status Data"
            : "Temuan dan Tindakan yang Dapat Dipertimbangkan"}
        </h2>
        <p className="mt-1 text-sm opacity-70">
          {view === "quality"
            ? "Lihat seberapa lengkap tanggal, jenis produk, dan informasi pendukung dalam catatan transaksi."
            : "Tinjau risiko dan tindakan yang dapat dipertimbangkan untuk Kalerose."}
        </p>
      </div>

      <div className="rounded-xl border border-[#C8A577]/30 bg-[#C8A577]/10 p-4 text-sm">
        <p className="font-medium">
          Data analisis internal
        </p>
        <p className="mt-2 opacity-80">
          Nilai pesanan tercatat belum tentu sudah dibayar. Saran bisnis dan target indikator perlu ditinjau oleh pemilik.
        </p>
      </div>

      {view === "quality" && (<>
      {/* Data quality KPIs */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(item => (
          <div key={item.label} className={card}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm opacity-70">
                {item.label}
              </span>
              <item.icon className="h-5 w-5 shrink-0 text-[#986573]" />
            </div>

            <p className="mt-4 text-2xl font-semibold">
              {item.value}
            </p>

            <p className="mt-2 text-xs opacity-70">
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Date quality */}

      <div className={card}>
        <h3 className="font-semibold">
          Sebaran Kualitas Tanggal
        </h3>

        <p className="mt-1 text-xs opacity-70">
          Tanggal yang tercatat, diperkirakan, dan tidak tersedia
        </p>

        <div className="mt-5 flex h-6 overflow-hidden rounded-lg">
          {q.date_quality_breakdown.map(row => (
            <div
              key={row.date_quality}
              title={
                dateLabels[row.date_quality] +
                ": " + percent(row.transaction_share_pct)
              }
              style={{
                width: `${row.transaction_share_pct}%`,
                backgroundColor: dateColors[row.date_quality]
              }}
            />
          ))}
        </div>

        <div className="mt-5 space-y-4">
          {q.date_quality_breakdown.map(row => (
            <div
              key={row.date_quality}
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className="h-3 w-3 rounded-sm"
                  style={{
                    backgroundColor: dateColors[row.date_quality]
                  }}
                />

                <div>
                  <p className="text-sm font-medium">
                    {dateLabels[row.date_quality]}
                  </p>
                  <p className="text-xs opacity-70">
                    {money(row.recorded_order_amount)}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="font-semibold">
                  {number(row.transactions)}
                </p>
                <p className="text-xs opacity-70">
                  {percent(row.transaction_share_pct)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#986573]/20 p-4">
            <p className="text-sm opacity-70">
              Nilai Pesanan Bertanggal
            </p>
            <p className="mt-2 text-xl font-semibold">
              {money(q.period_allocatable_amount)}
            </p>
          </div>

          <div className="rounded-xl border border-[#986573]/20 p-4">
            <p className="text-sm opacity-70">
              Nilai Pesanan Tanpa Tanggal
            </p>
            <p className="mt-2 text-xl font-semibold">
              {money(q.unallocated_amount)}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs opacity-70">
          Tanggal perkiraan ditentukan dari informasi di catatan transaksi. Transaksi tanpa tanggal hanya masuk ke total historis.
        </p>
      </div>

      {/* Governance */}

      <div className={card}>
        <h3 className="font-semibold">
          Status Pengelolaan Data
        </h3>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {governance.map(row => (
            <div
              key={row.label}
              className="rounded-xl border border-[#986573]/15 p-4"
            >
              <p className="text-sm opacity-70">
                {row.label}
              </p>

              <p className="mt-2 font-medium capitalize">
                {biLabel(row.value)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            {
              label: "Jumlah Transaksi Historis",
              value: f.total_transactions
            },
            {
              label: "Jenis Produk Tidak Tercatat",
              value: q.missing_product_names
            },
            {
              label: "Catatan Ongkir Perlu Diperiksa",
              value: q.shipping_review_candidates
            }
          ].map(row => (
            <div
              key={row.label}
              className="rounded-xl border border-[#986573]/15 p-4"
            >
              <p className="text-sm opacity-70">
                {row.label}
              </p>

              <p className="mt-2 text-xl font-semibold">
                {number(row.value)}
              </p>
            </div>
          ))}
        </div>
      </div>

      </>)}

      {view === "insights" && (<>
      {/* Strategic recommendations */}

      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-[#986573]" />
            <h3 className="font-semibold">
              Saran Bisnis
            </h3>
          </div>

          <select
            aria-label="Prioritas saran"
            value={priority}
            onChange={event => setPriority(event.target.value)}
            className="min-w-0 max-w-full rounded-lg border border-[#986573]/20 bg-transparent px-3 py-2 text-sm"
          >
            <option value="all">Semua prioritas</option>
            <option value="High">Prioritas Tinggi</option>
            <option value="Medium">Prioritas Sedang</option>
            <option value="Low">Prioritas Rendah</option>
          </select>
        </div>

        <p className="mt-3 text-xs opacity-70">
          Menampilkan {number(recommendations.length)} dari
          {" "}{number(data.recommendations.length)} saran. Prioritas dan penanggung jawab masih berupa usulan.
        </p>

        <div className="mt-5 grid gap-4 xl:grid-cols-2">
          {recommendations.map(row => (
            <article
              key={row.insight_id}
              className="rounded-xl border border-[#986573]/20 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs opacity-60">
                  {row.status === "proposed" ? "Temuan dari catatan historis" : "Perlu pemeriksaan lanjutan"}
                </span>

                <span className={
                  "rounded-full px-3 py-1 text-xs font-medium " +
                  priorityClass(row.proposed_priority)
                }>
                  {biLabel(row.proposed_priority)}
                </span>
              </div>

              <h4 className="mt-3 font-semibold">
                {biLabel(row.dimension)}
              </h4>

              <dl className="mt-3 space-y-2 text-sm">
                <div><dt className="font-semibold">Temuan</dt><dd>{biLabel(row.finding)}</dd></div>
                <div><dt className="font-semibold">Artinya bagi bisnis</dt><dd>{insightContext[row.dimension]?.meaning ?? "Periksa apakah temuan ini relevan untuk keputusan Anda."}</dd></div>
                <div><dt className="font-semibold">Data pendukung</dt><dd>
                  {insightContext[row.dimension] && <a className="text-button" href={"#" + insightContext[row.dimension].page}>{pageGuides[insightContext[row.dimension].page][0]}</a>}
                  {" "}Catatan transaksi historis Kalerose.
                </dd></div>
                <div><dt className="font-semibold">Batasan analisis</dt><dd>Temuan mengikuti cakupan dan kelengkapan catatan. Perbandingan ini belum membuktikan penyebab atau status pembayaran.</dd></div>
              </dl>

              <div className="mt-4 rounded-lg bg-[#986573]/10 p-3">
                <p className="text-xs font-semibold">
                  Tindakan yang dapat dipertimbangkan
                </p>

                <p className="mt-2 text-sm">
                  {biLabel(row.recommended_action)}
                </p>
              </div>

              <div className="mt-4 space-y-1 text-xs opacity-70">
                <p>
                  Penanggung jawab yang diusulkan:
                  {" "}{biLabel(row.suggested_responsible_role)}
                </p>

                <p className="capitalize">
                  Status: {biLabel(row.status)}
                </p>
              </div>
            </article>
          ))}

          {recommendations.length === 0 && (
            <p className="py-4 text-sm opacity-70">
              Belum ada saran untuk prioritas ini. Pilih Semua prioritas untuk melihat pilihan lain.
            </p>
          )}
        </div>
      </div>

      {/* Risk register */}

      <div className={card}>
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-[#986573]" />
          <h3 className="font-semibold">
            Risiko Bisnis
          </h3>
        </div>

        <p className="mt-2 text-xs opacity-70">
          {data.business_risks.length} risiko tercatat. Prioritas perlu ditinjau oleh pengelola.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-[#986573]/20 text-left">
                <th className="p-3">Kode Risiko</th>
                <th className="p-3">Risiko</th>
                <th className="p-3">Dasar Temuan</th>
                <th className="p-3">Dampak Bisnis</th>
                <th className="p-3">Usulan Prioritas</th>
              </tr>
            </thead>

            <tbody>
              {data.business_risks.map(row => (
                <tr
                  key={row.risk_id}
                  className="border-b border-[#986573]/10 align-top"
                >
                  <td className="p-3">{row.risk_id}</td>
                  <td className="p-3 font-medium">{biLabel(row.risk)}</td>
                  <td className="p-3">{biLabel(row.evidence)}</td>
                  <td className="p-3">{biLabel(row.impact)}</td>

                  <td className="p-3">
                    <span className={
                      "rounded-full px-3 py-1 text-xs " +
                      priorityClass(row.proposed_priority)
                    }>
                      {biLabel(row.proposed_priority)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      </>)}

      {view === "quality" && (<>
      {/* KPI dictionary */}

      <div className={card}>
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#986573]" />
          <h3 className="font-semibold">
            Panduan Indikator Bisnis
          </h3>
        </div>

        <p className="mt-2 text-xs opacity-70">
          Lihat cara menghitung indikator dan batas cara membacanya.
        </p>

        <div className="my-5 flex w-full max-w-md items-center gap-2 rounded-lg border border-[#986573]/20 px-3 py-2">
          <Search className="h-4 w-4 shrink-0 opacity-60" />

          <input
            aria-label="Cari indikator bisnis"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Cari indikator…"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        {query && <button type="button" className="text-button mb-2" onClick={() => setQuery("")}>Hapus pencarian indikator</button>}
        {!kpis.length && <p role="status">Tidak ada indikator yang cocok. Coba kata seperti transaksi, tanggal, atau ongkir.</p>}
        <p className="mb-3 text-xs opacity-70">
          Menampilkan {number(kpis.length)} dari
          {" "}{number(data.kpi_dictionary.length)} indikator
        </p>

        <div className="space-y-3">
          {kpis.map(row => (
            <details
              key={row.kpi_id}
              className="rounded-xl border border-[#986573]/20 p-4"
            >
              <summary className="cursor-pointer text-sm font-medium">
                {metricByKpiId[row.kpi_id] ?? biLabel(row.display_name)}
                {" "}({biLabel(row.unit)})
              </summary>

              <div className="mt-4 space-y-3 text-sm">
                {metricByKpiId[row.kpi_id] && <p>{glossary[metricByKpiId[row.kpi_id]].join(" ")}</p>}
                <p>
                  <strong>Kode indikator:</strong>
                  {" "}{row.kpi_id}
                </p>

                <div className="rounded-lg bg-[#986573]/10 p-3">
                  <p className="text-xs font-semibold">
                    Rumus
                  </p>
                  <p className="mt-2 break-words">
                    {row.formula}
                  </p>
                </div>

                <p>
                  <strong>Cakupan:</strong>
                  {" "}{biLabel(row.population)}
                </p>

                <p>
                  <strong>Cara membaca:</strong>
                  {" "}{biLabel(row.interpretation_limit)}
                </p>

                <p>
                  <strong>Target:</strong>
                  {" "}
                  {row.target === null
                    ? "Belum disepakati"
                    : number(row.target)}
                </p>

                <p className="capitalize">
                  <strong>Status target:</strong>
                  {" "}{biLabel(row.target_status)}
                </p>
              </div>
            </details>
          ))}

          {kpis.length === 0 && (
            <p className="py-4 text-sm opacity-70">
              Indikator tidak ditemukan.
            </p>
          )}
        </div>
      </div>

      {/* Unsupported metrics */}

      <div className={card}>
        <h3 className="font-semibold">
          Indikator yang Membutuhkan Data Tambahan
        </h3>

        <p className="mt-2 text-xs opacity-70">
          Data yang dibutuhkan untuk menghitung indikator berikut belum tersedia.
        </p>

        <div className="mt-5 space-y-3">
          {data.unsupported_metrics.map(row => (
            <div
              key={biLabel(row.metric)}
              className="rounded-xl border border-[#986573]/20 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold">
                  {biLabel(row.metric)}
                </h4>

                <span className="rounded-full bg-[#C8A577]/15 px-3 py-1 text-xs">
                  Perlu Data Tambahan
                </span>
              </div>

              <p className="mt-3 text-sm opacity-80">
                {biLabel(row.required_data)}
              </p>
            </div>
          ))}
        </div>
      </div>

      </>)}

    </section>
  );
}
