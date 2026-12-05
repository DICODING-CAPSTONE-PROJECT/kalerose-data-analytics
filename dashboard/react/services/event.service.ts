import { isCalendarDate, nonEmptyText, positiveInteger, readDirectory } from "./operational-transport";

export interface EventRecord {
  id: string;
  title: string;
  category: "Harian" | "Bulanan";
  date: string;
  schedule: string;
  quota: number;
  filled: number;
  price: number;
}

interface BackendEvent {
  id: string;
  title: string;
  event_type: EventRecord["category"];
  event_date: string;
  start_time: string;
  end_time: string;
  quota_max: number;
  quota_filled: number;
  price: number;
}

const wallClock = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?$/;
const nonNegativeInteger = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

export function decodeEvent(record: unknown): EventRecord {
  const event = record as Partial<BackendEvent> | null;
  const date = typeof event?.event_date === "string"
    && /^\d{4}-\d{2}-\d{2}(?:T00:00:00\.000Z)?$/.test(event.event_date)
    ? event.event_date.slice(0, 10) : undefined;

  if (!event || !nonEmptyText(event.id) || !nonEmptyText(event.title)
    || (event.event_type !== "Harian" && event.event_type !== "Bulanan")
    || !isCalendarDate(date) || typeof event.start_time !== "string" || !wallClock.test(event.start_time)
    || typeof event.end_time !== "string" || !wallClock.test(event.end_time)
    || !positiveInteger(event.quota_max) || !nonNegativeInteger(event.quota_filled)
    || event.quota_filled > event.quota_max || !nonNegativeInteger(event.price)) {
    throw new Error("Data acara tidak valid.");
  }

  return {
    id: event.id, title: event.title, category: event.event_type, date,
    schedule: event.start_time.slice(0, 5) + "–" + event.end_time.slice(0, 5),
    quota: event.quota_max, filled: event.quota_filled, price: event.price,
  };
}

export async function readEvents(signal: AbortSignal) {
  const result = await readDirectory("events", decodeEvent, signal);
  if (result.state === "ready" && new Set(result.records.map(event => event.id)).size !== result.records.length) {
    throw new Error("Identitas acara ganda.");
  }
  return result;
}
