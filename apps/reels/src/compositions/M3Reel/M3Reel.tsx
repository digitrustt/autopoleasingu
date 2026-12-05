import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { GEIST } from "../../brand/fonts";
import { INK, SOFT, WHITE, base, shine, soft, white } from "../BugattiStills/BugattiStills";
import { Card, Center, Chips, Film, Full, Left, Pin, Speed, bimg } from "../BmwStills/BmwStills";
import { BEATS } from "./script";
import { FPS, SCN, START, TOTAL, VO_AT } from "./layout";

/*
 * "bmw m3 e30: bilet na wyscig" (~37 s, bez outro, petla do hooka). System z BmwReel (Geist, male litery, gradient
 * na slowie-kluczu, ziarno, winieta, bity z czasow lektora), plus:
 *  - hook jasny od klatki 0 (biale M3, ciemny tekst), dopiero potem przejscie w ciemny system,
 *  - jeden rekwizyt prowadzacy historie: BILET (pojawia sie, dostaje warunek, pieczatke "wazny", wraca w puencie),
 *  - stale HUD-y poza bitami (nie migaja na cieciach): os lat 1985-1991 w kolorach M + licznik homologacji 0/5000,
 *  - przejscia miedzy scenami: przetarcie trzema pasami M zamiast rozmycia,
 *  - koniec przechodzi w klatke 0 (petla).
 * Zdjecia: public/bmw/m3/ (Wikimedia Commons, poza repo, tablice zamalowane).
 */

export { FPS, START, TOTAL };
const OUT = 4;

/** globalna klatka poczatku bitu */
const G = (s: number, b: number, plus = 0) => START[s - 1] + SCN[s - 1].starts[b - 1] + plus;
const GEND = (s: number) => START[s - 1] + SCN[s - 1].dur;

const M_LIGHT = "#5fb4f0";
const M_DARK = "#1f3f8f";
const M_RED = "#e3262f";
const M_GRAD = `linear-gradient(90deg, ${M_LIGHT} 0%, ${M_LIGHT} 33%, ${M_DARK} 33%, ${M_DARK} 66%, ${M_RED} 66%, ${M_RED} 100%)`;
const PAPER = "#f6f4ee";
const ink = (size: number, weight = 800, extra: CSSProperties = {}) => base(size, weight, { color: INK, ...extra });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const Ctx = createContext({ f: 0, D: 1, audio: true });
const useT = () => useContext(Ctx);
const k = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });
const sp = (f: number, d: number) => spring({ frame: f - d, fps: FPS, config: { damping: 13, stiffness: 150, mass: 0.7 } });
const m3 = (f: string) => `m3/${f}`;
const sep = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

function In({ d = 0, dy = 50, dx = 0, scale = 0.94, blur = 16, rot = 0, origin, children, style }: { d?: number; dy?: number; dx?: number; scale?: number; blur?: number; rot?: number; origin?: string; children: ReactNode; style?: CSSProperties }) {
  const { f } = useT();
  if (f < d) return null;
  const s = sp(f, d);
  const o = interpolate(f - d, [0, 4], [0, 1], clamp);
  const b = Math.max(0, 1 - s) * blur;
  return (
    <AbsoluteFill style={{ opacity: o, transform: `translate(${(1 - s) * dx}px, ${(1 - s) * dy}px) scale(${scale + (1 - scale) * s}) rotate(${(1 - s) * rot}deg)`, transformOrigin: origin, filter: b > 0.3 ? `blur(${b}px)` : undefined, ...style }}>
      {children}
    </AbsoluteFill>
  );
}

function Words({ text, d = 0, every = 3, style }: { text: string; d?: number; every?: number; style: CSSProperties }) {
  const { f } = useT();
  return (
    <span style={{ ...style, display: "inline-flex", gap: "0.24em" }}>
      {text.split(" ").map((w, i) => {
        const t = f - d - i * every;
        const s = t < 0 ? 0 : sp(t, 0);
        return (
          <span key={i} style={{ display: "inline-block", opacity: interpolate(t, [0, 3], [0, 1], clamp), transform: `translateY(${(1 - s) * 36}px)`, filter: s < 0.97 ? `blur(${(1 - s) * 10}px)` : undefined }}>
            {w}
          </span>
        );
      })}
    </span>
  );
}

function Typed({ text, d = 0, cps = 2, style }: { text: string; d?: number; cps?: number; style: CSSProperties }) {
  const { f } = useT();
  const n = Math.max(0, Math.min(text.length, Math.floor((f - d) / cps)));
  return (
    <span style={style}>
      {text.slice(0, n)}
      <span style={{ opacity: n < text.length && Math.floor(f / 6) % 2 === 0 ? 1 : 0 }}>|</span>
    </span>
  );
}

const Count = ({ from, to, a, b, fmt = sep }: { from: number; to: number; a: number; b: number; fmt?: (n: number) => string }) => {
  const { f } = useT();
  return <>{fmt(Math.round(k(f, a, b, from, to)))}</>;
};

