import { AukcjeKalendarz, mapaOdniesien } from "@/components/AukcjeKalendarz";
import { AukcjeZakonczone } from "@/components/AukcjeZakonczone";
import { Crumbs } from "@/components/Crumbs";
import Link from "@/components/Link";
import { StatStrip } from "@/components/StatStrip";
import { ZapisPasek } from "@/components/ZapisPasek";
import {
  getAukcjeMarki,
  getAukcjePlatformyMarki,
  getAukcjeStat30Marki,
  getAukcjeZakonczoneMarki,
} from "@/lib/aukcje-marki";
import { getAukcjeModele } from "@/lib/aukcje-modele";
import { odmien, shortSource } from "@/lib/format";
import { type AukcjaWiersz, getAukcjeCenyOdniesienia, getAukcjeKalendarz } from "@/lib/queries";
import { makeHref } from "@/lib/slug";
import { CalendarClock, Gavel, History } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

/*
 * Aukcje jednej marki (20.11.2026): "aukcje bmw poleasingowe", "mercedes
 * z aukcji leasingowej". Ten sam kalendarz co /poleasingowe/aukcje, zawezony
 * do marki, z prog 15 aktywnych licytacji — patrz lib/aukcje-marki.ts.
 *
 * Co 6 godzin, jak hub: to kalendarz, a licytacje koncza sie w ciagu dnia.
 * Kilkanascie adresow, wiec cztery rendery na dobe nic nie kosztuja.
 */
export const revalidate = 21_600;

/*
 * Pusta lista = nic nie budujemy z gory, a `revalidate` dziala. Bez tej funkcji
 * trasa z parametrem renderuje sie przy KAZDYM zadaniu — patrz komentarz
 * w app/leasingodawca/[id]/page.tsx (przekroczony limit CPU 5.10.2026).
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

/** Kalendarz pokazuje 10 dni do przodu (waga strony) — dalsze terminy i tak sa w "i jeszcze N". */
const HORYZONT_DNI = 10;

async function resolve(slug: string) {
  const marki = await getAukcjeMarki();
  const m = marki.find((x) => x.slug === slug.toLowerCase());
  return m ? { marka: m, marki } : null;
}

