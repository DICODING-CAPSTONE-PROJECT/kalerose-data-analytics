import { fixtureProducts, quoteOrder, validateProduct, type Audit, type Draft, type Order, type Product, type Quote } from "./model";

export interface StoreState { products: Product[]; orders: Order[]; audit: Audit[]; syncedAt: string }
export interface StoreAdapter {
  read(): StoreState;
  saveProduct(product: Product): Product;
  saveOrder(draft: Draft, idempotencyKey: string, expectedQuote: Quote): Order;
  cancel(id: string, reason: string): void;
  confirmPayment(id: string, reference: string, cashReceived: number): void;
}

export function createFixture(): StoreAdapter {
  let state: StoreState = { products: fixtureProducts(), orders: [], audit: [], syncedAt: new Date().toISOString() };
  const requests = new Map<string, string>();
  function update(patch: Partial<StoreState>, action: string, target: string, reason?: string) {
    const time = new Date().toISOString();
    state = { ...state, ...patch, syncedAt: time, audit: [{ action, target, time, reason }, ...state.audit] };
  }
  return {
    read: () => structuredClone(state),
    saveProduct(product) {
      validateProduct(product);
      const time = new Date().toISOString();
      const old = state.products.find(row => row.id === product.id);
      if (old?.publication === "archived") throw new Error("Produk yang telah diarsipkan tidak bisa diubah.");
      if (product.id && !old) throw new Error("Produk sudah tidak tersedia pada sesi simulasi ini.");
      const next = { ...structuredClone(product), id: old?.id ?? "DEMO-" + crypto.randomUUID(), created: old?.created ?? time, updated: time };
      const products = old ? state.products.map(row => row.id === next.id ? next : row) : [...state.products, next];
      update({ products }, next.publication === "archived" ? "Arsip produk" : old ? "Ubah produk" : "Tambah produk", next.id);
      return structuredClone(next);
    },
    saveOrder(draft, key, expectedQuote) {
      if (!key.trim()) throw new Error("Identitas permintaan tidak tersedia.");
      const previous = state.orders.find(order => order.key === key);
      const payload = JSON.stringify(draft);
      if (previous) {
        if (requests.get(key) !== payload) throw new Error("Identitas permintaan sudah dipakai untuk pesanan lain.");
        return structuredClone(previous);
      }
      const quote = quoteOrder(draft, state.products);
      if (JSON.stringify(quote) !== JSON.stringify(expectedQuote)) throw new Error("Harga berubah. Periksa kembali pesanan sebelum menyimpan.");
      const { lines: _lines, ...fields } = draft;
      const order: Order = { ...fields, ...quote, id: "SIM-" + String(state.orders.length + 1).padStart(5, "0"), key,
        status: "active", admin: "Admin simulasi", created: new Date().toISOString() };
      requests.set(key, payload);
      update({ orders: [order, ...state.orders] }, "Simpan pesanan", order.id);
      return structuredClone(order);
    },
    confirmPayment(id, reference, cashReceived) {
      const order = state.orders.find(row => row.id === id);
      if (!order || order.status !== "active" || order.payment !== "pending") throw new Error("Pesanan ini tidak dapat dikonfirmasi.");
      const cash = order.method === "Tunai";
      if (cash ? !Number.isSafeInteger(cashReceived) || cashReceived < order.total || cashReceived > 2_147_483_647 : !reference.trim()) {
        throw new Error(cash ? "Masukkan uang diterima yang cukup." : "Masukkan referensi pembayaran.");
      }
      const next: Order = { ...order, payment: "paid", cash: cash ? cashReceived : 0,
        change: cash ? cashReceived - order.total : null, paymentReference: reference.trim() };
      update({ orders: state.orders.map(row => row.id === id ? next : row) }, "Konfirmasi pembayaran", id);
    },
    cancel(id, reason) {
      const order = state.orders.find(row => row.id === id);
      if (!order || order.status !== "active" || order.payment === "paid" || !reason.trim()) {
        throw new Error("Pembatalan simulasi hanya berlaku untuk pesanan aktif yang belum dibayar dan memerlukan alasan.");
      }
      const next = { ...order, status: "cancelled" as const, cancelReason: reason.trim() };
      update({ orders: state.orders.map(row => row.id === id ? next : row) }, "Batalkan pesanan", id, next.cancelReason);
    },
  };
}
