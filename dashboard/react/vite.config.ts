import { kaleroseCatalogLocal } from "./plugins/kalerose-catalog-local";
import { kaleroseBILocal } from "./plugins/kalerose-bi-local";
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [kaleroseBILocal(), kaleroseCatalogLocal(), react(), tailwindcss()],
  server: {
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/data/{raw,interim,processed}/**', '**/reports/**', '**/.local-backups/**', '**/dashboard/data/**', '**/sales_summary.json*', '**/sales_dashboard.json'],
    },
  },
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
});
