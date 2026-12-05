import { useEffect, useRef, useState } from "react";
import { CircleHelp, X } from "lucide-react";
import { faq, glossary, pageGuides, type GuidePage } from "./content";

const preferenceKey = "kalerose-guide-seen-v1";
const steps: { page: GuidePage; target: string; title: string; text: string }[] = [
  { page: "overview", target: "#sidebar", title: "Pilih menu", text: "Gunakan menu di sisi kiri untuk berpindah halaman. Pada layar kecil, gunakan tombol Buka menu untuk melihat nama halaman." },
  { page: "overview", target: ".quick-actions", title: "Mulai dari tugas Anda", text: "Buka pilihan tugas cepat untuk langsung menuju penjualan, katalog, acara, atau laporan." },
  { page: "overview", target: "#tour-metrics", title: "Pahami indikator utama", text: "Buka ikon informasi di kartu untuk memahami angkanya. Nilai pesanan tercatat mencakup produk dan ongkir." },
  { page: "reports", target: "#laporan-periode", title: "Pilih periode", text: "Pilih Bulanan atau Tahunan. Transaksi tanpa tanggal hanya muncul di laporan historis." },
  { page: "catalog", target: ".catalog-toolbar", title: "Temukan produk", text: "Cari nama atau ID produk. Gunakan kategori dan status harga untuk mempersempit hasil, lalu buka detail produk." },
  { page: "events", target: ".operational-directory", title: "Lihat acara dan peserta", text: "Menu ini menampilkan jadwal dan kuota setelah layanan tersambung. Tautan peserta membuka pendaftaran untuk acara yang dipilih." },
  { page: "reports", target: "#tour-exports", title: "Unduh laporan", text: "Periksa periode dan jumlah transaksi. Pilih Excel untuk olah data atau PDF untuk membaca dan mencetak." },
  { page: "reports", target: "#help-center-button", title: "Temukan bantuan kapan saja", text: "Cari jawaban di Bantuan & Panduan atau pilih Ulangi panduan awal." },
];

const helpGroups = [
  ["Panduan Memulai", ["overview"]],
  ["Panduan Analisis Bisnis", ["sales", "products", "segments", "shipping", "insights"]],
  ["Panduan Operasional", ["pos", "transactions", "catalog", "events", "participants"]],
  ["Panduan Laporan", ["reports"]],
  ["Memahami Data", ["quality"]],
] as const;

