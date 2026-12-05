import { useEffect, useState } from "react";
import { money } from "@/lib/format-id";
import { CalendarDays, Search, Users } from "lucide-react";
import { readEvents, type EventRecord } from "@/services/event.service";
import { readParticipants, type ParticipantRecord } from "@/services/participant.service";

const eventTypes = ["Harian", "Bulanan"];
const paymentStatuses = { Paid: "Lunas", Pending: "Menunggu pembayaran", Failed: "Gagal" };
const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "UTC" });

type Directory =
  | { state: "loading" | "unavailable" | "forbidden" | "error" }
  | { state: "ready"; events: EventRecord[]; participants: ParticipantRecord[] };

export default function EventDirectory({ view }: { view: "events" | "participants" }) {
  const isEvents = view === "events";
  const [directory, setDirectory] = useState<Directory>({ state: "loading" });
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(() => isEvents ? "" : new URLSearchParams(window.location.hash.split("?")[1]).get("event") ?? "");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load(): Promise<Directory> {
      const events = await readEvents(controller.signal);
      if (events.state !== "ready") return { state: events.state };
      if (isEvents) return { state: "ready", events: events.records, participants: [] };
      const participants = await readParticipants(events.records, controller.signal);
      return participants.state === "ready"
        ? { state: "ready", events: events.records, participants: participants.records }
        : { state: participants.state };
    }
    load()
      .then(result => { if (!controller.signal.aborted) setDirectory(result); })
      .catch(() => { if (!controller.signal.aborted) setDirectory({ state: "error" }); });
    return () => controller.abort();
  }, [attempt, isEvents]);

  const ready = directory.state === "ready";
  const needle = query.trim().toLocaleLowerCase("id-ID");
  const matches = (text: string) => text.toLocaleLowerCase("id-ID").includes(needle);
  const events = ready ? directory.events : [];
  const eventNames = new Map(events.map(event => [event.id, event.title]));
  const activeFilter = (isEvents ? eventTypes.includes(filter) : eventNames.has(filter)) ? filter : "";
  const eventRows = events.filter(event => matches(event.title + " " + event.category) && (!activeFilter || event.category === activeFilter));
  const participantRows = ready ? directory.participants.filter(participant =>
    matches([participant.name, participant.email, participant.phone].join(" "))
    && (!activeFilter || participant.eventId === activeFilter)) : [];
  const Icon = isEvents ? CalendarDays : Users;
  const title = isEvents ? "Daftar Acara" : "Daftar Peserta";
  const rowCount = isEvents ? eventRows.length : participantRows.length;
  const total = isEvents ? events.length : ready ? directory.participants.length : 0;

  return (
    <section className="panel operational-directory" aria-labelledby="directory-heading">
      <div className="panel-heading">
        <div>
          <h2 id="directory-heading">{title}</h2>
          <p>{isEvents ? "Jadwal, kuota, dan status acara Kalerose." : "Pendaftaran, tiket, dan status pembayaran peserta."}</p>
        </div>
        <div className="directory-controls">
          <label className="directory-input">
            <Search size={16} aria-hidden="true" />
            <input type="search" aria-label={isEvents ? "Cari acara" : "Cari peserta"} placeholder={isEvents ? "Cari acara…" : "Cari peserta…"} value={query} disabled={!ready} onChange={e => setQuery(e.target.value)} />
          </label>
          <select aria-label={isEvents ? "Filter jenis acara" : "Filter acara"} value={activeFilter} disabled={!ready} onChange={e => setFilter(e.target.value)}>
            <option value="">{isEvents ? "Semua jenis" : "Semua acara"}</option>
            {isEvents ? eventTypes.map(type => <option key={type} value={type}>{type}</option>)
              : events.map(event => <option key={event.id} value={event.id}>{event.title}</option>)}
          </select>
        </div>
      </div>

      {ready && (query || activeFilter) && <button type="button" className="text-button mb-3" onClick={() => { setQuery(""); setFilter(""); }}>Atur ulang filter acara</button>}
      {!ready && <div className="empty directory-state" role={directory.state === "error" ? "alert" : "status"}>
        <Icon size={26} aria-hidden="true" />
        {directory.state === "loading" && <h2>Memuat {title.toLowerCase()}…</h2>}
        {directory.state === "unavailable" && <>
          <h2>Layanan acara belum terhubung</h2>
          <p>Data dan pengelolaan tersedia setelah koneksi backend disetujui.</p>
        </>}
        {directory.state === "forbidden" && <><h2>Akses data acara ditolak.</h2><p>Periksa apakah Anda masuk dengan akun yang memiliki izin.</p></>}
        {directory.state === "error" && <><h2>Data operasional gagal dimuat.</h2><p>Pilih Coba lagi. Jika masalah berlanjut, hubungi pengelola sistem.</p></>}
        {["error", "unavailable"].includes(directory.state) &&
          <button type="button" className="text-button" onClick={() => { setDirectory({ state: "loading" }); setAttempt(value => value + 1); }}>Coba lagi</button>}
      </div>}

      {ready && rowCount === 0 && <p className="empty directory-state" role="status">{total ? "Tidak ada hasil yang cocok." : "Belum ada data."}{total > 0 && " Ubah pencarian atau atur ulang filter."}</p>}
      {ready && rowCount > 0 && <div className="directory-table" tabIndex={0} role="region" aria-label={title}>
        {isEvents ? <table aria-label={title}>
          <thead><tr><th>Acara</th><th>Jadwal</th><th>Kuota</th><th>Harga</th><th>Peserta</th></tr></thead>
          <tbody>{eventRows.map(event => <tr key={event.id}>
            <th scope="row">{event.title}<p>{event.category}</p></th>
            <td>{dateFormat.format(new Date(event.date))}<p>{event.schedule}</p></td>
            <td>
              <span>{event.filled} / {event.quota} · {event.filled === event.quota ? "Penuh" : "Kuota tersedia"}</span>
              <progress className="directory-quota" value={event.filled} max={event.quota} aria-label={`Kuota terisi ${event.title}`} />
            </td>
            <td>{money(event.price)}</td>
            <td><a className="text-button" href={`#participants?event=${encodeURIComponent(event.id)}`} aria-label={`Lihat peserta ${event.title}`}>Lihat</a></td>
          </tr>)}</tbody>
        </table> : <table aria-label={title}>
          <thead><tr><th>Peserta</th><th>Acara</th><th>Tiket</th><th>Pendaftaran</th><th>Pembayaran</th></tr></thead>
          <tbody>{participantRows.map(participant => <tr key={participant.id}>
            <th scope="row">{participant.name}<p>{participant.email}</p><p>{participant.phone}</p></th>
            <td>{eventNames.get(participant.eventId)}</td><td>{participant.tickets}</td>
            <td>{dateFormat.format(new Date(participant.registeredOn))}</td>
            <td><span className="pill">{paymentStatuses[participant.paymentStatus]}</span></td>
          </tr>)}</tbody>
        </table>}
      </div>}
      {ready && <p className="directory-count" role="status">{rowCount} dari {total} {isEvents ? "acara" : "pendaftar"}
        {!isEvents && ` · ${participantRows.reduce((sum, participant) => sum + participant.tickets, 0)} tiket pada hasil ini`}
      </p>}
    </section>
  );
}
