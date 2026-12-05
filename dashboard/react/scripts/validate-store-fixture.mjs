import assert from "node:assert/strict";
import { createServer } from "vite";

const vite = await createServer({ configFile: false, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, ws: false, watch: null } });
try {
  const { createFixture } = await vite.ssrLoadModule("/components/ui/store/fixture.ts");
  const { emptyDraft, quoteOrder, summarize } = await vite.ssrLoadModule("/components/ui/store/model.ts");
  const fixture = createFixture();
  const products = fixture.read().products;
  const preset = products.find(product => product.id === "DEMO-FRESH");
  const line = { productId: preset.id, variantId: "regular", quantity: 2, custom: null, reason: "" };
  const draft = { ...emptyDraft(), fulfillment: "Kirim", shipping: 10000, discount: 5000, discountReason: "Latihan", method: "QRIS",
    lines: [line, { productId: "DEMO-ADDON", variantId: "", quantity: 1, custom: null, reason: "" },
      { productId: "DEMO-SPECIAL", variantId: "", quantity: 1, custom: 75000, reason: "Latihan harga khusus" }] };
  const quote = quoteOrder(draft, products);
  assert.deepEqual([quote.subtotal, quote.addOns, quote.total], [380000, 5000, 385000]);
  for (const [change, error] of [
    [{ date: "2024-02-30" }, /tanggal/],
    [{ shipping: -1 }, /Ongkir/],
    [{ discount: 999999 }, /Diskon/],
    [{ method: "invalid" }, /pembayaran/],
    [{ payment: "paid" }, /referensi/],
    [{ payment: "paid", method: "Tunai", cash: 100 }, /cukup/],
    [{ lines: [{ ...line, variantId: "wrong" }] }, /varian/],
    [{ lines: [{ ...line, quantity: 0 }] }, /Jumlah/],
    [{ lines: [{ ...line, quantity: 1.5 }] }, /Jumlah/],
    [{ lines: [{ ...line, productId: "unknown" }] }, /tersedia/],
    [{ lines: [{ ...draft.lines[2], custom: 0 }] }, /khusus/],
  ]) assert.throws(() => quoteOrder({ ...draft, ...change }, products), error);
  assert.throws(() => fixture.saveProduct({ ...preset, price: -1 }), /Harga/);
  assert.throws(() => fixture.saveProduct({ ...preset, variants: [{ id: "1", name: "A" }, { id: "2", name: "a" }] }), /varian/);
  assert.throws(() => fixture.saveOrder(draft, "atomic", { ...quote, total: 1 }), /Harga berubah/);
  assert.equal(fixture.read().orders.length, 0);
  const saved = fixture.saveOrder(draft, "atomic", quote);
  assert.equal(fixture.saveOrder(draft, "atomic", quote).id, saved.id);
  assert.throws(() => fixture.saveOrder({ ...draft, notes: "Changed" }, "atomic", quote), /sudah dipakai/);
  assert.equal(fixture.read().orders.length, 1);
  assert.deepEqual(summarize(fixture.read().orders), { count: 1, recorded: 385000, paid: 0, outstanding: 385000,
    average: 385000, product: 375000, addOns: 5000, shipping: 10000, discount: 5000 });
  fixture.confirmPayment(saved.id, "fixture-reference", 0);
  assert.equal(summarize(fixture.read().orders).paid, 385000);
  assert.throws(() => fixture.cancel(saved.id, "No refund"), /belum dibayar/);
  const single = { ...emptyDraft(), lines: [line] };
  const cancelled = fixture.saveOrder(single, "second", quoteOrder(single, products));
  fixture.cancel(cancelled.id, "Latihan");
  assert.equal(summarize(fixture.read().orders).count, 1);
  const cash = { ...single, payment: "paid", cash: 350000 };
  const cashOrder = fixture.saveOrder(cash, "cash", quoteOrder(cash, products));
  assert.equal(cashOrder.change, 50000);
  const added = fixture.saveProduct({ ...preset, id: "", name: "Fixture new", price: 222000 });
  assert.equal(fixture.read().products.length, products.length + 1);
  const renamed = fixture.saveProduct({ ...preset, name: "Fixture renamed", price: 250000 });
  fixture.saveProduct({ ...renamed, publication: "archived" });
  assert.throws(() => fixture.saveOrder(single, "third", quoteOrder(single, products)), /tersedia/);
  assert.equal(fixture.read().orders.find(order => order.id === saved.id).items[0].name, preset.name);
  assert.equal(fixture.read().orders.find(order => order.id === saved.id).items[0].unit, preset.price);
  assert.notEqual(added.id, preset.id);
  assert.equal(createFixture().read().orders.length, 0);
  console.log("PASS isolated store contract: validation, atomic failure, idempotency, fulfillment, price snapshots, payments, cancellation and reconciliation");
} finally {
  await vite.close();
}
