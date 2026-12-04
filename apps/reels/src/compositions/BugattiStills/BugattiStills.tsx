import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { GEIST } from "../../brand/fonts";

/*
 * STATYCZNE PODGLADY rolki C "bugatti chiron: 9 minut do pustego baku".
 * Jedna klatka = (scena, klatka kluczowa k=1..3), albo przejscie "T12" itd. w polowie.
 * Bez animacji. Jedno, stale tlo (kolor strony). Maly tekst w rogach to adnotacja
 * podgladu (nr klatki, zrodlo) i nie wejdzie do finalu.
 */

export const INK = "#0b0d10";
export const SHINE = "linear-gradient(180deg, #ffffff 0%, #dfe6ee 45%, #8e99a8 100%)";
export const WHITE = "#f2f5f9";
export const SOFT = "#8b95a1";
/* jedyny kolor poza szarosciami niesie informacje: pusty bak */
export const WARN = "#ff6a57";

export const base = (size: number, weight: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: GEIST,
  fontSize: size,
  fontWeight: weight,
  letterSpacing: -size * 0.03,
  lineHeight: 1.05,
  fontFeatureSettings: '"tnum" 1, "ss01" 1',
  whiteSpace: "nowrap",
  ...extra,
});
export const shine = (size: number, weight = 700, extra: CSSProperties = {}): CSSProperties =>
  base(size, weight, { backgroundImage: SHINE, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", ...extra });
export const white = (size: number, weight = 600, extra: CSSProperties = {}): CSSProperties => base(size, weight, { color: WHITE, ...extra });
export const soft = (size: number, extra: CSSProperties = {}): CSSProperties => base(size, 400, { color: SOFT, letterSpacing: -0.4, ...extra });

/** Faza wejscia 0..1 -> styl "przechwycony w locie" (sprezyste wejscie: przesuniecie, skala, rozmycie). */
const ent = (o: number, dy = 48): CSSProperties => ({
  opacity: o,
  transform: `translateY(${(1 - o) * dy}px) scale(${0.94 + 0.06 * o})`,
  filter: o < 1 ? `blur(${(1 - o) * 16}px)` : undefined,
});

/* ---------- komponenty "jak z apple" ---------- */

/** Szklany panel: delikatny gradient swiatla od gory, 1 px krawedz, wewnetrzny blik. */
export function Glass({ w, h, r = 56, style, children }: { w: number; h: number; r?: number; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        borderRadius: r,
        background: "linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.035) 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 0 0 1px rgba(255,255,255,0.08), 0 40px 80px rgba(0,0,0,0.55)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
};
function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
}

/** Pierscien paliwa (styl Activity Rings): tor, gruby zaokraglony luk z gradientem, szklana tarcza w srodku. */
export function FuelRing({ size = 800, p, warn = false, children }: { size?: number; p: number; warn?: boolean; children?: ReactNode }) {
  const stroke = 62;
  const r = (size - stroke) / 2 - 8;
  const c = 2 * Math.PI * r;
  const id = warn ? "fw" : "fn";
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="fn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#8e99a8" />
          </linearGradient>
          <linearGradient id="fw" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffb0a4" />
            <stop offset="1" stopColor={WARN} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r - 62} fill="rgba(255,255,255,0.035)" stroke="rgba(255,255,255,0.07)" strokeWidth={1.5} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${Math.max(0.001, c * p)} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ filter: warn ? `drop-shadow(0 0 28px ${WARN}88)` : "drop-shadow(0 0 26px rgba(190,210,240,0.28))" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
}

export function PumpGlyph({ s = 64, color = SOFT }: { s?: number; color?: string }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
      <path d="M3 21h14" />
      <path d="M7 8h6" />
      <path d="M15 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V9l-3-3" />
    </svg>
  );
}