export default function AdminGuidance({ page, navigate }: { page: GuidePage; navigate: (page: GuidePage) => void }) {
  const welcome = useRef<HTMLDialogElement>(null);
  const help = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const step = index === null ? undefined : steps[index];

  function remember() {
    try { localStorage.setItem(preferenceKey, "1"); } catch { /* Optional browser preference. */ }
  }

  useEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem(preferenceKey) === "1"; } catch { /* Storage can be disabled. */ }
    if (!seen && !welcome.current?.open) welcome.current?.showModal();
  }, []);

  useEffect(() => {
    if (!step || page !== step.page) return;
    let target: Element | null = null;
    const highlight = () => {
      const element = document.querySelector(step.target);
      if (!element || target === element) return;
      target?.removeAttribute("data-guide-highlight");
      target = element;
      target.setAttribute("data-guide-highlight", "");
      if (step.target !== "#sidebar") target.scrollIntoView({ block: "nearest" });
    };
    highlight();
    const observer = new MutationObserver(highlight);
    observer.observe(document.querySelector("main") ?? document.body, { childList: true, subtree: true });
    return () => { observer.disconnect(); target?.removeAttribute("data-guide-highlight"); };
  }, [step, page]);

  useEffect(() => {
    if (index === null) return;
    panel.current?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) {
        setIndex(null);
        document.getElementById("help-center-button")?.focus();
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [index]);

  function go(next: number) {
    setIndex(next);
    navigate(steps[next].page);
  }

  function closeTour() {
    setIndex(null);
    document.getElementById("help-center-button")?.focus();
  }

  function start() {
    remember();
    welcome.current?.close();
    help.current?.close();
    setQuery("");
    go(0);
  }

  const needle = query.trim().toLocaleLowerCase("id");
  const matching = faq.filter(item => item.join(" ").toLocaleLowerCase("id").includes(needle));

  return <>
    <button id="help-center-button" type="button" className="icon-button shrink-0" aria-label="Bantuan & Panduan" title="Bantuan & Panduan" onClick={() => { setIndex(null); help.current?.showModal(); }}>
      <CircleHelp size={18} aria-hidden="true" />
    </button>

    <dialog ref={welcome} className="panel guide-dialog" aria-labelledby="welcome-guide-title" onClose={remember}>
      <button type="button" className="icon-button guide-close" aria-label="Tutup sambutan" onClick={() => welcome.current?.close()}><X size={18} aria-hidden="true" /></button>
      <h2 id="welcome-guide-title">Selamat datang di KALEROSE Admin</h2>
      <p>Lihat perkembangan pesanan, cari produk, dan siapkan laporan dari satu tempat. Panduan singkat ini menunjukkan menu yang bisa Anda gunakan untuk memulai.</p>
      <div className="guide-buttons">
        <button type="button" className="guide-primary" onClick={start}>Mulai Panduan</button>
        <button type="button" className="text-button" onClick={() => welcome.current?.close()}>Lewati, Saya Sudah Paham</button>
      </div>
    </dialog>

    {step && index !== null && <section ref={panel} tabIndex={-1} className="panel tour-tip" aria-labelledby="tour-step-title">
      <button type="button" className="icon-button guide-close" aria-label="Tutup panduan awal" onClick={closeTour}><X size={18} aria-hidden="true" /></button>
      <p>Langkah {index + 1} dari {steps.length}</p>
      <h2 id="tour-step-title">{step.title}</h2>
      <p>{step.text}</p>
      {page !== step.page && <button type="button" className="text-button" onClick={() => navigate(step.page)}>Kembali ke halaman langkah ini</button>}
      <div className="guide-buttons">
        <button type="button" className="text-button" disabled={index === 0} onClick={() => go(index - 1)}>Sebelumnya</button>
        <button type="button" className="text-button" onClick={closeTour}>Lewati</button>
        <button type="button" className="guide-primary" onClick={() => index === steps.length - 1 ? closeTour() : go(index + 1)}>{index === steps.length - 1 ? "Selesai" : "Berikutnya"}</button>
      </div>
    </section>}

    <dialog ref={help} className="panel guide-dialog help-dialog" aria-labelledby="help-title">
      <button type="button" className="icon-button guide-close" aria-label="Tutup bantuan" onClick={() => help.current?.close()}><X size={18} aria-hidden="true" /></button>
      <h2 id="help-title">Bantuan & Panduan</h2>
      <button type="button" className="guide-primary" onClick={start}>Ulangi panduan awal</button>
      {helpGroups.map(([group, pages]) => <details key={group} className="guide-details">
        <summary>{group}</summary>
        <ul>{pages.map(id => <li key={id}>
          <a className="text-button" href={"#" + id} onClick={() => help.current?.close()}>{pageGuides[id][0]}</a>
          <p>{pageGuides[id][3]}</p>
        </li>)}</ul>
      </details>)}
      <details className="guide-details">
        <summary>Istilah dan indikator</summary>
        <dl>{Object.entries(glossary).map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text.join(" ")}</dd></div>)}</dl>
      </details>
      <section aria-labelledby="faq-title">
        <h3 id="faq-title">Pertanyaan umum</h3>
        <label className="guide-search">Cari pertanyaan atau jawaban
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        {matching.length === 0 && <p role="status">Belum ada jawaban yang cocok. Coba kata seperti laporan, tanggal, atau harga.</p>}
        {matching.map(([question, answer]) => <details className="guide-details" key={question}><summary>{question}</summary><p>{answer}</p></details>)}
      </section>
    </dialog>
  </>;
}
