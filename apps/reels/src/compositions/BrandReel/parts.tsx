import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { GEIST } from "../../brand/fonts";
import { DEAL, INK, TEXT } from "../../brand/palette";

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Tekst z gradientem zamiast koloru. */
export const GRAD_TEXT = `linear-gradient(180deg, #ffffff 0%, #c9d4df 45%, ${DEAL} 130%)`;
export const GRAD_DEAL = `linear-gradient(120deg, #eafff5 0%, ${DEAL} 45%, #0f9d78 100%)`;

/**
 * Tlo "siatka gradientowa" + miekkie obiekty 3D (szklane kule ze swiatlem
 * z lewej gory). Sam CSS — bez WebGL, wiec renderuje sie wszedzie tak samo.
 * `drift` przesuwa kompozycje, zeby kazda scena miala inny kadr.
 */
export function Backdrop({ drift = 0, hue = 0 }: { drift?: number; hue?: number }) {
  const f = useCurrentFrame();
  const t = (f + drift * 97) / 30;
  const blob = (x: number, y: number, r: number, c: string, ph: number): CSSProperties => ({
    position: "absolute",
    left: `${x + Math.sin(t * 0.6 + ph) * 8}%`,
    top: `${y + Math.cos(t * 0.5 + ph * 1.3) * 6}%`,
    width: r,
    height: r,
    marginLeft: -r / 2,
    marginTop: -r / 2,
    borderRadius: "50%",
    background: c,
    filter: "blur(90px)",
  });
  return (
    <AbsoluteFill style={{ background: INK, filter: `hue-rotate(${hue}deg)` }}>
      <div style={blob(20, 18, 900, "rgba(52,211,153,0.34)", 0)} />
      <div style={blob(86, 46, 820, "rgba(20,120,110,0.40)", 2)} />
      <div style={blob(30, 86, 960, "rgba(70,110,170,0.26)", 4)} />
      <div style={blob(70, 8, 520, "rgba(190,255,230,0.14)", 1)} />
      {/* ziarno + winieta */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(120% 90% at 50% 40%, transparent 40%, rgba(5,7,9,0.85) 100%)",
        }}
      />
    </AbsoluteFill>
  );
}

/** Szklana kula: odbicie, rim light, cien. */
export function Orb({
  size,
  x,
  y,
  phase = 0,
  tint = DEAL,
  speed = 1,
}: {
  size: number;
  x: number;
  y: number;
  phase?: number;
  tint?: string;
  speed?: number;
}) {
  const f = useCurrentFrame();
  const t = (f / 30) * speed;
  const dx = Math.sin(t * 0.9 + phase) * 28;
  const dy = Math.cos(t * 0.7 + phase) * 36;
  return (
    <div
      style={{
        position: "absolute",
        left: x + dx,
        top: y + dy,
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle at 30% 26%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.0) 14%), radial-gradient(circle at 34% 30%, ${tint} 0%, rgba(8,40,32,0.95) 62%, #03090a 100%)`,
        boxShadow: `inset -${size * 0.08}px -${size * 0.1}px ${size * 0.2}px rgba(0,0,0,0.55), inset ${size * 0.04}px ${size * 0.05}px ${size * 0.1}px rgba(255,255,255,0.35), 0 ${size * 0.25}px ${size * 0.4}px rgba(0,0,0,0.55), 0 0 ${size * 0.5}px rgba(52,211,153,0.18)`,
      }}
    />
  );
}

/**
 * Litery jako elementy sceny. W `exit` ucieka: kazda litera leci radialnie
 * od srodka z rozmyciem i skala — to jest "tekst ucieka w scenie".
 */
export function Kinetic({
  text,
  size,
  inAt = 0,
  outAt = 9999,
  gradient = GRAD_TEXT,
  weight = 800,
  style,
  stagger = 2,
}: {
  text: string;
  size: number;
  inAt?: number;
  outAt?: number;
  gradient?: string;
  weight?: number;
  style?: CSSProperties;
  stagger?: number;
}) {
  const f = useCurrentFrame();
  const chars = [...text];
  const mid = (chars.length - 1) / 2;
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        fontFamily: GEIST,
        fontSize: size,
        fontWeight: weight,
        letterSpacing: -size * 0.04,
        lineHeight: 1,
        ...style,
      }}
    >
      {chars.map((c, i) => {
        const pin = interpolate(f, [inAt + i * stagger, inAt + i * stagger + 22], [0, 1], {
          ...clamp,
          easing: easeOut,
        });
        const pout = interpolate(f, [outAt + i * 0.7, outAt + 18 + i * 0.7], [0, 1], {
          ...clamp,
          easing: Easing.in(Easing.cubic),
        });
        const dir = (i - mid) / (mid || 1);
        const blur = (1 - pin) * 14 + pout * 18;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              opacity: pin * (1 - pout),
              transform: `translate3d(${dir * pout * 520}px, ${(1 - pin) * 70 - pout * 160}px, ${pout * 400}px) scale(${0.85 + pin * 0.15 + pout * 1.6}) rotate(${dir * pout * 24}deg)`,
              filter: `blur(${blur}px)`,
              backgroundImage: gradient,
              backgroundSize: `100% ${size * 1.1}px`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              WebkitTextFillColor: "transparent",
              paddingBottom: size * 0.08,
            }}
          >
            {c}
          </span>
        );
      })}
    </div>
  );
}

/** Mala etykieta nad naglowkiem. */
export function Eyebrow({ children, at = 0 }: { children: ReactNode; at?: number }) {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 20], [0, 1], { ...clamp, easing: easeOut });
  return (
    <div
      style={{
        fontFamily: GEIST,
        fontWeight: 600,
        fontSize: 34,
        letterSpacing: 8,
        textTransform: "uppercase",
        color: DEAL,
        opacity: p,
        transform: `translateY(${(1 - p) * 20}px)`,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Obudowa sceny: kamera (zoom/obrot), wejscie przez kolo (przejscie
 * dopasowane ksztaltem — kolo rosnace z punktu, w ktory wjezdzala poprzednia
 * scena) i wyjscie z nawet-rozmyciem.
 */
export function Scene({
  frames,
  overlap,
  first,
  last,
  portal = { x: 540, y: 960 },
  children,
}: {
  frames: number;
  overlap: number;
  first?: boolean;
  last?: boolean;
  portal?: { x: number; y: number };
  children: ReactNode;
}) {
  const f = useCurrentFrame();
  const pin = first
    ? 1
    : interpolate(f, [0, overlap], [0, 1], { ...clamp, easing: easeInOut });
  const pout = last
    ? 0
    : interpolate(f, [frames - overlap, frames], [0, 1], {
        ...clamp,
        easing: Easing.in(Easing.cubic),
      });
  const r = pin * 2400;
  return (
    <AbsoluteFill
      style={{
        clipPath: first ? undefined : `circle(${r}px at ${portal.x}px ${portal.y}px)`,
        transform: `scale(${1 + pout * 3.2})`,
        transformOrigin: `${portal.x}px ${portal.y}px`,
        filter: `blur(${pout * 22}px)`,
        opacity: 1 - pout * 0.9,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

export { TEXT };
