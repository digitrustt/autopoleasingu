import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Scenes } from "./scenes";
import { FPS, TOTAL } from "./script";

export const BRAND_FPS = FPS;
export const BRAND_DURATION = TOTAL;

/*
 * "Brand + wow": ciemny INK i zielen okazji z brandu, na tym gradientowe
 * szklane obiekty 3D i Geist z gradientem. Tekst jest elementem sceny —
 * litery wjezdzaja, a na koniec sceny uciekaja radialnie, kamera wjezdza
 * w kadr, a nastepna scena odslania sie kolem z tego samego punktu.
 *
 * Audio: lektor (public/vo/*.mp3, scripts/voiceover.ts) albo, gdy go nie ma,
 * zastepczy podklad (public/bed.mp3). Przelacznik: prop `voice`.
 */
export function BrandReel({ voice }: { voice: boolean }) {
  return (
    <AbsoluteFill>
      <Scenes withVoice={voice} />
      <Audio src={staticFile("bed.mp3")} volume={voice ? 0.25 : 0.7} />
    </AbsoluteFill>
  );
}