export function ClockChip({ time, warn = false }: { time: string; warn?: boolean }) {
  const col = warn ? WARN : WHITE;
  return (
    <Glass w={470} h={150} r={75} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
      <svg width={72} height={72} viewBox="0 0 24 24" fill="none" stroke={col} strokeWidth={1.6} strokeLinecap="round">
        <circle cx={12} cy={12} r={9} />
        <path d="M12 7v5l3 2" />
      </svg>
      <div style={white(92, 600, { color: col, letterSpacing: -2 })}>{time}</div>
    </Glass>
  );
}

/** Zegar - predkosciomierz 240 stopni, 0-450 km/h, kreski co 10/50, cienka wskazowka. */
const V_MAX = 450;
const A0 = 150;
const SWEEP = 240;
export function Speedo({ size = 880, v, warm = false }: { size?: number; v: number; warm?: boolean }) {
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 - 60;
  const ang = A0 + (SWEEP * v) / V_MAX;
  const ticks = [];
  for (let t = 0; t <= V_MAX; t += 10) {
    const major = t % 50 === 0;
    const a = A0 + (SWEEP * t) / V_MAX;
    const [x0, y0] = polar(cx, cy, R - 20, a);
    const [x1, y1] = polar(cx, cy, R - (major ? 62 : 40), a);
    ticks.push(<line key={t} x1={x0} y1={y0} x2={x1} y2={y1} stroke={t <= v ? "#e8edf3" : "rgba(255,255,255,0.22)"} strokeWidth={major ? 4 : 2} strokeLinecap="round" />);
    if (major && t % 100 === 0) {
      const [lx, ly] = polar(cx, cy, R - 112, a);
      ticks.push(
        <text key={`l${t}`} x={lx} y={ly + 13} textAnchor="middle" fill={SOFT} style={{ fontFamily: GEIST, fontSize: 36, fontWeight: 500 }}>
          {t}
        </text>,
      );
    }
  }
  const [nx, ny] = polar(cx, cy, R - 70, ang);
  const [tx, ty] = polar(cx, cy, -34, ang);
  return (
    <svg width={size} height={size} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="sp" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8e99a8" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      <circle cx={cx} cy={cy} r={R + 30} fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.07)" strokeWidth={1.5} />
      <path d={arcPath(cx, cy, R, A0, A0 + SWEEP)} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={26} strokeLinecap="round" />
      <path
        d={arcPath(cx, cy, R, A0, Math.max(A0 + 0.5, ang))}
        fill="none"
        stroke="url(#sp)"
        strokeWidth={26}
        strokeLinecap="round"
        style={{ filter: warm ? "drop-shadow(0 0 30px rgba(200,220,255,0.45))" : "drop-shadow(0 0 20px rgba(190,210,240,0.25))" }}
      />
      {ticks}
      <line x1={tx} y1={ty} x2={nx} y2={ny} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 10px rgba(255,255,255,0.5))" }} />
      <circle cx={cx} cy={cy} r={26} fill="#0b0d10" stroke="#ffffff" strokeWidth={5} />
    </svg>
  );
}

export function TyreIcon({ s = 190, o = 1 }: { s?: number; o?: number }) {
  const lugs = Array.from({ length: 36 });
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ opacity: o }}>
      <circle cx={50} cy={50} r={46} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.35)" strokeWidth={1.2} />
      {lugs.map((_, i) => {
        const a = (i / lugs.length) * 360;
        const [x0, y0] = polar(50, 50, 40, a);
        const [x1, y1] = polar(50, 50, 46, a);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="rgba(255,255,255,0.55)" strokeWidth={1.6} strokeLinecap="round" />;
      })}
      <circle cx={50} cy={50} r={30} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={1} />
      <circle cx={50} cy={50} r={20} fill="rgba(11,13,16,0.9)" stroke="rgba(255,255,255,0.5)" strokeWidth={1.4} />
      {Array.from({ length: 10 }).map((_, i) => {
        const [x, y] = polar(50, 50, 20, (i / 10) * 360);
        return <line key={i} x1={50} y1={50} x2={x} y2={y} stroke="rgba(255,255,255,0.4)" strokeWidth={1.1} />;
      })}
      <circle cx={50} cy={50} r={4} fill="#fff" />
    </svg>
  );
}

