# Integrasi Katalog Kalerose 2026

Halaman **Katalog Produk** menggunakan data dan foto asli Naura. Data ditampilkan untuk peninjauan admin. Status harga sumber, catatan QA, dan persetujuan publikasi dicatat terpisah.

## Sumber dan audit

Sumber handover berasal dari [kalerose-catalog-extraction](https://github.com/DICODING-CAPSTONE-PROJECT/kalerose-catalog-extraction). Gunakan ZIP berizin dan cocokkan revisinya dengan catatan QA privat sebelum mengaktifkan snapshot.

- `outputs/handover/` berisi Product Master, atribut, pengetahuan produk dan koleksi, validasi harga, registri ID, tarif, layanan tambahan, aturan usaha, pengecualian, QA, dan manifest.
- `data/interim/money_gallery_raw.csv` mengindeks galeri. Foto sumber berada di `data/interim/images/` dalam empat kelompok.
- Sinkronisasi memeriksa hubungan ID, kategori, harga, halaman sumber, registri, pengecualian harga, JPEG dan hash. Kelima belas entri manifest snapshot ini cocok setelah normalisasi CRLF. Laporan merekam SHA-256 asli, LF, CRLF, nilai manifest dan metode yang cocok. Galeri dan foto dicatat dengan hash hasil pembacaan karena tidak terdaftar dalam CSV manifest.

## Sinkronisasi dan pembaruan

Jalankan dari root proyek menggunakan Python 3.12.

```sh
python3 scripts/sync_catalog.py --source "$HOME/Downloads/kalerose-catalog-extraction-main.zip"
python3 scripts/sync_catalog.py --source "/path/to/kalerose-catalog-extraction" --audit-only
```

Gunakan `--audit-only` untuk meninjau metrik dan perbedaan. Jika commit arsip atau metrik baseline berubah, tambahkan `--accept-update` setelah hasil audit ditinjau. Untuk direktori tanpa metadata commit, versi yang ditampilkan berasal dari sidik jari konten. Validasi tetap wajib untuk semua sumber.

Snapshot disiapkan di staging lalu dipindahkan sebagai satu direktori. Penanda `active` diperbarui secara atomik setelah semua berkas siap. Snapshot sebelumnya tetap tersedia, termasuk untuk foto yang sedang dibaca saat pembaruan. Menjalankan sinkronisasi ulang dengan input identik mempertahankan waktu snapshot yang sama.

```text
data/processed/catalog/
├── active
└── snapshots/<snapshot-id>/
    ├── catalog_dashboard_v1.json
    ├── catalog_sync_report.json
    ├── catalog_source_manifest.json
    └── images/{fresh,artificial,special,money}/
```

Folder keluaran masuk aturan ignore Git. Foto disalin apa adanya. Tombol **Perbarui Data** membaca ulang snapshot lokal aktif.

## Menjalankan dan menggunakan katalog

```sh
cd dashboard/react
npm ci
npm run dev -- --host 127.0.0.1
```

Di dasbor, buka **Katalog Produk**. Karusel memuat pratinjau 12 kartu per kategori. **Lihat Semua** membuka kategori penuh dengan 18 produk per halaman. Pencarian mencakup nama dan ID, dengan filter kategori, koleksi dan ketersediaan harga. Urutan harga menempatkan harga yang belum tersedia di bagian akhir. Kartu dan tabel membuka dialog detail yang dapat ditutup dengan Escape.

Harga kosong atau nol pada sumber tampil sebagai **Harga belum tersedia** dengan status sumber masing-masing. Ringkasan pengetahuan hasil olahan disimpan dalam snapshot. Informasi yang diinferensikan dari nama ditandai di dialog. Deskripsi dan stok yang belum tercatat ditampilkan sesuai statusnya. Tab **Kelengkapan Data** memuat catatan QA dan persetujuan. Tab **Buket Uang** memakai tarif sumber dan aturan BR11 untuk menjumlahkan nominal uang dengan tarif rangkaian. Tarif akhir tetap mengikuti konfirmasi owner.

Desain karusel merujuk pada [Carousel Cards](https://kokonutui.com/docs/cards/carousel-cards) oleh Dorian Baffier, Kokonut UI, dengan atribusi MIT sesuai referensi. Implementasinya memakai React, DOM scroll snap dan elemen gambar bawaan. Foto dimuat secara lazy dan memakai placeholder saat gagal.

## Kontrak dan akses lokal

`CatalogProvider` mengabstraksikan sumber data. `useCatalogData` memuat dan membatalkan permintaan. Validator memeriksa kontrak sebelum data dipakai. Halaman katalog dimuat sebagai chunk tersendiri.

Vite menyediakan `GET /__kalerose/catalog` dan `GET /__kalerose/catalog/images/<snapshot>/<folder>/<file>` pada mode pengembangan. Middleware memeriksa alamat loopback, Host dan origin, dan membatasi foto ke jalur JPEG terdaftar dalam manifest hasil sinkronisasi. Distribusi foto tetap lokal. Build tidak menyertakan snapshot, foto, atau endpoint pengembangan. Login demo lokal belum menyediakan autentikasi produksi.

Endpoint berikut merupakan proposal untuk integrasi Fakhri.

- `GET /api/v1/products`
- `GET /api/v1/products/:id`
- `GET /api/v1/catalog/collections`
- `GET /api/v1/catalog/money-bouquet/rates`
- `GET /api/v1/catalog/addons`

Kontrak dan autentikasi perlu disepakati sebelum provider API diaktifkan. ID produk Naura menjadi identitas katalog. Data bersifat baca saja, dengan harga dan stok yang dapat dikelola setelah sistem pengelolaan produk terhubung.

## Hasil implementasi dan pengujian — 28 November 2026

- Pemeriksaan awal mencakup build Vite, TypeScript, Tailwind, navigasi, kontrak data BI, middleware lokal, dan komponen UI yang tersedia. Implementasi memakai kontrol HTML bawaan dan kelas panel/tombol yang sudah digunakan di dasbor.
- Sinkronisasi ditambahkan di `scripts/sync_catalog.py`. Kontrak, validator, provider lokal, hook, dan plugin Vite ditambahkan di direktori React masing-masing. `components/ui/product-catalog.tsx`, `carousel-cards.tsx`, dan `components/ui/catalog/` berisi halaman dan bagian-bagiannya. Titik masuk yang diubah adalah konfigurasi Vite dan halaman katalog pada navigasi existing. Dokumentasi arsitektur dan manual pengguna mendapat tautan ke panduan ini.
- Sembilan tes Python lulus, termasuk sinkronisasi berulang, validasi jalur, kegagalan input, dan pelestarian snapshot aktif. Endpoint mengembalikan 354 JPEG dengan SHA-256 yang cocok. Pemeriksaan metode, origin, Host, Fetch Metadata, jalur statis Vite, dan berkas di luar daftar izin juga lulus.
- Uji Chrome mencakup sembilan halaman, enam ekspor Excel/PDF, karusel (tombol, keyboard, dan simulasi sentuh), pencarian, detail, kalkulator, pemuatan ulang, dan placeholder foto. Pemeriksaan overflow katalog lulus pada lebar 375, 768, 1024, dan 1440 piksel di tema terang dan gelap, dengan sidebar terbuka dan tertutup. Screenshot desktop ditinjau dari hasil Chrome. Pengujian sentuh memakai emulasi perangkat.
- Integritas sumber transaksi dan BI diperiksa terhadap baseline QA privat.
- Build produksi lulus. JavaScript utama berukuran 894,54 → 891,29 kB; ukuran gzip 269,23 → 269,21 kB. Chunk katalog yang dimuat saat dibutuhkan berukuran 27,86 kB JavaScript (8,33 kB gzip), dengan 2,73 kB CSS (1,04 kB gzip). Peringatan ukuran chunk Vite sudah ada pada build awal. Pengukuran ini adalah ukuran artefak build.
- Revisi kerja berada di branch `feature/admin-dashboard-id-localization`. Snapshot, foto, backup lokal, dependensi terpasang dan build output masuk aturan ignore. Aktivasi API menunggu kontrak backend dan persetujuan publikasi tetap menunggu owner.

## Skema bisnis 1.1.0-draft

Snapshot versi `1` tetap didukung. Harga numerik positif dari sumber ditampilkan sebagai harga tetap. Harga null ditampilkan sebagai harga belum tersedia. `price_status` menyimpan kondisi ekstraksi dan `source_price_idr` menyimpan nominal sumber saat ada aturan harga bisnis. `approval_status` tetap merekam persetujuan produk secara terpisah.

Handover versi baru mempertahankan semua baris ekstraksi beserta ID registri. Empat CSV tambahan berikut dideteksi dari manifest yang sudah ada. Semua harus terdaftar beserta jumlah baris dan SHA-256, termasuk tabel kosong yang hanya memuat header.

| CSV | Kolom |
|---|---|
| `product_pricing.csv` | product_id, business_pricing_status, price_idr, pricing_note, requires_admin_contact, explicitly_free, business_validation_status, business_validation_reference, availability_note |
| `product_variants.csv` | variant_id, product_id, source_product_id, variant_name, variant_attributes, image_file, price_override_idr, availability_status |
| `product_images.csv` | product_id, image_file, source_product_id |
| `product_id_mappings.csv` | legacy_product_id, canonical_product_id, variant_id, mapping_reason, mapping_status, business_validation_reference |

`fixed_price` membutuhkan nominal. Nol membutuhkan `explicitly_free=True` dan referensi validasi. `custom_price` memakai nominal kosong, catatan, dan `requires_admin_contact=True`. `by_request` juga membutuhkan catatan dan kontak. Nominal wajib kosong. `unavailable` memakai nominal kosong. Baris harga bisnis membutuhkan status `confirmed` serta ID referensi. Gunakan nilai CSV `True` atau `False` untuk penanda.

Gunakan ID kanonis yang sudah dipilih bersama pemilik kontrak. Setiap alias berstatus `approved` menunjuk langsung ke ID kanonis, dengan satu varian yang menunjuk ID ekstraksi alias. Seluruh foto asli tetap ikut. Cantumkan foto asli sebagai `image_file` varian alias dan daftarkan foto tambahan melalui `product_images.csv`. Nominal khusus varian hanya boleh dicatat pada produk dengan harga tetap dan jika didukung bukti harga. Atribut varian memakai objek JSON dengan pasangan teks. Nama kosong menerima label netral. Aset dilayani lewat jalur JPEG terdaftar di manifest snapshot. Urutan galeri memakai foto utama terlebih dahulu diikuti foto sumber dan lampiran dalam urutan handover.

CSV opsional `business_validations.csv` memakai `validation_id,implementation_status` dan status `implemented`, `pending`, atau `unresolved`. Entri `implemented` harus cocok dengan referensi pada harga atau pemetaan. Gunakan ID referensi nonrahasia dan simpan bukti lengkap melalui distribusi privat. Rekap klarifikasi dan pemeriksaan QA ekstraksi tersedia terpisah.

Jalankan `python scripts/sync_catalog.py --source <handover> --audit-only` untuk meninjau versi, perubahan hitungan, dan validitas struktur. Setelah perubahan dan pemetaan disetujui, gunakan `--accept-update` untuk aktivasi. Sinkronisasi menyiapkan snapshot baru sebelum mengganti penanda aktif secara atomik. Jalur foto dan provenance tetap tersedia pada snapshot lama.
