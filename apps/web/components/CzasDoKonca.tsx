"use client";

import { useEffect, useState } from "react";

/**
 * Czas do konca licytacji / etykieta dnia w kalendarzu aukcji.
 *
 * Strona kalendarza siedzi w cache CDN kilka godzin, wiec wszystko, co zalezy
 * od "teraz", liczymy w przegladarce. Serwer renderuje bezwzgledna date
 * ("pt 20.11, 10:00"), ktora jest prawdziwa niezaleznie od wieku cache'u,
 * a po zaladowaniu dokladamy "za 3 h 20 min", "dziś", "jutro" albo
 * "zakończona". Bez tego pierwszego renderu bylby blad hydratacji.
 */
const godzina = new Intl.DateTimeFormat("pl-PL", {
  timeZone: "Europe/Warsaw",
  weekday: "short",
  day: "numeric",
  month: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const kluczDnia = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" });

function wzgledny(ms: number): string {
  if (ms <= 0) return "zakończona";
  const min = Math.floor(ms / 60_000);
  if (min < 60) return `za ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `za ${h} h ${min % 60} min`;
  const d = Math.floor(h / 24);
  return `za ${d} ${d === 1 ? "dzień" : "dni"} ${h % 24} h`;
}

/** "pt 20.11, 10:00" + po zaladowaniu "· za 3 h 20 min". */
export function CzasDoKonca({ iso }: { iso: string }) {
  const [teraz, setTeraz] = useState<number | null>(null);
  useEffect(() => {
    setTeraz(Date.now());
    const t = setInterval(() => setTeraz(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  const koniec = new Date(iso).getTime();
  const rel = teraz != null ? wzgledny(koniec - teraz) : null;
  return (
    <span className={rel === "zakończona" ? "text-neutral-600" : undefined}>
      {godzina.format(koniec)}
      {rel && (
        <span className={rel === "zakończona" ? "" : "font-medium text-amber-300"}> · {rel}</span>
      )}
    </span>
  );
}

/** Dopisek "dziś" / "jutro" przy naglowku dnia — tylko po stronie przegladarki. */
export function DzienDopisek({ klucz }: { klucz: string }) {
  const [txt, setTxt] = useState<string | null>(null);
  useEffect(() => {
    const dzis = kluczDnia.format(new Date());
    const jutro = kluczDnia.format(new Date(Date.now() + 86_400_000));
    setTxt(klucz === dzis ? "dziś" : klucz === jutro ? "jutro" : klucz < dzis ? "zakończone" : null);
  }, [klucz]);
  return txt ? (
    <span className="rounded-md bg-amber-400/10 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-amber-300">
      {txt}
    </span>
  ) : null;
}
