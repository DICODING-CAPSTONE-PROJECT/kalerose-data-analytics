# Dashboard React Kalerose

Frontend lokal dengan React, Vite, TypeScript, Tailwind CSS 4 dan Lucide. Gunakan Node.js 22.12+ dan npm.

Dari root Kalerose-Data-Science:

```bash
cd dashboard/react
npm ci
npm run dev
```

Buka URL yang dicetak Vite, biasanya http://localhost:5173. Gunakan `npm run build` untuk memeriksa tipe dan membuat build produksi lokal.

## Struktur dan integrasi

- `components/ui/dashboard-with-collapsible-sidebar.tsx` mengekspor komponen `Example`. `demo.tsx` menjadi entry demo.
- `styles.css` memuat Tailwind dan token tema terang/gelap. Alias `@/` menunjuk ke root frontend pada TypeScript dan Vite.
- `components.json` mengarahkan CLI shadcn ke `@/components/ui` dan `styles.css`. Folder UI menyatukan lokasi komponen dan menjaga jalur impor demo serta keluaran CLI konsisten.
- Untuk menambah komponen shadcn, jalankan misalnya `npx shadcn@latest add button` di folder frontend. Projek ini telah dikonfigurasi. Untuk proyek Vite baru, pilih template `react-ts`, instal `tailwindcss` dan `@tailwindcss/vite`, aktifkan plugin Vite dan `@import "tailwindcss"` pada CSS, atur alias, lalu jalankan `npx shadcn@latest init`. Gunakan [panduan Vite shadcn](https://ui.shadcn.com/docs/installation/vite) dan [panduan Tailwind Vite](https://tailwindcss.com/docs/installation/using-vite).
- `data/baseline.json` adalah salinan metadata audit proyek saat paket ini dibuat. Dashboard hanya membacanya. Status kandidat tetap kandidat dan KPI penjualan belum tersedia.
- Palet brand dari referensi pengguna memakai hitam #000000, putih #FFFFFF, marun #800000, dan hijau #1B4332. Mode gelap menggunakan turunan warna untuk keterbacaan. Logo asli tersedia di `assets/kalerose-logo.png`.
