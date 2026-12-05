export const categories = ["Fresh Flower", "Artificial Flower", "Special Arrangements", "Money Bouquet"] as const;
export const prices = { fixed: "Harga Tetap", adjustable: "Harga Menyesuaikan", request: "By Request", unresolved: "Harga Belum Tersedia" } as const;
export type Product = {
  id: string; name: string; category: typeof categories[number]; description: string; priceType: keyof typeof prices;
  price: number | null; priceNote: string; variants: { id: string; name: string }[]; images: Photo[];
  addOn?: boolean; available: boolean; publication: "draft" | "published" | "archived"; created: string; updated: string;
};
export type Photo = { id: string; url: string; label: string };
export type LineInput = { productId: string; variantId: string; quantity: number; custom: number | null; reason: string };
export type Method = "Tunai" | "QRIS" | "Transfer";
export type Payment = "pending" | "paid";
export type Draft = {
  customer: string; contact: string; date: string; channel: "Toko" | "WhatsApp"; fulfillment: "Ambil sendiri" | "Kirim";
  notes: string; shipping: number; discount: number; discountReason: string; method: Method; payment: Payment;
  cash: number; paymentReference: string; lines: LineInput[];
};
export type Item = { productId: string; name: string; category: Product["category"]; variant: string; quantity: number; unit: number; subtotal: number; reason: string; addOn: boolean };
export type Quote = { items: Item[]; subtotal: number; addOns: number; total: number; change: number | null };
export type Order = Readonly<Omit<Draft, "lines"> & Quote & {
  id: string; created: string; status: "active" | "cancelled"; cancelReason?: string; key: string; admin: string;
}>;
export type Audit = { time: string; action: string; target: string; reason?: string };

