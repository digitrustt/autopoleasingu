import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/* Outro -> apps/reels/out/outro-iphone.mp4 (z dzwiekiem; --silent bez). */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(path.join(root, "out"), { recursive: true });
const audio = !process.argv.includes("--silent");
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const browserExecutable = process.env.REMOTION_BROWSER ?? null;
const inputProps = { audio };
const composition = await selectComposition({ serveUrl, id: "OutroReel", inputProps, browserExecutable });
await renderMedia({ composition, serveUrl, inputProps, browserExecutable, codec: "h264", outputLocation: path.join(root, "out", audio ? "outro-iphone.mp4" : "outro-iphone-bez-dzwieku.mp4") });
console.log("ok");
