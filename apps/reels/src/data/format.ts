/*
 * Formatowanie jak na stronie (apps/web: Intl pl-PL, PLN bez groszy).
 * Osobna kopia, bo apps/web nie jest pakietem do importu.
 */
const pln = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("pl-PL");

export const formatPln = (n: number) => pln.format(n);
export const formatKm = (n: number) => `${num.format(n)} km`;

/** "BMW X3 X3 20 xDrive" -> "X3 20 xDrive" (wersja bez dubla modelu), jak nazwaOferty() na stronie. */
export function cleanTrim(model: string, trim: string | null): string | null {
  const t = trim?.trim() ?? "";
  if (!t) return null;
  if (t.toLowerCase() === model.toLowerCase()) return null;
  if (t.toLowerCase().startsWith(model.toLowerCase() + " ")) return t.slice(model.length + 1);
  return t;
}

/** "Otomoto — sklepy leasingodawcow" -> "Otomoto", jak shortSource() na stronie. */
export function shortSource(name: string): string {
  return name
    .replace(/\s*\(.*\)$/, "")
    .split(/\s+[—–-]\s+/)[0]
    .trim();
}

const MIESIACE = [
  "stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca",
  "lipca", "sierpnia", "września", "października", "listopada", "grudnia",
];

/** Data po polsku w strefie Warszawy, niezaleznie od strefy maszyny. */
export function dateLabel(d: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Warsaw",
    month: "numeric",
    day: "numeric",
  }).formatToParts(d);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  return `${day} ${MIESIACE[month - 1]}`;
}

/* Etykiety jak w mailach z alertami (packages/core/src/mail.ts). */
const PALIWO: Record<string, string> = {
  petrol: "Benzyna",
  diesel: "Diesel",
  hybrid: "Hybryda",
  phev: "PHEV",
  electric: "Elektryk",
  lpg: "LPG",
  cng: "CNG",
};
const SKRZYNIA: Record<string, string> = { automatic: "Automat", manual: "Manual" };

export const fuelLabel = (f: string | null) => (f ? PALIWO[f] ?? null : null);
export const gearboxLabel = (g: string | null) => (g ? SKRZYNIA[g] ?? null : null);