export const idr = (amount: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" });
export const today = () => dayFormat.format(new Date());
const validAmount = (amount: number) => Number.isSafeInteger(amount) && amount >= 0 && amount <= 2_147_483_647;

export function validateProduct(product: Product) {
  if (!product.name.trim() || product.name.length > 150 || !categories.includes(product.category)) throw new Error("Isi nama produk hingga 150 karakter dan pilih kategori.");
  if (!Object.hasOwn(prices, product.priceType) || (product.priceType === "fixed" ? product.price === null || !validAmount(product.price) : product.price !== null)) {
    throw new Error("Harga tetap perlu nominal rupiah bulat. Jenis harga lain memakai catatan tanpa nominal tetap.");
  }
  if (product.variants.some(v => !v.id || !v.name.trim()) || new Set(product.variants.map(v => v.name.trim().toLowerCase())).size !== product.variants.length) {
    throw new Error("Setiap varian perlu nama yang berbeda.");
  }
}

export function quoteOrder(draft: Draft, products: Product[]): Quote {
  if (!["Toko", "WhatsApp"].includes(draft.channel) || !["Ambil sendiri", "Kirim"].includes(draft.fulfillment)
    || !["Tunai", "QRIS", "Transfer"].includes(draft.method) || !["paid", "pending"].includes(draft.payment)) {
    throw new Error("Periksa kembali kanal, pengiriman dan cara pembayaran.");
  }
  const date = new Date(draft.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== draft.date || draft.date > today()) {
    throw new Error("Pilih tanggal transaksi yang valid hingga hari ini (WIB).");
  }
  if (draft.customer.length > 100 || draft.contact.length > 40 || draft.notes.length > 500) throw new Error("Periksa batas karakter informasi pesanan.");
  if (![draft.shipping, draft.discount].every(validAmount)) throw new Error("Ongkir dan diskon harus berupa rupiah bulat yang valid.");
  if (draft.fulfillment === "Ambil sendiri" && draft.shipping !== 0) throw new Error("Pesanan ambil sendiri harus memiliki ongkir nol.");
  if (!draft.lines.length) throw new Error("Tambahkan setidaknya satu produk.");
  const items = draft.lines.map(line => {
    const product = products.find(p => p.id === line.productId);
    if (!product || !product.available || product.publication !== "published") throw new Error("Salah satu produk sudah tidak tersedia untuk pesanan.");
    if (!Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > 999) throw new Error("Jumlah setiap produk harus 1–999.");
    const variant = product.variants.find(v => v.id === line.variantId);
    if ((product.variants.length > 0 || line.variantId) && !variant) throw new Error("Pilih varian yang tersedia untuk setiap produk.");
    const unit = product.priceType === "fixed" ? product.price : line.custom;
    if (unit === null || !validAmount(unit) || (product.priceType !== "fixed" && (unit === 0 || !line.reason.trim()))) {
      throw new Error("Masukkan harga khusus lebih dari nol dan alasan konfirmasinya.");
    }
    const subtotal = unit * line.quantity;
    if (!validAmount(subtotal)) throw new Error("Jumlah rupiah per baris melebihi batas.");
    return { productId: product.id, name: product.name, category: product.category, variant: variant?.name ?? "", addOn: Boolean(product.addOn), quantity: line.quantity, unit, subtotal, reason: product.priceType === "fixed" ? "" : line.reason.trim() };
  });
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const addOns = items.filter(item => item.addOn).reduce((sum, item) => sum + item.subtotal, 0);
  if (!validAmount(subtotal + draft.shipping) || draft.discount > subtotal - addOns || (draft.discount > 0 && !draft.discountReason.trim())) {
    throw new Error("Diskon perlu alasan dan tidak boleh melebihi subtotal produk. Periksa juga batas total.");
  }
  const total = subtotal + draft.shipping - draft.discount;
  if (draft.payment === "paid" && draft.method !== "Tunai" && !draft.paymentReference.trim()) throw new Error("Konfirmasi pembayaran nontunai perlu referensi pembayaran.");
  let change = null;
  if (draft.payment === "paid" && draft.method === "Tunai") {
    if (!validAmount(draft.cash) || draft.cash < total) throw new Error("Uang diterima harus cukup untuk membayar total.");
    change = draft.cash - total;
  }
  return { items, subtotal, addOns, total, change };
}

export function summarize(orders: Order[]) {
  const active = orders.filter(order => order.status === "active");
  const recorded = active.reduce((sum, order) => sum + order.total, 0);
  const paid = active.reduce((sum, order) => sum + (order.payment === "paid" ? order.total : 0), 0);
  return {
    count: active.length, recorded, paid, outstanding: recorded - paid,
    average: active.length ? Math.round(recorded / active.length) : 0,
    product: active.reduce((sum, order) => sum + order.subtotal - order.addOns, 0),
    addOns: active.reduce((sum, order) => sum + order.addOns, 0),
    shipping: active.reduce((sum, order) => sum + order.shipping, 0),
    discount: active.reduce((sum, order) => sum + order.discount, 0),
  };
}

export function fixtureProducts(): Product[] {
  const stamp = new Date().toISOString();
  return [
    { id: "DEMO-FRESH", name: "Contoh Buket Segar", category: "Fresh Flower", priceType: "fixed", price: 150000, variants: [{ id: "regular", name: "Reguler" }, { id: "large", name: "Besar" }] },
    { id: "DEMO-SPECIAL", name: "Contoh Rangkaian Khusus", category: "Special Arrangements", priceType: "adjustable", price: null, variants: [] },
    { id: "DEMO-ADDON", name: "Contoh Kartu Ucapan (Tambahan)", category: "Special Arrangements", priceType: "fixed", price: 5000, variants: [], addOn: true },
    { id: "DEMO-MONEY", name: "Contoh Buket Uang", category: "Money Bouquet", priceType: "adjustable", price: null, variants: [] },
  ].map(row => ({ ...row, description: "Produk sintetis untuk latihan.", priceNote: "", images: [], available: true, publication: "published", created: stamp, updated: stamp })) as Product[];
}

export function emptyDraft(): Draft {
  return { customer: "", contact: "", date: today(), channel: "Toko", fulfillment: "Ambil sendiri", notes: "",
    shipping: 0, discount: 0, discountReason: "", method: "Tunai", payment: "pending", cash: 0, paymentReference: "", lines: [] };
}
