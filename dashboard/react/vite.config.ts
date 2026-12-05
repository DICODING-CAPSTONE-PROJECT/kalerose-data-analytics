import { portfolioBuild } from "./plugins/portfolio-build";
import { resolve } from "node:path";
import { kaleroseCatalogLocal } from "./plugins/kalerose-catalog-local";
import { kaleroseBILocal } from "./plugins/kalerose-bi-local";
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const root = fileURLToPath(new URL(".", import.meta.url));
  const source = process.env.VITE_DATA_SOURCE ?? loadEnv(mode, root).VITE_DATA_SOURCE;
  const portfolio = mode === "portfolio";
  const localPlugins = !portfolio && (source === undefined || source === "local")
    ? [kaleroseBILocal(), kaleroseCatalogLocal()] : [];
  return {
    plugins: [...localPlugins, react(), tailwindcss(), ...(portfolio ? [portfolioBuild(root)] : [])],
    publicDir: portfolio ? false : undefined,
    build: portfolio ? { sourcemap: false, emptyOutDir: true, assetsInlineLimit: 0 } : undefined,
    server: {
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/data/{raw,interim,processed}/**', '**/reports/**', '**/.local-backups/**', '**/dashboard/data/**', '**/sales_summary.json*', '**/sales_dashboard.json'],
      },
    },
    resolve: {
      alias: [
        ...(portfolio ? [
          { find: "@/demo", replacement: resolve(root, "portfolio-app.tsx") },
          { find: "@/data/baseline.json", replacement: resolve(root, "portfolio/inventory.json") },
          { find: /^@\/assets\/kalerose-logo(?:-cropped)?\.png$/, replacement: resolve(root, "portfolio/mark.png") },
        ] : []),
        { find: "@", replacement: root },
      ],
    },
  };
});