function Sfx({ at, file, v = 0.5 }: { at: number; file: string; v?: number }) {
  const { audio } = useT();
  if (!audio) return null;
  return (
    <Sequence from={Math.round(at)} name={file}>
      <Audio src={staticFile(`historia-audio/sfx/${file}`)} volume={v} />
    </Sequence>
  );
}

function KB({ src, from = 1.04, to = 1.12, pos, gray, dim, blur, x0 = 0, x1 = 0, cut, cutSrc, cutPos }: { src: string; from?: number; to?: number; pos?: string; gray?: boolean; dim?: number; blur?: number; x0?: number; x1?: number; cut?: number; cutSrc?: string; cutPos?: string }) {
  const { f, D } = useT();
  // cut: w ulamku bitu ostre ciecie na blizszy kadr (albo inne zdjecie), zeby nic nie stalo > 2 s
  const c = cut !== undefined && f >= Math.round(D * cut);
  const z = c ? 1.22 + 0.04 * Math.max(0, 1 - (f - Math.round(D * (cut ?? 0))) / 6) : 1;
  return <Full src={m3(c && cutSrc ? cutSrc : src)} scale={interpolate(f, [0, D], [from, to], clamp) * (c && cutSrc ? 1 : z)} x={interpolate(f, [0, D], [x0, x1], clamp)} pos={c && cutPos ? cutPos : pos} gray={gray} dim={dim} blur={blur} />;
}

