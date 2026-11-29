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

## DRAFT · Harga bisnis dan varian

`GET /api/v1/products` mengembalikan satu baris per produk kanonis, termasuk saat pencarian memakai ID lama. `GET /api/v1/products/:id` dapat menerima ID kanonis atau alias yang sudah disetujui dan mengembalikan ID kanonis beserta varian yang terkait dengan alias. Pagination menggunakan himpunan kanonis. Filter angka berlaku untuk harga numerik. Pengurutan nominal menempatkan null terakhir.

Contoh sintetis respons detail:

```json
{
  "product_id": "EXAMPLE-001",
  "name": "Contoh produk",
  "price_idr": null,
  "source_price_status": "missing_in_source",
  "business_pricing_status": "custom_price",
  "pricing_note": "Harga menyesuaikan permintaan pelanggan. Hubungi admin.",
  "requires_admin_contact": true,
  "availability_status": "unknown",
  "availability_note": null,
  "business_validation_status": "confirmed",
  "business_validation_reference": "EXAMPLE-VALIDATION",
  "publication_status": "pending",
  "images": [{"image_id": "EXAMPLE-PHOTO", "is_primary": true, "display_order": 0}],
  "variants": [{"variant_id": "EXAMPLE-VARIANT", "variant_name": "Varian 1", "variant_attributes": {}, "image_id": "EXAMPLE-PHOTO", "price_override_idr": null, "availability_status": null}],
  "legacy_product_ids": ["EXAMPLE-OLD"],
  "legacy_id_mappings": [{"legacy_product_id": "EXAMPLE-OLD", "canonical_product_id": "EXAMPLE-001", "variant_id": "EXAMPLE-VARIANT"}]
}
```

Provider API mengadaptasi `source_price_status` ke `price_status` lokal. Kirim URL foto sesuai izin dan metadata sumber untuk admin. Representasi database menunggu konfirmasi Fakhri mengenai nullability `products.price`, penyimpanan status harga bisnis, relasi foto dan varian, lookup alias beserta keunikannya, identitas kanonis pada rekomendasi, dan status publikasi. Dua draft SQL lokal mendefinisikan `products.price` sebagai `NOT NULL`. Fakhri perlu mengonfirmasi skema yang berlaku dan menyepakati representasi harga nullable sebelum integrasi. Perubahan skema database berstatus HOLD.

### Handoff tim

- **Naura** menyiapkan handover tervalidasi dengan referensi opaque untuk klarifikasi, status harga, pemetaan ID, atribut varian yang terverifikasi, serta foto dan provenance tiap sumber.
- **Fakhri** menyepakati ID kanonis bersama Naura, memvalidasi relasi dan publikasi, serta mengekspos resolusi alias, harga nullable, foto dan varian melalui API.
- **Rosma** menampilkan harga nominal atau status bisnis, menyediakan kontak admin dari konfigurasi terverifikasi, dan menampilkan produk kanonis dengan seluruh foto serta pilihan varian yang disetujui. Harga kosong tetap ditampilkan sebagai status.
- **Nathan** memakai ID kanonis dengan resolusi alias. Untuk harga menyesuaikan atau by request, jelaskan status dan arahkan ke admin. Gunakan atribut varian yang tervalidasi dan catatan jumlah lazim sebagai informasi. Rekomendasi anggaran pasti membutuhkan harga nominal. Tampilkan alternatif yang perlu penawaran secara terpisah.

## DRAFT · Harga dan ketersediaan manual

Rosma mengelola editor produk. Fio mengonsumsi data melalui dasbor analitik. Fakhri dan Rosma menyepakati nama field, endpoint, otorisasi, format respons, dan perilaku persistensi sebelum mengaktifkan penyimpanan perubahan.

| Opsi editor | Nilai | Perilaku field harga dan tampilan pelanggan |
|---|---|---|
| Harga tetap | `fixed_price` | Nominal wajib, tampilkan format Rupiah seperti Rp450.000. |
| Harga menyesuaikan | `custom_price` | Sembunyikan atau nonaktifkan input nominal dan kirim null. Tampilkan “Harga menyesuaikan, tanya admin”. |
| By Request | `by_request` | Sembunyikan atau nonaktifkan input nominal dan kirim null. Tampilkan “By Request — Hubungi admin”. |

`unavailable` pada **status harga** berarti data belum terselesaikan dan hanya tersedia bagi konsumen internal. Kategori dan koleksi tetap memakai klasifikasi katalog. Kedua tipe penawaran memerlukan kontak admin. Tautan WhatsApp menggunakan kontak bisnis terverifikasi setelah konfigurasi tersedia. Produk dengan varian memakai ID kanonis, alias, foto dan atribut dari handover tervalidasi. Pisahkan persetujuan produk dari izin publikasi.

Usulan field baca `availability_status` memakai `available`, `unavailable`, atau `unknown`. Status yang belum tercatat tetap unknown. Harga tetap, Harga menyesuaikan, dan By Request masing-masing bisa memiliki ketiga kondisi ketersediaan. Toggle Rosma mengirim pilihan eksplisit tersedia atau tidak tersedia dan memperbarui tampilan pelanggan melalui respons backend setelah penyimpanan berhasil. Kontrak mutasi masih menunggu verifikasi role, payload, respons, error, dan kontrol publikasi. Stok fisik otomatis berada di luar scope.

Arsip backend revisi `340d42e0` menggunakan `price INT NOT NULL`, `stock INT NOT NULL DEFAULT 0`, serta `stock_status` dengan nilai `Available` dan `Sold Out Today`. GET produk mengembalikan field itu dan satu `image_url`. Route `PUT /api/v1/products/:id/stock` memperbarui `stock_status`. Arsip tersebut belum memiliki field `is_available` atau `availability_status` pada produk. Arti bisnis status lama perlu disepakati sebelum pemetaan. Dasbor membaca status manual eksplisit dan menampilkan unknown bila field belum tersedia. Kuantitas stok yang tidak diketahui tetap kosong, sementara nol eksplisit tetap nol. Aktivasi editor menunggu kontrak API dan staging Supabase yang disetujui.
