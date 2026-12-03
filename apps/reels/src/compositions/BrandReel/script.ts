/**
 * Scenariusz rolki "Brand + wow" (Polish VO). Jedno zrodlo prawdy dla tekstu
 * lektora, napisow i czasu scen. Skrypt scripts/voiceover.ts generuje
 * z `vo` pliki public/vo/<id>.mp3.
 *
 * Liczby w S3 pochodza z SAMPLE_DEAL (wymyslone) — rolka pokazuje MECHANIZM,
 * nie prawdziwa oferte, i ma na ekranie dopisek "przyklad".
 */
export const FPS = 30;
/** Ile klatek sasiednie sceny zachodza na siebie (przejscie). */
export const OVERLAP = 20;

export interface SceneDef {
  id: string;
  frames: number;
  /** Tekst lektora. Wypowiadany od poczatku sceny (+ lead-in). */
  vo: string;
}

export const SCENES: SceneDef[] = [
  { id: "hook", frames: 160, vo: "Przepłacasz za auto? Zanim kupisz, sprawdź to." },
  { id: "market", frames: 160, vo: "Rynek to tysiące ofert. Ceny różnią się o dziesiątki tysięcy." },
  { id: "deal", frames: 210, vo: "Porównujemy każdą cenę z rynkiem. Gdy oferta jest wyraźnie niżej, od razu to widać." },
  { id: "daily", frames: 135, vo: "Codziennie wybieramy jedną okazję dnia." },
  { id: "outro", frames: 150, vo: "Auto Po Leasingu. Kupuj mądrzej." },
];

export const STARTS = SCENES.map((_, i) =>
  SCENES.slice(0, i).reduce((a, s) => a + s.frames - OVERLAP, 0),
);
export const TOTAL = STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].frames;
