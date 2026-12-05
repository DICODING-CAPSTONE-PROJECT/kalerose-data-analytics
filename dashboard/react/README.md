# Dasbor React Kalerose

Dasbor lokal dengan React, Vite, TypeScript, Tailwind CSS, Recharts, dan Lucide. Ekspor Excel menggunakan ExcelJS. Ekspor PDF menggunakan jsPDF dan AutoTable.

## Menjalankan dasbor

Gunakan Node.js 22.12+ dari root proyek.

```bash
cd dashboard/react
npm ci
npm run dev -- --host 127.0.0.1
```

Buka URL yang ditampilkan Vite. Gunakan `npm run build` untuk memeriksa tipe dan kompilasi. Build dapat dijalankan tanpa dataset internal.

## Menyiapkan data berizin

1. Minta dataset agregat BI dari pengelola data melalui jalur distribusi privat yang disetujui tim.
2. Simpan salinan lokal di `data/processed/analytics/business_intelligence_v1.json` dari root proyek.
3. Gunakan sumber data `local`. Untuk meninjau konfigurasi, lihat `.env.example`.
4. Buka Vite melalui `127.0.0.1` dan masuk dengan kredensial uji untuk demo lokal. Jika data gagal dimuat, periksa nama dan lokasi berkas, lalu klik **Coba lagi**.

Vite menyediakan data melalui endpoint loopback selama pengembangan. File sumber internal dan data per transaksi tetap berada di luar build dan commit. Jika berbagi snapshot ZIP secara privat, perlakukan ZIP v0.3 sebagai versi sebelum penyempurnaan tampilan.

## Aturan kolaborasi

Periksa perubahan sebelum staging. Batas staging mencakup kode, aset merek, konfigurasi contoh, dan dokumentasi yang sudah diperiksa. Audit QA lokal berisi angka internal dan disimpan terpisah. Validasi fitur baru menggunakan data berizin atau fixture sintetis. Dataset demo `data/sales_summary.demo.json` merupakan fixture ringkasan lama dan memiliki struktur berbeda dari kontrak BI.

Lihat [Panduan Pengguna](docs/03_User_Manual.md), [Arsitektur Proyek](docs/01_Project_Architecture.md), dan [Catatan Rilis](docs/08_Release_Notes.md).

Untuk build standalone, jalankan server Node dengan `npm start` dan ikuti [panduan deployment](docs/STANDALONE_DEPLOYMENT.md).
