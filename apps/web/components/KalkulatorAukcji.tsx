"use client";

import { track } from "@/components/Analytics";
import { OPLATY } from "@/lib/oplaty";
import { useEffect, useMemo, useRef, useState } from "react";

/**
 * Kalkulator kosztu auta z aukcji poleasingowej — liczy wylacznie w przegladarce.
 *
 * Kwota licytacji to dopiero poczatek: leasingodawcy podaja zwykle cene NETTO,
 * do tego prowizja organizatora, odbior auta (czesto z drugiego konca kraju)
 * i rejestracja. Ludzie licytuja do kwoty, ktora maja w glowie, a potem
 * okazuje sie, ze "okazja" kosztuje tyle, co u dealera z gwarancja.
 *
 * Prowizji NIE podajemy z gory: EFL i PKO licza ja kalkulatorem na stronie
 * aukcji (patrz poradniki), a regulaminow pozostalych platform nie
 * potwierdzilismy u zrodla. Stad pole do wpisania, domyslnie 0.
 * Oplaty rejestracyjne: lib/oplaty.ts (jedno miejsce, z data odczytu).
 */

const VAT = 0.23;

const zl = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", maximumFractionDigits: 0 });
const zl2 = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", maximumFractionDigits: 2 });

const pole =
  "w-full rounded-lg border border-[var(--color-line)] bg-[var(--color-ink)] px-3 py-2 text-sm text-neutral-100 [color-scheme:dark] focus:border-neutral-600 focus:outline-none";
const etykieta = "mb-1 block text-[13px] text-neutral-400";

type Cena = "netto" | "brutto" | "bez-vat";
type Kto = "prywatna" | "firma";
type Tablice = "zachowuje" | "nowe" | "indywidualne";

