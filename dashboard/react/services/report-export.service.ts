import { brandName, demoLabel, isPortfolio } from "@/lib/portfolio-mode";
import { dateTime, decimal, money, monthName, number, pValue, percent, productLabel, segmentLabel, shortMonth } from "@/lib/format-id";
import { biLabel } from "@/lib/bi-labels";
import type {
  BusinessIntelligenceData
} from "@/types/business-intelligence";

import logo from "@/assets/kalerose-logo-cropped.png";

type Cell = string | number | null;

type Table = {
  title: string;
  headers: string[];
  rows: Cell[][];
};

type Section = {
  name: string;
  tables: Table[];
};

export type ReportScope =
  | { kind: "historical" }
  | {
      kind: "periodic";
      period: "monthly" | "yearly";
      year: string;
      month: string;
    };

type Report = {
  title: string;
  scope: string;
  filename: string;
  sections: Section[];
};

const fieldLabels: Record<string, string> = {
  "index": "No.",
  "business product label": "Jenis Produk",
  "business segment": "Kelompok Nilai Pesanan",
  "transactions": "Jumlah Transaksi",
  "recorded product amount": "Total Nilai Produk",
  "recorded shipping amount": "Total Ongkir",
  "recorded order amount": "Total Nilai Pesanan",
  "average order value": "Rata-rata Nilai Pesanan",
  "median order value": "Nilai Tengah Pesanan",
  "transaction share pct": "Persentase Transaksi (%)",
  "product amount share pct": "Persentase Nilai Produk (%)",
  "order amount share pct": "Persentase Nilai Pesanan (%)",
  "amount share pct": "Persentase Nilai Pesanan (%)",
  "population": "Cakupan",
  "method": "Metode",
  "coefficient": "Koefisien",
  "p value": "Nilai p",
  "p value holm": "Nilai p Terkoreksi Holm",
  "status": "Status",
  "decision": "Keputusan",
  "test": "Uji",
  "comparison": "Perbandingan",
  "group sizes": "Jumlah Transaksi per Kelompok",
  "statistic": "Statistik Uji",
  "effect size": "Ukuran Efek",
  "effect size method": "Metode Ukuran Efek",
  "mean shipping": "Rata-rata Ongkir (IDR)",
  "median shipping": "Nilai Tengah Ongkir (IDR)",
  "mean positive shipping": "Rata-rata Ongkir Berbayar (IDR)",
  "median positive shipping": "Nilai Tengah Ongkir Berbayar (IDR)",
  "zero shipping records": "Jumlah Transaksi dengan Ongkir Nol",
  "positive shipping records": "Jumlah Transaksi dengan Ongkir di Atas Nol",
  "zero shipping rate pct": "Persentase Transaksi dengan Ongkir Nol (%)",
  "shipping share of order pct": "Bagian Ongkir dari Nilai Pesanan (%)",
  "spearman coefficient": "Koefisien Spearman",
  "date quality": "Kualitas Tanggal",
  "insight id": "Kode Saran",
  "dimension": "Bidang",
  "finding": "Temuan",
  "recommended action": "Usulan Tindakan",
  "proposed priority": "Usulan Prioritas",
  "suggested responsible role": "Usulan Penanggung Jawab",
  "risk id": "Kode Risiko",
  "risk": "Risiko",
  "evidence": "Dasar Temuan",
  "impact": "Dampak Bisnis",
  "kpi id": "Kode Indikator",
  "display name": "Nama Indikator",
  "formula": "Rumus",
  "unit": "Satuan",
  "interpretation limit": "Cara Membaca",
  "target": "Target",
  "target status": "Status Target",
  "metric": "Indikator",
  "required data": "Data yang Dibutuhkan",
  "top percentage": "Kelompok Pesanan Teratas (%)"
};

function fieldLabel(value: string) {
  return Object.hasOwn(fieldLabels, value) ? fieldLabels[value] : value;
}

function table(
  title: string,
  headers: string[],
  rows: Cell[][]
): Table {
  return { title, headers, rows };
}

function section(
  name: string,
  ...tables: Table[]
): Section {
  return { name, tables };
}

function keyValues(
  title: string,
  rows: Cell[][]
): Table {
  return table(title, ["Indikator", "Nilai"], rows);
}

