import timing from "./timing.json";

/** Uklad czasowy rolki M3 (bez Reacta, zeby skrypty node mogly go czytac). */
export const FPS = 30;
export const VO_AT = 2; // lektor startuje 2 klatki po wejsciu sceny
export const PAD = 6; // oddech po scenie
export const EXTRA: Record<number, number> = { 6: 70 }; // puenta + przejscie w klatke 0
export const T = timing as [number, number][][];
export const SCN = T.map((beats, i) => {
  const starts = beats.map(([s], j) => (j === 0 ? 0 : Math.round(s * FPS) + VO_AT));
  const dur = Math.round(beats[beats.length - 1][1] * FPS) + VO_AT + PAD + (EXTRA[i + 1] ?? 0);
  return { starts, dur };
});
export const START = SCN.map((_, i) => SCN.slice(0, i).reduce((a, b) => a + b.dur, 0));
export const TOTAL = SCN.reduce((a, b) => a + b.dur, 0);
