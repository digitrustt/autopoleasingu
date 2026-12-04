/**
 * Krotka wersja "historia bugatti" (~70 s): ten sam montaz co HistoriaReel (sceny po numerach),
 * nowy, szybki lektor. scene = numer sceny z HistoriaReel, 101 = hook z Tourbillonem (tez petla na koncu).
 * Bez przeklenstw i bez slow o samobojstwie (zasiegi na TikToku).
 * Audio: public/historia-short/vo-ID.mp3 (scripts/historia-short-audio.ts), dlugosci -> durations.json.
 */
export interface ShortScene {
  id: string;
  scene: number;
  vo: string;
}

export const SHORT: ShortScene[] = [
  { id: "hook", scene: 101, vo: "[excited] To auto kosztuje prawie cztery miliony euro. A rodzina, która je wymyśliła, skończyła tragicznie." },
  { id: "list", scene: 2, vo: "Brat odchodzi w wieku trzydziestu jeden lat. Syn ginie, mając trzydzieści. Firma upada trzy razy." },
  { id: "ettore", scene: 3, vo: "Ettore Bugatti robił auta jak rzeźby." },
  { id: "type35", scene: 6, vo: "Jego Tajp trzydzieści pięć wygrał ponad dwa tysiące wyścigów." },
  { id: "brat", scene: 9, vo: "Ale brat Ettorego, rzeźbiarz Rembrandt, w szesnastym roku popada w depresję i odchodzi." },
  { id: "royale", scene: 10, vo: "Ettore stawia jego słonia na masce Rojala." },
  { id: "jean", scene: 12, vo: "Syn, Żan, miał przejąć wszystko." },
  { id: "atlantic", scene: 13, vo: "Rysuje Atlantica." },
  { id: "lemans", scene: 14, vo: "Wygrywa Le Mans." },
  { id: "test", scene: 15, vo: "Jedenastego sierpnia trzydziestego dziewiątego, test pod fabryką. Na drogę wjeżdża pijany rowerzysta." },
  { id: "crash", scene: 16, vo: "Żan odbija w drzewo. Trzydzieści lat." },
  { id: "ettore47", scene: 17, vo: "Ettore umiera w czterdziestym siódmym." },
  { id: "hispano", scene: 18, vo: "Firma pada w sześćdziesiątym trzecim," },
  { id: "eb110", scene: 20, vo: "i znowu w dziewięćdziesiątym piątym." },
  { id: "vw", scene: 21, vo: "W dziewięćdziesiątym ósmym markę kupuje Volkswagen." },
  { id: "veyron", scene: 22, vo: "I robi Wejrona. Ponad tysiąc koni i ponad czterysta na godzinę." },
  { id: "kasa", scene: 23, vo: "Według doniesień koncern dopłacał do każdej sztuki miliony euro." },
  { id: "chiron", scene: 24, vo: "Potem Czejron. Jego prototyp jako pierwsze auto łamie trzysta mil na godzinę." },
  { id: "rimac", scene: 25, vo: "W dwa tysiące dwudziestym pierwszym stery przejmuje Mate Rimac." },
  { id: "tourbillon", scene: 26, vo: "Wszyscy bali się cichego elektryka. A dostali Turbijona: wolnossące fau szesnaście, tysiąc osiemset koni, analogowe zegary i prawie cztery miliony euro." },
  { id: "end", scene: 27, vo: "Marka przetrwała. Rodzina nie." },
];
