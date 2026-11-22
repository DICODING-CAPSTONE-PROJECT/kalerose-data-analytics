# Format log proses v1

Setiap proses menghasilkan JSON Lines dengan satu peristiwa per baris. Gunakan `src.runlog.make_event` dan `dump_event`. Ketiga tahap dapat memakai run ID yang sama untuk menelusuri satu batch.

| Field | Bentuk dan penggunaan |
|---|---|
| schema_version, timestamp_utc, run_id | Integer versi format, waktu ISO 8601 UTC, dan string ID batch. |
| stage, outcome | extraction/cleaning/validation dan passed/failed/skipped. |
| inputs, outputs | Daftar referensi artefak. Catat ID, lokasi relatif, SHA-256, dan status ketersediaan. |
| counts | Objek jumlah integer nonnegatif. Gunakan nama yang jelas, misalnya read, produced, rejected. Hilangkan hitungan yang belum tersedia. |
| checks | Daftar pemeriksaan atau transformasi dengan ID aturan, hasil, dan jumlah terdampak bila diketahui. |
| reason | Alasan untuk hasil failed atau skipped. |

Log ekstraksi mencatat sumber, halaman atau wilayah yang dibaca dan pengecualian. Log cleaning mencatat ID aturan, jumlah sebelum/sesudah, dan rujukan pengecualian. Log validasi mencatat pemeriksaan integritas, status, dan referensi hasil. Simpan metadata versi kode dan konfigurasi bersama manifest keluaran di `dataset_versions/`. Hindari memasukkan baris transaksi mentah atau identitas pelanggan.

Pada v0.1, direktori ini disiapkan untuk log pipeline mendatang. Hasil pengujian fondasi tercatat di `reports/validation/`.
