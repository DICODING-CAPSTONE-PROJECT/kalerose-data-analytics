import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";
import { validateBusinessIntelligence } from "../services/business-intelligence.validator";
import { portfolioImagePath, validateCatalog } from "../services/catalog.validator";

export function portfolioBuild(root: string): Plugin {
  function read(name: string) {
    return readFileSync(resolve(root, "portfolio", name));
  }
  function sha(bytes: Uint8Array) {
    return createHash("sha256").update(bytes).digest("hex");
  }
  return {
    name: "portfolio-build",
    transformIndexHtml(html) {
      return html.replace(/<title>[^<]+<\/title>/, "<title>Florist Analytics Demo</title>");
    },
    buildStart() {
      const bi = read("bi.json");
      const catalog = read("catalog.json");
      const manifest = read("images.json");
      const analytics = validateBusinessIntelligence(JSON.parse(bi.toString()), true);
      if (!analytics.valid) this.error(analytics.errors.join("\n"));
      const products: unknown = JSON.parse(catalog.toString());
      if (!validateCatalog(products, true)) this.error("Invalid synthetic portfolio catalog.");
      const images = new Set([
        ...products.products.flatMap(product => [product.image_path, ...(product.images ?? []).map(image => image.image_path)]),
        ...products.money_gallery.map(image => image.image_path),
      ]);
      const hashes: Record<string, string> = JSON.parse(manifest.toString());
      if (sha(manifest) !== products.metadata.manifest_sha256 || Object.keys(hashes).length !== images.size) {
        this.error("Portfolio image manifest does not match the catalog.");
      }
      for (const path of images) {
        if (!portfolioImagePath.test(path) || !Object.hasOwn(hashes, path)) this.error("Unlisted portfolio image.");
        const bytes = read("images/" + path);
        if (sha(bytes) !== hashes[path]) this.error("Portfolio illustration checksum mismatch.");
        this.emitFile({ type: "asset", fileName: "portfolio-data/images/" + path, source: bytes });
      }
      this.emitFile({ type: "asset", fileName: "portfolio-data/bi.json", source: bi });
      this.emitFile({ type: "asset", fileName: "portfolio-data/catalog.json", source: catalog });
    },
    generateBundle(_options, bundle) {
      for (const [path, item] of Object.entries(bundle)) {
        if (!/^(?:index\.html|assets\/[\w.-]+\.(?:js|css|png)|portfolio-data\/(?:bi\.json|catalog\.json|images\/[a-f0-9]{64}\/(?:fresh|artificial|special|money)\/[a-z0-9_]+\.png))$/.test(path)) {
          this.error("Unexpected portfolio output: " + path);
        }
        const content = item.type === "chunk" ? item.code : typeof item.source === "string" ? item.source : "";
        if (/__kalerose|Kalerose Florist|Catalogue Fresh Flower|\.env\.local|\/Users\//i.test(content) ||
            /kalerose/i.test(path)) {
          this.error("Private project marker in " + path);
        }
        if (path.startsWith("assets/") && path.endsWith(".png") && !path.startsWith("assets/mark-")) {
          this.error("Unapproved branding asset: " + path);
        }
      }
    },
  };
}
