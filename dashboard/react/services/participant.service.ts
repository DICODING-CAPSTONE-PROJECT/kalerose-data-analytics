import type { EventRecord } from "./event.service";
import { isCalendarDate, nonEmptyText, positiveInteger, readDirectory } from "./operational-transport";

export interface ParticipantRecord {
  id: string;
  eventId: string;
  name: string;
  email: string;
  phone: string;
  registeredOn: string;
  tickets: number;
  paymentStatus: "Paid" | "Pending" | "Failed";
}

interface BackendParticipant {
  id: string;
  event_id: string;
  participant_name: string;
  email: string;
  whatsapp: string;
  registration_date: string;
  ticket_qty: number;
  payment_status: ParticipantRecord["paymentStatus"];
}

export function decodeParticipant(record: unknown): ParticipantRecord {
  const participant = record as Partial<BackendParticipant> | null;
  const date = typeof participant?.registration_date === "string"
    && /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})?)?$/.test(participant.registration_date)
    && Number.isFinite(Date.parse(participant.registration_date))
    ? participant.registration_date.slice(0, 10) : undefined;
  if (!participant || !nonEmptyText(participant.id) || !nonEmptyText(participant.event_id)
    || !nonEmptyText(participant.participant_name) || !nonEmptyText(participant.email)
    || !nonEmptyText(participant.whatsapp) || !isCalendarDate(date) || !positiveInteger(participant.ticket_qty)
    || (participant.payment_status !== "Paid" && participant.payment_status !== "Pending" && participant.payment_status !== "Failed")) {
    throw new Error("Data peserta tidak valid.");
  }
  return {
    id: participant.id, eventId: participant.event_id, name: participant.participant_name,
    email: participant.email, phone: participant.whatsapp, registeredOn: date,
    tickets: participant.ticket_qty, paymentStatus: participant.payment_status,
  };
}

export async function readParticipants(events: EventRecord[], signal: AbortSignal) {
  const result = await readDirectory("participants", decodeParticipant, signal);
  if (result.state !== "ready") return result;
  const eventIds = new Set(events.map(event => event.id));
  const participantIds = new Set(result.records.map(participant => participant.id));
  if (participantIds.size !== result.records.length || result.records.some(participant => !eventIds.has(participant.eventId))) {
    throw new Error("Relasi peserta dan acara tidak valid.");
  }
  return result;
}
