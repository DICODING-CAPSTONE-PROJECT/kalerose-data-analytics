# KALEROSE Active Admin V3

The approved V2 standalone server still serves authenticated historical BI, catalog, and photos. Manajemen Produk retains the original catalog tabs and use of Naura's IDs. Kasir and Riwayat Transaksi are additional hash routes. The previous eleven primary routes and onboarding remain available.

## Local review

1. Build with `VITE_DATA_SOURCE=standalone npm run build -- --mode store-review`.
2. Start the existing standalone process with its private snapshot configuration and `KALEROSE_STORE_REVIEW=1`. The configured HTTPS origin must use localhost or 127.0.0.1. Use a loopback proxy for browser review.
3. Sign in with the local review account. The visible Simulasi lokal panel indicates the workspace is enabled. Reload or log out to reset.

The standard standalone build omits the fixture workspace. The standalone review capability endpoint requires a valid admin session, the runtime opt-in, and a loopback origin. The fixture adapter stores all operational state in memory inside a single signed-in browser session. It makes no write requests and uses no durable browser storage. Use synthetic identities, prices, and upload assets when exercising the workflow. The Money Bouquet estimate reuses the protected catalog rate logic. Candidate add-on records need business confirmation, so the exercise uses an explicit synthetic add-on.

## Draft contracts for team review

| Concern | Current backend surface | Proposed integration |
| --- | --- | --- |
| Products | GET/POST/PUT/DELETE `/api/v1/products`, PUT `/:id/stock` | Preserve source IDs and provenance. Version product entries with nullable price and type, variants, publication, manual availability, and archive. Keep archive independent from legacy physical deletion. |
| Product photos | Single `image_url` | Authorized asset create/finalize/delete and gallery list/reorder. Authorize storage writes server-side, validate signature, dimensions and size with strict decoding, and mint opaque object names. Define visibility, signed reads, and cleanup of incomplete uploads. |
| Orders and items | `POST /api/v1/dashboard/sales` creates one aggregate line inside a SQL transaction | Proposed POST `/api/v1/orders` takes item references, quantities, approved custom-price reasons, payment metadata and destination, plus idempotency key. Derive integer IDR amounts from authoritative records, verify price/availability and caller capabilities, and assign order number and snapshots in one transaction. Reuse saved response for the same actor/key/payload and reject conflicts. |
| History and receipt | Dashboard orders list supports page, limit and filters | Operational scope, pagination, authorized PII, and saved order detail with lines, payment status, method and immutable price snapshot. Use saved detail for render, PDF and reprint. |
| Payments and correction | Legacy order status includes both payment and lifecycle concepts | Separate transitions, verified payment references and timestamps, explicit rights, concurrent revision checks, auditable cancellation and reviewed refund/correction semantics. |
| Analytics and audit | Dashboard endpoints report legacy status-based totals | Version separate historical and operational scopes. Combine only compatible definitions using deduplicated source IDs. Recompute combined nonlinear metrics from adequate source statistics. Exclude event income. Protect detailed audit records and participant/customer information. |
| Auth and sync | Standalone cookie and upstream JWT | Decide session and role bridge, server checks by operation, origin/CSRF, rate policy, access log redaction and sync watermark. Invalidate/refetch after confirmed writes. Treat refresh and mutation success separately. |

No migration or shared credentials are required for the local review. Live activation depends on a verified staging origin, authorization, agreement on the contracts and reproducible integration tests in the team backend. The repository exports operational reports only in fixture review. The historical report path remains independent and combined official reports remain pending.

Run the domain contract test from `dashboard/react` using `node scripts/validate-store-fixture.mjs`.
