"use client";

import { ZapisForm } from "@/components/ZapisForm";
import { BellRing } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * "Przypomnij mi przed koncem licytacji" na stronie aukcji (20.11.2026).
 *
 * Strona oferty siedzi w cache dobe, wiec o tym, czy licytacja jeszcze trwa,
 * decyduje przegladarka: na godzine przed terminem formularz sie chowa (serwer
 * i tak odrzuca zapis, ktory nie zdazy). Wysylka — apps/worker/src/przypomnienia.ts.
 */
export function PrzypomnienieAukcji({ id, koniecIso }: { id: number; koniecIso: string }) {
  const [widoczny, setWidoczny] = useState(true);
  useEffect(() => {
    if (new Date(koniecIso).getTime() - Date.now() < 3600_000) setWidoczny(false);
  }, [koniecIso]);
  if (!widoczny) return null;

  return (
    <div className="mt-3 border-t border-[var(--color-line)] pt-3">
      <p className="mb-2 flex items-center gap-1.5 text-[13px] font-medium text-neutral-200">
        <BellRing size={14} className="text-amber-300" />
        Przypomnij mi mailem przed końcem licytacji
      </p>
      <ZapisForm
        typ="przypomnienie"
        filters={{ przypomnienie: String(id) }}
        przycisk="Przypomnij"
        gotowe="Gotowe. Przypomnimy w ostatniej dobie przed końcem licytacji — jeden mail."
        dopisek="Jeden mail w ostatniej dobie przed końcem, z aktualną kwotą. Anulujesz jednym kliknięciem."
      />
    </div>
  );
}
