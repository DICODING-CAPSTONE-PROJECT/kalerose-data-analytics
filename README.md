# Kalerose Data Science

Dasbor admin Kalerose untuk meninjau penjualan historis, mengekspor laporan, dan menelusuri katalog produk. **v1.0.0-preintegration** adalah versi lokal untuk handover internal.

- **Analitik penjualan** memakai hasil pengolahan transaksi dan EDA dalam agregat BI. Sembilan halaman mencakup ringkasan, penjualan, produk, segmentasi, ongkir, temuan, laporan, katalog, dan kualitas data.
- **Katalog produk** memakai handover Naura, dengan pencarian nama atau ID, karusel, detail, kalkulator Buket Uang, dan layanan tambahan. Karusel merujuk [Carousel Cards oleh Dorian Baffier, Kokonut UI](https://kokonutui.com/docs/cards/carousel-cards).

React, Vite, TypeScript, Tailwind, dan Recharts menjalankan antarmuka. ExcelJS dan jsPDF menangani laporan. Python menangani pengolahan data, sinkronisasi katalog, dan pengujian dasar.

## Jalankan secara lokal

Clone repositori [kalerose-data-analytics](https://github.com/DICODING-CAPSTONE-PROJECT/kalerose-data-analytics) dengan akses tim. Gunakan Python 3.12 dan Node.js 22.12+. Minta JSON BI, ZIP katalog, dan jika diperlukan CSV serta baseline QA dari pengelola data melalui kanal privat. Simpan BI di `data/processed/analytics/business_intelligence_v1.json`. Jalankan dari root proyek.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/sync_catalog.py --source "/path/to/kalerose-catalog-extraction-main.zip"
cd dashboard/react
npm ci
npm run dev -- --host 127.0.0.1
```

Buka URL dari Vite. Konfigurasi frontend default memakai sumber lokal. Lihat `dashboard/react/.env.example` untuk nama variabel. Simpan rahasia hanya di sistem yang mengelolanya karena variabel `VITE_*` dapat terlihat di browser.

## Validasi

Jalankan dari root. Build frontend bisa dilakukan tanpa dataset internal. Baseline dan bukti validasi rinci disimpan melalui kanal privat.

```sh
python -m unittest discover -s tests -v
npm --prefix dashboard/react run build
python scripts/validate_release.py --baseline reports/release/baseline.json --catalog-source "/path/to/kalerose-catalog-extraction-main.zip"
```

## Struktur dan tanggung jawab

| Lokasi | Isi |
|---|---|
| `dashboard/react/` | Dasbor admin, provider BI, katalog dan ekspor laporan |
| `scripts/` | Sinkronisasi katalog dan pemeriksaan rilis |
| `src/`, `notebooks/` | Inventaris, pengolahan data dan analisis |
| `data/processed/`, `reports/` | Data dan bukti privat, didistribusikan terpisah dari kode |
| `tests/` | Tes inventaris, katalog, dan prototipe Streamlit |

Tim Data Science memelihara baseline dan rekonsiliasi penjualan. Naura memelihara sumber katalog. Fakhri mengoordinasikan kontrak API dan skema database. Owner mengonfirmasi harga, kebijakan bisnis, dan persetujuan publikasi. Tim website dan AI memakai ID produk yang sama setelah kontrak dan izin publikasi disepakati.

Versi ini menggunakan login demo dan server loopback. Kontrak API masih berupa draft. Integrasi API, autentikasi produksi, migrasi database, serta publikasi katalog masih menunggu. Deployment produksi tidak diotorisasi. Advisori dependensi yang masih terbuka dicatat di batasan rilis. Lihat [Instalasi](dashboard/react/docs/02_Installation_Guide.md), [Sinkronisasi Katalog](dashboard/react/docs/CATALOG_INTEGRATION.md), [Batasan](dashboard/react/docs/07_Known_Limitations.md), dan [Catatan Rilis](dashboard/react/docs/08_Release_Notes.md).
