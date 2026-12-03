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
  { id: "hook", frames: 54, vo: "Ile pensji kosztuje porsche?" },
  { id: "car", frames: 63, vo: "Nowa dziewięćset jedenastka Carrera." },
  { id: "price", frames: 108, vo: "Sześćset osiemdziesiąt osiem koła. I to w podstawie." },
  { id: "salary", frames: 104, vo: "Średnia pensja na rękę? Sześć siedemset czterdzieści." },
  { id: "counter", frames: 96, vo: "No to liczymy..." },
  { id: "result", frames: 104, vo: "Sto dwie pensje. Osiem i pół roku, bez jedzenia." },
  { id: "flyover", frames: 76, vo: "Albo wchodzisz na autopoleasingu kropka pe el..." },
  { id: "end", frames: 120, vo: "i bierzesz takie porsche po leasingu. Za ułamek ceny." },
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
/** Kasa przy licznku: coraz gesciej (jak licznik przyspiesza). */
const chings: Sfx[] = [];
for (let t = 0, gap = 14; t < counter.frames - 10; t += gap, gap = Math.max(5, gap - 2)) {
  chings.push({ at: at("counter", t), file: "coin.mp3", volume: 0.45 });
}

export const SFX: Sfx[] = [
  { at: 0, file: "bed.mp3", volume: 0.22 },
  { at: at("car", 0), file: "whoosh.mp3", volume: 0.7 },
  { at: at("price", 0), file: "tick.mp3", volume: 0.35 },
  { at: at("salary", 14), file: "coin.mp3", volume: 0.5 },
  { at: at("salary", 22), file: "coin.mp3", volume: 0.5 },
  { at: at("salary", 30), file: "coin.mp3", volume: 0.5 },
  ...chings,
  { at: at("result", 0), file: "ching.mp3", volume: 0.8 },
  { at: at("flyover", 0), file: "whoosh.mp3", volume: 0.5 },
  { at: at("end", 4), file: "thud.mp3", volume: 0.5 },
];
