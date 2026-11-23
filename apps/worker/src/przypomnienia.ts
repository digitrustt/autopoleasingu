/**
 * Przypomnienia o koncu licytacji.
 *
 *   pnpm --filter @auta/worker przypomnienia
 *   PRZYPOMNIENIA_DRY=1 pnpm --filter @auta/worker przypomnienia   # tylko wypisuje
 *
 * Zapis to zwykla subskrypcja z filtrem `{ przypomnienie: "<id oferty>" }`
 * (patrz apps/web/app/api/alerty/route.ts) — ten sam token i to samo
 * wypisanie jednym kliknieciem co alerty, bez zmian w schemacie bazy.
 *
 * Chodzi raz na dobe razem z zaciagiem (GitHub Actions, cron 03:37 UTC, ale
 * start bywa przesuniety o kilka godzin). Okno 36 h zamiast 24 h, zeby kazda
 * licytacja trafila na co najmniej jeden przebieg w ostatniej dobie przed
 * koncem mimo tych przesuniec.
 *
 * Przypomnienie jest JEDNORAZOWE:
 *  - po udanej wysylce: wpis w alerts_sent (podwojne zabezpieczenie) i
 *    `unsubscribedAt` = teraz, wiec zapis przestaje byc aktywny;
 *  - licytacja zakonczona, zniknieta albo bez terminu: zapis tez wygasa, bez maila;
 *  - licytacja konczy sie pozniej niz za 36 h: czekamy na kolejny przebieg.
 */
import { auctionReminder, renderAuctionReminder, type ReminderAuction } from "@auta/core";
import { alertsSent, client, db, listings, sources, subscriptions } from "@auta/db";
import { and, eq, isNotNull, isNull, sql } from "drizzle-orm";

const OKNO_H = 36;
const DRY = Boolean(process.env.PRZYPOMNIENIA_DRY);

/** Mediana ostatniej widocznej oferty zakonczonych licytacji tego modelu i rocznika. */
async function podobne(make: string, model: string, year: number | null) {
  if (year == null) return null;
  const [r] = await db
    .select({
      n: sql<number>`count(*)::int`,
      mediana: sql<number | null>`(percentile_cont(0.5) within group (order by ${listings.priceGross}))::int`,
    })
    .from(listings)
    .where(
      and(
        eq(listings.offerKind, "auction"),
        eq(listings.status, "gone"),
        sql`${listings.priceGross} > 3000`,
        sql`${listings.goneAt} > now() - interval '120 days'`,
        sql`lower(${listings.make}) = lower(${make})`,
        sql`lower(${listings.model}) = lower(${model})`,
        eq(listings.year, year),
      ),
    );
  return r && r.n >= 3 && r.mediana != null ? { mediana: r.mediana, n: r.n } : null;
}

async function wygas(subId: number, powod: string) {
  if (DRY) {
    console.log(`  [dry] wygasa zapis ${subId}: ${powod}`);
    return;
  }
  await db.update(subscriptions).set({ unsubscribedAt: new Date() }).where(eq(subscriptions.id, subId));
}

async function main() {
  const subs = await db
    .select()
    .from(subscriptions)
    .where(
      and(
        isNotNull(subscriptions.confirmedAt),
        isNull(subscriptions.unsubscribedAt),
        sql`${subscriptions.filters} ->> 'przypomnienie' is not null`,
      ),
    );

  if (subs.length === 0) {
    console.log("✓ przypomnienia: brak aktywnych przypomnien");
    await client.end();
    return;
  }

  let wyslane = 0;
  let wygasle = 0;
  let czeka = 0;
  let bledy = 0;

  for (const sub of subs) {
    const id = Number((sub.filters as Record<string, string>).przypomnienie);
    if (!Number.isInteger(id) || id <= 0) {
      await wygas(sub.id, "nieprawidlowy identyfikator");
      wygasle++;
      continue;
    }

    const [a] = await db
      .select({
        id: listings.id,
        make: listings.make,
        model: listings.model,
        year: listings.year,
        mileageKm: listings.mileageKm,
        priceGross: listings.priceGross,
        endsAt: listings.auctionEndsAt,
        status: listings.status,
        offerKind: listings.offerKind,
        sourceName: sources.name,
        url: listings.url,
        thumbnailUrl: listings.thumbnailUrl,
      })
      .from(listings)
      .innerJoin(sources, eq(sources.id, listings.sourceId))
      .where(eq(listings.id, id))
      .limit(1);

    const teraz = Date.now();
    if (!a || a.offerKind !== "auction" || a.status !== "active" || !a.endsAt || a.endsAt.getTime() <= teraz) {
      await wygas(sub.id, a ? `licytacja ${a.status}, koniec ${a.endsAt?.toISOString() ?? "brak"}` : "brak oferty");
      wygasle++;
      continue;
    }

    // Juz wyslane (np. przebieg przerwany po wysylce, przed wylaczeniem zapisu).
    const [byl] = await db
      .select({ id: alertsSent.id })
      .from(alertsSent)
      .where(and(eq(alertsSent.subscriptionId, sub.id), eq(alertsSent.listingId, a.id)))
      .limit(1);
    if (byl) {
      await wygas(sub.id, "juz wyslane");
      wygasle++;
      continue;
    }

    if (a.endsAt.getTime() - teraz > OKNO_H * 3600_000) {
      czeka++;
      continue;
    }

    const aukcja: ReminderAuction = { ...a, endsAt: a.endsAt };
    const p = await podobne(a.make, a.model, a.year);

    if (DRY) {
      const { subject } = renderAuctionReminder(sub.token, aukcja, p);
      console.log(`  [dry] wyslalbym do ${sub.email.replace(/^(.).*(@.*)$/, "$1***$2")}: ${subject}`);
      wyslane++;
      continue;
    }

    const res = await auctionReminder(sub.email, sub.token, aukcja, p);
    if (res.skipped) {
      console.log("  RESEND_API_KEY nie ustawiony — nic nie wysylam");
      break;
    }
    if (!res.ok) {
      console.error(`  ✗ zapis ${sub.id}: ${res.error}`);
      bledy++;
      continue;
    }

    // Dopiero po udanej wysylce — patrz komentarz w alerts.ts.
    await db.insert(alertsSent).values({ subscriptionId: sub.id, listingId: a.id }).onConflictDoNothing();
    await db
      .update(subscriptions)
      .set({ lastSentAt: new Date(), unsubscribedAt: new Date() })
      .where(eq(subscriptions.id, sub.id));
    wyslane++;
  }

  console.log(
    `✓ przypomnienia${DRY ? " (dry-run)" : ""}: ${subs.length} aktywnych, wyslano ${wyslane}, ` +
      `wygaslo ${wygasle}, czeka ${czeka}` +
      (bledy > 0 ? `, bledow ${bledy}` : ""),
  );
  await client.end();
}

main().catch(async (err) => {
  console.error("✗ przypomnienia:", err instanceof Error ? err.message : String(err));
  await client.end();
  process.exit(1);
});