/** Bugatti ze zdjecia uzytkownika: czarne auto na ciemnym tle - dostaje miekka poswiate i odbicie, zeby bylo czytelne. */
export function Car({ width = 900, glow = 1, reflect = true, style }: { width?: number; glow?: number; reflect?: boolean; style?: CSSProperties }) {
  const h = width;
  return (
    <div style={{ position: "relative", width, height: h * 0.62, ...style }}>
      <div
        style={{
          position: "absolute",
          left: "-10%",
          right: "-10%",
          top: "10%",
          bottom: "-8%",
          background: `radial-gradient(ellipse at 50% 55%, rgba(150,175,215,${0.3 * glow}) 0%, rgba(150,175,215,0) 62%)`,
        }}
      />
      <img
        src={staticFile("stills/bugatti.png")}
        style={{ position: "absolute", left: 0, top: -h * 0.18, width, height: h, filter: "drop-shadow(0 0 1px rgba(255,255,255,0.35)) drop-shadow(0 30px 40px rgba(0,0,0,0.7))" }}
      />
      {reflect && (
        <img
          src={staticFile("stills/bugatti.png")}
          style={{
            position: "absolute",
            left: 0,
            top: h * 0.43,
            width,
            height: h,
            transform: "scaleY(-1)",
            opacity: 0.16 * glow,
            WebkitMaskImage: "linear-gradient(0deg, rgba(0,0,0,0) 62%, #000 100%)",
            maskImage: "linear-gradient(0deg, rgba(0,0,0,0) 62%, #000 100%)",
          }}
        />
      )}
    </div>
  );
}

function Tag({ children, right = false }: { children: ReactNode; right?: boolean }) {
  return (
    <div data-tag="1" style={{ position: "absolute", bottom: 48, [right ? "right" : "left"]: 48, ...soft(24, { color: "#5b6572", border: "1px solid #2a323d", padding: "8px 16px", borderRadius: 999, whiteSpace: "normal", maxWidth: 700 }) }}>
      {children}
    </div>
  );
}
function FrameTag({ children }: { children: ReactNode }) {
  return <div data-tag="1" style={{ position: "absolute", top: 48, left: 48, ...soft(24, { color: "#5b6572", border: "1px solid #2a323d", padding: "8px 16px", borderRadius: 999 }) }}>{children}</div>;
}
const Abs = ({ top, children, gap = 0 }: { top: number; children: ReactNode; gap?: number }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap, textAlign: "center" }}>{children}</div>
);

/* ---------- sceny ----------
 * Uklad (bezpieczne pole TikToka: y 260-1560): zegar y=290, pierscien/predkosciomierz srodek ~y=860, naglowek y~1290.
 */

/** 1 (0-3 s): wskaznik paliwa 100 l, zegar 9:00, "100 l / 9 min" */
function S1({ k }: { k: number }) {
  const p = [0.34, 0.9, 1][k - 1];
  const n = [34, 90, 100][k - 1];
  return (
    <>
      <FrameTag>scena 1 · klatka {k}/3 · {["0,3 s", "1,2 s", "2,8 s"][k - 1]}</FrameTag>
      <Abs top={290}>
        <div style={ent(k === 1 ? 0.25 : 1, 60)}>
          <ClockChip time="9:00" />
        </div>
      </Abs>
      <Abs top={480}>
        <FuelRing size={800} p={p}>
          <div style={ent(k === 1 ? 0.55 : 1, 30)}>
            <PumpGlyph s={76} />
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 6 }}>
            <div style={shine(250, 700, { letterSpacing: -10 })}>{n}</div>
            <div style={white(90, 500, { color: SOFT })}>l</div>
          </div>
        </FuelRing>
      </Abs>
      <Abs top={1370}>
        <div style={{ ...white(110, 600, { letterSpacing: -3 }), ...ent(k === 3 ? 1 : k === 2 ? 0.45 : 0, 50) }}>
          100 l / <span style={shine(110, 700)}>9 min</span>
        </div>
      </Abs>
      <Tag>wskaźnik rysuje się od zera do pełna razem z licznikiem</Tag>
    </>
  );
}