const liczba = (s: string) => {
  const n = Number(s.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

function Wybor<T extends string>({
  nazwa,
  wartosc,
  ustaw,
  opcje,
}: {
  nazwa: string;
  wartosc: T;
  ustaw: (v: T) => void;
  opcje: readonly (readonly [T, string, string])[];
}) {
  return (
    <div className={`grid gap-2 ${opcje.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
      {opcje.map(([v, t, opis]) => (
        <label
          key={v}
          className={`cursor-pointer rounded-lg border px-3 py-2 text-sm ${
            wartosc === v ? "border-accent/60 bg-accent/5 text-neutral-100" : "border-[var(--color-line)] text-neutral-300"
          }`}
        >
          <input type="radio" name={nazwa} value={v} checked={wartosc === v} onChange={() => ustaw(v)} className="sr-only" />
          {t}
          <span className="block text-[12px] text-neutral-500">{opis}</span>
        </label>
      ))}
    </div>
  );
}

export function KalkulatorAukcji() {
  const [kwotaTxt, setKwota] = useState("");
  const [cena, setCena] = useState<Cena>("netto");
  const [kto, setKto] = useState<Kto>("prywatna");
  const [odliczenie, setOdliczenie] = useState<"50" | "100">("50");
  const [prowizjaTyp, setProwizjaTyp] = useState<"proc" | "zl">("proc");
  const [prowizjaTxt, setProwizja] = useState("");
  const [prowizjaVat, setProwizjaVat] = useState(false);
  const [transportTxt, setTransport] = useState("");
  const [serwisTxt, setSerwis] = useState("");
  const [tablice, setTablice] = useState<Tablice>("zachowuje");
  const [pozwolenie, setPozwolenie] = useState(true);
  const [dealerTxt, setDealer] = useState("");

  const kwota = liczba(kwotaTxt);
  const w = useMemo(() => {
    // Kwota licytacji -> netto i VAT auta.
    const netto = cena === "brutto" ? kwota / (1 + VAT) : kwota;
    const vatAuta = cena === "netto" ? kwota * VAT : cena === "brutto" ? kwota - netto : 0;
    const autoBrutto = netto + vatAuta;

    const p = liczba(prowizjaTxt);
    const prowizjaPodst = prowizjaTyp === "proc" ? (cena === "bez-vat" ? kwota : netto) * (p / 100) : p;
    const vatProwizji = prowizjaVat ? prowizjaPodst * VAT : 0;
    const prowizja = prowizjaPodst + vatProwizji;

    const rejestracja: [string, number][] = [["Dowód rejestracyjny", OPLATY.dowod]];
    if (pozwolenie) rejestracja.push(["Pozwolenie czasowe", OPLATY.pozwolenieZUrzedu]);
    if (tablice === "nowe") {
      rejestracja.push(["Tablice rejestracyjne", OPLATY.tablice]);
      rejestracja.push(["Nalepki legalizacyjne", OPLATY.nalepkiLegalizacyjne]);
    }
    if (tablice === "indywidualne") {
      rejestracja.push(["Tablice indywidualne", OPLATY.tabliceIndywidualne]);
      rejestracja.push(["Nalepki legalizacyjne", OPLATY.nalepkiLegalizacyjne]);
    }
    const rej = rejestracja.reduce((s, [, v]) => s + v, 0);
    const transport = liczba(transportTxt);
    const serwis = liczba(serwisTxt);

    const doOrganizatora = autoBrutto + prowizja;
    const razem = doOrganizatora + transport + rej + serwis;
    // Firma z VAT czynnym odzyskuje VAT od auta i prowizji (50% albo 100% — art. 86a ustawy o VAT).
    const vatDoOdliczenia = kto === "firma" ? (vatAuta + vatProwizji) * (odliczenie === "100" ? 1 : 0.5) : 0;
    return {
      netto,
      vatAuta,
      autoBrutto,
      prowizja,
      rejestracja,
      rej,
      transport,
      serwis,
      doOrganizatora,
      razem,
      vatDoOdliczenia,
      kosztFirmy: razem - vatDoOdliczenia,
    };
  }, [kwota, cena, kto, odliczenie, prowizjaTyp, prowizjaTxt, prowizjaVat, transportTxt, serwisTxt, tablice, pozwolenie]);

  const dealer = liczba(dealerTxt);
  const porownanie = kto === "firma" ? w.kosztFirmy : w.razem;
  const roznica = dealer > 0 && kwota > 0 ? dealer - porownanie : null;

  // Jedno zdarzenie na wizyte, gdy ktos realnie policzyl — bez sledzenia kwot.
  const zgloszone = useRef(false);
  useEffect(() => {
    if (zgloszone.current || kwota <= 0) return;
    const t = setTimeout(() => {
      zgloszone.current = true;
      track("kalkulator_aukcji", { cena, kto });
    }, 1500);
    return () => clearTimeout(t);
  }, [kwota, cena, kto]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <form
        className="flex flex-col gap-4 rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] p-4"
        onSubmit={(e) => e.preventDefault()}
      >
        <label>
          <span className={etykieta}>Kwota licytacji (zł)</span>
          <input inputMode="decimal" placeholder="np. 52 000" value={kwotaTxt} onChange={(e) => setKwota(e.target.value)} className={pole} />
        </label>

        <fieldset>
          <legend className={etykieta}>Jak podana jest cena?</legend>
          <Wybor
            nazwa="cena"
            wartosc={cena}
            ustaw={setCena}
            opcje={[
              ["netto", "Netto", "doliczany VAT 23% — najczęściej u leasingodawców"],
              ["brutto", "Brutto", "VAT jest już w kwocie"],
              ["bez-vat", "Bez VAT", "VAT-marża albo sprzedaż zwolniona"],
            ]}
          />
        </fieldset>

        <fieldset>
          <legend className={etykieta}>Kto kupuje?</legend>
          <Wybor
            nazwa="kto"
            wartosc={kto}
            ustaw={setKto}
            opcje={[
              ["prywatna", "Osoba prywatna", "VAT jest kosztem — płacisz brutto"],
              ["firma", "Firma z VAT czynnym", "część albo cały VAT wraca w rozliczeniu"],
            ]}
          />
          {kto === "firma" && (
            <select value={odliczenie} onChange={(e) => setOdliczenie(e.target.value as "50" | "100")} className={`${pole} mt-2`}>
              <option value="50">Odliczam 50% VAT (auto używane też prywatnie)</option>
              <option value="100">Odliczam 100% VAT (auto wyłącznie do firmy, VAT-26 i ewidencja przebiegu)</option>
            </select>
          )}
        </fieldset>

        <fieldset>
          <legend className={etykieta}>Prowizja organizatora — sprawdź w regulaminie albo na stronie aukcji</legend>
          <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
            <input
              inputMode="decimal"
              placeholder={prowizjaTyp === "proc" ? "np. 3" : "np. 1 500"}
              value={prowizjaTxt}
              onChange={(e) => setProwizja(e.target.value)}
              className={pole}
              aria-label="Prowizja"
            />
            <select value={prowizjaTyp} onChange={(e) => setProwizjaTyp(e.target.value as "proc" | "zl")} className={pole} aria-label="Rodzaj prowizji">
              <option value="proc">% od ceny netto</option>
              <option value="zl">zł (kwota)</option>
            </select>
          </div>
          <label className="mt-2 flex items-start gap-2 text-sm text-neutral-300">
            <input type="checkbox" checked={prowizjaVat} onChange={(e) => setProwizjaVat(e.target.checked)} className="mt-1" />
            <span>
              Do prowizji doliczany jest VAT 23% <span className="text-neutral-500">— jeśli regulamin podaje ją netto</span>
            </span>
          </label>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className={etykieta}>Transport / laweta (zł)</span>
            <input inputMode="decimal" placeholder="np. 1 200" value={transportTxt} onChange={(e) => setTransport(e.target.value)} className={pole} />
          </label>
          <label>
            <span className={etykieta}>Przegląd i serwis po zakupie (zł)</span>
            <input inputMode="decimal" placeholder="np. 1 500" value={serwisTxt} onChange={(e) => setSerwis(e.target.value)} className={pole} />
          </label>
        </div>

        <fieldset>
          <legend className={etykieta}>Rejestracja</legend>
          <select value={tablice} onChange={(e) => setTablice(e.target.value as Tablice)} className={pole}>
            <option value="zachowuje">Zostawiam dotychczasowe tablice</option>
            <option value="nowe">Nowe tablice</option>
            <option value="indywidualne">Tablice indywidualne</option>
          </select>
          <label className="mt-2 flex items-start gap-2 text-sm text-neutral-300">
            <input type="checkbox" checked={pozwolenie} onChange={(e) => setPozwolenie(e.target.checked)} className="mt-1" />
            <span>
              Pozwolenie czasowe <span className="text-neutral-500">— urząd zwykle je wydaje, zanim dowód będzie gotowy</span>
            </span>
          </label>
        </fieldset>

        <label>
          <span className={etykieta}>Opcjonalnie: cena podobnego auta u dealera (zł brutto)</span>
          <input inputMode="decimal" placeholder="np. 68 900" value={dealerTxt} onChange={(e) => setDealer(e.target.value)} className={pole} />
        </label>
      </form>

      <aside className="flex flex-col gap-3 lg:sticky lg:top-4 lg:self-start" aria-live="polite">
        <div className="rounded-xl border border-accent/40 bg-accent/5 p-4">
          <p className="text-[13px] text-neutral-400">Razem do zapłaty</p>
          <p className="text-2xl font-bold text-neutral-100">{zl.format(w.razem)}</p>
          {kto === "firma" && w.vatDoOdliczenia > 0 && (
            <p className="mt-1 text-[13px] text-neutral-300">
              Koszt po odliczeniu VAT: <strong className="text-neutral-100">{zl.format(w.kosztFirmy)}</strong>
              <span className="block text-[12px] text-neutral-500">
                VAT do odliczenia: {zl.format(w.vatDoOdliczenia)} ({odliczenie}%)
              </span>
            </p>
          )}
          <ul className="mt-3 flex flex-col gap-0.5 border-t border-[var(--color-line)] pt-3 text-[13px]">
            <li className="flex justify-between text-neutral-300">
              <span>Auto netto</span>
              <span>{zl.format(w.netto)}</span>
            </li>
            {w.vatAuta > 0 && (
              <li className="flex justify-between text-neutral-300">
                <span>VAT 23% od auta</span>
                <span>{zl.format(w.vatAuta)}</span>
              </li>
            )}
            <li className="flex justify-between text-neutral-300">
              <span>Prowizja organizatora</span>
              <span>{zl.format(w.prowizja)}</span>
            </li>
            <li className="flex justify-between font-medium text-neutral-200">
              <span>Do zapłaty organizatorowi</span>
              <span>{zl.format(w.doOrganizatora)}</span>
            </li>
            {w.transport > 0 && (
              <li className="flex justify-between text-neutral-300">
                <span>Transport</span>
                <span>{zl.format(w.transport)}</span>
              </li>
            )}
            {w.rejestracja.map(([n, v]) => (
              <li key={n} className="flex justify-between text-neutral-300">
                <span>{n}</span>
                <span>{zl2.format(v)}</span>
              </li>
            ))}
            {w.serwis > 0 && (
              <li className="flex justify-between text-neutral-300">
                <span>Przegląd i serwis</span>
                <span>{zl.format(w.serwis)}</span>
              </li>
            )}
          </ul>
        </div>

        {roznica != null && (
          <div
            className={`rounded-xl border p-4 text-[13px] leading-relaxed ${
              roznica > 0 ? "border-emerald-500/30 bg-emerald-500/5" : "border-amber-500/40 bg-amber-500/5"
            }`}
          >
            <p className="font-medium text-neutral-100">
              {roznica > 0
                ? `Taniej niż u dealera o ${zl.format(roznica)}`
                : `Drożej niż u dealera o ${zl.format(-roznica)}`}
            </p>
            <p className="mt-1 text-neutral-400">
              {kto === "firma" ? "Porównujemy koszt po odliczeniu VAT z ceną dealera brutto. " : ""}
              Dealer zwykle dolicza przygotowanie auta i gwarancję, a na aukcji kupujesz w stanie, w jakim
              auto jest, z krótkim terminem zapłaty i odbioru.
            </p>
          </div>
        )}

        <p className="rounded-xl border border-[var(--color-line)] bg-[var(--color-panel)] p-3 text-[12px] leading-relaxed text-neutral-500">
          Wynik orientacyjny. Wiążące kwoty — cena, VAT, prowizja i terminy — podaje organizator aukcji
          po wygranej. Kalkulator nie jest poradą podatkową.
        </p>
      </aside>
    </div>
  );
}
