import { fetchPrivateData } from "./standalone.service";

export type DirectoryResult<T> =
  | { state: "ready"; records: T[] }
  | { state: "unavailable" | "forbidden" };

export const nonEmptyText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export function isCalendarDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export const positiveInteger = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value > 0;

export async function readDirectory<T>(
  resource: "events" | "participants",
  decode: (record: unknown) => T,
  signal: AbortSignal,
): Promise<DirectoryResult<T>> {
  const response = await fetchPrivateData("/__kalerose/operations/" + resource, { signal });
  if (response.status === 503 || response.status === 404) return { state: "unavailable" };
  if (response.status === 401 || response.status === 403) return { state: "forbidden" };
  if (!response.ok) throw new Error("Gagal memuat data operasional.");
  const body = await response.json() as { status?: unknown; data?: unknown } | null;
  if (body?.status !== "success" || !Array.isArray(body.data)) throw new Error("Format data operasional tidak sesuai.");
  const records = body.data.map(decode);
  return { state: "ready", records };
}
