import { getAukcjeMarki } from "@/lib/aukcje-marki";
import { getAukcjeModele } from "@/lib/aukcje-modele";
import { KATEGORIE } from "@/lib/filtry";
import { markaOk, miejsceOk, modelOk } from "@/lib/smiec";
import { makaMiastoHref, zgrupujParyMarkaMiasto } from "@/lib/marka-miasto";
import { PARY } from "@/lib/pary";
import { PORADNIKI } from "@/lib/poradniki";
import { getMakeCityPairs, getSitemapEntries } from "@/lib/queries";
import { makeHref, modelHref, modelKey, slugify } from "@/lib/slug";
import { getRocznikiZeStrona } from "@/lib/roczniki";
import { wmiStaty } from "@/lib/cache-filtrow";
import { vinMarkiHref, wgMarek } from "@/lib/vin";
import { WOJEWODZTWA } from "@/lib/wojewodztwa";
import type { MetadataRoute } from "next";
import { slugMiasta } from "@/lib/miasta";

const BASE = "https://autopoleasingu.pl";

/** Zrodla sprzedajace na licytacjach — ich strony maja kalendarz aukcji. */
const PLATFORMY_AUKCYJNE = new Set([
  "cararena",
  "poleasingowe",
  "pkoaukcje",
  "autoprzetarg",
  "famataukcje",
  "leasygroup",
  "dawro",
]);

/*
 * Mapa liczy sie raz na dobe. Zaciag chodzi o 3:00, wiec czesciej nie ma
 * czego zglaszac, a kazde przeliczenie to cztery agregacje po calej tabeli.
 */
export const revalidate = 86_400;

/** Bez daty Google i tak sobie poradzi, ale z data wraca po zmianie szybciej. */
function when(v: string | Date | null): Date {
  if (v instanceof Date) return v;
  return v ? new Date(v) : new Date();
}

/**
 * Mapa strony.
 *
 * Progi (>=3 oferty na segment, VIN u wiecej niz jednego zrodla) siedza
 * w zapytaniu — patrz getSitemapEntries. Chodzi o to, zeby nie zglaszac
 * adresow, ktore znikna przy najblizszym przebiegu scrapera i zostawia po
 * sobie bledy 404 w indeksie.
 *
 * POJEDYNCZE OFERTY CELOWO TU NIE WCHODZA, mimo ze jest ich najwiecej.
 *
 * Bylo ich 15 tys. na 16,7 tys. wszystkich adresow — i to one psuly cala
 * mape. Oferta zyje krotko (w pierwszym tygodniu dzialania zniknelo 1288
 * sztuk), wiec robot dostawal mape, w ktorej wiekszosc wpisow prowadzi do
 * tresci juz nieaktualnej. Na domenie bez zadnego autorytetu budzet
 * indeksowania idzie wtedy na oferty, ktore za tydzien nie beda istniec,
 * zamiast na 664 strony modeli — jedyne, ktore maja szanse cokolwiek
 * rankowac i ktore sie NIE zmieniaja.
 *
 * Oferty zostaja dostepne i podlinkowane z kazdej strony modelu, wiec robot
 * i tak do nich dojdzie. Roznica jest taka, ze przestajemy je zglaszac jako
 * priorytet.
 *
 * Priorytety sa celowo rozne. Strony modeli sa najwazniejsze: to one
 * odpowiadaja na realne zapytania ("bmw x3 poleasingowy"), maja stabilna
 * tresc i nie znikaja z dnia na dzien.
 */
