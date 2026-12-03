/**
 * Outro (iPhone + Safari): jedno zrodlo prawdy dla czasu i dzwiekow. Bez lektora.
 * Dzwieki (public/outro/*.mp3) powstaja po akceptacji stillow.
 */
export const FPS = 30;
export const URL_TEXT = "autopoleasingu.pl";

export const KB_UP = 16; // klawiatura wjezdza, pasek adresu unosi sie nad nia
export const KEY_AT = 30; // pierwsza litera
export const KEY_EVERY = 2.4; // klatek na litere (~12 liter/s)
export const GO = Math.round(KEY_AT + URL_TEXT.length * KEY_EVERY) + 4; // "przejdz"
export const KB_DOWN = GO + 2;
export const LOAD_START = GO + 4;
export const LOAD_END = LOAD_START + 22;
export const SCROLL_START = LOAD_START + 20;
export const SCROLL_END = SCROLL_START + 78;
export const CAPTION_AT = LOAD_START + 10;
export const TOTAL = SCROLL_END + 24;

export interface Sfx {
  at: number;
  file: string;
  volume: number;
  /** dlugosc w s (ucina ogon pliku) */
  len: number;
  rate?: number;
}

/** Klik na kazda litere (lekko zmienna glosnosc i wysokosc), potem reszta. Pliki: public/outro/*.mp3. */
const keys: Sfx[] = [];
for (let i = 0; i < URL_TEXT.length; i++) {
  keys.push({ at: Math.floor(KEY_AT + i * KEY_EVERY), file: "key.mp3", volume: 0.5 + 0.12 * Math.sin(i * 2.3), len: 0.3, rate: 0.94 + 0.12 * ((i * 7) % 5) / 4 });
}
export const SFX: Sfx[] = [
  { at: 0, file: "whoosh.mp3", volume: 0.5, len: 0.7 },
  { at: KB_UP, file: "ui-tick.mp3", volume: 0.3, len: 0.5 },
  ...keys,
  { at: GO, file: "enter.mp3", volume: 0.7, len: 0.4, rate: 0.9 },
  { at: LOAD_START + 4, file: "whoosh.mp3", volume: 0.3, len: 0.7 },
  { at: LOAD_START + 18, file: "chime.mp3", volume: 0.3, len: 1.2 },
  { at: SCROLL_START, file: "scroll.mp3", volume: 0.5, len: 2.6 },
  { at: SCROLL_END - 4, file: "impact.mp3", volume: 0.55, len: 1.6 },
];
