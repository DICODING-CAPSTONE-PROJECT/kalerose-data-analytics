# Handover internal Kalerose

**v1.0.0-preintegration** · Kode, langkah validasi, dan kontrak usulan tersedia untuk kolaborasi. Data, foto, ekspor, dan bukti QA rinci berada pada jalur privat.

| Tim | Status | Tindakan berikut |
|---|---|---|
| Data Science — penjualan | Transaksi historis, EDA, agregat BI, sembilan halaman dan ekspor tervalidasi secara lokal | Pertahankan baseline, jelaskan mutu tanggal, samakan rekonsiliasi dengan backend |
| Data Science — katalog / Naura | Snapshot tersinkron, foto asli terpetakan, dan harga belum tersedia tetap berstatus kosong | Distribusikan handover yang berizin, konfirmasi pengecualian, dan pertahankan ID |
| Backend / Fakhri | Kontrak usulan siap dibahas. Migrasi tetap HOLD | Sepakati auth, bentuk API, pemetaan skema, staging, rekonsiliasi, dan akses foto |
| Website dan AI | Katalog dapat menjadi sumber bersama setelah integrasi disetujui | Gunakan ID Naura dan tunggu persetujuan publikasi serta perjanjian cakupan |
| Owner | Persetujuan produk, konfirmasi harga, dan kebijakan layanan belum selesai | Konfirmasi pengecualian bisnis, izin media, dan publikasi |

Baca [draft API](BACKEND_API_CONTRACT_DRAFT.md), [instalasi](02_Installation_Guide.md), [catatan rilis](08_Release_Notes.md) dan [batasan](07_Known_Limitations.md). Repo menangani distribusi kode. Data internal dan foto dikirim hanya melalui kanal privat yang disepakati.

## Checklist pembahasan dengan Fakhri dan Naura

- Konfirmasi repo backend, branch/commit, instalasi, nama variabel lingkungan, skema, migrasi, daftar endpoint dan contoh respons sintetis. Sepakati autentikasi, role, CORS, format error, penyimpanan foto, staging, dan alur persetujuan impor.
- Sepakati ID dan provenance historis, tanggal kosong dan inferensi, pelanggan/WhatsApp dan pembayaran yang belum diketahui, kuantitas, serta beda nilai produk agregat dan harga satuan. Rancang impor idempoten, pencegahan duplikasi, dan rekonsiliasi pascaimpor.
- Pertahankan ID Naura, kategori, koleksi, deskripsi, atribut, harga nullable, stok yang belum diketahui, status persetujuan, metadata media, tier Buket Uang, layanan tambahan, dan status aturan bisnis. Pemetaan kategori penjualan historis ke SKU memerlukan bukti tersendiri.
- README migrasi lokal mencatat 19 pemeriksaan staging lulus. Arsip migrasi v1 yang lama masih mencatat 20/20 dan tetap privat. Terbitkan ulang paket privat setelah skema disetujui.
