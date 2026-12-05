import { createServer } from "node:http";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { readFile, readdir, realpath } from "node:fs/promises";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const api = "/__kalerose";
const cookieName = "__Host-kalerose";
const ttl = 30 * 60 * 1000;
const digest = /^[a-f0-9]{64}$/;
const derive = promisify(scrypt);
const sessions = new Map();
const mime = {
  ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2",
};

function inside(root, candidate) {
  const path = relative(root, candidate);
  return path === "" || (!isAbsolute(path) && path !== ".." && !path.startsWith(".." + sep));
}

async function checkedRead(root, path) {
  const target = resolve(root, path);
  if (!inside(root, target) || await realpath(target) !== target) throw new Error("Invalid file location");
  return readFile(target);
}

async function configure() {
  const origin = new URL(process.env.KALEROSE_ORIGIN ?? "");
  const email = process.env.KALEROSE_ADMIN_EMAIL?.trim().toLowerCase();
  const [salt, hash, ...extra] = (process.env.KALEROSE_ADMIN_SCRYPT ?? "").split(":");
  const dataPath = process.env.KALEROSE_PRIVATE_DIR;
  const port = Number(process.env.PORT ?? 8080);
  if (origin.protocol !== "https:" || origin.origin !== process.env.KALEROSE_ORIGIN ||
      !email || !/^[^\s@]+@[^\s@]+$/.test(email) ||
      !digest.test(salt) || !digest.test(hash) || extra.length ||
      !dataPath || !isAbsolute(dataPath) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Invalid standalone configuration");
  }
  const app = fileURLToPath(new URL("../", import.meta.url));
  const dist = await realpath(resolve(app, "dist"));
  const data = await realpath(dataPath);
  if (inside(app, data) || inside(data, app) || inside(dist, data) || inside(data, dist)) {
    throw new Error("Keep private data outside the application tree");
  }

  const index = await checkedRead(dist, "index.html");
  const assets = new Map();
  for (const name of await readdir(resolve(dist, "assets"))) {
    if (/^[\w.-]+$/.test(name) && Object.hasOwn(mime, extname(name))) {
      assets.set("/assets/" + name, await checkedRead(dist, "assets/" + name));
    }
  }

  const bi = await checkedRead(data, "business_intelligence_v1.json");
  const snapshot = (await checkedRead(data, "catalog/active")).toString("ascii").trim();
  if (!digest.test(snapshot)) throw new Error("Invalid active catalog pointer");
  const root = "catalog/snapshots/" + snapshot;
  const catalog = await checkedRead(data, root + "/catalog_dashboard_v1.json");
  const { images } = JSON.parse(await checkedRead(data, root + "/catalog_source_manifest.json"));
  if (!images || JSON.parse(catalog).metadata.snapshot !== snapshot) throw new Error("Invalid catalog snapshot");
  JSON.parse(bi);
  const photos = new Map();
  for (const [image, hash] of Object.entries(images)) {
    if (!/^(fresh|artificial|special|money)\/[a-z0-9_]+\.jpg$/.test(image) || !digest.test(hash)) {
      throw new Error("Invalid catalog image manifest");
    }
    const file = root + "/images/" + image;
    if (createHash("sha256").update(await checkedRead(data, file)).digest("hex") !== hash) {
      throw new Error("Catalog image checksum mismatch");
    }
    photos.set(api + "/catalog/images/" + snapshot + "/" + image, file);
  }
  return { origin, email, salt: Buffer.from(salt, "hex"), hash: Buffer.from(hash, "hex"),
    port, data, index, assets, bi, catalog, photos };
}

function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type });
  res.end(body);
}

async function readCredentials(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  try {
    const input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (typeof input?.email === "string" && typeof input.password === "string" &&
        input.password.length > 0 && input.password.length <= 512) return input;
  } catch {
    return null;
  }
  return null;
}

function sessionCookie(value, age) {
  return `${cookieName}=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`;
}

