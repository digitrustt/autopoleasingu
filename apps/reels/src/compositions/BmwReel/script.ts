/**
 * "jak powstalo bmw" (~58 s, 8 scen x 3 bity, bez outro). Lektor: jeden plik na scene
 * (public/bmw-audio/vo-N.mp3, scripts/bmw-audio.ts), bity = fragmenty tekstu, czasy z ElevenLabs with-timestamps.
 * Fonetyka pod eleven_v3: "Be-em-wu", "er trzydzieści dwa", "Ajzenach", lata slownie.
 */
export const FPS = 30;

export const BEATS: string[][] = [
  ["Be-em-wu miało nigdy nie robić samochodów.", "Serio, zaczęli od", "silników do samolotów."],
  ["Tysiąc dziewięćset szesnaście, Monachium.", "Robią silniki lotnicze i są w tym tak dobrzy,", "że trzy lata później jeden wynosi samolot na prawie dziesięć kilometrów."],
  ["No i wtedy Niemcy przegrywają wojnę.", "Traktat wersalski: koniec z silnikami do samolotów.", "Firma ledwo zipie."],
  ["Co robią?", "Motocykle. Dwudziesty trzeci rok, pierwsze Be-em-wu er trzydzieści dwa.", "Kilka lat później biją nimi rekordy prędkości."],
  ["W dwudziestym ósmym kupują fabrykę w Ajzenach", "i nagle są od aut. Najpierw małe i tanie,", "potem sport i luksus."],
  ["Po drugiej wojnie znowu zakaz, a fabryki w gruzach.", "W pięćdziesiątym dziewiątym Dajmler chce wykupić resztki.", "Akcjonariusze: nie, dzięki."],
  ["I w sześćdziesiątym pierwszym wjeżdża Be-em-wu tysiąc pięćset.", "Sportowy sedan, który ratuje firmę", "i robi z niej markę od radości z jazdy."],
  ["Zakaz, prawie bankructwo, próba przejęcia.", "Trzy razy pod ścianą, trzy razy nowy kierunek.", "Tak się z fabryki silników do samolotów robi Be-em-wu."],
];
