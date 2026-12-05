import { Info } from "lucide-react";
import { charts, glossary, pageGuides, quickActions, type GuidePage } from "./content";

export function PageGuide({ page }: { page: GuidePage }) {
  const [, purpose, information, use, caution, next] = pageGuides[page];
  return <details className="guide-details page-guide" key={page}>
    <summary>Cara menggunakan halaman ini</summary>
    <dl>{[["Tujuan", purpose], ["Isi halaman", information], ["Cara memakai", use], ["Perhatikan", caution], ["Langkah berikutnya", next]].map(([label, text]) =>
      <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
  </details>;
}

export function MetricInfo({ label }: { label: string }) {
  const key = Object.keys(glossary).find(term => term.toLocaleLowerCase("id") === label.toLocaleLowerCase("id")) as keyof typeof glossary | undefined;
  if (!key) return null;
  return <details className="guide-details metric-guide">
    <summary aria-label={`Arti ${label}`} title={`Arti ${label}`}><Info size={16} aria-hidden="true" /></summary>
    <p>{glossary[key][0]} {glossary[key][1]}</p>
  </details>;
}

export function ChartGuide({ chart, observation }: { chart: keyof typeof charts; observation?: string }) {
  const [summary, reading, decision, limitation] = charts[chart];
  return <div className="chart-guide">
    <p>{summary}</p>
    <details className="guide-details">
      <summary>Cara membaca grafik</summary>
      <p>{reading} {decision} {limitation}</p>
      {observation && <p className="mt-2">{observation}</p>}
    </details>
  </div>;
}

export function QuickActionPanel() {
  return <details className="panel guide-details quick-actions">
    <summary>Apa yang ingin Anda lakukan hari ini?</summary>
    <ul><li><a className="text-button" href="#catalog?action=add">Tambah produk</a></li>{quickActions.map(([label, page]) => <li key={label}><a className="text-button" href={"#" + page}>{label}</a></li>)}</ul>
  </details>;
}
