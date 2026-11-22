# Kalerose Data Science

**Fondasi proyek v0.3** · Proyek lokal untuk menelusuri sumber, mencatat proses data, dan menampilkan kesiapan analisis. Inventaris merujuk hasil Audit Fase 2.1 dan validasi Fase 2.3. Seluruh 342 entri katalog tetap kandidat. Pipeline katalog, transaksi, dan analisis penjualan akan ditambahkan sesuai tahap berikutnya.

## Dashboard React dari VS Code

Ekstrak ZIP lalu buka folder `Kalerose-Data-Science`. Dengan Node.js 22.12+ terpasang:

```bash
cd dashboard/react
npm ci
npm run dev
```

Buka URL yang dicetak Vite. Lihat [panduan frontend](dashboard/react/README.md) untuk lokasi komponen dan token warna.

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

Dashboard menampilkan hitungan inventaris yang tercatat. Metrik penjualan tetap **Belum tersedia** hingga ada data tervalidasi. Integrasi database tetap mengikuti mapping F01–F11 dan G1–G5. Fondasi ini berjalan lokal dan tidak terhubung ke database atau website produksi.

Rujukan baseline adalah [Audit Fase 2.1](https://chatgpt.com/library?file_id=libfile_0312d4c18ae48191af1460a5cfc48078&account_id=personal) dan [ZIP Fase 2.3](https://chatgpt.com/library?file_id=libfile_5d166eedd0d081918315e59216627d97&account_id=personal).
