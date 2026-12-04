import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { GEIST } from "../../brand/fonts";
import { INK, SOFT, Speedo, WHITE, base, shine, soft, white } from "../BugattiStills/BugattiStills";
import { RED } from "../HistoriaStills/HistoriaStills";

/*
 * STATYCZNE PODGLADY "jak powstalo bmw" (~58 s, 8 scen x 3 klatki kluczowe = 24 klatki).
 * Klatka = scena "przechwycona w locie" (rozmycie/przesuniecie = wejscie sprezynowe w trakcie).
 * Panel na dole (nr, czas, lektor, ruch, dzwiek) to adnotacja podgladu i nie wchodzi do finalu.
 * Zdjecia: public/bmw/ (z netu, poza repo, patrz .gitignore).
 */

export const bimg = (f: string) => staticFile(`bmw/${f}`);

/* ---------- warstwy ---------- */

export const fly = (o: number, dy = 48, blur = 16): CSSProperties => ({
  opacity: Math.min(1, o * 1.4),
  transform: `translateY(${(1 - o) * dy}px) scale(${0.94 + 0.06 * o})`,
  filter: o < 1 ? `blur(${(1 - o) * blur}px)` : undefined,
});

/** Zdjecie na caly ekran (Ken Burns zamrozony), gora i dol sciemnione pod napisy. */
export function Full({ src, scale = 1.06, pos = "center", gray = false, dim = 0, blur = 0, x = 0 }: { src: string; scale?: number; pos?: string; gray?: boolean; dim?: number; blur?: number; x?: number }) {
  return (
    <AbsoluteFill>
      <Img
        src={bimg(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: pos,
          transform: `translateX(${x}px) scale(${scale})`,
          filter: [gray ? "grayscale(1) contrast(1.1)" : "saturate(1.05) contrast(1.04)", blur ? `blur(${blur}px)` : ""].join(" "),
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(11,13,16,0.88) 0%, rgba(11,13,16,0) 24%, rgba(11,13,16,0) 46%, rgba(11,13,16,0.9) 74%, ${INK} 100%)`,
        }}
      />
      {dim ? <AbsoluteFill style={{ background: `rgba(11,13,16,${dim})` }} /> : null}
    </AbsoluteFill>
  );
}

/** Wykonczenie: winieta + ziarno + delikatny blik. */
export function Finish({ grain = 0.09 }: { grain?: number }) {
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)" }} />
      <AbsoluteFill style={{ opacity: grain, mixBlendMode: "overlay" }}>
        <svg width="1080" height="1920">
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
    </>
  );
}

/** Zdjecie w zaokraglonej ramce, obrot 3D. */
export function Card({ src, w, h, x, y, rot = 0, ry = 0, rx = 0, r = 44, gray = false, o = 1, blur = 0, pos = "center", caption }: {
  src: string; w: number; h: number; x: number; y: number; rot?: number; ry?: number; rx?: number; r?: number; gray?: boolean; o?: number; blur?: number; pos?: string; caption?: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: r,
        overflow: "hidden",
        opacity: o,
        transform: `perspective(1800px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${rot}deg)`,
        boxShadow: "0 0 0 1.5px rgba(255,255,255,0.18), 0 50px 100px rgba(0,0,0,0.65)",
        filter: blur ? `blur(${blur}px)` : undefined,
      }}
    >
      <Img src={bimg(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: gray ? "grayscale(1) contrast(1.1)" : undefined }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: r, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)", background: "linear-gradient(160deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 35%)" }} />
      {caption ? (
        <div style={{ position: "absolute", left: 22, bottom: 18, padding: "8px 16px", borderRadius: 999, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(10px)" }}>
          <span style={white(26, 600)}>{caption}</span>
        </div>
      ) : null}
    </div>
  );
}

export const Center = ({ top, children, gap = 10, style }: { top: number; children: ReactNode; gap?: number; style?: CSSProperties }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap, ...style }}>{children}</div>
);
export const Left = ({ top, children, gap = 8, x = 90 }: { top: number; children: ReactNode; gap?: number; x?: number }) => (
  <div style={{ position: "absolute", top, left: x, right: 60, display: "flex", flexDirection: "column", alignItems: "flex-start", gap }}>{children}</div>
);

/** Pasek lat 1916 -> 1961: postep + rok, ktory przewija sie jak licznik (poprzedni rok rozmyty). */
export function Timeline({ year, prev, p }: { year: number; prev?: number; p: number }) {
  const W = 760;
  const marks = [1916, 1918, 1923, 1928, 1945, 1959, 1961];
  const pos = (y: number) => ((y - 1916) / 45) * W;
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", width: W + 120, height: 120, borderRadius: 60, background: "rgba(255,255,255,0.07)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2), inset 0 0 0 1px rgba(255,255,255,0.08)", backdropFilter: "blur(20px)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 14, display: "flex", justifyContent: "center", gap: 18, alignItems: "baseline" }}>
          {prev ? <span style={soft(30, { opacity: 0.5, filter: "blur(2.5px)" })}>{prev}</span> : null}
          {prev ? <span style={soft(26)}>→</span> : null}
          <span style={white(40, 700)}>{year}</span>
        </div>
        <div style={{ position: "absolute", left: 60, top: 82, width: W, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.12)" }} />
        <div style={{ position: "absolute", left: 60, top: 82, width: W * p, height: 4, borderRadius: 2, background: "linear-gradient(90deg,#8e99a8,#fff)", boxShadow: "0 0 12px rgba(255,255,255,0.6)" }} />
        {marks.map((m) => (
          <div key={m} style={{ position: "absolute", left: 60 + pos(m) - 4, top: 79, width: 8, height: 10, borderRadius: 4, background: pos(m) <= W * p + 1 ? WHITE : "rgba(255,255,255,0.25)" }} />
        ))}
        <div style={{ position: "absolute", left: 60 + W * p - 11, top: 73, width: 22, height: 22, borderRadius: 11, background: WHITE, boxShadow: "0 0 20px #fff" }} />
      </div>
    </div>
  );
}

/** Licznik "pod sciana": trzy kreski, zapalaja sie na czerwono. */
export function Wall({ n, now = false, top = 1500 }: { n: number; now?: boolean; top?: number }) {
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "20px 38px", borderRadius: 40, background: "rgba(255,255,255,0.06)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 0 1px rgba(255,255,255,0.08)", transform: now ? "scale(1.08)" : undefined }}>
        <span style={white(40, 600)}>pod ścianą</span>
        <div style={{ display: "flex", gap: 12 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 16, height: 52, borderRadius: 8, background: i < n ? (now && i === n - 1 ? RED : WHITE) : "rgba(255,255,255,0.14)", boxShadow: now && i === n - 1 ? `0 0 26px ${RED}` : undefined }} />
          ))}
        </div>
        <span style={white(46, 700)}>
          <span style={{ color: now ? RED : WHITE }}>{n}</span>
          <span style={{ color: SOFT }}>/3</span>
        </span>
      </div>
    </div>
  );
}

/** Smiglo (linia), `spin` = rozmycie ruchu, `morph` 0..1 = smiglo zamienia sie w kolo. */
export function Propeller({ size = 700, spin = 0, morph = 0, o = 1 }: { size?: number; spin?: number; morph?: number; o?: number }) {
  const c = size / 2;
  const blade = (a: number) => (
    <path
      key={a}
      transform={`rotate(${a} ${c} ${c})`}
      d={`M ${c} ${c} C ${c + 40} ${c - 80}, ${c + 46} ${c - 260}, ${c} ${c - 300} C ${c - 46} ${c - 260}, ${c - 40} ${c - 80}, ${c} ${c}`}
      fill="rgba(255,255,255,0.06)"
      stroke="url(#pg)"
      strokeWidth={4}
      opacity={1 - morph}
    />
  );
  return (
    <svg width={size} height={size} style={{ overflow: "visible", opacity: o, filter: spin ? `blur(${spin}px)` : undefined }}>
      <defs>
        <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#8e99a8" />
        </linearGradient>
      </defs>
      {[0, 120, 240].map(blade)}
      <circle cx={c} cy={c} r={300 * morph + 40 * (1 - morph)} fill="none" stroke="url(#pg)" strokeWidth={4 + 22 * morph} opacity={0.3 + 0.7 * morph} />
      {morph > 0 ? <circle cx={c} cy={c} r={300 * morph - 50} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={2} strokeDasharray="6 14" /> : null}
      <circle cx={c} cy={c} r={34} fill={INK} stroke="#fff" strokeWidth={5} />
    </svg>
  );
}

/** Wysokosciomierz: pionowa skala 0-10 000 m, znacznik na wartosci. */
export function Altimeter({ v, top = 380, h = 1000, x = 820 }: { v: number; top?: number; h?: number; x?: number }) {
  const ticks = [];
  for (let m = 0; m <= 10000; m += 500) {
    const y = top + h - (m / 10000) * h;
    const major = m % 2000 === 0;
    ticks.push(<div key={m} style={{ position: "absolute", left: x - (major ? 46 : 26), top: y - 1.5, width: major ? 46 : 26, height: 3, borderRadius: 2, background: m <= v ? WHITE : "rgba(255,255,255,0.22)" }} />);
    if (major) ticks.push(<span key={`l${m}`} style={{ ...soft(28), position: "absolute", left: x + 18, top: y - 16 }}>{m / 1000} km</span>);
  }
  const yv = top + h - (v / 10000) * h;
  return (
    <>
      <div style={{ position: "absolute", left: x - 2, top, width: 4, height: h, borderRadius: 2, background: "rgba(255,255,255,0.12)" }} />
      <div style={{ position: "absolute", left: x - 2, top: yv, width: 4, height: top + h - yv, borderRadius: 2, background: "linear-gradient(180deg,#fff,#8e99a8)", boxShadow: "0 0 18px rgba(255,255,255,0.5)" }} />
      {ticks}
      <div style={{ position: "absolute", left: x - 140, top: yv - 22, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={white(34, 700)}>✈</span>
        <div style={{ width: 70, height: 2, background: "rgba(255,255,255,0.6)" }} />
        <div style={{ width: 20, height: 20, borderRadius: 10, background: WHITE, boxShadow: "0 0 18px #fff" }} />
      </div>
    </>
  );
}

/** Wycinek gazety z naglowkiem. */
export function Paper({ head, sub, date, x, y, w = 760, rot = -3, o = 1 }: { head: string; sub: string; date: string; x: number; y: number; w?: number; rot?: number; o?: number }) {
  const serif = '"DejaVu Serif", Georgia, serif';
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, padding: "34px 40px 40px", background: "linear-gradient(180deg,#ebe4d4,#d8cfba)", borderRadius: 8, transform: `rotate(${rot}deg)`, opacity: o, boxShadow: "0 50px 100px rgba(0,0,0,0.7)", filter: "sepia(0.15)" }}>
      <div style={{ fontFamily: serif, fontSize: 26, color: "#3a3428", letterSpacing: 4, textAlign: "center", borderBottom: "3px double #3a3428", paddingBottom: 10 }}>MÜNCHNER ZEITUNG · {date}</div>
      <div style={{ fontFamily: serif, fontSize: 58, fontWeight: 700, color: "#1d1912", lineHeight: 1.0, marginTop: 20, textAlign: "center" }}>{head}</div>
      <div style={{ fontFamily: serif, fontSize: 32, color: "#3a3428", marginTop: 18, textAlign: "center", lineHeight: 1.25 }}>{sub}</div>
      <div style={{ display: "flex", gap: 18, marginTop: 24 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 9 }}>
            {Array.from({ length: 5 }, (_, j) => (
              <div key={j} style={{ height: 7, borderRadius: 3, background: "rgba(40,34,24,0.35)", width: `${88 + ((i * 7 + j * 13) % 12)}%` }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Czerwona pieczatka. */
export function Stamp({ text, x, y, rot = -12, scale = 1, o = 1 }: { text: string; x: number; y: number; rot?: number; scale?: number; o?: number }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${scale})`, opacity: o, padding: "14px 44px", border: `10px solid ${RED}`, borderRadius: 22, boxShadow: `0 0 40px rgba(255,90,74,0.35), inset 0 0 30px rgba(255,90,74,0.25)` }}>
      <span style={base(150, 900, { color: RED, letterSpacing: 6, textShadow: `0 0 24px rgba(255,90,74,0.5)` })}>{text}</span>
    </div>
  );
}

