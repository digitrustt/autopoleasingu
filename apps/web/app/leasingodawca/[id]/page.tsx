import { AukcjeKalendarz, mapaOdniesien } from "@/components/AukcjeKalendarz";
import { AukcjeZakonczone } from "@/components/AukcjeZakonczone";
import { Crumbs } from "@/components/Crumbs";
import { MarkaGrid } from "@/components/MarkaGrid";
import { MiastaLista } from "@/components/MiastaLista";
import { OfferCard } from "@/components/OfferCard";
import { StatStrip } from "@/components/StatStrip";
import { marek, odmien, oferty, shortSource } from "@/lib/format";
import {
  getAukcjeCenyOdniesienia,
  getAukcjeKalendarz,
  getAukcjeSprzedajacy,
  getAukcjeStat30,
  getAukcjeZakonczone,
  getListings,
  getSourceCities,
  getSourceMakes,
  getSourceStats,
  getSources,
} from "@/lib/queries";
import { makeHref, slugify } from "@/lib/slug";
import {
  ArrowUpRight,
  Building2,
  CalendarClock,
  Gavel,
  History,
  MapPin,
  SlidersHorizontal,
  TrendingDown,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { slugMiasta } from "@/lib/miasta";

/*
 * Odswiezanie RAZ NA DOBE, nie co godzine.
 *
 * Zaciag chodzi o 03:37, wiec czesciej nie ma czego przeliczac. Przy 1913
 * stronach i robocie indeksujacym, ktory po nich chodzi, godzinny odswiez
 * oznaczal dwadziescia cztery razy wiecej zapytan, niz wynika ze zmian
 * w danych — i to on przekroczyl limit transferu Neona, zdejmujac caly
 * serwis na trzy dni.
 */
/*
 * 20.11.2026: 6 h zamiast doby. Strony platform aukcyjnych (CarArena, EFL, PKO,
 * AutoPrzetarg...) maja kalendarz licytacji, a licytacje koncza sie w ciagu
 * dnia. To ~30 adresow, wiec cztery rendery na dobe nic nie kosztuja.
 */
export const revalidate = 21_600;

/*
 * BEZ TEGO `revalidate` NIE DZIALA — i przez dwa miesiace nie dzialal.
 *
 * Trasa z parametrem w adresie, ktora nie eksportuje generateStaticParams,
 * jest w Next 15 renderowana przy KAZDYM zadaniu; `revalidate` jest wtedy
 * martwym zapisem. Zmierzone 5.10.2026 na produkcji: wszystkie takie strony
 * oddawaly `cache-control: private, no-store` i `x-vercel-cache: MISS`, a
 * jedyna trasa z ta funkcja ([make]/poleasingowe/[miasto]) szla z cache'u.
 * Skutek: kazde wejscie robota = funkcja + zapytania do bazy, 586 tys.
 * wywolan w miesiacu i przekroczony limit CPU na Vercelu (7 h 48 min z 4 h).
 *
 * Pusta lista znaczy: nic nie budujemy z gory (build nie dotyka bazy), a
 * kazdy adres jest liczony przy pierwszym wejsciu i trzymany przez `revalidate`.
 */
export async function generateStaticParams() {
  return [];
}

const pln = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("pl-PL");

/**
 * Adresem jest identyfikator zrodla ("pkoaukcje"), nie slug nazwy.
 *
 * Identyfikatory sa stabilne i krotkie, a nazwy zmieniaja sie razem z marka
 * ("MHC Mobility (d. Athlon)"). Adres, ktory zmienia sie przy rebrandingu
 * leasingodawcy, kosztowalby cala pozycje w wyszukiwarce.
 */
async function resolve(id: string) {
  const stats = await getSourceStats(id);
  return stats && stats.total > 0 ? stats : null;
}

/** Platformy, dla ktorych mamy poradnik z zasadami z regulaminu. */
const PORADNIKI: Record<string, string> = {
  poleasingowe: "/poradnik/aukcje-efl-poleasingowe",
  pkoaukcje: "/poradnik/aukcje-pko-leasing",
  cararena: "/poradnik/aukcje-cararena",
  autoprzetarg: "/poradnik/aukcje-autoprzetarg",
  dawro: "/poradnik/aukcje-dawro",
  famataukcje: "/poradnik/aukcje-famat",
  leasygroup: "/poradnik/aukcje-vb-leasing",
};

/** Zrodlo, ktore sprzedaje glownie na licytacjach — dostaje strone "aukcje", nie "oferty". */
const aukcyjne = (s: { total: number; auctions: number }) => s.auctions > 0 && s.auctions >= s.total * 0.5;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const s = await resolve((await params).id);
  if (!s) return { title: "Nie znaleziono źródła" };

  const krotka = shortSource(s.name);
  /*
   * Platformy aukcyjne: Search Console pokazuje zapytania "dawro aukcje",
   * "autoprzetarg aukcje", "vb leasing aukcje", "alior aukcje" na pozycjach
   * 5-10 — tytul ma mowic o aukcjach, a nie o "ofertach".
   */
  // "FAMAT Aukcje" ma juz slowo w nazwie — bez "FAMAT Aukcje aukcje".
  const zAukcjami = /aukcj/i.test(krotka) ? krotka : `${krotka} aukcje`;
  const title = aukcyjne(s)
    ? `${zAukcjami} — ${num.format(s.auctions)} ${odmien(s.auctions, "auto", "auta", "aut")} na licytacji, terminy i ceny`
    : `${krotka} — samochody poleasingowe (${num.format(s.total)} ${oferty(s.total)})`;
  const description = aukcyjne(s)
    ? `Licytacje ${s.name}: ${num.format(s.auctions)} aut, ${num.format(s.makes)} ${marek(s.makes)}. ` +
      "Kalendarz końca licytacji, za ile poszły podobne auta i ile kosztują u dealerów, " +
      "ostatnio zakończone aukcje. Aktualizowane kilka razy dziennie."
    : `Aktualne auta poleasingowe z ${s.name}: ${num.format(s.total)} ${oferty(s.total)}, ` +
      `${num.format(s.makes)} ${marek(s.makes)}` +
      (s.minPrice ? `, ceny od ${pln.format(s.minPrice)}` : "") +
      `. Porównane z medianą rynkową i z ofertami pozostałych 25 źródeł.`;

  return {
    title,
    description,
    alternates: { canonical: `/leasingodawca/${s.id}` },
    openGraph: { title, description, type: "website" },
  };
}

