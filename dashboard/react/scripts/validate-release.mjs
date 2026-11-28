import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const vite = await createServer({
  root, configFile: false, appType: "custom",
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
});

const json = async path => JSON.parse(await readFile(path, "utf8"));
const results = [];
try {
  const { validateBusinessIntelligence } = await vite.ssrLoadModule("/services/business-intelligence.validator.ts");
  const { validateCatalog } = await vite.ssrLoadModule("/services/catalog.validator.ts");
  const checks = [
    ["BI", process.argv[2], data => validateBusinessIntelligence(data).valid, {
      "missing temporal": d => delete d.temporal,
      "wrong numeric type": d => d.financial_summary.total_transactions = "many",
      "financial mismatch": d => d.financial_summary.recorded_order_amount++,
      "negative value": d => d.financial_summary.recorded_product_amount = -1,
      "duplicate month": d => d.temporal.monthly_performance.push(d.temporal.monthly_performance[0]),
      "invalid p-value": d => d.shipping.correlations[0].p_value_holm = 10,
      "duplicate segment": d => d.order_segments.push(d.order_segments[0]),
    }],
    ["CAT", process.argv[3], validateCatalog, {
      "missing metadata": d => delete d.metadata,
      "duplicate ID": d => d.products.push(d.products[0]),
      "wrong image type": d => d.products[0].image_path = "image.pdf",
      "missing price converted to zero": d => d.products.find(p => p.price_idr === null).price_idr = 0,
      "overlapping rate tiers": d => d.money_rates[1].min_units = d.money_rates[0].min_units,
      "missing business rule": d => d.rules = [],
    }],
  ];
  for (const [kind, path, validate, mutations] of checks) {
    if (!path) continue;
    const data = await json(path);
    const fixtures = [["valid source", data, true], ...Object.entries(mutations).map(([name, mutate]) => {
      const fixture = structuredClone(data);
      mutate(fixture);
      return [name, fixture, false];
    })];
    for (const [index, [description, fixture, expected]] of fixtures.entries()) {
      const actual = validate(fixture);
      results.push({ id: `SCHEMA-${kind}-${index + 1}`, category: "runtime schema", description,
        expected, actual, status: actual === expected ? "PASS" : "FAIL", evidence: path });
    }
  }
} finally {
  await vite.close();
}
console.log(JSON.stringify(results));
assert.ok(results.length);
