import { MetricInfo } from "./guidance/context";
import { money as currency, monthName, number as fmt } from "@/lib/format-id";
import { useBusinessIntelligence } from "@/hooks/useBusinessIntelligence";
import type { ReportScope } from "@/services/report-export.service";
import { useMemo, useState } from "react";
import { ChevronDown, Download, FileSpreadsheet, FileText, Info } from "lucide-react";
import logo from "@/assets/kalerose-logo-cropped.png";
import type { DashboardData } from "@/types/dashboard";

type Sale = {
  month: string;
  revenue: number;
  transactions: number;
};



function ReportSelect({
  id,
  value,
  onChange,
  children,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border px-4 py-3 pr-12 outline-none focus:ring-2"
        style={{
          background: "transparent",
          borderColor: "#D9BFC3",
        }}
      >
        {children}
      </select>
      <ChevronDown
        size={18}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
        style={{ color: "#986573" }}
      />
    </div>
  );
}

export function SalesReports({
  salesData,
}: {
  salesData: DashboardData;
}) {
  const { data: biData, loading: biLoading, error: biError } =
    useBusinessIntelligence();

  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [exportNotice, setExportNotice] = useState("");

  const sales = useMemo<Sale[]>(
    () => [...salesData.monthly_sales].sort(
      (a, b) => a.month.localeCompare(b.month)
    ),
    [salesData.monthly_sales]
  );

  const years = [
    ...new Set(sales.map((s) => s.month.slice(0, 4)))
  ].sort();

  const initialYear =
    years.at(-1) ?? String(new Date().getFullYear());

  const [period, setPeriod] =
    useState<"monthly" | "yearly">("monthly");

  const [selectedYear, setYear] = useState(initialYear);
  const [selectedMonth, setMonth] = useState(
    sales.filter((s) => s.month.startsWith(initialYear))
      .at(-1)?.month ?? ""
  );

  const year = years.includes(selectedYear)
    ? selectedYear
    : initialYear;

  const monthsInYear = sales.filter(
    (s) => s.month.startsWith(year)
  );

  const month = monthsInYear.some(
    (s) => s.month === selectedMonth
  )
    ? selectedMonth
    : monthsInYear.at(-1)?.month ?? "";

  const rows = useMemo(
    () =>
      period === "monthly"
        ? sales.filter((s) => s.month === month)
        : sales.filter((s) => s.month.startsWith(year)),
    [sales, period, month, year]
  );

  const revenue = rows.reduce((sum, s) => sum + s.revenue, 0);
  const transactions = rows.reduce((sum, s) => sum + s.transactions, 0);
  const aov = transactions ? revenue / transactions : 0;

  const datedRevenue = sales.reduce((sum, s) => sum + s.revenue, 0);
  const datedTransactions = sales.reduce(
    (sum, s) => sum + s.transactions, 0
  );
  const unallocatedRevenue =
    salesData.summary.total_revenue - datedRevenue;
  const unallocatedTransactions =
    salesData.summary.total_transactions - datedTransactions;

  const periodLabel =
    period === "monthly"
      ? (month ? monthName(month) : "Tidak ada periode")
      : `Tahun ${year}`;

  const inferredCount = biData?.temporal.monthly_performance
    .filter(row => period === "monthly" ? row.month === month : row.month.startsWith(year))
    .reduce((sum, row) => sum + row.inferred_dates, 0);

  const runExport = async (
    format: "excel" | "pdf",
    historical = false
  ) => {

    if (!biData || biLoading || exporting) return;

    setExporting(true);
    setExportError("");
    setExportNotice("");

    try {

      const scope: ReportScope = historical
        ? { kind: "historical" }
        : {
            kind: "periodic",
            period,
            year,
            month
          };

      const service = await import(
        "@/services/report-export.service"
      );

      if (format === "excel") {
        await service.exportExcel(biData, scope);
      } else {
        await service.exportPDF(biData, scope);
      }

    setExportNotice(`Unduhan ${format === "excel" ? "Excel" : "PDF"} dimulai. Periksa folder Unduhan atau petunjuk dari browser.`);
    } catch {
      setExportError("Laporan belum berhasil dibuat. Coba pilih formatnya kembali. Jika masalah berlanjut, hubungi pengelola sistem.");

    } finally {
      setExporting(false);
    }
  };

  const downloadExcel = () => void runExport("excel");
  const downloadPDF = () => void runExport("pdf");

  return (
    <section className="space-y-6">
      <div
        className="rounded-2xl border p-6"
        style={{ borderColor: "#DCC5C5" }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <img
                src={logo}
                alt="KALEROSE Florist"
                className="w-40 max-w-full rounded bg-white p-2 object-contain"
              />
            </div>
            <h2 className="text-xl font-semibold">Buat Laporan Penjualan</h2>
            <p className="mt-1 text-sm opacity-70">
              Unduh laporan penjualan bulanan, tahunan, atau seluruh data historis dalam format Excel dan PDF.
            </p>
          </div>
          <span
            className="rounded-full px-3 py-1 text-xs font-semibold"
            style={{ background: "#F5E3E5", color: "#814956" }}
          >
            Data Sementara
          </span>
        </div>

        <h3 className="mt-6 font-semibold">1. Pilih periode laporan</h3>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-2 text-sm">
            <label htmlFor="laporan-periode" className="font-medium">Periode Laporan</label>
            <ReportSelect
              id="laporan-periode"
              value={period}
              onChange={(value) =>
                setPeriod(value as "monthly" | "yearly")
              }
            >
              <option value="monthly">Bulanan</option>
              <option value="yearly">Tahunan</option>
            </ReportSelect>
          </div>

          <div className="flex min-w-0 flex-col gap-2 text-sm">
            <label htmlFor="laporan-tahun" className="font-medium">Tahun</label>
            <ReportSelect
              id="laporan-tahun"
              value={year}
              onChange={(next) => {
                setYear(next);
                setMonth(
                  sales.filter((s) => s.month.startsWith(next)).at(-1)?.month ?? ""
                );
              }}
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </ReportSelect>
          </div>

          {period === "monthly" && (
            <div className="flex min-w-0 flex-col gap-2 text-sm">
              <label htmlFor="laporan-bulan" className="font-medium">Bulan</label>
              <ReportSelect
                id="laporan-bulan"
                value={month}
                onChange={setMonth}
              >
                {monthsInYear.map((s) => (
                  <option key={s.month} value={s.month}>
                    {monthName(s.month)}
                  </option>
                ))}
              </ReportSelect>
            </div>
          )}
        </div>
      </div>

      <div>
        <h3 className="font-semibold">2. Periksa cakupan dan ringkasan</h3>
        <p>{periodLabel} · {fmt(transactions)} transaksi dari catatan historis.
          {inferredCount !== undefined && (inferredCount > 0 ? ` Termasuk ${fmt(inferredCount)} transaksi dengan tanggal perkiraan.` : " Seluruh transaksi pada periode ini memiliki tanggal asli.")}
          {" "}Transaksi tanpa tanggal hanya masuk laporan historis.
        </p>
        <button type="button" className="text-button" onClick={() => {
          setPeriod("monthly"); setYear(initialYear);
          setMonth(sales.filter(row => row.month.startsWith(initialYear)).at(-1)?.month ?? "");
        }}>Kembali ke bulan terakhir yang tercatat</button>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["Total Nilai Pesanan", currency(revenue)],
          ["Jumlah Transaksi", fmt(transactions)],
          ["Rata-rata Nilai Pesanan", currency(aov)],
        ].map(([label, value]) => (
          <article key={label} className="rounded-2xl border p-5">
            <div className="flex flex-wrap items-center gap-1"><p className="text-sm opacity-65">{label}</p><MetricInfo label={label} /></div>
            <p className="mt-3 text-2xl font-semibold">{value}</p>
          </article>
        ))}
      </div>

      <div id="tour-exports" className="rounded-2xl border p-6">
        <h3 className="text-lg font-semibold">3. Pilih format laporan</h3>
        <p>Excel cocok untuk mengolah dan memeriksa data lebih lanjut. PDF cocok untuk membaca, membagikan, atau mencetak laporan sesuai izin.</p>
        <h3 className="mt-4 text-lg font-semibold">4. Unduh laporan periode</h3>
        <p className="mt-1 text-sm opacity-70">
          Periode dipilih: {periodLabel}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={downloadExcel}
            disabled={!rows.length || !biData || biLoading || exporting}
            className="flex items-center gap-2 rounded-xl px-5 py-3 font-medium text-white disabled:opacity-40"
            style={{ background: "#617B69" }}
          >
            <FileSpreadsheet size={18} />
            <Download size={16} />
            Unduh Excel
          </button>

          <button
            type="button"
            onClick={downloadPDF}
            disabled={!rows.length || !biData || biLoading || exporting}
            className="flex items-center gap-2 rounded-xl px-5 py-3 font-medium text-white disabled:opacity-40"
            style={{ background: "#986573" }}
          >
            <FileText size={18} />
            <Download size={16} />
            Unduh PDF
          </button>
        </div>
      </div>


      <div className="rounded-2xl border p-6">
        <h3 className="text-lg font-semibold">
          Seluruh Data Historis
        </h3>

        <p className="mt-2 text-sm opacity-70">
          Laporan ini mencakup semua transaksi historis, termasuk transaksi tanpa tanggal. Pilihan periode di atas hanya berlaku untuk laporan bulanan dan tahunan.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={!biData || biLoading || exporting}
            onClick={() => void runExport("excel", true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#617B69] px-5 py-3 font-medium text-white disabled:opacity-40"
          >
            <FileSpreadsheet size={18} />
            Unduh Excel Historis
          </button>

          <button
            type="button"
            disabled={!biData || biLoading || exporting}
            onClick={() => void runExport("pdf", true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#986573] px-5 py-3 font-medium text-white disabled:opacity-40"
          >
            <FileText size={18} />
            Unduh PDF Historis
          </button>
        </div>

        <p className="mt-4 text-xs opacity-70">
          Laporan internal untuk pengelola Kalerose.
        </p>
      </div>

      {biError && <p role="alert" className="text-sm">{biError}</p>}
      {!rows.length && <p role="status" className="text-sm">Belum ada transaksi untuk periode yang dipilih. Pilih bulan atau tahun lain.</p>}

      {exporting && (
        <p role="status" className="text-sm opacity-70">
          Menyiapkan laporan…
        </p>
      )}

      {exportNotice && <p role="status">{exportNotice}</p>}

      {exportError && (
        <div role="alert" className="rounded-xl border border-red-400 p-4 text-sm">
          {exportError}
        </div>
      )}

      <div className="rounded-2xl border p-6">
        <h3 className="mb-4 text-lg font-semibold">Rincian Bulanan</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-3 pr-4">Bulan</th>
                <th className="py-3 pr-4">Jumlah Transaksi</th>
                <th className="py-3 pr-4">Total Nilai Pesanan</th>
                <th className="py-3">Rata-rata Nilai Pesanan</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.month} className="border-b">
                  <td className="py-3 pr-4">{monthName(s.month)}</td>
                  <td className="py-3 pr-4">{fmt(s.transactions)}</td>
                  <td className="py-3 pr-4">{currency(s.revenue)}</td>
                  <td className="py-3">
                    {currency(s.transactions ? s.revenue / s.transactions : 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border p-4 text-sm">
        <Info size={19} className="mt-0.5 shrink-0" />
        <p className="opacity-75">
          Kualitas data. {fmt(unallocatedTransactions)} transaksi ({currency(unallocatedRevenue)}) hanya masuk ke laporan historis karena tanggalnya belum tersedia. Sebagian tanggal diperkirakan dari dokumen sumber. Laporan ini masih bersifat sementara.
        </p>
      </div>
    </section>
  );
}
