import { useMemo, useState } from "react";
import { idr, summarize, type Order } from "./model";
import type { StoreState } from "./fixture";
import { Status } from "./controls";

const scopeText = "Simulasi operasional · sumber sintetis sesi ini · WIB";
function numbers(orders: Order[]) {
  const metrics = summarize(orders);
  return [
    ["Pesanan aktif", metrics.count], ["Nilai pesanan tercatat", metrics.recorded], ["Pembayaran dikonfirmasi dalam simulasi", metrics.paid],
    ["Belum dibayar", metrics.outstanding], ["Rata-rata pesanan", metrics.average], ["Subtotal produk", metrics.product],
    ["Tambahan", metrics.addOns], ["Ongkir", metrics.shipping], ["Diskon", metrics.discount],
  ] as const;
}

async function exportOperations(orders: Order[], month: string, format: "excel" | "pdf") {
  const metrics = numbers(orders);
  const created = new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" });
  const includes = orders.filter(order => order.status === "active");
  const lines = includes.map(order => [order.id, order.date, order.channel, order.total, order.payment === "paid" ? "Lunas simulasi" : "Belum dibayar"] as const);
  const period = month || "Seluruh sesi";
  const filename = `KALEROSE_SIMULASI_${month || "SESI"}`;
  if (format === "excel") {
    const { default: ExcelJS } = await import("exceljs");
    const book = new ExcelJS.Workbook();
    const summary = book.addWorksheet("Ringkasan");
    summary.addRows([["KALEROSE Florist"], [scopeText], ["Periode", period], ["Dibuat (WIB)", created], ["Pembayaran", "Konfirmasi latihan"], ...metrics.map(row => [...row])]);
    summary.columns = [{ width: 48 }, { width: 30 }];
    const detail = book.addWorksheet("Pesanan aktif");
    detail.addRows([["Nomor", "Tanggal", "Kanal", "Total IDR", "Pembayaran"], ...lines.map(row => [...row])]);
    detail.columns = [{ width: 20 }, { width: 17 }, { width: 18 }, { width: 20 }, { width: 22 }];
    const buffer = await book.xlsx.writeBuffer();
    const url = URL.createObjectURL(new Blob([new Uint8Array(buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const link = document.createElement("a");
    link.href = url; link.download = filename + ".xlsx"; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    return;
  }
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const pdf = new jsPDF();
  pdf.text("KALEROSE Florist - Laporan Operasional Simulasi", 14, 17);
  pdf.setFontSize(10); pdf.text([scopeText, `Periode: ${period}`, `Dibuat: ${created} WIB`], 14, 25);
  autoTable(pdf, { startY: 43, body: metrics.map(([label, value], index) => [label, index === 0 ? String(value) : idr(value)]) });
  autoTable(pdf, { head: [["Nomor", "Tanggal", "Kanal", "Total", "Pembayaran"]], body: lines.map(([id, date, channel, value, status]) => [id, date, channel, idr(value), status]) });
  pdf.save(filename + ".pdf");
}

export function StoreAnalytics({ state, view, refresh }: { state: StoreState; view: "overview" | "reports" | "quality"; refresh: () => void }) {
  const [month, setMonth] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const months = useMemo(() => [...new Set(state.orders.map(order => order.date.slice(0, 7)))].sort(), [state.orders]);
  const scoped = view === "reports" && month ? state.orders.filter(order => order.date.startsWith(month)) : state.orders;
  const metrics = numbers(scoped);
  const active = scoped.filter(order => order.status === "active");
  const groups = [...new Set(active.flatMap(order => order.items.filter(item => !item.addOn).map(item => item.category)))];
  const monthly = months.map(value => ({ month: value, ...summarize(active.filter(order => order.date.startsWith(value))) }));
  const reconciled = active.every(order => order.total === order.subtotal + order.shipping - order.discount && order.subtotal === order.items.reduce((sum, line) => sum + line.unit * line.quantity, 0));
  return <section className="panel store-panel" aria-label="Data operasional simulasi">
    <div className="panel-heading"><div><h2>{view === "reports" ? "Laporan simulasi operasional" : view === "quality" ? "Kualitas data simulasi operasional" : "Indikator operasional simulasi"}</h2><p>{scopeText}. Data simulasi tidak digabung ke catatan Kalerose.</p></div>
      <button type="button" className="text-button" onClick={() => { refresh(); setNotice("Data sesi dimuat ulang."); }}>Muat ulang data simulasi</button>
    </div>
    <p>Perubahan terakhir {new Date(state.syncedAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</p>
    {view === "reports" && <div className="store-fields"><label>Periode laporan simulasi<select value={month} onChange={e => { setMonth(e.target.value); setNotice(""); }}><option value="">Seluruh sesi</option>{months.map(value => <option key={value}>{value}</option>)}</select></label></div>}
    {view !== "quality" && <div className="store-grid">{metrics.map(([label, value], index) => <article className="panel" key={label}>
      <h3>{label}</h3><strong>{index === 0 ? value : idr(value)}</strong>
    </article>)}</div>}
    {view === "overview" && <>
      <p>Produk operasional aktif {state.products.filter(product => product.publication === "published").length}. Pesanan batal dikeluarkan dari indikator.</p>
      {monthly.length > 0 && <div className="directory-table"><table>
        <thead><tr><th>Bulan</th><th>Pesanan</th><th>Nilai tercatat</th><th>Lunas simulasi</th></tr></thead>
        <tbody>{monthly.map(row => <tr key={row.month}><th scope="row">{row.month}</th><td>{row.count}</td><td>{idr(row.recorded)}</td><td>{idr(row.paid)}</td></tr>)}</tbody>
      </table></div>}
      {groups.length > 0 && <div className="directory-table"><table><thead><tr><th>Kategori operasional</th><th>Jumlah unit</th><th>Subtotal produk</th></tr></thead>
        <tbody>{groups.map(group => {
          const items = active.flatMap(order => order.items.filter(item => item.category === group && !item.addOn));
          return <tr key={group}><th scope="row">{group}</th><td>{items.reduce((sum, item) => sum + item.quantity, 0)}</td><td>{idr(items.reduce((sum, item) => sum + item.subtotal, 0))}</td></tr>;
        })}</tbody></table></div>}
    </>}
    {view === "reports" && <div className="store-actions">{(["excel", "pdf"] as const).map(format => <button key={format} type="button" className="text-button" disabled={busy || !active.length} onClick={async () => {
      setBusy(true); setError(""); setNotice("");
      try { await exportOperations(scoped, month, format); setNotice("Unduhan laporan simulasi dimulai."); }
      catch { setError("Laporan simulasi belum dapat dibuat. Coba lagi."); }
      finally { setBusy(false); }
    }}>Unduh {format === "excel" ? "Excel" : "PDF"} simulasi</button>)}</div>}
    {view === "quality" && <>
      <p>Rekonsiliasi baris dan total {active.length ? reconciled ? "sesuai" : "perlu diperiksa" : "menunggu pesanan"}. Pesanan dengan tanggal asli {state.orders.length}. Nomor duplikat {state.orders.length - new Set(state.orders.map(order => order.id)).size}.</p>
      <p>Validasi memeriksa produk, varian, jumlah, harga, ongkir, diskon dan konfirmasi pembayaran sebelum menyimpan. Pengulangan permintaan dengan identitas sama memakai pesanan yang sudah ada.</p>
      {!!state.audit.length && <details className="guide-details"><summary>Riwayat tindakan simulasi</summary><ul>{state.audit.slice(0, 20).map((row, index) => <li key={index}>{row.action} · {row.target} · {new Date(row.time).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</li>)}</ul></details>}
    </>}
    <Status message={notice} error={error} />
  </section>;
}