/** Jasne zdjecie na caly ekran (hook): bez sciemniania, tylko jasna mgla u gory pod ciemny tekst. */
function Bright({ src, scale, pos = "center", blur = 0, x = 0, haze = 0.85 }: { src: string; scale: number; pos?: string; blur?: number; x?: number; haze?: number }) {
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Img src={bimg(m3(src))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `translateX(${x}px) scale(${scale})`, filter: `saturate(1.08) contrast(1.05) brightness(1.06)${blur ? ` blur(${blur}px)` : ""}` }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(246,244,238,${haze}) 0%, rgba(246,244,238,${haze * 0.9}) 30%, rgba(246,244,238,0) 52%)` }} />
    </AbsoluteFill>
  );
}

function Slam({ d = 0, children, top, amp = 1.6 }: { d?: number; children: ReactNode; top: number; amp?: number }) {
  const { f } = useT();
  if (f < d) return null;
  const t = f - d;
  const shake = t < 12 ? Math.sin(t * 2.7) * (12 - t) * amp : 0;
  const s = sp(f, d);
  return (
    <AbsoluteFill style={{ opacity: interpolate(t, [0, 3], [0, 1], clamp), transform: `translateX(${shake}px) scale(${1.35 - 0.35 * s})`, filter: s < 0.95 ? `blur(${(1 - s) * 20}px)` : undefined }}>
      <Center top={top} gap={0}>
        {children}
      </Center>
    </AbsoluteFill>
  );
}

/* ---------- rekwizyty ---------- */

/** Pasy M (poziome). */
const Stripes = ({ w, h = 18, style }: { w: number | string; h?: number; style?: CSSProperties }) => (
  <div style={{ display: "flex", flexDirection: "column", width: w, ...style }}>
    {[M_LIGHT, M_DARK, M_RED].map((c) => (
      <div key={c} style={{ height: h, background: c }} />
    ))}
  </div>
);

/**
 * BILET: papierowy bilet z odcinkiem kontrolnym. `cond` 0..1 = podswietlenie warunku, `stamp` 0..1 = pieczatka "wazny",
 * `tear` 0..1 = odcinek odrywa sie w prawo.
 */
function Ticket({ x = 505, y = 900, w = 800, rot = 0, scale = 1, cond = 0, stamp = 0, tear = 0, o = 1 }: { x?: number; y?: number; w?: number; rot?: number; scale?: number; cond?: number; stamp?: number; tear?: number; o?: number }) {
  const h = w * 0.5;
  const stub = w * 0.26;
  const main = w - stub;
  const u = w / 900;
  const paper: CSSProperties = { position: "absolute", top: 0, height: h, background: `linear-gradient(170deg, #ffffff 0%, ${PAPER} 60%, #e9e5da 100%)`, boxShadow: "0 40px 90px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(0,0,0,0.06)", overflow: "hidden" };
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg) scale(${scale})`, opacity: o }}>
      {/* czesc glowna */}
      <div style={{ ...paper, left: 0, width: main, borderRadius: `${28 * u}px 0 0 ${28 * u}px` }}>
        <Stripes w="100%" h={14 * u} />
        <div style={{ position: "absolute", left: 44 * u, top: 50 * u, display: "flex", flexDirection: "column", gap: 4 * u }}>
          <span style={base(24 * u, 600, { color: "#6b7380", letterSpacing: 6 * u })}>BMW MOTORSPORT · 1986</span>
          <span style={ink(78 * u, 900, { letterSpacing: -2 * u })}>bilet na wyścig</span>
        </div>
        <div style={{ position: "absolute", left: 44 * u, top: 200 * u, right: 30 * u, display: "flex", flexDirection: "column", gap: 10 * u }}>
          {[
            ["klasa", "grupa a · dtm"],
            ["pojazd", "bmw m3 (e30)"],
            ["warunek", "5 000 aut na ulicę"],
          ].map(([a, b], i) => {
            const hl = i === 2 ? cond : 0;
            return (
              <div key={a} style={{ display: "flex", alignItems: "baseline", gap: 18 * u, position: "relative" }}>
                <div style={{ position: "absolute", left: -10 * u, top: 4 * u, height: 46 * u, width: `${hl * 100}%`, background: "rgba(227,38,47,0.16)", borderRadius: 8 * u }} />
                <span style={base(24 * u, 500, { color: "#8a909a", width: 130 * u, letterSpacing: 2 * u })}>{a}</span>
                <span style={ink(38 * u, i === 2 ? 800 : 600, { color: i === 2 && hl > 0.5 ? M_RED : INK })}>{b}</span>
              </div>
            );
          })}
        </div>
        {stamp > 0 ? (
          <div style={{ position: "absolute", left: main * 0.36, top: h * 0.5, transform: `rotate(-10deg) scale(${1 + 0.9 * (1 - stamp)})`, opacity: Math.min(1, stamp * 2), padding: `${8 * u}px ${30 * u}px`, border: `${8 * u}px solid ${M_DARK}`, borderRadius: 16 * u, mixBlendMode: "multiply" }}>
            <span style={base(76 * u, 900, { color: M_DARK, letterSpacing: 4 * u })}>WAŻNY</span>
          </div>
        ) : null}
      </div>
      {/* perforacja */}
      <div style={{ position: "absolute", left: main - 2 * u, top: 18 * u, height: h - 36 * u, borderLeft: `${4 * u}px dashed rgba(11,13,16,0.25)`, transform: `translateX(${tear * 160 * u}px) rotate(${tear * 16}deg)`, transformOrigin: "top", opacity: 1 - tear }} />
      {/* odcinek */}
      <div style={{ ...paper, left: main, width: stub, borderRadius: `0 ${28 * u}px ${28 * u}px 0`, transform: `translate(${tear * 260 * u}px, ${tear * 120 * u}px) rotate(${tear * 22}deg)`, transformOrigin: "left top" }}>
        <Stripes w="100%" h={14 * u} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 70 * u, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 * u }}>
          <span style={base(22 * u, 600, { color: "#8a909a", letterSpacing: 4 * u })}>NR</span>
          <span style={ink(64 * u, 900)}>m3</span>
        </div>
        <div style={{ position: "absolute", left: 30 * u, right: 30 * u, bottom: 40 * u, height: 120 * u, display: "flex", gap: 4 * u, alignItems: "stretch" }}>
          {Array.from({ length: 22 }, (_, i) => (
            <div key={i} style={{ flex: (i * 7) % 3 === 0 ? 2.4 : 1, background: INK, opacity: (i * 5) % 4 === 0 ? 0 : 0.9 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Os lat 1985 -> 1991 (szklana, wypelnienie w pasach M). */
function Era({ year, p, o = 1, prev }: { year: number; p: number; o?: number; prev?: number }) {
  const W = 760;
  const marks: [number, string][] = [
    [1985, "premiera"],
    [1986, "produkcja"],
    [1987, "homologacja"],
    [1989, "tytuły"],
    [1991, "koniec"],
  ];
  const pos = (y: number) => ((y - 1985) / 6) * W;
  return (
    <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ position: "relative", width: W + 120, height: 128, borderRadius: 64, background: "rgba(11,13,16,0.7)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2), inset 0 0 0 1px rgba(255,255,255,0.1)", backdropFilter: "blur(20px)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 14, display: "flex", justifyContent: "center", gap: 18, alignItems: "baseline" }}>
          <span style={white(50, 700)}>{year}</span>
          <span style={soft(36, { color: "#c9d1db" })}>· {[...marks].reverse().find(([m]) => m <= year)?.[1]}</span>
        </div>
        <div style={{ position: "absolute", left: 60, top: 84, width: W, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.12)" }} />
        <div style={{ position: "absolute", left: 60, top: 84, width: W * p, height: 6, borderRadius: 3, overflow: "hidden" }}>
          <div style={{ width: W, height: 6, background: M_GRAD, boxShadow: `0 0 14px ${M_LIGHT}` }} />
        </div>
        {marks.map(([m, l]) => {
          const on = pos(m) <= W * p + 1;
          return (
            <div key={m}>
              <div style={{ position: "absolute", left: 60 + pos(m) - 5, top: 80, width: 10, height: 14, borderRadius: 5, background: on ? WHITE : "rgba(255,255,255,0.25)" }} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 60 + W * p - 12, top: 75, width: 24, height: 24, borderRadius: 12, background: WHITE, boxShadow: "0 0 20px #fff" }} />
      </div>
    </div>
  );
}

/** Licznik homologacji: pasek 0 -> 5000, po zaliczeniu niebieski z "zaliczone". */
function Homol({ v, o = 1, pulse = 0 }: { v: number; o?: number; pulse?: number }) {
  const done = v >= 5000;
  const p = Math.min(1, v / 5000);
  return (
    <div style={{ position: "absolute", top: 350, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 30px", borderRadius: 40, background: done ? "rgba(31,63,143,0.7)" : "rgba(11,13,16,0.75)", boxShadow: done ? `inset 0 0 0 2px ${M_LIGHT}, 0 0 ${30 + 30 * pulse}px rgba(95,180,240,0.5)` : "inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 0 1px rgba(255,255,255,0.1)", backdropFilter: "blur(16px)", transform: `scale(${1 + 0.08 * pulse})` }}>
        <span style={white(32, 600)}>homologacja</span>
        <div style={{ width: 260, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
          <div style={{ width: 260 * p, height: 14, background: done ? M_LIGHT : "linear-gradient(90deg,#8e99a8,#fff)" }} />
        </div>
        <span style={white(36, 700, { minWidth: 210 })}>
          {done ? (
            <span style={{ color: M_LIGHT }}>✓ zaliczone</span>
          ) : (
            <>
              {sep(Math.round(v))}
              <span style={{ color: SOFT }}>/5 000</span>
            </>
          )}
        </span>
      </div>
    </div>
  );
}

/** Siatka 100 kwadracikow (1 = 50 aut) wypelniana do p. */
function Grid({ p, top = 640, size = 64, gap = 14, wave = -1 }: { p: number; top?: number; size?: number; gap?: number; wave?: number }) {
  const n = Math.round(p * 100);
  const W = 10 * size + 9 * gap;
  return (
    <div style={{ position: "absolute", top, left: (1080 - W) / 2, width: W, display: "flex", flexWrap: "wrap", gap }}>
      {Array.from({ length: 100 }, (_, i) => {
        const on = i < n;
        const fresh = (on && i >= n - 6) || (wave >= 0 && Math.abs((i % 10) + Math.floor(i / 10) - wave) < 1.2);
        return <div key={i} style={{ width: size, height: size * 0.6, borderRadius: 10, background: on ? (fresh ? WHITE : "rgba(242,245,249,0.85)") : "rgba(255,255,255,0.08)", boxShadow: fresh ? "0 0 18px #fff" : on ? undefined : "inset 0 0 0 1px rgba(255,255,255,0.1)", transform: fresh ? "scale(1.12)" : undefined }} />;
      })}
    </div>
  );
}

/** Przetarcie trzema ukosnymi pasami M (przejscie miedzy scenami), t = klatki od srodka przejscia. */
function MWipe({ t }: { t: number }) {
  if (t < -10 || t > 10) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[M_LIGHT, M_DARK, M_RED].map((c, i) => {
        const x = interpolate(t - i * 1.5, [-10, 8], [-1900, 1900], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        return <div key={c} style={{ position: "absolute", left: x - 400 + i * 260, top: -400, width: 520, height: 2800, background: c, transform: "rotate(18deg)", boxShadow: "0 0 60px rgba(0,0,0,0.35)" }} />;
      })}
    </AbsoluteFill>
  );
}

/* ---------- 18 bitow ---------- */

function Beat({ s, b }: { s: number; b: number }) {
  const { f, D } = useT();
  const at = (x: number) => Math.round(D * x);
  switch (s * 10 + b) {
    case 11: {
      // HOOK: jasno od klatki 0, tekst widoczny od razu (bez wejscia z przezroczystosci)
      const settle = 1 + 0.06 * Math.max(0, 1 - f / 8);
      return (
        <>
          <Sfx at={0} file="impact.mp3" v={0.8} />
          <Bright src="front-white.jpg" scale={interpolate(f, [0, D], [1.18, 1.3], clamp)} pos="50% 70%" />
          <div style={{ position: "absolute", top: 250, left: 80, right: 60, transform: `scale(${settle})`, transformOrigin: "left top" }}>
            <Stripes w={300} h={14} style={{ marginBottom: 34 }} />
            <div style={ink(116, 800)}>pierwsze m3</div>
            <div style={ink(168, 900, { marginTop: 8, letterSpacing: -7, whiteSpace: "normal", lineHeight: 0.95 })}>
              nie było{" "}
              <span style={{ position: "relative", display: "inline-block" }}>
                autem
                <span style={{ position: "absolute", left: -8, right: -8, top: "54%", height: 16, borderRadius: 8, background: M_RED, transform: `scaleX(${k(f, 10, 22, 0, 1)})`, transformOrigin: "left" }} />
              </span>
            </div>
          </div>
          <Sfx at={10} file="ui-tick.mp3" v={0.5} />
        </>
      );
    }
    case 12: {
      const land = 6;
      const t = f - land;
      const shake = t >= 0 && t < 10 ? Math.sin(t * 3) * (10 - t) * 1.6 : 0;
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.45} />
          <Sfx at={land} file="thud.mp3" v={0.9} />
          <Bright src="front-white.jpg" scale={1.32} pos="50% 70%" blur={k(f, 0, 8, 0, 14)} haze={0.6} />
          <AbsoluteFill style={{ background: `rgba(11,13,16,${k(f, 0, 10, 0, 0.25)})` }} />
          <div style={{ position: "absolute", top: 260, left: 80 }}>
            <span style={ink(124, 900)}>było biletem.</span>
          </div>
          <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
            <In d={0} dy={900} rot={-24} blur={10} scale={1.1}>
              <Ticket y={1000} rot={-5} />
            </In>
          </AbsoluteFill>
        </>
      );
    }
    case 13: {
      const tear = k(f, 2, 12, 0, 1);
      return (
        <>
          <Sfx at={2} file="whoosh.mp3" v={0.5} />
          <Sfx at={10} file="impact.mp3" v={0.7} />
          <AbsoluteFill style={{ opacity: k(f, 4, 12, 0, 1) }}>
            <KB src="dtm-bilstein.jpg" from={1.35} to={1.2} pos="45% center" dim={0.25} />
            <AbsoluteFill style={{ transform: `translateX(${-f * 40}px)` }}>
              <Speed o={0.45} />
            </AbsoluteFill>
          </AbsoluteFill>
          <AbsoluteFill style={{ opacity: k(f, 4, 12, 1, 0) }}>
            <Bright src="front-white.jpg" scale={1.32} pos="50% 70%" blur={14} haze={0.6} />
          </AbsoluteFill>
          <Ticket y={k(f, 0, 14, 1000, 620)} rot={k(f, 0, 14, -5, -9)} scale={k(f, 0, 14, 1, 0.72)} tear={tear} />
          <In d={8} scale={1.4} dy={0} blur={26}>
            <Center top={1180} gap={0}>
              <span style={shine(184, 900, { letterSpacing: -8 })}>na wyścig.</span>
            </Center>
          </In>
        </>
      );
    }
    case 21:
      return (
        <>
          <KB src="dtm-museum.jpg" from={1.45} to={1.3} pos="45% center" x0={40} x1={-40} cut={0.5} cutPos="62% 40%" />
          <Sfx at={Math.round(D * 0.5)} file="whoosh.mp3" v={0.35} />
          <In d={10} dy={60}>
            <Chips items={[["dtm", "niemcy"], ["grupa a", "europa · świat"]]} top={1060} />
          </In>
          <Left top={1290}>
            <Words text="lata 80. · bmw chce" d={2} style={white(64, 600)} />
            <Words text="wygrywać" d={12} every={4} style={shine(170, 900)} />
          </Left>
        </>
      );
    case 22: {
      const st = 4;
      return (
        <>
          <Sfx at={st} file="thud.mp3" v={0.7} />
          <AbsoluteFill style={{ background: INK }} />
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 70%, rgba(227,38,47,${k(f, st, st + 10, 0, 0.22)}), rgba(0,0,0,0) 55%)` }} />
          <Ticket y={900} rot={-3} scale={k(f, 0, D, 0.9, 1.0)} cond={k(f, st, st + 12, 0, 1)} />
          <Slam d={st} top={1290} amp={1.2}>
            <span style={white(76, 600)}>ale jest</span>
            <span style={shine(170, 900)}>haczyk</span>
          </Slam>
        </>
      );
    }
    case 23:
      return (
        <>
          <Sfx at={4} file="thud.mp3" v={0.7} />
          {[10, 16, 22].map((x) => (
            <Sfx key={x} at={x} file="ui-tick.mp3" v={0.3} />
          ))}
          <KB src="red-side.jpg" from={1.35} to={1.42} dim={0.78} blur={16} />
          <AbsoluteFill style={{ transform: `scale(${k(f, 0, D, 1.08, 0.98)}) rotate(${k(f, 0, D, -1.5, 1)}deg)` }}>
            <Grid p={0} top={560} wave={(f * 0.6) % 22} />
          </AbsoluteFill>
          <Slam d={4} top={1110} amp={1.2}>
            <span style={shine(230, 900, { letterSpacing: -8 })}>5 000</span>
          </Slam>
          <Center top={1370}>
            <Words text="aut na ulicę," d={10} style={white(70, 700)} />
            <Words text="zanim wystartujesz" d={18} every={3} style={soft(46)} />
          </Center>
        </>
      );
    case 31:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.35} />
          <KB src="red-side.jpg" from={1.0} to={1.06} gray dim={0.2} x0={-40} x1={40} />
          <Center top={1250}>
            <Words text="biorą zwykłą" d={0} style={white(76, 600)} />
            <Words text="trójkę" d={6} style={shine(200, 900)} />
          </Center>
          <In d={8} dy={30}>
            <Center top={1600}>
              <span style={soft(38)}>bmw serii 3 · e30</span>
            </Center>
          </In>
        </>
      );
    case 32: {
      // karta z zdjeciem 3/4 i pinezkami zmian (wspolrzedne na zdjeciu 2400x1168 przeskalowanym do 1000x487)
      const top = 780 - 243;
      const P = (x: number, y: number) => [40 + x, top + y] as const;
      const pins: [number, number, string, "left" | "right"][] = [
        [...P(85, 150), "spojler", "right"],
        [...P(330, 120), "inna tylna szyba", "right"],
        [...P(560, 300), "szersze błotniki", "left"],
        [...P(880, 380), "nowe zderzaki", "left"],
      ];
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.4} />
          {pins.map((_, i) => (
            <Sfx key={i} at={6 + i * 6} file="ui-tick.mp3" v={0.45} />
          ))}
          <KB src="red-34.jpg" from={1.4} to={1.45} dim={0.72} blur={18} />
          <In d={0} dy={80} scale={0.9}>
            <Card src={m3("red-34.jpg")} w={1000} h={487} x={540} y={780} ry={k(f, 0, D, -10, 0)} r={36} />
          </In>
          {pins.map(([x, y, l, side], i) => (
            <In key={l} d={6 + i * 6} dx={side === "left" ? 40 : -40} dy={0} blur={8}>
              <Pin x={x} y={y} label={l} side={side} len={60} />
            </In>
          ))}
          <Center top={1300}>
            <Words text="i zmieniają" d={2} style={white(70, 600)} />
            <Words text="prawie wszystko" d={10} every={4} style={shine(112, 900)} />
          </Center>
        </>
      );
    }
    case 33:
      return (
        <>
          <Sfx at={0} file="impact.mp3" v={0.5} />
          {[12, 18, 24].map((x) => (
            <Sfx key={x} at={x} file="ui-tick.mp3" v={0.4} />
          ))}
          <KB src="s14.jpg" from={1.5} to={1.32} pos="50% 30%" dim={0.45} cut={0.5} cutPos="30% 45%" />
          <In d={2}>
            <Left top={1080}>
              <span style={soft(40)}>silnik</span>
              <Typed text="s14" d={2} cps={3} style={shine(200, 900)} />
            </Left>
          </In>
          <In d={12} dy={60}>
            <Chips items={[["4", "cylindry"], ["2,3 l", "pojemność"], ["~200", "KM na ulicę"]]} top={1400} />
          </In>
        </>
      );
    case 41: {
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.35} />
          <Bright src="white-front34.jpg" scale={interpolate(f, [0, D], [1.12, 1.2], clamp)} pos="50% 60%" haze={0.75} />
          <Slam d={0} top={560} amp={1}>
            <span style={ink(150, 900, { letterSpacing: -6 })}>ktoś to</span>
            <span style={ink(150, 900, { letterSpacing: -6 })}>
              kupi<span style={{ color: M_RED }}>?</span>
            </span>
          </Slam>
        </>
      );
    }
    case 42: {
      const st = at(0.55);
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <Sfx key={i} at={Math.round((st * i) / 8)} file="ui-tick.mp3" v={0.3} />
          ))}
          <Sfx at={st} file="thud.mp3" v={0.9} />
          <Sfx at={st + 2} file="chime.mp3" v={0.45} />
          <AbsoluteFill style={{ background: INK }} />
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(95,180,240,${f >= st ? 0.28 * (1 - Math.min(1, (f - st) / 30)) + 0.1 : 0.04}), rgba(0,0,0,0) 60%)` }} />
          {f < st ? (
            <Grid p={k(f, 0, st, 0, 1)} top={560} />
          ) : (
            <Ticket y={800} rot={-4} cond={1} stamp={sp(f, st)} scale={1 + 0.05 * (1 - sp(f, st))} />
          )}
          <Center top={1210}>
            <span style={shine(190, 900, { letterSpacing: -8 })}>
              <Count from={0} to={5000} a={0} b={st} />
            </span>
            <Words text="pęka bez problemu" d={st} every={3} style={white(70, 700)} />
          </Center>
        </>
      );
    }
    case 43:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.45} />
          {[8, 14, 20, 26].map((x) => (
            <Sfx key={x} at={x} file="ui-tick.mp3" v={0.3} />
          ))}
          <KB src="white-rear.jpg" from={1.3} to={1.36} dim={0.78} blur={16} />
          <Film srcs={[m3("red-side.jpg"), m3("white-front34.jpg"), m3("mstripes-car.jpg"), m3("red-34.jpg"), m3("white-rear.jpg"), m3("front-white.jpg")]} y={560} shift={k(f, 0, D, 200, -900)} rot={-6} />
          <Left top={1220}>
            <span style={soft(40)}>w sumie, 1986–1991</span>
            <span style={shine(190, 900, { letterSpacing: -8 })}>
              <Count from={5000} to={17000} a={2} b={at(0.7)} />+
            </span>
            <Words text="egzemplarzy" d={at(0.7)} style={white(60, 600)} />
          </Left>
        </>
      );
    case 51:
      return (
        <>
          <Sfx at={0} file="flyby.mp3" v={0.5} />
          <KB src="mobil-rear.jpg" from={1.42} to={1.22} pos="40% center" dim={0.2} />
          <AbsoluteFill style={{ transform: `translateX(${-f * 50}px)` }}>
            <Speed o={0.5} />
          </AbsoluteFill>
          <Slam d={0} top={1300} amp={1}>
            <span style={white(80, 600)}>a na</span>
            <span style={shine(200, 900)}>torze?</span>
          </Slam>
        </>
      );
    case 52:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.4} />
          <Sfx at={at(0.4)} file="impact.mp3" v={0.6} />
          <KB src="mobil-side.jpg" from={1.32} to={1.22} pos="35% center" x0={40} x1={-40} cut={0.55} cutPos="70% center" />
          <Left top={1160}>
            <Words text="1987" d={0} style={soft(46)} />
            <Words text="mistrz świata" d={at(0.4)} every={4} style={shine(124, 900)} />
            <Words text="aut turystycznych · wtcc" d={at(0.4) + 8} every={2} style={white(48, 600)} />
          </Left>
          <In d={at(0.4) + 14} dy={30}>
            <div style={{ position: "absolute", left: 90, top: 1560, padding: "10px 22px", borderRadius: 999, background: "rgba(11,13,16,0.6)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.18)" }}>
              <span style={white(32, 600)}>roberto ravaglia</span>
            </div>
          </In>
        </>
      );
    case 53: {
      const cards: [string, number, number, number, string][] = [
        ["warsteiner.jpg", 290, 720, -8, "dtm"],
        ["dtm-museum.jpg", 700, 680, 6, "etcc"],
        ["rally.jpg", 490, 980, -2, "rajdy"],
      ];
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.4} />
          {cards.map((_, i) => (
            <Sfx key={i} at={2 + i * 7} file="thud.mp3" v={0.45} />
          ))}
          <KB src="white-rear.jpg" from={1.3} to={1.36} dim={0.82} blur={16} />
          {cards.map(([src, x, y, r, c], i) => (
            <In key={src} d={2 + i * 7} dy={160} rot={r * 2} origin={`${x}px ${y}px`}>
              <Card src={m3(src)} w={440} h={310} x={x} y={y} rot={r} caption={c} />
            </In>
          ))}
          <Center top={1230}>
            <Words text="potem tytuły w" d={4} style={white(64, 600)} />
            <Words text="niemczech" d={12} every={4} style={shine(110, 900)} />
            <Words text="i europie" d={18} every={4} style={shine(110, 900)} />
          </Center>
        </>
      );
    }
    case 61:
      return (
        <>
          <Sfx at={0} file="drone.mp3" v={0.3} />
          <AbsoluteFill style={{ background: INK }} />
          <Ticket y={800} rot={k(f, 0, D, -6, -2)} scale={k(f, 0, D, 0.86, 0.92) * (f >= at(0.5) ? 1.12 - 0.04 * Math.min(1, (f - at(0.5)) / 6) : 1)} cond={1} stamp={1} />
          <Sfx at={at(0.5)} file="ui-tick.mp3" v={0.5} />
          <Center top={1250}>
            <Words text="auto, które miało tylko" d={0} every={3} style={white(64, 600)} />
            <Words text="spełnić przepis," d={10} every={4} style={shine(96, 900)} />
          </Center>
        </>
      );
    case 62:
      return (
        <>
          <Sfx at={0} file="impact.mp3" v={0.75} />
          <KB src="stripes.jpg" from={1.25} to={1.1} pos="50% 40%" dim={0.1} />
          <In d={0} scale={1.4} dy={0} blur={26}>
            <Center top={1290} gap={0}>
              <span style={white(70, 600)}>zostało</span>
              <span style={shine(200, 900, { letterSpacing: -8 })}>legendą.</span>
            </Center>
          </In>
        </>
      );
    default: {
      // PUENTA + PYTANIE + PETLA: "niezly bilet, co?" -> duze pytanie pod komentarze -> ostatnie klatki = klatka 0
      const q = at(0.26);
      const back = D - 10;
      const w = k(f, back, D, 0, 1);
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.35} />
          <Sfx at={q} file="impact.mp3" v={0.5} />
          <Sfx at={back} file="whoosh.mp3" v={0.4} />
          <KB src="front-white.jpg" from={1.0} to={1.06} dim={0.72} blur={12} pos="50% 70%" />
          <AbsoluteFill style={{ opacity: k(f, q, q + 6, 1, 0.35), transform: `translateY(${k(f, q, q + 10, 0, -120)}px)` }}>
            <Ticket y={700} rot={-3} scale={k(f, 0, 12, 0.85, 1)} cond={1} stamp={1} />
          </AbsoluteFill>
          {f < q ? (
            <Center top={1150}>
              <Words text="niezły bilet," d={2} style={shine(130, 900)} />
              <Words text="co?" d={8} style={white(110, 800)} />
            </Center>
          ) : (
            <Slam d={q} top={1060} amp={1}>
              <span style={white(86, 800)}>e30 m3</span>
              <span style={white(86, 800)}>czy nowsze?</span>
              <span style={soft(44, { marginTop: 18, color: "#c9d1db" })}>a może nowe m3 to już nie m3?</span>
            </Slam>
          )}
          {w > 0 ? (
            <AbsoluteFill style={{ opacity: w }}>
              <Bright src="front-white.jpg" scale={1.18} pos="50% 70%" />
            </AbsoluteFill>
          ) : null}
        </>
      );
    }
  }
}

/** Scena: (lektor) + 3 bity z szybkim cieciem i uderzeniem kamery. */
function SceneSeq({ i, audio }: { i: number; audio: boolean }) {
  const f = useCurrentFrame();
  const { starts, dur } = SCN[i];
  return (
    <AbsoluteFill>
      {audio && HAS_VO ? (
        <Sequence from={VO_AT} name={`vo-${i + 1}`}>
          <Audio src={staticFile(`m3-audio/vo-${i + 1}.mp3`)} volume={1} />
        </Sequence>
      ) : null}
      {starts.map((a, j) => {
        const b = j < starts.length - 1 ? starts[j + 1] : dur;
        if (f < a || f > b + OUT) return null;
        const lf = f - a;
        const first = j === 0 && i === 0;
        const o = Math.min(first ? 1 : interpolate(lf, [0, 3], [0, 1], clamp), interpolate(f, [b, b + OUT], [1, 0], clamp));
        const punch = first ? 1 : 1 + 0.05 * (1 - sp(lf, 0));
        return (
          <AbsoluteFill key={j} style={{ opacity: o, transform: `scale(${punch})`, filter: f > b ? `blur(${(f - b) * 4}px)` : undefined }}>
            <Ctx.Provider value={{ f: lf, D: b - a, audio }}>
              <Sequence from={a} layout="none">
                <Beat s={i + 1} b={j + 1} />
              </Sequence>
            </Ctx.Provider>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
}

/** Stale HUD-y (poza bitami): os lat i licznik homologacji. */
function Hud() {
  const f = useCurrentFrame();
  // os lat: od sceny 2 do konca sceny 5
  const eraIn = G(2, 1);
  const eraOut = GEND(5);
  const eraO = Math.min(k(f, eraIn, eraIn + 8, 0, 1), k(f, eraOut - 6, eraOut, 1, 0));
  const doneAt = G(4, 2) + Math.round((SCN[3].starts[2] - SCN[3].starts[1]) * 0.55);
  const keys: [number, number][] = [
    [G(2, 1), 1985],
    [G(3, 1), 1985],
    [G(3, 1, 1), 1986],
    [doneAt - 12, 1986],
    [doneAt, 1987],
    [G(5, 3), 1987],
    [G(5, 3, 14), 1989],
  ];
  let year = 1985;
  let prev: number | undefined;
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, ya] = keys[i];
    const [b, yb] = keys[i + 1];
    if (f >= a) {
      year = Math.round(k(f, a, Math.min(b, a + 14), ya, yb));
      if (ya !== yb && f > a + 14) prev = ya;
    }
  }
  const p = (year - 1985) / 6;
  // homologacja: od bitu 2.3 do konca sceny 4
  const hIn = G(2, 3);
  const hOut = GEND(4);
  const hO = Math.min(k(f, hIn, hIn + 8, 0, 1), k(f, hOut - 6, hOut, 1, 0));
  const v = k(f, G(4, 2), doneAt, 0, 5000);
  const pulse = f >= doneAt ? Math.max(0, 1 - (f - doneAt) / 12) : 0;
  return (
    <>
      {eraO > 0 ? <Era year={year} prev={prev} p={p} o={eraO} /> : null}
      {hO > 0 ? <Homol v={v} o={hO} pulse={pulse} /> : null}
    </>
  );
}

/** Wykonczenie: winieta (lzejsza na jasnym hooku) + ziarno. */
function Finish2() {
  const f = useCurrentFrame();
  const light = f < G(1, 3, 8) || f > TOTAL - 12;
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${light ? 0.18 : 0.6}) 100%)` }} />
      <AbsoluteFill style={{ opacity: 0.08, mixBlendMode: "overlay" }}>
        <svg width="1080" height="1920">
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" seed={f % 6} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
    </>
  );
}

