/**
 * Lektor krotkiej wersji (HistoriaShort): ElevenLabs eleven_v3, glos Liam jak w v5/HistoriaReel.
 * Surowe pliki -> public/historia-short/raw/vo-ID.mp3, potem cisze wyciete i tempo 1,3x -> public/historia-short/vo-ID.mp3,
 * dlugosci -> src/compositions/HistoriaShort/durations.json.
 *   NODE_USE_ENV_PROXY=1 npx tsx scripts/historia-short-audio.ts [--ids hook,crash] [--measure]
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { SHORT } from "../src/compositions/HistoriaShort/script";

const { values: args } = parseArgs({ options: { ids: { type: "string" }, measure: { type: "boolean", default: false }, tempo: { type: "string", default: "1.3" } } });
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public/historia-short");
mkdirSync(path.join(out, "raw"), { recursive: true });
const key = process.env.ELEVENLABS_API_KEY;
const headers = { "content-type": "application/json", ...(process.env.EL_USE_ENV_KEY && key ? { "xi-api-key": key } : {}) };
const pick = args.ids ? SHORT.filter((s) => args.ids!.split(",").includes(s.id)) : SHORT;

for (const s of pick) {
  const raw = path.join(out, "raw", `vo-${s.id}.mp3`);
  if (!args.measure) {
    const res = await fetch("https://api.elevenlabs.io/v1/text-to-speech/TX3LPaxmHKxFdv7VOQHJ?output_format=mp3_44100_128", {
      method: "POST",
      headers,
      body: JSON.stringify({ text: s.vo, model_id: "eleven_v3", language_code: "pl", voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.5 } }),
    });
    if (!res.ok) throw new Error(`${s.id}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  }
  const trim = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=stop_periods=-1:stop_duration=0.18:stop_threshold=-45dB";
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-af", `${trim},atempo=${args.tempo}`, "-c:a", "libmp3lame", "-b:a", "160k", path.join(out, `vo-${s.id}.mp3`)]);
  console.log("ok", s.id);
}

const secs = SHORT.map((s) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(out, `vo-${s.id}.mp3`)]).toString()));
writeFileSync(path.join(root, "src/compositions/HistoriaShort/durations.json"), JSON.stringify(secs.map((x) => Math.round(x * 1000) / 1000)) + "\n");
console.log(SHORT.map((s, i) => `${s.id}:${secs[i].toFixed(1)}`).join(" "), "suma", secs.reduce((a, b) => a + b, 0).toFixed(1));
