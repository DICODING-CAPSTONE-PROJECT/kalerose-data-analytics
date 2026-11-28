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