/** 2 (3-9 s): poziom spada w tempie odliczania, "pelny gaz = pusty bak" */
function S2({ k }: { k: number }) {
  const p = [1, 0.52, 0.04][k - 1];
  const n = [100, 52, 4][k - 1];
  const t = ["9:00", "4:41", "0:22"][k - 1];
  const warn = k === 3;
  return (
    <>
      <FrameTag>scena 2 · klatka {k}/3 · {["3,2 s", "6,0 s", "8,8 s"][k - 1]}</FrameTag>
      <Abs top={290}>
        <ClockChip time={t} warn={warn} />
      </Abs>
      <Abs top={480}>
        <FuelRing size={800} p={p} warn={warn}>
          <PumpGlyph s={76} color={warn ? WARN : SOFT} />
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 6 }}>
            <div style={warn ? white(250, 700, { color: WARN, letterSpacing: -10 }) : shine(250, 700, { letterSpacing: -10 })}>{n}</div>
            <div style={white(90, 500, { color: SOFT })}>l</div>
          </div>
        </FuelRing>
      </Abs>
      <Abs top={1370}>
        <div style={{ ...white(104, 600, { letterSpacing: -3 }), ...ent(k === 1 ? 0.4 : 1, 50) }}>
          pełny gaz = <span style={warn ? white(104, 700, { color: WARN, letterSpacing: -3 }) : shine(104, 700)}>pusty bak</span>
        </div>
      </Abs>
      <Tag>{k === 3 ? "kolor tylko tu: czerwony = pusty bak. paliwo ≈ 650 zł (opcjonalnie, notatka)" : "ten sam pierścień co w scenie 1, bez cięcia"}</Tag>
    </>
  );
}

/** 3 (9-14 s): predkosciomierz zatrzymuje sie na wyniku */
function S3({ k }: { k: number }) {
  const v = [160, 395, 413][k - 1];
  return (
    <>
      <FrameTag>scena 3 · klatka {k}/3 · {["9,4 s", "11,2 s", "13,4 s"][k - 1]}</FrameTag>
      {k === 2 &&
        [0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} style={{ position: "absolute", top: 330 + i * 190, left: i % 2 ? 40 : 130, width: 360 + (i % 3) * 120, height: 3, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.28))", borderRadius: 3 }} />
        ))}
      {k === 2 &&
        [0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div key={`r${i}`} style={{ position: "absolute", top: 400 + i * 190, right: i % 2 ? 40 : 130, width: 300 + (i % 3) * 100, height: 3, background: "linear-gradient(270deg, rgba(255,255,255,0), rgba(255,255,255,0.22))", borderRadius: 3 }} />
        ))}
      <Abs top={270}>
        <Speedo size={880} v={v} warm={k >= 2} />
      </Abs>
      <Abs top={1010}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
          <div style={shine(250, 700, { letterSpacing: -9 })}>{v === 395 ? 391 : v}</div>
          <div style={soft(54)}>km/h</div>
        </div>
      </Abs>
      <Abs top={1430}>
        <div style={{ ...white(98, 600, { letterSpacing: -3 }), ...ent(k === 3 ? 1 : 0, 50) }}>
          <span style={shine(98, 700)}>257 mph</span> ≈ 413 km/h
        </div>
      </Abs>
      <Tag>{k === 3 ? "wskazówka dobija do 413 i sprężynuje (overshoot, powrót)" : "liczba i wskazówka rosną razem, tło rozmyte w smugi"}</Tag>
    </>
  );
}

