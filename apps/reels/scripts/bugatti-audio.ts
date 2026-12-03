/**
 * Audio rolki BugattiReel: lektor (ElevenLabs TTS eleven_v3, polski, ekspresyjny), realistyczne efekty
 * (sound generation) i cichy podklad (music). Pliki -> public/bugatti/*.mp3.
 *
 *   npx tsx scripts/bugatti-audio.ts --list-voices            # glosy z konta (wybierz gleboki, "luksusowy")
 *   npx tsx scripts/bugatti-audio.ts --voice <voice_id> [--only vo|sfx|music]
 *
 * Klucz wstrzykuje proxy srodowiska (naglowek xi-api-key, Network secret dla api.elevenlabs.io)
 * albo ELEVENLABS_API_KEY z EL_USE_ENV_KEY=1. Klucz nigdy w repo ani w logach.
 * Po lektorze skrypt wypisuje dlugosci: dopasuj `frames` scen w src/compositions/BugattiReel/script.ts.
 */
import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { FPS, OUTRO_VO, SCENES, SFX_FILES } from "../src/compositions/BugattiReel/script";

const { values: args } = parseArgs({
  options: {
    voice: { type: "string" },
    model: { type: "string", default: "eleven_v3" },
    only: { type: "string" },
    scenes: { type: "string" },
    "list-voices": { type: "boolean", default: false },
  },
});

const EL = "https://api.elevenlabs.io";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/bugatti");
const key = process.env.ELEVENLABS_API_KEY;
const headers = { "content-type": "application/json", ...(process.env.EL_USE_ENV_KEY && key ? { "xi-api-key": key } : {}) };

if (args["list-voices"]) {
  const res = await fetch(`${EL}/v2/voices?page_size=100`, { headers });
  if (!res.ok) throw new Error(`voices: HTTP ${res.status}`);
  const { voices } = (await res.json()) as { voices: { voice_id: string; name: string; labels?: Record<string, string> }[] };
  for (const v of voices) console.log(v.voice_id, v.name, JSON.stringify(v.labels ?? {}));
  process.exit(0);
}

async function post(url: string, body: unknown, file: string) {
  const res = await fetch(EL + url, { method: "POST", headers, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
  await writeFile(path.join(out, file), Buffer.from(await res.arrayBuffer()));
}

const seconds = (file: string) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(out, file)]).toString());

await mkdir(out, { recursive: true });

if (!args.only || args.only === "vo") {
  if (!args.voice) throw new Error("--voice <id> (lista: --list-voices)");
  for (const s of [...SCENES, { id: "outro", frames: 9999, vo: OUTRO_VO }].filter((x) => !args.scenes || args.scenes.split(",").includes(x.id))) {
    await post(
      `/v1/text-to-speech/${args.voice}?output_format=mp3_44100_128`,
      {
        text: s.vo,
        model_id: args.model,
        language_code: "pl",
        // niska stabilnosc = wiecej ekspresji (v3), wysoka zgodnosc z barwa glosu
        voice_settings: { stability: 0.4, similarity_boost: 0.8, style: 0.5, speed: 1.12 },
      },
      `vo-${s.id}.mp3`,
    );
    const sec = seconds(`vo-${s.id}.mp3`);
    const room = (s.frames - 10) / FPS;
    console.log(`vo-${s.id}: ${sec.toFixed(2)} s (miejsce ${room.toFixed(2)} s)${sec > room ? `  -> ustaw frames >= ${Math.ceil(sec * FPS) + 12}` : ""}`);
  }
}

if (!args.only || args.only === "sfx") {
  for (const [file, [text, dur]] of Object.entries(SFX_FILES)) {
    await post("/v1/sound-generation", { text, duration_seconds: dur, prompt_influence: 0.7 }, file);
    console.log("ok", file);
  }
}

// bez podkladu domyslnie (uzytkownik nie chce muzyki; generator muzyki jest platny) - tylko --only music
if (args.only === "music") {
  await post(
    "/v1/music",
    {
      prompt:
        "dark minimal luxury hypercar commercial underscore, deep sub bass pulse, sparse crisp percussion, tension building, elegant, 110 bpm, instrumental, no vocals",
      music_length_ms: 32000,
    },
    "bed.mp3",
  );
  console.log("ok bed.mp3");
}
