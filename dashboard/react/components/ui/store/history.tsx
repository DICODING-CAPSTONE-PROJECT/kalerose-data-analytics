import { useState } from "react";
import { idr, type Order } from "./model";
import { Receipt } from "./receipt";
import { Modal, problem, Status } from "./controls";

const pageSize = 12;
const empty = { query: "", start: "", end: "", payment: "", status: "", channel: "" };
export function History({ orders, cancel, pay }: { orders: Order[]; cancel: (id: string, reason: string) => void; pay: (id: string, reference: string, cash: number) => void }) {
  const [filters, setFilters] = useState(empty);
  const [page, setPage] = useState(1);
  const [receipt, setReceipt] = useState<Order | null>(null);
  const [action, setAction] = useState<{ order: Order; type: "cancel" | "pay" } | null>(null);
  const [note, setNote] = useState("");
  const [cash, setCash] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const invalidDates = Boolean(filters.start && filters.end && filters.start > filters.end);
  const filtered = invalidDates ? [] : orders.filter(order => (order.id + " " + order.customer).toLowerCase().includes(filters.query.trim().toLowerCase())
    && (!filters.start || order.date >= filters.start) && (!filters.end || order.date <= filters.end)
    && (!filters.payment || order.payment === filters.payment) && (!filters.status || order.status === filters.status)
    && (!filters.channel || order.channel === filters.channel));
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, totalPages);
  const set = (key: keyof typeof filters, value: string) => { setFilters(row => ({ ...row, [key]: value })); setPage(1); };

  function open(order: Order, type: "cancel" | "pay") {
    setAction({ order, type }); setError(""); setMessage(""); setCash(""); setNote("");
  }
  function confirm() {
    if (!action) return;
    try {
      if (action.type === "cancel") cancel(action.order.id, note);
      else pay(action.order.id, note, Number(cash));
      setMessage(action.type === "cancel" ? "Pesanan simulasi dibatalkan. Riwayat pesanan tetap tersedia." : "Pembayaran simulasi dikonfirmasi.");
      setAction(null);
    } catch (cause) { setError(problem(cause)); }
  }

  return <section className="panel store-panel">
    <h2>Pesanan sesi simulasi</h2>
    <p>Cari nomor pesanan atau nama rekaan. Buka struk untuk melihat baris asli dan mencetak ulang.</p>
    <div className="store-fields">
      <label>Cari transaksi<input type="search" value={filters.query} onChange={e => set("query", e.target.value)} /></label>
      <label>Tanggal mulai<input type="date" value={filters.start} onChange={e => set("start", e.target.value)} /></label>
      <label>Tanggal akhir<input type="date" value={filters.end} onChange={e => set("end", e.target.value)} /></label>
      <label>Kanal<select value={filters.channel} onChange={e => set("channel", e.target.value)}><option value="">Semua kanal</option><option>Toko</option><option>WhatsApp</option></select></label>
      <label>Pembayaran<select value={filters.payment} onChange={e => set("payment", e.target.value)}><option value="">Semua status</option><option value="paid">Lunas</option><option value="pending">Belum dibayar</option></select></label>
      <label>Status pesanan<select value={filters.status} onChange={e => set("status", e.target.value)}><option value="">Semua status</option><option value="active">Aktif</option><option value="cancelled">Dibatalkan</option></select></label>
    </div>
    <div className="store-actions"><button type="button" className="text-button" onClick={() => { setFilters(empty); setPage(1); }}>Atur ulang filter</button><a className="text-button" href="#pos">Buat pesanan baru</a></div>
    <Status message={message} error={invalidDates ? "Tanggal akhir harus sama atau setelah tanggal mulai." : undefined} />
    {!filtered.length && !invalidDates && <p role="status">{orders.length ? "Belum ada transaksi yang cocok. Atur ulang filter untuk mencari lagi." : "Belum ada pesanan pada sesi ini. Buat pesanan di Kasir."}</p>}
    {filtered.length > 0 && <div className="directory-table" tabIndex={0} role="region" aria-label="Tabel transaksi simulasi"><table>
      <thead><tr><th>Nomor</th><th>Tanggal</th><th>Kanal</th><th>Total</th><th>Status</th><th>Tindakan</th></tr></thead>
      <tbody>{filtered.slice((current - 1) * pageSize, current * pageSize).map(order => <tr key={order.id}>
        <th scope="row">{order.id}</th><td>{order.date}</td><td>{order.channel}</td><td>{idr(order.total)}</td>
        <td>{order.status === "cancelled" ? "Dibatalkan" : order.payment === "paid" ? "Lunas" : "Belum dibayar"}</td>
        <td><div className="store-actions"><button type="button" className="text-button" onClick={() => setReceipt(order)}>Lihat struk</button>
          {order.status === "active" && order.payment === "pending" && <>
            <button type="button" className="text-button" onClick={() => open(order, "pay")}>Konfirmasi pembayaran</button>
            <button type="button" className="text-button" onClick={() => open(order, "cancel")}>Batalkan pesanan</button>
          </>}</div></td>
      </tr>)}</tbody>
    </table></div>}
    {totalPages > 1 && <div className="store-actions">
      <button type="button" className="text-button" disabled={current === 1} onClick={() => setPage(current - 1)}>Sebelumnya</button>
      <p>Halaman {current} dari {totalPages}</p>
      <button type="button" className="text-button" disabled={current === totalPages} onClick={() => setPage(current + 1)}>Berikutnya</button>
    </div>}
    {receipt && <Receipt order={receipt} close={() => setReceipt(null)} />}
    {action && <Modal title={action.type === "cancel" ? "Batalkan pesanan simulasi?" : "Konfirmasi pembayaran simulasi?"} close={() => setAction(null)}>
      <p>{action.order.id} · {idr(action.order.total)}</p>
      <p>{action.type === "cancel" ? "Pesanan tetap di riwayat dan dikeluarkan dari indikator aktif. Tindakan ini tidak mengembalikan uang." : "Lanjutkan setelah pembayaran diperiksa. Tindakan ini tidak memproses pembayaran."}</p>
      <div className="store-fields my-3">
        {action.type === "pay" && action.order.method === "Tunai" ? <label>Uang diterima (Rp)<input type="number" min="0" step="1" value={cash} onChange={e => setCash(e.target.value)} /></label> :
          <label>{action.type === "cancel" ? "Alasan pembatalan" : "Referensi pembayaran rekaan"}<input value={note} maxLength={150} onChange={e => setNote(e.target.value)} /></label>}
      </div>
      <Status error={error} />
      <button type="button" className="guide-primary" onClick={confirm}>{action.type === "cancel" ? "Konfirmasi pembatalan" : "Tandai lunas"}</button>
    </Modal>}
  </section>;
}
