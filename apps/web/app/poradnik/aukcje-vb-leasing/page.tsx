import { AukcjaPoradnik, type AukcjaTresc } from "@/components/AukcjaPoradnik";
import type { Metadata } from "next";
import { connection } from "next/server";
import { liczbyPlatformy, PrzedLicytacja, pytanieOCene, zdanieZDanymi } from "../_aukcje/dane";

/* Raz na dobe i dopiero na zadanie — patrz komentarz w analizy/utrata-wartosci. */
export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "Aukcje VB Leasing (leasyGROUP) — jak licytować, prowizja, terminy",
  description:
    "Jak kupić auto po leasingu na aukcjach leasyGROUP (VB Leasing): kto może licytować, tryby " +
    "licytacja i kup teraz, prowizja od ceny netto, terminy zapłaty i odbioru, rękojmia. Zasady " +
    "z regulaminu plus nasze dane o aukcjach.",
  alternates: { canonical: "/poradnik/aukcje-vb-leasing" },
};

/*
 * FAKTY Z REGULAMINU aukcje.leasygroup.pl/informacje/regulamin-serwisu i FAQ
 * aukcje.leasygroup.pl/faq, odczytane 20.11.2026 (regulamin bez daty
 * obowiazywania na stronie). Przy kazdej zmianie sprawdzic ponownie i przestawic `stanNa`.
 */
const NAZWA = "leasyGROUP (VB Leasing)";
const ZRODLO = "leasygroup";

const BAZA: AukcjaTresc = {
  sourceId: ZRODLO,
  nazwa: NAZWA,
  h1: "Aukcje VB Leasing na leasyGROUP — jak licytować",
  wstep:
    "Aukcje leasyGROUP to serwis, w którym sprzedawane są auta i maszyny po leasingu i z flot. " +
    "Sprzedającymi są leasyGROUP, spółki z grupy VB Leasing, Finpulse S.A. i inni zleceniodawcy. " +
    "Umowy z osobami prywatnymi zawiera się w lokalu w Pietrzykowicach pod Wrocławiem.",
  zasady: [
    "Licytować mogą pełnoletnie osoby fizyczne, w tym konsumenci, i firmy. Część aukcji jest „skierowana do podmiotów gospodarczych” — wtedy osoba prywatna nie weźmie w niej udziału.",
    "Po rejestracji dane weryfikuje pracownik leasyGROUP w ciągu 2 dni roboczych od kliknięcia linku aktywacyjnego.",
    "Aukcja trwa standardowo 4 dni, w trybie licytacji albo „kup teraz”. Cena wywoławcza w licytacji jest ceną minimalną, a wysokość postąpienia podaje opis aukcji.",
    "Oferta w ostatnich 2 minutach przedłuża licytację o kolejne 2 minuty.",
    "Ceny są netto, do których dolicza się VAT — chyba że auto jest sprzedawane na fakturze VAT marża (wtedy cena brutto).",
    "Wygrywający płaci prowizję za udział w aukcji: w wysokości wskazanej przez organizatora, liczoną od ceny netto, plus VAT. Auto jest wydawane dopiero po jej wpłacie.",
    "Firma, która nie zapłaci ceny w 3 dni robocze od końca aukcji, naraża się na odstąpienie sprzedającego od umowy.",
    "Konsument po przybiciu podpisuje pisemną umowę w ciągu 7 dni i płaci cenę z VAT w 3 dni od podpisania — inaczej umowa wygasa.",
    "Firmom rękojmia jest wyłączona; konsumentom sprzedający jej udziela. Gwarancji nie ma.",
  ],
  kroki: [
    "Zarejestruj się na aukcje.leasygroup.pl i poczekaj na weryfikację (do 2 dni roboczych).",
    "Sprawdź opis aukcji: tryb, cenę netto/brutto, postąpienie i czy aukcja jest dla firm.",
    "Przy „kup teraz” możesz zarezerwować auto mailem na do 3 dni roboczych, żeby je obejrzeć.",
    "Licytuj albo kliknij „kup teraz”.",
    "Po przybiciu zapłać cenę i prowizję (firma: 3 dni robocze; konsument: umowa w 7 dni, zapłata w 3 dni od podpisania).",
    "Odbierz auto w ciągu 7 dni kalendarzowych od maila o możliwości odbioru.",
  ],
  pulapki: [
    "Do ceny netto dolicz VAT oraz prowizję liczoną od ceny netto (też z VAT).",
    "Spóźniony odbiór kosztuje 25 zł netto za każdy rozpoczęty dzień przechowania auta.",
    "Załadunek i wyprowadzenie auta z parkingu są po stronie kupującego, na jego koszt i ryzyko.",
    "Leasing na wylicytowane auto przygotowuje się dopiero po wygranej i wpłacie prowizji, a odmowa finansowania nie zwalnia z zapłaty ceny.",
  ],
  faq: [
    {
      q: "Czy osoba prywatna może kupić auto na aukcjach VB Leasing (leasyGROUP)?",
      a: "Tak, poza aukcjami oznaczonymi jako „skierowane do podmiotów gospodarczych”. Osoba prywatna po przybiciu podpisuje pisemną umowę sprzedaży w ciągu 7 dni, w lokalu leasyGROUP w Pietrzykowicach.",
    },
    {
      q: "Jaka jest prowizja na aukcjach leasyGROUP?",
      a: "Prowizję za udział w aukcji płaci wygrywający. Jej wysokość wskazuje organizator; liczona jest od ceny netto auta i powiększana o VAT. Auto jest wydawane po wpłacie prowizji.",
    },
    {
      q: "Czy na aukcjach VB Leasing trzeba wpłacić wadium?",
      a: "Regulamin serwisu leasyGROUP nie przewiduje wadium. Warunki konkretnej aukcji, w tym postąpienie i rodzaj ceny, są podane w jej opisie.",
    },
    {
      q: "Czy auto z aukcji leasyGROUP można wziąć w leasing?",
      a: "Tak, wybrane przedmioty — po wygranej i po wpłacie prowizji. Odmowa finansowania nie zwalnia jednak z obowiązku zapłaty ceny.",
    },
    {
      q: "Aukcje leasyGROUP — opinie: na co zwrócić uwagę przed zakupem?",
      a: "Z regulaminu: firmy kupują bez rękojmi i bez gwarancji, terminy płatności są krótkie (3 dni), a spóźniony odbiór kosztuje 25 zł netto dziennie. Przy „kup teraz” warto zarezerwować auto na oględziny i sprawdzić jego historię po VIN.",
    },
  ],
  regulaminUrl: "https://aukcje.leasygroup.pl/informacje/regulamin-serwisu",
  stanNa: "20 listopada 2026 (regulamin serwisu i FAQ leasyGROUP)",
};

export default async function Page() {
  await connection();
  const d = await liczbyPlatformy(ZRODLO);
  const t: AukcjaTresc = {
    ...BAZA,
    wstep: `${BAZA.wstep} ${zdanieZDanymi("leasyGROUP", d)}`.trim(),
    faq: [...pytanieOCene("leasyGROUP", d), ...BAZA.faq],
  };
  return (
    <>
      <AukcjaPoradnik t={t} />
      <PrzedLicytacja sourceId={ZRODLO} nazwa="leasyGROUP" />
    </>
  );
}
