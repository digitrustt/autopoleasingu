import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { START } from "../src/compositions/M3Reel/layout";
import timing from "../src/compositions/M3Reel/timing.json";

/*
 * Klatki kontrolne rolki M3: klatka 0, kazdy bit w ~70% dlugosci, ostatnia klatka.
 * Wyjscie: apps/reels/stills/m3/. Zdjecia w public/bmw/m3/ (poza repo).
 *   npx tsx scripts/render-m3-checks.ts [--frames 0,40,90]
 */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "stills", "m3");
mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "M3Reel", inputProps: { audio: false } });
const T = timing as [number, number][][];
let frames: [string, number][] = [["00-start", 0]];
T.forEach((beats, s) =>
  beats.forEach(([a, b], j) => {
    const fa = j === 0 ? 0 : Math.round(a * 30) + 2;
    const fb = Math.round(b * 30) + 2;
    frames.push([`s${s + 1}b${j + 1}`, START[s] + Math.round(fa + (fb - fa) * 0.75)]);
  }),
);
frames.push(["99-end", composition.durationInFrames - 1]);
if (process.argv.includes("--frames")) frames = process.argv[process.argv.indexOf("--frames") + 1].split(",").map((n) => [`f${n}`, Number(n)]);
for (const [name, frame] of frames) {
  await renderStill({ composition, serveUrl, inputProps: { audio: false }, frame, output: path.join(out, `${name}.png`), scale: 0.5 });
  console.log("ok", name, frame);
}
