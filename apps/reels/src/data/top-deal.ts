/**
 * Najlepsza okazja dnia z bazy. TYLKO NODE — importuje @auta/db.
 *
 * "Najlepsza" = najwyzszy dealScore wsrod aktywnych ofert, z kilkoma
 * zastrzezeniami, bo rolka mowi publicznie "X% taniej niz rynek":
 *
 *  - tylko oferty "kup teraz". Cena w licytacji jest cena wywolawcza albo
 *    biezaca oferta i jeszcze urosnie, wiec procent "pod rynkiem" bylby
 *    nieprawda w chwili zamkniecia aukcji;
 *  - dealScore musi byc policzony, czyli koszyk mial co najmniej MIN_SAMPLES
 *    porownywalnych sztuk (apps/worker/src/revalue.ts);
 *  - gorny limit MAX_SCORE. Auto 60% tanszej niz mediana to w praktyce blad
 *    danych (cena netto wpisana jako brutto, rata zamiast ceny, uszkodzone
 *    auto) — a nie okazja, ktora chcemy pokazac tysiacom ludzi.
 */
import { db, listings, sources } from "@auta/db";
import { and, desc, eq, isNotNull, lte, sql } from "drizzle-orm";

export const MAX_SCORE = 0.5;

export async function getTopDeal(opts: { id?: number } = {}) {
  const where = opts.id
    ? eq(listings.id, opts.id)
    : and(
        eq(listings.status, "active"),
        eq(listings.offerKind, "fixed"),
        isNotNull(listings.priceGross),
        isNotNull(listings.marketPrice),
        isNotNull(listings.dealScore),
        lte(listings.dealScore, MAX_SCORE),
      );

  const [row] = await db
    .select({
      id: listings.id,
      make: listings.make,
      model: listings.model,
      trim: listings.trim,
      year: listings.year,
      mileageKm: listings.mileageKm,
      fuel: listings.fuel,
      gearbox: listings.gearbox,
      powerHp: listings.powerHp,
      city: listings.city,
      priceGross: listings.priceGross,
      marketPrice: listings.marketPrice,
      dealScore: listings.dealScore,
      dealSamples: listings.dealSamples,
      dealFromSold: listings.dealFromSold,
      thumbnailUrl: listings.thumbnailUrl,
      sourceName: sources.name,
    })
    .from(listings)
    .innerJoin(sources, eq(sources.id, listings.sourceId))
    .where(where)
    // Przy remisie wygrywa swiezsza oferta — wieksza szansa, ze jeszcze jest.
    .orderBy(sql`${listings.dealScore} desc nulls last`, desc(listings.firstSeenAt))
    .limit(1);

  return row ?? null;
}

export type TopDealRow = NonNullable<Awaited<ReturnType<typeof getTopDeal>>>;
