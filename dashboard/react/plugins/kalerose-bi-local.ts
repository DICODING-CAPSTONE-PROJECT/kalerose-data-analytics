import type { Plugin } from "vite";
import { readFile, realpath } from "node:fs/promises";
import { resolve } from "node:path";

import {
  validateBusinessIntelligence
} from "../services/business-intelligence.validator";

export function kaleroseBILocal(): Plugin {

  return {
    name: "kalerose-bi-local",
    apply: "serve",

    configureServer(server) {

      const source = resolve(
        server.config.root,
        "../../data/processed/analytics",
        "business_intelligence_v1.json"
      );

      server.middlewares.use(
        "/__kalerose/bi",
        async (req, res) => {

          res.setHeader(
            "Content-Type",
            "application/json; charset=utf-8"
          );

          if (req.url?.split("?")[0] !== "/") {
            res.statusCode = 404;
            return res.end();
          }

          res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
          res.setHeader(
            "Cache-Control",
            "no-store"
          );

          res.setHeader(
            "X-Content-Type-Options",
            "nosniff"
          );

          const reply = (
            status: number,
            body: unknown
          ) => {
            res.statusCode = status;
            res.end(JSON.stringify(body));
          };

          const remote =
            req.socket.remoteAddress;

          const loopback = new Set([
            "127.0.0.1",
            "::1",
            "::ffff:127.0.0.1"
          ]);

          const host = req.headers.host || "";

          const localHost =
            /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i
              .test(host);

          if (
            !remote ||
            !loopback.has(remote) ||
            !localHost
          ) {
            reply(403, {
              error: "Local access only"
            });
            return;
          }

          if (req.method !== "GET") {
            res.setHeader("Allow", "GET");
            reply(405, {
              error: "Method not allowed"
            });
            return;
          }

          const origin = req.headers.origin;

          if (
            origin &&
            origin !== `http://${host}` &&
            origin !== `https://${host}`
          ) {
            reply(403, {
              error: "Cross-origin access denied"
            });
            return;
          }

          const site = req.headers["sec-fetch-site"];
          if (site && site !== "same-origin" && site !== "none") {
            reply(403, {
              error: "Cross-site access denied"
            });
            return;
          }

          try {

            const canonicalSource = resolve(
              await realpath(server.config.root),
              "../../data/processed/analytics/business_intelligence_v1.json"
            );
            if (await realpath(source) !== canonicalSource) {
              return reply(403, { error: "BI source location denied" });
            }

            const raw = await readFile(
              source,
              "utf-8"
            );

            const payload: unknown =
              JSON.parse(raw);

            const validation =
              validateBusinessIntelligence(
                payload
              );

            if (!validation.valid) {

              console.error(
                "[Kalerose BI]",
                validation.errors
              );

              reply(422, {
                error: "BI validation failed"
              });

              return;
            }

            reply(200, payload);

          } catch {

            console.error("[Kalerose BI] Unable to read local dataset");

            reply(500, {
              error: "Unable to load BI data"
            });
          }
        }
      );

      console.log(
        "[Kalerose BI] Local endpoint registered"
      );
    }
  };
}