export default async function SourcePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await resolve(id);
  if (!s) notFound();

  const aukcje = aukcyjne(s);
  /*
   * Dwie tury zapytan zamiast dziewieciu naraz (20.11.2026). Pula ma 5
   * polaczen do poolera Supabase w trybie transakcyjnym; przy 9 rownoczesnych
   * zapytaniach postgres-js zaczyna je kolejkowac na jednym polaczeniu
   * i strona AutoPrzetargu wisiala lokalnie do limitu (zapytanie czekalo po
   * stronie bazy w ClientRead). Tura po <= 4 zapytania tego nie robi.
   */
  const [marki, miasta, oferty, wszystkie] = await Promise.all([
    getSourceMakes(id),
    getSourceCities(id),
    aukcje ? Promise.resolve([]) : getListings({ source: id, sort: "deal_desc", withPrice: "1" }, 1, 24),
    getSources(),
  ]);
  const [kalendarz, odniesieniaRows, zakonczone, stat30, sprzedajacy] = aukcje
    ? await Promise.all([
        getAukcjeKalendarz(id),
        getAukcjeCenyOdniesienia(),
        getAukcjeZakonczone(id, 12),
        getAukcjeStat30(id),
        getAukcjeSprzedajacy(id),
      ])
    : [[], [], [], null, []];

  const krotka = shortSource(s.name);
  const inne = wszystkie.filter((x) => x.id !== id && x.active > 0).slice(0, 24);
  const odniesienia = mapaOdniesien(odniesieniaRows);
  const zTerminem = kalendarz.filter((w) => w.auctionEndsAt != null).length;

  /* FAQ z liczbami dla platform aukcyjnych — patrz komentarz przy tytule. */
  const faq = aukcje
    ? [
        ...(stat30 && stat30.zakonczone >= 10 && stat30.mediana != null
          ? [
              {
                q: `Za ile sprzedają się auta na aukcjach ${krotka}?`,
                a:
                  `Licytacje zakończone na ${krotka} w ostatnich 30 dniach: ${num.format(stat30.zakonczone)}. ` +
                  `Mediana ostatniej widocznej oferty to ` +
                  `${pln.format(stat30.mediana)} brutto (cena końcowa mogła być nieco wyższa).`,
              },
            ]
          : []),
        {
          q: `Kiedy kończą się aukcje ${krotka}?`,
          a:
            zTerminem > 0
              ? `Termin końca podajemy przy każdej licytacji w kalendarzu powyżej, z godziną i czasem, ` +
                `który został. Teraz ${num.format(zTerminem)} z ${num.format(kalendarz.length)} aut ma znany termin.`
              : `${krotka} nie podaje terminu końca na liście aukcji — sprawdzisz go na stronie ` +
                "konkretnej licytacji u organizatora.",
        },
        /*
         * AutoPrzetarg i leasyGROUP nie podaja sprzedajacego przy aukcji, ale maja
         * leasingodawcow w nazwie zrodla — a ludzie szukaja ich z nazwy:
         * "alior aukcje" (poz. 9,7), "santander leasing aukcje" (12,9),
         * "vb leasing aukcje" (8,1) w Search Console, 28 dni do 14.11.2026.
         */
        ...(sprzedajacy.length <= 1 && /\((.+)\)/.test(s.name)
          ? [
              {
                q: `Czyje auta są na aukcjach ${krotka}?`,
                a:
                  `Na ${krotka} licytowane są auta leasingodawców: ${s.name.match(/\((.+)\)/)?.[1]}. ` +
                  "To samochody po zakończonych umowach leasingu i wynajmu — wszystkie aktualne " +
                  "licytacje z tej platformy są w kalendarzu powyżej.",
              },
            ]
          : []),
        ...(sprzedajacy.length > 1
          ? [
              {
                q: `Kto sprzedaje auta na ${krotka}?`,
                a:
                  "Na tej platformie wystawia kilku leasingodawców. Teraz najwięcej aut mają: " +
                  sprzedajacy
                    .slice(0, 4)
                    .map((x) => `${x.seller} (${num.format(x.total)})`)
                    .join(", ") +
                  ".",
              },
            ]
          : []),
      ]
    : [];
  const jsonLd =
    faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-6">
      <Crumbs items={[{ label: "Źródła", href: "/zrodla" }, { label: krotka }]} />

      {jsonLd && (
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: dane strukturalne, tresc wlasna
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold tracking-tight text-neutral-100">
        {aukcje ? (
          <Gavel size={22} className="text-neutral-600" />
        ) : (
          <Building2 size={22} className="text-neutral-600" />
        )}
        {krotka} — {aukcje ? "aukcje aut poleasingowych" : "samochody poleasingowe"}
      </h1>
      <p className="mb-5 mt-1 max-w-[70ch] text-sm leading-relaxed text-neutral-400">
        {num.format(s.total)} aut z {s.name} — {num.format(s.makes)} marek w{" "}
        {num.format(s.cities)} miastach.{" "}
        {/*
          To zdanie jest powodem, dla ktorego ta strona ma sens obok strony
          samego leasingodawcy: u niego zobaczysz tylko jego cene, tutaj
          widac ja na tle 25 pozostalych zrodel.
        */}
        Ceny porównujemy z medianą rynkową liczoną z wszystkich 26 źródeł, więc od razu widać,
        które z tych ofert odstają w dół — dziś {num.format(s.deals)}.
        {s.auctions > 0 && (
          <>
            {" "}
            Licytacje z pozostałych platform:{" "}
            <Link href="/poleasingowe/aukcje" className="text-accent hover:underline">
              wszystkie aukcje aut poleasingowych
            </Link>
            .
          </>
        )}
      </p>

      <StatStrip
        items={[
          { label: "Ofert", value: num.format(s.total), hint: `${s.makes} marek` },
          {
            label: "Mediana",
            value: s.medianPrice ? pln.format(s.medianPrice) : "—",
            hint: "tylko „kup teraz”",
          },
          { label: "Najtaniej", value: s.minPrice ? pln.format(s.minPrice) : "—" },
          { label: "Poniżej rynku", value: num.format(s.deals), hint: "co najmniej 10%" },
          {
            label: s.auctions > 0 ? "W tym licytacje" : "Nowych dziś",
            value: num.format(s.auctions > 0 ? s.auctions : s.newToday),
          },
        ]}
      />

      {s.baseUrl && (
        <a
          href={s.baseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-8 inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-line)] px-3 py-2 text-[13px] text-neutral-400 transition-colors hover:border-accent/70 hover:text-accent"
        >
          Strona {krotka}
          <ArrowUpRight size={14} />
        </a>
      )}

      {aukcje && kalendarz.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-neutral-100">
            <CalendarClock size={18} className="text-amber-300" />
            Kalendarz licytacji {krotka}
          </h2>
          <p className="mb-4 max-w-[75ch] text-[13px] leading-relaxed text-neutral-500">
            Licytacje według dnia zakończenia (czas polski). „Podobne na aukcjach” to mediana
            ostatniej widocznej oferty w zakończonych licytacjach tego samego modelu i rocznika
            (wszystkie platformy, 4 miesiące), „u dealerów” — mediana ofert „kup teraz”.{" "}
            {PORADNIKI[id] && (
              <Link href={PORADNIKI[id]} className="text-accent hover:underline">
                Zasady licytacji na {krotka}
              </Link>
            )}
            {PORADNIKI[id] && " · "}
            <Link href="/poleasingowe/aukcje" className="text-accent hover:underline">
              kalendarz wszystkich platform
            </Link>
          </p>
          <AukcjeKalendarz
            wiersze={kalendarz}
            odniesienia={odniesienia}
            naDzien={20}
            dni={10}
            pokazPlatforme={false}
            wiecejHref={`/?kind=auction&source=${encodeURIComponent(id)}`}
          />
        </section>
      )}

      {aukcje && zakonczone.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-neutral-100">
            <History size={18} className="text-neutral-500" />
            Ostatnio zakończone na {krotka}
          </h2>
          <p className="mb-3 text-[13px] text-neutral-500">
            Ostatnia kwota, jaką widzieliśmy przed końcem licytacji — końcowa mogła być nieco wyższa.
          </p>
          <AukcjeZakonczone wiersze={zakonczone} pokazPlatforme={false} />
        </section>
      )}

      {faq.length > 0 && (
        <section className="mb-10 max-w-[80ch]">
          <h2 className="mb-3 text-lg font-semibold text-neutral-100">Pytania o aukcje {krotka}</h2>
          <dl className="space-y-3">
            {faq.map((f) => (
              <div
                key={f.q}
                className="rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] px-4 py-3"
              >
                <dt className="text-[15px] font-medium text-neutral-100">{f.q}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-neutral-400">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {marki.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg font-semibold text-neutral-100">Marki w {krotka}</h2>
          <MarkaGrid marki={marki} />
        </section>
      )}

      {miasta.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-neutral-100">
            <MapPin size={17} className="text-neutral-600" />
            Gdzie stoją auta z {krotka}
          </h2>
          <MiastaLista
            miasta={miasta.map((m) => ({
              city: m.city ?? "",
              href: `/poleasingowe/${slugMiasta(m.city ?? "")}`,
              total: m.total,
            }))}
          />
        </section>
      )}

      {oferty.length > 0 && (
        <section className="mb-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-neutral-100">
              {s.auctions > 0 ? (
                <Gavel size={17} className="text-violet-400" />
              ) : (
                <TrendingDown size={17} className="text-emerald-400" />
              )}
              Najlepsze okazje — {krotka}
            </h2>
            <Link
              href={`/?source=${encodeURIComponent(id)}`}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--color-line)] px-3 py-1.5 text-[13px] text-neutral-400 transition-colors hover:border-accent/70 hover:text-accent"
            >
              <SlidersHorizontal size={14} />
              Wszystkie {num.format(s.total)} z filtrami
            </Link>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
            {oferty.map((o, i) => (
              <OfferCard key={o.id} o={o} index={i} />
            ))}
          </div>
        </section>
      )}

      {inne.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold text-neutral-100">Pozostali leasingodawcy</h2>
          <ul className="flex flex-wrap gap-2">
            {inne.map((x) => (
              <li key={x.id}>
                <Link
                  href={`/leasingodawca/${x.id}`}
                  className="flex items-baseline gap-1.5 rounded-lg border border-[var(--color-line)] px-2.5 py-1.5 text-[13px] text-neutral-300 transition-colors hover:border-accent/70 hover:text-accent"
                >
                  {shortSource(x.name)}
                  <span className="text-[11px] tabular-nums text-neutral-600">
                    {num.format(x.active)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
