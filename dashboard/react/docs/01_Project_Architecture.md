# KALEROSE Florist — Project Architecture

Version: 1.0.0-local
Classification: Internal
Status: Local dashboard validated

## Project Objective

Transform historical florist transactions into actionable
business intelligence for management decision-making.

## Technology Stack

- Data Science: Python, pandas, NumPy, SciPy
- Visualization: Matplotlib, Seaborn
- Frontend: React, TypeScript, Vite, Tailwind CSS
- Dashboard charts: Recharts
- Excel reporting: ExcelJS
- PDF reporting: jsPDF and AutoTable
- Planned backend integration: Express and PostgreSQL

## Data Pipeline

Historical transaction records
-> Cleaned transaction dataset
-> Advanced exploratory data analysis
-> Business Intelligence JSON
-> Local development endpoint
-> Runtime validator
-> Shared BI provider
-> Dashboard modules
-> Management reports

## Analytical Workflow

1. Data Understanding
2. Descriptive Statistics
3. Temporal Analysis
4. Product Analysis
5. Order Segmentation
6. Shipping Analysis
7. Business Insights

## Dashboard Architecture

The application uses a shared Business Intelligence provider.
Analytics modules are lazy-loaded when selected.
Excel and PDF libraries use dynamic imports.

The local BI endpoint is available through a Vite
development plugin. It is not a production API.

## Core Data Assets

- data/processed/handoff/transactions_handoff.csv
- data/processed/analytics/business_intelligence_v1.json
- notebooks/advanced_eda/
- reports/advanced_eda/

## Architecture Boundaries

The dashboard does not directly connect to PostgreSQL.
Production authentication and backend API integration
remain pending.

## Revisi antarmuka — 27 November 2026

- Provider BI tetap memuat data agregat melalui endpoint pengembangan loopback. Adapter ringkasan mengambil nilai dan periode dari BI yang sudah divalidasi. Build frontend dapat dibuat tanpa dataset internal.
- `lib/format-id.ts` memusatkan format rupiah, angka, periode, dan label kategori. `lib/bi-labels.ts` menerjemahkan status, temuan, risiko, dan panduan indikator di lapisan tampilan.
- Komponen grafik berbagi pengaturan legenda dan tooltip. Grafik bulanan dapat digeser di ruang sempit. Statistik lanjutan dibuka melalui kontrol bawaan HTML.
- Ekspor lokal tetap memakai impor dinamis untuk pustaka laporan. Workbook menyimpan angka sebagai sel numerik. Logo untuk halaman laporan dan ekspor memakai salinan aset asli dengan ruang putih yang dipangkas.

## Pipeline katalog produk

Halaman katalog dimuat saat menu **Katalog Produk** dipilih. Sinkronisasi Python memvalidasi handover Naura dan menerbitkan snapshot lokal. Provider katalog membaca endpoint Vite dan memvalidasi skema secara terpisah dari provider BI. Lihat [Integrasi Katalog](CATALOG_INTEGRATION.md) untuk struktur, sinkronisasi, dan batas akses.
