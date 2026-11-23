import Link from "@/components/Link";
import { shortSource } from "@/lib/format";
import type { getAukcjeZakonczone } from "@/lib/queries";
import { markaOk, modelOk } from "@/lib/smiec";

/**
 * Ostatnio zakonczone licytacje z ostatnia widoczna oferta. Zmienia sie
 * codziennie i odpowiada na pytanie, ktore zadaje kazdy przed licytacja:
 * "za ile takie auta realnie schodza?". Cena to OSTATNIA kwota, jaka
 * widzielismy — koncowa mogla byc nieco wyzsza, co tabela mowi wprost.
 */
type Wiersz = Awaited<ReturnType<typeof getAukcjeZakonczone>>[number];

const pln = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("pl-PL");
const dzien = new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", day: "numeric", month: "numeric" });

export function AukcjeZakonczone({
  wiersze,
  limit = 12,
  pokazPlatforme = true,
}: {
  wiersze: Wiersz[];
  limit?: number;
  pokazPlatforme?: boolean;
}) {
  const lista = wiersze.filter((w) => markaOk(w.make) && modelOk(w.model)).slice(0, limit);
  if (lista.length === 0) return null;
  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--color-line)]">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-[var(--color-line)] text-left text-[11px] uppercase tracking-wide text-neutral-600">
            <th className="px-4 py-2.5 font-medium">Auto</th>
            <th className="px-4 py-2.5 text-right font-medium">Przebieg</th>
            {pokazPlatforme && <th className="px-4 py-2.5 font-medium">Platforma</th>}
            <th className="px-4 py-2.5 text-right font-medium">Ostatnia oferta</th>
            <th className="px-4 py-2.5 text-right font-medium">Koniec</th>
          </tr>
        </thead>
        <tbody>
          {lista.map((w) => (
            <tr key={w.id} className="border-b border-[var(--color-line)] last:border-0">
              <td className="px-4 py-2 font-medium text-neutral-200">
                <Link href={`/oferta/${w.id}`} className="hover:text-accent">
                  {w.make} {w.model}
                  {w.year ? ` ${w.year}` : ""}
                </Link>
              </td>
              <td className="px-4 py-2 text-right tabular-nums text-neutral-500">
                {w.mileageKm != null ? `${num.format(w.mileageKm)} km` : "—"}
              </td>
              {pokazPlatforme && <td className="px-4 py-2 text-neutral-500">{shortSource(w.sourceName)}</td>}
              <td className="px-4 py-2 text-right font-semibold tabular-nums text-neutral-100">
                {w.priceGross != null ? pln.format(w.priceGross) : "—"}
              </td>
              <td className="px-4 py-2 text-right tabular-nums text-neutral-500">
                {w.goneAt ? dzien.format(w.goneAt) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
