import { db, listings, sources } from "@auta/db";
import { and, asc, eq, gt, inArray, isNotNull, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";

/*
 * Linkowanie wewnetrzne do kalendarza aukcji (20.11.2026).
 *
 * Kalendarz (/poleasingowe/aukcje i strony platform) potrzebuje linkow
 * z miejsc, ktore Google juz ceni: strony glownej, stron modeli i stron
 * samych licytacji. Tu sa zapytania tylko do tych wstawek — celowo lekkie
 * (LIMIT, filtr po indeksowanych kolumnach), bo strona glowna jest
 * najciezsza w serwisie, a strony modeli mielone przez roboty.
 */

/**
 * Szesc licytacji konczacych sie najblizej — wstawka na czystej stronie glownej.
 *
 * Bufor na godzine (jak reszta danych strony glownej, patrz lib/cache-filtrow.ts):
 * strona glowna ma `force-dynamic`, wiec bez bufora kazde wejscie robota
 * odpalaloby zapytanie. Daty wracaja jako ISO, bo unstable_cache serializuje
 * wynik do JSON-a i obiekt Date i tak by przepadl. Czas do konca liczy
 * w przegladarce CzasDoKonca — licytacja zakonczona w trakcie tej godziny
 * pokaze sie jako "zakończona".
 */
export const aukcjeKonczaceSie = unstable_cache(
  async () => {
    const rows = await db
      .select({
        id: listings.id,
        make: listings.make,
        model: listings.model,
        year: listings.year,
        thumbnailUrl: listings.thumbnailUrl,
        priceGross: listings.priceGross,
        auctionEndsAt: listings.auctionEndsAt,
        sourceName: sources.name,
      })
      .from(listings)
      .innerJoin(sources, eq(sources.id, listings.sourceId))
      .where(
        and(
          eq(listings.status, "active"),
          eq(listings.offerKind, "auction"),
          isNotNull(listings.thumbnailUrl),
          isNotNull(listings.priceGross),
          gt(listings.auctionEndsAt, sql`now()`),
        ),
      )
      .orderBy(asc(listings.auctionEndsAt))
      .limit(6);
    return rows.map((r) => ({
      ...r,
      auctionEndsAt: r.auctionEndsAt ? r.auctionEndsAt.toISOString() : null,
    }));
  },
  ["aukcje-konczace-sie"],
  { revalidate: 3600, tags: ["oferty"] },
);

/**
 * Licytacje danego modelu — jedna linijka na stronie modelu.
 *
 * Jedno zapytanie po indeksowanej marce: liczba aktywnych licytacji tego
 * modelu (wszystkie zapisy z resolvera aliasow, jak reszta strony), najblizszy
 * termin konca i liczba licytacji calej marki — od niej zalezy, czy linkujemy
 * do strony "aukcje <marka>" (od 15 aut), czy do kalendarza wszystkich platform.
 */
export async function aukcjeModelu(make: string, aliasy: string[]) {
  const [row] = await db
    .select({
      n: sql<number>`count(*) filter (where ${inArray(listings.model, aliasy)})::int`,
      najblizsza: sql<string | null>`min(${listings.auctionEndsAt}) filter (
        where ${inArray(listings.model, aliasy)} and ${listings.auctionEndsAt} > now()
      )`,
      marki: sql<number>`count(*)::int`,
    })
    .from(listings)
    .where(
      and(
        eq(listings.make, make),
        eq(listings.status, "active"),
        eq(listings.offerKind, "auction"),
      ),
    );
  return {
    n: row?.n ?? 0,
    najblizsza: row?.najblizsza ? new Date(row.najblizsza) : null,
    marki: row?.marki ?? 0,
  };
}

/** Prog, od ktorego marka ma wlasna strone /poleasingowe/aukcje/<marka>. */
export const MIN_AUKCJI_MARKI = 15;
