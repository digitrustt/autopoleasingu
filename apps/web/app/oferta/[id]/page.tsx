import { BackButton } from "@/components/BackButton";
import { BiezacaOferta } from "@/components/BiezacaOferta";
import { CarImage } from "@/components/CarImage";
import { Crumbs } from "@/components/Crumbs";
import { daneStrukturalnePojazdu } from "@/lib/dane-strukturalne";
import { FinansowanieBlok, RataPrzyCenie } from "@/components/FinansowanieBlok";
import { PasekOferty } from "@/components/PasekOferty";
import { PoradnikiVin } from "@/components/PoradnikiVin";
import { HistoriaBlok } from "@/components/HistoriaBlok";
import { UbezpieczenieBlok } from "@/components/UbezpieczenieBlok";
import { PrzypomnienieAukcji } from "@/components/PrzypomnienieAukcji";
import { ZapisForm } from "@/components/ZapisForm";
import { ZapisPasek } from "@/components/ZapisPasek";
import { DealBadge } from "@/components/DealBadge";
import { OfferLink } from "@/components/OfferLink";
import { PriceHistory } from "@/components/PriceHistory";
import { SimilarStrip } from "@/components/SimilarStrip";
import { MileagePrice } from "@/components/charts/MileagePrice";
import { PriceHistogram } from "@/components/charts/PriceHistogram";
import { nazwaOferty, shortSource } from "@/lib/format";
import {
  getListing,
  countCheaperThan,
  getPriceHistogram,
  getScatter,
  getSimilar,
  getYearBreakdown,
} from "@/lib/queries";
import { kategorieOferty } from "@/lib/linki-oferty";
import { kredytDlaCeny } from "@/lib/kredyt";
import { paryModelu } from "@/lib/pary";
import { makeHref, modelHref, modelKey, slugify } from "@/lib/slug";
import { getRocznikiZeStrona, rocznikHref } from "@/lib/roczniki";
import { bodySpec, driveSpec, fuelSpec, gearboxSpec } from "@/lib/spec";
import {
  ArrowUpRight,
  Banknote,
  Building2,
  Calendar,
  CalendarClock,
  ChartColumn,
  CircleSlash,
  Compass,
  Copy,
  Cylinder,
  Gauge,
  Gavel,
  History,
  MapPin,
  Palette,
  Store,
  Timer,
  Users,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { paryMarkaMiastoZeStrona, slugiMiastZeStrona } from "@/lib/cache-filtrow";
import { makaMiastoHref } from "@/lib/marka-miasto";
import { nazwaGlowna, slugMiasta } from "@/lib/miasta";

/*
 * Szesc godzin. Bylo pietnascie minut, co przy 22 tysiacach stron ofert bylo
 * najagresywniejszym ustawieniem w calym serwisie — a i tak nie moglo wykryc
 * zmiany szybciej niz zaciag, ktory chodzi raz na dobe. Krocej niz na stronach
 * marki, bo tu liczy sie cena i to, czy oferta jeszcze zyje.
 */
/*
 * Doba, nie szesc godzin. Odkad robot znow moze chodzic po ofertach (patrz
 * robots.ts), liczba renderow decyduje o obciazeniu bazy: 23 tys. ofert razy
 * cztery przeliczenia na dobe to sto tysiecy renderow, razy jedno — dwadziescia
 * trzy tysiace, czyli okolo szesnastu na minute. W ofercie i tak zmienia sie
 * wylacznie cena, a te wychwytuje odswiez po zaciagu (api/odswiez).
 */
export const revalidate = 86_400;

const pln = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("pl-PL");
const day = new Intl.DateTimeFormat("pl-PL", { day: "2-digit", month: "short", year: "numeric" });

/** Polska odmiana: "1 dzien", "3 dni", "12 dni". */
function daysPl(n: number): string {
  return n === 1 ? "1 dzień" : `${n} dni`;
}

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const id = parseId((await params).id);
  const o = id ? await getListing(id) : null;
  if (!o) return { title: "Nie znaleziono oferty" };

  const name = nazwaOferty(o.make, o.model, o.trim);
  const sprzedane = o.status !== "active";
  /*
   * "Sprzedane" JEST W TYTULE, bo tytul trafia prosto do wyniku wyszukiwania.
   * Bez tego czlowiek klika w oferte z cena, a dostaje auto, ktorego nie ma —
   * czyli dokladnie to, za co ludzie nienawidza ogloszeniowych serwisow.
   * Uczciwy tytul kosztuje troche klikniec, ale nie kosztuje zaufania.
   */
  const title = `${sprzedane ? "[Sprzedane] " : ""}${name}${o.year ? ` (${o.year})` : ""}${
    o.priceGross ? ` — ${pln.format(o.priceGross)}` : ""
  }`;
  /*
   * OPIS UKLADANY OD NAJMOCNIEJSZEGO ARGUMENTU, nie w stalej kolejnosci pol.
   *
   * Opis trafia prosto pod tytul w wynikach Google i to on decyduje o kliknieciu.
   * Poprzednia wersja zaczynala od nazwy auta (ktora czlowiek widzi juz
   * w tytule), a konczyla na nazwie zrodla — informacji, ktora nikogo nie
   * interesuje przed kliknieciem. Mediana ladowala na koncu, czyli w miejscu
   * ucinanym przez Google.
   *
   * DLACZEGO NIE JEDEN SZABLON Z "PONIZEJ RYNKU": zmierzone, tylko 28% ofert
   * ma w ogole mediane rynkowa, a 6% jest ponizej niej. Szablon oparty na
   * okazji dzialalby na garstce stron, a na reszcie zostawialby dziure albo
   * zmuszal do klamstwa. Kazda strona dostaje wiec najmocniejszy argument,
   * ktory NAPRAWDE ma.
   */
  const ile = (n: number) => `${Math.round(n * 100)}%`;
  const ponizejRynku =
    !sprzedane && o.dealScore != null && o.dealScore >= 0.05 && o.marketPrice != null
      ? `${ile(o.dealScore)} poniżej mediany rynkowej (${pln.format(o.marketPrice)}). `
      : null;

  const konkret = [
    o.year ? `rocznik ${o.year}` : null,
    o.mileageKm != null ? `${num.format(o.mileageKm)} km` : null,
    fuelSpec(o.fuel)?.label ?? null,
    o.powerHp ? `${o.powerHp} KM` : null,
  ]
    .filter(Boolean)
    .join(", ");

  const description =
    (sprzedane
      ? `Sprzedane — historia ceny i podobne egzemplarze. `
      : (ponizejRynku ?? "")) +
    `${name}` +
    (konkret ? `: ${konkret}` : "") +
    (o.priceGross && !sprzedane ? `, ${pln.format(o.priceGross)}` : "") +
    /*
     * VIN przed nazwa zrodla (20.10.2026). Kupujacy wpisuja w Google numer
     * z ogloszenia — czesto tego samego auta odsprzedawanego po aukcji
     * leasingowej — a Google pogrubia w opisie trafienie. Zrodlo idzie na
     * koniec, bo tam opis jest ucinany i nikt go nie potrzebuje do klikniecia.
     */
    (o.vin ? `. VIN ${o.vin}` : "") +
    `. Oferta poleasingowa z ${shortSource(o.sourceName)}.`;

  return {
    title,
    description,
    alternates: { canonical: `/oferta/${o.id}` },
    /*
     * SPRZEDANE OFERTY ZOSTAJA W INDEKSIE — decyzja z 17.09.2026, cofa
     * wczesniejsze `noindex`.
     *
     * Powod jest zmierzony: 42% odslon stron ofert (135 z 322 w 30 dni)
     * dotyczy aut JUZ SPRZEDANYCH. Ludzie wchodza na nie z Google i dostaja
     * historie ceny oraz podobne egzemplarze, ktore nadal sa dostepne.
     * `noindex` skazywal te strony na wypadniecie z indeksu, czyli po cichu
     * kasowal prawie polowe ruchu na ofertach. W bazie jest juz 23 tys.
     * sprzedanych wobec 21 tys. aktywnych i ta przewaga rosnie.
     *
     * Tak samo robi Otomoto i tak samo radzi Google dla towaru niedostepnego:
     * strona zostaje, status 200, a brak dostepnosci zglasza sie w danych
     * strukturalnych. Nasze JSON-LD podaje `SoldOut` (patrz
     * lib/dane-strukturalne.ts), a tytul i opis mowia "Sprzedane" wprost,
     * zeby wynik w Google nie obiecywal auta, ktorego nie ma.
     *
     * Oferty nadal NIE WCHODZA do mapy strony (patrz sitemap.ts) — zglaszanie
     * 44 tys. adresow zdusiloby 1,9 tys. stron, ktore realnie rankuja. Google
     * dochodzi do nich po linkach i to wystarcza: sam zaindeksowal ich 9,5 tys.
     */
    robots: undefined,
    openGraph: { title, description, type: "website" },
  };
}

