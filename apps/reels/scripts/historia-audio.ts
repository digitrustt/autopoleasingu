/**
 * Lektor "pojebana historia bugatti": ElevenLabs eleven_v3, glos jak w BugattiReel v5
 * (Liam, TX3LPaxmHKxFdv7VOQHJ), po jednym pliku na scene -> public/historia-audio/vo-NN.mp3,
 * potem dlugosci -> src/compositions/HistoriaReel/durations.json.
 *
 *   NODE_USE_ENV_PROXY=1 npx tsx scripts/historia-audio.ts [--scenes 3,7] [--measure]
 *
 * Klucz wstrzykuje proxy srodowiska (jak w bugatti-audio.ts). Plan darmowy: 10k znakow/mies.,
 * caly tekst to ok. 3,2k, wiec generuj ponownie tylko poprawiane sceny (--scenes).
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { VO } from "../src/compositions/HistoriaReel/script";

const { values: args } = parseArgs({
  options: { voice: { type: "string", default: "TX3LPaxmHKxFdv7VOQHJ" }, scenes: { type: "string" }, measure: { type: "boolean", default: false } },
});
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public/historia-audio");
mkdirSync(out, { recursive: true });
const file = (i: number) => path.join(out, `vo-${String(i + 1).padStart(2, "0")}.mp3`);
const key = process.env.ELEVENLABS_API_KEY;
const headers = { "content-type": "application/json", ...(process.env.EL_USE_ENV_KEY && key ? { "xi-api-key": key } : {}) };

const pick = args.scenes ? args.scenes.split(",").map((n) => Number(n) - 1) : VO.map((_, i) => i);
if (!args.measure) {
  for (const i of pick) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${args.voice}?output_format=mp3_44100_128`, {
      method: "POST",
      headers,
      body: JSON.stringify({ text: VO[i], model_id: "eleven_v3", language_code: "pl", voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.5, speed: 1.12 } }),
    });
    if (!res.ok) throw new Error(`scena ${i + 1}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    writeFileSync(file(i), Buffer.from(await res.arrayBuffer()));
    console.log("ok", i + 1);
  }
}

const secs = VO.map((_, i) =>
  existsSync(file(i)) ? Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file(i)]).toString()) : 3,
);
writeFileSync(path.join(root, "src/compositions/HistoriaReel/durations.json"), JSON.stringify(secs.map((s) => Math.round(s * 1000) / 1000)) + "\n");
console.log(secs.map((s, i) => `${i + 1}:${s.toFixed(1)}`).join(" "), "suma", secs.reduce((a, b) => a + b, 0).toFixed(1));
