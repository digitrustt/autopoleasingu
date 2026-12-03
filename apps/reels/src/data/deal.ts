/**
 * Dane jednej rolki "Okazja dnia".
 *
 * Ten plik trafia do bundla przegladarki, wiec NIE moze importowac @auta/db.
 * Zapytanie do bazy jest w top-deal.ts i chodzi tylko w Node.
 */
export interface DealProps {
  [key: string]: unknown;
  id: number;
  make: string;
  model: string;
  trim: string | null;
  year: number | null;
  mileageKm: number | null;
  fuel: string | null;
  gearbox: string | null;
  powerHp: number | null;
  city: string | null;
  priceGross: number;
  marketPrice: number;
  /** (rynek - cena) / rynek, np. 0.23 = 23% taniej. */
  dealScore: number;
  dealSamples: number;
  /** Czy mediana pochodzi z aut sprzedanych (dokladniejsza). */
  dealFromSold: boolean;
  sourceName: string;
  /**
   * Zdjecie jako data URL albo null (rolka czysto typograficzna — domyslnie).
   *
   * DOMYSLNIE BEZ ZDJECIA. Strona i maile hot-linkuja zdjecia ze zrodel
   * i celowo ich nie kopiuja (patrz packages/core/src/mail.ts): to cudze
   * zdjecia cudzych aut. Rolka wrzucona na Instagram czy TikToka to juz
   * rozpowszechnianie kopii, wiec zdjecie wchodzi tylko na wyrazne
   * `--with-photo`, gdy wiadomo, ze wolno.
   *
   * Data URL, a nie adres: zrodla potrafia blokowac hotlinki albo odpowiadac
   * po kilku sekundach, a Remotion pobiera obrazek w kazdej karcie osobno.
   */
  photo: string | null;
  /** "3 grudnia" — liczone w skrypcie, zeby render nie zalezal od strefy czasowej maszyny. */
  dateLabel: string;
}

/** Przyklad do Studio i do podgladu bez bazy. Liczby wymyslone. */
export const SAMPLE_DEAL: DealProps = {
  id: 123456,
  make: "Skoda",
  model: "Octavia",
  trim: "2.0 TDI Style DSG",
  year: 2022,
  mileageKm: 84_300,
  fuel: "diesel",
  gearbox: "automatic",
  powerHp: 150,
  city: "Warszawa",
  priceGross: 76_900,
  marketPrice: 99_500,
  dealScore: 0.227,
  dealSamples: 41,
  dealFromSold: true,
  sourceName: "Przykładowy leasingodawca",
  photo: null,
  dateLabel: "3 grudnia",
};
