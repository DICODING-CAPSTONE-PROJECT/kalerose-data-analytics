# Florist Analytics Dashboard — Portfolio Showcase

## Project description

I contributed to a Data Science project for a florist that needed to make historical order records easier to review. My work covered extracting and structuring data from source documents, documenting preprocessing and date quality, exploring sales and shipping patterns, and translating the analysis into a validated business intelligence snapshot. I helped build an interactive dashboard with nine views, an explorable catalog, and Excel and PDF reporting.

This portfolio edition demonstrates the workflow using reproducible synthetic data, fictional catalog entries, original illustrations, and a neutral identity. It represents a historical analytics prototype. The demonstration figures describe the generated dataset.

## From source records to dashboard

The project workflow covered extraction, transaction reconstruction, checks for duplicate and missing records, reconciliation of product and shipping amounts, and exploratory analysis by period, product group, order segment, and shipping. Data quality and date provenance informed which records could contribute to period analysis. The business intelligence layer summarizes those results for the interface while preserving the distinction between recorded order value and payment verification.

The public edition keeps the React and TypeScript views, Recharts, Tailwind, Vite, ExcelJS, and jsPDF. It loads two validated JSON snapshots and reference illustrations from the static site. Browser exports use the same synthetic BI snapshot and carry a synthetic-data label. Development and protected standalone modes are available through the original application entry and scripts. The dedicated portfolio build selects its own entry, identity, and data transport.

## Publication and reproducibility

The published edition uses **Mode B, synthetic demonstration**. The generator uses an explicit seed and independent sample distributions. It computes financial, product, shipping and date summaries from transient synthetic rows. It writes only aggregate BI, a fictional catalog, an illustration manifest, and original PNGs. Source client records, snapshots, images and identity stay outside the public artifact. No EDA or cleaning needs to run during deployment.

Mode A, approved public aggregates, would require explicit approval of fields, granularity, provenance and any identity or assets to be published. The current portfolio build accepts synthetic data and does not offer a switch to approved aggregates. Protected-portal permissions apply to that portal.

To regenerate for review from the repository root, run `python3 scripts/generate_portfolio_snapshot.py`. Check the resulting diff before staging. Cloudflare builds from the reviewed files in `dashboard/react/portfolio/`. The build validates the schemas, reconciles BI totals, and checks the referenced image manifest.

## Cloudflare Pages Free

The Git repository remains private. Files in the Pages output are publicly accessible. A repository maintainer must authorize the Cloudflare GitHub app for the selected repository before connecting it. Connect after reviewing the public artifact and use branch controls to scope builds to the portfolio branch.

1. In Cloudflare, open **Workers & Pages**, create a **Pages** project, and choose **Import an existing Git repository**. Select the existing private team repository.
2. Set the production branch to `release/portfolio-showcase-v1` and disable unnecessary preview branch deployments. Choose the v3 build image.
3. Set root to `dashboard/react`, build command to `npm ci && npm run build:portfolio`, and output to `dist`. Optionally set `SKIP_DEPENDENCY_INSTALL=1` to avoid a separate install step. The v3 Node default is compatible. No runtime environment variables or secrets are required.
4. Before approving the live build, verify the exact branch and commit. After deployment, verify the `pages.dev` URL, load `/#catalog` directly and refresh it, and check the disclosure, images and exports in a clean browser profile.

Pages supports the app's existing hash routes. The Free plan permits 500 builds per month, one concurrent build, up to 20,000 files per site and 25 MiB per asset. Builds time out at 20 minutes. [GitHub integration](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/) · [Build image](https://developers.cloudflare.com/pages/configuration/build-image/) · [Serving Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)

## Known limitations

The demo has a fixed observation window and fictional records. The report view supports monthly and yearly selection within available periods. Forecasting, statistical inference on synthetic shipping records, payment verification and operational data updates are outside the demo. The same-origin public snapshot has a small asset footprint. ExcelJS downloads lazily when a visitor exports an Excel workbook.
