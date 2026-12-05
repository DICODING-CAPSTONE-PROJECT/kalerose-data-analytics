# Panduan admin KALEROSE

Panduan memakai shell, navigasi, dan gaya admin yang sudah disetujui. Sebelas halaman tetap memakai fragmen lama. Bantuan tersedia dari ikon pada header dan tidak menambah halaman bisnis.

- `components/ui/guidance/content.ts` menyimpan panduan halaman, definisi, petunjuk grafik, pintasan, dan FAQ. Pemetaan ID indikator mengacu pada kamus BI tervalidasi.
- `context.tsx` menyediakan penjelasan halaman, ikon indikator, petunjuk grafik, dan tugas cepat menggunakan detail yang bisa dibuka dengan keyboard.
- `admin-guidance.tsx` menggunakan dialog asli untuk sambutan dan bantuan, serta kartu nonmodal untuk tur. Setiap langkah menunjuk kontrol di halaman sebenarnya. Preferensi lokal hanya menyimpan penanda sambutan dan dapat dimulai ulang dari Bantuan & Panduan.
- `SalesReports` menampilkan periode, cakupan, format, dan status unduhan. Pesan unduhan muncul setelah modul ekspor menyelesaikan pembuatan dan memicu unduhan browser. Penyimpanan berkas bergantung pada browser.
- Panduan acara menjelaskan daftar dan pendaftaran berikut status sambungan. Input perubahan, konfirmasi penghapusan, dan perubahan pembayaran menunggu otorisasi serta koneksi yang sudah disetujui.

Perbarui teks bersama kontrak, ukuran grafik, atau ruang lingkup filter yang terkait. Simpan laporan uji internal di direktori `reports/` yang diabaikan Git.
