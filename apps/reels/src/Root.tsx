import "./brand/fonts";
import { Composition } from "remotion";
import {
  DEAL_DURATION,
  DEAL_FPS,
  DealOfTheDay,
} from "./compositions/DealOfTheDay/DealOfTheDay";
import { BRAND_DURATION, BRAND_FPS, BrandReel } from "./compositions/BrandReel/BrandReel";
import { FPS as PFPS, TOTAL as PTOTAL, PorscheReel } from "./compositions/PorscheReel/PorscheReel";
import { PorscheStill } from "./compositions/PorscheStills/PorscheStills";
import { BugattiStill } from "./compositions/BugattiStills/BugattiStills";
import { BugattiReel, totalFrames as bugattiFrames, FPS as BFPS } from "./compositions/BugattiReel/BugattiReel";
import { OutroReel, FPS as OFPS, TOTAL as OTOTAL } from "./compositions/OutroReel/OutroReel";
import { HistoriaStill } from "./compositions/HistoriaStills/HistoriaStills";
import { BmwStill } from "./compositions/BmwStills/BmwStills";
import { BmwReel, TOTAL as BMW_TOTAL } from "./compositions/BmwReel/BmwReel";
import { M3Reel, TOTAL as M3_TOTAL } from "./compositions/M3Reel/M3Reel";
import { HistoriaReel, TOTAL as HTOTAL, FPS as HFPS } from "./compositions/HistoriaReel/HistoriaReel";
import { HistoriaShort, STOTAL as SHTOTAL } from "./compositions/HistoriaShort/HistoriaShort";
import { SAMPLE_DEAL } from "./data/deal";

/*
 * Kazdy szablon rolki to jedna kompozycja. Dane przychodza jako props:
 * w Studio z SAMPLE_DEAL, przy renderze ze skryptu (scripts/render-deal.ts).
 */
export function Root() {
  return (
    <>
    <Composition
      id="BrandReel"
      component={BrandReel}
      width={1080}
      height={1920}
      fps={BRAND_FPS}
      durationInFrames={BRAND_DURATION}
      defaultProps={{ voice: false }}
    />
    <Composition
      id="DealOfTheDay"
      component={DealOfTheDay}
      width={1080}
      height={1920}
      fps={DEAL_FPS}
      durationInFrames={DEAL_DURATION}
      defaultProps={SAMPLE_DEAL}
    />
    <Composition id="PorscheReel" component={PorscheReel} width={1080} height={1920} fps={PFPS} durationInFrames={PTOTAL} defaultProps={{ audio: false }} />
    <Composition id="PorscheStill" component={PorscheStill} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ scene: 1 }} />
    <Composition id="BugattiStill" component={BugattiStill} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ scene: 1, k: 1 }} />
    <Composition
      id="BugattiReel"
      component={BugattiReel}
      width={1080}
      height={1920}
      fps={BFPS}
      durationInFrames={bugattiFrames(false)}
      defaultProps={{ audio: false, endCard: false }}
      calculateMetadata={({ props }) => ({ durationInFrames: bugattiFrames(props.endCard) })}
    />
    <Composition id="OutroReel" component={OutroReel} width={1080} height={1920} fps={OFPS} durationInFrames={OTOTAL} defaultProps={{ audio: false }} />
    <Composition id="HistoriaReel" component={HistoriaReel} width={1080} height={1920} fps={HFPS} durationInFrames={HTOTAL} defaultProps={{ audio: false }} />
    <Composition id="HistoriaShort" component={HistoriaShort} width={1080} height={1920} fps={30} durationInFrames={SHTOTAL} defaultProps={{ audio: false }} />
    <Composition id="BmwReel" component={BmwReel} width={1080} height={1920} fps={30} durationInFrames={BMW_TOTAL} defaultProps={{ audio: true }} />
    <Composition id="M3Reel" component={M3Reel} width={1080} height={1920} fps={30} durationInFrames={M3_TOTAL} defaultProps={{ audio: true }} />
    <Composition id="BmwStill" component={BmwStill} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ scene: 1, k: 1 }} />
    <Composition id="HistoriaStill" component={HistoriaStill} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ scene: 1 }} />
    </>
  );
}