import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/*
 * Stille rolki Bugatti: 6 scen x 3 klatki kluczowe, 5 przejsc w polowie i opcjonalna klatka koncowa.
 * Wyjscie: apps/reels/stills/bugatti/*.png. `REMOTION_BROWSER` wskazuje gotowy Chromium.
 */
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const out = path.join(root, "stills", "bugatti");
mkdirSync(out, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const browserExecutable = process.env.REMOTION_BROWSER ?? null;

const jobs: { name: string; props: { scene: number; k: number; trans?: number } }[] = [];
for (let s = 1; s <= 6; s++) for (let k = 1; k <= 3; k++) jobs.push({ name: `scena-${s}-klatka-${k}`, props: { scene: s, k } });
for (let t = 1; t <= 5; t++) jobs.push({ name: `przejscie-${t}-${t + 1}`, props: { scene: t, k: 1, trans: t } });
jobs.push({ name: "dodatek-klatka-koncowa", props: { scene: 7, k: 1 } });

for (const j of jobs) {
  const composition = await selectComposition({ serveUrl, id: "BugattiStill", inputProps: j.props, browserExecutable });
  await renderStill({ composition, serveUrl, inputProps: j.props, output: path.join(out, `${j.name}.png`), browserExecutable, scale: 1 });
  console.log("ok", j.name);
}
