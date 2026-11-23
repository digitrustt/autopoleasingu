import Link from "@/components/Link";
import type { Pytanie } from "@/components/Poradnik";
import { odmien } from "@/lib/format";
import { getAukcjeSprzedajacy, getAukcjeStat30, getSourceMakes, getSourceStats } from "@/lib/queries";

/*
 * Wspolne liczby dla poradnikow platform aukcyjnych (CarArena, AutoPrzetarg,
 * Dawro, FAMAT, leasyGROUP) — 20.11.2026.
 *
 * Zasady w poradnikach sa spisane z regulaminow i stron FAQ platform. Tu jest
 * to, czego platforma o sobie nie mowi: ile aut jest teraz na licytacji, za ile
 * realnie schodza (ostatnia widoczna oferta zakonczonych licytacji) i czyje
 * auta dominuja. Katalog z podkresleniem nie jest trasa w app routerze.
 */

const pln = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("pl-PL");

export interface LiczbyPlatformy {
  naLicytacji: number;
  zakonczone30: number;
  mediana30: number | null;
  marki: string[];
  sprzedajacy: { seller: string; total: number }[];
}

export async function liczbyPlatformy(sourceId: string): Promise<LiczbyPlatformy> {
  const [s, stat, marki, sprzedajacy] = await Promise.all([
    getSourceStats(sourceId),
    getAukcjeStat30(sourceId),
    getSourceMakes(sourceId, 3),
    getAukcjeSprzedajacy(sourceId),
  ]);
  return {
    naLicytacji: s?.auctions ?? 0,
    zakonczone30: stat?.zakonczone ?? 0,
    mediana30: stat?.mediana ?? null,
    marki: marki.map((m) => m.make),
    sprzedajacy: sprzedajacy
      .filter((x): x is { seller: string; total: number } => x.seller != null)
      .slice(0, 3),
  };
}

/** Jedno-dwa zdania z naszymi liczbami do wstepu poradnika. */
export function zdanieZDanymi(nazwa: string, d: LiczbyPlatformy): string {
  const czesci: string[] = [];
  if (d.naLicytacji > 0) {
    czesci.push(
      `Teraz widzimy na ${nazwa} ${num.format(d.naLicytacji)} ${odmien(d.naLicytacji, "auto", "auta", "aut")} na licytacji` +
        (d.marki.length > 0 ? `, najwięcej marek ${d.marki.join(", ")}` : "") +
        ".",
    );
  }
  if (d.sprzedajacy.length > 1) {
    czesci.push(
      `Najwięcej aut wystawiają: ${d.sprzedajacy.map((x) => `${x.seller} (${num.format(x.total)})`).join(", ")}.`,
    );
  }
  if (d.zakonczone30 >= 10 && d.mediana30 != null) {
    czesci.push(
      `Licytacje zakończone w ostatnich 30 dniach: ${num.format(d.zakonczone30)}, mediana ostatniej ` +
        `widocznej oferty ${pln.format(d.mediana30)} brutto.`,
    );
  }
  return czesci.join(" ");
}

/** Pytanie z liczbami do FAQ — tylko gdy jest z czego liczyc. */
export function pytanieOCene(nazwa: string, d: LiczbyPlatformy): Pytanie[] {
  if (d.zakonczone30 < 10 || d.mediana30 == null) return [];
  return [
    {
      q: `Za ile sprzedają się auta na aukcjach ${nazwa}?`,
      a:
        `Licytacje ${nazwa} zakończone w ostatnich 30 dniach, które śledzimy: ${num.format(d.zakonczone30)}. ` +
        `Mediana ostatniej widocznej oferty to ${pln.format(d.mediana30)} brutto — cena końcowa mogła być ` +
        "nieco wyższa. Konkretne auta z ostatnimi kwotami są w kalendarzu licytacji tej platformy.",
    },
  ];
}

/** Linki pod poradnikiem: kalendarz platformy, wszystkie aukcje, historia po VIN. */
export function PrzedLicytacja({ sourceId, nazwa }: { sourceId: string; nazwa: string }) {
  const link = "underline decoration-dotted underline-offset-2 hover:text-accent";
  return (
    <section className="mx-auto mb-8 max-w-[1100px] px-4">
      <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] px-4 py-3 text-[14px] leading-relaxed text-neutral-400">
        <strong className="font-medium text-neutral-200">Przed licytacją:</strong> sprawdź{" "}
        <Link href={`/leasingodawca/${sourceId}`} className={link}>
          kalendarz licytacji {nazwa}
        </Link>{" "}
        (terminy końca, za ile poszły podobne auta, ostatnio zakończone), porównaj z{" "}
        <Link href="/poleasingowe/aukcje" className={link}>
          aukcjami na pozostałych platformach
        </Link>{" "}
        i sprawdź{" "}
        <Link href="/vin" className={link}>
          historię auta po numerze VIN
        </Link>
        . Auta z aukcji kupuje się zwykle bez gwarancji, więc historia i oględziny są ważniejsze niż przy
        zakupie u dealera.
      </div>
    </section>
  );
}
