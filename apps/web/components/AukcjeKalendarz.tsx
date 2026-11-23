import { CarImage } from "@/components/CarImage";
import { CzasDoKonca, DzienDopisek } from "@/components/CzasDoKonca";
import Link from "@/components/Link";
import { odmien, shortSource } from "@/lib/format";
import type { AukcjaWiersz, CenaOdniesienia } from "@/lib/queries";
import { markaOk, modelOk } from "@/lib/smiec";

/**
 * Kalendarz licytacji — wiersze pogrupowane po dniu konca (czas polski).
 *
 * Przy kazdym aucie dwa odniesienia, ktorych nie pokazuje zadna platforma:
 * za ile poszly podobne auta na aukcjach i ile kosztuja u dealerow. Pokazujemy
 * je tylko przy co najmniej 3 sztukach w koszyku (ta sama marka, model,
 * rocznik) — z jednej czy dwoch liczb mediana bylaby zgadywaniem.
 *
 * Bez procentow "taniej o X%": aktualna oferta w licytacji rosnie do konca,
 * wiec porownanie jej z cena dealera wygladaloby jak okazja, ktorej nie ma.
 */

const pln = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("pl-PL");
const kluczDnia = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" });
const etykietaDnia = new Intl.DateTimeFormat("pl-PL", {
  timeZone: "Europe/Warsaw",
  weekday: "long",
  day: "numeric",
  month: "long",
});

const MIN_KOSZYK = 3;

export function mapaOdniesien(rows: CenaOdniesienia[]) {
  return new Map(rows.map((r) => [`${r.mk}|${r.md}|${r.rok}`, r]));
}

type Grupa = { klucz: string; etykieta: string; wiersze: AukcjaWiersz[] };

function grupuj(wiersze: AukcjaWiersz[]): { dni: Grupa[]; bezTerminu: AukcjaWiersz[] } {
  const dni = new Map<string, Grupa>();
  const bezTerminu: AukcjaWiersz[] = [];
  for (const w of wiersze) {
    if (!markaOk(w.make) || !modelOk(w.model)) continue;
    if (!w.auctionEndsAt) {
      bezTerminu.push(w);
      continue;
    }
    const klucz = kluczDnia.format(w.auctionEndsAt);
    let g = dni.get(klucz);
    if (!g) {
      g = { klucz, etykieta: etykietaDnia.format(w.auctionEndsAt), wiersze: [] };
      dni.set(klucz, g);
    }
    g.wiersze.push(w);
  }
  return { dni: [...dni.values()].sort((a, b) => a.klucz.localeCompare(b.klucz)), bezTerminu };
}

function Wiersz({
  w,
  odniesienia,
  pokazPlatforme,
}: {
  w: AukcjaWiersz;
  odniesienia: Map<string, CenaOdniesienia>;
  pokazPlatforme: boolean;
}) {
  const ref = w.year != null ? odniesienia.get(`${w.make.toLowerCase()}|${w.model.toLowerCase()}|${w.year}`) : undefined;
  const aukcja = ref && ref.n_aukcja >= MIN_KOSZYK ? ref.aukcja : null;
  const dealer = ref && ref.n_dealer >= MIN_KOSZYK ? ref.dealer : null;
  const meta = [
    w.year,
    w.mileageKm != null ? `${num.format(w.mileageKm)} km` : null,
    w.fuel,
    w.city,
    pokazPlatforme ? shortSource(w.sourceName) : w.seller,
  ].filter(Boolean);

  return (
    <li className="border-b border-[var(--color-line)] last:border-0">
      <Link
        href={`/oferta/${w.id}`}
        className="flex flex-wrap items-center gap-3 px-3 py-2.5 transition-colors hover:bg-white/[0.02] sm:flex-nowrap"
      >
        <div className="h-[60px] w-[80px] shrink-0 overflow-hidden rounded-md bg-neutral-900">
          <CarImage src={w.thumbnailUrl} alt={`${w.make} ${w.model}`} className="h-full w-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-medium text-neutral-100">
            {w.make} {w.model}
          </div>
          <div className="truncate text-[12px] text-neutral-500">{meta.join(" · ")}</div>
          {(aukcja != null || dealer != null) && (
            <div className="mt-0.5 text-[12px] text-neutral-400">
              {aukcja != null && (
                <span>
                  podobne na aukcjach: ~{pln.format(aukcja)}
                  <span className="text-neutral-600"> ({ref?.n_aukcja})</span>
                </span>
              )}
              {aukcja != null && dealer != null && <span className="text-neutral-700"> · </span>}
              {dealer != null && (
                <span>
                  u dealerów: ~{pln.format(dealer)}
                  <span className="text-neutral-600"> ({ref?.n_dealer})</span>
                </span>
              )}
            </div>
          )}
        </div>
        <div className="ml-auto shrink-0 text-right">
          <div className="text-[14px] font-semibold tabular-nums text-neutral-100">
            {w.priceGross != null ? pln.format(w.priceGross) : "cena u organizatora"}
          </div>
          <div className="text-[12px] tabular-nums text-neutral-500">
            {w.auctionEndsAt ? <CzasDoKonca iso={w.auctionEndsAt.toISOString()} /> : "termin u organizatora"}
          </div>
        </div>
      </Link>
    </li>
  );
}

