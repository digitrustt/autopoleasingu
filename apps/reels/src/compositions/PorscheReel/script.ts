/**
 * Rolka "ile pensji kosztuje porsche?": jedno zrodlo prawdy dla czasu scen,
 * tekstu lektora i efektow. Lektor: public/porsche/vo-<id>.mp3 (scripts/porsche-audio.ts).
 * Dlugosci scen dopasowane do nagranego lektora.
 */
export const FPS = 30;

export interface SceneDef {
  id: string;
  frames: number;
  vo: string;
}

export const SCENES: SceneDef[] = [
  { id: "hook", frames: 48, vo: "Ile pensji kosztuje porsche?" },
  { id: "car", frames: 58, vo: "Nowa dziewięćset jedenastka Carrera." },
  { id: "price", frames: 110, vo: "Sześćset osiemdziesiąt osiem koła. I to w podstawie." },
  { id: "salary", frames: 99, vo: "Średnia pensja na rękę? Sześć siedemset czterdzieści." },
  { id: "counter", frames: 72, vo: "" },
  { id: "result", frames: 104, vo: "Sto dwie średnie pensje. Sto dwa miesiące bez jedzenia." },
  { id: "flyover", frames: 72, vo: "Albo wchodzisz na autopoleasingu kropka pe el..." },
  { id: "end", frames: 100, vo: "i bierzesz takie porsche po leasingu. Za ułamek ceny." },
];

export const START = SCENES.map((_, i) => SCENES.slice(0, i).reduce((a, s) => a + s.frames, 0));
export const TOTAL = START[START.length - 1] + SCENES[SCENES.length - 1].frames;
const at = (id: string, off = 0) => START[SCENES.findIndex((s) => s.id === id)] + off;

export interface Sfx {
  at: number;
  file: string;
  volume: number;
}

const counter = SCENES.find((s) => s.id === "counter")!;
const COINS = ["coin.mp3", "coin2.mp3", "coin3.mp3"];
/** Kazda moneta, ktora laduje na stosie w liczniku (spawn co 3 klatki od -12, lot 18 klatek). */
const clinks: Sfx[] = [];
for (let born = -12, i = 0; born + 18 < counter.frames; born += 3, i++) {
  clinks.push({ at: at("counter", born + 18), file: COINS[i % 3], volume: 0.35 + 0.15 * ((i * 7) % 3) / 2 });
}

export const SFX: Sfx[] = [
  { at: at("car", 0), file: "whoosh.mp3", volume: 0.7 },
  { at: at("price", 0), file: "tick.mp3", volume: 0.35 },
  { at: at("salary", 4), file: "tick.mp3", volume: 0.3 },
  { at: at("salary", 14), file: "coin.mp3", volume: 0.5 },
  { at: at("salary", 22), file: "coin2.mp3", volume: 0.5 },
  { at: at("salary", 30), file: "coin3.mp3", volume: 0.5 },
  ...clinks,
  { at: at("result", 0), file: "ching.mp3", volume: 0.8 },
  { at: at("flyover", 0), file: "whoosh.mp3", volume: 0.5 },
  { at: at("end", 4), file: "thud.mp3", volume: 0.5 },
];
