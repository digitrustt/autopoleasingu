/**
 * Renderuje rolke "Okazja dnia" z najlepszej oferty w bazie.
 *
 *   pnpm --filter @auta/reels deal                 # najlepsza okazja -> out/
 *   pnpm --filter @auta/reels deal --id 123456     # konkretna oferta
 *   pnpm --filter @auta/reels deal --sample        # bez bazy, przykladowe dane
 *   pnpm --filter @auta/reels deal --with-photo    # ze zdjeciem ze zrodla (patrz deal.ts)
 *   pnpm --filter @auta/reels deal --still         # jedna klatka PNG zamiast MP4
 *
 * Obok wideo laduje JSON z danymi, z ktorych powstalo — zeby po tygodniu
 * dalo sie sprawdzic, co dokladnie rolka twierdzila i na jakiej podstawie.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { SAMPLE_DEAL, type DealProps } from "../src/data/deal";
import { dateLabel } from "../src/data/format";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

const { values: args } = parseArgs({
  options: {
    id: { type: "string" },
    sample: { type: "boolean", default: false },
    "with-photo": { type: "boolean", default: false },
    still: { type: "boolean", default: false },
    frame: { type: "string", default: String(9 * 30 - 1) },
    out: { type: "string", default: path.join(root, "out") },
  },
});

/** Pobiera zdjecie i oddaje jako data URL. Blad = rolka bez zdjecia, nie przerwany render. */
async function fetchPhoto(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get("content-type") ?? "image/jpeg";
    if (!type.startsWith("image/")) throw new Error(`nie obrazek: ${type}`);
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch (e) {
    console.warn(`Zdjecie niedostepne (${url}): ${(e as Error).message} — rolka bez zdjecia.`);
    return null;
  }
}

async function loadProps(): Promise<DealProps> {
  if (args.sample) return { ...SAMPLE_DEAL, dateLabel: dateLabel(new Date()) };

  // Import dopiero tutaj: przy --sample nie potrzebujemy bazy ani DATABASE_URL.
  const { getTopDeal } = await import("../src/data/top-deal");
  const { client } = await import("@auta/db");
  try {
    const row = await getTopDeal({ id: args.id ? Number(args.id) : undefined });
    if (!row) throw new Error(args.id ? `Brak oferty ${args.id}.` : "Brak oferty z ocena okazji.");
    if (row.priceGross == null || row.marketPrice == null || row.dealScore == null) {
      throw new Error(`Oferta ${row.id} nie ma wyceny — nie ma czego pokazac.`);
    }
    return {
      id: row.id,
      make: row.make,
      model: row.model,
      trim: row.trim,
      year: row.year,
      mileageKm: row.mileageKm,
      fuel: row.fuel,
      gearbox: row.gearbox,
      powerHp: row.powerHp,
      city: row.city,
      priceGross: row.priceGross,
      marketPrice: row.marketPrice,
      dealScore: row.dealScore,
      dealSamples: row.dealSamples ?? 0,
      dealFromSold: row.dealFromSold,
      sourceName: row.sourceName,
      photo: args["with-photo"] && row.thumbnailUrl ? await fetchPhoto(row.thumbnailUrl) : null,
      dateLabel: dateLabel(new Date()),
    };
  } finally {
    await client.end({ timeout: 5 });
  }
}

/*
 * Chromium: w CI/kontenerze moze juz lezec gotowy (REMOTION_BROWSER), wtedy
 * Remotion nie sciaga wlasnego. Bez zmiennej Remotion pobierze Chrome Headless
 * Shell przy pierwszym renderze.
 */
const browserExecutable = process.env.REMOTION_BROWSER || null;

const props = await loadProps();
const pct = Math.round(props.dealScore * 100);
console.log(
  `Okazja: #${props.id} ${props.make} ${props.model} — ${props.priceGross} zl, rynek ${props.marketPrice} zl, -${pct}% (${props.dealSamples} porownan)`,
);

const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({
  serveUrl,
  id: "DealOfTheDay",
  inputProps: props,
  browserExecutable,
});

await mkdir(args.out!, { recursive: true });
const stamp = new Date().toISOString().slice(0, 10);
const base = path.join(args.out!, `okazja-dnia-${stamp}-${props.id}`);

const { photo, ...audit } = props;
await writeFile(`${base}.json`, JSON.stringify({ ...audit, photo: Boolean(photo) }, null, 2));

if (args.still) {
  await renderStill({
    serveUrl,
    composition,
    inputProps: props,
    output: `${base}.png`,
    frame: Number(args.frame),
    browserExecutable,
  });
  console.log(`Gotowe: ${base}.png`);
} else {
  await renderMedia({
    serveUrl,
    composition,
    inputProps: props,
    codec: "h264",
    crf: 18,
    imageFormat: "jpeg",
    jpegQuality: 92,
    outputLocation: `${base}.mp4`,
    browserExecutable,
    onProgress: ({ progress }) => process.stdout.write(`\r${Math.round(progress * 100)}%`),
  });
  console.log(`\nGotowe: ${base}.mp4`);
}