function records<T extends object>(
  title: string,
  rows: T[]
): Table {
  const keys = rows.length
    ? Object.keys(rows[0]) as (keyof T)[]
    : [];

  return table(
    title,
    keys.length
      ? keys.map(key => String(key).replaceAll("_", " "))
      : ["Status"],
    rows.length
      ? rows.map(row => keys.map(key => {
          const value = row[key];

          return value === null
            ? null
            : typeof value === "number"
              ? value
              : key === "business_product_label"
                ? productLabel(String(value))
                : key === "business_segment"
                  ? segmentLabel(String(value))
                  : biLabel(String(value));
        }))
      : [["Belum ada catatan"]]
  );
}

function monthlyTable(
  rows: BusinessIntelligenceData["temporal"]["monthly_performance"]
) {
  return table(
    "Kinerja Bulanan",
    [
      "Bulan",
      "Jumlah Transaksi",
      "Nilai Produk (IDR)",
      "Ongkir (IDR)",
      "Nilai Pesanan (IDR)",
      "Rata-rata Nilai Pesanan (IDR)",
      "Tanggal Tercatat",
      "Tanggal Perkiraan",
      "Perubahan Bulanan (%)",
      "Kelengkapan"
    ],
    rows.map(row => [
      monthName(row.month),
      row.transactions,
      row.recorded_product_amount,
      row.recorded_shipping_amount,
      row.recorded_order_amount,
      row.average_order_value,
      row.original_dates,
      row.inferred_dates,
      row.mom_growth_pct,
      biLabel(row.reporting_completeness)
    ])
  );
}

