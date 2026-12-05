# KALEROSE Florist integrated admin

The standalone Data Science dashboard supplies the authenticated shell, historical BI, reports and catalog. Rosma's frontend contributes approved logo artwork, visual styling and the patterns for event and participant tables. Naura's validated catalog and product IDs remain the catalog authority. Fakhri's backend defines the operational API. Indonesian labels follow the standalone release.

| Navigation | Hash routes |
| --- | --- |
| Ruang Kerja | Ringkasan Bisnis `#overview` |
| Analisis Bisnis | Analisis Penjualan `#sales`, Analisis Produk `#products`, Kelompok Nilai Pesanan `#segments`, Analisis Ongkir `#shipping`, Evaluasi & Saran Bisnis `#insights` |
| Pengelolaan | Katalog Produk `#catalog`, Kelola Acara `#events`, Peserta Acara `#participants` |
| Pelaporan | Laporan Penjualan `#reports`, Kualitas Data `#quality` |
| Akun | Keluar |

The server's existing session check guards the operations routes. Standalone uses a single configured admin and in-memory 30-minute sessions. Production requires the HTTPS reverse proxy and private snapshot provisioning described in [Standalone deployment](STANDALONE_DEPLOYMENT.md). Profile and role delegation depend on the shared authentication design.

## Operational read interface

The standalone gateway reserves GET `/__kalerose/operations/events` and GET `/__kalerose/operations/participants`. An unauthenticated request receives 401. With a session, the gateway returns 503 until a provider is approved. Other methods receive 405 after authorization. The UI offers retry for unavailable and failed reads, plus a distinct empty state for successful responses with zero rows.

Backend main at `340d42e0dd848f1ee483578f43b246cfc028dd6b` defines GET `/api/v1/events` and admin GET `/api/v1/events/participants`. Both controllers return `{ status: "success", data: [...] }` with no pagination. The event service maps event date and schedule, supported categories, price and quota fields. The participant service maps registration, ticket quantity and Paid/Pending/Failed and rejects unknown event IDs. The event table derives capacity from quota fields. This revision lacks a lifecycle status and cancellation endpoint. The participant table derives ticket totals from the filtered, validated results.

That revision also exposes event POST/PUT/DELETE, public participant registration, admin payment PUT and participant DELETE. Before enabling any writes, verify the staging origin, server-side role enforcement, date and schedule semantics, capacity updates, concurrent registrations and the cascading effect of deleting an event. Agree on PII access and CSV export scope. Review the JWT/session bridge and sign-out behavior with the backend owner. Browser callers use the standalone session only.

Historical reports, BI and catalog use the same private inputs as the standalone release. Operational data does not enter the financial snapshot or report scope.
