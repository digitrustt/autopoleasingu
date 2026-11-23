import { AukcjeKalendarz, mapaOdniesien } from "@/components/AukcjeKalendarz";
import { AukcjeZakonczone } from "@/components/AukcjeZakonczone";
import { Crumbs } from "@/components/Crumbs";
import Link from "@/components/Link";
import { StatStrip } from "@/components/StatStrip";
import { ZapisPasek } from "@/components/ZapisPasek";
import { PROG_MARKI_AUKCJE, getAukcjeMarki } from "@/lib/aukcje-marki";
import {
  getAukcjeModelRoczniki,
  getAukcjeZakonczoneModelu,
  znajdzModelAukcji,
} from "@/lib/aukcje-modele";
import { odmien } from "@/lib/format";
import { getAukcjeCenyOdniesienia, getAukcjeKalendarz } from "@/lib/queries";
import { makeHref, modelKey } from "@/lib/slug";
import { CalendarClock, Gavel, History, Scale } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

/*
 * Jeden model z aukcji (20.11.2026): "ford focus z aukcji", "za ile ida
 * passaty na licytacjach". Rdzeniem strony jest tabela po roczniku: mediana
 * ostatniej widocznej oferty zakonczonych licytacji (90 dni) obok mediany
 * ofert "kup teraz" u dealerow. Takiego zestawienia nie ma zadna platforma —
 * kazda widzi tylko swoje aukcje i nie zna cen dealerow.
 *
 * Prog z historii, nie z aktywnych licytacji — patrz lib/aukcje-modele.ts.
 * Odswiezanie co 6 h jak reszta kalendarza; generateStaticParams z pusta
 * lista, zeby `revalidate` w ogole dzialalo (app/leasingodawca/[id]/page.tsx).
 */
export const revalidate = 21_600;

export async function generateStaticParams() {
  return [];
}

const pln = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("pl-PL");

/** Rocznik w tabeli dopiero od 3 licytacji — z 1–2 mediana bylaby zgadywaniem. */
const MIN_W_ROCZNIKU = 3;

type Params = Promise<{ marka: string; model: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { marka, model } = await params;
  const found = await znajdzModelAukcji(marka, model);
  if (!found) return { title: "Nie znaleziono aukcji" };
  const m = found.model;
  const nazwa = `${m.make} ${m.model}`;

  const pelny = `${nazwa} z aukcji poleasingowych — ceny licytacji i terminy`;
  const krotszy = `${nazwa} z aukcji — za ile idzie na licytacjach`;
  const title = pelny.length <= 65 ? pelny : krotszy.length <= 65 ? krotszy : `${nazwa} z aukcji poleasingowych`;
  const description =
    `Za ile ${nazwa} sprzedaje się na aukcjach leasingodawców: ${num.format(m.zakonczone)} ` +
    "zakończonych licytacji z 90 dni, ceny według rocznika obok cen u dealerów" +
    (m.aktywne > 0 ? `, ${num.format(m.aktywne)} aut teraz na licytacji z terminami końca.` : ".");

  return {
    title,
    description,
    alternates: { canonical: `/poleasingowe/aukcje/${m.markaSlug}/${m.modelSlug}` },
    openGraph: { title, description, type: "website" },
  };
}

