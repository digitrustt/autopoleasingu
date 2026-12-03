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
  { id: "tank", frames: 88, vo: "[confident] Bugatti Chiron ma bak na sto litrów." },
  { id: "drain", frames: 118, vo: "Przy pełnej prędkości... opróżnia go w około dziewięć minut." },
  { id: "speed", frames: 229, vo: "[impressed] Chiron Sport przekroczył dwieście pięćdziesiąt siedem mil na godzinę. Czyli około czterysta trzynaście kilometrów na godzinę." },
  { id: "tyres", frames: 159, vo: "Komplet opon? Od kilkunastu... do kilkudziesięciu tysięcy dolarów." },
  { id: "service", frames: 176, vo: "W wersji pur sport producent kazał wymieniać opony po niecałych dwóch tysiącach mil." },
  { id: "question", frames: 75, vo: "[playfully] Dałbyś radę?" },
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
  "nozzle.mp3": ["fuel pump nozzle clicking into a car fuel filler, then fuel starting to flow, realistic close-up foley, no music", 1.6],
  "pour.mp3": ["fuel pouring into a car tank, gurgling liquid, realistic close-up foley, no music", 2.2],
  "ui-tick.mp3": ["very soft precise digital UI tick, apple style, single click, clean, no reverb", 0.5],
  "start.mp3": ["hypercar W16 quad-turbo engine start up and deep idle growl, realistic recording, no music", 2.6],
  "rev.mp3": ["hypercar accelerating at full throttle through gears, quad turbo whistle and roar, realistic onboard recording, no music", 5.0],
  "flyby.mp3": ["hypercar passing by at over 400 km/h, intense doppler whoosh and roar, realistic, no music", 2.2],
  "impact.mp3": ["deep luxurious cinematic sub bass impact with soft metallic tail, minimal, short", 1.6],
  "whoosh.mp3": ["fast clean airy transition whoosh, subtle, premium, short", 0.7],
  "tyre.mp3": ["heavy car tyre dropped onto concrete floor, rubber thump bounce, realistic foley", 0.8],
  "chime.mp3": ["elegant soft glass chime notification, luxury, single note, clean", 1.2],
  "odometer.mp3": ["mechanical odometer counter rolling digits quickly, fine clicking, realistic", 3.0],
  "drop.mp3": ["deep bass drop with short silence before, tension release, cinematic trailer, minimal", 1.8],
  "warn.mp3": ["car low fuel warning soft electronic beep, two short tones, premium dashboard", 0.8],
};

/** Ticki licznika w scenie 1 (co 4 klatki, gdy pierscien sie napelnia). */
const fillTicks: Sfx[] = [];
for (let t = 6; t <= 58; t += 4) fillTicks.push({ at: at("tank", t), file: "ui-tick.mp3", volume: 0.18 });

export const SFX: Sfx[] = [
  { at: at("tank", 0), file: "nozzle.mp3", volume: 0.8 },
  { at: at("tank", 14), file: "pour.mp3", volume: 0.45 },
  ...fillTicks,
  { at: at("tank", 66), file: "chime.mp3", volume: 0.35 },
  { at: at("drain", 2), file: "start.mp3", volume: 0.75 },
  { at: at("drain", 60), file: "rev.mp3", volume: 0.55 },
  { at: at("drain", 100), file: "warn.mp3", volume: 0.55 },
  { at: at("speed", -6), file: "whoosh.mp3", volume: 0.5 },
  { at: at("speed", 0), file: "rev.mp3", volume: 0.85 },
  { at: at("speed", 84), file: "flyby.mp3", volume: 0.9 },
  { at: at("speed", 104), file: "impact.mp3", volume: 0.7 },
  { at: at("tyres", -6), file: "whoosh.mp3", volume: 0.45 },
  { at: at("tyres", 16), file: "tyre.mp3", volume: 0.6 },
  { at: at("tyres", 24), file: "tyre.mp3", volume: 0.5 },
  { at: at("tyres", 32), file: "tyre.mp3", volume: 0.55 },
  { at: at("tyres", 40), file: "tyre.mp3", volume: 0.5 },
  { at: at("tyres", 76), file: "whoosh.mp3", volume: 0.3 },
  { at: at("tyres", 110), file: "chime.mp3", volume: 0.45 },
  { at: at("tyres", 128), file: "ui-tick.mp3", volume: 0.4 },
  { at: at("service", -6), file: "whoosh.mp3", volume: 0.45 },
  { at: at("service", 16), file: "odometer.mp3", volume: 0.4 },
  { at: at("service", 102), file: "chime.mp3", volume: 0.45 },
  { at: at("question", 0), file: "flyby.mp3", volume: 0.35 },
  { at: at("question", 18), file: "drop.mp3", volume: 0.85 },
];
