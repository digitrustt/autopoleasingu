import { Config } from "@remotion/cli/config";

/*
 * Ustawienia dla `pnpm studio` i `npx remotion render`. Skrypt
 * scripts/render-deal.ts ustawia to samo wprost, bo nie czyta tego pliku.
 */
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setCodec("h264");
Config.setCrf(18);
