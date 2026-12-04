import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { GEIST } from "../../brand/fonts";
import { INK, SOFT, WHITE, base, shine, soft, white } from "../BugattiStills/BugattiStills";
import { Card, Center, Cut, Full, Gauge, Label, MaskText, RED, Tally, Ticks, YearBar, img, type Mark } from "../HistoriaStills/HistoriaStills";
import { OutroReel } from "../OutroReel/OutroReel";
import { LOAD_START, TOTAL as OUTRO_FRAMES } from "../OutroReel/script";
import durations from "./durations.json";
import { FPS } from "./script";

/*
 * "pojebana historia bugatti" (~2:50): 26 scen + outro z iPhonem. Kazda scena = <Sequence> z lokalnym
 * czasem; dlugosc sceny = lektor (durations.json) + oddech. Uklady scen jak w stillach (HistoriaStills),
 * tu z ruchem: wejscia sprezynowe z rozmyciem, Ken Burns, liczniki, licznik tragedii, pasek lat.
 * Efekty dzwiekowe siedza w scenach (<Sfx at=...>), wiec zawsze sa zsynchronizowane z obrazem.
 */

export { FPS };
const PAD = 12; // oddech po lektorze
const VO_AT = 3; // lektor startuje 3 klatki po wejsciu sceny
const OVERLAP = 8; // scena wychodzi (blur w gore) juz pod wejscie nastepnej

/** dodatkowy oddech w scenach, ktore musza "wybrzmiec" (numer sceny -> klatki) */
const EXTRA: Record<number, number> = { 16: 30, 23: 18 };
/** sceny przyspieszone (lektor 1,3x zamiast 1,2x, krotszy oddech, czestsze ciecia) */
export const FAST = new Set([6, 9, 10, 20, 22, 24, 26]);
export const DUR = (durations as number[]).map((s, i) => Math.round(s * FPS) + (i === 0 ? 14 : (FAST.has(i + 1) ? 4 : PAD) + VO_AT) + (EXTRA[i + 1] ?? 0));
export const START = DUR.map((_, i) => DUR.slice(0, i).reduce((a, b) => a + b, 0));
export const BODY = DUR.reduce((a, b) => a + b, 0);
export const TOTAL = BODY + OUTRO_FRAMES;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const Ctx = createContext({ f: 0, D: 1, audio: false, short: false, id: "" });
const useT = () => useContext(Ctx);
/** interpolacja z ease-out, przyciete do zakresu */
const k = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });
const sp = (f: number, d: number) => spring({ frame: f - d, fps: FPS, config: { damping: 13, stiffness: 150, mass: 0.7 } });

/** Wejscie sprezynowe calej warstwy: przesuniecie, skala, rozmycie. */
function In({ d = 0, dy = 50, dx = 0, scale = 0.94, blur = 16, origin, children, style }: { d?: number; dy?: number; dx?: number; scale?: number; blur?: number; origin?: string; children: ReactNode; style?: CSSProperties }) {
  const { f } = useT();
  if (f < d) return null;
  const s = sp(f, d);
  const o = interpolate(f - d, [0, 6], [0, 1], clamp);
  const b = Math.max(0, 1 - s) * blur;
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        transform: `translate(${(1 - s) * dx}px, ${(1 - s) * dy}px) scale(${scale + (1 - scale) * s})`,
        transformOrigin: origin,
        filter: b > 0.3 ? `blur(${b}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

/** Slowa wchodza po kolei (co `every` klatek). */
function Words({ text, d = 0, every = 3, style }: { text: string; d?: number; every?: number; style: CSSProperties }) {
  const { f } = useT();
  return (
    <span style={{ ...style, display: "inline-flex", gap: "0.26em" }}>
      {text.split(" ").map((w, i) => {
        const t = f - d - i * every;
        const s = t < 0 ? 0 : sp(t, 0);
        return (
          <span key={i} style={{ display: "inline-block", opacity: interpolate(t, [0, 5], [0, 1], clamp), transform: `translateY(${(1 - s) * 34}px)`, filter: s < 0.97 ? `blur(${(1 - s) * 10}px)` : undefined }}>
            {w}
          </span>
        );
      })}
    </span>
  );
}

function Sfx({ at, file, v = 0.5, len }: { at: number; file: string; v?: number; len?: number }) {
  const { audio } = useT();
  if (!audio) return null;
  return (
    <Sequence from={Math.round(at)} durationInFrames={len ? Math.round(len) : undefined} name={file}>
      <Audio src={staticFile(`historia-audio/sfx/${file}`)} volume={v} />
    </Sequence>
  );
}

/** Pasek lat: rok odlicza od poprzedniego. */
function Years({ from, to, d = 2, len = 16 }: { from?: number; to: number; d?: number; len?: number }) {
  const { f } = useT();
  const y = from ? Math.round(k(f, d, d + len, from, to)) : to;
  return (
    <In d={Math.max(0, d - 4)} dy={-30}>
      <YearBar year={String(y)} prev={from && f > d + len ? String(from) : undefined} />
    </In>
  );
}

/** Licznik tragedii z animowanym przekresleniem (`now` = ktora pozycja przekresla sie w `at`). */
function TallyA({ brat = "", syn = "", firma = 0, now, at = 0, top = 1420, d = 0 }: { brat?: Mark; syn?: Mark; firma?: number; now?: "brat" | "syn" | "firma"; at?: number; top?: number; d?: number }) {
  const { f } = useT();
  const p = k(f, at, at + 12, 0, 1);
  const shown = now === "firma" && f < at ? firma - 1 : firma;
  const b: Mark = now === "brat" ? (f >= at ? "x-now" : "") : brat;
  const s: Mark = now === "syn" ? (f >= at ? "x-now" : "") : syn;
  const pulse = now === "firma" && f >= at ? 1 + 0.12 * Math.max(0, 1 - (f - at) / 10) : 1;
  return (
    <In d={d} dy={40}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${pulse})`, transformOrigin: `540px ${top + 50}px` }}>
        <Tally brat={b} syn={s} firma={shown} firmaNow={now === "firma" && f >= at} top={top} p={p} />
      </div>
    </In>
  );
}

const Count = ({ from, to, a, b, fmt = (n: number) => String(n) }: { from: number; to: number; a: number; b: number; fmt?: (n: number) => string }) => {
  const { f } = useT();
  return <>{fmt(Math.round(k(f, a, b, from, to)))}</>;
};

/** Zdjecie pelnoekranowe z Ken Burns na cala scene. */
function KB({ src, from = 1, to = 1.1, pos, gray, dim, d = 0 }: { src: string; from?: number; to?: number; pos?: string; gray?: boolean; dim?: number; d?: number }) {
  const { f, D } = useT();
  if (f < d) return null;
  return (
    <AbsoluteFill style={{ opacity: interpolate(f - d, [0, 10], [0, 1], clamp) }}>
      <Full src={src} scale={interpolate(f, [d, D], [from, to], clamp)} pos={pos} gray={gray} dim={dim} />
    </AbsoluteFill>
  );
}

/** Faza sceny: widoczna od a do b, krotkie wejscie i wyjscie (szybkie ciecie z rozmyciem). */
function Phase({ a, b, children }: { a: number; b: number; children: ReactNode }) {
  const { f } = useT();
  if (f < a || f > b + 4) return null;
  const o = Math.min(a === 0 ? 1 : interpolate(f, [a, a + 3], [0, 1], clamp), interpolate(f, [b, b + 4], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o, filter: f > b ? `blur(${(f - b) * 3}px)` : undefined }}>{children}</AbsoluteFill>;
}