function buildReport(
  data: BusinessIntelligenceData,
  scope: ReportScope
): Report {

  if (isPortfolio && data.metadata.data_classification !== "public_demo") {
    throw new Error("Ekspor portfolio memerlukan snapshot demonstrasi.");
  }

  const f = data.financial_summary;
  const q = data.data_quality;
  const s = data.shipping;

  const monthly = [...data.temporal.monthly_performance]
    .sort((a, b) => a.month.localeCompare(b.month));

  const commonNotes: Cell[][] = [
    ["Klasifikasi", isPortfolio ? demoLabel : "Internal Kalerose"],
    ["Status Keuangan", "Nilai pesanan tercatat, pembayaran belum diverifikasi"],
    ["Kelengkapan Catatan", q.reporting_completeness],
    ["Kualitas Tanggal", "Tanggal perkiraan belum diperiksa secara independen"],
    ["Verifikasi Pembayaran", q.payment_verification],
    ["Kesesuaian Label Produk", q.product_semantic_review],
    ["Status Proyeksi", data.metadata.forecasting_status],
    ["Versi Skema", data.schema_version],
    ["SHA-256 Sumber", data.metadata.source_sha256],
    ["Waktu Pembuatan", dateTime(new Date())],
    ["Status Persetujuan", "Menunggu Pemeriksaan"],
    ["Disetujui oleh", ""],
    ["Tanda Tangan", ""]
  ];

  if (scope.kind === "periodic") {

    const rows = monthly.filter(row =>
      scope.period === "monthly"
        ? row.month === scope.month
        : row.month.slice(0, 4) === scope.year
    );

    if (!rows.length) {
      throw new Error("Belum ada data untuk periode ini.");
    }

    const transactions = rows.reduce(
      (sum, row) => sum + row.transactions, 0
    );

    const product = rows.reduce(
      (sum, row) => sum + row.recorded_product_amount, 0
    );

    const shipping = rows.reduce(
      (sum, row) => sum + row.recorded_shipping_amount, 0
    );

    const amount = rows.reduce(
      (sum, row) => sum + row.recorded_order_amount, 0
    );

    const original = rows.reduce(
      (sum, row) => sum + row.original_dates, 0
    );

    const inferred = rows.reduce(
      (sum, row) => sum + row.inferred_dates, 0
    );

    const periodCode = scope.period === "monthly" ? scope.month : scope.year;
    const period = scope.period === "monthly" ? monthName(scope.month) : `Tahun ${scope.year}`;

    return {
      title: "Laporan Penjualan Periode",
      scope: `${period} - transaksi dengan tanggal tersedia`,
      filename: `${isPortfolio ? "PORTFOLIO_DEMO" : "KALEROSE"}_Laporan_${periodCode}`,
      sections: [
        section(
          "Ringkasan Bisnis",
          keyValues("Periode Dipilih", [
            ["Periode", period],
            ["Jumlah Bulan Tercatat", rows.length],
            ["Jumlah Transaksi", transactions],
            ["Nilai Produk (IDR)", product],
            ["Ongkir (IDR)", shipping],
            ["Total Nilai Pesanan (IDR)", amount],
            ["Rata-rata Nilai Pesanan (IDR)",
              transactions ? amount / transactions : null],
            ["Tanggal Tercatat", original],
            ["Tanggal Perkiraan", inferred]
          ])
        ),
        section(
          "Kinerja Bulanan",
          monthlyTable(rows)
        ),
        section(
          "Kualitas Data",
          keyValues("Seluruh data historis", [
            ["Transaksi Tanpa Tanggal", q.missing_dates],
            ["Nilai Pesanan Tanpa Tanggal (IDR)", q.unallocated_amount],
            ["Cakupan Perhitungan", "Dihitung hanya pada total historis"],
            ["Cakupan Tahunan", "Terbatas pada bulan yang tercatat. Kelengkapan setahun belum diketahui."]
          ])
        ),
        section(
          "Cara Hitung dan Batasan",
          keyValues("Cakupan Laporan", [
            ...commonNotes,
            ["Perubahan Bulanan", "Dibandingkan dengan bulan pembanding yang tersedia pada data sumber"],
            ["Analisis Produk", "Rincian untuk periode ini belum tersedia"],
            ["Kelompok Nilai Pesanan", "Rincian untuk periode ini belum tersedia"],
            ["Statistik Ongkir", "Rincian untuk periode ini belum tersedia"]
          ])
        )
      ]
    };
  }

  return {
    title: "Laporan Penjualan Historis",
    scope: "Seluruh data historis, termasuk transaksi tanpa tanggal",
    filename: isPortfolio ? "PORTFOLIO_DEMO_Laporan_Historis" : "KALEROSE_Laporan_Historis",
    sections: [
      section(
        "Ringkasan Bisnis",
        keyValues("Nilai transaksi historis", [
          ["Jumlah Transaksi", f.total_transactions],
          ["Total Nilai Produk (IDR)", f.recorded_product_amount],
          ["Total Ongkir (IDR)", f.recorded_shipping_amount],
          ["Total Nilai Pesanan (IDR)", f.recorded_order_amount],
          ["Rata-rata Nilai Pesanan (IDR)", f.average_order_value],
          ["Nilai Tengah Pesanan (IDR)", f.median_order_value],
          ["Nilai Pesanan Terendah (IDR)", f.minimum_order_value],
          ["Nilai Pesanan Tertinggi (IDR)", f.maximum_order_value],
          ["Transaksi Bertanggal", q.dated_transactions],
          ["Transaksi Tanpa Tanggal", q.missing_dates],
          ["Nilai Pesanan Bertanggal (IDR)", q.period_allocatable_amount],
          ["Nilai Pesanan Tanpa Tanggal (IDR)", q.unallocated_amount]
        ])
      ),
      section(
        "Kinerja Bulanan",
        monthlyTable(monthly)
      ),
      section(
        "Analisis Produk",
        records(
          "Jenis produk pada catatan historis",
          data.product_performance
        )
      ),
      section(
        "Kelompok Nilai Pesanan",
        records(
          "Kelompok berdasarkan nilai produk",
          data.order_segments
        )
      ),
      section(
        "Konsentrasi Nilai Pesanan",
        records(
          "Kontribusi kumulatif pesanan bernilai tertinggi",
          data.value_concentration
        )
      ),
      section(
        "Analisis Ongkir",
        keyValues("Ringkasan Nilai Ongkir", [
          ["Total Ongkir (IDR)", s.recorded_shipping_amount],
          ["Rata-rata Ongkir Seluruh Transaksi (IDR)", s.mean_shipping_all],
          ["Nilai Tengah Ongkir Seluruh Transaksi (IDR)", s.median_shipping_all],
          ["Rata-rata Ongkir Berbayar (IDR)", s.mean_positive_shipping],
          ["Nilai Tengah Ongkir Berbayar (IDR)", s.median_positive_shipping],
          ["Transaksi dengan Ongkir Nol", s.zero_shipping_records],
          ["Transaksi dengan Ongkir di Atas Nol", s.positive_shipping_records],
          ["Persentase Ongkir Nol (%)", s.zero_shipping_rate_pct],
          ["Persentase Nilai Ongkir (%)", s.shipping_share_pct],
          ["Catatan Perlu Diperiksa", s.review_candidates]
        ]),
        records("Ongkir per Kelompok Pesanan", s.by_segment)
      ),
      section(
        "Analisis Statistik",
        records("Analisis Korelasi", s.correlations),
        records("Uji Hipotesis", s.hypothesis_tests),
        records("Analisis Sensitivitas", s.sensitivity)
      ),
      section(
        "Kualitas Data",
        keyValues("Indikator Kualitas Data", [
          ["Tanggal Tercatat", q.original_dates],
          ["Tanggal Perkiraan", q.inferred_dates],
          ["Tanggal Tidak Tersedia", q.missing_dates],
          ["Cakupan Tanggal Transaksi (%)", q.dated_transaction_coverage_pct],
          ["Cakupan Tanggal Tercatat (%)", q.original_date_coverage_pct],
          ["Jenis Produk Tidak Tercatat", q.missing_product_names],
          ["Persentase Jenis Produk Tidak Tercatat (%)", q.missing_product_name_pct],
          ["Nilai Pesanan Tanpa Tanggal (IDR)", q.unallocated_amount],
          ["Persentase Nilai Pesanan Tanpa Tanggal (%)", q.unallocated_amount_share_pct],
          ["Catatan Ongkir Perlu Diperiksa", q.shipping_review_candidates]
        ]),
        records("Rincian Kualitas Tanggal", q.date_quality_breakdown)
      ),
      section(
        "Saran Bisnis",
        records("Tindakan yang Disarankan", data.recommendations)
      ),
      section(
        "Risiko Bisnis",
        records("Risiko Bisnis dan Analitis", data.business_risks)
      ),
      section(
        "Panduan Indikator Bisnis",
        records("Definisi Indikator dan Status Target", data.kpi_dictionary)
      ),
      section(
        "Cara Hitung dan Batasan",
        keyValues("Batasan Analisis", [
          ...commonNotes,
          ["Kinerja Bulanan", "Mencakup transaksi bertanggal tercatat atau perkiraan"],
          ["Label Produk", "Label historis yang masih perlu dicocokkan dengan kode produk katalog"],
          ["Kelompok Nilai Pesanan", "Kelompok analisis berdasarkan nilai produk sebelum ongkir"],
          ["Konsentrasi", "Kelompok bertumpang tindih dan dibaca satu per satu"],
          ["Ongkir", "Ongkir nol belum tentu berarti gratis ongkir"],
          ["Status Analisis Statistik", s.inference_status],
          ["Perkiraan Tarif Pengiriman", s.shipping_price_estimator],
          ["Pemeriksaan Ongkir Tidak Biasa", s.outlier_review_status],
          ["Saran Bisnis", "Usulan untuk ditinjau pemilik"]
        ]),
        records("Indikator yang Membutuhkan Data Tambahan", data.unsupported_metrics)
      )
    ]
  };
}

