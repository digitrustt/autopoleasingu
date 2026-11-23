import { AukcjaPoradnik, type AukcjaTresc } from "@/components/AukcjaPoradnik";
import type { Metadata } from "next";
import { connection } from "next/server";
import { liczbyPlatformy, PrzedLicytacja, pytanieOCene, zdanieZDanymi } from "../_aukcje/dane";

/* Raz na dobe i dopiero na zadanie — patrz komentarz w analizy/utrata-wartosci. */
export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "Aukcje CarArena — jak licytować, opłata aukcyjna, wadium, opinie",
  description:
    "Jak kupić auto na aukcjach CarArena: kto może licytować, wadium, opłata aukcyjna, akceptacja " +
    "sprzedającego, terminy płatności i odbioru, reklamacje. Zasady z oficjalnych stron serwisu " +
    "plus nasze dane: ile aut jest na licytacji i za ile schodzą.",
  alternates: { canonical: "/poradnik/aukcje-cararena" },
};

/*
 * FAKTY ZE STRON cararena.pl/faq, /instrukcja i /rodzaje-aukcji, odczytane
 * 20.11.2026. Sam regulamin (cararena.pl/regulamin) jest zablokowany w ich
 * robots.txt, wiec go nie pobieralismy — linkujemy go dla czytelnika.
 * Kwoty opłaty aukcyjnej nie podajemy: jest w Regulaminie i Cenniku CAR ARENA.
 */
const NAZWA = "CarArena";
const ZRODLO = "cararena";

