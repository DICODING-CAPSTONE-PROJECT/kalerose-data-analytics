# Draft kontrak API untuk Fakhri

Semua rute berstatus **usulan, menunggu kesepakatan**. Pemilik kontrak server adalah tim backend. Tim Data Science bertanggung jawab atas definisi indikator, asal data, dan rekonsiliasi. Naura bertanggung jawab atas identitas dan asal katalog. Owner menyetujui publikasi dan kebijakan harga.

## Konvensi dan akses

Opsi awal untuk browser adalah sesi server dengan cookie `HttpOnly`, `Secure`, dan kebijakan `SameSite` yang sesuai topologi. Sepakati masa aktif, rotasi, logout, pencabutan sesi, CSRF untuk penulisan, batas percobaan login, dan CORS berdasarkan daftar origin yang disetujui. Evaluasi token terpisah jika ada kebutuhan klien non-browser. Role minimal yang diusulkan adalah admin untuk baca dan entri baru, serta superadmin untuk izin sensitif yang disetujui. Server harus memeriksa setiap operasi. Login lokal tetap sebuah demo.

Gunakan JSON dan skema respons per versi. Kesalahan usulan mengikuti bentuk `{ error: { code, message, fields? }, request_id }`. Gunakan 400 untuk permintaan rusak, 401 untuk sesi hilang/kedaluwarsa, 403 untuk izin kurang, 404 untuk ID tidak tersedia, 409 untuk konflik dan 422 untuk validasi kolom. Gunakan 429 saat batas percobaan terlampaui dan 5xx untuk kegagalan server. Hilangkan detail internal dari respons pengguna. Daftar berpaginasi mengembalikan `{ items, next_cursor }`; `limit` dibatasi dan urutan memakai ID sebagai pemecah nilai seri.

| Metode dan rute | Akses usulan | Parameter dan respons | Pemilik data / validasi |
|---|---|---|---|
| POST `/api/v1/auth/login` | Publik, dibatasi percobaan | Body email dan kata sandi; sesi dan profil minimum | Backend memverifikasi kredensial dan peran; 401 generik |
| GET `/api/v1/auth/me` | Sesi admin/superadmin | Profil minimum, peran, waktu kedaluwarsa | Backend memverifikasi sesi aktif |
| POST `/api/v1/auth/logout` | Sesi aktif | Cabut sesi; 204 | Backend mencabut sesi dan menghapus cookie |
| GET `/api/v1/dashboard/analytics` | Admin/superadmin | Query cakupan yang disepakati; satu objek BI ber-versi plus metadata sumber, cakupan, dan waktu pemutakhiran | DS menetapkan formula, backend validasi bentuk dan otorisasi |
| GET `/api/v1/dashboard/summary` | Admin/superadmin | Opsional untuk klien ringan; subobjek ringkasan dari agregat yang sama | Implementasikan jika ada kebutuhan ukuran/cadence berbeda |
| GET `/api/v1/orders` | Admin/superadmin | Cursor, limit, status, cakupan tanggal, kualitas tanggal; daftar transaksi, barang dan total | Backend membatasi PII dan membedakan historis/pesanan baru |
| POST `/api/v1/orders` | Role penulisan yang disepakati | Pesanan baru, baris, ongkir, mata uang dan idempotency key; 201 dengan ID dan total hasil hitung server | Backend validasi dan simpan atomik; impor historis adalah proses terpisah |
| GET `/api/v1/products` | Admin/superadmin | Cursor, limit, nama/ID, kategori, koleksi, harga tersedia dan persetujuan | Backend memvalidasi filter; identitas tetap ID Naura |
| GET `/api/v1/products/:id` | Admin/superadmin | ID Naura; detail produk dan aset sesuai izin | Backend memvalidasi ID, status dan kepemilikan akses foto |
| GET `/api/v1/catalog/collections` | Admin/superadmin | Filter kategori opsional; daftar koleksi dan asal | DS katalog memelihara label dan metadata sumber |
| GET `/api/v1/catalog/money-bouquet/rates` | Admin/superadmin | Tarif dengan `min_units`, `max_units`, `price_idr`, `price_type`; tambah metadata galeri setelah bentuk disepakati | Urutan rentang tanpa tumpang tindih; tarif rangkaian di luar nominal uang |
| GET `/api/v1/catalog/addons` | Admin/superadmin | Daftar layanan, tipe harga, syarat dan status konfirmasi | Bedakan gratis yang tercatat, harga tetap, dan kebijakan yang belum dikonfirmasi |

## Analitik dan katalog

Provider UI saat ini memvalidasi satu respons BI. Mulai dengan satu agregat agar sembilan halaman memakai snapshot yang konsisten. Kontrak aktual ada di `types/business-intelligence.ts` dan validator BI. Field tingkat atas yang dibutuhkan meliputi `schema_version`, `metadata`, `financial_summary`, `temporal` dengan `monthly_performance`, `product_performance`, `order_segments`, `value_concentration`, `shipping`, `data_quality`, `business_risks`, `recommendations`, `kpi_dictionary`, dan `unsupported_metrics`. Pertahankan definisi nilai tercatat. Agregat operasional baru dapat dihitung dinamis dengan cutoff eksplisit. Analisis statistik dan baseline historis boleh memakai snapshot terhitung dengan kebijakan refresh, versi, dan rekonsiliasi yang disepakati.

Kontrak katalog ada di `types/catalog.ts`. Pertahankan `product_id`, nama, jenis, koleksi, atribut, deskripsi, metadata sumber, dan status validasi/persetujuan. Gunakan `price_idr: null` untuk harga tidak tersedia sambil membawa `price_status`. Gunakan stok nullable sampai ada sumber yang sah. Sepakati URL foto yang terotorisasi dan kulik hak akses foto sebelum publikasi. Provider API baru harus mengadaptasi pagination dan URL foto yang disetujui sebelum mengganti provider lokal.

## Pemetaan migrasi dan tahap integrasi

- Sepakati sumber PDF historis, `source_file` dan jejak baris. Mapping tanggal mengikuti `date_quality`, dengan `NULL` untuk `not_recorded`. Tanggal inferensi tetap ditandai.
- Sepakati pemetaan status pembayaran yang tidak diketahui, data pelanggan kosong, jumlah barang yang tidak diketahui, dan label historis tanpa SKU. Pertahankan jumlah produk agregat dan pisahkan dari harga satuan.
- Sepakati field ID katalog, harga nullable, status persetujuan, foto, kapasitas penyimpanan, tarif bertingkat, dan stok yang belum tercatat.
- Minta tautan repo, branch/commit, petunjuk instalasi, nama variabel lingkungan, skema dan migrasi final, contoh respons sintetis, kontrak autentikasi, strategi media, konfigurasi CORS dan format error. Konfirmasi staging, pemilik rekonsiliasi, serta persetujuan impor historis dan katalog.
- Jalankan integrasi end-to-end hanya setelah kontrak dan akses staging disetujui. Event registration dan analitik AI menunggu kesepakatan cakupan. Jika disetujui, gunakan data event/registrasi minimum dan agregat AI seperti jumlah sesi, intent, rekomendasi, dan pengalihan WhatsApp. Konten percakapan mentah tetap berada pada jalur penyimpanan yang berizin.
