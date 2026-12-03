/**
 * Rolka C "bugatti chiron: 9 minut do pustego baku": jedno zrodlo prawdy dla czasu scen,
 * tekstu lektora i efektow. Audio: public/bugatti/*.mp3 (scripts/bugatti-audio.ts, ElevenLabs).
 * Dlugosci scen to plan ze scenariusza; po nagraniu lektora dopasuj `frames` do dlugosci plikow.
 */
export const FPS = 30;

export interface SceneDef {
  id: string;
  frames: number;
  /** Tekst lektora (eleven_v3 rozumie znaczniki w nawiasach kwadratowych). */
  vo: string;
}

export const SCENES: SceneDef[] = [
  { id: "tank", frames: 112, vo: "Bugatti Chiron ma bak na sto litrów." },
  { id: "drain", frames: 120, vo: "Przy pełnej prędkości opróżnia go w około dziewięć minut." },
  { id: "speed", frames: 126, vo: "Chiron Sport przekroczył czterysta trzynaście kilometrów na godzinę." },
  { id: "tyres", frames: 146, vo: "Komplet opon, od kilkudziesięciu do ponad stu tysięcy złotych." },
  { id: "service", frames: 166, vo: "W wersji pur sport producent kazał wymieniać opony po niecałych trzech tysiącach dwustu kilometrów." },
  { id: "question", frames: 85, vo: "Dałbyś radę utrzymać takie auto?" },
];
/** Opcjonalna klatka koncowa (props.endCard). Bez lektora. */
export const END_FRAMES = 66;

export const START = SCENES.map((_, i) => SCENES.slice(0, i).reduce((a, s) => a + s.frames, 0));
export const BODY = START[START.length - 1] + SCENES[SCENES.length - 1].frames;
export const at = (id: string, off = 0) => START[SCENES.findIndex((s) => s.id === id)] + off;

export interface Sfx {
  at: number;
  file: string;
  volume: number;
}

/** Plik -> opis dla ElevenLabs sound generation (prompt, dlugosc w s). */
export const SFX_FILES: Record<string, [string, number]> = {
  "tick.mp3": ["fast mechanical number counter ticking, clean, subtle", 1.0],
  "thud.mp3": ["soft deep cinematic impact, minimal, luxury, short", 0.8],
};


export const SFX: Sfx[] = [
  { at: at("tank", 0), file: "thud.mp3", volume: 0.3 },
  { at: at("drain", 4), file: "tick.mp3", volume: 0.25 },
  { at: at("speed", 0), file: "thud.mp3", volume: 0.35 },
  { at: at("tyres", 6), file: "tick.mp3", volume: 0.25 },
  { at: at("service", 6), file: "tick.mp3", volume: 0.25 },
  { at: at("question", 0), file: "thud.mp3", volume: 0.4 },
];
