import type { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT } from "../../brand/fonts";
import { Logo } from "../../brand/Logo";
import {
  DEAL,
  DEAL_INK,
  INK,
  LINE,
  PANEL,
  TEXT,
  TEXT_MUTED,
  TEXT_SOFT,
} from "../../brand/palette";
import type { DealProps } from "../../data/deal";
import {
  cleanTrim,
  formatKm,
  formatPln,
  fuelLabel,
  gearboxLabel,
  shortSource,
} from "../../data/format";

/*
 * "Okazja dnia" — rolka 1080x1920 na Reels / TikTok / Shorts.
 *
 * STREFY BEZPIECZNE. Aplikacje przykrywaja gore (~170 px: nazwa konta,
 * przyciski) i dol (~380 px: opis, dzwiek, przyciski akcji po prawej).
 * Wszystko, co trzeba przeczytac, siedzi miedzy nimi. Pod spodem jest tylko tlo.
 *
 * KOLEJNOSC: najpierw CO (marka, model), potem ILE (cena spada od mediany
 * rynku do ceny oferty), potem DLACZEGO TO OKAZJA (procent i na ilu autach
 * stoi wycena), na koncu GDZIE (adres oferty). Procent bez "od czego" jest
 * nieweryfikowalny — ta sama zasada co w OfferCard na stronie.
 */

export const DEAL_FPS = 30;
export const DEAL_DURATION = 9 * DEAL_FPS;

const SAFE_TOP = 170;
const SAFE_BOTTOM = 380;
const SIDE = 72;

const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** Wejscie od dolu z wygaszeniem — wspolne dla wszystkich blokow. */
function useEnter(start: number, distance = 40): CSSProperties {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  return { opacity: p, transform: `translateY(${(1 - p) * distance}px)` };
}

function Enter({ at, children, style }: { at: number; children: ReactNode; style?: CSSProperties }) {
  const anim = useEnter(at);
  return <div style={{ display: "flex", ...style, ...anim }}>{children}</div>;
}

/* Rozklad czasu w klatkach (30 fps). */
const T = {
  logo: 0,
  eyebrow: 6,
  photo: 12,
  title: 24,
  meta: 34,
  price: 50,
  countFrom: 56,
  countTo: 104,
  strike: 100,
  badge: 108,
  basis: 132,
  cta: 150,
};

