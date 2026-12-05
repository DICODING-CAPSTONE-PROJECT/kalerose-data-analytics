# Kalerose Data Science

Dasbor admin Kalerose untuk meninjau penjualan historis, mengekspor laporan, dan menelusuri katalog produk. Versi standalone menggunakan snapshot historis tervalidasi. Cakupan data berakhir pada periode observasi yang tercantum di dashboard.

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

## Produksi standalone

Tim Data Science merekonsiliasi CSV handoff historis dan analitik dengan agregat BI. Katalog dan fotonya berasal dari snapshot handover yang ditunjuk oleh file `active`. Dashboard membaca agregat dan katalog dari server Node pada origin yang sama. Server memeriksa sesi sebelum mengirim snapshot atau foto. Browser mengekspor PDF dan Excel dari agregat yang tersedia dalam sesi admin.

Jalankan build dari `dashboard/react` dengan `npm ci && npm run build`. Sajikan `dist` bersama `npm start` di satu VM. Caddy menangani HTTPS dan meneruskan request ke proses Node yang terikat di loopback. Lihat [panduan produksi](dashboard/react/docs/STANDALONE_DEPLOYMENT.md) untuk variabel, kredensial, provisioning privat, smoke test, dan rollback.

Pisahkan CSV, paket snapshot privat, foto yang menunggu persetujuan, kredensial, dan laporan QA dari Git serta artefak frontend. Untuk memperbarui data, operator memvalidasi versi baru terhadap baseline yang disetujui, menyiapkan direktori privat baru, mengganti konfigurasi server, lalu mengulang smoke test. Dedicated release branch dan panduan ini tersedia untuk review sebelum publikasi.

## Batasan

Nilai pesanan tercatat memiliki status pembayaran yang belum diverifikasi. Analisis per periode mengecualikan transaksi tanpa tanggal yang dapat dipakai. Harga dan ketersediaan katalog mengikuti snapshot yang diaktifkan dan tetap bergantung pada persetujuan owner. Kontrak API dan rancangan migrasi tersedia untuk integrasi lanjutan. Deployment standalone memakai Node dan paket snapshot privat. Lihat [kontrak API](dashboard/react/docs/BACKEND_API_CONTRACT_DRAFT.md) dan [ringkasan rilis](dashboard/react/docs/STANDALONE_RELEASE_SUMMARY.md).
