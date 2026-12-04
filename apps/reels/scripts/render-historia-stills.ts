import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/*
 * Stille "pojebana historia bugatti": 27 scen, po jednej klatce kluczowej.
 * Wyjscie: apps/reels/stills/historia/scena-NN.png. Zdjecia musza lezec w public/historia/ (poza repo).
 *   npx tsx scripts/render-historia-stills.ts [--only 3,7]
 */
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const out = path.join(root, "stills", "historia");
mkdirSync(out, { recursive: true });

const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",").map(Number) : null;
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const browserExecutable = process.env.REMOTION_BROWSER ?? null;

for (let scene = 1; scene <= 27; scene++) {
  if (only && !only.includes(scene)) continue;
  const inputProps = { scene };
  const composition = await selectComposition({ serveUrl, id: "HistoriaStill", inputProps, browserExecutable });
  await renderStill({ composition, serveUrl, inputProps, output: path.join(out, `scena-${String(scene).padStart(2, "0")}.png`), browserExecutable, scale: 1 });
  console.log("ok", scene);
}
