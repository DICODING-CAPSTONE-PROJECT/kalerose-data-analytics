# KALEROSE — Backend Integration Guide

Status: DRAFT — Pending backend agreement

## Current State

The frontend consumes a validated historical BI dataset
through a local Vite development endpoint.

## Proposed API Capabilities

The following endpoints are proposals, not confirmed
implemented backend routes.

| Method | Proposed Endpoint |
|---|---|
| POST | /api/v1/auth/login |
| GET | /api/v1/auth/me |
| GET | /api/v1/dashboard/summary |
| GET | /api/v1/dashboard/monthly-revenue |
| GET | /api/v1/dashboard/data-quality |
| GET | /api/v1/dashboard/top-products |
| GET | /api/v1/dashboard/sales-report |
| GET | /api/v1/orders |
| POST | /api/v1/orders |

Additional BI capabilities require agreement for
segmentation, shipping statistics, recommendations,
risks and KPI definitions.

A consolidated BI endpoint or multiple endpoints
with a validated adapter may be used.

## Integration Sequence

1. Confirm final database schema.
2. Resolve historical migration mapping blockers.
3. Confirm authentication and authorization.
4. Approve API request and response contracts.
5. Execute authorized migration in staging.
6. Run database reconciliation.
7. Implement authenticated frontend API loader.
8. Validate BI responses against the data contract.
9. Run end-to-end integration tests.
10. Obtain production release approval.

## Migration Package

Existing draft:

data/processed/handoff/KALEROSE_DS_Migration_Handoff_v1.zip

Migration remains unauthorized.

Historical records must preserve unknown payment status,
missing dates, source provenance and unknown quantities.

Resolve historical_pdf source classification and
historical product amount semantics before importing.

## Security Requirements

- Backend-enforced admin and superadmin authorization
- Secure password hashing
- Authenticated API access
- Server-side input validation
- No direct database access from the browser
- No public exposure of internal datasets
- No secrets in frontend environment variables

The existing local service must not be treated as
production authentication or API integration.

## Draft kontrak pre-integration

Gunakan [draft API untuk Fakhri](BACKEND_API_CONTRACT_DRAFT.md) sebagai titik awal rapat. Agregat `/api/v1/dashboard/analytics` merupakan opsi awal untuk provider BI yang berbagi satu snapshot. Daftar endpoint lebih granular di atas merupakan referensi diskusi sebelumnya.

## Pratinjau API lokal

Mode default `VITE_DATA_SOURCE=local` memakai provider BI dan katalog lokal. Untuk lab loopback, jalankan Vite kedua dengan `VITE_DATA_SOURCE=api`, `VITE_API_BASE_URL=http://127.0.0.1:3000`, dan port Vite yang kosong. Mode ini memakai form login yang sama dengan transport backend, menjaga JWT hanya di memori, dan mematikan provider serta middleware snapshot lokal. Retry memanggil sumber API yang sama. Tabel ringkasan pesanan, bulanan, katalog operasional, dan kualitas dasar menggunakan kontrak yang diamati pada backend lab. Halaman analitik lain menunggu kontrak historis berversi. Pratinjau memakai akun dan data sintetis.

Summary backend menghitung pesanan non-cancelled, termasuk status yang belum diketahui. Agregat bulanan mengeluarkan tanggal kosong dan dapat mengecualikan tanggal inferensi. Nilai tersebut dilabeli nilai pesanan tercatat. Ekspor historis dan analitik lanjutan tetap tersedia di mode lokal.

### Strategi kontrak BI

| Opsi | Kompleksitas dan pembaruan | Keamanan dan kompatibilitas |
|---|---|---|
| A · API snapshot terautentikasi | Rendah, pembaruan mengikuti publikasi batch Python | Kontrak BI sekarang tetap dapat dipakai lewat validator. Perlu autentikasi dan filtering PII. |
| B · Operasional SQL + Python terjadwal | Lebih tinggi, butuh penjadwalan, pemantauan dan pengujian setiap rilis | Operasional lebih segar. Drift skema dan perhitungan perlu dikendalikan. |
| C · Hibrida historis dan operasional | Mulai dari A sambil mempertahankan endpoint operasional. Jadwalkan Python setelah kebutuhan pembaruan disepakati. | Riwayat dan operasional punya scope, label dan akses yang independen. |

Untuk cakupan capstone, pakai **C bertahap**. `GET /api/v1/dashboard/analytics` berstatus **PROPOSED**. Endpoint memerlukan role admin/superadmin, mengembalikan payload BI tervalidasi dengan versi skema, ID snapshot, checksum, waktu pembentukan dan definisi scope. Pertahankan provenance, rekonsiliasi, dan reproducibility dari pipeline Python. Simpan snapshot privat, hindari data pribadi dan tampilkan timestamp serta versi. Gunakan error 401/403/503 ketika sesi, izin atau snapshot tidak tersedia. Backend revisi yang diuji mengembalikan 404 untuk endpoint usulan.

## Staging PostgreSQL terpusat

Tim backend berencana memakai Supabase untuk PostgreSQL bersama. Dasbor tetap memakai mode `local` sebagai default. Untuk pratinjau API staging yang sudah disetujui, isi `VITE_API_BASE_URL` dengan origin HTTPS Express. Client menambahkan `/api/v1`. URL proyek Supabase hanya digunakan oleh komponen yang memerlukan fitur Supabase. `DATABASE_URL`, kunci Supabase privileged dan rahasia JWT hanya berada pada konfigurasi server.

Sebelum menguji staging, konfirmasi identitas dan izin kepada pemilik backend. Validasi TLS, role database, pooling, skema, autentikasi, eksposur Data API/RLS, backup, rollback dan scope fixture. Hasil lab terdahulu berlaku sebagai bukti regresi lokal. [Koneksi PostgreSQL Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres) · [Pengamanan Data API](https://supabase.com/docs/guides/api/securing-your-api).
