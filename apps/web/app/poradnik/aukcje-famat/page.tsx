import { AukcjaPoradnik, type AukcjaTresc } from "@/components/AukcjaPoradnik";
import type { Metadata } from "next";
import { connection } from "next/server";
import { liczbyPlatformy, PrzedLicytacja, pytanieOCene, zdanieZDanymi } from "../_aukcje/dane";

/* Raz na dobe i dopiero na zadanie — patrz komentarz w analizy/utrata-wartosci. */
export const revalidate = 86_400;

export const metadata: Metadata = {
  title: "FAMAT Aukcje — jak licytować, prowizja, terminy, opinie",
  description:
    "Jak kupić auto na FAMAT Aukcje: konto osoby prywatnej i firmy, prowizja, przybicie, prawo " +
    "odstąpienia dla konsumenta, terminy płatności i odbioru, kary za spóźnienie. Zasady z " +
    "regulaminu plus nasze dane: ile aut jest na licytacji i kto je wystawia.",
  alternates: { canonical: "/poradnik/aukcje-famat" },
};

/*
 * FAKTY Z REGULAMINU famataukcje.pl/informacje/regulamin (obowiazujacy od
 * 25.10.2025) i FAQ famataukcje.pl/faq, odczytane 20.11.2026. Przy kazdej zmianie
 * tresci sprawdzic regulamin ponownie i przestawic `stanNa`.
 */
const NAZWA = "FAMAT Aukcje";
const ZRODLO = "famataukcje";

const BAZA: AukcjaTresc = {
  sourceId: ZRODLO,
  nazwa: NAZWA,
  h1: "FAMAT Aukcje — jak kupić auto po leasingu",
  wstep:
    "FAMAT Aukcje to portal aukcyjny Famat Aukcje sp. z o.o. z Warszawy, na którym sprzedawane są " +
    "pojazdy i maszyny z zakończonych umów leasingu, pożyczki i najmu — głównie od banków i firm " +
    "leasingowych.",
  zasady: [
    "Konto zakłada się jako osoba fizyczna (konsument albo przedsiębiorca) lub firma. Osoba fizyczna podaje m.in. PESEL; konto weryfikuje pracownik w ciągu 1 dnia roboczego od wpisania kodu aktywacyjnego.",
    "Są dwa tryby: „Kup Teraz” (stała cena, wygrywa pierwszy) i licytacja. Można ustawić „Twoją maksymalną ofertę”, a oferta w ostatnich 2 minutach przedłuża aukcję o kolejne 2 minuty.",
    "Ceny bywają netto albo brutto — rodzaj ceny jest podany na stronie aukcji.",
    "Do ceny dochodzi prowizja organizatora — stała albo procentowa. Jej kwota od aktualnej ceny jest pokazana na stronie aukcji.",
    "Najwyższa oferta to jeszcze nie zakup: decyduje „przybicie”. Informacja o nim przychodzi w ciągu 14 dni roboczych od końca aukcji; brak informacji w tym terminie oznacza odmowę.",
    "Właściciel może sprzedać auto także poniżej ceny minimalnej — oferta wiąże również wtedy.",
    "Konsument po przybiciu zawiera umowę przedwstępną i może od niej odstąpić w ciągu 14 dni bez podania przyczyny, ale prowizja nie podlega zwrotowi. Cenę płaci w 3 dni od zawarcia umowy przyrzeczonej.",
    "Oferta przedsiębiorcy jest wiążąca i nie można jej cofnąć. Bez innych ustaleń cenę i prowizję płaci w 1 dzień roboczy, a rękojmia jest wyłączona.",
    "Przedmioty nie mają gwarancji, chyba że opis aukcji mówi inaczej. Oględziny są możliwe w miejscu z opisu — po zakończeniu aukcji, a przed zapłatą, już nie.",
  ],
  kroki: [
    "Załóż konto na famataukcje.pl (osoba fizyczna albo firma) i aktywuj je kodem z maila.",
    "Przeczytaj opis aukcji: rodzaj ceny, kwotę prowizji, miejsce oględzin i ewentualny regulamin właściciela.",
    "Obejrzyj auto przed końcem aukcji — później nie będzie to możliwe.",
    "Licytuj albo kup w trybie „Kup Teraz”.",
    "Po mailu o przybiciu zapłać prowizję i cenę w terminach z maila (firma: domyślnie 1 dzień roboczy).",
    "Odbierz auto w terminie ustalonym z organizatorem lub z umowy sprzedaży.",
  ],
  pulapki: [
    "Prowizja nie wraca, nawet gdy konsument odstąpi od umowy przedwstępnej albo firma nie dostanie finansowania.",
    "Spóźnienie kosztuje: odsetki 13% w skali roku od nieopłaconej kwoty i 40 zł brutto za każdy dzień opóźnienia w odbiorze auta osobowego lub dostawczego do 3,5 t.",
    "Kto nie wywiąże się z wygranej aukcji, traci konto na stałe, a dług może trafić do biura informacji gospodarczej.",
    "Firma kupująca w leasing musi w 14 dni roboczych od przybicia przedstawić promesę lub umowę finansowania, a stan auta sprawdzić sama przed licytacją.",
    "Przed przelewem sprawdź, czy mail z danymi do płatności przyszedł z domeny @famataukcje.pl — regulamin wprost o to prosi.",
  ],
  faq: [
    {
      q: "Czy osoba prywatna może kupić auto na FAMAT Aukcje?",
      a: "Tak. Konto można założyć jako osoba fizyczna — konsument. Po przybiciu konsument zawiera umowę przedwstępną i ma 14 dni na odstąpienie od niej bez podania przyczyny (prowizja nie wraca).",
    },
    {
      q: "Jaka jest prowizja na FAMAT Aukcje?",
      a: "Prowizję ustala organizator — może być stała albo procentowa, liczona od zaoferowanej ceny. Jej kwota od aktualnej ceny jest widoczna na stronie każdej aukcji.",
    },
    {
      q: "Czy na FAMAT Aukcje trzeba wpłacić wadium?",
      a: "Regulamin nie przewiduje wadium za udział w aukcji. Kaucję wpłaca się tylko przy zakupie z dostawą wewnątrzwspólnotową lub eksportem (stawka VAT dla takich transakcji), na podstawie osobnej umowy.",
    },
    {
      q: "Kiedy wiadomo, że wygrałem aukcję na FAMAT?",
      a: "Najwyższa oferta nie oznacza jeszcze zakupu. O przybiciu organizator informuje mailem w ciągu 14 dni roboczych od końca aukcji; jeśli informacja nie przyjdzie, oferta przestaje wiązać.",
    },
    {
      q: "FAMAT Aukcje — opinie: na co zwrócić uwagę przed zakupem?",
      a: "Rzeczowo, z regulaminu: auta są bez gwarancji, oglądać je można tylko przed końcem aukcji, a za spóźnienie z płatnością lub odbiorem są odsetki i kary dzienne. Reklamacje konsumentów organizator rozpatruje w 14 dni. Historię auta warto sprawdzić po VIN przed licytacją.",
    },
  ],
  regulaminUrl: "https://famataukcje.pl/informacje/regulamin",
  stanNa: "20 listopada 2026 (regulamin obowiązujący od 25 października 2025 i FAQ FAMAT Aukcje)",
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
