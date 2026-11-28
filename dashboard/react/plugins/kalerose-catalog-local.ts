import { readFile, realpath } from "node:fs/promises";
import { resolve } from "node:path";
import type { Plugin } from "vite";
import { catalogImagePath, snapshotId, validateCatalog } from "../services/catalog.validator";

const endpoint = "/__kalerose/catalog";
const loopback = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

export function kaleroseCatalogLocal(): Plugin {
  return {
    name: "kalerose-catalog-local",
    apply: "serve",
    configureServer(server) {
      const root = resolve(server.config.root, "../../data/processed/catalog");

      async function read(relative: string) {
        const file = resolve(root, relative);
        const canonicalRoot = resolve(await realpath(server.config.root), "../../data/processed/catalog");
        if (await realpath(file) !== resolve(canonicalRoot, relative)) {
          throw new Error("Unexpected catalog file location");
        }
        return readFile(file);
      }

      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split("?")[0] ?? "";
        if (path !== endpoint && !path.startsWith(endpoint + "/")) return next();
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
        const reply = (status: number, error: string) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify({ error }));
        };

        const host = req.headers.host ?? "";
        const origin = req.headers.origin;
        const site = req.headers["sec-fetch-site"];
        if (!loopback.has(req.socket.remoteAddress ?? "")
          || !/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host)
          || (origin && origin !== `http://${host}` && origin !== `https://${host}`)
          || (site && site !== "same-origin" && site !== "none")) {
          return reply(403, "Akses katalog hanya tersedia dari origin lokal yang sama.");
        }
        if (req.method !== "GET") {
          res.setHeader("Allow", "GET");
          return reply(405, "Metode tidak diizinkan.");
        }

        try {
          if (path === endpoint) {
            const active = (await read("active")).toString("ascii").trim();
            if (!snapshotId.test(active)) return reply(422, "Penanda snapshot tidak valid.");
            const raw = await read(`snapshots/${active}/catalog_dashboard_v1.json`);
            const payload: unknown = JSON.parse(raw.toString("utf-8"));
            if (!validateCatalog(payload) || payload.metadata.snapshot !== active) {
              return reply(422, "Snapshot tidak valid.");
            }
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            return res.end(raw);
          }

          const imageRoute = endpoint + "/images/";
          const match = path.startsWith(imageRoute) && catalogImagePath.exec(path.slice(imageRoute.length));
          if (!match) return reply(404, "Foto katalog tidak tersedia.");
          const [, snapshot, image] = match;
          const { images } = JSON.parse((await read(`snapshots/${snapshot}/catalog_source_manifest.json`)).toString("utf-8"));
          if (!images || !Object.hasOwn(images, image) || !snapshotId.test(images[image])) {
            return reply(404, "Foto katalog tidak tersedia.");
          }
          const bytes = await read(`snapshots/${snapshot}/images/${image}`);
          res.setHeader("Content-Type", "image/jpeg");
          res.setHeader("Cache-Control", "private, max-age=3600, immutable");
          return res.end(bytes);
        } catch (problem) {
          if ((problem as NodeJS.ErrnoException).code === "ENOENT") return reply(404, "Snapshot atau foto katalog belum tersedia.");
          return reply(500, "Data katalog gagal dibaca.");
        }
      });
    },
  };
}
