import { useState } from "react";
import logo from "@/assets/rosma-logo-burgundy.png";
import { idr, type Order } from "./model";
import { Modal, Status } from "./controls";

export function receiptTitle(order: Order) {
  if (order.status === "cancelled") return "Faktur dibatalkan · Simulasi";
  return order.payment === "paid" ? "Struk lunas · Simulasi" : "Faktur belum dibayar · Simulasi";
}

const dateTime = (value: string) => new Date(value).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }) + " WIB";
export const receiptSummary = (order: Order) => [
  ["Subtotal produk", idr(order.subtotal - order.addOns)], ["Tambahan", idr(order.addOns)], ["Ongkir", idr(order.shipping)], ["Diskon", idr(order.discount)], ["Total", idr(order.total)],
  ["Metode", order.method], ["Pembayaran", order.payment === "paid" ? "Lunas dalam simulasi" : "Belum dibayar"],
  ...(order.change === null ? [] : [["Uang diterima", idr(order.cash)], ["Kembalian", idr(order.change)]]),
];

async function downloadReceipt(order: Order) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const pdf = new jsPDF({ format: "a4" });
  const response = await fetch(logo);
  if (!response.ok) throw new Error();
  pdf.addImage(new Uint8Array(await response.arrayBuffer()), "PNG", 14, 12, 42, 20, undefined, "FAST");
  pdf.setFontSize(15); pdf.text("KALEROSE Florist", 14, 39);
  pdf.setFontSize(11); pdf.text(receiptTitle(order), 14, 47);
  pdf.text(`${order.id} | ${order.date} | ${dateTime(order.created)}`, 14, 54);
  pdf.text(order.customer || "Pelanggan langsung", 14, 61, { maxWidth: 170 });
  pdf.text(order.admin, 14, 68);
  autoTable(pdf, { startY: 73, head: [["Produk", "Varian", "Jumlah", "Harga", "Subtotal"]],
    body: order.items.map(item => [item.name, item.variant, String(item.quantity), idr(item.unit), idr(item.subtotal)]) });
  autoTable(pdf, { body: receiptSummary(order) });
  pdf.save(`KALEROSE_SIMULASI_${order.id}.pdf`);
}

export function Receipt({ order, close, isNew }: { order: Order; close: () => void; isNew?: boolean }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [format, setFormat] = useState("a4");
  return <Modal title={receiptTitle(order)} close={close}>
    {isNew && <p role="status">Pesanan simulasi tersimpan pada sesi ini.</p>}
    <article className={`receipt-print receipt-${format}`} aria-label="Pratinjau struk">
      <img src={logo} alt="KALEROSE Florist" width={160} height={65} />
      <h3>{receiptTitle(order)}</h3>
      <p>{order.id} · Tanggal pesanan {order.date}</p><p>Dicatat {dateTime(order.created)} · {order.admin}</p>
      {order.customer && <p>Pelanggan {order.customer}</p>}
      <div className="directory-table"><table>
        <thead><tr><th>Produk</th><th>Jumlah</th><th>Harga</th><th>Subtotal</th></tr></thead>
        <tbody>{order.items.map((item, index) => <tr key={index}><th scope="row">{item.name}{item.variant && " · " + item.variant}</th><td>{item.quantity}</td><td>{idr(item.unit)}</td><td>{idr(item.subtotal)}</td></tr>)}</tbody>
      </table></div>
      <dl>{receiptSummary(order).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </article>
    <div className="store-actions">
      <label>Ukuran cetak <select value={format} onChange={e => setFormat(e.target.value)}><option value="a4">A4</option><option value="thermal">Struk 80 mm</option></select></label>
      <button type="button" className="text-button" onClick={() => window.print()}>Cetak struk</button>
      <button type="button" className="text-button" disabled={busy} onClick={async () => {
        setBusy(true); setError(""); setMessage("");
        try { await downloadReceipt(order); setMessage("Unduhan PDF A4 dimulai."); }
        catch { setError("Struk belum berhasil dibuat. Silakan coba lagi."); }
        finally { setBusy(false); }
      }}>Unduh PDF struk</button>
      {isNew && <a href="#transactions" className="text-button" onClick={close}>Lihat Riwayat Transaksi</a>}
    </div>
    <Status message={message} error={error} />
  </Modal>;
}