/** Uderzenia kamery (szybki zoom-in i powrot) w scenach przyspieszonych: ulamki dlugosci sceny. */
const PUNCH: Record<number, number[]> = {
  6: [0.35, 0.7],
  9: [0, 0.13, 0.27, 0.42, 0.83],
  10: [0.35, 0.62, 0.82],
  20: [0.15, 0.25, 0.35, 0.5, 0.72],
  22: [0.22, 0.4, 0.5],
  24: [0.45, 0.7],
  26: [0.2, 0.36, 0.56, 0.66, 0.86], // w krotkiej wersji fazy sa w 0.24/0.38/0.55/0.68/0.82 (patrz case 26)
};

/* ---------- sceny ---------- */

function S({ n }: { n: number }) {
  const { f, D, short, id } = useT();
  const at = (x: number) => Math.round(D * x);
  switch (n) {
    case 1: {
      const shake = f < 14 ? Math.sin(f * 2.7) * (14 - f) * 1.6 : 0;
      return (
        <>
          <Sfx at={0} file="impact.mp3" v={0.8} />
          <Sfx at={10} file="whoosh.mp3" v={0.4} />
          <In d={0} blur={30} scale={1.2}>
            <Img src={img("logo-old.png")} style={{ position: "absolute", width: 900, left: 90, top: 760, filter: "blur(26px)", opacity: 0.35 }} />
          </In>
          <In d={0} scale={1.35} dy={0} blur={24}>
            <Center top={720} gap={0}>
              <span style={{ ...shine(200, 900, { letterSpacing: -12 }), transform: `rotate(-2deg) translateX(${shake - 8}px)` }}>po*ebana</span>
            </Center>
          </In>
          <In d={10}>
            <Center top={930} gap={0}>
              <span style={white(84, 600)}>historia bugatti</span>
            </Center>
          </In>
        </>
      );
    }
    case 2: {
      const c = short ? [4, at(0.38), at(0.67)] : [6, 38, 70];
      return (
        <>
          {c.map((x, i) => (
            <Sfx key={i} at={x} file="ui-tick.mp3" v={0.5} />
          ))}
          <Sfx at={at(0.6)} file="whoosh.mp3" v={0.3} />
          <In dy={-30}>
            <Center top={330}>
              <span style={white(64, 600)}>{short ? "historia bugatti" : "pojebana historia bugatti"}</span>
            </Center>
          </In>
          <In d={c[0]} dy={80} origin="220px 760px">
            <Card src="rembrandt.jpg" w={280} h={400} x={220} y={760} rot={-5} />
          </In>
          <In d={c[1]} dy={80} origin="540px 740px">
            <Card src="jean-g1.jpg" w={280} h={400} x={540} y={740} />
          </In>
          <In d={c[2]} dy={80} origin="860px 760px">
            <div style={{ position: "absolute", left: 720, top: 560, width: 280, height: 400, borderRadius: 48, background: "#14181d", boxShadow: "0 0 0 1.5px rgba(255,255,255,0.16)", display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(5deg)" }}>
              <Img src={img("logo-old.png")} style={{ width: 230 }} />
            </div>
          </In>
          <In d={c[0] + 4} dy={30}>
            <div style={{ position: "absolute", top: 990, left: 0, right: 0, display: "flex", justifyContent: "space-around", padding: "0 70px" }}>
              {[["brat", c[0]], ["syn", c[1]], ["firma", c[2]]].map(([l, d]) => (
                <span key={l} style={{ ...soft(40), opacity: f > (d as number) ? 1 : 0 }}>
                  {l}
                </span>
              ))}
            </div>
          </In>
          {short ? null : (
          <Center top={1110} gap={6}>
            <Words text="najlepsze auta" d={at(0.55)} style={white(60, 600)} />
            <span style={{ display: "inline-flex", gap: "0.26em" }}>
              <Words text="obok osobistych" d={at(0.55) + 6} style={white(60, 600)} />
              <In d={at(0.8)} dy={20} style={{ position: "relative", inset: undefined, display: "inline-block", marginLeft: "0.26em" }}>
                <span style={shine(60, 800)}>tragedii</span>
              </In>
            </span>
          </Center>
          )}
          <TallyA d={short ? c[0] + 6 : at(0.85)} top={short ? 1120 : 1320} />
        </>
      );
    }
    case 3:
      return (
        <>
          <Sfx at={0} file="impact.mp3" v={0.3} />
          <KB src="ettore1932.jpg" from={1.18} to={1.04} pos="50% 20%" gray />
          <Years to={1881} d={10} />
          <Center top={1280} gap={8}>
            <Words text="początek xx wieku" d={4} style={soft(44)} />
          </Center>
          <In d={at(0.45)}>
            <Center top={1340} gap={8}>
              <span style={shine(120, 800)}>ettore bugatti</span>
            </Center>
          </In>
          <In d={at(0.7)}>
            <Center top={1490}>
              <span style={white(48, 500, { opacity: 0.7 })}>z artystycznej rodziny</span>
            </Center>
          </In>
        </>
      );
    case 4:
      return (
        <>
          <Sfx at={at(0.4)} file="whoosh.mp3" v={0.45} />
          <In d={0} dy={0} scale={1.25} blur={24}>
            <Center top={430} gap={0}>
              <MaskText text="rzeźby" src="type35c-1927.jpg" size={260} />
            </Center>
          </In>
          <In d={at(0.55)}>
            <Center top={720}>
              <span style={white(110, 700)}>na kołach</span>
            </Center>
          </In>
          <In d={at(0.35)} dy={160} origin="540px 1180px">
            <Card src="ettore1903.jpg" w={820} h={538} x={540} y={1180} ry={k(f, at(0.35), D, -14, -4)} />
            <div style={{ position: "absolute", top: 1470, left: 170 }}>
              <span style={soft(34)}>ettore za kierownicą, wiedeń 1903</span>
            </div>
          </In>
        </>
      );
    case 5: {
      const typed = "molsheim".slice(0, Math.max(0, Math.floor((f - at(0.4)) / 2.5)));
      return (
        <>
          <Sfx at={4} file="tick.mp3" v={0.35} />
          <Sfx at={at(0.4)} file="ui-tick.mp3" v={0.3} />
          <Years from={1881} to={1909} d={4} len={26} />
          <In d={2} dy={70} origin="540px 760px">
            <Card src="race-g1.jpg" w={860} h={556} x={540} y={760} />
          </In>
          <In d={4} dy={30}>
            <Center top={1110} gap={4}>
              <span style={{ ...shine(220, 800), fontVariantNumeric: "tabular-nums" }}>
                <Count from={1881} to={1909} a={4} b={30} />
              </span>
            </Center>
          </In>
          <Center top={1350} gap={4}>
            <span style={white(80, 600)}>
              {typed}
              <span style={{ opacity: f % 16 < 8 ? 0.8 : 0 }}>|</span>
            </span>
          </Center>
          <In d={at(0.65)}>
            <Center top={1460}>
              <span style={soft(40)}>alzacja · własna fabryka · wyścigi</span>
            </Center>
          </In>
        </>
      );
    }
    case 6: {
      const c = [4, 12, 20, 28];
      const b1 = at(0.35);
      const b2 = at(0.7);
      return (
        <>
          {c.map((x, i) => (
            <Sfx key={i} at={x} file="ui-tick.mp3" v={0.45} />
          ))}
          <Sfx at={at(0.4)} file="tick.mp3" v={0.35} />
          <Sfx at={b1} file="whoosh.mp3" v={0.35} />
          <Sfx at={b2} file="whoosh.mp3" v={0.35} />
          <Phase a={0} b={b1}>
            <KB src="type35c-1927.jpg" from={1.05} to={1.2} pos="35% 50%" dim={0.35} gray />
          </Phase>
          <Phase a={b1} b={b2}>
            <KB src="race-bugatti.jpg" from={1.25} to={1.1} pos="50% 50%" dim={0.4} gray d={b1} />
          </Phase>
          <Phase a={b2} b={D + 20}>
            <KB src="race-rcd.jpg" from={1.1} to={1.25} pos="50% 40%" dim={0.4} gray d={b2} />
          </Phase>
          <In d={c[0]} dy={90} origin="250px 700px">
            <Card src="race-g2.jpg" w={300} h={380} x={250} y={700} rot={-8} />
          </In>
          <In d={c[1]} dy={90} origin="790px 620px">
            <Card src="race-g3.jpg" w={360} h={270} x={790} y={620} rot={6} />
          </In>
          <In d={c[2]} dy={90} origin="560px 930px">
            <Card src="race-rcd.jpg" w={330} h={330} x={560} y={930} rot={-2} />
          </In>
          <In d={c[3]} dy={90} origin="800px 1000px">
            <Card src="race-bugatti.jpg" w={420} h={272} x={800} y={1000} rot={7} />
          </In>
          <In d={at(0.3)}>
            <Center top={1210} gap={4}>
              <span style={white(64, 600)}>type 35</span>
            </Center>
          </In>
          <In d={at(0.4)} dy={20}>
            <Center top={1280} gap={4}>
              <span style={{ ...shine(200, 800), fontVariantNumeric: "tabular-nums" }}>
                <Count from={0} to={2000} a={at(0.4)} b={at(0.7)} />+
              </span>
            </Center>
          </In>
          <In d={at(0.6)}>
            <Center top={1500}>
              <span style={soft(40)}>wygranych wyścigów · według bugatti</span>
            </Center>
          </In>
        </>
      );
    }
    case 7: {
      const dimBg = k(f, 0, 24, 0.6, 0.1);
      return (
        <>
          <Sfx at={0} file="drone.mp3" v={0.5} />
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 32%)", opacity: k(f, 6, 30, 0, 1) }} />
          <Card src="race-rcd.jpg" w={300} h={300} x={180} y={600} rot={-6} o={dimBg} gray />
          <Card src="race-g3.jpg" w={320} h={240} x={900} y={700} rot={6} o={dimBg} gray />
          <In d={8} dy={0} scale={0.9} blur={20} origin="540px 780px">
            <Card src="rembrandt.jpg" w={420} h={600} x={540} y={780} gray />
          </In>
          <Center top={1170} gap={4}>
            <Words text="ale w cieniu sukcesów" d={2} style={white(66, 600)} />
          </Center>
          <Center top={1250} gap={4}>
            <span style={{ display: "inline-flex", alignItems: "baseline", gap: "0.3em" }}>
              <Words text="rośnie" d={at(0.55)} style={white(66, 600)} />
              <span style={{ display: "inline-block", marginLeft: "0.3em", opacity: f >= at(0.68) ? 1 : 0, transform: `scale(${f >= at(0.68) ? 1 + 0.4 * (1 - sp(f, at(0.68))) : 1})`, filter: f >= at(0.68) && sp(f, at(0.68)) < 0.97 ? `blur(${(1 - sp(f, at(0.68))) * 14}px)` : undefined }}>
                <span style={shine(110, 800)}>dramat</span>
              </span>
            </span>
          </Center>
        </>
      );
    }
    case 8: {
      const c = [at(0.4), at(0.52), at(0.64)];
      return (
        <>
          {c.map((x, i) => (
            <Sfx key={i} at={x} file="ui-tick.mp3" v={0.45} />
          ))}
          <KB src="rembrandt-zoo.jpg" from={1.02} to={1.14} pos="40% 50%" gray dim={0.2} />
          <In d={2}>
            <Center top={300} gap={6}>
              <span style={soft(44)}>młodszy brat</span>
              <span style={shine(110, 800)}>rembrandt</span>
            </Center>
          </In>
          <In d={c[0]} dy={100} origin="300px 1090px">
            <Card src="panthere.jpg" w={420} h={300} x={300} y={1090} rot={-6} />
          </In>
          <In d={c[1]} dy={100} origin="780px 1010px">
            <Card src="sothebys.jpg" w={280} h={354} x={780} y={1010} rot={5} />
          </In>
          <In d={c[2]} dy={100} origin="600px 1280px">
            <Card src="rembrandt-g1.jpg" w={260} h={290} x={600} y={1280} rot={-1} />
          </In>
          <In d={c[0]}>
            <Center top={1460}>
              <span style={soft(38)}>rzeźbiarz · całe dnie w zoo</span>
            </Center>
          </In>
        </>
      );
    }
    case 9: {
      // faza A: trzy wielkie slowa jedno po drugim (wojna / brak kasy / depresja), faza B: portret i gaz
      const w = [0, at(0.13), at(0.27)];
      const B = at(0.42);
      const g = k(f, B, D, 0.4, 1);
      return (
        <>
          <Sfx at={0} file="drone.mp3" v={0.45} />
          {w.map((x, i) => (
            <Sfx key={i} at={x} file="thud.mp3" v={0.45} />
          ))}
          <Sfx at={at(0.83)} file="impact.mp3" v={0.7} />
          <Phase a={0} b={B}>
            <KB src="rembrandt-zoo.jpg" from={1.1} to={1.3} pos="40% 50%" gray dim={0.55} />
            {["wojna", "brak kasy", "depresja"].map((t, i) => (
              <Phase key={t} a={w[i]} b={i < 2 ? w[i + 1] : B}>
                <In d={w[i]} scale={1.5} dy={0} blur={26}>
                  <Center top={820}>
                    <span style={shine(i === 1 ? 170 : 200, 900)}>{t}</span>
                  </Center>
                </In>
              </Phase>
            ))}
          </Phase>
          <Phase a={B} b={D + 20}>
            <Years from={1909} to={1916} d={B} len={10} />
            <In d={B} dy={30} origin="540px 760px">
              <div style={{ position: "absolute", inset: 0, filter: `grayscale(${g}) brightness(${k(f, at(0.6), D, 1, 0.55)})` }}>
                <Card src="rembrandt.jpg" w={460} h={726} x={540} y={760} />
              </div>
            </In>
            <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(11,13,16,0) 30%, rgba(11,13,16,0.9) 70%)", opacity: k(f, B, at(0.7), 0.3, 1) }} />
            <In d={at(0.55)}>
              <Center top={1200} gap={4}>
                <span style={white(70, 600)}>
                  styczeń 1916 · <span style={shine(70, 700)}>{short ? "odchodzi" : "gaz w pracowni"}</span>
                </span>
              </Center>
            </In>
            <TallyA d={at(0.6)} now="brat" at={at(0.83)} />
          </Phase>
        </>
      );
    }
    case 10: {
      const A = at(0.35);
      const z = k(f, at(0.6), at(0.8), 1, 1.1);
      return (
        <>
          <Sfx at={A} file="whoosh.mp3" v={0.45} />
          <Sfx at={at(0.62)} file="chime.mp3" v={0.5} />
          {/* faza A: rzezba brata na caly ekran */}
          <Phase a={0} b={A}>
            <KB src="sothebys.jpg" from={1.35} to={1.1} pos="50% 55%" gray dim={0.2} />
            <In d={4}>
              <Center top={1250} gap={4}>
                <span style={soft(44)}>brązowy słoń</span>
                <span style={shine(110, 800)}>rzeźba brata</span>
              </Center>
            </In>
          </Phase>
          {f >= A - 2 ? (
          <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "775px 775px" }}>
            <In d={A} dx={-700} dy={0} scale={1} blur={20}>
              <Cut src="old-car-nobg.png" w={1060} x={560} y={720} glow={0.3} />
            </In>
            <In d={at(0.6)} scale={0.6} dy={0} origin="775px 775px">
              <div style={{ position: "absolute", left: 700, top: 700, width: 150, height: 150, borderRadius: 75, boxShadow: "0 0 0 3px rgba(255,255,255,0.8), 0 0 40px rgba(255,255,255,0.4)" }} />
              <div style={{ position: "absolute", left: 774, top: 597, width: 3, height: 105, background: "rgba(255,255,255,0.6)" }} />
            </In>
            <In d={at(0.62)} dy={60} origin="800px 420px">
              <Card src="sothebys.jpg" w={280} h={354} x={800} y={420} r={140} />
            </In>
          </AbsoluteFill>
          ) : null}
          <In d={at(0.45)}>
            <Center top={1300} gap={4}>
              <span style={soft(44)}>słoń brata na korku chłodnicy</span>
            </Center>
          </In>
          <In d={at(0.82)} scale={1.3} dy={0}>
            <Center top={1360} gap={4}>
              <span style={shine(150, 800)}>royale</span>
            </Center>
          </In>
        </>
      );
    }
    case 11: {
      const fall = interpolate(f, [at(0.45), D], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
      return (
        <>
          <Sfx at={at(0.45)} file="thud.mp3" v={0.7} />
          <In d={0} dy={60}>
            <Card src="royale-sc.jpg" w={600} h={338} x={720} y={480} rot={4} o={0.4} blur={6} />
          </In>
          <In d={0} dy={60} origin="540px 830px">
            <div style={{ position: "absolute", inset: 0, transform: `translateY(${fall * 260}px) rotate(${-3 - fall * 14}deg)`, transformOrigin: "540px 830px", opacity: 1 - fall * 0.6 }}>
              <Card src="royale-wiki.jpg" w={820} h={488} x={540} y={830} ry={10} />
            </div>
          </In>
          <In d={4}>
            <Center top={1180} gap={4}>
              <span style={soft(44)}>wielki kryzys</span>
            </Center>
          </In>
          <In d={at(0.3)} dy={0} scale={1.4} blur={20}>
            <Center top={1240} gap={4}>
              <span style={shine(220, 900)}>klapa</span>
            </Center>
          </In>
          <In d={at(0.65)}>
            <Center top={1500}>
              <span style={soft(38)}>ale na torach dalej wygrywa</span>
            </Center>
          </In>
        </>
      );
    }
    case 12:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.4} />
          <KB src="jean-scd.jpg" from={1.2} to={1.06} pos="30% 40%" gray />
          <Years from={1929} to={1932} d={6} />
          <In d={at(0.2)}>
            <Center top={1270} gap={6}>
              <span style={soft(44)}>syn · następca</span>
            </Center>
          </In>
          <In d={at(0.3)} scale={1.1}>
            <Center top={1330} gap={6}>
              <span style={shine(120, 800)}>jean bugatti</span>
            </Center>
          </In>
          <In d={at(0.65)}>
            <Center top={1480}>
              <span style={white(46, 500, { opacity: 0.8 })}>miał przejąć całe imperium</span>
            </Center>
          </In>
        </>
      );
    case 13: {
      const len = 700;
      const draw = k(f, at(0.5), at(0.85), len, 0);
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.35} />
          <Sfx at={at(0.5)} file="tick.mp3" v={0.3} />
          <In d={0} dx={-500} dy={0} scale={1}>
            <Cut src="atlantic-side-nobg.png" w={1000} y={430} glow={0.4} reflect={false} />
          </In>
          <In d={10} dx={500} dy={0} scale={1}>
            <Cut src="atlantic-side2-nobg.png" w={1000} y={850} glow={0.4} />
          </In>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d="M 180 1000 C 330 870, 560 860, 700 930" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={draw} style={{ filter: "drop-shadow(0 0 14px #fff)", opacity: f > at(0.5) ? 1 : 0 }} />
          </svg>
          <In d={at(0.15)} scale={1.1}>
            <Center top={1300} gap={4}>
              <span style={shine(110, 800)}>type 57 sc atlantic</span>
            </Center>
          </In>
          <In d={at(0.55)}>
            <Center top={1430}>
              <span style={soft(44)}>nit przez środek karoserii</span>
            </Center>
          </In>
        </>
      );
    }
    case 14:
      return (
        <>
          <Sfx at={4} file="ui-tick.mp3" v={0.45} />
          <Sfx at={at(0.35)} file="ui-tick.mp3" v={0.45} />
          <Sfx at={at(0.8)} file="tick.mp3" v={0.3} />
          <AbsoluteFill style={{ opacity: k(f, 0, D, 0.1, 0.35) }}>
            <Img src={img("track-nobg.png")} style={{ position: "absolute", width: 1400, left: -160, top: 700, filter: "grayscale(1)", transform: `translateY(${k(f, 0, D, 60, -40)}px)` }} />
          </AbsoluteFill>
          <Years from={1937} to={1939} d={at(0.78)} len={10} />
          <In d={4} dy={90} origin="500px 620px">
            <Card src="jean-g3.jpg" w={760} h={428} x={500} y={620} rot={-3} />
          </In>
          <In d={at(0.35)} dy={90} origin="720px 960px">
            <Card src="jean-g2.jpg" w={460} h={344} x={720} y={960} rot={4} />
          </In>
          <In d={at(0.3)}>
            <Center top={1220} gap={4}>
              <span style={white(66, 600)}>24h le mans</span>
            </Center>
          </In>
          <Center top={1300} gap={4}>
            <span style={{ display: "inline-flex", gap: "0.3em" }}>
              <span style={{ ...shine(140, 800), opacity: f >= at(0.6) ? 1 : 0 }}>1937</span>
              <span style={{ ...shine(140, 800), opacity: f >= at(0.8) ? 1 : 0, filter: f >= at(0.8) && f < at(0.8) + 8 ? `blur(${(at(0.8) + 8 - f) * 2}px)` : undefined }}>· 1939</span>
            </span>
          </Center>
        </>
      );
    case 15: {
      // syn -> droga (zdjecie, jazda do przodu) -> auto -> rower wjezdza z prawej
      const road = at(0.3);
      const bike = at(0.68);
      const drive = k(f, road, D, 1.0, 1.35);
      return (
        <>
          <Sfx at={0} file="impact.mp3" v={0.3} />
          <Sfx at={road} file="whoosh.mp3" v={0.45} />
          <Sfx at={bike} file="whoosh.mp3" v={0.5} />
          <Sfx at={bike + 6} file="ui-tick.mp3" v={0.5} />
          {/* 1: syn i data */}
          <AbsoluteFill style={{ opacity: k(f, road - 6, road + 4, 1, 0) }}>
            <In d={0} dy={70} origin="540px 720px">
              <Card src="jean-g1.jpg" w={460} h={654} x={540} y={720} gray />
            </In>
            <In d={6}>
              <Center top={1130} gap={4}>
                <span style={{ ...shine(150, 800), fontVariantNumeric: "tabular-nums" }}>11.08.1939</span>
                <span style={soft(44)}>jean testuje wyścigówkę</span>
              </Center>
            </In>
          </AbsoluteFill>
          {/* 2: droga, kamera jedzie do przodu */}
          {f >= road - 4 ? (
            <AbsoluteFill style={{ opacity: k(f, road - 4, road + 6, 0, 1) }}>
              <AbsoluteFill style={{ transform: `scale(${drive})`, transformOrigin: "50% 42%" }}>
                <Img src={img("road.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.1) brightness(0.8)" }} />
              </AbsoluteFill>
              <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(11,13,16,0.7) 0%, rgba(11,13,16,0) 30%, rgba(11,13,16,0) 50%, rgba(11,13,16,0.95) 82%)` }} />
              <div style={{ position: "absolute", right: 30, top: 1700 }}>
                <span style={soft(20, { opacity: 0.6 })}>fot. droga: wikimedia commons, cc by-sa 4.0</span>
              </div>
            </AbsoluteFill>
          ) : null}
          <In d={road + 4} dy={260} scale={0.7} blur={10} origin="540px 1100px">
            <div style={{ position: "absolute", inset: 0, transform: `translateX(${k(f, bike, D, 0, -60)}px)`, filter: "grayscale(0.85)" }}>
              <Cut src="type57-png.png" w={820} y={980} glow={0.25} reflect={false} />
            </div>
          </In>
          <In d={road + 10}>
            <Center top={1410}>
              <span style={white(50, 600)}>zamknięta droga pod fabryką</span>
            </Center>
          </In>
          <In d={bike} dx={700} dy={0} scale={1} blur={24}>
            <div style={{ position: "absolute", left: 470, top: 640, width: 580, transform: `rotate(${k(f, bike, bike + 20, 6, 0)}deg)` }}>
              <div style={{ position: "absolute", inset: "-10%", background: "radial-gradient(ellipse at center, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 62%)", filter: "blur(20px)" }} />
              <Img src={img("bike-nobg.png")} style={{ position: "relative", width: "100%", filter: "grayscale(1) contrast(1.2) drop-shadow(0 0 3px rgba(255,255,255,0.9)) drop-shadow(0 20px 40px rgba(0,0,0,0.7))" }} />
            </div>
          </In>
          <In d={bike + 4} scale={1.2} dy={0}>
            <Center top={1475}>
              <span style={shine(80, 800)}>pijany rowerzysta</span>
            </Center>
          </In>
        </>
      );
    }
    case 16: {
      // skret -> uderzenie (blysk, shake) -> czern -> rip
      const hit = at(0.32);
      const rip = at(0.52);
      const swerve = interpolate(f, [0, hit], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
      const shake = f >= hit && f < hit + 14 ? Math.sin(f * 3.1) * (hit + 14 - f) * 2.2 : 0;
      return (
        <>
          <Sfx at={4} file="whoosh.mp3" v={0.5} />
          <Sfx at={hit} file="impact.mp3" v={0.9} />
          <Sfx at={rip} file="drone.mp3" v={0.4} />
          <Sfx at={at(0.8)} file="thud.mp3" v={0.6} />
          {/* droga i auto, ktore zjezdza z linii */}
          <AbsoluteFill style={{ opacity: k(f, hit + 2, hit + 10, 1, 0), transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
            <AbsoluteFill style={{ transform: `scale(${1.35 + swerve * 0.15}) rotate(${swerve * -4}deg)`, transformOrigin: "50% 42%" }}>
              <Img src={img("road.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `grayscale(1) contrast(1.1) brightness(0.8) blur(${swerve * 6}px)` }} />
            </AbsoluteFill>
            <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(11,13,16,0.7) 0%, rgba(11,13,16,0) 30%, rgba(11,13,16,0) 50%, rgba(11,13,16,0.95) 82%)` }} />
            <div style={{ position: "absolute", inset: 0, transform: `translate(${-60 - swerve * 420}px, ${swerve * 120}px) rotate(${-swerve * 28}deg)`, transformOrigin: "540px 1050px", filter: "grayscale(0.85)" }}>
              <Cut src="type57-png.png" w={820} y={980} glow={0.25} reflect={false} />
            </div>
            <div style={{ position: "absolute", left: 470 + swerve * 200, top: 640, width: 580, opacity: 1 - swerve * 0.7 }}>
              <div style={{ position: "absolute", inset: "-10%", background: "radial-gradient(ellipse at center, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 62%)", filter: "blur(20px)" }} />
              <Img src={img("bike-nobg.png")} style={{ position: "relative", width: "100%", filter: "grayscale(1) contrast(1.2) drop-shadow(0 0 3px rgba(255,255,255,0.9))" }} />
            </div>
            <Center top={1440}>
              <Words text="traci panowanie" d={2} style={white(66, 600)} />
            </Center>
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "#fff", opacity: f >= hit ? k(f, hit, hit + 8, 0.85, 0) : 0 }} />
          {/* rip */}
          <In d={rip - 6} dy={40} origin="540px 700px">
            <div style={{ position: "absolute", inset: 0, filter: `grayscale(1) brightness(${k(f, rip, D, 1, 0.7)})` }}>
              <Card src="jean-g1.jpg" w={420} h={597} x={540} y={680} />
            </div>
          </In>
          <In d={rip + 4} dy={0} scale={1.4} blur={26}>
            <Center top={1000} gap={0}>
              <span style={shine(220, 900, { letterSpacing: 10 })}>rip</span>
            </Center>
          </In>
          <In d={rip + 14}>
            <Center top={1240} gap={6}>
              <span style={white(54, 600)}>jean bugatti · 1909–1939</span>
              <span style={soft(44)}>miał 30 lat</span>
            </Center>
          </In>
          <TallyA d={at(0.7)} brat="x" now="syn" at={at(0.8)} top={1440} />
        </>
      );
    }
    case 17:
      return (
        <>
          <Sfx at={0} file="drone.mp3" v={0.45} />
          <Sfx at={at(0.78)} file="thud.mp3" v={0.6} />
          <KB src="ettore1932.jpg" from={1.0} to={1.08} pos="50% 20%" gray dim={0.45} />
          <Years from={1939} to={1947} d={at(0.6)} />
          <In d={4}>
            <Center top={1150} gap={4}>
              <span style={soft(44)}>trzy tygodnie później wojna</span>
            </Center>
          </In>
          <In d={at(0.55)}>
            <Center top={1230} gap={4}>
              <span style={white(70, 600)}>ettore umiera w 1947</span>
            </Center>
          </In>
          <TallyA d={at(0.3)} brat="x" syn="x" firma={1} now="firma" at={at(0.78)} />
        </>
      );
    case 18: {
      const sh = k(f, at(0.4), at(0.75), 1, 0.15);
      return (
        <>
          <Sfx at={at(0.5)} file="whoosh.mp3" v={0.4} />
          <Sfx at={at(0.55)} file="chime.mp3" v={0.35} />
          <Sfx at={at(0.75)} file="thud.mp3" v={0.7} />
          <Years from={1947} to={1963} d={at(0.4)} />
          <In d={0}>
            <Img src={img("logo-old.png")} style={{ position: "absolute", width: 700, left: 190, top: 640, transform: `scale(${sh})`, opacity: k(f, at(0.4), at(0.75), 1, 0), filter: `grayscale(${1 - sh})` }} />
          </In>
          <In d={4}>
            <Center top={1160} gap={4}>
              <span style={white(66, 600)}>firma dryfuje</span>
            </Center>
          </In>
          <In d={at(0.5)} scale={0.6} dy={0} blur={24}>
            <Img src={img("hispano-logo.png")} style={{ position: "absolute", width: 900, left: 90, top: 560, filter: "drop-shadow(0 0 30px rgba(255,255,255,0.25))" }} />
          </In>
          <TallyA d={at(0.3)} brat="x" syn="x" firma={2} now="firma" at={at(0.75)} />
        </>
      );
    }
    case 19:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.4} />
          <KB src="eb110-artcurial.jpg" from={1.15} to={1.02} d={at(0.15)} />
          <Years from={1963} to={1991} d={4} len={22} />
          <In d={at(0.45)} dx={-200} dy={0} origin="300px 900px">
            <Card src="artioli.jpg" w={380} h={676} x={300} y={900} rot={-4} />
          </In>
          <In d={at(0.35)}>
            <Center top={1320} gap={4}>
              <span style={soft(44)}>włoski przedsiębiorca</span>
            </Center>
          </In>
          <In d={at(0.5)} scale={1.1}>
            <Center top={1380} gap={4}>
              <span style={shine(110, 800)}>romano artioli</span>
            </Center>
          </In>
        </>
      );
    case 20: {
      const l = [at(0.15), at(0.25), at(0.35)];
      const dead = k(f, at(0.62), at(0.8), 0, 1);
      return (
        <>
          {l.map((x, i) => (
            <Sfx key={i} at={x} file="ui-tick.mp3" v={0.45} />
          ))}
          <Sfx at={at(0.8)} file="impact.mp3" v={0.75} />
          <In d={0} dx={600} dy={0} scale={1}>
            <div style={{ position: "absolute", inset: 0, filter: `grayscale(${dead}) brightness(${1 - dead * 0.5})` }}>
              <Cut src="eb110-png.png" w={1000} y={620} glow={0.3 * (1 - dead)} />
            </div>
          </In>
          <In d={6} dy={60}>
            <Card src="eb110-g1.jpg" w={250} h={314} x={850} y={420} rot={6} o={1 - dead * 0.6} />
          </In>
          <In d={l[0]} dx={-40} dy={0}>
            <Label x={70} y={560}>karbon</Label>
          </In>
          <In d={l[1]} dx={-40} dy={0}>
            <Label x={120} y={1060}>4×4</Label>
          </In>
          <In d={l[2]} dx={40} dy={0}>
            <Label x={70} y={960} align="right">
              4 turbo
            </Label>
          </In>
          <Phase a={at(0.5)} b={at(0.68)}>
            <AbsoluteFill style={{ background: "rgba(11,13,16,0.75)" }} />
            <In d={at(0.5)} scale={1.5} dy={0} blur={26}>
              <Center top={820}>
                <span style={shine(200, 900)}>kryzys</span>
              </Center>
            </In>
          </Phase>
          <In d={at(0.68)}>
            <Center top={1160} gap={0}>
              <span style={soft(44)}>bankructwo</span>
            </Center>
          </In>
          <In d={at(0.72)} scale={1.5} dy={0} blur={24}>
            <Center top={1210} gap={0}>
              <span style={{ ...shine(170, 800), fontVariantNumeric: "tabular-nums" }}>1995</span>
            </Center>
          </In>
          <TallyA d={at(0.6)} brat="x" syn="x" firma={3} now="firma" at={at(0.8)} />
        </>
      );
    }
    case 21: {
      const out = k(f, 14, 40, 0, 1);
      return (
        <>
          <Sfx at={14} file="chime.mp3" v={0.5} />
          <Years from={1995} to={1998} d={4} />
          <In d={0} scale={0.7} dy={0}>
            <Img src={img("vw-logo.png")} style={{ position: "absolute", width: 420, left: 330 - out * 210, top: 560 }} />
          </In>
          <AbsoluteFill style={{ opacity: out }}>
            <Img src={img("logo-new.png")} style={{ position: "absolute", width: 380, left: 340 + out * 260, top: 640, filter: "invert(1) drop-shadow(0 0 30px rgba(255,255,255,0.3))" }} />
            <div style={{ position: "absolute", left: 530, top: 760, width: 60 * out, height: 2, background: "rgba(255,255,255,0.5)" }} />
          </AbsoluteFill>
          <In d={4}>
            <Center top={1150} gap={4}>
              <span style={soft(44)}>trzy lata później</span>
            </Center>
          </In>
          <In d={12} scale={1.1}>
            <Center top={1210} gap={4}>
              <span style={shine(130, 800)}>volkswagen</span>
            </Center>
          </In>
        </>
      );
    }
    case 22:
      return (
        <>
          <Sfx at={at(0.42)} file="tick.mp3" v={0.35} />
          <Years from={1998} to={2005} d={4} />
          <In d={at(0.08)} dx={700} dy={0} scale={1} blur={24}>
            <Cut src="veyron-nobg.png" w={900} y={780} glow={0.35} />
          </In>
          <In d={at(0.22)} scale={0.8} dy={0} origin="320px 520px">
            <Img src={img("chiron-meshy.png")} style={{ position: "absolute", width: 560, left: 40, top: 370, opacity: 0.85, transform: `rotate(${k(f, at(0.22), D, -14, 2)}deg)` }} />
          </In>
          <In d={at(0.28)}>
            <span style={{ position: "absolute", left: 620, top: 480, ...shine(110, 800) }}>w16</span>
          </In>
          <In d={at(0.4)}>
            <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 70 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 330 }}>
                <span style={{ ...shine(140, 800), fontVariantNumeric: "tabular-nums" }}>
                  <Count from={0} to={1001} a={at(0.4)} b={at(0.55)} />
                </span>
                <span style={soft(40)}>km</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 260, opacity: f >= at(0.5) ? 1 : 0 }}>
                <span style={{ ...shine(140, 800), fontVariantNumeric: "tabular-nums" }}>
                  <Count from={0} to={407} a={at(0.5)} b={at(0.65)} />
                </span>
                <span style={soft(40)}>km/h</span>
              </div>
            </div>
          </In>
        </>
      );
    case 23: {
      // stos kasy: banknoty spadaja jeden po drugim i ukladaja sie w stos
      const N = 16;
      const first = 6;
      const every = Math.max(3, Math.floor((at(0.7) - first) / N));
      const bills = Array.from({ length: N }, (_, i) => first + i * every);
      return (
        <>
          {bills.map((x, i) => (
            <Sfx key={i} at={x + 7} file={i % 4 === 3 ? "coin.mp3" : "ui-tick.mp3"} v={i % 4 === 3 ? 0.35 : 0.3} len={12} />
          ))}
          <Sfx at={at(0.78)} file="ching.mp3" v={0.5} />
          <In d={0} dy={-40}>
            <div style={{ position: "absolute", left: 40, top: 300, width: 460, opacity: 0.85 }}>
              <Img src={img("veyron-nobg.png")} style={{ width: "100%", filter: "brightness(1.15)" }} />
            </div>
          </In>
          <In d={2}>
            <div style={{ position: "absolute", left: 540, top: 370 }}>
              <span style={soft(40)}>vw do każdego</span>
              <br />
              <span style={white(56, 700)}>veyrona</span>
            </div>
          </In>
          {bills.map((x, i) => {
            const t = f - x;
            if (t < 0) return null;
            const s = spring({ frame: t, fps: FPS, config: { damping: 16, stiffness: 180, mass: 0.6 } });
            const restY = 1080 - i * 26;
            const y = interpolate(s, [0, 1], [restY - 700, restY]);
            const rot = ((i * 37) % 11) - 5;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 540 - 300 + ((i * 53) % 21) - 10,
                  top: y,
                  width: 600,
                  height: 140,
                  borderRadius: 18,
                  transform: `rotate(${rot * (1 - s * 0.6)}deg)`,
                  background: "linear-gradient(180deg, rgba(236,242,248,0.95) 0%, rgba(160,172,186,0.95) 100%)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9), inset 0 0 0 2px rgba(255,255,255,0.4), 0 18px 30px rgba(0,0,0,0.55)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0 34px",
                  opacity: interpolate(t, [0, 3], [0, 1], clamp),
                }}
              >
                <span style={base(64, 800, { color: "#1b2027" })}>€</span>
                <div style={{ width: 90, height: 90, borderRadius: 45, border: "3px solid rgba(27,32,39,0.35)" }} />
                <span style={base(64, 800, { color: "#1b2027" })}>500</span>
              </div>
            );
          })}
          <In d={at(0.45)}>
            <Center top={1300} gap={4}>
              <span style={soft(40)}>według doniesień</span>
            </Center>
          </In>
          <In d={at(0.6)} scale={1.3} dy={0}>
            <Center top={1350} gap={4}>
              <span style={shine(130, 800)}>−kilka mln €</span>
            </Center>
          </In>
          <In d={at(0.75)}>
            <Center top={1500} gap={4}>
              <span style={white(50, 600)}>dopłaty do każdej sztuki</span>
            </Center>
          </In>
        </>
      );
    }
    case 24: {
      const p = k(f, at(0.5), at(0.85), 0, 0.98);
      return (
        <>
          <Sfx at={at(0.45)} file="flyby.mp3" v={0.55} />
          <Years from={2005} to={2016} d={2} len={14} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const speed = f > at(0.45) ? 60 : 14;
            const x = ((f * speed + i * 230) % 1600) - 400;
            return <div key={i} style={{ position: "absolute", left: 1080 - x, top: 520 + i * 60, width: 500 - i * 40, height: 3, background: "linear-gradient(90deg, rgba(255,255,255,0.45), rgba(255,255,255,0))", filter: "blur(2px)", opacity: k(f, 0, 12, 0, 1) }} />;
          })}
          <In d={0} dx={-700} dy={0} scale={1} blur={24}>
            <Cut src="chiron-webp.png" w={900} x={600} y={540} glow={0.45} />
          </In>
          <In d={at(0.45)} scale={0.8} dy={0} origin="540px 1180px">
            <div style={{ position: "absolute", left: 180, top: 820, transform: "scale(0.8)" }}>
              <Gauge p={p} value={String(Math.round((p / 0.98) * 490))} unit="km/h" />
            </div>
          </In>
          <In d={at(0.15)} style={{ opacity: k(f, at(0.62), at(0.7), 1, 0) }}>
            <Center top={1490}>
              <span style={white(60, 600)}>czejron · 2016</span>
            </Center>
          </In>
          <In d={at(0.7)}>
            <Center top={1490}>
              <span style={white(60, 600)}>
                pierwsze <span style={shine(60, 800)}>300 mph</span> · 2019
              </span>
            </Center>
          </In>
        </>
      );
    }
    case 25:
      return (
        <>
          <Sfx at={at(0.35)} file="whoosh.mp3" v={0.4} />
          <Sfx at={at(0.7)} file="ui-tick.mp3" v={0.45} />
          <Years from={2016} to={2021} d={4} />
          <In d={2}>
            <Center top={760} gap={4}>
              <Words text="kolejny przełom" d={2} style={white(70, 600)} />
            </Center>
          </In>
          <In d={at(0.35)} scale={0.8} dy={0} blur={20}>
            <Img src={img("rimac-logo.png")} style={{ position: "absolute", width: 560, left: 260, top: 360, filter: "drop-shadow(0 0 24px rgba(255,255,255,0.3))" }} />
          </In>
          <In d={at(0.65)} dy={90} origin="540px 830px">
            <Card src="mate-g1.jpg" w={540} h={540} x={540} y={830} />
          </In>
          <In d={at(0.35)} scale={1.15}>
            <Center top={1150} gap={4}>
              <span style={shine(120, 800)}>bugatti × rimac</span>
            </Center>
          </In>
          <In d={at(0.75)}>
            <Center top={1300} gap={4}>
              <span style={soft(44)}>ster przejmuje mate rimac</span>
            </Center>
          </In>
        </>
      );
    case 26: {
      // szybkie fazy co ~2 s: elektryk? -> tourbillon -> v16 -> 1800 km -> zegary -> 4 mln
      const strike = k(f, at(0.13), at(0.18), 0, 1);
      const ph = short ? [0, at(0.24), at(0.38), at(0.55), at(0.68), at(0.82), D + 20] : [0, at(0.2), at(0.36), at(0.56), at(0.66), at(0.86), D + 20];
      const big = (t: string, d: number, sub?: string) => (
        <>
          <In d={d} scale={1.5} dy={0} blur={26}>
            <Center top={760} gap={0}>
              <span style={shine(230, 900)}>{t}</span>
            </Center>
          </In>
          {sub ? (
            <In d={d + 6}>
              <Center top={1020}>
                <span style={white(56, 600)}>{sub}</span>
              </Center>
            </In>
          ) : null}
        </>
      );
      const hand = (len: number, deg: number, w: number) => (
        <line x1={0} y1={0} x2={len * Math.sin((deg * Math.PI) / 180)} y2={-len * Math.cos((deg * Math.PI) / 180)} stroke="#fff" strokeWidth={w} strokeLinecap="round" />
      );
      return (
        <>
          {ph.slice(1, 6).map((x, i) => (
            <Sfx key={i} at={x} file={i === 0 ? "impact.mp3" : "whoosh.mp3"} v={i === 0 ? 0.5 : 0.4} />
          ))}
          <Sfx at={ph[5] + 4} file="ching.mp3" v={0.5} />
          <Phase a={ph[0]} b={ph[1]}>
            <In d={2} scale={1.1}>
              <Center top={820} gap={0}>
                <span style={{ position: "relative" }}>
                  <span style={white(100, 700)}>cichy elektryk?</span>
                  <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 9, borderRadius: 5, background: RED, transform: `scaleX(${strike})`, transformOrigin: "left", boxShadow: `0 0 18px ${RED}` }} />
                </span>
              </Center>
            </In>
          </Phase>
          <Phase a={ph[1]} b={ph[2]}>
            <KB src="tourbillon-webp.jpg" from={1.3} to={1.1} pos="45% 70%" dim={0.2} d={ph[1]} />
            <Years from={2021} to={2024} d={ph[1]} len={10} />
            <In d={ph[1] + 4} scale={1.3} dy={0}>
              <Center top={1250}>
                <span style={shine(150, 800)}>tourbillon</span>
              </Center>
            </In>
          </Phase>
          <Phase a={ph[2]} b={ph[3]}>
            <In d={ph[2]} dx={800} dy={0} scale={1} blur={30}>
              <Cut src="tourbillon-png.png" w={1000} y={430} glow={0.35} />
            </In>
            {big("v16", ph[2] + 6, "wolnossące + 3 silniki elektryczne")}
          </Phase>
          <Phase a={ph[3]} b={ph[4]}>
            <In d={ph[3]} scale={1.5} dy={0} blur={26}>
              <Center top={760} gap={0}>
                <span style={{ ...shine(260, 900), fontVariantNumeric: "tabular-nums" }}>
                  <Count from={1000} to={1800} a={ph[3]} b={ph[3] + 14} />
                </span>
                <span style={white(70, 600)}>koni</span>
              </Center>
            </In>
          </Phase>
          <Phase a={ph[4]} b={ph[5]}>
            <In d={ph[4]} scale={0.7} dy={0}>
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
                <g transform="translate(540 760)">
                  <circle r={300} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
                  {Array.from({ length: 60 }, (_, i) => {
                    const a = (i * 6 * Math.PI) / 180;
                    const r0 = i % 5 === 0 ? 250 : 272;
                    return <line key={i} x1={r0 * Math.sin(a)} y1={-r0 * Math.cos(a)} x2={288 * Math.sin(a)} y2={-288 * Math.cos(a)} stroke="#fff" strokeOpacity={i % 5 === 0 ? 0.9 : 0.4} strokeWidth={i % 5 === 0 ? 6 : 2} />;
                  })}
                  {hand(170, 300 + (f - ph[4]) * 0.5, 10)}
                  {hand(240, (f - ph[4]) * 6, 6)}
                  <g transform={`rotate(${(f - ph[4]) * 12})`}>{hand(260, 0, 2)}</g>
                  <circle r={12} fill="#fff" />
                </g>
              </svg>
            </In>
            <In d={ph[4] + 6}>
              <Center top={1150} gap={6}>
                <span style={shine(90, 800)}>analogowe zegary</span>
                <span style={soft(44)}>jak w szwajcarskim zegarku</span>
              </Center>
            </In>
          </Phase>
          <Phase a={ph[5]} b={ph[6]}>
            <In d={ph[5]} scale={1.5} dy={0} blur={26}>
              <Center top={760} gap={0}>
                <span style={{ ...shine(190, 900), fontVariantNumeric: "tabular-nums" }}>
                  ≈<Count from={0} to={4} a={ph[5]} b={ph[5] + 10} /> mln €
                </span>
                <span style={white(60, 600)}>na start</span>
              </Center>
            </In>
          </Phase>
        </>
      );
    }
    case 27:
      return (
        <>
          <Sfx at={at(0.62)} file="impact.mp3" v={0.8} />
          <AbsoluteFill style={{ opacity: k(f, 0, D, 0, 1) }}>
            <Img src={img("sothebys.jpg")} style={{ position: "absolute", width: 900, left: 90, top: 300, opacity: 0.35, filter: "grayscale(1) invert(1) contrast(2.2) brightness(0.55)", mixBlendMode: "screen", WebkitMaskImage: "radial-gradient(ellipse at 50% 55%, #000 30%, transparent 62%)", maskImage: "radial-gradient(ellipse at 50% 55%, #000 30%, transparent 62%)" }} />
          </AbsoluteFill>
          <Center top={760} gap={30}>
            <Words text={short ? "marka przetrwała." : "marka przetrwała wszystko."} d={2} every={short ? 2 : 4} style={white(74, 600)} />
          </Center>
          <In d={at(0.62)} scale={1.35} dy={0} blur={24}>
            <Center top={880} gap={30}>
              <span style={shine(170, 800)}>rodzina nie.</span>
            </Center>
          </In>
          <TallyA d={6} brat="x" syn="x" firma={3} top={1300} />
        </>
      );
    case 101: {
      // hook krotkiej wersji: klatka 0 = Tourbillon + "4 mln" (bez wejscia), potem czern i "tragicznie".
      // id "tourbillon"/"loop" = tylko pierwsza faza (powrot do kadru z klatki 0 = petla)
      const B = id === "hook" ? 57 : D + 99;
      const T = 91;
      const shake = f >= T && f < T + 12 ? Math.sin(f * 3.3) * (T + 12 - f) * 2 : 0;
      const pulse = 1 + 0.06 * Math.exp(-f / 5);
      return (
        <>
          {id === "hook" ? <Sfx at={0} file="impact.mp3" v={0.7} /> : null}
          {id === "hook" ? <Sfx at={B} file="whoosh.mp3" v={0.5} /> : null}
          {id === "hook" ? <Sfx at={T} file="thud.mp3" v={0.8} /> : null}
          <Phase a={0} b={B}>
            <AbsoluteFill>
              <Full src="tourbillon-webp.jpg" scale={interpolate(f, [0, Math.min(B, D)], [1.15, 1.03], clamp)} pos="48% 80%" dim={0.05} />
            </AbsoluteFill>
            <Center top={330} gap={0}>
              <span style={{ ...shine(210, 900), transform: `scale(${pulse})`, display: "inline-block", filter: "drop-shadow(0 6px 30px rgba(0,0,0,0.6))" }}>≈4 mln €</span>
              <span style={white(54, 600)}>bugatti tourbillon</span>
            </Center>
          </Phase>
          {id === "hook" ? (
            <Phase a={B} b={D + 20}>
              <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
                <Center top={700} gap={10}>
                  <Words text="a rodzina," d={B} every={3} style={white(80, 600)} />
                  <Words text="która je wymyśliła," d={B + 8} every={3} style={white(80, 600)} />
                  <Words text="skończyła" d={B + 26} style={white(80, 600)} />
                </Center>
                <In d={T} scale={1.6} dy={0} blur={30}>
                  <Center top={1040}>
                    <span style={shine(190, 900)}>tragicznie</span>
                  </Center>
                </In>
              </div>
            </Phase>
          ) : null}
        </>
      );
    }
    default:
      return null;
  }
}