export default async function AukcjeModelu({ params }: { params: Params }) {
  const { marka: markaParam, model: modelParam } = await params;
  const found = await znajdzModelAukcji(markaParam, modelParam);
  if (!found) notFound();
  const m = found.model;
  const nazwa = `${m.make} ${m.model}`;

  // Tury po <= 3 zapytania — patrz komentarz w app/poleasingowe/aukcje/page.tsx.
  const [kalendarzeMarki, odniesieniaRows, marki] = await Promise.all([
    Promise.all(m.marki.map((v) => getAukcjeKalendarz(undefined, v))),
    getAukcjeCenyOdniesienia(),
    getAukcjeMarki(),
  ]);
  const [roczniki, zakonczone] = await Promise.all([
    getAukcjeModelRoczniki(m.marki, m.modele),
    getAukcjeZakonczoneModelu(m.marki, m.modele, 15),
  ]);

  const klucz = modelKey(m.model);
  const kalendarz = kalendarzeMarki
    .flat()
    .filter((w) => modelKey(w.model) === klucz)
    .sort(
      (a, b) =>
        (a.auctionEndsAt?.getTime() ?? Number.POSITIVE_INFINITY) -
        (b.auctionEndsAt?.getTime() ?? Number.POSITIVE_INFINITY),
    );
  const odniesienia = mapaOdniesien(odniesieniaRows);
  const tabela = roczniki.filter((r) => r.nAukcja >= MIN_W_ROCZNIKU && r.aukcja != null);
  const zDealerem = tabela.filter((r) => r.dealer != null && r.nDealer >= MIN_W_ROCZNIKU);
  const markaMaStrone = marki.some((x) => x.slug === m.markaSlug && x.total >= PROG_MARKI_AUKCJE);
  const inneModele = found.modele
    .filter((x) => x.markaSlug === m.markaSlug && modelKey(x.model) !== klucz)
    .slice(0, 16);

  /* Mediana roznic po roczniku — opisowo, bez obietnicy "zaoszczedzisz". */
  const roznice = zDealerem
    .map((r) => (r.dealer as number) - (r.aukcja as number))
    .sort((a, b) => a - b);
  const medianaRoznicy = roznice.length > 0 ? roznice[Math.floor(roznice.length / 2)] : null;

  const faq = [
    ...(tabela.length > 0
      ? [
          {
            q: `Za ile ${nazwa} sprzedaje się na aukcjach poleasingowych?`,
            a:
              `Zakończone licytacje ${nazwa} w ostatnich 90 dniach: ${num.format(m.zakonczone)}. ` +
              "Mediana ostatniej widocznej oferty według rocznika: " +
              tabela
                .slice(0, 4)
                .map((r) => `${r.year} — ${pln.format(r.aukcja as number)}`)
                .join(", ") +
              ". Cena końcowa mogła być nieco wyższa niż ostatnia oferta, którą widzieliśmy.",
          },
        ]
      : []),
    ...(medianaRoznicy != null && zDealerem.length >= 2
      ? [
          {
            q: `Ile taniej jest ${nazwa} na aukcji niż u dealera?`,
            a:
              `W rocznikach, dla których mamy obie ceny (${zDealerem.length}), mediana ofert „kup teraz” ` +
              `u dealerów jest typowo o ${pln.format(Math.abs(medianaRoznicy))} ` +
              `${medianaRoznicy >= 0 ? "wyższa" : "niższa"} niż ostatnia oferta na aukcji. To nie jest ` +
              "czysta oszczędność: dealer dolicza przygotowanie auta i gwarancję, a na aukcji kupujesz " +
              "auto w stanie, w jakim jest, często bez jazdy próbnej, z prowizją organizatora.",
          },
        ]
      : []),
    {
      q: `Gdzie są teraz aukcje ${nazwa}?`,
      a:
        kalendarz.length > 0
          ? `Na licytacji jest teraz ${num.format(kalendarz.length)} ${odmien(kalendarz.length, "egzemplarz", "egzemplarze", "egzemplarzy")} — ` +
            "kalendarz powyżej układa je według dnia zakończenia, z platformą i aktualną kwotą."
          : `W tej chwili żaden ${nazwa} nie jest na licytacji. Leasingodawcy wystawiają aukcje ` +
            "partiami, więc nowe pojawiają się zwykle w ciągu kilku dni — możesz zapisać się na powiadomienie niżej.",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-6">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: dane strukturalne, tresc wlasna
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Crumbs
        items={[
          { label: "Aukcje", href: "/poleasingowe/aukcje" },
          markaMaStrone
            ? { label: m.make, href: `/poleasingowe/aukcje/${m.markaSlug}` }
            : { label: m.make, href: makeHref(m.make) },
          { label: m.model },
        ]}
      />

      <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold tracking-tight text-neutral-100">
        <Gavel size={22} className="text-neutral-600" />
        {nazwa} z aukcji poleasingowych
      </h1>
      <p className="mb-6 mt-1 max-w-[72ch] text-sm leading-relaxed text-neutral-400">
        {`Śledzimy licytacje leasingodawców na wszystkich platformach. Zakończone licytacje ${nazwa} ` +
          `w ostatnich 90 dniach: ${num.format(m.zakonczone)}, teraz na licytacji: ${num.format(kalendarz.length)}. ` +
          "Poniżej: za ile ten model realnie schodzi na aukcjach w każdym roczniku i ile kosztuje " +
          "u dealerów. Ceny brutto."}{" "}
        <Link href={makeHref(m.make)} className="text-accent hover:underline">
          {m.make} poleasingowe „kup teraz”
        </Link>
      </p>

      <StatStrip
        items={[
          { label: "Zakończone (90 dni)", value: num.format(m.zakonczone) },
          { label: "Teraz na licytacji", value: num.format(kalendarz.length) },
          {
            label: "Typowa różnica",
            value: medianaRoznicy != null ? pln.format(Math.abs(medianaRoznicy)) : "—",
            hint: medianaRoznicy != null ? (medianaRoznicy >= 0 ? "dealer drożej" : "dealer taniej") : undefined,
          },
        ]}
      />

      {tabela.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-neutral-100">
            <Scale size={18} className="text-neutral-500" />
            {nazwa}: aukcja czy dealer — ceny według rocznika
          </h2>
          <p className="mb-3 max-w-[75ch] text-[13px] leading-relaxed text-neutral-500">
            „Aukcja” to mediana ostatniej widocznej oferty w licytacjach zakończonych w ostatnich 90
            dniach (końcowa mogła być nieco wyższa). „Dealer” to mediana aktualnych ofert „kup teraz”.
            Rocznik pokazujemy od {MIN_W_ROCZNIKU} licytacji.
          </p>
          <div className="overflow-x-auto rounded-xl border border-[var(--color-line)]">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-[var(--color-line)] text-left text-[11px] uppercase tracking-wide text-neutral-600">
                  <th className="px-4 py-2.5 font-medium">Rocznik</th>
                  <th className="px-4 py-2.5 text-right font-medium">Aukcja</th>
                  <th className="px-4 py-2.5 text-right font-medium">Przebieg</th>
                  <th className="px-4 py-2.5 text-right font-medium">Dealer</th>
                  <th className="px-4 py-2.5 text-right font-medium">Różnica</th>
                </tr>
              </thead>
              <tbody>
                {tabela.map((r) => {
                  const dealerOk = r.dealer != null && r.nDealer >= MIN_W_ROCZNIKU;
                  const roznica = dealerOk ? (r.dealer as number) - (r.aukcja as number) : null;
                  return (
                    <tr key={r.year} className="border-b border-[var(--color-line)] last:border-0">
                      <td className="px-4 py-2 font-medium text-neutral-200">{r.year}</td>
                      <td className="px-4 py-2 text-right font-semibold tabular-nums text-neutral-100">
                        {pln.format(r.aukcja as number)}
                        <span className="ml-1 text-[11px] font-normal text-neutral-600">({r.nAukcja})</span>
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums text-neutral-500">
                        {r.przebiegAukcja != null ? `${num.format(r.przebiegAukcja)} km` : "—"}
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums text-neutral-300">
                        {dealerOk ? (
                          <>
                            {pln.format(r.dealer as number)}
                            <span className="ml-1 text-[11px] text-neutral-600">({r.nDealer})</span>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums text-neutral-400">
                        {roznica != null ? `${roznica >= 0 ? "+" : "−"}${pln.format(Math.abs(roznica))}` : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {kalendarz.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-neutral-100">
            <CalendarClock size={18} className="text-amber-300" />
            {nazwa} teraz na licytacji
          </h2>
          <p className="mb-4 text-[13px] text-neutral-500">Według dnia zakończenia, czas polski.</p>
          <AukcjeKalendarz
            wiersze={kalendarz}
            odniesienia={odniesienia}
            naDzien={15}
            dni={14}
            wiecejHref={`/?kind=auction&make=${encodeURIComponent(m.make)}&model=${encodeURIComponent(m.model)}`}
          />
        </section>
      )}

      {zakonczone.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-neutral-100">
            <History size={18} className="text-neutral-500" />
            Ostatnio zakończone licytacje {nazwa}
          </h2>
          <p className="mb-3 text-[13px] text-neutral-500">
            Ostatnia kwota, jaką widzieliśmy przed końcem licytacji — końcowa mogła być nieco wyższa.
          </p>
          <AukcjeZakonczone wiersze={zakonczone} limit={15} />
        </section>
      )}

      <section className="mb-10 max-w-[80ch]">
        <h2 className="mb-3 text-lg font-semibold text-neutral-100">Pytania o {nazwa} z aukcji</h2>
        <dl className="space-y-3">
          {faq.map((f) => (
            <div key={f.q} className="rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] px-4 py-3">
              <dt className="text-[15px] font-medium text-neutral-100">{f.q}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-neutral-400">{f.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[13px] text-neutral-500">
          Policz pełny koszt zakupu:{" "}
          <Link href="/kalkulator-auta-z-aukcji" className="text-accent hover:underline">
            kalkulator auta z aukcji
          </Link>{" "}
          (VAT, prowizja, transport, rejestracja).
        </p>
      </section>

      {inneModele.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 text-lg font-semibold text-neutral-100">Inne modele {m.make} z aukcji</h2>
          <ul className="flex flex-wrap gap-2">
            {inneModele.map((x) => (
              <li key={x.modelSlug}>
                <Link
                  href={`/poleasingowe/aukcje/${x.markaSlug}/${x.modelSlug}`}
                  className="flex items-baseline gap-2 rounded-lg border border-[var(--color-line)] px-2.5 py-1.5 text-[13px] text-neutral-300 transition-colors hover:border-accent/70 hover:text-accent"
                >
                  {x.model}
                  <span className="text-[11px] tabular-nums text-neutral-600">{num.format(x.zakonczone)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ZapisPasek
        typ="aukcje"
        tytul={`Powiadomić o nowych aukcjach ${nazwa}?`}
        opis={`Codziennie sprawdzamy wszystkie platformy aukcyjne. Jeden mail dziennie, gdy dojdą nowe licytacje ${nazwa}.`}
        label={`aukcje ${nazwa}`}
        filters={{ kind: "auction", make: m.make, model: m.model }}
      />
    </main>
  );
}