/** Przetarcia M na granicach scen 2-6 (+ whoosh). */
function Wipes({ audio }: { audio: boolean }) {
  const f = useCurrentFrame();
  return (
    <>
      {START.slice(1).map((s) => (
        <div key={s}>
          <MWipe t={f - s} />
          {audio ? (
            <Sequence from={s - 8} durationInFrames={30} name="wipe">
              <Audio src={staticFile("historia-audio/sfx/whoosh.mp3")} volume={0.3} />
            </Sequence>
          ) : null}
        </div>
      ))}
    </>
  );
}

/** Lektor: Chatterbox Multilingual (lokalnie, scripts/m3-tts.py) albo ElevenLabs (scripts/m3-audio.ts). */
export const HAS_VO = true;

export function M3Reel({ audio = true }: { audio?: boolean }) {
  return (
    <AbsoluteFill style={{ background: INK, fontFamily: GEIST, overflow: "hidden" }}>
      {audio ? <Audio src={staticFile("bed.mp3")} volume={(f) => interpolate(f, [0, 6, TOTAL - 20, TOTAL], [0.0, HAS_VO ? 0.1 : 0.32, HAS_VO ? 0.1 : 0.32, 0], clamp)} loop /> : null}
      {SCN.map((sc, i) => (
        <Sequence key={i} from={START[i]} durationInFrames={sc.dur + OUT} name={`scena ${i + 1}: ${BEATS[i][0].slice(0, 24)}`}>
          <SceneSeq i={i} audio={audio} />
        </Sequence>
      ))}
      <Hud />
      <Wipes audio={audio} />
      <Finish2 />
    </AbsoluteFill>
  );
}

