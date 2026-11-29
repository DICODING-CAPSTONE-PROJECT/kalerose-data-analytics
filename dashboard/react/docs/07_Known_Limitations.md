# KALEROSE — Known Limitations

## Data

- Payment verification is unavailable.
- Sebagian tanggal diinferensikan atau belum tercatat. Sebagian label produk historis masih kosong atau memerlukan pemetaan.
- Annual reporting completeness is unverified.
- Customer-level retention and CLV are unsupported.
- Profit and margin require cost data.
- Forecasting remains on HOLD.
- Shipping statistics are exploratory, not causal.
- Zero shipping does not establish free delivery.
- KPI targets have not been approved by the owner.

## Application

- Demo login is not production authentication.
- Local BI endpoint is development-only.
- Real backend API integration remains pending.
- Database migration remains on HOLD.
- Live transaction synchronization is unavailable.
- Event registration integration remains pending.
- Bundle-size warnings remain.
- Runtime performance has not been benchmarked.

## Migration Documentation Correction

The previously reported staging validation count
of 20/20 was incorrect.

The actual staging validation result was 19/19.

The existing migration archive must be reviewed and
corrected before final distribution. This note does
not authorize migration.

## Release Restrictions

Internal use only.
Production deployment and public publication
are not authorized by this local release.

## Gates v1.0.0-preintegration

- Endpoint BI dan katalog melayani data lokal selama pengembangan. Sumber katalog dibaca melalui snapshot aktif.
- Sebagian harga menunggu konfirmasi. Stok yang belum diketahui tetap kosong. Publikasi semua produk mengikuti persetujuan owner.
- Nilai pesanan dan ongkir adalah catatan historis. Tanggal `not_recorded` dikeluarkan dari agregat periode dan menjadi kosong pada staging. Tanggal inferensi menyimpan status asal.
- Belum ada forecast tahunan atau metrik profitabilitas yang terkonfirmasi.
- ExcelJS masih membawa advisori dependensi transitif `uuid`. Penggunaan saat ini terbatas pada pembuatan ekspor lokal dari data tervalidasi. Persetujuan diperlukan untuk perubahan major dependensi.
- Lingkungan Python memiliki advisori Pillow yang belum ditutup dalam seri terpasang. Gunakan prototipe dan alat analisis hanya pada fixture serta berkas internal yang telah disetujui. Pemrosesan berkas dari pihak luar menunggu penanganan advisori dan verifikasi ulang. Jalur sinkronisasi katalog menggunakan Python standard library.
- README lokal paket migrasi sudah mencatat 19/19 pemeriksaan staging. ZIP lama tetap arsip historis dan perlu diterbitkan ulang melalui proses handover privat setelah pemetaan disetujui.

## Advisori dependensi

| Dependensi | Bukti dan konteks | Penanganan |
|---|---|---|
| ExcelJS 4.4.0 → uuid 8.3.2 | Audit npm melaporkan tingkat moderat pada rantai ini. [GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq) mencatat perbaikan pada uuid 11.1.1. | Jalur aktif membuat workbook dari data tervalidasi. Perubahan lintas major pada rantai ini menunggu review kompatibilitas dan regresi ekspor. |
| Pillow 11.3.0 | Audit Python melaporkan 59 ID advisori unik setelah deduplikasi, antara lain PYSEC-2026-2249 dan PYSEC-2026-2250. Tingkat keparahan keseluruhan tidak ditetapkan oleh keluaran pip-audit yang dipakai. | Prototipe Python dibatasi pada fixture dan berkas internal yang disetujui. Audit mencatat perbaikan sebagian entri pada seri 12 dan 13. Pemilihan versi dan pengujian ulang perlu persetujuan. |

## v1.0.1-preintegration · katalog

Versi handover lama masih aktif. Aktivasi skema draft menunggu dataset revisi, persetujuan identitas kanonis, pemetaan varian, dan validasi foto. Status publikasi, API, autentikasi produksi, dan migrasi mengikuti gate rilis masing-masing. Kontak admin yang terverifikasi dapat ditambahkan melalui pengaturan integrasi yang disepakati.

- Ketersediaan manual menjadi bagian dari kontrak pengelolaan produk Rosma. Verifikasi mutasi dan sinkronisasi pelanggan menunggu kesepakatan dengan backend. Inventaris otomatis berada di luar scope.
