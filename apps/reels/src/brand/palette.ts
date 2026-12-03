/**
 * Paleta rolek — ta sama co obrazki Open Graph (apps/web/lib/og.tsx)
 * i tokeny strony (apps/web/app/globals.css).
 *
 * Skopiowana, a nie importowana: og.tsx ciagnie `next/og`, ktorego bundler
 * Remotion nie zbuduje. Zmiana koloru marki = zmiana w trzech miejscach.
 *
 * Akcent marki jest bezbarwny celowo (patrz globals.css): kolor niesie
 * wylacznie informacje. Jedyny kolor w rolce to zielen okazji — ta sama,
 * ktora strona pokazuje na plakietce DealBadge.
 */
export const INK = "#0b0d10";
export const PANEL = "#14181d";
export const LINE = "#232a32";

/** Tytul i liczby. */
export const TEXT = "#f2f5f9";
/** Nadpisy i podtytuly. */
export const TEXT_SOFT = "#8b95a1";
/** Etykiety w panelach. */
export const TEXT_MUTED = "#6b7280";
/** ".pl" w logo. */
export const TEXT_FAINT = "#525a66";

/** emerald-400 z Tailwinda — plakietka "pod rynkiem" na stronie. */
export const DEAL = "#34d399";
export const DEAL_INK = "#04120c";
