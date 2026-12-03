/**
 * Audio rolki PorscheReel: lektor (ElevenLabs TTS, polski), efekty (sound generation)
 * i podklad (music). Pliki -> public/porsche/*.mp3.
 *
 *   npx tsx scripts/porsche-audio.ts --voice <voice_id> [--only vo|sfx|music]
 *
 * Klucz wstrzykuje proxy srodowiska (naglowek xi-api-key) albo ELEVENLABS_API_KEY.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { SCENES } from "../src/compositions/PorscheReel/script";

const { values: args } = parseArgs({
  options: {
    voice: { type: "string" },
    model: { type: "string", default: "eleven_v3" },
    only: { type: "string" },
  },
});

const EL = "https://api.elevenlabs.io";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/porsche");
const key = process.env.ELEVENLABS_API_KEY;
const headers = { "content-type": "application/json", ...(process.env.EL_USE_ENV_KEY && key ? { "xi-api-key": key } : {}) };

async function post(url: string, body: unknown, file: string) {
  const res = await fetch(EL + url, { method: "POST", headers, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
  await writeFile(path.join(out, file), Buffer.from(await res.arrayBuffer()));
  console.log("ok", file);
}

await mkdir(out, { recursive: true });

if (!args.only || args.only === "vo") {
  if (!args.voice) throw new Error("--voice <id>");
  for (const s of SCENES) {
    await post(
      `/v1/text-to-speech/${args.voice}?output_format=mp3_44100_128`,
      {
        text: s.vo,
        model_id: args.model,
        language_code: "pl",
        voice_settings: { stability: 0.4, similarity_boost: 0.8, style: 0.5, speed: 1.12 },
      },
      `vo-${s.id}.mp3`,
    );
  }
}

const SFX: [string, string, number][] = [
  ["whoosh.mp3", "fast clean cinematic whoosh, sports car passing by, short, no music", 1.0],
  ["coin.mp3", "single small metal coin dropping onto a pile of coins, crisp clink, short", 0.6],
  ["ching.mp3", "cash register cha-ching, bright, satisfying, short, no music", 1.2],
  ["tick.mp3", "fast mechanical number counter ticking, clean, subtle", 1.0],
  ["thud.mp3", "soft deep cinematic impact, minimal, luxury, short", 0.8],
];
if (!args.only || args.only === "sfx") {
  for (const [file, text, dur] of SFX) {
    await post("/v1/sound-generation", { text, duration_seconds: dur, prompt_influence: 0.6 }, file);
  }
}

if (!args.only || args.only === "music") {
  await post(
    "/v1/music",
    {
      prompt:
        "minimal luxury tech commercial beat, deep sub bass, crisp modern percussion, apple keynote style, confident, upbeat, 120 bpm, instrumental, no vocals",
      music_length_ms: 21000,
    },
    "bed.mp3",
  );
}
