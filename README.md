# Kalerose Data Science

**Fondasi proyek v0.3** · Proyek lokal untuk menelusuri sumber, mencatat proses data, dan menampilkan kesiapan analisis. Inventaris merujuk hasil Audit Fase 2.1 dan validasi Fase 2.3. Seluruh 342 entri katalog tetap kandidat. Pipeline katalog, transaksi, dan analisis penjualan akan ditambahkan sesuai tahap berikutnya.

## Dasbor React untuk pengelola Kalerose

Repositori kolaborasi tim adalah [kalerose-data-analytics](https://github.com/DICODING-CAPSTONE-PROJECT/kalerose-data-analytics).

Gunakan Node.js 22.12+ dan jalankan dari root proyek.

```bash
cd dashboard/react
npm ci
npm run dev -- --host 127.0.0.1
```

Buka URL yang ditampilkan Vite. Untuk melihat analisis dan mengekspor laporan, anggota tim yang berwenang perlu menerima salinan BI agregat melalui jalur distribusi privat. Simpan berkas sebagai `data/processed/analytics/business_intelligence_v1.json` dari root proyek. Gunakan `npm run build` untuk memeriksa TypeScript dan Vite tanpa data internal.

Panduan dasbor tersedia di [README frontend](dashboard/react/README.md) dan [Panduan Pengguna](dashboard/react/docs/03_User_Manual.md). ZIP v0.3 adalah snapshot sebelum penyempurnaan antarmuka. GitHub menjadi sumber kolaborasi kode.

## Jalankan pipeline Python dan prototipe Streamlit

Ekstrak ZIP dan buka folder `Kalerose-Data-Science` di VS Code. Gunakan Python 3.12 dan terminal dari folder tersebut.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m src.inventory
python -m unittest discover -s tests -v
python -m streamlit run dashboard/app.py --server.address 127.0.0.1
```

Untuk Windows PowerShell, gunakan `.\.venv\Scripts\Activate.ps1` untuk aktivasi. Buka [http://localhost:8501](http://localhost:8501). Dashboard berjalan sendiri tanpa notebook. Secara default dashboard membaca inventaris bawaan. Untuk inventaris lain, atur environment variable `KALEROSE_INVENTORY` sesuai contoh `.env.example`. File contoh tersebut adalah dokumentasi konfigurasi dan tidak dibaca otomatis.

## Isi proyek

| Lokasi | Isi v0.1 |
|---|---|
| `reports/inventory/` | Baseline JSON dan kontrak metadata. |
| `src/inventory.py` dan `src/runlog.py` | Pemeriksa metadata dan format peristiwa proses untuk pipeline berikutnya. |
| `history/` | Lokasi log ekstraksi, cleaning, validasi, dan riwayat versi dataset. |
| `dashboard/` | Halaman Streamlit dengan inventaris katalog, kesiapan data, dan KPI penjualan belum tersedia. |
| `tests/` | Tes otomatis inventaris, log, dan tampilan Streamlit. |
| `data/`, `notebooks/` dan subfolder pipeline | Struktur untuk data berizin, pipeline, dan analisis pada tahap selanjutnya. |

## Baseline dan batas tahap ini

Metadata mendaftarkan empat PDF katalog, dua ZIP katalog, dan rekap transaksi anonim yang masih ditunggu. Jumlah 342/389/46/46 berasal dari baseline audit. PDF, CSV transaksi, dan ZIP sumber tidak dibundel. Saat pipeline katalog dikemas, gunakan salinan kerja sumber yang berizin dan cocokkan hash terhadap baseline. Dataset transaksi aktual hanya diproses dari sumber anonim. Sampel sintetis untuk pengujian ditempatkan terpisah dan diberi label.

Prototipe Streamlit menampilkan hitungan inventaris dari baseline. Dasbor React menampilkan nilai historis ketika data BI lokal lolos validasi. Integrasi database tetap mengikuti mapping F01–F11 dan G1–G5. Fondasi ini berjalan lokal dan tidak terhubung ke database atau website produksi.

Rujukan audit fase 2.1 dan 2.3 tersedia melalui jalur berbagi internal tim.