async function getLogo() {

  const response = await fetch(logo);

  if (!response.ok) {
    throw new Error("Logo laporan gagal dimuat.");
  }

  const blob = await response.blob();

  const base64 = await new Promise<string>(
    (resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    }
  );

  const image = new Image();
  image.src = base64;
  await image.decode();

  return {
    base64,
    ratio: image.naturalWidth / image.naturalHeight
  };
}

function formatKind(header: string, label: string) {

  const text = `${header} ${label}`.toLowerCase();

  if (
    text.includes("p value") ||
    text.includes("p-value")
  ) return "scientific";

  if (
    text.includes("pct") ||
    text.includes("top percentage") ||
    text.includes("(%)") ||
    text.includes("percentage")
  ) return "percent";

  if (
    text.includes("coefficient") ||
    text.includes("effect size") ||
    text.includes("statistic")
  ) return "decimal";

  if (
    text.includes("amount") ||
    text.includes("(idr)") ||
    text.includes("order value") ||
    text.includes("mean shipping") ||
    text.includes("median shipping") ||
    text.includes("positive shipping") &&
    (text.includes("mean") || text.includes("median"))
  ) return "money";

  return "number";
}

function displayCell(
  value: Cell,
  header: string,
  label: string
): string {

  if (value === null) return "—";
  if (typeof value !== "number") return biLabel(value);

  switch (formatKind(header, label)) {
    case "money": return money(value);
    case "percent": return percent(value);
    case "scientific": return pValue(value);
    case "decimal": return decimal(value, 4);
    default:
      return value.toLocaleString("id-ID", {
        maximumFractionDigits: 4
      });
  }
}