/** 4 (14-20 s): karta opon i ich cena */
function S4({ k }: { k: number }) {
  const price = ["ok. 3 400 £", "ok. 7 100 £", "ok. 9 000 £"][k - 1];
  const pos: [number, number][] = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const shown = [2, 4, 4][k - 1];
  return (
    <>
      <FrameTag>scena 4 · klatka {k}/3 · {["14,4 s", "16,5 s", "19,0 s"][k - 1]}</FrameTag>
      <Abs top={300}>
        <div style={white(120, 600, { letterSpacing: -4 })}>4 opony</div>
      </Abs>
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Glass w={860} h={840} r={72}>
          <div style={{ position: "absolute", left: 150, top: 70, display: "grid", gridTemplateColumns: "250px 250px", gap: 60 }}>
            {pos.map(([x, y], i) => (
              <div key={i} style={{ width: 250, height: 250, display: "flex", alignItems: "center", justifyContent: "center", transform: i < shown ? "none" : "scale(0.8)" }}>
                <TyreIcon s={240} o={i < shown ? (i === shown - 1 && k === 1 ? 0.55 : 1) : 0.1} />
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 650, textAlign: "center" }}>
            <div style={shine(110, 700, { letterSpacing: -4 })}>{price}</div>
          </div>
        </Glass>
      </div>
      <Abs top={1430}>
        {/* zakres: dolna wartosc to Parkers, gorna to Supercar Blondie - dwa zrodla, nie jedna cena */}
        <div style={{ opacity: k === 3 ? 1 : 0, transform: k === 3 ? "none" : "translateY(40px)", display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          <div style={{ position: "relative", width: 760, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.08)" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "100%", borderRadius: 9, background: SHINE }} />
            <div style={{ position: "absolute", left: -14, top: -11, width: 40, height: 40, borderRadius: 20, background: "#fff", boxShadow: "0 0 24px rgba(255,255,255,0.5)" }} />
            <div style={{ position: "absolute", right: -14, top: -11, width: 40, height: 40, borderRadius: 20, background: "#fff", boxShadow: "0 0 24px rgba(255,255,255,0.5)" }} />
          </div>
          <div style={white(78, 600, { letterSpacing: -2 })}>
            do <span style={shine(78, 700)}>42 000 $</span>
          </div>
        </div>
      </Abs>
      <Tag>{k === 3 ? "zakres: ok. 9 000 £ (parkers) do 41 919 $ (supercar blondie)" : "opony wjeżdżają po jednej, cena odlicza w górę"}</Tag>
    </>
  );
}

/** 5 (20-25 s): karta "co kilka tysiecy mil" - 1 875 mil lub 1,5 roku (Pur Sport, akcja serwisowa) */
function S5({ k }: { k: number }) {
  const p = [0.08, 0.6, 1][k - 1];
  const mi = ["150", "1 120", "1 875"][k - 1];
  return (
    <>
      <FrameTag>scena 5 · klatka {k}/3 · {["20,4 s", "22,5 s", "24,5 s"][k - 1]}</FrameTag>
      <Abs top={300}>
        <div style={white(112, 600, { letterSpacing: -4, ...ent(k === 1 ? 0.5 : 1, 40) })}>co kilka tysięcy mil</div>
      </Abs>
      <div style={{ position: "absolute", top: 500, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Glass w={860} h={900} r={72} style={ent(k === 1 ? 0.7 : 1, 120)}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center" }}>
            <FuelRing size={500} p={p}>
              <TyreIcon s={150} />
            </FuelRing>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 610, textAlign: "center" }}>
            <div style={shine(150, 700, { letterSpacing: -6 })}>
              {mi} <span style={white(70, 500, { color: SOFT })}>mil</span>
            </div>
            <div style={{ ...white(64, 500, { color: WHITE }), marginTop: 6, opacity: k === 3 ? 1 : 0.0 }}>lub 1,5 roku</div>
          </div>
        </Glass>
      </div>
      <Abs top={1470}>
        <div style={{ ...soft(46, { color: "#c3ccd6" }), opacity: k === 3 ? 1 : 0 }}>opony do wymiany · chiron pur sport</div>
        <div style={{ ...soft(38), marginTop: 10, opacity: k === 3 ? 1 : 0 }}>akcja serwisowa bugatti, 2022</div>
      </Abs>
      <Tag>{k === 3 ? "wymaga doprecyzowania: dotyczy pur sport, nie każdego chirona (carscoops)" : "pierścień przebiegu napełnia się, liczba odlicza w górę"}</Tag>
    </>
  );
}

/** 6 (25-28 s): pytanie */
function S6({ k }: { k: number }) {
  return (
    <>
      <FrameTag>scena 6 · klatka {k}/3 · {["25,3 s", "26,5 s", "27,6 s"][k - 1]}</FrameTag>
      <Abs top={380}>
        <Car width={1040} glow={k === 1 ? 0.4 : 1} reflect />
      </Abs>
      <Abs top={960} gap={8}>
        <div style={{ ...white(124, 600, { letterSpacing: -4 }), ...ent(k >= 1 ? (k === 1 ? 0.5 : 1) : 0) }}>dałbyś</div>
        <div style={{ ...shine(250, 800, { letterSpacing: -10 }), ...ent(k === 1 ? 0 : k === 2 ? 0.55 : 1, 70) }}>radę?</div>
        <div style={{ ...soft(58), marginTop: 12, ...ent(k === 3 ? 1 : 0, 40) }}>utrzymać takie auto</div>
      </Abs>
      <Tag>zdjęcie od użytkownika: model i prawa niezweryfikowane</Tag>
    </>
  );
}

/** 7 (opcjonalnie, 28-30 s): klatka koncowa jak w rolce porsche */
function S7({ k }: { k: number }) {
  return (
    <>
      <FrameTag>opcjonalnie · klatka końcowa</FrameTag>
      <Abs top={720} gap={36}>
        <div style={{ display: "flex", justifyContent: "center", ...shine(100, 800, { letterSpacing: -3 }) }}>
          <span>autopoleasingu</span>
          <span style={{ WebkitTextFillColor: "#525a66" }}>.pl</span>
        </div>
        <div style={soft(52, { color: "#c3ccd6" })}>auta premium po leasingu</div>
      </Abs>
      <Tag>propozycja: hasło do zmiany albo cięcie rolki na scenie 6</Tag>
    </>
  );
}

const SCENES = [S1, S2, S3, S4, S5, S6, S7];

export type BugattiStillProps = { scene: number; k: number; trans?: number };

function Scene({ scene, k }: { scene: number; k: number }) {
  const S = SCENES[scene - 1] ?? S1;
  return (
    <AbsoluteFill>
      <S k={k} />
    </AbsoluteFill>
  );
}

/**
 * Przejscie scene -> scene+1 w polowie (x=0.5): koniec poprzedniej i poczatek nastepnej nakladaja sie
 * z lekkim skalowaniem i rozmyciem. To wizualizacja idei, a nie wiernie dokladny kadr - opis ruchu jest w markdownie.
 */
export function BugattiStill({ scene, k, trans }: BugattiStillProps) {
  const x = 0.5;
  return (
    <AbsoluteFill style={{ background: INK }}>
      {trans ? (
        <>
          <AbsoluteFill style={{ opacity: 0.55, transform: `translateY(-150px) scale(1.04)`, filter: `blur(7px)` }}>
            <Scene scene={trans} k={3} />
          </AbsoluteFill>
          <AbsoluteFill style={{ opacity: 0.8, transform: `translateY(150px) scale(0.97)`, filter: `blur(4px)` }}>
            <Scene scene={trans + 1} k={1} />
          </AbsoluteFill>
          <style>{"[data-tag]{display:none}"}</style>
          <div style={{ position: "absolute", top: 48, left: 48, ...soft(24, { color: "#5b6572", border: "1px solid #2a323d", padding: "8px 16px", borderRadius: 999 }) }}>
            przejście {trans}→{trans + 1} · w połowie
          </div>
        </>
      ) : (
        <Scene scene={scene} k={k} />
      )}
    </AbsoluteFill>
  );
}
