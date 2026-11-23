import { Crumbs } from "@/components/Crumbs";
import { KalkulatorAukcji } from "@/components/KalkulatorAukcji";
import { Faq, Lista, Sekcja, Uwaga, type Pytanie } from "@/components/Poradnik";
import { OPLATY, REJESTRACJA_DNI, STAN_NA } from "@/lib/oplaty";
import type { Metadata } from "next";
import Link from "@/components/Link";

/*
 * Strona w pelni statyczna — kalkulator liczy w przegladarce, bez bazy.
 *
 * "Ile kosztuje auto z aukcji", "auto z aukcji netto brutto osoba prywatna",
 * "oplaty przy zakupie auta z licytacji": pytania, na ktore odpowiadaja
 * dzis artykuly bez liczb, a platformy aukcyjne same sie nie spiesza.
 * Linkowane z kalendarza aukcji (/poleasingowe/aukcje).
 */

const zl2 = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", maximumFractionDigits: 2 });
const a = "underline decoration-dotted underline-offset-2 hover:text-accent";

export const metadata: Metadata = {
  title: "Kalkulator: ile kosztuje auto z aukcji poleasingowej",
  description:
    "Policz pełny koszt auta z licytacji leasingowej: cena netto i VAT dla osoby prywatnej i firmy, " +
    "prowizja organizatora, transport i rejestracja. Porównanie z ceną u dealera.",
  alternates: { canonical: "/kalkulator-auta-z-aukcji" },
};

const pytania: Pytanie[] = [
  {
    q: "Ile naprawdę kosztuje auto z aukcji poleasingowej?",
    a:
      "Kwota licytacji to dopiero początek. Leasingodawcy podają zwykle cenę netto, więc osoba prywatna dopłaca 23% VAT. " +
      "Do tego prowizja organizatora, odbiór auta (często z drugiego końca Polski), rejestracja i przegląd po zakupie. " +
      "Przy aucie za 50 000 zł netto sam VAT to 11 500 zł.",
  },
  {
    q: "Cena na aukcji jest netto czy brutto? Ile zapłaci osoba prywatna?",
    a:
      "Zależy od aukcji — rodzaj ceny jest w jej opisie. Przy cenie netto osoba prywatna płaci kwotę powiększoną o 23% VAT " +
      "i nie może go odzyskać. Firma z VAT czynnym odlicza VAT od samochodu osobowego w 50%, a w 100% tylko wtedy, gdy auto " +
      "służy wyłącznie działalności (zgłoszenie VAT-26 i ewidencja przebiegu).",
  },
  {
    q: "Jakie opłaty są przy zakupie auta z licytacji?",
    a:
      "Najczęściej: prowizja organizatora (EFL i PKO Leasing liczą ją kalkulatorem na stronie aukcji), czasem wadium, " +
      "które przegranym wraca, opłata za przechowanie auta nieodebranego w terminie, transport i rejestracja. " +
      "Wysokość prowizji różni się między platformami — sprawdź ją w regulaminie przed licytacją.",
  },
  {
    q: "Ile kosztuje rejestracja auta z aukcji?",
    a:
      `Z dotychczasowymi tablicami ${zl2.format(OPLATY.dowod)} za dowód rejestracyjny i zwykle ${zl2.format(OPLATY.pozwolenieZUrzedu)} ` +
      `za pozwolenie czasowe. Z nowymi tablicami dochodzi ${zl2.format(OPLATY.tablice)} za tablice i ` +
      `${zl2.format(OPLATY.nalepkiLegalizacyjne)} za nalepki. Na rejestrację jest ${REJESTRACJA_DNI} dni od zakupu.`,
  },
  {
    q: "Czy od auta z aukcji płaci się PCC?",
    a:
      "Nie, gdy kupujesz od leasingodawcy albo innej firmy na fakturę — taka sprzedaż jest objęta VAT albo z niego zwolniona. " +
      "PCC (2% wartości rynkowej) płaci się przy zakupie od osoby prywatnej na umowę kupna-sprzedaży.",
  },
];

