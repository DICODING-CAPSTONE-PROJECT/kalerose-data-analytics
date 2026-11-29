import { kaleroseCatalogLocal } from "./plugins/kalerose-catalog-local";
import { kaleroseBILocal } from "./plugins/kalerose-bi-local";
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const root = fileURLToPath(new URL(".", import.meta.url));
  const source = process.env.VITE_DATA_SOURCE ?? loadEnv(mode, root).VITE_DATA_SOURCE;
  const localPlugins = source === undefined || source === "local"
    ? [kaleroseBILocal(), kaleroseCatalogLocal()] : [];
  return {
    plugins: [...localPlugins, react(), tailwindcss()],
    server: {
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/data/{raw,interim,processed}/**', '**/reports/**', '**/.local-backups/**', '**/dashboard/data/**', '**/sales_summary.json*', '**/sales_dashboard.json'],
      },
    },
    resolve: { alias: { '@': root } },
  };
});
