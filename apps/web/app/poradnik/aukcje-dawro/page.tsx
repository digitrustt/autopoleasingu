import { AukcjaPoradnik, type AukcjaTresc } from "@/components/AukcjaPoradnik";
import type { Metadata } from "next";
import { connection } from "next/server";
import { liczbyPlatformy, PrzedLicytacja, pytanieOCene, zdanieZDanymi } from "../_aukcje/dane";

/* Raz na dobe i dopiero na zadanie — patrz komentarz w analizy/utrata-wartosci. */
export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "Aukcje Dawro — jak licytować auta poleasingowe, prowizja, opłaty",
  description:
    "Jak kupić auto na aukcjach Dawro: rejestracja, przystąpienie do aukcji, podbijanie, termin " +
    "zapłaty, prowizja i opłaty za składowanie, regulamin sprzedającego. Zasady ze stron Dawro " +
    "plus nasze dane o aukcjach.",
  alternates: { canonical: "/poradnik/aukcje-dawro" },
};

/*
 * FAKTY ZE STRON dawro.pl/jak-licytowac, dawro.pl/dokument,Informacje_Oplaty_I_Prowizje
 * i z regulaminu aukcji Santander Consumer Multirent zalaczonego do aukcji na dawro.pl
 * (przyklad sprzedajacego), odczytane 20.11.2026. Kazdy sprzedajacy na Dawro ma
 * wlasny regulamin — dlatego liczby z SCM sa podane jako przyklad, nie regula.
 */
const NAZWA = "Dawro";
const ZRODLO = "dawro";

const BAZA: AukcjaTresc = {
  sourceId: ZRODLO,
  nazwa: NAZWA,
  h1: "Aukcje Dawro — jak kupić auto poleasingowe",
  wstep:
    "Dom Aukcyjny Dawro z Wrocławia prowadzi internetowe aukcje pojazdów od 2002 roku. Na portalu " +
    "sprzedają m.in. Santander, Santander Consumer Multirent, VeloBank, VeloLeasing i Stellantis. " +
    "Ważne: każdy sprzedający ma własny regulamin aukcji, dołączony do jej opisu.",
  zasady: [
    "Rejestracja jest możliwa jako „Osoba fizyczna” albo „Firma”. Dane są weryfikowane przed pierwszym udziałem w aukcji.",
    "Do każdej aukcji trzeba osobno „przystąpić” i zaakceptować jej warunki — udział zatwierdza Dom Aukcyjny.",
    "Podbijasz przyciskami od 100 do 2000 zł. Ręcznie wpisana kwota musi być wyższa od aktualnej o co najmniej 100 zł i najwyżej o 2000 zł. Automat podbija o 100 zł do ustawionego limitu.",
    "Przy równych ofertach wygrywa ta złożona wcześniej.",
    "Gdy auto nie ma żadnej oferty, opcja „Twoja Oferta” pozwala zaproponować kwotę niższą od wywoławczej — decyduje sprzedający.",
    "Według instrukcji Dawro wylicytowaną cenę wpłaca się w ciągu 3 dni roboczych od zakończenia aukcji, na konto podane w mailu.",
    "Prowizję i terminy ustala regulamin sprzedającego. Przykład: w aukcjach Santander Consumer Multirent prowizja wynosi 1,5% netto od ceny brutto, nie mniej niż 500 zł netto, cenę płaci się w 3 dni robocze od zawarcia umowy, a auto odbiera najpóźniej w 7 dni roboczych.",
    "Wycena rzeczoznawcy dołączona do aukcji ma charakter poglądowy.",
  ],
  kroki: [
    "Zarejestruj się na dawro.pl jako osoba fizyczna albo firma i aktywuj konto linkiem z maila.",
    "Wybierz auto, przeczytaj opis, wycenę rzeczoznawcy i regulamin sprzedającego (załączniki pod aukcją).",
    "Kliknij „Przystąp do aukcji”, zaakceptuj warunki i poczekaj na zatwierdzenie.",
    "Licytuj przyciskami albo ustaw limit automatu.",
    "Po wygranej wpłać cenę w terminie z maila (wg instrukcji: 3 dni robocze od końca aukcji).",
    "Odbierz dokumenty w siedzibie sprzedającego, a potem auto z miejsca składowania.",
  ],
  pulapki: [
    "Zasady różnią się między sprzedającymi — prowizja, termin zapłaty i rękojmia wynikają z regulaminu konkretnej aukcji, nie z jednego regulaminu portalu.",
    "Termin zapłaty jest krótki: 3 dni robocze. Pieniądze miej przygotowane przed licytacją.",
    "Dawro ma cennik składowania: przy odbiorze samochodu osobowego kupionego na licytacji w Domu Aukcyjnym opłata za wydanie to 60 zł, a składowanie kosztuje od 3 do 35 zł brutto za dobę, zależnie od wartości auta.",
    "Ręcznie nie podbijesz o więcej niż 2000 zł naraz — przy dużych różnicach użyj automatu.",
  ],
  faq: [
    {
      q: "Czy osoba prywatna może licytować na Dawro?",
      a: "Tak. Przy rejestracji wybiera się typ konta „Osoba fizyczna” albo „Firma”, a do każdej aukcji trzeba osobno przystąpić i zaakceptować jej warunki.",
    },
    {
      q: "Jaka jest prowizja na aukcjach Dawro?",
      a: "Zależy od sprzedającego i jest podana w opisie oraz regulaminie aukcji. Przykładowo w aukcjach Santander Consumer Multirent prowizja wynosi 1,5% netto od uzyskanej ceny brutto, nie mniej niż 500 zł netto.",
    },
    {
      q: "Ile jest czasu na zapłatę za auto z Dawro?",
      a: "Według instrukcji Dawro — 3 dni robocze od zakończenia aukcji. Regulamin sprzedającego może liczyć termin inaczej, np. w aukcjach SCM od dnia zawarcia umowy sprzedaży.",
    },
    {
      q: "Czy na Dawro trzeba wpłacić wadium?",
      a: "Ogólne zasady portalu nie przewidują wadium za samą rejestrację. Czy wadium obowiązuje w konkretnej aukcji, wynika z jej opisu i regulaminu sprzedającego — sprawdź je przed przystąpieniem.",
    },
    {
      q: "Dawro — opinie: na co zwrócić uwagę przed zakupem?",
      a: "Rzeczowo: wycena rzeczoznawcy jest poglądowa, a zasady (prowizja, terminy, rękojmia) zależą od regulaminu sprzedającego. Przeczytaj go przed licytacją, doliczyć prowizję i ewentualne opłaty za składowanie, a historię auta sprawdź po numerze VIN.",
    },
  ],
  regulaminUrl: "https://www.dawro.pl/jak-licytowac",
  stanNa: "20 listopada 2026 (instrukcja Dawro, cennik opłat i regulamin aukcji Santander Consumer Multirent)",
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
