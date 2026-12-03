import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import latin400 from "@fontsource/inter/files/inter-latin-400-normal.woff2";
import latinExt400 from "@fontsource/inter/files/inter-latin-ext-400-normal.woff2";
import latin600 from "@fontsource/inter/files/inter-latin-600-normal.woff2";
import latinExt600 from "@fontsource/inter/files/inter-latin-ext-600-normal.woff2";
import latin800 from "@fontsource/inter/files/inter-latin-800-normal.woff2";
import latinExt800 from "@fontsource/inter/files/inter-latin-ext-800-normal.woff2";

/*
 * Inter z pakietu npm, a nie z Google Fonts ani z systemu.
 *
 * Strona i obrazki OG uzywaja systemowego sans-serif, ale w kontenerze, ktory
 * renderuje wideo, "systemowy" znaczy DejaVu — i kazda rolka wygladalaby
 * inaczej zaleznie od maszyny. Pliki leza w node_modules, wiec render nie
 * zalezy tez od sieci.
 *
 * latin-ext jest potrzebny na polskie znaki (ł, ź, ż, ś, ć, ń).
 * loadFont blokuje render (delayRender), az krój sie zaladuje.
 */
export const FONT = "Inter";

const LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const LATIN_EXT = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF";

const files: [string, string, string][] = [
  [latin400, "400", LATIN],
  [latinExt400, "400", LATIN_EXT],
  [latin600, "600", LATIN],
  [latinExt600, "600", LATIN_EXT],
  [latin800, "800", LATIN],
  [latinExt800, "800", LATIN_EXT],
];

for (const [url, weight, unicodeRange] of files) {
  loadFont({ family: FONT, url, weight, unicodeRange, format: "woff2" });
}

/*
 * Geist (Vercel) — krój rolek "brand + wow". Wariant zmienny, wiec jeden plik
 * daje wszystkie wagi 100-900. Plik z pakietu `geist` (SIL OFL) lezy w public/fonts —
 * pakiet blokuje import sciezki, a @fontsource/geist-sans nie ma latin-ext.
 */
export const GEIST = "Geist";
loadFont({ family: GEIST, url: staticFile("fonts/Geist-Variable.woff2"), weight: "100 900", format: "woff2" });