export function AukcjeKalendarz({
  wiersze,
  odniesienia,
  naDzien = 12,
  dni: maxDni = 7,
  pokazPlatforme = true,
  wiecejHref,
}: {
  wiersze: AukcjaWiersz[];
  odniesienia: Map<string, CenaOdniesienia>;
  /** Ile aut pokazac pod jednym dniem; reszta jako "i jeszcze N". */
  naDzien?: number;
  /**
   * Ile najblizszych dni z licytacjami pokazac. Calosc to ~30 dni i ~1,2 MB
   * HTML — za ciezko na telefon. Dalsze terminy sa w liscie z filtrami.
   */
  dni?: number;
  pokazPlatforme?: boolean;
  /** Dokad prowadzi "i jeszcze N" — lista z filtrami. */
  wiecejHref: string;
}) {
  const { dni, bezTerminu } = grupuj(wiersze);
  const pozniej = dni.slice(maxDni).reduce((n, g) => n + g.wiersze.length, 0);
  const grupy: Grupa[] = [
    ...dni.slice(0, maxDni),
    ...(bezTerminu.length > 0
      ? [{ klucz: "bez-terminu", etykieta: "Termin podaje organizator", wiersze: bezTerminu }]
      : []),
  ];
  if (grupy.length === 0) return null;

  return (
    <div className="space-y-5">
      {grupy.map((g) => (
        <section key={g.klucz}>
          <h3 className="mb-2 flex flex-wrap items-center gap-2 text-[15px] font-semibold capitalize text-neutral-200">
            {g.etykieta}
            {g.klucz !== "bez-terminu" && <DzienDopisek klucz={g.klucz} />}
            <span className="text-[12px] font-normal normal-case text-neutral-600">
              {num.format(g.wiersze.length)} {odmien(g.wiersze.length, "auto", "auta", "aut")}
            </span>
          </h3>
          <ul className="overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)]">
            {g.wiersze.slice(0, naDzien).map((w) => (
              <Wiersz key={w.id} w={w} odniesienia={odniesienia} pokazPlatforme={pokazPlatforme} />
            ))}
          </ul>
          {g.wiersze.length > naDzien && (
            <Link href={wiecejHref} className="mt-1.5 inline-block text-[13px] text-accent hover:underline">
              i jeszcze {num.format(g.wiersze.length - naDzien)} — wszystkie licytacje z filtrami
            </Link>
          )}
        </section>
      ))}
      {pozniej > 0 && (
        <p className="text-[13px] text-neutral-500">
          Kolejne {num.format(pozniej)} {odmien(pozniej, "licytacja kończy", "licytacje kończą", "licytacji kończy")} się
          później —{" "}
          <Link href={wiecejHref} className="text-accent hover:underline">
            zobacz wszystkie z filtrami
          </Link>
          .
        </p>
      )}
    </div>
  );
}
