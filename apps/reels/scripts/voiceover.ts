/**
 * Generuje lektora (ElevenLabs, polski) dla rolki BrandReel:
 * po jednym pliku public/vo/<scena>.mp3 z tekstu w script.ts.
 *
 *   pnpm --filter @auta/reels voiceover                 # klucz z ELEVENLABS_API_KEY
 *   pnpm --filter @auta/reels voiceover --voice <id>    # inny glos
 *   pnpm --filter @auta/reels voiceover --proxy-auth    # klucz wstrzykuje proxy srodowiska
 *
 * Klucz TYLKO ze zmiennej srodowiskowej — nigdy w repo ani w logach.
 * Po wygenerowaniu renderuj z `--props '{"voice":true}'`.
 * Ostrzega, gdy lektor jest dluzszy niz scena (wtedy skroc tekst w script.ts).
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { FPS, OVERLAP, SCENES } from "../src/compositions/BrandReel/script";

const { values: args } = parseArgs({
  options: {
    voice: { type: "string", default: "pNInz6obpgDQGcFmaJgB" },
    model: { type: "string", default: "eleven_multilingual_v2" },
    "proxy-auth": { type: "boolean", default: false },
  },
});

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/vo");
const key = process.env.ELEVENLABS_API_KEY;
if (!key && !args["proxy-auth"]) throw new Error("Brak ELEVENLABS_API_KEY w srodowisku");

await mkdir(out, { recursive: true });
for (const s of SCENES) {
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${args.voice}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(args["proxy-auth"] ? {} : { "xi-api-key": key! }),
      },
      body: JSON.stringify({
        text: s.vo,
        model_id: args.model,
        language_code: "pl",
        voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.35 },
      }),
    },
  );
  if (!res.ok) throw new Error(`${s.id}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(path.join(out, `${s.id}.mp3`), buf);
  // mp3 128 kb/s => 16000 B/s
  const sec = buf.length / 16000;
  const room = (s.frames - OVERLAP) / FPS;
  console.log(`${s.id}: ~${sec.toFixed(1)}s (miejsce ${room.toFixed(1)}s)${sec > room ? "  UWAGA: za dlugi" : ""}`);
}
