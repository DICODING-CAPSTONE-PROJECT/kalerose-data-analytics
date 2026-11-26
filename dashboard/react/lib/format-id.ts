const rupiah = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});
const count = new Intl.NumberFormat("id-ID");

export const NOT_AVAILABLE = "—";

export function money(value: number | null) {
  return value === null ? NOT_AVAILABLE : `Rp ${rupiah.format(value)}`;
}

export function number(value: number) {
  return count.format(value);
}

export function decimal(value: number, digits: number) {
  return value.toLocaleString("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function percent(value: number | null) {
  return value === null ? NOT_AVAILABLE : `${decimal(value, 2)}%`;
}

export function pValue(value: number | null) {
  if (value === null) return NOT_AVAILABLE;
  if (value === 0) return "Di bawah ketelitian hitung";
  return value < 0.001
    ? value.toExponential(3).replace(".", ",")
    : decimal(value, 4);
}

const shortMonths = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];
const longMonth = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });

export function monthName(value: string) {
  const [year, month] = value.split("-").map(Number);
  return longMonth.format(new Date(Date.UTC(year, month - 1, 1)));
}

export function shortMonth(value: string) {
  const [year, month] = value.split("-");
  return `${shortMonths[Number(month) - 1]} ${year}`;
}

export function dateTime(date: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

const products: Record<string, string> = {
  fresh: "Bunga Segar",
  artificial: "Bunga Artifisial",
  money: "Buket Uang",
  unknown_label: "Jenis Produk Belum Diketahui",
  unknown: "Belum Diketahui",
};
const segments: Record<string, string> = {
  Budget: "Hemat",
  Standard: "Standar",
  Premium: "Premium",
  Luxury: "Mewah",
  Exclusive: "Eksklusif",
};

export function productLabel(value: string) {
  return Object.hasOwn(products, value) ? products[value] : value;
}

export function segmentLabel(value: string) {
  return Object.hasOwn(segments, value) ? segments[value] : value;
}
