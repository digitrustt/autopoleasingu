import { db, listings, sources } from "@auta/db";
import { and, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { markaOk } from "@/lib/smiec";
import { slugify } from "@/lib/slug";
import { unstable_cache } from "next/cache";

/*
 * Strony /poleasingowe/aukcje/[marka] (20.11.2026) — "aukcje bmw poleasingowe",
 * "mercedes z aukcji leasingowej". Kalendarz z huba, zawezony do jednej marki.
 *
 * Prog 15 aktywnych licytacji: ponizej strona bylaby kilkoma wierszami, ktore
 * znikna przy najblizszej partii aukcji, i zostawialaby 404 w indeksie.
 * Wspolny dla strony i mapy strony — tylko tak mapa nie zglasza adresow,
 * ktore odpowiadaja 404.
 */
export const PROG_MARKI_AUKCJE = 15;

/** Aktywne licytacje wedlug marki (surowe zapisy z bazy). */
async function getAukcjeMarkiSurowe() {
  return db
    .select({ make: listings.make, total: sql<number>`count(*)::int` })
    .from(listings)
    .where(and(eq(listings.status, "active"), eq(listings.offerKind, "auction")))
    .groupBy(listings.make)
    .orderBy(desc(sql`count(*)`));
}

export interface MarkaAukcji {
  slug: string;
  /** Wariant zapisu o najwiekszej liczbie aukcji — do wyswietlania. */
  make: string;
  /** Wszystkie zapisy dajace ten slug ("Škoda" i "Skoda") — do filtrowania. */
  warianty: string[];
  total: number;
}

/** Marki z progiem, scalone po slugu, malejaco po liczbie licytacji. */
async function getAukcjeMarkiSurowe2(): Promise<MarkaAukcji[]> {
  const rows = await getAukcjeMarkiSurowe();
  const wgSluga = new Map<string, MarkaAukcji>();
  for (const r of rows) {
    if (!markaOk(r.make)) continue;
    const slug = slugify(r.make);
    if (!slug) continue;
    const m = wgSluga.get(slug);
    if (m) {
      m.warianty.push(r.make);
      m.total += r.total;
    } else {
      // Wiersze ida malejaco, wiec pierwszy wariant ma najwiecej aukcji.
      wgSluga.set(slug, { slug, make: r.make, warianty: [r.make], total: r.total });
    }
  }
  return [...wgSluga.values()]
    .filter((m) => m.total >= PROG_MARKI_AUKCJE)
    .sort((a, b) => b.total - a.total);
}

/** Ostatnio zakonczone licytacje marki — ten sam ksztalt co getAukcjeZakonczone. */
export async function getAukcjeZakonczoneMarki(warianty: string[], limit = 12) {
  return db
    .select({
      id: listings.id,
      sourceName: sources.name,
      make: listings.make,
      model: listings.model,
      year: listings.year,
      mileageKm: listings.mileageKm,
      priceGross: listings.priceGross,
      goneAt: listings.goneAt,
    })
    .from(listings)
    .innerJoin(sources, eq(sources.id, listings.sourceId))
    .where(
      and(
        eq(listings.status, "gone"),
        eq(listings.offerKind, "auction"),
        inArray(listings.make, warianty),
        isNotNull(listings.priceGross),
        sql`${listings.priceGross} > 3000`,
        sql`${listings.goneAt} > now() - interval '90 days'`,
        sql`${listings.goneAt} <= now()`,
      ),
    )
    .orderBy(desc(listings.goneAt))
    .limit(limit * 2);
}

/** Zakonczone licytacje marki z 30 dni: liczba i mediana ostatniej widocznej oferty. */
export async function getAukcjeStat30Marki(warianty: string[]) {
  const [row] = await db
    .select({
      zakonczone: sql<number>`count(*)::int`,
      mediana: sql<number | null>`(percentile_cont(0.5) within group (
        order by ${listings.priceGross}
      ) filter (where ${listings.priceGross} > 3000))::int`,
    })
    .from(listings)
    .where(
      and(
        eq(listings.status, "gone"),
        eq(listings.offerKind, "auction"),
        inArray(listings.make, warianty),
        sql`${listings.goneAt} > now() - interval '30 days'`,
        sql`${listings.goneAt} <= now()`,
      ),
    );
  return row;
}

/** Na ktorych platformach stoja teraz aukcje marki. */
export async function getAukcjePlatformyMarki(warianty: string[]) {
  return db
    .select({ id: sources.id, name: sources.name, total: sql<number>`count(*)::int` })
    .from(listings)
    .innerJoin(sources, eq(sources.id, listings.sourceId))
    .where(
      and(
        eq(listings.status, "active"),
        eq(listings.offerKind, "auction"),
        inArray(listings.make, warianty),
      ),
    )
    .groupBy(sources.id, sources.name)
    .orderBy(desc(sql`count(*)`));
}

/** Cache 6 h — wolana z kazdej strony marki i modelu oraz z mapy strony; patrz getAukcjeCenyOdniesienia. */
export const getAukcjeMarki = unstable_cache(getAukcjeMarkiSurowe2, ["aukcje-marki"], { revalidate: 21_600 });