const BAZA: AukcjaTresc = {
  sourceId: ZRODLO,
  nazwa: NAZWA,
  h1: "Aukcje CarArena — jak kupić auto na licytacji",
  wstep:
    "CAR ARENA to serwis aukcyjny z siedzibą w Baranowie pod Poznaniem, działający od 2007 roku. " +
    "Sprzedaje auta z flot firmowych, firm leasingowych, banków i towarzystw ubezpieczeniowych. " +
    "Zasady poniżej spisaliśmy z oficjalnych stron FAQ, „Instrukcja” i „Rodzaje aukcji” serwisu.",
  zasady: [
    "Kupować mogą firmy i osoby prywatne. Aukcje oznaczone jako B2B („tylko dla firm”) są dostępne wyłącznie dla kont firmowych.",
    "Rejestracja i udział w aukcjach są bezpłatne. Konto weryfikuje się przelewem przez Blue Media z rachunku na te same dane — wpłata wraca w ciągu 2 dni roboczych.",
    "Wadium co do zasady nie jest wymagane. Wyjątkiem są aukcje oznaczone „Wadium” — warunki podaje opis aukcji.",
    "Po zakupie naliczana jest opłata aukcyjna zgodnie z Regulaminem i Cennikiem CAR ARENA. Aukcje oznaczone „Bez prowizji” są z niej zwolnione.",
    "To aukcja, nie licytacja: najwyższa oferta nie oznacza jeszcze zakupu. Sprzedający decyduje o akceptacji do 2 dni roboczych od końca aukcji — wyjątkiem są „Kup Teraz” i aukcje z „Gwarancją akceptacji”.",
    "Podbija się przyciskami od 100 do 2000 zł albo automatem (kwota w wielokrotności 100 zł). Oferta w ostatnich 30 sekundach przedłuża aukcję o kolejne 30 sekund.",
    "Cena wywoławcza to cena startowa. Sprzedający może mieć niejawną cenę minimalną, poniżej której nie sprzeda auta.",
    "Do każdego auta dołączona jest ocena stanu technicznego niezależnego rzeczoznawcy. Oględziny osobiste są możliwe tylko przy autach z podanym dokładnym adresem parkingu.",
    "Na platformie są też auta uszkodzone i powypadkowe — mają osobne oznaczenia. Auta z zagranicy licytuje się w euro.",
  ],
  kroki: [
    "Załóż konto na cararena.pl i zweryfikuj je przelewem przez Blue Media.",
    "Przeczytaj opis i wycenę rzeczoznawcy oraz oznaczenia aukcji (B2B, Wadium, Bez prowizji, Uszkodzony).",
    "Licytuj przyciskami albo ustaw automat z maksymalną kwotą.",
    "Po wygranej poczekaj na decyzję sprzedającego — do 2 dni roboczych.",
    "Po mailu z akceptacją opłać opłatę aukcyjną w ciągu 24 godzin, potem fakturę proforma za auto.",
    "Odbierz auto w ciągu 7 dni roboczych od potwierdzenia płatności, w miejscu wskazanym w aukcji, i podpisz protokół zdawczo-odbiorczy.",
  ],
  pulapki: [
    "Wygrana to nie zakup: sprzedający może nie zaakceptować najwyższej oferty (wtedy nie ponosisz kosztów).",
    "Opłatę aukcyjną dolicz do stawki przed licytacją — zwolnione są tylko aukcje „Bez prowizji”.",
    "Terminy są krótkie: 24 godziny na opłatę aukcyjną po akceptacji i 7 dni roboczych na odbiór.",
    "Reklamacja jest możliwa tylko przy rażącej niezgodności ze stanem z ekspertyzy (różnica ponad 3500 zł netto) i najpóźniej przy podpisaniu protokołu wydania. Po odbiorze reklamacje nie są przyjmowane, a nie obejmują np. akumulatora, klimatyzacji czy skutków długiego postoju.",
    "W ostatnich sekundach licz się z opóźnieniem łącza — oferta musi dotrzeć do systemu przed końcem.",
  ],
  faq: [
    {
      q: "Czy osoba prywatna może kupić auto na CarArena?",
      a: "Tak. Uczestnikiem może być każdy zarejestrowany i zweryfikowany użytkownik. Osoby prywatne nie mają tylko dostępu do aukcji oznaczonych jako B2B, przeznaczonych wyłącznie dla firm.",
    },
    {
      q: "Czy na CarArena trzeba wpłacić wadium?",
      a: "Co do zasady nie — warunkiem udziału jest prawidłowa rejestracja. Wadium obowiązuje tylko na aukcjach oznaczonych jako „Wadium”, na warunkach podanych w opisie aukcji.",
    },
    {
      q: "Ile wynosi prowizja (opłata aukcyjna) na CarArena?",
      a: "Opłata aukcyjna jest naliczana po zakupie według Regulaminu i Cennika CAR ARENA i trzeba ją opłacić w ciągu 24 godzin od maila z akceptacją oferty. Aukcje oznaczone „Bez prowizji” są z niej zwolnione. Aktualne stawki sprawdź w cenniku na stronie serwisu.",
    },
    {
      q: "Czy wygrana aukcja na CarArena oznacza zakup?",
      a: "Nie zawsze. Sprzedający ma do 2 dni roboczych na akceptację najwyższej oferty. Pewny zakup daje opcja „Kup Teraz” i aukcje z „Gwarancją akceptacji”. Przy braku akceptacji zwycięzca nie ponosi kosztów.",
    },
    {
      q: "CarArena — opinie: na co zwrócić uwagę przed zakupem?",
      a: "Zamiast cudzych opinii lepiej sprawdzić fakty: każde auto ma ocenę rzeczoznawcy, ale reklamację można złożyć tylko przy rażącej niezgodności z ekspertyzą i tylko do momentu odbioru. Dlatego warto obejrzeć auto (jeśli aukcja podaje adres parkingu), sprawdzić historię po VIN i doliczyć opłatę aukcyjną oraz transport.",
    },
  ],
  regulaminUrl: "https://cararena.pl/regulamin",
  stanNa: "20 listopada 2026 (strony FAQ, Instrukcja i Rodzaje aukcji CAR ARENA)",
};

export default async function Page() {
  await connection();
  const d = await liczbyPlatformy(ZRODLO);
  const t: AukcjaTresc = {
    ...BAZA,
    wstep: `${BAZA.wstep} ${zdanieZDanymi(NAZWA, d)}`.trim(),
    faq: [...pytanieOCene(NAZWA, d), ...BAZA.faq],
  };
  return (
    <>
      <AukcjaPoradnik t={t} />
      <PrzedLicytacja sourceId={ZRODLO} nazwa={NAZWA} />
    </>
  );
}
