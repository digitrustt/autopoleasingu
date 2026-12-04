/**
 * Lektor "jak powstalo bmw": eleven_v3, glos jak Bugatti (Liam), jeden plik na scene + czasy znakow.
 * Wyjscie: public/bmw-audio/vo-N.mp3 (po atempo) i src/compositions/BmwReel/timing.json
 * ([scena][bit] = [start, koniec] w sekundach, juz po przyspieszeniu).
 *   NODE_USE_ENV_PROXY=1 npx tsx scripts/bmw-audio.ts [--scenes 3,7]
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { BEATS } from "../src/compositions/BmwReel/script";

const { values: args } = parseArgs({ options: { voice: { type: "string", default: "TX3LPaxmHKxFdv7VOQHJ" }, scenes: { type: "string" }, tempo: { type: "string", default: "1.15" } } });
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public/bmw-audio");
mkdirSync(path.join(out, "raw"), { recursive: true });
const tempo = Number(args.tempo);
const tfile = path.join(root, "src/compositions/BmwReel/timing.json");
const timing: [number, number][][] = existsSync(tfile) ? JSON.parse(readFileSync(tfile, "utf8")) : [];
const pick = args.scenes ? args.scenes.split(",").map((n) => Number(n) - 1) : BEATS.map((_, i) => i);

for (const i of pick) {
  const text = BEATS[i].join(" ");
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${args.voice}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text, model_id: "eleven_v3", language_code: "pl", voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.5, speed: 1.1 } }),
  });
  if (!res.ok) throw new Error(`scena ${i + 1}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
  const j = (await res.json()) as { audio_base64: string; alignment: { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] } };
  const raw = path.join(out, "raw", `vo-${i + 1}.mp3`);
  writeFileSync(raw, Buffer.from(j.audio_base64, "base64"));
  const a = j.alignment;
  let pos = 0;
  const lead = a.character_start_times_seconds[0] ?? 0;
  timing[i] = BEATS[i].map((b) => {
    const s = a.character_start_times_seconds[pos] ?? 0;
    const e = a.character_end_times_seconds[Math.min(pos + b.length - 1, a.characters.length - 1)] ?? s;
    pos += b.length + 1;
    return [Math.round(((s - lead) / tempo) * 1000) / 1000, Math.round(((e - lead) / tempo) * 1000) / 1000];
  });
  // przytnij cisze na poczatku, przyspiesz
  execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", String(lead), "-i", raw, "-filter:a", `atempo=${tempo}`, path.join(out, `vo-${i + 1}.mp3`)]);
  console.log("ok", i + 1, JSON.stringify(timing[i]));
}
writeFileSync(tfile, JSON.stringify(timing) + "\n");