export function DealOfTheDay(props: DealProps) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const hasPhoto = Boolean(props.photo);

  const trim = cleanTrim(props.model, props.trim);
  const meta = [
    props.year ? String(props.year) : null,
    props.mileageKm != null ? formatKm(props.mileageKm) : null,
    fuelLabel(props.fuel),
    gearboxLabel(props.gearbox),
    props.powerHp ? `${props.powerHp} KM` : null,
  ].filter(Boolean) as string[];

  // Model jest najwiekszym napisem. Dlugie nazwy ("Grand California") zmniejszamy.
  const modelLen = props.model.length;
  const modelSize = (hasPhoto ? 96 : 150) * (modelLen > 14 ? 0.7 : modelLen > 9 ? 0.85 : 1);

  /*
   * Cena "spada" od mediany rynku do ceny oferty. To jest cala tresc rolki
   * w jednym ruchu, wiec dostaje najwiecej czasu. Liczby zaokraglane do stu
   * w trakcie, zeby nie migaly jednosci; ostatnia klatka to cena dokladna.
   */
  const countP = interpolate(frame, [T.countFrom, T.countTo], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const shownPrice =
    countP >= 1
      ? props.priceGross
      : Math.round((props.marketPrice + (props.priceGross - props.marketPrice) * countP) / 100) * 100;

  const strikeP = interpolate(frame, [T.strike, T.strike + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

  const badgeSpring = spring({ frame: frame - T.badge, fps, config: { damping: 12, stiffness: 160 } });
  const pct = Math.round(props.dealScore * 100);

  // Powolne przyblizenie zdjecia przez caly film.
  const kenBurns = interpolate(frame, [0, durationInFrames], [1.04, 1.14]);
  const photoIn = interpolate(frame, [T.photo, T.photo + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

  const priceSize = hasPhoto ? 120 : 168;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: INK,
        fontFamily: `${FONT}, sans-serif`,
        color: TEXT,
        fontFeatureSettings: '"tnum" 1',
      }}
    >
      {/* Tlo: jedna miekka poswiata zieleni za cena. Kolor = informacja "okazja", nic wiecej. */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 700px at 50% ${hasPhoto ? 66 : 58}%, ${DEAL}14, transparent 70%)`,
          opacity: interpolate(frame, [T.badge, T.badge + 30], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />

      <AbsoluteFill
        style={{
          padding: `${SAFE_TOP}px ${SIDE}px ${SAFE_BOTTOM}px`,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Naglowek */}
        <Enter at={T.logo} style={{ justifyContent: "space-between", alignItems: "center" }}>
          <Logo size={40} />
        </Enter>
        <Enter at={T.eyebrow} style={{ alignItems: "center", gap: 18, marginTop: 28 }}>
          <div
            style={{
              display: "flex",
              border: `2px solid ${LINE}`,
              backgroundColor: PANEL,
              borderRadius: 999,
              padding: "10px 24px",
              fontSize: 30,
              fontWeight: 600,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            Okazja dnia
          </div>
          <div style={{ display: "flex", fontSize: 32, color: TEXT_SOFT }}>{props.dateLabel}</div>
        </Enter>

        {/* Srodek */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            justifyContent: hasPhoto ? "flex-start" : "center",
            marginTop: hasPhoto ? 36 : 0,
          }}
        >
          {hasPhoto && (
            <div
              style={{
                display: "flex",
                height: 300,
                borderRadius: 32,
                overflow: "hidden",
                border: `2px solid ${LINE}`,
                backgroundColor: PANEL,
                opacity: photoIn,
                transform: `scale(${0.96 + photoIn * 0.04})`,
                marginBottom: 36,
              }}
            >
              <Img
                src={props.photo!}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${kenBurns})`,
                }}
              />
            </div>
          )}

          <Enter at={T.title} style={{ flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 46, fontWeight: 600, color: TEXT_SOFT }}>
              {props.make}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: modelSize,
                fontWeight: 800,
                lineHeight: 1,
                letterSpacing: -modelSize * 0.03,
                marginTop: 6,
              }}
            >
              {props.model}
            </div>
            {trim && (
              <div
                style={{
                  display: "flex",
                  fontSize: 40,
                  color: TEXT_SOFT,
                  marginTop: 14,
                  lineHeight: 1.25,
                }}
              >
                {trim}
              </div>
            )}
          </Enter>

          {meta.length > 0 && (
            <Enter at={T.meta} style={{ flexWrap: "wrap", gap: 12, marginTop: 28 }}>
              {meta.map((m) => (
                <div
                  key={m}
                  style={{
                    display: "flex",
                    fontSize: 30,
                    color: TEXT,
                    backgroundColor: PANEL,
                    border: `2px solid ${LINE}`,
                    borderRadius: 14,
                    padding: "10px 20px",
                  }}
                >
                  {m}
                </div>
              ))}
            </Enter>
          )}

          {/* Cena */}
          <Enter at={T.price} style={{ flexDirection: "column", marginTop: hasPhoto ? 36 : 72 }}>
            <div style={{ display: "flex", fontSize: 30, color: TEXT_MUTED, letterSpacing: 1 }}>
              Cena brutto
            </div>
            <div
              style={{
                display: "flex",
                fontSize: priceSize,
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: -priceSize * 0.03,
                color: countP >= 1 ? DEAL : TEXT,
              }}
            >
              {formatPln(shownPrice)}
            </div>
          </Enter>

          <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 20 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                backgroundColor: DEAL,
                color: DEAL_INK,
                borderRadius: 18,
                padding: "12px 24px",
                fontSize: 44,
                fontWeight: 800,
                opacity: Math.min(1, badgeSpring * 1.5),
                transform: `scale(${0.6 + badgeSpring * 0.4})`,
                transformOrigin: "left center",
              }}
            >
              <ArrowDown />
              {pct}% pod rynkiem
            </div>
            <div
              style={{
                display: "flex",
                position: "relative",
                fontSize: 36,
                color: TEXT_SOFT,
                opacity: interpolate(frame, [T.price, T.price + 12], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              rynek {formatPln(props.marketPrice)}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: "52%",
                  height: 3,
                  width: `${strikeP * 100}%`,
                  backgroundColor: TEXT_SOFT,
                }}
              />
            </div>
          </div>

          {/*
            Na ilu autach stoi wycena. Bez tego procent jest gola liczba,
            a widz nie ma jak ocenic, czy jej wierzyc.
          */}
          <Enter at={T.basis} style={{ marginTop: 28 }}>
            <div style={{ display: "flex", fontSize: 28, color: TEXT_MUTED, lineHeight: 1.4 }}>
              Mediana {props.dealSamples} porównywalnych{" "}
              {props.dealFromSold ? "aut sprzedanych" : "ofert"}: ten sam model, rocznik, przebieg,
              paliwo i skrzynia.
            </div>
          </Enter>
        </div>

        {/* Stopka: gdzie to jest */}
        <Enter
          at={T.cta}
          style={{
            flexDirection: "column",
            gap: 14,
            borderTop: `2px solid ${LINE}`,
            paddingTop: 30,
            marginTop: 24,
          }}
        >
          <div style={{ display: "flex", fontSize: 38, fontWeight: 600 }}>
            autopoleasingu.pl/oferta/{props.id}
          </div>
          <div style={{ display: "flex", fontSize: 28, color: TEXT_MUTED }}>
            {[shortSource(props.sourceName), props.city].filter(Boolean).join(" · ")}
          </div>
        </Enter>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

function ArrowDown() {
  return (
    <svg width={40} height={40} viewBox="0 0 24 24" fill="none">
      <path
        d="M22 17l-8.5-8.5-5 5L2 7"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 17h6v-6"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
