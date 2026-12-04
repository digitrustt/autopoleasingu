import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { GEIST } from "../../brand/fonts";
import { INK, soft } from "../BugattiStills/BugattiStills";
import { FPS, OVERLAP, SceneWrap } from "../HistoriaReel/HistoriaReel";
import durations from "./durations.json";
import { SHORT } from "./script";

/*
 * Krotka wersja "historia bugatti" (~75 s): sceny z HistoriaReel (ten sam montaz, czasy wewnatrz
 * scen sa ulamkami dlugosci, wiec same sie sciskaja), nowy lektor, minimalne dlugosci dla
 * scen z jednym slowem, na koncu petla do kadru z klatki 0. Bez outro z iPhonem: maly znak w rogu.
 */
export { FPS };
const VO_AT = 2;
const PAD = 5;
const MIN: Record<string, number> = { lemans: 50, atlantic: 52, royale: 72, vw: 72, ettore47: 60, eb110: 60, hispano: 62 };
const EXTRA: Record<string, number> = { crash: 30, end: 22, test: 8, tourbillon: 12, kasa: 10 };
const LOOP = 14; // powrot do kadru z klatki 0

export const SDUR = (durations as number[]).map((s, i) => {
  const id = SHORT[i].id;
  const base = Math.round(s * FPS) + (i === 0 ? 4 : PAD + VO_AT) + (EXTRA[id] ?? 0);
  return Math.max(base, MIN[id] ?? 0);
});
export const SSTART = SDUR.map((_, i) => SDUR.slice(0, i).reduce((a, b) => a + b, 0));
export const STOTAL = SDUR.reduce((a, b) => a + b, 0) + LOOP;

export function HistoriaShort({ audio }: { audio: boolean }) {
  const body = STOTAL - LOOP;
  return (
    <AbsoluteFill style={{ background: INK, fontFamily: GEIST, overflow: "hidden" }}>
      {SHORT.map((s, i) => (
        <Sequence key={s.id} from={SSTART[i]} durationInFrames={SDUR[i] + OVERLAP} name={s.id}>
          <SceneWrap n={s.scene} D={SDUR[i]} audio={audio} short id={s.id} />
        </Sequence>
      ))}
      <Sequence from={body} name="loop">
        <SceneWrap n={101} D={LOOP + 10} audio={false} short id="loop" />
      </Sequence>
      <div style={{ position: "absolute", top: 196, left: 0, right: 0, textAlign: "center" }}>
        <span style={soft(30, { opacity: 0.75, letterSpacing: 0.5 })}>autopoleasingu.pl</span>
      </div>
      {audio &&
        SHORT.map((s, i) => (
          <Sequence key={s.id} from={SSTART[i] + (i === 0 ? 0 : VO_AT)} name={`vo-${s.id}`}>
            <Audio src={staticFile(`historia-short/vo-${s.id}.mp3`)} />
          </Sequence>
        ))}
    </AbsoluteFill>
  );
}