function aut(n: number) {
  return `${num.format(n)} ${odmien(n, "auto", "auta", "aut")}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ marka: string }>;
}): Promise<Metadata> {
  const found = await resolve((await params).marka);
  if (!found) return { title: "Nie znaleziono aukcji" };
  const { marka } = found;
  const platformy = await getAukcjePlatformyMarki(marka.warianty);

  const pelny = `Aukcje ${marka.make} poleasingowe — ${aut(marka.total)} na licytacji, terminy i ceny`;
  const krotszy = `Aukcje ${marka.make} poleasingowe — ${aut(marka.total)} na licytacji`;
  const title =
    pelny.length <= 65 ? pelny : krotszy.length <= 65 ? krotszy : `Aukcje ${marka.make} poleasingowe — kalendarz`;
  const nazwy = platformy.slice(0, 3).map((p) => shortSource(p.name));
  const description =
    `${aut(marka.total)} ${marka.make} na licytacji` +
    (nazwy.length > 0 ? ` (${nazwy.join(", ")}${platformy.length > 3 ? " i inne" : ""})` : "") +
    " w jednym kalendarzu: kiedy kończy się licytacja, za ile poszły podobne egzemplarze " +
    "i ile kosztują u dealerów. Aktualizowane kilka razy dziennie.";

  return {
    title,
    description,
    alternates: { canonical: `/poleasingowe/aukcje/${marka.slug}` },
    openGraph: { title, description, type: "website" },
  };
}

export default async function AukcjeMarki({ params }: { params: Promise<{ marka: string }> }) {
  const found = await resolve((await params).marka);
  if (!found) notFound();
  const { marka, marki } = found;

  // Tury po <= 3 zapytania — patrz komentarz w app/poleasingowe/aukcje/page.tsx.
  const [kalendarze, odniesieniaRows, wszystkieModele] = await Promise.all([
    Promise.all(marka.warianty.map((v) => getAukcjeKalendarz(undefined, v))),
    getAukcjeCenyOdniesienia(),
    getAukcjeModele(),
  ]);
  const [zakonczone, stat30, platformy] = await Promise.all([
    getAukcjeZakonczoneMarki(marka.warianty, 12),
    getAukcjeStat30Marki(marka.warianty),
    getAukcjePlatformyMarki(marka.warianty),
  ]);
  const modeleMarki = wszystkieModele.filter((x) => x.markaSlug === marka.slug);

  // Kilka zapisow marki = kilka list; scalamy i sortujemy jak getAukcjeKalendarz.
  const wszystkie: AukcjaWiersz[] = kalendarze.flat().sort((a, b) => {
    const ta = a.auctionEndsAt?.getTime() ?? Number.POSITIVE_INFINITY;
    const tb = b.auctionEndsAt?.getTime() ?? Number.POSITIVE_INFINITY;
    return ta - tb;
  });
  const zTerminem = wszystkie.filter((w) => w.auctionEndsAt != null).length;
  const granica = Date.now() + HORYZONT_DNI * 86_400_000;
  const kalendarz = wszystkie.filter((w) => !w.auctionEndsAt || w.auctionEndsAt.getTime() <= granica);
  const odniesienia = mapaOdniesien(odniesieniaRows);
  const inne = marki.filter((m) => m.slug !== marka.slug);
  const wiecejHref = `/?kind=auction&make=${encodeURIComponent(marka.make)}`;

  const faq = [
    ...(stat30.zakonczone >= 5 && stat30.mediana != null
      ? [
          {
            q: `Za ile sprzedają się ${marka.make} na aukcjach poleasingowych?`,
            a:
              `Zakończone licytacje ${marka.make} w ostatnich 30 dniach: ${num.format(stat30.zakonczone)}. ` +
              `Mediana ostatniej widocznej oferty: ${pln.format(stat30.mediana)} brutto (cena końcowa ` +
              "mogła być nieco wyższa). Przy każdym aucie w kalendarzu pokazujemy, za ile poszły " +
              "podobne egzemplarze tego samego modelu i rocznika.",
          },
        ]
      : []),
    ...(platformy.length > 0
      ? [
          {
            q: `Na jakich platformach są aukcje ${marka.make}?`,
            a:
              `Teraz ${marka.make} na licytacji mają: ` +
              platformy.map((p) => `${shortSource(p.name)} (${num.format(p.total)})`).join(", ") +
              ". Każda platforma ma własne zasady — konto, wadium, prowizję i terminy odbioru " +
              "sprawdź u organizatora przed licytacją.",
          },
        ]
      : []),
    {
      q: `Kiedy kończą się aukcje ${marka.make}?`,
      a:
        `Aut ${marka.make} na licytacji ze znanym terminem końca: ${num.format(zTerminem)} ` +
        `z ${num.format(wszystkie.length)}. Kalendarz powyżej układa je według dnia zakończenia, ` +
        "z godziną i czasem, który został. Pozostałe platformy podają termin dopiero na stronie aukcji.",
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
          { label: "Kategorie", href: "/poleasingowe" },
          { label: "Aukcje", href: "/poleasingowe/aukcje" },
          { label: marka.make },
        ]}
      />

      <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold tracking-tight text-neutral-100">
        <Gavel size={22} className="text-neutral-600" />
        Aukcje {marka.make} poleasingowe
      </h1>
      <p className="mb-6 mt-1 max-w-[70ch] text-sm leading-relaxed text-neutral-400">
        {`Na licytacji: ${aut(wszystkie.length)} ${marka.make} z ${num.format(platformy.length)} ` +
          `${odmien(platformy.length, "platformy", "platform", "platform")} aukcyjnych leasingodawców. ` +
          "Przy każdym aucie widać, kiedy kończy się licytacja, za ile poszły podobne egzemplarze " +
          "i ile kosztują u dealerów. Ceny pokazujemy brutto."}{" "}
        <Link href={makeHref(marka.make)} className="text-accent hover:underline">
          {marka.make} poleasingowe „kup teraz”
        </Link>
        {" · "}
        <Link href="/poleasingowe/aukcje" className="text-accent hover:underline">
          aukcje wszystkich marek
        </Link>
      </p>

      <StatStrip
        items={[
          {
            label: "Na licytacji",
            value: num.format(wszystkie.length),
            hint: `${num.format(platformy.length)} ${odmien(platformy.length, "platforma", "platformy", "platform")}`,
          },
          { label: "Z terminem końca", value: num.format(zTerminem) },
          { label: "Zakończone w 30 dni", value: num.format(stat30.zakonczone) },
          {
            label: "Mediana ostatniej oferty",
            value: stat30.mediana != null ? pln.format(stat30.mediana) : "—",
            hint: "zakończone, 30 dni",
          },
        ]}
      />

      <section className="mb-10">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-neutral-100">
          <CalendarClock size={18} className="text-amber-300" />
          Kalendarz licytacji {marka.make}
        </h2>
        <p className="mb-4 max-w-[75ch] text-[13px] leading-relaxed text-neutral-500">
          Licytacje {marka.make} z najbliższych {HORYZONT_DNI} dni według dnia zakończenia (czas
          polski). „Podobne na aukcjach” to mediana ostatniej widocznej oferty w zakończonych
          licytacjach tego samego modelu i rocznika z ostatnich 4 miesięcy, „u dealerów” — mediana
          ofert „kup teraz”. Pokazujemy je tylko przy co najmniej 3 autach w porównaniu.
        </p>
        <AukcjeKalendarz wiersze={kalendarz} odniesienia={odniesienia} naDzien={10} wiecejHref={wiecejHref} />
      </section>

      {modeleMarki.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-1 text-lg font-semibold text-neutral-100">
            Za ile idą modele {marka.make} na aukcjach
          </h2>
          <p className="mb-3 text-[13px] text-neutral-500">
            Ceny z zakończonych licytacji według rocznika, obok cen u dealerów. W nawiasie: licytacje
            zakończone w ostatnich 90 dniach.
          </p>
          <ul className="flex flex-wrap gap-2">
            {modeleMarki.map((x) => (
              <li key={x.modelSlug}>
                <Link
                  href={`/poleasingowe/aukcje/${x.markaSlug}/${x.modelSlug}`}
                  className="flex items-baseline gap-2 rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] px-3 py-2 text-[13px] text-neutral-200 hover:border-accent/70 hover:text-accent"
                >
                  {marka.make} {x.model}
                  <span className="text-[11px] tabular-nums text-neutral-600">{num.format(x.zakonczone)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {zakonczone.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-neutral-100">
            <History size={18} className="text-neutral-500" />
            Ostatnio zakończone aukcje {marka.make}
          </h2>
          <p className="mb-3 max-w-[75ch] text-[13px] leading-relaxed text-neutral-500">
            Ostatnia kwota, jaką widzieliśmy przed końcem licytacji — końcowa mogła być nieco wyższa.
          </p>
          <AukcjeZakonczone wiersze={zakonczone} limit={12} />
        </section>
      )}

      <section className="mb-10 max-w-[80ch]">
        <h2 className="mb-3 text-lg font-semibold text-neutral-100">Pytania o aukcje {marka.make}</h2>
        <dl className="space-y-3">
          {faq.map((f) => (
            <div key={f.q} className="rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] px-4 py-3">
              <dt className="text-[15px] font-medium text-neutral-100">{f.q}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-neutral-400">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {platformy.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 text-lg font-semibold text-neutral-100">Platformy z aukcjami {marka.make}</h2>
          <ul className="flex flex-wrap gap-2">
            {platformy.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/leasingodawca/${p.id}`}
                  className="flex items-baseline gap-2 rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] px-3 py-2 text-[13px] text-neutral-200 hover:border-accent/70 hover:text-accent"
                >
                  {shortSource(p.name)}
                  <span className="text-[11px] tabular-nums text-neutral-600">{num.format(p.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {inne.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 text-lg font-semibold text-neutral-100">Aukcje innych marek</h2>
          <ul className="flex flex-wrap gap-2">
            {inne.map((m) => (
              <li key={m.slug}>
                <Link
                  href={`/poleasingowe/aukcje/${m.slug}`}
                  className="flex items-baseline gap-2 rounded-lg border border-[var(--color-line)] px-2.5 py-1.5 text-[13px] text-neutral-300 transition-colors hover:border-accent/70 hover:text-accent"
                >
                  {m.make}
                  <span className="text-[11px] tabular-nums text-neutral-600">{num.format(m.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ZapisPasek
        typ="aukcje"
        tytul={`Powiadomić o nowych aukcjach ${marka.make}?`}
        opis={`Codziennie sprawdzamy wszystkie platformy aukcyjne. Jeden mail dziennie, gdy dojdą nowe licytacje ${marka.make}.`}
        label={`aukcje ${marka.make}`}
        filters={{ kind: "auction", make: marka.make }}
      />
    </main>
  );
}
