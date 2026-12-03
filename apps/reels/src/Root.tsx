import "./brand/fonts";
import { Composition } from "remotion";
import {
  DEAL_DURATION,
  DEAL_FPS,
  DealOfTheDay,
} from "./compositions/DealOfTheDay/DealOfTheDay";
import { SAMPLE_DEAL } from "./data/deal";

/*
 * Kazdy szablon rolki to jedna kompozycja. Dane przychodza jako props:
 * w Studio z SAMPLE_DEAL, przy renderze ze skryptu (scripts/render-deal.ts).
 */
export function Root() {
  return (
    <Composition
      id="DealOfTheDay"
      component={DealOfTheDay}
      width={1080}
      height={1920}
      fps={DEAL_FPS}
      durationInFrames={DEAL_DURATION}
      defaultProps={SAMPLE_DEAL}
    />
  );
}