/*
 * ADRESY, KTORYCH NIE ZGLASZAMY, choc strony istnieja.
 *
 * Search Console (9.10.2026) pokazal w mapie strony rzeczy, ktore nie sa ani
 * marka, ani modelem, ani miastem: marke "Other", model z cala specyfikacja
 * silnika w nazwie ("berlingo-van-1-6-hdi-euro-5-1560ccm-…") i 26 "miast",
 * ktore sa nazwami salonow ("w-j-wisniewski", "bielany-nowakowski-sp-z-o-o").
 * Zrodla wpisuja takie rzeczy w pola marka, model i miejsce. Na domenie bez
 * autorytetu kazdy zgloszony smiec zabiera wizyte robota dobrej stronie.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [surowe, makaMiastoPary, staty, roczniki, aukcjeMarki, aukcjeModele] = await Promise.all([
    getSitemapEntries(),
    getMakeCityPairs(),
    wmiStaty(),
    getRocznikiZeStrona(),
    getAukcjeMarki(),
    getAukcjeModele(),
  ]);
  /*
   * Kalendarz aukcji (20.11.2026) zmienia sie kilka razy dziennie — data
   * ostatniej zmiany = dzis, zeby robot wracal czesciej. Dotyczy huba, stron
   * marek na aukcjach i stron platform aukcyjnych (/leasingodawca/[id]).
   */
  const dzis = new Date();
  const { vins, srcs } = surowe;
  const makes = surowe.makes.filter((m) => markaOk(m.make));
  const models = surowe.models.filter((m) => markaOk(m.make) && modelOk(m.model));
  const cities = surowe.cities.filter((c) => miejsceOk(c.city));
  const markaMiasto = zgrupujParyMarkaMiasto(makaMiastoPary).filter(
    (p) => markaOk(p.make) && miejsceOk(p.city),
  );

  /*
   * Jeden adres na model, nie jeden na pisownie — patrz komentarz przy wpisach
   * modeli nizej. Mapa jest tez slownikiem dla stron rocznikow.
   */
  const modeleWgKlucza = models.reduce((acc, m) => {
    const key = `${slugify(m.make)}/${modelKey(m.model)}`;
    if (!acc.has(key)) {
      acc.set(key, { href: modelHref(m.make, m.model), updated: m.updated });
    }
    return acc;
  }, new Map<string, { href: string; updated: string }>());

  const statics: MetadataRoute.Sitemap = [
    { url: BASE, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/zrodla`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${BASE}/poleasingowe`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/porownaj`, changeFrequency: "weekly", priority: 0.8 },
    {
      url: `${BASE}/poleasingowe/dla-osoby-prywatnej`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    { url: `${BASE}/poleasingowe/na-raty`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/poleasingowe/w-leasingu`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/poleasingowe/aukcje`, lastModified: dzis, changeFrequency: "daily", priority: 0.8 },
    // Aukcje jednej marki — tylko powyzej progu z lib/aukcje-marki.ts (ten sam co na stronie).
    ...aukcjeMarki.map((m) => ({
      url: `${BASE}/poleasingowe/aukcje/${m.slug}`,
      lastModified: dzis,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    // Modele z aukcji — prog z historii zakonczonych licytacji (lib/aukcje-modele.ts).
    ...aukcjeModele.map((m) => ({
      url: `${BASE}/poleasingowe/aukcje/${m.markaSlug}/${m.modelSlug}`,
      lastModified: dzis,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    { url: `${BASE}/kalkulator-auta-z-aukcji`, changeFrequency: "monthly", priority: 0.7 },
    ...["cararena", "autoprzetarg", "dawro", "famat", "vb-leasing"].map((x) => ({
      url: `${BASE}/poradnik/aukcje-${x}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: `${BASE}/vin`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/kalkulator-pcc-samochodu`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/wycena-samochodu`, changeFrequency: "weekly", priority: 0.8 },
    // Strony VIN marek — patrz app/vin/marka/[make]; tylko marki z danymi.
    ...wgMarek(staty).map((m) => ({
      url: `${BASE}${vinMarkiHref(m.make)}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    { url: `${BASE}/dane`, changeFrequency: "daily", priority: 0.8 },
    {
      url: `${BASE}/analizy/ten-sam-vin-dwie-ceny`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${BASE}/analizy/raport-rynku-poleasingowego`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE}/analizy/utrata-wartosci`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    { url: `${BASE}/poradnik`, changeFrequency: "weekly", priority: 0.7 },
    ...PORADNIKI.map((p) => ({
      url: `${BASE}/poradnik/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    { url: `${BASE}/regulamin`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${BASE}/polityka-prywatnosci`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${BASE}/cookies`, changeFrequency: "yearly", priority: 0.2 },
  ];

  return [
    ...statics,

    ...makes.map((m) => ({
      url: `${BASE}${makeHref(m.make)}`,
      lastModified: when(m.updated),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),

    /*
     * Jeden adres na model, nie jeden na pisownie. W bazie ten sam model bywa
     * zapisany na piec sposobow ("XC60", "XC 60", "Xc-60"); scalamy je kluczem
     * bez separatorow, a do mapy trafia wariant o NAJWIEKSZEJ liczbie ofert —
     * czyli ten, na ktory strona modelu przekierowuje pozostale. Zapytanie
     * zwraca wiersze posortowane malejaco, wiec wygrywa pierwszy napotkany.
     *
     * `new Map(entries)` przy powtorzonym kluczu zostawia OSTATNI wpis, nie
     * pierwszy — przy sortowaniu malejaco dawalo to wariant NAJMNIEJSZY.
     * Stad jawne `if (!has)` zamiast konstruktora z tablicy: do mapy trafial
     * `/volvo/xc-60` z jedenastoma ofertami zamiast `/volvo/xc60` z 814.
     */
    ...[...modeleWgKlucza.values()].map((m) => ({
      url: `${BASE}${m.href}`,
      lastModified: when(m.updated),
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),

    /*
     * Strony rocznikow (31.10.2026): tylko kombinacje powyzej progu z lib/roczniki,
     * pod adresem kanonicznego modelu — rocznik bez strony modelu w mapie (smieciowa
     * marka albo model) tez wypada.
     */
    ...roczniki.flatMap((r) => {
      const m = modeleWgKlucza.get(r.klucz);
      return m
        ? [{ url: `${BASE}${m.href}/${r.year}`, changeFrequency: "daily" as const, priority: 0.7 }]
        : [];
    }),

    /*
     * Kategorie: progi cenowe, nadwozia, paliwa. Kazda odpowiada frazie,
     * ktora Google podpowiada ("auto poleasingowe do 50 tys", "poleasingowe
     * suv"), a wczesniej serwis odpowiadal na nie wylacznie parametrami
     * w adresie, ktorych wyszukiwarka nie indeksuje.
     */
    ...KATEGORIE.map((k) => ({
      url: `${BASE}/poleasingowe/${k.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),

    // Wojewodztwa — "auta poleasingowe dolnośląskie". Patrz lib/wojewodztwa.ts.
    ...WOJEWODZTWA.map((w) => ({
      url: `${BASE}/poleasingowe/${w.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),

    /*
     * Marka x miasto: "bmw warszawa poleasingowe". Do tej pory strona marki nie
     * filtrowala po miescie, a strona miasta nie filtrowala po marce — zadna
     * z 1913 istniejacych stron nie odpowiadala na te fraze. Prog pokrycia
     * (patrz lib/marka-miasto.ts) zostawia tylko pary z realna trescia zamiast
     * pelnej krzyzowki 71 marek razy ~200 miast, ktora dalaby tysiace stron
     * przelotowych.
     *
     * Priorytet nizszy niz sama strona miasta (0.9): fraza jest bardziej
     * konkretna, wiec rzadziej wpisywana wprost, ale wciaz duzo czestsza niz
     * porownania modeli.
     */
    ...markaMiasto.map((p) => ({
      url: `${BASE}${makaMiastoHref(p.make, p.city)}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),

    /*
     * Miasta maja najwyzszy priorytet po stronie glownej. Zmierzone w Planerze
     * slow kluczowych: "samochody poleasingowe warszawa" i "auta poleasingowe
     * warszawa" to po 1–10 tys. wyszukiwan miesiecznie, podczas gdy porownania
     * modeli mieszcza sie w 10–100. Warianty zapisu tej samej nazwy scalamy
     * kluczem slugu, tak jak przy modelach.
     */
    ...[
      ...cities
        .reduce((acc, c) => {
          const key = slugMiasta(c.city ?? "");
          if (key && !acc.has(key)) acc.set(key, { key, updated: c.updated });
          return acc;
        }, new Map<string, { key: string; updated: string }>())
        .values(),
    ].map((c) => ({
      url: `${BASE}/poleasingowe/${c.key}`,
      lastModified: when(c.updated),
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),

    /*
     * Leasingodawcy. "poleasingowe pko" to 1–10 tys. wyszukiwan miesiecznie
     * przy NISKIEJ konkurencji reklamowej — najlepszy stosunek wolumenu do
     * trudnosci w calym zestawie, stad priorytet rowny miastom.
     */
    ...srcs.map((s) => ({
      url: `${BASE}/leasingodawca/${s.id}`,
      lastModified: PLATFORMY_AUKCYJNE.has(s.id) ? dzis : when(s.updated),
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),

    /*
     * Porownania modeli. Nizej niz miasta i leasingodawcy, bo zmierzony
     * wolumen fraz typu "bmw x3 czy audi q5" to 10–100 wyszukiwan miesiecznie
     * wobec 1–10 tys. dla "samochody poleasingowe warszawa".
     */
    ...PARY.map((p) => ({
      url: `${BASE}/porownaj/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: p.obustronna ? 0.7 : 0.6,
    })),

    ...vins.map((v) => ({
      url: `${BASE}/vin/${v.vin}`,
      lastModified: when(v.updated),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
