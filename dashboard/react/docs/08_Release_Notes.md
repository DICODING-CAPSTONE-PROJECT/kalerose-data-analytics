# KALEROSE — Catatan Rilis

## v1.0.0-preintegration — 28 November 2026

Rilis lokal untuk handover internal. Sembilan halaman menyediakan analitik historis, dokumentasi KPI, dan ekspor Excel/PDF historis, tahunan, serta bulanan. Katalog memakai data dan foto asli Naura dengan karusel, tampilan kartu dan tabel, pencarian, detail, kalkulator Buket Uang, serta ringkasan kualitas sumber. Snapshot katalog dapat dibangun dari ZIP atau direktori lokal dengan sinkronisasi tervalidasi.

Data runtime dilayani oleh Vite di loopback. Artefak build dan salinan kode dapat dibagikan sesuai kebijakan repositori. Snapshot dan laporan terperinci dibagikan secara privat. Autentikasi produksi, kontrak API, migrasi database, dan publikasi katalog masih menunggu.

Lihat [batasan rilis](07_Known_Limitations.md), [panduan katalog](CATALOG_INTEGRATION.md), [draft API](BACKEND_API_CONTRACT_DRAFT.md), dan [handover tim](TEAM_HANDOVER.md). Bagian di bawah merekam riwayat rilis sebelumnya.

Baseline historis: 1.0.0-local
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

## v1.0.1-preintegration · handover kode

Dashboard lokal mendukung status harga bisnis, catatan/kontak admin, pencarian ID lama dan atribut varian, rentang harga nominal, serta galeri foto yang mengikuti pilihan varian. Sinkronisasi menerima skema draft tambahan dan masih menerima handover lama. QA sumber dan klarifikasi bisnis dilaporkan terpisah.

Snapshot aktif berisi 342 produk, 339 harga nominal, tiga harga belum tersedia, 342 foto produk dan 12 foto Buket Uang. Satu konsolidasi dua entri diproyeksikan menghasilkan 341 produk, 338 harga nominal, dua produk harga menyesuaikan dan satu produk by request, dengan total foto tetap 354. Dataset revisi dan persetujuan pemetaan masih menunggu.

Validasi harga By Request mewajibkan nominal null. Footer katalog lokal menjelaskan sumber serta peran halaman manajemen produk admin dalam pengelolaan harga dan ketersediaan manual setelah integrasi backend.

Aplikasi siap untuk pengujian lokal dengan batasan rilis. Kontrak backend masih DRAFT, integrasi editor produk dan Supabase staging masih PENDING, migrasi database tetap HOLD, dan publikasi katalog menunggu persetujuan.
