import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/*
 * Stille "jak powstalo bmw": 8 scen x 3 klatki. Wyjscie: apps/reels/stills/bmw/scena-S-klatka-K.png.
 * Zdjecia musza lezec w public/bmw/ (poza repo).
 *   npx tsx scripts/render-bmw-stills.ts [--only 1,7]
 */
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const out = path.join(root, "stills", "bmw");
mkdirSync(out, { recursive: true });

const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",").map(Number) : null;
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const browserExecutable = process.env.REMOTION_BROWSER ?? null;

const FRAMES = Array.from({ length: 24 }, (_, i) => ({ s: Math.floor(i / 3) + 1, k: (i % 3) + 1 }));
for (const { s, k } of FRAMES) {
  if (only && !only.includes(s)) continue;
  const inputProps = { scene: s, k };
  const composition = await selectComposition({ serveUrl, id: "BmwStill", inputProps, browserExecutable });
  await renderStill({ composition, serveUrl, inputProps, output: path.join(out, `scena-${s}-klatka-${k}.png`), browserExecutable, scale: 1 });
  console.log("ok", s, k);
}
