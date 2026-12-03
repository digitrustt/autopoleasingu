import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GO, KB_UP, KEY_AT, KEY_EVERY, LOAD_START, SCROLL_END, SCROLL_START, TOTAL } from "../src/compositions/OutroReel/script";

/* Stille kluczowe outro: apps/reels/stills/outro/*.png. `REMOTION_BROWSER` wskazuje gotowy Chromium. */
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const out = path.join(root, "stills", "outro");
mkdirSync(out, { recursive: true });

const frames: [string, number][] = [
  ["1-wejscie-z-poprzedniej-sceny", 4],
  ["2-pasek-adresu-klawiatura", KB_UP + 12],
  ["3-pisanie", Math.round(KEY_AT + 9 * KEY_EVERY)],
  ["4-wpisane-przejdz", GO],
  ["5-strona-sie-laduje", LOAD_START + 12],
  ["6-przewijanie", Math.round((SCROLL_START + SCROLL_END) / 2)],
  ["7-klatka-koncowa", TOTAL - 1],
];

const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const browserExecutable = process.env.REMOTION_BROWSER ?? null;
const composition = await selectComposition({ serveUrl, id: "OutroReel", browserExecutable });
for (const [name, frame] of frames) {
  await renderStill({ composition, serveUrl, frame, output: path.join(out, `${name}.png`), browserExecutable, scale: 1 });
  console.log("ok", name, frame);
}
