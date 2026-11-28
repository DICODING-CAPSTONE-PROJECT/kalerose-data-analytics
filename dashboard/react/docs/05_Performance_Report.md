# KALEROSE — Performance Optimization Report

## Implemented Optimizations

- Dynamic import of reporting libraries
- Lazy loading of six analytics modules
- Suspense loading fallback
- Shared Business Intelligence provider

## Main JavaScript Bundle

| Stage | Size (KB) |
|---|---:|
| Initial baseline | 1694.42 |
| Reporting optimization | 1010.00 |
| Analytics lazy loading | 893.57 |

Overall main bundle reduction: approximately 47.27%.

Latest main bundle gzip size: 269.35 KB.

## Validation

TypeScript and Vite build: PASS
Functional navigation tests: PASS

## Remaining Limitations

ExcelJS and the main bundle exceed the default
500 KB chunk warning threshold.

Actual browser loading time has not been benchmarked.
Bundle size reduction is not equivalent to measured
runtime speed improvement.

## Build pre-integration — 28 November 2026

Pengukuran TypeScript dan Vite dari instalasi npm bersih tanpa dataset internal. Waktu yang ditampilkan Vite adalah fase bundling setelah TypeScript.

| Artefak | Ukuran kB | Gzip kB |
|---|---:|---:|
| JavaScript utama | 891,29 | 269,21 |
| JavaScript katalog | 27,86 | 8,33 |
| CSS katalog | 2,73 | 1,04 |
| ExcelJS | 940,20 | 271,33 |
| jsPDF | 390,77 | 128,82 |
| jsPDF AutoTable | 31,42 | 10,03 |

Bundling Vite 5,63 detik pada instalasi terisolasi. TypeScript lulus. Vite tetap memperingatkan chunk utama dan ExcelJS yang melebihi 500 kB. Katalog membatasi pratinjau dan memuat gambar ketika diperlukan. Laporan mengimpor pustaka ekspor saat tindakan terkait digunakan. Waktu pemuatan pengguna belum diukur.