/**
 * Jedna pozycja tabeli danych technicznych.
 *
 * Pomijamy tez goly myslnik: czesc zrodel wpisuje "-" albo "—" tam, gdzie
 * pola po prostu nie podano, a przepisany wprost wyglada na dziure w danych.
 */
function Row({
  label,
  value,
  Icon,
}: {
  label: string;
  value: React.ReactNode;
  Icon?: typeof Gauge;
}) {
  if (value == null || value === "" || value === "-" || value === "—") return null;
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[var(--color-line)] py-2 last:border-0">
      <dt className="flex items-center gap-2 text-[13px] text-neutral-500">
        {Icon && <Icon size={13} className="shrink-0 text-neutral-700" />}
        {label}
      </dt>
      <dd className="text-right text-[13px] font-medium text-neutral-200">{value}</dd>
    </div>
  );
}

export default async function OfferPage({ params }: { params: Promise<{ id: string }> }) {
  const id = parseId((await params).id);
  if (!id) notFound();

  const o = await getListing(id);
  if (!o) notFound();

  /*
   * Kontekst rynkowy tego egzemplarza. Trzy zapytania wiecej, ale to one
   * odrozniaja te strone od skopiowanego ogloszenia: pokazuja, gdzie ta
   * konkretna sztuka stoi wsrod pozostalych.
   */
  const [similar, histogram, scatter, years, tanszych, miastaZeStrona, paryZeStrona, roczniki] = await Promise.all([
    getSimilar(o),
    getPriceHistogram(o.make, o.model),
    getScatter(o.make, o.model),
    getYearBreakdown(o.make, o.model),
    // Licznik tanszych ofert osobnym zapytaniem — patrz countCheaperThan.
    o.priceGross != null ? countCheaperThan(o.make, o.model, o.priceGross) : Promise.resolve(0),
    slugiMiastZeStrona(),
    paryMarkaMiastoZeStrona(),
    getRocznikiZeStrona(),
  ]);

  /*
   * Linki do miasta i marki w miescie (22.10.2026). Oferty linkowaly do miast
   * tylko z menu — 4,7 tys. ofert z Warszawy nie wskazywalo strony Warszawy,
   * a ta stala na ~75. pozycji. Teksty linkow to dokladnie frazy z wyszukiwarki
   * ("BMW poleasingowe Warszawa"). Linkujemy tylko do stron, ktore istnieja.
   */
  const miastoSlug = o.city ? slugMiasta(o.city) : null;
  const miastoNazwa = o.city ? nazwaGlowna(o.city) : null;
  const linkMiasta = miastoSlug && miastaZeStrona.includes(miastoSlug) ? `/poleasingowe/${miastoSlug}` : null;
  const linkMarkiWMiescie =
    miastoSlug && paryZeStrona.includes(`${o.make}|${miastoSlug}`) && o.city
      ? makaMiastoHref(o.make, o.city)
      : null;

  /*
   * Kategorie (cena, nadwozie, paliwo) i porownania tego modelu — poziome
   * linkowanie z najczesciej odwiedzanego typu strony. Patrz lib/linki-oferty.ts.
   */
  const kategorie = kategorieOferty(o);

  /*
   * Strona rocznika tego auta (5.11.2026), jesli ma wlasna strone (prog w
   * lib/roczniki). Oferty to strony, ktore Google zna najlepiej — link z kazdej
   * z nich to najmocniejszy sygnal, ze rocznik jest wazny, a czlowiekowi daje
   * porownanie ceny z tym samym rocznikiem.
   */
  const kluczModelu = o.model ? `${slugify(o.make)}/${modelKey(o.model)}` : null;
  const linkRocznika =
    o.model && o.year && roczniki.some((r) => r.klucz === kluczModelu && r.year === o.year)
      ? rocznikHref(o.make, o.model, o.year)
      : null;
  const porownania = o.model ? paryModelu(o.make, o.model, 4) : [];

  const sameYear = o.year ? years.find((y) => y.year === o.year) : undefined;
  const name = [o.make, o.model].filter(Boolean).join(" ");
  const isAuction = o.offerKind === "auction";
  const gone = o.status !== "active";

  // PriceHistory sam odsiewa punkty bez ceny — patrz components/PriceHistory.tsx.
  const points = o.history;

  /*
   * Szesc pol do skrotu w kolumnie decyzyjnej. Pomijamy puste, zeby nie
   * zostawiac kratek z myslnikiem — lepiej pokazac cztery pewne dane niz
   * szesc, z ktorych dwie sa dziura.
   */
  const szybkie = [
    o.year ? { label: "Rocznik", value: String(o.year), Icon: Calendar } : null,
    o.mileageKm != null
      ? { label: "Przebieg", value: `${num.format(o.mileageKm)} km`, Icon: Gauge }
      : null,
    fuelSpec(o.fuel)
      ? { label: "Paliwo", value: fuelSpec(o.fuel)?.label ?? "", Icon: fuelSpec(o.fuel)?.Icon ?? Gauge }
      : null,
    gearboxSpec(o.gearbox)
      ? {
          label: "Skrzynia",
          value: gearboxSpec(o.gearbox)?.label ?? "",
          Icon: gearboxSpec(o.gearbox)?.Icon ?? Gauge,
        }
      : null,
    o.powerHp ? { label: "Moc", value: `${o.powerHp} KM`, Icon: Zap } : null,
    o.city ? { label: "Lokalizacja", value: o.city, Icon: MapPin } : null,
  ].filter((f): f is { label: string; value: string; Icon: typeof Gauge } => f != null);

  // Blizniak wart pokazania to taki, ktory jest TANSZY i ma porownywalna cene.
  const cheaperTwin = o.twins.find(
    (t) =>
      t.offerKind !== "auction" &&
      t.priceGross != null &&
      o.priceGross != null &&
      t.priceGross < o.priceGross,
  );

  const ld = daneStrukturalnePojazdu(o, `https://autopoleasingu.pl/oferta/${o.id}`);

  /*
   * Nakladka zapisu pokazuje TO auto, gdy czlowiek wroci do karty —
   * patrz lib/zapis-sygnal.ts. Wspolne dla przycisku w karcie i paska na telefonie.
   */
  const kontekstWyjscia = {
    nazwa: name,
    make: o.make,
    model: o.model,
    zdjecie: o.thumbnailUrl,
    zrodlo: o.sourceId,
    cena: o.priceGross,
    vin: o.vin,
    id: o.id,
    // Te same warunki co FinansowanieBlok przy cenie.
    kredyt: !gone && kredytDlaCeny(o.priceGross),
  };
  const daneWyjscia = {
    id: o.id,
    make: o.make,
    model: o.model,
    year: o.year,
    price: o.priceGross,
    source: o.sourceName,
    dealScore: o.dealScore,
    kind: o.offerKind,
  };

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-6">
      {/*
        Dane strukturalne pojazdu — dzieki nim Google pokazuje przy wyniku cene,
        rocznik i przebieg zamiast samego tytulu. To jedyna dzwignia ruchu, ktora
        nie wymaga ani lepszych pozycji, ani nowych stron, ani linkow.
      */}
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD nie ma innej drogi
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <BackButton
        fallbackHref={modelHref(o.make, o.model)}
        fallbackLabel={`Wszystkie ${name}`}
      />

      <Crumbs
        items={[
          { label: o.make, href: makeHref(o.make) },
          { label: o.model, href: modelHref(o.make, o.model) },
          { label: o.year ? `${o.year}` : "Oferta" },
        ]}
      />

      {gone && (
        /*
          Zniknieta oferta nie jest bledem 404 — adres mogl trafic do indeksu
          albo na czyjas liste. Mowimy wprost, co sie stalo, i kierujemy dalej.
        */
        /*
          Zapis stoi TUTAJ, przy samym komunikacie, a nie w bocznej kolumnie.
          Na sprzedane oferty trafia z Google kilkaset osob tygodniowo i to jest
          jedyne, co czytaja: auta juz nie ma, wiec jedyne pytanie, jakie maja
          w glowie, brzmi "a kiedy bedzie nastepne". `typ` osobny, zeby bylo
          widac, ile daje to miejsce.
        */
        <section className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3">
          <p className="flex items-center gap-2 text-sm text-amber-200">
            <CircleSlash size={16} className="shrink-0" />
            Ta oferta zniknęła ze źródła
            {o.goneAt && ` ${day.format(o.goneAt)}`} — najpewniej auto zostało sprzedane. Podobne
            egzemplarze są niżej.
          </p>
          <p className="mt-3 text-[13px] font-medium text-neutral-100">
            Dać znać, gdy pojawi się kolejne {name}?
          </p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-neutral-400">
            Sprawdzamy 26 źródeł codziennie. Jeden mail dziennie, tylko gdy jest coś nowego.
          </p>
          <div className="mt-2.5 max-w-[460px]">
            <ZapisForm
              typ="oferta-sprzedana"
              label={name}
              filters={{ make: o.make, ...(o.model ? { model: o.model } : {}) }}
            />
          </div>
        </section>
      )}

      {/*
        `order` tylko na waskim ekranie. Przy jednej kolumnie cena ladowala
        pod cala tabela danych technicznych — czyli najwazniejsza liczba na
        stronie byla widoczna dopiero po przewinieciu ekranu w dol. Na lg
        wracamy do kolejnosci zrodlowej, bo tam decyduje ona o tym, ktora
        kolumna siatki jest ktora.
      */}
      {/*
        Naglowek nad siatka, nie w kolumnie. Po przestawieniu kolejnosci na
        telefonie tytul ladowal POD cena — czyli najpierw "82 800 zl", a dopiero
        potem informacja, czego ta cena dotyczy. Nad siatka dziala dla obu
        ukladow i zostaje jednym h1 na stronie.
      */}
      <h1 className="text-2xl font-bold tracking-tight text-neutral-100">
        {name} {o.year && <span className="text-neutral-500">{o.year}</span>}
      </h1>
      {o.trim && <p className="mb-4 mt-0.5 text-sm text-neutral-400">{o.trim}</p>}

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="order-2 min-w-0 lg:order-none">
          <div className="aspect-[4/3] overflow-hidden rounded-xl border border-[var(--color-line)] bg-black/40">
            <CarImage
              src={o.thumbnailUrl}
              alt={`${name}${o.year ? ` ${o.year}` : ""}`}
              priority
              className="h-full w-full object-cover"
            />
          </div>

          {/*
            Raport historii po VIN — patrz HistoriaBlok. Takze przy sprzedanych
            (20.10.2026): to 42% wejsc na oferty, a sprzedane auto z leasingu
            czesto wraca do sprzedazy u handlarza i ktos wpisuje jego VIN
            w Google. `gdzie` rozdziela klikniecia w PostHogu.
          */}
          <HistoriaBlok
            vin={o.vin}
            gdzie={gone ? "oferta-sprzedana" : "oferta"}
            sourceId={o.sourceId}
            nazwa={name}
            wariant="duzy"
          />
          {/* VIN dla nakladki zapisu po drugiej ofercie — patrz ZapisPopup. */}
          <BiezacaOferta vin={o.vin} id={o.id} nazwa={name} kredyt={!gone && o.priceGross != null} />

          <section className="mt-6">
            {/*
              Bez szesciu pol, ktore stoja juz w skrocie przy cenie. Powtorzone
              w calosci wygladaly na desktopie jak blad — ta sama tabela dwa
              razy obok siebie.
            */}
            <h2 className="mb-2 text-lg font-semibold text-neutral-100">Pozostałe dane</h2>
            <dl className="rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] px-4 py-1">
              <Row label="Napęd" value={driveSpec(o.drive)?.label} Icon={Compass} />
              <Row
                label="Pojemność"
                value={o.engineCcm ? `${num.format(o.engineCcm)} cm³` : null}
                Icon={Cylinder}
              />
              <Row label="Nadwozie" value={o.body} Icon={bodySpec(o.body)?.Icon} />
              <Row label="Kolor" value={o.color} Icon={Palette} />
              <Row label="Miejsc" value={o.seats} Icon={Users} />
              <Row
                label="Pierwsza rejestracja"
                value={o.firstRegistrationAt ? day.format(o.firstRegistrationAt) : null}
                Icon={CalendarClock}
              />
              <Row
                label="VIN"
                value={
                  o.vin ? (
                    <Link
                      href={`/vin/${o.vin}`}
                      className="font-mono underline decoration-dotted underline-offset-2 hover:text-accent"
                    >
                      {o.vin}
                    </Link>
                  ) : null
                }
              />
              <Row label="Sprzedający" value={o.seller} Icon={Store} />
              <Row label="Źródło" value={shortSource(o.sourceName)} Icon={Building2} />
              {/*
                Ile dni oferta jest w obrocie. To jedyna liczba na tej stronie,
                ktora mowi cos o SPRZEDAJACYM, a nie o aucie: im dluzej auto
                stoi, tym wieksza dzwignia w negocjacji.
              */}
              <Row
                label="W bazie od"
                value={`${day.format(o.firstSeenAt)} · ${daysPl(
                  Math.max(0, Math.round((Date.now() - o.firstSeenAt.getTime()) / 86_400_000)),
                )}`}
                Icon={History}
              />
            </dl>
          </section>

          {/*
            Pozycja tego egzemplarza na tle rynku. To jest ta czesc strony,
            ktorej NIE MA w ogloszeniu u zrodla: sprzedawca pokazuje swoja
            cene, ale nie powie, ze piecdziesiat innych sztuk tego modelu
            stoi taniej.
          */}
          {o.priceGross != null && o.offerKind !== "auction" && histogram.counts.length > 0 && (
            <section className="mt-6">
              <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold text-neutral-100">
                <ChartColumn size={17} className="text-neutral-600" />
                Ta oferta na tle rynku
              </h2>
              <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] p-4">
                <p className="mb-4 text-[13px] leading-relaxed text-neutral-400">
                  Rozkład cen {name} w całej bazie — {num.format(histogram.total)} ofert „kup teraz” z
                  wszystkich źródeł. Zielona kreska to ta sztuka.
                </p>
                <PriceHistogram dane={histogram} marker={o.priceGross} cheaper={tanszych} />

                {sameYear && (
                  <div className="mt-4 border-t border-[var(--color-line)] pt-3">
                    <p className="text-[13px] leading-relaxed text-neutral-400">
                      Wszystkie wersje rocznika <span className="text-neutral-200">{o.year}</span>{" "}
                      mają medianę{" "}
                      <span className="font-medium text-neutral-200">
                        {pln.format(sameYear.medianPrice)}
                      </span>{" "}
                      przy {num.format(sameYear.total)} ofertach
                      {sameYear.medianMileage != null && (
                        <> i medianie przebiegu {num.format(sameYear.medianMileage)} km</>
                      )}
                      .{" "}
                      {o.priceGross < sameYear.medianPrice ? (
                        <span className="text-emerald-400">
                          Ta sztuka jest o {pln.format(sameYear.medianPrice - o.priceGross)} tańsza
                          od tej mediany.
                        </span>
                      ) : (
                        <span className="text-neutral-500">
                          Ta sztuka jest o {pln.format(o.priceGross - sameYear.medianPrice)} droższa
                          od tej mediany.
                        </span>
                      )}
                    </p>

                    {/*
                      Bez tego zdania strona sama sobie przeczy: plakietka mowi
                      "37% pod rynkiem", a akapit wyzej "drozsza od mediany
                      rocznika". Obie liczby sa poprawne, tylko licza co innego —
                      plakietka porownuje z autami o tym samym przebiegu, paliwie
                      i skrzyni, a mediana rocznika bierze WSZYSTKIE wersje,
                      lacznie z najtansza odmiana nadwozia i silnika.
                    */}
                    {o.dealScore != null && o.marketPrice != null && (
                      <p className="mt-2 text-[12px] leading-relaxed text-neutral-600">
                        Mediana rocznika obejmuje wszystkie wersje, także tańsze nadwozia i
                        słabsze silniki, więc bywa niższa od ceny konkretnego egzemplarza. Ocena
                        okazji obok liczona jest z węższego koszyka: to samo paliwo, skrzynia i
                        zbliżony przebieg.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {scatter.n >= 6 && (
            <section className="mt-6">
              <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold text-neutral-100">
                <Gauge size={17} className="text-neutral-600" />
                Cena a przebieg w tym modelu
              </h2>
              <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] p-4">
                <p className="mb-3 text-[13px] leading-relaxed text-neutral-400">
                  Każdy punkt to jedna oferta {name}. Ta sztuka jest zaznaczona na zielono —
                  jeśli leży pod linią trendu, jest tańsza, niż wynikałoby z jej przebiegu.
                </p>
                <MileagePrice dane={scatter} highlight={o.id} />
              </div>
            </section>
          )}

          {points.filter((h) => h.priceGross != null).length > 1 && (
            <section className="mt-6">
              <h2 className="mb-2 text-lg font-semibold text-neutral-100">Historia ceny</h2>
              <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] p-4">
                <PriceHistory points={points} />
              </div>
            </section>
          )}
        </div>

        {/* Kolumna decyzyjna: cena, ocena okazji i wyjscie do zrodla. */}
        <aside className="order-1 lg:order-none lg:sticky lg:top-6 lg:self-start">
          <div id="karta-ceny" className="rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] p-4">
            <p className="text-3xl font-bold tabular-nums text-neutral-100">
              {o.priceGross != null ? (
                pln.format(o.priceGross)
              ) : (
                <span className="text-xl text-zinc-400">cena na zapytanie</span>
              )}
            </p>

            {o.priceGross == null ? (
              <p className="mt-1 text-[13px] text-zinc-500">
                Sprzedawca wystawia to auto wyłącznie w leasingu albo najmie.
              </p>
            ) : isAuction ? (
              <>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[13px] text-violet-300">
                  <Gavel size={14} />
                  Aukcja — to bieżąca oferta w licytacji, nie cena zakupu.
                  {o.auctionEndsAt && (
                    <span className="flex items-center gap-1 text-violet-200">
                      <Timer size={13} />
                      koniec {day.format(o.auctionEndsAt)}
                    </span>
                  )}
                </p>
                {/*
                  Link do kalendarza (20.11.2026): strona licytacji prowadzi do
                  kalendarza swojej platformy i do zbiorczego. Bez nowych zapytan —
                  strona oferty siedzi w cache dobe.
                */}
                <p className="mt-2 text-[12px] text-neutral-500">
                  <Link href={`/leasingodawca/${o.sourceId}`} className="text-accent hover:underline">
                    Kalendarz licytacji {shortSource(o.sourceName)}
                  </Link>
                  {" · "}
                  <Link href="/poleasingowe/aukcje" className="text-accent hover:underline">
                    wszystkie aukcje
                  </Link>
                </p>
                {!gone && o.auctionEndsAt && (
                  <PrzypomnienieAukcji id={o.id} koniecIso={o.auctionEndsAt.toISOString()} />
                )}
              </>
            ) : (
              <>
                {o.priceNet != null && (
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] text-neutral-500">
                    <Banknote size={13} />
                    netto {pln.format(o.priceNet)}
                  </p>
                )}
                {!gone && kredytDlaCeny(o.priceGross) && (
                  <RataPrzyCenie ofertaId={o.id} cena={o.priceGross} />
                )}
              </>
            )}

            {o.dealScore != null && o.marketPrice != null && (
              <div className="mt-4 border-t border-[var(--color-line)] pt-4">
                <DealBadge score={o.dealScore} />
                <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
                  Mediana rynkowa dla tego rocznika, przedziału przebiegu, paliwa i skrzyni to{" "}
                  <span className="font-medium text-neutral-200">{pln.format(o.marketPrice)}</span>
                  , policzona z {o.dealSamples} porównywalnych ofert
                  {o.dealFromSold && " już sprzedanych"}.
                </p>
              </div>
            )}

            {o.twins.length > 0 && (
              /*
                Ten sam VIN u innego zrodla. Rozjazd cen miedzy kanalami siega
                kilkudziesieciu tysiecy i jest najmocniejszym sygnalem w bazie —
                dlatego nie scalamy takich ofert, tylko stawiamy obok siebie.
              */
              <div className="mt-4 border-t border-[var(--color-line)] pt-4">
                <p className="flex items-center gap-1.5 text-[13px] font-medium text-neutral-200">
                  <Copy size={13} />
                  Ta sama sztuka gdzie indziej
                </p>
                <ul className="mt-2 flex flex-col gap-2">
                  {o.twins.map((t) => {
                    const diff = o.priceGross != null && t.priceGross != null
                      ? t.priceGross - o.priceGross
                      : null;
                    return (
                      <li key={t.id}>
                        <Link
                          href={`/oferta/${t.id}`}
                          className="group flex items-center gap-2.5 rounded-lg border border-[var(--color-line)] bg-[var(--color-ink)] p-2 transition-colors hover:border-accent/40"
                        >
                          {/*
                            Zdjecie jest tu potrzebne, bo bez niego lista dwoch
                            zrodel z cenami wyglada jak tabelka i nie widac, ze
                            po obu stronach stoi TO SAMO auto.
                          */}
                          <span className="h-12 w-16 shrink-0 overflow-hidden rounded-md bg-black/40">
                            <CarImage
                              src={t.thumbnailUrl}
                              alt={`${name} — ${shortSource(t.sourceName)}`}
                              className="h-full w-full object-cover"
                            />
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] text-neutral-300 transition-colors group-hover:text-accent">
                              {shortSource(t.sourceName)}
                            </span>
                            <span className="block truncate text-[11px] text-neutral-600">
                              {[
                                t.mileageKm != null ? `${num.format(t.mileageKm)} km` : null,
                                t.city,
                              ]
                                .filter(Boolean)
                                .join(" · ") || "\u00a0"}
                            </span>
                          </span>

                          <span className="shrink-0 text-right">
                            <span className="block text-[13px] font-semibold tabular-nums text-neutral-100">
                              {t.priceGross != null ? pln.format(t.priceGross) : "—"}
                            </span>
                            {t.offerKind === "auction" ? (
                              <span className="block text-[11px] text-violet-300">licytacja</span>
                            ) : (
                              diff != null &&
                              diff !== 0 && (
                                <span
                                  className={`block text-[11px] tabular-nums ${
                                    diff < 0 ? "text-emerald-400" : "text-neutral-600"
                                  }`}
                                >
                                  {diff < 0 ? "−" : "+"}
                                  {pln.format(Math.abs(diff))}
                                </span>
                              )
                            )}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                {cheaperTwin && cheaperTwin.priceGross != null && o.priceGross != null && (
                  <p className="mt-2 text-[13px] text-emerald-400">
                    Taniej o {pln.format(o.priceGross - cheaperTwin.priceGross)} w{" "}
                    {shortSource(cheaperTwin.sourceName)}.
                  </p>
                )}
              </div>
            )}

            {/*
              Wyjscie do zrodla. Transakcja odbywa sie tam — nie sprzedajemy aut
              ani nie posredniczymy, wiec to musi byc jasne i widoczne.
            */}
            <div id="wyjscie-oferty">
            <OfferLink
              href={o.url}
              external
              sourceId={o.sourceId}
              kontekst={kontekstWyjscia}
              offer={{ ...daneWyjscia, z: "strona_oferty" }}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-black transition-colors hover:bg-white"
            >
              {gone ? "Sprawdź w źródle" : `Zobacz w ${shortSource(o.sourceName)}`}
              <ArrowUpRight size={15} />
            </OfferLink>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-neutral-600">
              Oferta i transakcja po stronie sprzedawcy. Nie pośredniczymy w sprzedaży.
            </p>

            {/*
              Kredyt ALBO ubezpieczenie, nigdy oba naraz.

              Kredyt wymaga zywej oferty z cena — bez niej nie ma czego
              finansowac. W pozostalych przypadkach (oferta sprzedana, oferta
              bez ceny) slot i tak stalby pusty, wiec wchodzi tam OC. Dlaczego
              nie jedno pod drugim: patrz komentarz w UbezpieczenieBlok —
              klikniecie w kredyt jest warte okolo czterdziesci razy wiecej,
              wiec dokladanie mu konkurencji to strata, nie dodatek.
            */}
            {!gone && o.priceGross != null ? (
              <FinansowanieBlok
                ofertaId={o.id}
                cena={o.priceGross}
                nazwa={name}
                bezKredytu={!kredytDlaCeny(o.priceGross)}
              />
            ) : (
              <UbezpieczenieBlok gdzie={gone ? "oferta-sprzedana" : "oferta-bez-ceny"} nazwa={name} />
            )}

            {/*
              Tanie auto (28.10.2026): kredytu tu nie ma (patrz lib/kredyt.ts), wiec slot
              po nim jest wolny i dostaje OC, zgodnie z zasada z UbezpieczenieBlok.
            */}
            {!gone && o.priceGross != null && !kredytDlaCeny(o.priceGross) && (
              <UbezpieczenieBlok gdzie="oferta-tanie" nazwa={name} />
            )}

            {/*
              Raport historii w karcie ceny, TYLKO NA TELEFONIE (28.10.2026). Duzy blok
              stoi pod zdjeciem, a na telefonie karta ceny jest nad zdjeciem i przed
              duzym blokiem trzeba przewinac cala karte. Ten sam komponent i ten sam
              tekst co przy zdjeciu. Osobne `gdzie`, zeby w PostHogu bylo widac, czy
              nie zabiera klikniec z kredytu.
            */}
            <div className="lg:hidden">
              <HistoriaBlok
                vin={o.vin}
                gdzie={gone ? "oferta-karta-sprzedana" : "oferta-karta"}
                sourceId={o.sourceId}
                nazwa={name}
                wariant="kolumna"
              />
            </div>

            {/*
              Zapis w kolumnie decyzyjnej, nie na dole strony.

              Zmierzone na czternastu dniach: 264 osoby na serwisie, 20 z nich
              zobaczylo nakladke z zapisem. Pasek na dole tej strony stoi pod
              tabela danych i pod podobnymi autami — jeszcze dalej niz nakladka.
              To jest jedyne miejsce strony oferty, ktore widzi kazdy.
            */}
            {/* Przy sprzedanej ofercie zapis stoi na gorze strony — patrz komunikat. */}
            {!gone && <ZapisPasek
              typ="oferta-kolumna"
              wariant="kolumna"
              tytul={`Powiadomić o kolejnych ${name}?`}
              opis={
                `Co trzecia oferta znika w ciągu tygodnia. Gdy w którymkolwiek z 26 źródeł ` +
                `pojawi się ${name}, dostaniesz maila tego samego dnia.`
              }
              label={name}
              filters={{ make: o.make, ...(o.model ? { model: o.model } : {}) }}
            />}
          </div>

          {/*
            Skrot najwazniejszych danych w kolumnie decyzyjnej.
            Pelna tabela jest nizej, ale w calosci pod linia zalamania — a to
            sa te szesc liczb, ktore czlowiek sprawdza ZANIM zdecyduje, czy
            w ogole warto czytac dalej. Prawa kolumna i tak stala pusta.
          */}
          {szybkie.length > 0 && (
            <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-line)]">
              {szybkie.map((f) => (
                <div key={f.label} className="bg-[var(--color-panel)] px-3 py-2.5">
                  <dt className="flex items-center gap-1.5 text-[11px] text-neutral-600">
                    <f.Icon size={12} className="shrink-0" />
                    {f.label}
                  </dt>
                  <dd className="mt-0.5 truncate text-[13px] font-semibold text-neutral-100">
                    {f.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
            {linkRocznika && (
              <Link
                href={linkRocznika}
                className="flex items-center gap-1.5 rounded-lg border border-[var(--color-line)] px-3 py-1.5 text-neutral-400 transition-colors hover:border-accent/70 hover:text-accent"
              >
                <Gauge size={14} />
                Wszystkie {name} {o.year} — ceny i przebiegi
              </Link>
            )}
            <Link
              href={modelHref(o.make, o.model)}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--color-line)] px-3 py-1.5 text-neutral-400 transition-colors hover:border-accent/70 hover:text-accent"
            >
              <Gauge size={14} />
              Ceny {name} po roczniku
            </Link>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-semibold text-neutral-100">
            Podobne {name}
            {o.year && (
              /*
                Gorna granice przycinamy do przyszlego rocznika. Zapytanie
                bierze +/- 2 lata, ale podpis "z lat 2023-2027" obiecywalby
                egzemplarze, ktore jeszcze nie istnieja.
              */
              <span className="text-neutral-500">
                {" "}
                z lat {o.year - 2}–{Math.min(o.year + 2, new Date().getFullYear() + 1)}
              </span>
            )}
          </h2>
          <SimilarStrip rows={similar} />
        </section>
      )}

      <nav className="mt-10 border-t border-[var(--color-line)] pt-6" aria-label="Więcej aut poleasingowych">
        <h2 className="mb-3 text-base font-semibold text-neutral-100">Więcej aut poleasingowych</h2>
        <ul className="flex flex-wrap gap-2 text-[13px]">
          {linkMarkiWMiescie && (
            <li>
              <Link
                href={linkMarkiWMiescie}
                className="inline-block rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] px-3 py-1.5 text-neutral-300 transition-colors hover:border-neutral-600 hover:text-neutral-100"
              >
                {o.make} poleasingowe {miastoNazwa}
              </Link>
            </li>
          )}
          {linkMiasta && (
            <li>
              <Link
                href={linkMiasta}
                className="inline-block rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] px-3 py-1.5 text-neutral-300 transition-colors hover:border-neutral-600 hover:text-neutral-100"
              >
                Samochody poleasingowe {miastoNazwa}
              </Link>
            </li>
          )}
          <li>
            <Link
              href={modelHref(o.make, o.model)}
              className="inline-block rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] px-3 py-1.5 text-neutral-300 transition-colors hover:border-neutral-600 hover:text-neutral-100"
            >
              {name} po leasingu
            </Link>
          </li>
          {linkRocznika && (
            <li>
              <Link
                href={linkRocznika}
                className="inline-block rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] px-3 py-1.5 text-neutral-300 transition-colors hover:border-neutral-600 hover:text-neutral-100"
              >
                {name} {o.year}
              </Link>
            </li>
          )}
          {kategorie.map((k) => (
            <li key={k.href}>
              <Link
                href={k.href}
                className="inline-block rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] px-3 py-1.5 text-neutral-300 transition-colors hover:border-neutral-600 hover:text-neutral-100"
              >
                {k.tekst}
              </Link>
            </li>
          ))}
        </ul>

        {porownania.length > 0 && (
          <>
            <h2 className="mb-3 mt-6 text-base font-semibold text-neutral-100">
              Porównaj {name} z innymi
            </h2>
            <ul className="flex flex-wrap gap-2 text-[13px]">
              {porownania.map(({ para, drugi }) => (
                <li key={para.slug}>
                  <Link
                    href={`/porownaj/${para.slug}`}
                    className="inline-block rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] px-3 py-1.5 text-neutral-300 transition-colors hover:border-neutral-600 hover:text-neutral-100"
                  >
                    {name} czy {drugi}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </nav>

      {/* OC na dole strony, gdzie nie konkuruje z kredytem (28.10.2026). */}
      {!gone && (
        <div className="mt-8 max-w-[480px]">
          <UbezpieczenieBlok gdzie="oferta-dol" nazwa={name} />
        </div>
      )}

      <PoradnikiVin className="mt-8" />

      {!gone && o.priceGross != null && (
        <PasekOferty
          ofertaId={o.id}
          cena={o.priceGross}
          href={o.url}
          sourceId={o.sourceId}
          zrodlo={shortSource(o.sourceName)}
          kontekst={kontekstWyjscia}
          offer={daneWyjscia}
          pokazKredyt={kredytDlaCeny(o.priceGross)}
        />
      )}
    </main>
  );
}