export async function exportExcel(
  data: BusinessIntelligenceData,
  scope: ReportScope
) {

  const module = await import("exceljs");
  const ExcelJS = module.default ?? module;

  const report = buildReport(data, scope);
  const brand = await getLogo();

  const workbook = new ExcelJS.Workbook();

  workbook.creator = brandName;
  workbook.created = new Date();

  const logoId = workbook.addImage({
    base64: brand.base64,
    extension: "png"
  });

  for (const part of report.sections) {

    const sheet = workbook.addWorksheet(part.name);

    const columnCount = Math.max(
      2,
      ...part.tables.map(t => t.headers.length)
    );

    const widths = Array.from(
      { length: columnCount },
      () => 20
    );

    sheet.addImage(logoId, {
      tl: { col: 0, row: 0 },
      ext: {
        width: Math.min(140, 65 * brand.ratio),
        height: Math.min(65, 140 / brand.ratio)
      }
    });

    sheet.mergeCells(5, 1, 5, columnCount);
    sheet.getCell("A5").value = brandName.toUpperCase();
    sheet.getCell("A5").font = {
      bold: true,
      size: 18,
      color: { argb: "FF800000" }
    };

    sheet.mergeCells(6, 1, 6, columnCount);
    sheet.getCell("A6").value = report.title;

    sheet.mergeCells(7, 1, 7, columnCount);
    sheet.getCell("A7").value = report.scope;

    sheet.mergeCells(8, 1, 8, columnCount);
    sheet.getCell("A8").value =
      isPortfolio ? demoLabel : "INTERNAL | DATA SEMENTARA | PEMBAYARAN BELUM DIVERIFIKASI";

    let rowIndex = 10;
    let firstHeader = 0;

    for (const t of part.tables) {

      sheet.mergeCells(
        rowIndex, 1, rowIndex, columnCount
      );

      const titleCell = sheet.getCell(rowIndex, 1);
      titleCell.value = t.title;
      titleCell.font = {
        bold: true,
        color: { argb: "FF800000" }
      };

      rowIndex++;

      const headerRow = sheet.getRow(rowIndex);
      headerRow.values = t.headers.map(fieldLabel);
      headerRow.height = 30;

      if (!firstHeader) firstHeader = rowIndex;

      headerRow.eachCell(cell => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF800000" }
        };

        cell.font = {
          bold: true,
          color: { argb: "FFFFFFFF" }
        };

        cell.alignment = {
          vertical: "middle",
          wrapText: true
        };
      });

      t.headers.forEach((header, i) => {
        widths[i] = Math.max(
          widths[i],
          Math.min(fieldLabel(header).length + 3, 45)
        );
      });

      const headerIndex = rowIndex;
      rowIndex++;

      for (const values of t.rows) {

        const row = sheet.getRow(rowIndex);
        row.values = values.map(value =>
          value === null ? "—" : typeof value === "string" ? biLabel(value) : value
        );

        row.eachCell((cell, col) => {

          cell.alignment = {
            vertical: "top",
            wrapText: true
          };

          if (rowIndex % 2 === 0) {
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "FFF5E9EC" }
            };
          }

          const value = values[col - 1];

          if (typeof value === "number") {

            const kind = formatKind(
              t.headers[col - 1] ?? "",
              t.headers.length === 2 && col === 2
                ? String(values[0])
                : ""
            );

            cell.numFmt =
              kind === "money" ? '"Rp" #,##0' :
              kind === "percent" ? '0.00"%"' :
              kind === "scientific" ? "0.000E+00" :
              kind === "decimal" ? "0.0000" :
              "#,##0.####";

          } else {
            widths[col - 1] = Math.max(
              widths[col - 1],
              Math.min(String(value ?? "").length + 3, 55)
            );
          }
        });

        rowIndex++;
      }

      if (
        part.tables.length === 1 &&
        t.rows.length > 0
      ) {
        sheet.autoFilter = {
          from: { row: headerIndex, column: 1 },
          to: {
            row: rowIndex - 1,
            column: t.headers.length
          }
        };
      }

      rowIndex += 2;
    }

    widths.forEach((width, index) => {
      sheet.getColumn(index + 1).width = width;
    });

    sheet.eachRow((row, index) => {
      if (index <= 10) return;

      let lines = 1;

      row.eachCell((cell, col) => {
        const text = String(cell.value ?? "");

        lines = Math.max(
          lines,
          Math.ceil(text.length / (widths[col - 1] - 2))
        );
      });

      row.height = Math.max(
        row.height ?? 20,
        Math.min(409, lines * 17 + 8)
      );
    });

    sheet.views = [{
      state: "frozen",
      ySplit: firstHeader
    }];
  }

  const buffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob(
    [new Uint8Array(buffer)],
    {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${report.filename}.xlsx`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(
    () => URL.revokeObjectURL(url),
    30000
  );
}

export async function exportPDF(
  data: BusinessIntelligenceData,
  scope: ReportScope
) {
  const { jsPDF } = await import("jspdf");
  const { autoTable } = await import("jspdf-autotable");
  const report = buildReport(data, scope);
  const brand = await getLogo();
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  const M = 14, TOP = 36, BOTTOM = H - 17;
  const burgundy: [number, number, number] = [112, 44, 61];
  const rose: [number, number, number] = [152, 101, 115];
  const ink: [number, number, number] = [70, 52, 59];
  const pale: [number, number, number] = [248, 235, 239];
  const historical = scope.kind === "historical";
  const rows = [...data.temporal.monthly_performance].sort((a,b) => a.month.localeCompare(b.month)).filter(r => scope.kind === "historical" || (scope.period === "monthly" ? r.month === scope.month : r.month.slice(0,4) === scope.year));
  const sum = (pick: (r: typeof rows[number]) => number) => rows.reduce((a,r) => a + pick(r), 0);
  const f = data.financial_summary;
  const count = historical ? f.total_transactions : sum(r => r.transactions);
  const amount = historical ? f.recorded_order_amount : sum(r => r.recorded_order_amount);
  const product = historical ? f.recorded_product_amount : sum(r => r.recorded_product_amount);
  const shipping = historical ? f.recorded_shipping_amount : sum(r => r.recorded_shipping_amount);
  const aov = count ? money(amount / count) : "—";
  const num = number;
  const pct = percent;
  let y = TOP;
  const text = (s: string, x: number, yy: number, size = 10, bold = false, color = ink) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size); pdf.setTextColor(...color); pdf.text(s, x, yy);
  };
  const wrap = (s: string, x: number, yy: number, maxWidth: number, size = 10, bold = false, color = ink) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size); pdf.setTextColor(...color);
    const lines: string[] = pdf.splitTextToSize(s, maxWidth);
    pdf.text(lines, x, yy, { lineHeightFactor: 1.25 });
    return yy + lines.length * size * 0.3528 * 1.25;
  };
  const next = () => { pdf.addPage(); y = TOP; };
  const ensure = (space: number) => { if (y + space > BOTTOM) next(); };
  const heading = (s: string) => { ensure(25); text(s, M, y, 15, true, burgundy); y += 8; };
  const logoAt = (x: number, yy: number, maxW: number, maxH: number) => {
    const w = Math.min(maxW, maxH * brand.ratio);
    pdf.addImage(brand.base64, "PNG", x, yy, w, w / brand.ratio, "report-brand");
  };
  const card = (x: number, yy: number, w: number, label: string, value: string) => {
    pdf.setFillColor(...pale); pdf.roundedRect(x, yy, w, 24, 2, 2, "F");
    text(label, x + 4, yy + 7, 9, false, rose);
    text(value, x + 4, yy + 17, 15, true, burgundy);
  };
  // Cover: separate from detailed pages, with scope and governance visible.
  pdf.setFillColor(255,249,245); pdf.rect(0,0,W,H,"F");
  pdf.setFillColor(...burgundy); pdf.rect(0,0,8,H,"F");
  logoAt(M, 12, 76, 32);
  text(isPortfolio ? demoLabel : "KALEROSE FLORIST / LAPORAN PENGELOLA", M, 57, 11, true, rose);
  text(historical ? "Kinerja dan Saran Bisnis" : "Kinerja Penjualan Periode", M, 73, 25, true, burgundy);
  wrap(report.scope, M, 85, W - 2*M, 12);
  pdf.setFillColor(...burgundy); pdf.roundedRect(M, 98, W-2*M, 35, 3, 3, "F");
  text("TOTAL NILAI PESANAN", M+7, 109, 11, true, [245,220,226]);
  text(money(amount), M+7, 124, 25, true, [255,255,255]);
  const cw = (W - 2*M - 12)/3;
  card(M, 140, cw, "Jumlah Transaksi", num(count));
  card(M+cw+6, 140, cw, "Rata-rata Nilai Pesanan", aov);
  card(M+2*(cw+6), 140, cw, "Total Nilai Produk", money(product));
  wrap(isPortfolio ? "Simulasi historis dengan data sintetis untuk demonstrasi portofolio." : "Untuk pengelola Kalerose. Status pembayaran dan kelengkapan catatan belum diverifikasi.", M, 176, W-2*M, 11);
  // Executive summary: chart uses selected dated records only.
  next(); heading("Ringkasan Bisnis");
  card(M,y,cw,"Total Nilai Pesanan",money(amount));
  card(M+cw+6,y,cw,"Total Nilai Produk",money(product));
  card(M+2*(cw+6),y,cw,"Total Ongkir",money(shipping));
  y += 30;
  text("Total Nilai Pesanan Bulanan (juta rupiah)", M, y, 11, true, burgundy); y += 5;
  const chartRows = rows.slice(-12);
  const chartX = M+15, chartW = W-2*M-20, chartH = 45, base = y+chartH;
  const max = Math.max(1, ...chartRows.map(r => r.recorded_order_amount));
  const ceiling = Math.max(1, Math.ceil(max/10000000)*10000000);
  for (let k=0;k<=3;k++) {
    const yy = base-chartH*k/3;
    pdf.setDrawColor(232,216,219); pdf.line(chartX,yy,chartX+chartW,yy);
    text(decimal(ceiling * k / 3 / 1000000, 1), M, yy + 1, 7);
  }
  const step = chartW/Math.max(1,chartRows.length);
  chartRows.forEach((r,j) => {
    const h = chartH*r.recorded_order_amount/ceiling;
    const bw = Math.min(18,step*.55), x = chartX+j*step+(step-bw)/2;
    pdf.setFillColor(...(r.recorded_order_amount === max ? burgundy : rose));
    if (h>0) pdf.rect(x,base-h,bw,h,"F");
    text(shortMonth(r.month), x, base + 5, 7);
  });
  y = base+11;
  y = wrap(`Grafik memakai transaksi bertanggal. ${rows.length > 12 ? "Grafik menampilkan 12 bulan tercatat terakhir. Rincian lengkap tersedia di tabel. " : ""}Kelengkapan catatan belum diverifikasi.`, M,y,W-2*M,9)+3;
  const q = data.data_quality;
  const findings: string[] = [];
  if (historical) {
    const leading = [...data.product_performance].sort((a,b)=>b.recorded_product_amount-a.recorded_product_amount)[0];
    if (leading) findings.push(`${productLabel(leading.business_product_label)} menyumbang ${pct(leading.product_amount_share_pct)} dari total nilai produk. Kecocokan label dengan katalog masih perlu diperiksa.`);
    const core = data.order_segments.filter(r => r.business_segment === "Standard" || r.business_segment === "Premium").reduce((total, row) => total + row.transactions, 0);
    findings.push(`Standar dan Premium mencakup ${num(core)} pesanan (${pct(count ? core / count * 100 : 0)} dari transaksi historis).`);
    findings.push(`${num(q.missing_dates)} transaksi tanpa tanggal (${money(q.unallocated_amount)}) hanya masuk ke total historis.`);
  } else {
    findings.push(`${num(count)} transaksi bertanggal dalam ${num(rows.length)} bulan tercatat. Rata-rata nilai pesanan ${aov}.`);
    findings.push(`${num(sum(row => row.original_dates))} tanggal tercatat dan ${num(sum(row => row.inferred_dates))} tanggal perkiraan pada periode ini.`);
    findings.push(`Ada ${num(q.missing_dates)} transaksi tanpa tanggal yang hanya masuk ke total historis.`);
  }
  for (const finding of findings) y = wrap("- "+finding,M,y,W-2*M,10)+2;
  // Tables: use continuous pagination, not one page per section.
  const renderTable = (t: Table) => {
    ensure(24);
    text(t.title,M,y,11,true,burgundy); y += 4;
    const body = t.rows.map(r=>r.map((v,j)=>displayCell(v,t.headers[j]??"",t.headers.length===2&&j===1?String(r[0]):"")));
    // Long-text records are kept together as labelled fields instead of splitting horizontally.
    const longRecord = t.headers.length > 2 && (body.some(r=>r.some(v=>v.length>85)) || t.headers.length>12);
    const head = longRecord ? ["Catatan", "Rincian"] : t.headers.map(fieldLabel);
    const content = longRecord ? body.map((r,j)=>[`${j+1}. ${r[0]??""}`,r.map((v,k)=>`${fieldLabel(t.headers[k])}: ${v}`).join("\n")]) : body;
    autoTable(pdf, {
      startY:y, head:[head], body:content, theme:"grid", tableWidth:W-2*M,
      margin:{top:TOP,bottom:17,left:M,right:M},
      styles:{fontSize:head.length>9?8:9,cellPadding:1.8,overflow:"linebreak",valign:"top",textColor:ink},
      headStyles:{fillColor:burgundy,textColor:[255,255,255]},
      alternateRowStyles:{fillColor:pale},
      ...(head.length===2?{columnStyles:{0:{cellWidth:65}}}:{}),
      showHead:"everyPage", rowPageBreak:"avoid", horizontalPageBreak:false
    });
    y = ((pdf as typeof pdf & {lastAutoTable?:{finalY:number}}).lastAutoTable?.finalY ?? TOP)+8;
  };
  const renderActions = (t: Table) => {
    // Action cards preserve every field, including proposed status and responsible role.
    for (const r of t.rows) {
      const lines = r.map((v,j)=>`${fieldLabel(t.headers[j])}: ${displayCell(v,t.headers[j]??"","")}`);
      pdf.setFont("helvetica","normal"); pdf.setFontSize(10);
      const wrapped = lines.flatMap(line=>pdf.splitTextToSize(line,W-2*M-12) as string[]);
      const h = 12+wrapped.length*4.41;
      if (h > BOTTOM-TOP) { renderTable({title:t.title,headers:["Kolom","Nilai"],rows:r.map((v,j)=>[fieldLabel(t.headers[j]),v])}); continue; }
      ensure(h+5);
      pdf.setFillColor(...pale); pdf.roundedRect(M,y,W-2*M,h,2,2,"F");
      pdf.setFillColor(...burgundy); pdf.rect(M,y,2,h,"F");
      pdf.setFont("helvetica","normal"); pdf.setFontSize(10); pdf.setTextColor(...ink);
      pdf.text(wrapped,M+6,y+7,{lineHeightFactor:1.25}); y+=h+5;
    }
  };
  next();
  const appendix = new Set(["Analisis Statistik","Panduan Indikator Bisnis","Cara Hitung dan Batasan"]);
  const ordered = [...report.sections.filter(p=>!appendix.has(p.name)),...report.sections.filter(p=>appendix.has(p.name))];
  let appendixStarted = false;
  for (const part of ordered) {
    if (appendix.has(part.name) && !appendixStarted) { next(); heading("Lampiran Teknis"); appendixStarted=true; }
    ensure(42); heading(part.name);
    for (const t of part.tables) {
      if (part.name === "Saran Bisnis" || part.name === "Risiko Bisnis") renderActions(t);
      else renderTable(t);
    }
  }
  next(); heading("Pemeriksaan dan Persetujuan Pengelola");
  y = wrap("Laporan sementara ini untuk ditinjau pengelola. Pembayaran dan kelengkapan catatan perlu diperiksa secara terpisah.",M,y,W-2*M,12)+12;
  text("Status persetujuan: Menunggu Pemeriksaan",M,y,12,true,burgundy); y+=18;
  for (const label of ["Diperiksa oleh / jabatan", "Tanggal", "Tanda Tangan", "Catatan"]) {
    text(label,M,y,11,true); pdf.setDrawColor(...rose); pdf.line(M+50,y+1,W-M,y+1); y+=18;
  }
  const pages = pdf.getNumberOfPages();
  for (let p=1;p<=pages;p++) {
    pdf.setPage(p);
    if (p>1) {
      logoAt(M,7,48,18);
      text(report.title, M+55,13,14,true,burgundy);
      text(report.scope,M+55,20,9);
      text(isPortfolio ? demoLabel : "INTERNAL | DATA SEMENTARA | PEMBAYARAN BELUM DIVERIFIKASI",M+55,26,8,true,rose);
      pdf.setDrawColor(...rose); pdf.line(M,30,W-M,30);
    }
    pdf.setDrawColor(...rose); pdf.line(M,H-12,W-M,H-12);
    text(isPortfolio ? demoLabel : "KALEROSE Florist - Laporan internal",M,H-6,8);
    pdf.setFontSize(8); pdf.text(`${p} / ${pages}`,W-M,H-6,{align:"right"});
  }
  pdf.save(`${report.filename}.pdf`);
}
