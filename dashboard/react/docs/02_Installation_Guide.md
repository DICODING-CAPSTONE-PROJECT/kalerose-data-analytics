# KALEROSE — Installation Guide

## Requirements

- Python 3.12
- Node.js 20.19.x atau 22.12+ sesuai package.json (gunakan 22.12+ untuk onboarding)
- npm
- VS Code or equivalent editor

## Python Environment

From the project root:

    python3 -m venv .venv
    source .venv/bin/activate
    python -m pip install -r requirements.txt

Review notebook dependencies before rerunning analysis.
Do not overwrite the validated analytical baseline
without creating a separate version.

## Dashboard Installation

    cd dashboard/react
    npm ci

Create the local environment configuration if needed:

    cp -n .env.example .env

Use VITE_DATA_SOURCE=local.

Do not put database credentials or private API secrets
in VITE-prefixed environment variables.

## Run Local Dashboard

    npm run dev -- --host 127.0.0.1 --port 5174 --strictPort

Open:

    http://127.0.0.1:5174/

## Build Validation

    npm run build

A successful build confirms compilation.
It does not authorize production deployment.

## Local Data Requirement

The BI dataset must remain at:

    data/processed/analytics/business_intelligence_v1.json

The current local data endpoint requires the Vite
development server.

Do not expose the development server publicly.

## Authorized data distribution

Team members obtain the aggregate BI file through an approved private channel. The file is required for local analytics and report generation. Source-only builds and type checks work without it. See the dashboard README for paths and startup instructions.

## Katalog dan QA rilis

Jalankan dari root proyek dengan virtual environment aktif. Dapatkan ZIP katalog, agregat BI dan baseline QA melalui kanal privat tim. Lihat panduan katalog untuk jalur snapshot dan cara memuat ulang dari dasbor.

```sh
python scripts/sync_catalog.py --source "/path/to/kalerose-catalog-extraction-main.zip"
python scripts/validate_release.py --baseline reports/release/baseline.json --catalog-source "/path/to/kalerose-catalog-extraction-main.zip"
```

JSON baseline berisi `transaction_sha256`, `bi_sha256`, metrik `sales`, `catalog_revision`, `catalog_counts`, dan peta `missing_prices` dari audit privat. Suite menulis hasil JSON dan log ke `reports/release/`. Gunakan `KALEROSE_CATALOG_TEST_SOURCE` jika ZIP privat berada di luar Downloads.

Notebook interaktif memakai kernel `.venv` dengan `ipykernel`. Jika antarmuka notebook yang dipakai memerlukan `nbformat` atau JupyterLab, instal sebagai alat kerja tambahan. Snapshot rilis dan pemeriksaan otomatis tidak menjalankan ulang notebook sumber.