function createHandler(config) {
  let nextLogin = 0;
  let checkingPassword = false;
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Strict-Transport-Security", "max-age=31536000");
    res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://images.unsplash.com; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'");
    const path = req.url?.split("?")[0];
    const { method } = req;
    const now = Date.now();

    if (req.headers.host !== config.origin.host) return send(res, 421);
    if (path === "/") return method === "GET" ? send(res, 200, config.index, "text/html; charset=utf-8") : send(res, 405);
    const asset = config.assets.get(path);
    if (asset && method === "GET") return send(res, 200, asset, mime[extname(path)]);
    if (!path?.startsWith(api + "/")) return send(res, 404);
    if (req.headers["sec-fetch-site"] && !["same-origin", "none"].includes(req.headers["sec-fetch-site"])) return send(res, 403);
    if (method === "POST" && req.headers.origin !== config.origin.origin) return send(res, 403);

    const token = req.headers.cookie?.split(";").map(part => part.trim())
      .find(part => part.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
    for (const [key, expiration] of sessions) {
      if (expiration <= now) sessions.delete(key);
    }

    if (path === api + "/login" && method === "POST") {
      if (checkingPassword || now < nextLogin || sessions.size >= 100) return send(res, 429);
      if (req.headers["content-type"] !== "application/json") return send(res, 415);
      const size = Number(req.headers["content-length"]);
      if (!Number.isInteger(size) || size < 1 || size > 4096) return send(res, 413);
      const input = await readCredentials(req);
      if (!input) return send(res, 400);
      if (checkingPassword || Date.now() < nextLogin) return send(res, 429);
      checkingPassword = true;
      nextLogin = Date.now() + 1500;
      try {
        const actual = await derive(input.password, config.salt, 32, { N: 131072, maxmem: 160 * 1024 * 1024 });
        const matched = timingSafeEqual(actual, config.hash);
        if (!matched || input.email.trim().toLowerCase() !== config.email) return send(res, 401);
        sessions.delete(token);
        const replacement = randomBytes(32).toString("hex");
        sessions.set(replacement, Date.now() + ttl);
        res.setHeader("Set-Cookie", sessionCookie(replacement, ttl / 1000));
        return send(res, 204);
      } finally {
        checkingPassword = false;
      }
    }

    if (path === api + "/logout" && method === "POST") {
      sessions.delete(token);
      res.setHeader("Set-Cookie", sessionCookie("", 0));
      return send(res, 204);
    }
    if (!sessions.has(token)) return send(res, 401);
    if (method !== "GET") return send(res, 405);
    if (path === api + "/session") return send(res, 200, JSON.stringify({ expiresAt: sessions.get(token) }));
    if (path === api + "/bi") return send(res, 200, config.bi);
    if (path === api + "/catalog") return send(res, 200, config.catalog);
    if (path === api + "/operations/store-review") {
      const enabled = process.env.KALEROSE_STORE_REVIEW === "1"
        && ["localhost", "127.0.0.1"].includes(config.origin.hostname);
      return send(res, enabled ? 204 : 404);
    }
    if (path === api + "/operations/events" || path === api + "/operations/participants") {
      return send(res, 503, JSON.stringify({ code: "OPERATIONS_PROVIDER_UNAVAILABLE" }));
    }
    const photo = config.photos.get(path);
    if (photo) return send(res, 200, await checkedRead(config.data, photo), "image/jpeg");
    return send(res, 404);
  };
}

try {
  const config = await configure();
  const handler = createHandler(config);
  const server = createServer({ requestTimeout: 15_000, headersTimeout: 10_000 }, (req, res) => {
    handler(req, res).catch(() => res.headersSent ? res.destroy() : send(res, 500));
  });
  server.on("error", () => {
    console.error("Standalone server failed to listen.");
    process.exitCode = 1;
  });
  server.listen(config.port, "127.0.0.1", () => console.log("Standalone dashboard listening on loopback."));
} catch {
  console.error("Standalone startup failed. Check HTTPS origin, credential digest, build and private snapshot provisioning.");
  process.exitCode = 1;
}
