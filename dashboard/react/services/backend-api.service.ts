import { normalizeManualAvailability } from "./catalog-business";

type JsonObject = Record<string, unknown>;

export class BackendApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

function invalid(): never {
  throw new BackendApiError("Respons API tidak sesuai kontrak backend.");
}

function object(value: unknown): JsonObject {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return invalid();
  return value as JsonObject;
}

function text(value: unknown): string {
  return typeof value === "string" && value.trim() ? value : invalid();
}

function count(value: unknown): number {
  const number = typeof value === "string" && /^[0-9]+$/.test(value) ? Number(value) : value;
  return typeof number === "number" && Number.isSafeInteger(number) && number >= 0 ? number : invalid();
}

function list<T>(value: unknown, parse: (item: JsonObject) => T): T[] {
  return Array.isArray(value) ? value.map(item => parse(object(item))) : invalid();
}

function month(value: unknown): string {
  const key = text(value);
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(key) ? key : invalid();
}

function apiBase() {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (!configured) throw new BackendApiError("Atur VITE_API_BASE_URL untuk mode API.");
  let url: URL;
  try {
    url = new URL(configured);
  } catch {
    throw new BackendApiError("URL backend tidak valid.");
  }
  const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  if ((url.protocol !== "https:" && !(url.protocol === "http:" && loopback))
    || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new BackendApiError("Gunakan origin HTTPS backend atau HTTP loopback.");
  }
  return url.origin;
}

async function request(path: string, options: { token?: string; body?: JsonObject; signal?: AbortSignal } = {}) {
  const base = apiBase();
  const timeout = AbortSignal.timeout(10_000);
  let response: Response;
  try {
    response = await fetch(base + "/api/v1" + path, {
      method: options.body ? "POST" : "GET",
      headers: {
        Accept: "application/json",
        ...(options.body && { "Content-Type": "application/json" }),
        ...(options.token && { Authorization: `Bearer ${options.token}` }),
      },
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
      signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new BackendApiError(timeout.aborted ? "Waktu tunggu API habis." : "Backend tidak dapat dihubungi.");
  }
  if (response.status === 401) throw new BackendApiError("Kredensial atau sesi tidak valid.", 401);
  if (response.status === 403) throw new BackendApiError("Akun ini tidak memiliki izin.", 403);
  if (!response.ok) throw new BackendApiError(`Permintaan API gagal (HTTP ${response.status}).`, response.status);
  if (!response.headers.get("content-type")?.includes("application/json")) return invalid();
  const body = object(await response.json().catch(invalid));
  return body.status === "success" && Object.hasOwn(body, "data") ? body.data : invalid();
}

export interface BackendSession {
  token: string;
  user: { name: string; role: "admin" | "superadmin" };
}

export async function loginBackend(email: string, password: string, signal: AbortSignal): Promise<BackendSession> {
  const data = object(await request("/auth/login", { body: { email, password }, signal }));
  const user = object(data.user);
  if (user.role !== "admin" && user.role !== "superadmin") return invalid();
  return { token: text(data.token), user: { name: text(user.name), role: user.role } };
}

export async function operationalSummary(token: string, signal: AbortSignal) {
  const data = object(await request("/dashboard/summary", { token, signal }));
  return { orders: count(data.totalOrders), amount: count(data.totalRevenue), average: count(data.averageOrderValue) };
}

export async function operationalMonthly(token: string, signal: AbortSignal) {
  return list(await request("/dashboard/revenue/monthly", { token, signal }), data => ({
    month: month(data.month), orders: count(data.total_orders), amount: count(data.total_revenue),
    shipping: count(data.total_shipping_fee),
  }));
}

export async function operationalQuality(token: string, signal: AbortSignal) {
  const data = object(await request("/dashboard/data-quality", { token, signal }));
  const orders = object(data.orders_summary);
  return {
    orders: count(orders.total_orders), historical: count(orders.historical_orders),
    live: count(orders.live_orders), undated: count(orders.orders_without_date),
  };
}

export async function operationalProducts(_token: string, signal: AbortSignal) {
  return list(await request("/products", { signal }), data => ({
    id: text(data.id), name: text(data.name), price: count(data.price),
    stock: data.stock == null ? null : count(data.stock),
    availability: normalizeManualAvailability(data.availability_status),
  }));
}
