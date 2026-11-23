import { db, listings, sources } from "@auta/db";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { markaOk, modelOk } from "@/lib/smiec";
import { modelKey, slugify } from "@/lib/slug";
import { unstable_cache } from "next/cache";

/*
 * Strony /poleasingowe/aukcje/[marka]/[model] (20.11.2026) — "ford focus
 * z aukcji", "za ile ida passaty na licytacji".
 *
 * PROG Z HISTORII, NIE Z AKTUALNYCH LICYTACJI. CarArena wystawia aukcje
 * partiami po ~300, wiec liczba aktywnych licytacji modelu skacze z 40 do 0
 * w ciagu dnia. Strona z progiem na aktywnych raz by byla, raz dawala 404 —
 * a Google takie adresy wyrzuca. Liczymy wiec zakonczone licytacje z cena
 * z 90 dni: ta liczba zmienia sie powoli, a sama historia cen jest trescia
 * strony (tabela "aukcja vs dealer" po roczniku).
 *
 * Modele scalamy po modelKey ("XC60" i "XC 60" to ten sam adres), marki po slugu.
 */
export const PROG_MODELU_AUKCJE = 15;

export interface ModelAukcji {
  markaSlug: string;
  modelSlug: string;
  /** Zapis o najwiekszej liczbie licytacji — do wyswietlania. */
  make: string;
  model: string;
  /** Wszystkie zapisy marki i modelu, ktore daja ten adres — do filtrowania. */
  marki: string[];
  modele: string[];
  zakonczone: number;
  aktywne: number;
}

async function surowe() {
  return db
    .select({
      make: listings.make,
      model: listings.model,
      zakonczone: sql<number>`count(*) filter (
        where ${listings.status} = 'gone' and ${listings.priceGross} > 3000
          and ${listings.goneAt} > now() - interval '90 days' and ${listings.goneAt} <= now()
      )::int`,
      aktywne: sql<number>`count(*) filter (where ${listings.status} = 'active')::int`,
    })
    .from(listings)
    .where(
      and(
        eq(listings.offerKind, "auction"),
        sql`(${listings.status} = 'active' or ${listings.goneAt} > now() - interval '90 days')`,
      ),
    )
    .groupBy(listings.make, listings.model);
}

/** Wszystkie modele z progiem, scalone po slugu marki i modelKey modelu. */
async function getAukcjeModeleSurowe(): Promise<ModelAukcji[]> {
  const rows = await surowe();
  const mapa = new Map<string, ModelAukcji & { _max: number }>();
  for (const r of rows) {
    if (!markaOk(r.make) || !modelOk(r.model)) continue;
    const markaSlug = slugify(r.make);
    const klucz = modelKey(r.model);
    if (!markaSlug || !klucz) continue;
    const k = `${markaSlug}|${klucz}`;
    const waga = r.zakonczone + r.aktywne;
    const m = mapa.get(k);
    if (m) {
      if (!m.marki.includes(r.make)) m.marki.push(r.make);
      if (!m.modele.includes(r.model)) m.modele.push(r.model);
      m.zakonczone += r.zakonczone;
      m.aktywne += r.aktywne;
      if (waga > m._max) {
        m._max = waga;
        m.make = r.make;
        m.model = r.model;
        m.modelSlug = slugify(r.model);
      }
    } else {
      mapa.set(k, {
        markaSlug,
        modelSlug: slugify(r.model),
        make: r.make,
        model: r.model,
        marki: [r.make],
        modele: [r.model],
        zakonczone: r.zakonczone,
        aktywne: r.aktywne,
        _max: waga,
      });
    }
  }
  return [...mapa.values()]
    .filter((m) => m.zakonczone >= PROG_MODELU_AUKCJE && m.modelSlug)
    .sort((a, b) => b.zakonczone - a.zakonczone)
    .map(({ _max, ...m }) => m);
}

/** Cache 6 h — patrz getAukcjeCenyOdniesienia w lib/queries.ts. */
export const getAukcjeModele = unstable_cache(getAukcjeModeleSurowe, ["aukcje-modele"], { revalidate: 21_600 });

/** Model po adresie — slug modelu porownujemy przez modelKey, wiec "xc-60" i "xc60" trafiaja tak samo. */
export async function znajdzModelAukcji(markaSlug: string, modelSlug: string) {
  const modele = await getAukcjeModele();
  const klucz = modelKey(modelSlug);
  const m = modele.find((x) => x.markaSlug === markaSlug.toLowerCase() && modelKey(x.model) === klucz);
  return m ? { model: m, modele } : null;
}

/**
 * Aukcja vs dealer po roczniku: mediana ostatniej widocznej oferty zakonczonych
 * licytacji (90 dni) i mediana aktywnych ofert "kup teraz" tego samego modelu.
 */
export async function getAukcjeModelRoczniki(marki: string[], modele: string[]) {
  return db
    .select({
      year: listings.year,
      nAukcja: sql<number>`count(*) filter (
        where ${listings.offerKind} = 'auction' and ${listings.status} = 'gone'
          and ${listings.goneAt} > now() - interval '90 days' and ${listings.goneAt} <= now()
      )::int`,
      aukcja: sql<number | null>`(percentile_cont(0.5) within group (order by ${listings.priceGross}) filter (
        where ${listings.offerKind} = 'auction' and ${listings.status} = 'gone'
          and ${listings.goneAt} > now() - interval '90 days' and ${listings.goneAt} <= now()
      ))::int`,
      przebiegAukcja: sql<number | null>`(percentile_cont(0.5) within group (order by ${listings.mileageKm}) filter (
        where ${listings.offerKind} = 'auction' and ${listings.status} = 'gone'
          and ${listings.goneAt} > now() - interval '90 days' and ${listings.goneAt} <= now()
      ))::int`,
      nDealer: sql<number>`count(*) filter (
        where ${listings.offerKind} = 'fixed' and ${listings.status} = 'active'
      )::int`,
      dealer: sql<number | null>`(percentile_cont(0.5) within group (order by ${listings.priceGross}) filter (
        where ${listings.offerKind} = 'fixed' and ${listings.status} = 'active'
      ))::int`,
    })
    .from(listings)
    .where(
      and(
        inArray(listings.make, marki),
        inArray(listings.model, modele),
        sql`${listings.year} is not null`,
        sql`${listings.priceGross} > 3000`,
      ),
    )
    .groupBy(listings.year)
    .orderBy(desc(listings.year));
}

/** Zakonczone licytacje modelu — ten sam ksztalt co getAukcjeZakonczone. */
export async function getAukcjeZakonczoneModelu(marki: string[], modele: string[], limit = 15) {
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
        inArray(listings.make, marki),
        inArray(listings.model, modele),
        sql`${listings.priceGross} > 3000`,
        sql`${listings.goneAt} > now() - interval '90 days'`,
        sql`${listings.goneAt} <= now()`,
      ),
    )
    .orderBy(desc(listings.goneAt))
    .limit(limit);
}