/** Tasma filmowa z klatkami-zdjeciami. */
export function Film({ srcs, y, shift = 0, rot = -6, h = 330 }: { srcs: string[]; y: number; shift?: number; rot?: number; h?: number }) {
  const fw = h * 1.45;
  return (
    <div style={{ position: "absolute", left: -200 + shift, top: y, transform: `rotate(${rot}deg)`, display: "flex", flexDirection: "column", background: "#050608", padding: "34px 0", boxShadow: "0 40px 90px rgba(0,0,0,0.7)" }}>
      {[0, 1].map((row) => (
        <div key={row} style={{ position: "absolute", left: 0, right: 0, [row ? "bottom" : "top"]: 9, display: "flex", gap: 22, paddingLeft: 12 } as CSSProperties}>
          {Array.from({ length: 60 }, (_, i) => (
            <div key={i} style={{ width: 22, height: 16, borderRadius: 4, background: "rgba(255,255,255,0.75)" }} />
          ))}
        </div>
      ))}
      <div style={{ display: "flex", gap: 16, paddingLeft: 16 }}>
        {srcs.map((s, i) => (
          <div key={i} style={{ width: fw, height: h, overflow: "hidden", borderRadius: 6 }}>
            <Img src={bimg(s)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.05)" }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Pinezka z etykieta (opis elementu na zdjeciu). */
export function Pin({ x, y, label, side = "right", len = 90 }: { x: number; y: number; label: string; side?: "left" | "right"; len?: number }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 12, transform: side === "left" ? "translateX(-100%)" : undefined, flexDirection: side === "left" ? "row-reverse" : "row" }}>
      <div style={{ width: 22, height: 22, borderRadius: 11, background: WHITE, boxShadow: "0 0 0 8px rgba(255,255,255,0.18), 0 0 20px #fff" }} />
      <div style={{ width: len, height: 2, background: "rgba(255,255,255,0.7)" }} />
      <div style={{ padding: "10px 22px", borderRadius: 999, background: "rgba(11,13,16,0.6)", backdropFilter: "blur(12px)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.18)" }}>
        <span style={white(34, 600)}>{label}</span>
      </div>
    </div>
  );
}

/** Szklane "chipy" ze specyfikacja. */
export function Chips({ items, top, x }: { items: [string, string][]; top: number; x?: number }) {
  return (
    <div style={{ position: "absolute", top, left: x ?? 0, right: x === undefined ? 0 : undefined, display: "flex", justifyContent: "center", gap: 18 }}>
      {items.map(([a, b]) => (
        <div key={a} style={{ padding: "20px 28px", borderRadius: 30, background: "rgba(255,255,255,0.07)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 0 0 1px rgba(255,255,255,0.08)", backdropFilter: "blur(16px)", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <span style={shine(64, 800)}>{a}</span>
          <span style={soft(28)}>{b}</span>
        </div>
      ))}
    </div>
  );
}

/** Napis odkrywajacy zdjecie przez litery. */
export function MaskText({ text, src, size, pos = "center" }: { text: string; src: string; size: number; pos?: string }) {
  return (
    <span
      style={base(size, 900, {
        backgroundImage: `url(${bimg(src)})`,
        backgroundSize: "cover",
        backgroundPosition: pos,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        letterSpacing: -size * 0.05,
        WebkitTextStroke: "3px rgba(255,255,255,0.9)",
        filter: "brightness(1.5) contrast(1.1) drop-shadow(0 0 30px rgba(255,255,255,0.25))",
      })}
    >
      {text}
    </span>
  );
}

/** Pozioma os z trzema "upadkami" (1918, 1945, 1959) i odbiciem w 1961. */
export function Crashes({ p = 1, top = 700 }: { p?: number; top?: number }) {
  const W = 900;
  const pts: [number, number, string][] = [
    [0, 0, "1916"],
    [0.06, 0, ""],
    [0.1, 260, "1918"],
    [0.3, 90, "1923"],
    [0.4, 40, "1928"],
    [0.64, 320, "1945"],
    [0.86, 230, "1959"],
    [0.94, 330, ""],
    [1, -120, "1961"],
  ];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"} ${x * W} ${y}`).join(" ");
  return (
    <div style={{ position: "absolute", left: 90, top }}>
      <svg width={W} height={500} style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id="cg" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8e99a8" />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
        </defs>
        <line x1={0} y1={0} x2={W} y2={0} stroke="rgba(255,255,255,0.12)" strokeWidth={2} strokeDasharray="8 12" />
        <path d={d} fill="none" stroke="url(#cg)" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} style={{ filter: "drop-shadow(0 0 16px rgba(255,255,255,0.4))" }} />
        {pts.filter((q) => q[2]).map(([x, y, l]) => {
          const crash = ["1918", "1945", "1959"].includes(l);
          return (
            <g key={l} opacity={x <= p + 0.001 ? 1 : 0.2}>
              <circle cx={x * W} cy={y} r={crash ? 16 : 10} fill={crash ? RED : WHITE} style={{ filter: crash ? `drop-shadow(0 0 14px ${RED})` : undefined }} />
              <text x={x * W} y={y + (l === "1961" || l === "1959" ? -36 : 62)} textAnchor="middle" fill={crash ? WHITE : SOFT} style={{ fontFamily: GEIST, fontSize: crash ? 38 : 30, fontWeight: crash ? 700 : 500 }}>
                {l}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** "vs" - dwie karty naprzeciw siebie. */
export function Versus({ left, right, push = 0 }: { left: ReactNode; right: ReactNode; push?: number }) {
  return (
    <>
      <div style={{ position: "absolute", left: 60 - push * 500, top: 640, width: 440, height: 520, opacity: 1 - push * 0.7, filter: push ? `blur(${push * 14}px)` : undefined, transform: `rotate(${-4 - push * 14}deg)` }}>{left}</div>
      <div style={{ position: "absolute", left: 580, top: 700, width: 440, height: 520, transform: "rotate(4deg)" }}>{right}</div>
      <div style={{ position: "absolute", left: 470, top: 860, width: 140, height: 140, borderRadius: 70, background: INK, boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.25), 0 0 40px rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={shine(56, 800)}>vs</span>
      </div>
    </>
  );
}
export const Brand = ({ name, sub, src }: { name: string; sub: string; src?: string }) => (
  <div style={{ width: "100%", height: "100%", borderRadius: 44, overflow: "hidden", position: "relative", background: "linear-gradient(180deg,#1a1e24,#0e1014)", boxShadow: "0 0 0 1.5px rgba(255,255,255,0.18), 0 50px 100px rgba(0,0,0,0.65)" }}>
    {src ? <Img src={bimg(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.55, filter: "grayscale(0.6)" }} /> : null}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 34, background: "linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,0.85))" }}>
      <div style={white(58, 700)}>{name}</div>
      <div style={soft(30, { marginTop: 6 })}>{sub}</div>
    </div>
  </div>
);

/** Linie predkosci (ruch kamery w bok). */
export const Speed = ({ o = 0.5 }: { o?: number }) => (
  <AbsoluteFill style={{ opacity: o }}>
    {Array.from({ length: 22 }, (_, i) => (
      <div key={i} style={{ position: "absolute", left: (i * 397) % 1080 - 200, top: 300 + ((i * 173) % 1300), width: 300 + ((i * 91) % 400), height: 2 + (i % 3), borderRadius: 2, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.7), rgba(255,255,255,0))" }} />
    ))}
  </AbsoluteFill>
);

/* ---------- sceny ---------- */

export interface Frame {
  s: number;
  k: number;
  t: string;
  vo: string;
  move: string;
  sfx: string;
}

export const FRAMES: Frame[] = [
  { s: 1, k: 1, t: "0:00", vo: "BMW miało nigdy nie robić samochodów.", move: "klatka 0: M3 na full, punch-in 1,25→1, tytuł wbija się z shake i rozmyciem", sfx: "thud na klatce 0" },
  { s: 1, k: 2, t: "0:01", vo: "Serio, zaczęli od…", move: "zdjęcie wsysa się w środek, z niego rozkręca się śmigło (motion blur), tytuł odjeżdża w górę", sfx: "whoosh + szum śmigła" },
  { s: 1, k: 3, t: "0:02", vo: "…silników do samolotów.", move: "„samolotów” = maska odsłaniająca zdjęcie dwupłatowca, wjeżdża licznik „pod ścianą 0/3”", sfx: "impact" },
  { s: 2, k: 1, t: "0:03", vo: "1916, Monachium.", move: "pasek lat startuje, silnik IIIa na full (Ken Burns w cylindry), pinezki opisują silnik", sfx: "tick ×2" },
  { s: 2, k: 2, t: "0:05", vo: "Robią silniki lotnicze i są w tym tak dobrzy…", move: "karty wachlarzem: Karl Rapp, silnik w muzeum, samolot; obrót 3D", sfx: "3 tiki przy kartach" },
  { s: 2, k: 3, t: "0:07", vo: "…że jeden wynosi samolot na prawie 10 km.", move: "wysokościomierz pnie się do 9760 m, liczba odlicza w górę, kamera jedzie w górę", sfx: "narastający ton + impact na liczbie" },
  { s: 3, k: 1, t: "0:09", vo: "No i wtedy Niemcy przegrywają wojnę.", move: "speed ramp na pasku 1916→1918, zdjęcie Wersalu w czerni i bieli wjeżdża z rozmyciem", sfx: "niski dron" },
  { s: 3, k: 2, t: "0:11", vo: "Traktat wersalski: koniec z silnikami do samolotów.", move: "gazeta wpada od góry z obrotem, pieczątka „ZAKAZ” uderza (skala 1,6→1 + shake)", sfx: "thud pieczątki" },
  { s: 3, k: 3, t: "0:13", vo: "Firma ledwo zipie.", move: "silnik szarzeje i opada, licznik „pod ścianą” 1/3 pulsuje na czerwono", sfx: "tick + cisza" },
  { s: 4, k: 1, t: "0:15", vo: "Co robią?", move: "czarny ekran, jedno pytanie na full (skala 1,3→1), mikro-pauza", sfx: "cisza → whoosh" },
  { s: 4, k: 2, t: "0:16", vo: "Motocykle. 1923, pierwszy BMW R32.", move: "R32 na full z jazdą kamery w bok, pinezki: boxer, wał zamiast łańcucha", sfx: "whoosh, tick" },
  { s: 4, k: 3, t: "0:19", vo: "Kilka lat później biją nimi rekordy prędkości.", move: "prędkościomierz nabija się do 279 km/h, za nim zdjęcie rekordowego motocykla", sfx: "narastający ton, impact" },
  { s: 5, k: 1, t: "0:22", vo: "W 1928 kupują fabrykę w Eisenach…", move: "pasek lat 1923→1928, Dixi na full, pinezka „eisenach”", sfx: "tick" },
  { s: 5, k: 2, t: "0:24", vo: "…i nagle są od aut. Najpierw małe i tanie…", move: "taśma filmowa z autami przejeżdża przez ekran (paralaksa)", sfx: "terkot taśmy" },
  { s: 5, k: 3, t: "0:26", vo: "…potem sport i luksus.", move: "match-cut do 328 na full, „sport i luksus” słowo po słowie, specyfikacja w chipach", sfx: "whoosh na match-cut" },
  { s: 6, k: 1, t: "0:29", vo: "Po drugiej wojnie znowu zakaz, a fabryki w gruzach.", move: "pasek lat 1928→1945, zdjęcie ruin w czerni i bieli, pieczątka znowu, licznik 2/3", sfx: "thud, dron" },
  { s: 6, k: 2, t: "0:32", vo: "W 1959 Daimler chce wykupić resztki.", move: "karty „daimler-benz” vs „bmw” zjeżdżają się na środku", sfx: "2 tiki" },
  { s: 6, k: 3, t: "0:35", vo: "Akcjonariusze: nie, dzięki.", move: "„nie, dzięki.” uderza na full i wypycha kartę Daimlera poza kadr, licznik 3/3", sfx: "thud na „nie”, 1 s ciszy" },
  { s: 7, k: 1, t: "0:37", vo: "I w 1961 wjeżdża BMW 1500.", move: "pasek lat dobija do końca, BMW 1500 na full, „1500” wbija się z blurem", sfx: "impact, chime" },
  { s: 7, k: 2, t: "0:40", vo: "Sportowy sedan, który ratuje firmę…", move: "1500 jako karta 3D, wokół chipy ze specyfikacją, linie prędkości", sfx: "whoosh" },
  { s: 7, k: 3, t: "0:43", vo: "…i robi z niej markę od radości z jazdy.", move: "taśma: 1500 → 2002 → M3, „radość z jazdy” gradientem", sfx: "terkot taśmy" },
  { s: 8, k: 1, t: "0:46", vo: "Zakaz, prawie bankructwo, próba przejęcia.", move: "wykres historii rysuje się linią, trzy czerwone upadki zapalają się po kolei", sfx: "3 thudy" },
  { s: 8, k: 2, t: "0:50", vo: "Trzy razy pod ścianą, trzy razy nowy kierunek.", move: "linia odbija w górę w 1961, wachlarz wszystkich zdjęć za napisem", sfx: "narastanie, impact" },
  { s: 8, k: 3, t: "0:54", vo: "Tak się z fabryki silników do samolotów robi BMW.", move: "śmigło z hooka wraca i zamienia się w koło = pierwsza klatka (pętla)", sfx: "szum śmigła, wygaszenie" },
];

function Scene({ s, k }: { s: number; k: number }) {
  const key = s * 10 + k;
  switch (key) {
    case 11:
      return (
        <>
          <Full src="m3-e30.jpg" scale={1.25} pos="40% center" dim={0.5} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0.55), rgba(0,0,0,0) 60%)" }} />
          <Center top={560} gap={0} style={{ transform: "rotate(-2deg) translateX(-10px)" }}>
            <span style={{ ...white(150, 800), ...fly(0.85, -40, 18) }}>bmw miało</span>
            <span style={{ ...shine(170, 900), ...fly(0.7, -40, 22) }}>nie robić aut</span>
          </Center>
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 38%, rgba(255,255,255,0.18), rgba(255,255,255,0) 40%)" }} />
        </>
      );
    case 12:
      return (
        <>
          <Full src="m3-e30.jpg" scale={0.7} dim={0.7} blur={14} />
          <div style={{ position: "absolute", left: 190, top: 640 }}>
            <Propeller size={700} spin={6} />
          </div>
          <Center top={300} gap={0}>
            <span style={{ ...white(76, 700), ...fly(0.9, 20, 8) }}>bmw miało nie robić aut</span>
          </Center>
          <Center top={1420}>
            <span style={{ ...white(92, 700), ...fly(0.8) }}>serio, zaczęli od:</span>
          </Center>
        </>
      );
    case 13:
      return (
        <>
          <Full src="biplane.jpg" scale={1.15} gray dim={0.72} blur={6} />
          <div style={{ position: "absolute", left: 340, top: 420, opacity: 0.5 }}>
            <Propeller size={400} spin={10} />
          </div>
          <Center top={840} gap={0}>
            <span style={white(76, 600)}>zaczęli od:</span>
            <MaskText text="samolotów" src="biplane.jpg" size={190} />
          </Center>
          <Wall n={0} top={1330} />
        </>
      );
    case 21:
      return (
        <>
          <Full src="iiia-silnik.jpg" scale={1.32} pos="50% 40%" />
          <Timeline year={1916} prev={1913} p={0} />
          <Pin x={300} y={720} label="6 cylindrów" />
          <Pin x={760} y={1020} label="silnik IIIa" side="left" />
          <Left top={1300}>
            <span style={shine(200, 900)}>1916</span>
            <span style={white(80, 600)}>monachi<span style={{ opacity: 0.35 }}>um</span></span>
          </Left>
        </>
      );
    case 22:
      return (
        <>
          <Full src="iiia-muzeum.jpg" scale={1.2} dim={0.6} blur={10} />
          <Timeline year={1916} p={0} />
          <Card src="rapp-portret.jpg" w={360} h={500} x={250} y={760} rot={-7} caption="karl rapp" pos="50% 20%" />
          <Card src="iiia-muzeum.jpg" w={420} h={540} x={560} y={700} ry={-6} caption="silnik iiia" />
          <Card src="samolot2.jpg" w={360} h={480} x={840} y={800} rot={7} caption="fokker d.vii" o={0.9} blur={2} />
          <Center top={1270}>
            <span style={white(70, 600)}>silniki lotnicze</span>
            <span style={shine(120, 900)}>tak dobre, że…</span>
          </Center>
        </>
      );
    case 23:
      return (
        <>
          <Full src="fokker.jpg" scale={1.3} pos="45% 30%" dim={0.4} />
          <Timeline year={1919} prev={1916} p={0.07} />
          <Altimeter v={9760} top={420} h={980} x={860} />
          <Left top={1040} x={70}>
            <span style={soft(40)}>rekord wysokości · 1919</span>
            <span style={shine(210, 900)}>9760 m</span>
            <span style={white(52, 600)}>na silniku bmw</span>
          </Left>
        </>
      );
    case 31:
      return (
        <>
          <Full src="versailles.jpg" scale={1.18} gray dim={0.35} x={-30} />
          <Timeline year={1918} prev={1916} p={0.044} />
          <Center top={1300}>
            <span style={{ ...white(90, 700), ...fly(0.75) }}>no i wtedy</span>
            <span style={{ ...shine(110, 900), ...fly(0.5) }}>niemcy przegrywają</span>
          </Center>
        </>
      );
    case 32:
      return (
        <>
          <Full src="versailles.jpg" scale={1.3} gray dim={0.7} blur={12} />
          <Timeline year={1919} p={0.066} />
          <Paper head="FRIEDENSVERTRAG UNTERZEICHNET" sub="zakaz budowy silników i samolotów wojskowych" date="1919" x={540} y={520} rot={-4} />
          <Stamp text="ZAKAZ" x={560} y={1130} rot={-14} scale={1.08} />
          <Center top={1380}>
            <span style={white(66, 600)}>traktat wersalski</span>
          </Center>
        </>
      );
    case 33:
      return (
        <>
          <AbsoluteFill style={{ background: INK }} />
          <Card src="iiia-silnik.jpg" w={760} h={560} x={540} y={760} rot={8} rx={18} gray o={0.75} />
          <Center top={1150}>
            <span style={white(70, 600)}>firma</span>
            <span style={shine(150, 900)}>ledwo zipie</span>
          </Center>
          <Wall n={1} now top={1480} />
        </>
      );
    case 41:
      return (
        <>
          <AbsoluteFill style={{ background: INK }} />
          <Center top={740}>
            <span style={{ ...shine(190, 900), ...fly(0.8, 0, 20), transform: "scale(1.08)" }}>co robią?</span>
          </Center>
          <div style={{ position: "absolute", left: 340, top: 1180, opacity: 0.18 }}>
            <Propeller size={400} morph={0.4} />
          </div>
        </>
      );
    case 42:
      return (
        <>
          <Full src="r32.jpg" scale={1.25} pos="45% center" x={-40} />
          <Timeline year={1923} prev={1918} p={0.155} />
          <Pin x={470} y={960} label="silnik boxer" />
          <Pin x={330} y={1130} label="wał zamiast łańcucha" />
          <Left top={1380}>
            <span style={white(70, 600)}>1923 · pierwszy motocykl</span>
            <span style={shine(200, 900)}>bmw r32</span>
          </Left>
        </>
      );
    case 43:
      return (
        <>
          <Full src="henne.jpg" scale={1.15} gray dim={0.62} blur={3} />
          <Timeline year={1937} prev={1923} p={0.47} />
          <div style={{ position: "absolute", left: 140, top: 480 }}>
            <Speedo size={800} v={279} warm />
          </div>
          <Center top={900} gap={0}>
            <span style={shine(150, 900)}>279</span>
            <span style={soft(40)}>km/h</span>
          </Center>
          <Center top={1360}>
            <span style={shine(150, 900)}>rekordy</span>
            <span style={soft(36)}>ernst henne, 1937</span>
          </Center>
        </>
      );
    case 51:
      return (
        <>
          <Full src="dixi.jpg" scale={1.3} pos="40% center" />
          <Timeline year={1928} prev={1923} p={0.266} />
          <Pin x={620} y={760} label="eisenach" side="left" />
          <Left top={1340}>
            <span style={soft(42)}>1928 · kupują fabrykę</span>
            <span style={shine(130, 900)}>pierwsze auto</span>
            <span style={white(56, 600)}>bmw 3/15 „dixi”</span>
          </Left>
        </>
      );
    case 52:
      return (
        <>
          <Full src="dixi.jpg" scale={1.4} dim={0.75} blur={16} />
          <Timeline year={1932} p={0.355} />
          <Film srcs={["dixi.jpg", "bmw315b.jpg", "bmw303.jpg", "dixi.jpg"]} y={560} shift={-120} rot={-7} />
          <Center top={1240}>
            <span style={white(70, 600)}>najpierw</span>
            <span style={shine(150, 900)}>małe i tanie</span>
          </Center>
        </>
      );
    case 53:
      return (
        <>
          <Full src="bmw328.jpg" scale={1.2} pos="55% center" />
          <Speed o={0.35} />
          <Timeline year={1936} prev={1928} p={0.444} />
          <Chips items={[["2,0 l", "silnik"], ["80", "KM"], ["150", "km/h"]]} top={1080} />
          <Left top={1330}>
            <span style={white(66, 600)}>bmw 328 · 1936</span>
            <span style={shine(130, 900)}>sport i luksus</span>
          </Left>
        </>
      );
    case 61:
      return (
        <>
          <Full src="ruiny.jpg" scale={1.15} gray dim={0.4} />
          <Timeline year={1945} prev={1936} p={0.644} />
          <Stamp text="ZAKAZ" x={540} y={760} rot={10} scale={0.85} o={0.95} />
          <Center top={1150}>
            <span style={white(70, 600)}>fabryki</span>
            <span style={shine(170, 900)}>w gruzach</span>
          </Center>
          <Wall n={2} now top={1480} />
        </>
      );
    case 62:
      return (
        <>
          <Full src="ruiny.jpg" scale={1.3} gray dim={0.8} blur={14} />
          <Timeline year={1959} prev={1945} p={0.955} />
          <Versus left={<Brand name="daimler-benz" sub="chce przejąć bmw" src="daimler.jpg" />} right={<Brand name="bmw" sub="prawie bankrut" src="isetta.jpg" />} />
          <Center top={1300}>
            <span style={soft(44)}>1959</span>
            <span style={white(84, 700)}>chcą wykupić resztki</span>
          </Center>
        </>
      );
    case 63:
      return (
        <>
          <Full src="ruiny.jpg" scale={1.3} gray dim={0.85} blur={14} />
          <Timeline year={1959} p={0.955} />
          <Versus push={0.75} left={<Brand name="daimler-benz" sub="chce przejąć bmw" src="daimler.jpg" />} right={<Brand name="bmw" sub="prawie bankrut" src="isetta.jpg" />} />
          <Center top={1270} gap={0} style={{ transform: "rotate(-2deg)" }}>
            <span style={soft(44)}>akcjonariusze:</span>
            <span style={shine(190, 900)}>nie, dzięki.</span>
          </Center>
          <Wall n={3} now top={1560} />
        </>
      );
    case 71:
      return (
        <>
          <Full src="bmw1500.jpg" scale={1.2} pos="50% center" />
          <Timeline year={1961} prev={1959} p={1} />
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, rgba(255,255,255,0.15), rgba(255,255,255,0) 40%)" }} />
          <Left top={1300}>
            <span style={white(70, 600)}>1961 · wjeżdża</span>
            <span style={{ ...shine(180, 900), ...fly(0.85, 30, 12) }}>bmw 1500</span>
          </Left>
        </>
      );
    case 72:
      return (
        <>
          <Full src="bmw1500.jpg" scale={1.4} dim={0.75} blur={18} />
          <Speed o={0.5} />
          <Timeline year={1961} p={1} />
          <Card src="bmw1500b.jpg" w={900} h={600} x={540} y={780} ry={-10} rot={-2} caption="neue klasse" />
          <Chips items={[["1,5 l", "silnik"], ["80", "KM"], ["150", "km/h"]]} top={1140} />
          <Center top={1380}>
            <span style={white(66, 600)}>sportowy sedan, który</span>
            <span style={shine(140, 900)}>ratuje firmę</span>
          </Center>
        </>
      );
    case 73:
      return (
        <>
          <Full src="bmw2002.jpg" scale={1.3} dim={0.78} blur={16} />
          <Film srcs={["bmw1500.jpg", "isetta.jpg", "bmw2002.jpg", "bmw1500b.jpg"]} y={500} shift={-300} rot={6} />
          <Center top={1220}>
            <span style={white(70, 600)}>marka od</span>
            <span style={shine(120, 900)}>radości z jazdy</span>
          </Center>
        </>
      );
    case 81:
      return (
        <>
          <AbsoluteFill style={{ background: INK }} />
          <Crashes p={0.9} top={660} />
          <Center top={1240}>
            <span style={white(70, 600)}>zakaz · bankructwo · przejęcie</span>
            <span style={shine(130, 900)}>3× pod ścianą</span>
          </Center>
        </>
      );
    case 82:
      return (
        <>
          <AbsoluteFill style={{ background: INK }} />
          <Card src="iiia-silnik.jpg" w={300} h={220} x={190} y={520} rot={-8} o={0.5} />
          <Card src="r32.jpg" w={300} h={220} x={540} y={470} rot={3} o={0.5} />
          <Card src="dixi.jpg" w={300} h={220} x={890} y={530} rot={8} o={0.5} />
          <Card src="bmw328.jpg" w={300} h={220} x={210} y={1450} rot={6} o={0.5} />
          <Card src="bmw1500.jpg" w={300} h={220} x={560} y={1500} rot={-4} o={0.5} />
          <Card src="m3-e30.jpg" w={300} h={220} x={900} y={1440} rot={-9} o={0.5} />
          <Crashes p={1} top={760} />
          <Center top={1160}>
            <span style={shine(110, 900)}>3× nowy kierunek</span>
          </Center>
        </>
      );
    default:
      return (
        <>
          <Full src="m3-e30.jpg" scale={1.05} dim={0.7} blur={10} />
          <div style={{ position: "absolute", left: 190, top: 560 }}>
            <Propeller size={700} morph={0.65} spin={3} />
          </div>
          <Center top={1300} gap={4}>
            <span style={white(62, 600)}>z fabryki silników do samolotów</span>
            <span style={shine(220, 900)}>bmw.</span>
          </Center>
        </>
      );
  }
}

export type BmwStillProps = { scene: number; k: number };

export function BmwStill({ scene, k }: BmwStillProps) {
  const fr = FRAMES.find((x) => x.s === scene && x.k === k) ?? FRAMES[0];
  return (
    <AbsoluteFill style={{ background: INK, fontFamily: GEIST, overflow: "hidden" }}>
      <Scene s={scene} k={k} />
      <Finish />
      {/* adnotacja podgladu (nie wchodzi do finalu) */}
      <div style={{ position: "absolute", left: 40, right: 40, bottom: 40, padding: "20px 26px", borderRadius: 24, background: "rgba(0,0,0,0.78)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)" }}>
        <div style={white(29, 700, { whiteSpace: "normal" })}>
          {fr.s}.{fr.k} · {fr.t} · „{fr.vo}”
        </div>
        <div style={soft(25, { whiteSpace: "normal", marginTop: 8, lineHeight: 1.3 })}>ruch: {fr.move}</div>
        <div style={soft(25, { whiteSpace: "normal", marginTop: 4, lineHeight: 1.3 })}>dźwięk: {fr.sfx}</div>
      </div>
    </AbsoluteFill>
  );
}

export { WHITE };
