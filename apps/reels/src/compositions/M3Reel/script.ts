/**
 * "bmw m3 e30: bilet na wyscig" (~32 s, 6 scen x 3 bity, bez outro, petla do hooka).
 * Lektor: jeden plik na scene (public/m3-audio/vo-N.mp3, scripts/m3-audio.ts), czasy bitow z ElevenLabs with-timestamps.
 * Fonetyka pod eleven_v3: "em trzy", "Be-em-wu", liczby slownie.
 */
export const FPS = 30;

export const BEATS: string[][] = [
  ["Pierwsze em trzy nie było autem.", "Było biletem.", "Na wyścig."],
  ["Lata osiemdziesiąte. Be-em-wu chce wygrywać w wyścigach.", "Ale jest haczyk:", "najpierw musisz zbudować pięć tysięcy aut na ulicę."],
  ["Więc biorą zwykłą trójkę", "i zmieniają prawie wszystko.", "Silnik? Cztery cylindry, zrobione pod tor."],
  ["Ktoś to kupi?", "Pięć tysięcy pęka bez problemu.", "W sumie powstaje ponad siedemnaście tysięcy."],
  ["A na torze?", "Mistrzostwo świata w osiemdziesiątym siódmym.", "Potem tytuły w Niemczech i w Europie."],
  ["Auto, które miało tylko spełnić przepis,", "zostało legendą.", "Niezły bilet, co?"],
];