export default function KalkulatorAukcjiStrona() {
  return (
    <main className="mx-auto max-w-[1000px] px-4 py-6">
      <Crumbs items={[{ label: "Aukcje", href: "/poleasingowe/aukcje" }, { label: "Kalkulator kosztu auta z aukcji" }]} />

      <h1 className="mb-2 text-2xl font-bold tracking-tight text-neutral-100">
        Ile kosztuje auto z aukcji poleasingowej — kalkulator
      </h1>
      <p className="mb-6 max-w-[72ch] text-[15px] leading-relaxed text-neutral-400">
        Wpisz kwotę licytacji i policz, ile zapłacisz naprawdę: VAT dla osoby prywatnej albo firmy,
        prowizję organizatora, transport, rejestrację i przegląd. Jeśli podasz cenę podobnego auta
        u dealera, pokażemy, czy licytacja w ogóle się opłaca. Aktualne licytacje ze wszystkich platform
        są w{" "}
        <Link href="/poleasingowe/aukcje" className={a}>
          kalendarzu aukcji
        </Link>
        .
      </p>

      <KalkulatorAukcji />

      <div className="mt-10">
        <Sekcja tytul="Jak liczymy">
          <Lista>
            <li>
              <strong className="font-medium text-neutral-100">Cena netto</strong> — dodajemy VAT 23%. Tak podaje ceny
              większość leasingodawców. Przy cenie brutto VAT jest już w kwocie, a przy sprzedaży w VAT-marży albo
              zwolnionej z VAT nie ma go do doliczenia ani do odliczenia.
            </li>
            <li>
              <strong className="font-medium text-neutral-100">Prowizja</strong> — procent od ceny netto albo stała kwota,
              opcjonalnie z VAT. Nie wpisujemy jej za ciebie: EFL i PKO Leasing liczą ją na stronie konkretnej aukcji,
              a pozostałe platformy podają ją w regulaminie.
            </li>
            <li>
              <strong className="font-medium text-neutral-100">Firma</strong> — pokazujemy koszt po odliczeniu VAT od auta
              i prowizji: 50% przy aucie używanym także prywatnie, 100% przy aucie wyłącznie do działalności
              (art. 86a ustawy o VAT).
            </li>
            <li>
              <strong className="font-medium text-neutral-100">Rejestracja</strong> — opłaty urzędowe z rozporządzenia,
              bez kosztu przeglądu i ubezpieczenia OC.
            </li>
          </Lista>
        </Sekcja>

        <Sekcja tytul="Na co uważać, zanim zalicytujesz">
          <Lista>
            <li>
              Terminy są krótkie: po wygranej zwykle od kilku do 14 dni na zapłatę i odbiór, zależnie od
              platformy. Finansowanie, jeśli go potrzebujesz, trzeba mieć ustalone wcześniej.
            </li>
            <li>
              Auto kupujesz w stanie, w jakim jest — bez przygotowania i gwarancji dealera. Przeczytaj opis
              stanu, obejrzyj zdjęcia i, jeśli się da, auto na placu.
            </li>
            <li>
              Za auto nieodebrane w terminie organizator może naliczyć opłatę za przechowanie.
            </li>
            <li>
              Firma, która wygra i się wycofa, płaci w EFL opłatę karną albo traci wadium — szczegóły w{" "}
              <Link href="/poradnik/aukcje-efl-poleasingowe" className={a}>
                poradniku o aukcjach EFL
              </Link>
              . Zasady PKO Leasing:{" "}
              <Link href="/poradnik/aukcje-pko-leasing" className={a}>
                poradnik o aukcjach PKO
              </Link>
              .
            </li>
            <li>
              Kupując od osoby prywatnej, a nie od firmy, zapłacisz PCC — policz go w{" "}
              <Link href="/kalkulator-pcc-samochodu" className={a}>
                kalkulatorze PCC i opłat rejestracyjnych
              </Link>
              .
            </li>
          </Lista>
        </Sekcja>

        <Uwaga>
          VAT: stawka podstawowa 23%, odliczenie od samochodów osobowych według art. 86a ustawy o VAT.
          Opłaty rejestracyjne według rozporządzenia Ministra Infrastruktury w sprawie opłat za dowód
          rejestracyjny, pozwolenie czasowe i tablice (tekst jednolity Dz.U. 2025 poz. 553), stan na {STAN_NA}.
          Ministerstwo przygotowało projekt podwyżki tych opłat — do dnia aktualizacji nie potwierdziliśmy
          jego publikacji w Dzienniku Ustaw. Kalkulator nie jest poradą podatkową.
        </Uwaga>

        <Faq pytania={pytania} />
      </div>
    </main>
  );
}
