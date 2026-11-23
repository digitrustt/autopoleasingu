import { AukcjaPoradnik, type AukcjaTresc } from "@/components/AukcjaPoradnik";
import type { Metadata } from "next";
import { connection } from "next/server";
import { liczbyPlatformy, PrzedLicytacja, pytanieOCene, zdanieZDanymi } from "../_aukcje/dane";

/* Raz na dobe i dopiero na zadanie — patrz komentarz w analizy/utrata-wartosci. */
export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "AutoPrzetarg aukcje — jak licytować, prowizja, wadium, opinie",
  description:
    "Jak kupić auto na AutoPrzetarg.pl: kto może licytować, prowizja w cenie oferty, wadium, " +
    "dogrywka, terminy płatności i odbioru, przechowanie, reklamacje. Zasady z regulaminu plus " +
    "nasze dane: ile aut jest na licytacji.",
  alternates: { canonical: "/poradnik/aukcje-autoprzetarg" },
};

/*
 * FAKTY Z REGULAMINU autoprzetarg.pl/regulamin i FAQ autoprzetarg.pl/jak-to-dziala,
 * odczytane 20.11.2026 (regulamin bez daty obowiazywania na stronie). Przy kazdej
 * zmianie tresci sprawdzic ponownie i przestawic `stanNa`.
 */
const NAZWA = "AutoPrzetarg";
const ZRODLO = "autoprzetarg";

const BAZA: AukcjaTresc = {
  sourceId: ZRODLO,
  nazwa: NAZWA,
  h1: "AutoPrzetarg — jak licytować auta z banków i leasingu",
  wstep:
    "AutoPrzetarg.pl to serwis aukcyjny z oddziałami w Warszawie i Łyszkowicach (przy A2), na którym " +
    "banki i firmy leasingowe sprzedają auta po zakończonych umowach finansowania. Sprzedawcę i " +
    "właściciela auta podaje opis każdej aukcji.",
  zasady: [
    "Według FAQ serwisu aukcje są przeznaczone dla przedsiębiorców. Osoba bez działalności może kupić auto za pośrednictwem innego podmiotu albo po kontakcie z infolinią serwisu.",
    "Regulamin ma osobne zasady dla osób kupujących prywatnie: ich oferta jest tylko deklaracją zainteresowania, a umowę sprzedaży zawiera się osobno, na piśmie, w ciągu 7 dni od zawiadomienia — po wpłacie ceny brutto i prowizji.",
    "Rejestracja i udział w aukcjach są bezpłatne; konto aktywuje pracownik serwisu. Wadium nie jest wymagane, chyba że przewidują je warunki konkretnej aukcji.",
    "Oferta pokazywana jest netto i brutto. Przy aukcji z prowizją kwota oferty to cena dla sprzedawcy plus prowizja AutoPrzetargu — prowizja jest widoczna przy ofercie brutto, a po aukcji nie dochodzą osobne opłaty.",
    "Minimalne podbicie to 2% ostatniej oferty. Oferta złożona w ostatnich 2 minutach przedłuża aukcję o 120 sekund.",
    "Ofertę można cofnąć najpóźniej godzinę przed końcem aukcji. Złożona oferta wiąże przez 30 dni.",
    "Aukcja może mieć niejawną cenę minimalną. Jeśli jej nie osiągnięto, oferty niższe wiążą jeszcze 5 dni roboczych — sprzedawca może w tym czasie wybrać jedną z nich.",
    "Zawiadomienie o przyjęciu oferty przychodzi mailem w ciągu 7 dni roboczych. Brak zawiadomienia w 7 dni oznacza, że oferta nie została przyjęta.",
    "Oględziny są możliwe w czasie trwania aukcji, w miejscu wskazanym w opisie. Auta są sprzedawane bez gwarancji, a odpowiedzialność za wady jest wyłączona w granicach prawa.",
  ],
  kroki: [
    "Załóż konto na autoprzetarg.pl i poczekaj na aktywację przez pracownika.",
    "Przeczytaj kartę informacyjną rzeczoznawcy, rodzaj ceny (netto/brutto) i to, czy aukcja jest z prowizją.",
    "Umów oględziny w trakcie aukcji — miejsce podaje opis auta.",
    "Licytuj ręcznie albo ustaw automat z maksymalną ofertą.",
    "Po zawiadomieniu o przyjęciu oferty zapłać cenę i prowizję w terminie z maila (firma: 7 dni od zawiadomienia; osoba prywatna: umowa pisemna w ciągu 7 dni).",
    "Odbierz auto w ciągu 7 dni od informacji o możliwości odbioru, na własny koszt, i podpisz protokół.",
  ],
  pulapki: [
    "Najczęściej cena wywoławcza jest netto — do ceny dolicza się VAT. Sprawdź oznaczenie w opisie aukcji.",
    "Jeśli do umowy nie dojdzie z przyczyn po stronie kupującego, AutoPrzetarg zachowuje prowizję: przy aukcji z prowizją w kwocie z oferty, a przy aukcji bez prowizji — 2 000 zł netto plus VAT.",
    "Spóźniony odbiór kosztuje: gdy auto przechowuje AutoPrzetarg, opłata wynosi 40 zł netto za każdy dzień opóźnienia.",
    "Karta informacyjna i ekspertyza mają charakter poglądowy, a odbiór możliwy jest tylko bez zastrzeżeń — stan auta sprawdź przed licytacją, nie przy odbiorze.",
  ],
  faq: [
    {
      q: "Czy osoba prywatna może kupić auto na AutoPrzetarg?",
      a: "Według FAQ aukcje są przeznaczone dla przedsiębiorców, a osoba bez działalności może kupić auto za pośrednictwem innego podmiotu albo po kontakcie z infolinią serwisu. Regulamin przewiduje dla takich osób osobną ścieżkę: oferta jest deklaracją zainteresowania, a umowę zawiera się na piśmie po akceptacji właściciela auta.",
    },
    {
      q: "Jaka jest prowizja na AutoPrzetarg?",
      a: "Przy aukcjach z prowizją kwota widoczna jako cena aktualna to suma ceny dla sprzedawcy i prowizji AutoPrzetargu — prowizja jest pokazana przy ofercie brutto i po aukcji nie dochodzą osobne opłaty. Wysokość prowizji zależy od aukcji.",
    },
    {
      q: "Czy na AutoPrzetarg trzeba płacić wadium?",
      a: "Nie. Rejestracja i udział w aukcjach są bezpłatne, a wadium jest wymagane tylko wtedy, gdy przewidują je szczegółowe warunki konkretnej aukcji.",
    },
    {
      q: "Jak działa dogrywka i podbijanie na AutoPrzetarg?",
      a: "Minimalne podbicie to 2% ostatniej oferty, można też ustawić automat z maksymalną kwotą. Oferta złożona w ostatnich 2 minutach przedłuża aukcję o 120 sekund — aż przez 120 sekund nikt nie przebije.",
    },
    {
      q: "AutoPrzetarg — opinie: na co zwrócić uwagę przed zakupem?",
      a: "Najważniejsze fakty z regulaminu: auta są bez gwarancji, ekspertyza jest poglądowa, a odbiór możliwy tylko bez zastrzeżeń. Dlatego warto obejrzeć auto w trakcie aukcji, sprawdzić historię po VIN, doliczyć VAT do ceny netto i zaplanować odbiór w ciągu 7 dni. Reklamacje serwis rozpatruje w 14 dni.",
    },
  ],
  regulaminUrl: "https://www.autoprzetarg.pl/regulamin",
  stanNa: "20 listopada 2026 (regulamin i FAQ „Jak to działa” AutoPrzetarg)",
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
