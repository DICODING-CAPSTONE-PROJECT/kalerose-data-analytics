# KALEROSE — Release Notes

Release: 1.0.0-local
Dashboard package version: 0.2.0
Status: Local release candidate

## Implemented

- Historical transaction analytics
- Seven advanced EDA notebooks
- Executive Business Intelligence overview
- Sales and product analytics
- Order-value segmentation
- Shipping intelligence
- Strategic recommendations and risks
- Data quality and KPI dictionary
- Nine-menu dashboard navigation
- Responsive burgundy interface
- Light and dark mode
- Monthly, yearly and historical Excel reports
- Professional PDF v2 reports
- Lazy-loaded analytics modules
- Runtime BI validation

## Quality Gates

- Functional acceptance: 30/30 PASS
- Regression testing: 49/49 PASS
- Runtime validator: 13/13 PASS
- TypeScript and Vite build: PASS

## Pending Release Gates

- Final handoff packaging
- Backend API agreement
- Database migration approval
- Production authentication
- End-to-end integration testing
- Production deployment approval

This release candidate is intended for internal
technical handoff and local demonstration.

## Revisi antarmuka — 27 November 2026

- Sembilan halaman, halaman masuk, serta laporan Excel dan PDF memakai istilah bisnis bahasa Indonesia.
- Grafik bulanan menampilkan semua bulan dengan label pendek. Kartu perbandingan produk memakai teks terang. Legenda dan tooltip mengikuti tema.
- Analisis Statistik Lanjutan tertutup saat halaman dibuka dan dapat diakses melalui keyboard atau sentuhan.
- Logo laporan menggunakan salinan aset resmi yang dipangkas secara proporsional.
- Validator memeriksa label kelompok duplikat dan rentang nilai p.

Angka pengujian di atas adalah baseline historis. ZIP v0.3 merupakan snapshot sebelum revisi ini. Repositori GitHub menjadi sumber kolaborasi kode. Commit dan push menunggu persetujuan visual serta konfirmasi pengguna.

Validasi revisi mencakup build dengan dan tanpa data internal, navigasi sembilan halaman pada empat lebar layar dan dua tema, serta enam unduhan Excel/PDF. Laporan QA dengan baseline keuangan disimpan lokal di luar Git.