/** Jedna scena: lokalny czas, wyjscie (rozmycie w gore) w ostatnich OVERLAP klatkach. */
export function SceneWrap({ n, audio, D = DUR[n - 1], short = false, id = "" }: { n: number; audio: boolean; D?: number; short?: boolean; id?: string }) {
  const f = useCurrentFrame();
  const t = f - D; // 0..OVERLAP w trakcie wyjscia
  const leaving = t >= 0;
  const style: CSSProperties = leaving
    ? { opacity: interpolate(t, [0, OVERLAP], [1, 0], clamp), transform: `translateY(${-t * 6}px)`, filter: `blur(${t * 2}px)` }
    : {};
  // krotka wersja: delikatne uderzenie na wejsciu kazdej sceny, mocne tylko przy fazach Tourbillona
  const P = short ? [0, ...(n === 26 ? (PUNCH[26] ?? []) : [])] : PUNCH[n] ?? [];
  const punch = P.reduce((acc, p) => {
    const t = f - Math.round(D * p);
    return t < 0 ? acc : acc + (short && p === 0 ? 0.03 : 0.07) * Math.exp(-t / 5);
  }, 0);
  const flash = P.reduce((acc, p) => {
    const t = f - Math.round(D * p);
    return t < 0 || t > 3 || p === 0 ? acc : Math.max(acc, 0.22 * (1 - t / 3));
  }, 0);
  return (
    <Ctx.Provider value={{ f, D, audio, short, id }}>
      <AbsoluteFill style={style}>
        <AbsoluteFill style={{ transform: punch > 0.002 ? `scale(${1 + punch})` : undefined }}>
          <S n={n} />
        </AbsoluteFill>
        {flash > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash }} /> : null}
      </AbsoluteFill>
    </Ctx.Provider>
  );
}

export type HistoriaReelProps = { audio: boolean };

export function HistoriaReel({ audio }: HistoriaReelProps) {
  return (
    <AbsoluteFill style={{ background: INK, fontFamily: GEIST, overflow: "hidden" }}>
      {DUR.map((d, i) => (
        <Sequence key={i} from={START[i]} durationInFrames={i === DUR.length - 1 ? d : d + OVERLAP} name={`scena-${i + 1}`}>
          <SceneWrap n={i + 1} audio={audio} />
        </Sequence>
      ))}
      <Sequence from={BODY} name="outro">
        <OutroReel audio={audio} ghost={false} />
      </Sequence>
      {audio && (
        <>
          {DUR.map((_, i) => (
            <Sequence key={i} from={START[i] + (i === 0 ? 0 : VO_AT)} name={`vo-${i + 1}`}>
              <Audio src={staticFile(`historia-audio/vo-${String(i + 1).padStart(2, "0")}.mp3`)} />
            </Sequence>
          ))}
          <Sequence from={BODY + LOAD_START + 6} name="vo-outro">
            <Audio src={staticFile("bugatti/vo-outro.mp3")} />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
}

export { WHITE, base, OVERLAP };
