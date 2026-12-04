import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { GEIST } from "../../brand/fonts";
import { INK, Speedo, shine, soft, white } from "../BugattiStills/BugattiStills";
import {
  Altimeter, Brand, Card, Center, Chips, Crashes, Film, Finish, Full, Left, MaskText, Paper, Pin, Propeller, Speed, Stamp, Timeline, Versus, Wall,
} from "../BmwStills/BmwStills";
import { BEATS, FPS } from "./script";
import timing from "./timing.json";

/*
 * "jak powstalo bmw" (~62 s, bez outro). 8 scen = 8 plikow lektora, kazda scena ma 3 bity (uklady jak w BmwStills,
 * zaakceptowane), granice bitow z czasow znakow ElevenLabs. Kazdy bit ma lokalny czas (f, D): wejscia sprezynowe
 * z rozmyciem, Ken Burns, liczniki, uderzenia kamery. Efekty siedza w bitach, wiec zawsze trafiaja w obraz.
 */

export { FPS };
const T = timing as [number, number][][];
const VO_AT = 2; // lektor startuje 2 klatki po wejsciu sceny
const PAD = 8; // oddech po scenie
const EXTRA: Record<number, number> = { 3: 6, 6: 10, 8: 24 };
const OUT = 5; // bit wychodzi (rozmycie) juz pod wejscie nastepnego

/** granice bitow w klatkach (lokalnie w scenie) i dlugosci scen */
const SCN = T.map((beats, i) => {
  const starts = beats.map(([s], j) => (j === 0 ? 0 : Math.round(s * FPS) + VO_AT));
  const dur = Math.round(beats[beats.length - 1][1] * FPS) + VO_AT + PAD + (EXTRA[i + 1] ?? 0);
  return { starts, dur };
});
export const START = SCN.map((_, i) => SCN.slice(0, i).reduce((a, b) => a + b.dur, 0));
export const TOTAL = SCN.reduce((a, b) => a + b.dur, 0);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const Ctx = createContext({ f: 0, D: 1, audio: true });
const useT = () => useContext(Ctx);
const k = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });
const sp = (f: number, d: number) => spring({ frame: f - d, fps: FPS, config: { damping: 13, stiffness: 150, mass: 0.7 } });

/** Wejscie sprezynowe warstwy: przesuniecie, skala, obrot, rozmycie. */
function In({ d = 0, dy = 50, dx = 0, scale = 0.94, blur = 16, rot = 0, origin, children, style }: { d?: number; dy?: number; dx?: number; scale?: number; blur?: number; rot?: number; origin?: string; children: ReactNode; style?: CSSProperties }) {
  const { f } = useT();
  if (f < d) return null;
  const s = sp(f, d);
  const o = interpolate(f - d, [0, 5], [0, 1], clamp);
  const b = Math.max(0, 1 - s) * blur;
  return (
    <AbsoluteFill style={{ opacity: o, transform: `translate(${(1 - s) * dx}px, ${(1 - s) * dy}px) scale(${scale + (1 - scale) * s}) rotate(${(1 - s) * rot}deg)`, transformOrigin: origin, filter: b > 0.3 ? `blur(${b}px)` : undefined, ...style }}>
      {children}
    </AbsoluteFill>
  );
}

/** Slowa wchodza po kolei. */
function Words({ text, d = 0, every = 3, style }: { text: string; d?: number; every?: number; style: CSSProperties }) {
  const { f } = useT();
  return (
    <span style={{ ...style, display: "inline-flex", gap: "0.24em" }}>
      {text.split(" ").map((w, i) => {
        const t = f - d - i * every;
        const s = t < 0 ? 0 : sp(t, 0);
        return (
          <span key={i} style={{ display: "inline-block", opacity: interpolate(t, [0, 4], [0, 1], clamp), transform: `translateY(${(1 - s) * 36}px)`, filter: s < 0.97 ? `blur(${(1 - s) * 10}px)` : undefined }}>
            {w}
          </span>
        );
      })}
    </span>
  );
}

/** Pisanie literka po literce (z migajacym kursorem). */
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

const Count = ({ from, to, a, b, fmt = (n: number) => String(n) }: { from: number; to: number; a: number; b: number; fmt?: (n: number) => string }) => {
  const { f } = useT();
  return <>{fmt(Math.round(k(f, a, b, from, to)))}</>;
};
const sep = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

function Sfx({ at, file, v = 0.5 }: { at: number; file: string; v?: number }) {
  const { audio } = useT();
  if (!audio) return null;
  return (
    <Sequence from={Math.round(at)} name={file}>
      <Audio src={staticFile(`historia-audio/sfx/${file}`)} volume={v} />
    </Sequence>
  );
}

/** Ken Burns przez caly bit. */
function KB({ src, from = 1.04, to = 1.12, pos, gray, dim, blur, x0 = 0, x1 = 0 }: { src: string; from?: number; to?: number; pos?: string; gray?: boolean; dim?: number; blur?: number; x0?: number; x1?: number }) {
  const { f, D } = useT();
  return <Full src={src} scale={interpolate(f, [0, D], [from, to], clamp)} x={interpolate(f, [0, D], [x0, x1], clamp)} pos={pos} gray={gray} dim={dim} blur={blur} />;
}

/** Pasek lat: rok odlicza, kropka jedzie. */
function Years({ from, to, p0, p1, d = 0, len = 14 }: { from?: number; to: number; p0: number; p1: number; d?: number; len?: number }) {
  const { f } = useT();
  const y = from ? Math.round(k(f, d, d + len, from, to)) : to;
  return <Timeline year={y} prev={from && f > d + len ? from : undefined} p={k(f, d, d + len, p0, p1)} />;
}

/** Uderzenie napisu: wjazd z duzej skali + drgania. */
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

/* ---------- 24 bity ---------- */

function Beat({ s, b }: { s: number; b: number }) {
  const { f, D } = useT();
  const at = (x: number) => Math.round(D * x);
  switch (s * 10 + b) {
    case 11: {
      const shake = f < 14 ? Math.sin(f * 2.7) * (14 - f) * 1.8 : 0;
      return (
        <>
          <Sfx at={0} file="impact.mp3" v={0.85} />
          <Sfx at={8} file="whoosh.mp3" v={0.35} />
          <KB src="m3-e30.jpg" from={1.4} to={1.18} pos="40% center" dim={0.5} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0.55), rgba(0,0,0,0) 60%)" }} />
          <In d={0} scale={1.4} dy={0} blur={26}>
            <Center top={560} gap={0} style={{ transform: `rotate(-2deg) translateX(${shake - 10}px)` }}>
              <span style={white(150, 800)}>bmw miało</span>
            </Center>
          </In>
          <In d={7} scale={1.3} dy={0} blur={22}>
            <Center top={720} gap={0} style={{ transform: `rotate(-2deg) translateX(-10px)` }}>
              <span style={shine(170, 900)}>nie robić aut</span>
            </Center>
          </In>
        </>
      );
    }
    case 12:
      return (
        <>
          <Sfx at={0} file="flyby.mp3" v={0.45} />
          <KB src="m3-e30.jpg" from={0.95} to={0.6} dim={0.72} blur={14} />
          <In d={0} scale={0.2} dy={0} blur={20}>
            <div style={{ position: "absolute", left: 190, top: 640, transform: `rotate(${f * 28}deg)` }}>
              <Propeller size={700} spin={6} />
            </div>
          </In>
          <AbsoluteFill style={{ transform: `translateY(${k(f, 0, 10, 300, 0)}px) scale(${k(f, 0, 10, 1.6, 1)})` }}>
            <Center top={300} gap={0}>
              <span style={white(76, 700)}>bmw miało nie robić aut</span>
            </Center>
          </AbsoluteFill>
          <Center top={1420}>
            <Words text="serio, zaczęli od:" d={2} every={3} style={white(92, 700)} />
          </Center>
        </>
      );
    case 13:
      return (
        <>
          <Sfx at={0} file="impact.mp3" v={0.6} />
          <Sfx at={14} file="ui-tick.mp3" v={0.4} />
          <KB src="biplane.jpg" from={1.1} to={1.2} gray dim={0.72} blur={6} />
          <div style={{ position: "absolute", left: 340, top: 420, opacity: 0.5, transform: `rotate(${f * 22}deg)` }}>
            <Propeller size={400} spin={10} />
          </div>
          <Center top={840} gap={0}>
            <span style={white(76, 600)}>zaczęli od:</span>
          </Center>
          <In d={0} scale={1.3} dy={0} blur={24}>
            <Center top={930} gap={0}>
              <MaskText text="samolotów" src="biplane.jpg" size={190} />
            </Center>
          </In>
          <In d={14} dy={40}>
            <Wall n={0} top={1330} />
          </In>
        </>
      );
    case 21:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.35} />
          <Sfx at={10} file="ui-tick.mp3" v={0.4} />
          <Sfx at={18} file="ui-tick.mp3" v={0.4} />
          <KB src="iiia-silnik.jpg" from={1.42} to={1.3} pos="50% 40%" />
          <In d={0} dy={-30}>
            <Years from={1913} to={1916} p0={0} p1={0} d={2} len={16} />
          </In>
          <In d={10} dx={-40} dy={0}>
            <Pin x={300} y={720} label="6 cylindrów" />
          </In>
          <In d={18} dx={40} dy={0}>
            <Pin x={760} y={1020} label="silnik IIIa" side="left" />
          </In>
          <In d={2}>
            <Left top={1300}>
              <span style={shine(200, 900)}>
                <Count from={1913} to={1916} a={2} b={18} />
              </span>
              <Typed text="monachium" d={12} cps={2} style={white(80, 600)} />
            </Left>
          </In>
        </>
      );
    case 22:
      return (
        <>
          {[0, 6, 12].map((x) => (
            <Sfx key={x} at={x} file="ui-tick.mp3" v={0.45} />
          ))}
          <KB src="iiia-muzeum.jpg" from={1.2} to={1.28} dim={0.6} blur={10} />
          <Timeline year={1916} p={0} />
          <In d={0} dy={120} rot={-12} origin="250px 760px">
            <Card src="rapp-portret.jpg" w={360} h={500} x={250} y={760} rot={-7} caption="karl rapp" pos="50% 20%" />
          </In>
          <In d={6} dy={120} origin="560px 700px">
            <Card src="iiia-muzeum.jpg" w={420} h={540} x={560} y={700} ry={k(f, 6, 40, -24, -6)} caption="silnik iiia" />
          </In>
          <In d={12} dy={120} rot={12} origin="840px 800px">
            <Card src="samolot2.jpg" w={360} h={480} x={840} y={800} rot={7} caption="fokker d.vii" />
          </In>
          <Center top={1270}>
            <Words text="silniki lotnicze" d={4} style={white(70, 600)} />
            <Words text="tak dobre, że…" d={14} every={4} style={shine(120, 900)} />
          </Center>
        </>
      );
    case 23:
      return (
        <>
          <Sfx at={0} file="flyby.mp3" v={0.4} />
          <Sfx at={at(0.7)} file="impact.mp3" v={0.6} />
          <KB src="fokker.jpg" from={1.25} to={1.45} pos="45% 30%" dim={0.4} x0={0} x1={-40} />
          <Years from={1916} to={1919} p0={0} p1={0.07} d={0} len={12} />
          <Altimeter v={k(f, 4, at(0.7), 0, 9760)} top={420} h={980} x={860} />
          <In d={2}>
            <Left top={1040} x={70}>
              <span style={soft(40)}>rekord wysokości · 1919</span>
              <span style={{ ...shine(210, 900), transform: `scale(${f > at(0.7) ? 1 + 0.08 * Math.max(0, 1 - (f - at(0.7)) / 8) : 1})`, transformOrigin: "left center" }}>
                <Count from={0} to={9760} a={4} b={at(0.7)} fmt={sep} /> m
              </span>
              <span style={white(52, 600)}>na silniku bmw</span>
            </Left>
          </In>
        </>
      );
    case 31:
      return (
        <>
          <Sfx at={0} file="drone.mp3" v={0.35} />
          <KB src="versailles.jpg" from={1.15} to={1.22} gray dim={0.35} x0={0} x1={-50} />
          <Years from={1919} to={1918} p0={0.066} p1={0.044} d={0} len={10} />
          <Center top={1300}>
            <Words text="no i wtedy" d={0} style={white(90, 700)} />
            <Words text="niemcy przegrywają" d={14} every={5} style={shine(110, 900)} />
          </Center>
        </>
      );
    case 32: {
      const st = at(0.4);
      const t = f - st;
      const shake = t >= 0 && t < 12 ? Math.sin(t * 3) * (12 - t) * 2 : 0;
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.4} />
          <Sfx at={st} file="thud.mp3" v={0.9} />
          <KB src="versailles.jpg" from={1.3} to={1.36} gray dim={0.7} blur={12} />
          <Years from={1918} to={1919} p0={0.044} p1={0.066} d={0} len={10} />
          <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
            <In d={0} dy={-700} rot={-14} blur={10}>
              <Paper head="FRIEDENSVERTRAG UNTERZEICHNET" sub="zakaz budowy silników i samolotów wojskowych" date="1919" x={540} y={520} rot={-4} />
            </In>
            {f >= st ? <Stamp text="ZAKAZ" x={560} y={1130} rot={-14} scale={1.08 + 0.8 * (1 - sp(f, st))} o={interpolate(t, [0, 2], [0, 1], clamp)} /> : null}
          </AbsoluteFill>
          <In d={6}>
            <Center top={1380}>
              <span style={white(66, 600)}>traktat wersalski</span>
            </Center>
          </In>
        </>
      );
    }
    case 33:
      return (
        <>
          <Sfx at={10} file="ui-tick.mp3" v={0.5} />
          <AbsoluteFill style={{ background: INK }} />
          <Card src="iiia-silnik.jpg" w={760} h={560} x={540} y={k(f, 0, D, 700, 790)} rot={k(f, 0, D, 0, 9)} rx={k(f, 0, D, 0, 20)} gray o={k(f, 0, D, 1, 0.6)} />
          <Center top={1150}>
            <Words text="firma" d={0} style={white(70, 600)} />
            <Words text="ledwo zipie" d={4} every={5} style={shine(150, 900)} />
          </Center>
          <In d={10} dy={40}>
            <Wall n={1} now={f >= 10} top={1480} />
          </In>
        </>
      );
    case 41:
      return (
        <>
          <Sfx at={0} file="ui-tick.mp3" v={0.5} />
          <AbsoluteFill style={{ background: INK }} />
          <Slam d={0} top={740} amp={1}>
            <span style={shine(190, 900)}>co robią?</span>
          </Slam>
          <div style={{ position: "absolute", left: 340, top: 1180, opacity: 0.18 }}>
            <Propeller size={400} morph={k(f, 0, D, 0, 0.5)} />
          </div>
        </>
      );
    case 42:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.5} />
          <Sfx at={22} file="ui-tick.mp3" v={0.4} />
          <Sfx at={40} file="ui-tick.mp3" v={0.4} />
          <KB src="r32.jpg" from={1.3} to={1.24} pos="45% center" x0={60} x1={-80} />
          <Years from={1918} to={1923} p0={0.044} p1={0.155} d={0} len={14} />
          <In d={22} dx={-40} dy={0}>
            <Pin x={470} y={960} label="silnik boxer" />
          </In>
          <In d={40} dx={-40} dy={0}>
            <Pin x={330} y={1130} label="wał zamiast łańcucha" />
          </In>
          <In d={2}>
            <Left top={1380}>
              <span style={white(70, 600)}>1923 · pierwszy motocykl</span>
            </Left>
          </In>
          <In d={14} scale={1.25} dy={0} blur={22}>
            <Left top={1470}>
              <span style={shine(200, 900)}>bmw r32</span>
            </Left>
          </In>
        </>
      );
    case 43:
      return (
        <>
          <Sfx at={0} file="flyby.mp3" v={0.45} />
          <Sfx at={at(0.55)} file="impact.mp3" v={0.6} />
          <KB src="henne.jpg" from={1.1} to={1.2} gray dim={0.62} blur={3} />
          <Years from={1923} to={1937} p0={0.155} p1={0.47} d={0} len={18} />
          <In d={0} scale={0.85}>
            <div style={{ position: "absolute", left: 140, top: 480 }}>
              <Speedo size={800} v={k(f, 2, at(0.55), 0, 279)} warm />
            </div>
            <Center top={900} gap={0}>
              <span style={shine(150, 900)}>
                <Count from={0} to={279} a={2} b={at(0.55)} />
              </span>
              <span style={soft(40)}>km/h</span>
            </Center>
          </In>
          <In d={at(0.55)} scale={1.3} dy={0} blur={20}>
            <Center top={1360}>
              <span style={shine(150, 900)}>rekordy</span>
              <span style={soft(36)}>ernst henne, 1937</span>
            </Center>
          </In>
        </>
      );
    case 51:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.4} />
          <Sfx at={14} file="ui-tick.mp3" v={0.45} />
          <KB src="dixi.jpg" from={1.38} to={1.28} pos="40% center" />
          <Years from={1937} to={1928} p0={0.47} p1={0.266} d={0} len={12} />
          <In d={14} dx={40} dy={0}>
            <Pin x={620} y={760} label="eisenach" side="left" />
          </In>
          <Left top={1340}>
            <Words text="1928 · kupują fabrykę" d={0} style={soft(42)} />
            <Words text="pierwsze auto" d={8} every={4} style={shine(130, 900)} />
            <Words text="bmw 3/15 „dixi”" d={20} style={white(56, 600)} />
          </Left>
        </>
      );
    case 52:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.35} />
          <KB src="dixi.jpg" from={1.4} to={1.45} dim={0.75} blur={16} />
          <Years from={1928} to={1932} p0={0.266} p1={0.355} d={0} len={D} />
          <Film srcs={["dixi.jpg", "bmw315b.jpg", "bmw303.jpg", "dixi.jpg", "bmw315b.jpg"]} y={560} shift={k(f, 0, D, 300, -500)} rot={-7} />
          <Center top={1240}>
            <Words text="najpierw" d={2} style={white(70, 600)} />
            <Words text="małe i tanie" d={30} every={4} style={shine(150, 900)} />
          </Center>
        </>
      );
    case 53:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.55} />
          {[6, 10, 14].map((x) => (
            <Sfx key={x} at={x} file="ui-tick.mp3" v={0.35} />
          ))}
          <KB src="bmw328.jpg" from={1.3} to={1.2} pos="55% center" x0={-60} x1={20} />
          <AbsoluteFill style={{ transform: `translateX(${-f * 30}px)` }}>
            <Speed o={0.4} />
          </AbsoluteFill>
          <Years from={1932} to={1936} p0={0.355} p1={0.444} d={0} len={10} />
          <In d={6} dy={60}>
            <Chips items={[["2,0 l", "silnik"], ["80", "KM"], ["150", "km/h"]]} top={1080} />
          </In>
          <Left top={1330}>
            <Words text="bmw 328 · 1936" d={0} style={white(66, 600)} />
            <Words text="sport i luksus" d={6} every={4} style={shine(130, 900)} />
          </Left>
        </>
      );
    case 61: {
      const st = 10;
      return (
        <>
          <Sfx at={0} file="drone.mp3" v={0.4} />
          <Sfx at={st} file="thud.mp3" v={0.9} />
          <Sfx at={30} file="ui-tick.mp3" v={0.5} />
          <KB src="ruiny.jpg" from={1.12} to={1.22} gray dim={0.4} />
          <Years from={1936} to={1945} p0={0.444} p1={0.644} d={0} len={14} />
          {f >= st ? <Stamp text="ZAKAZ" x={540} y={760} rot={10} scale={0.85 + 0.8 * (1 - sp(f, st))} o={interpolate(f - st, [0, 2], [0, 0.95], clamp)} /> : null}
          <Center top={1150}>
            <Words text="fabryki" d={18} style={white(70, 600)} />
            <Words text="w gruzach" d={24} every={4} style={shine(170, 900)} />
          </Center>
          <In d={30} dy={40}>
            <Wall n={2} now top={1480} />
          </In>
        </>
      );
    }
    case 62:
      return (
        <>
          <Sfx at={0} file="ui-tick.mp3" v={0.45} />
          <Sfx at={8} file="ui-tick.mp3" v={0.45} />
          <Sfx at={16} file="impact.mp3" v={0.4} />
          <KB src="ruiny.jpg" from={1.3} to={1.34} gray dim={0.8} blur={14} />
          <Years from={1945} to={1959} p0={0.644} p1={0.955} d={0} len={16} />
          <AbsoluteFill style={{ transform: `translateX(${k(f, 0, 16, -620, 0)}px)` }}>
            <Versus left={<Brand name="daimler-benz" sub="chce przejąć bmw" src="daimler.jpg" />} right={null} />
          </AbsoluteFill>
          <AbsoluteFill style={{ transform: `translateX(${k(f, 8, 24, 620, 0)}px)` }}>
            <div style={{ position: "absolute", left: 580, top: 700, width: 440, height: 520, transform: "rotate(4deg)" }}>
              <Brand name="bmw" sub="prawie bankrut" src="isetta.jpg" />
            </div>
          </AbsoluteFill>
          <Center top={1300}>
            <Words text="1959" d={10} style={soft(44)} />
            <Words text="chcą wykupić resztki" d={18} every={4} style={white(84, 700)} />
          </Center>
        </>
      );
    case 63: {
      const push = k(f, 3, 14, 0, 0.75);
      return (
        <>
          <Sfx at={3} file="thud.mp3" v={1} />
          <Sfx at={16} file="ui-tick.mp3" v={0.5} />
          <KB src="ruiny.jpg" from={1.34} to={1.36} gray dim={0.85} blur={14} />
          <Timeline year={1959} p={0.955} />
          <Versus push={push} left={<Brand name="daimler-benz" sub="chce przejąć bmw" src="daimler.jpg" />} right={<Brand name="bmw" sub="prawie bankrut" src="isetta.jpg" />} />
          <Center top={1270} gap={0}>
            <span style={soft(44)}>akcjonariusze:</span>
          </Center>
          <Slam d={3} top={1330}>
            <span style={{ ...shine(190, 900), transform: "rotate(-2deg)" }}>nie, dzięki.</span>
          </Slam>
          <In d={16} dy={40}>
            <Wall n={3} now top={1560} />
          </In>
        </>
      );
    }
    case 71:
      return (
        <>
          <Sfx at={0} file="impact.mp3" v={0.7} />
          <Sfx at={24} file="chime.mp3" v={0.4} />
          <KB src="bmw1500.jpg" from={1.32} to={1.18} pos="50% center" />
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 60%, rgba(255,255,255,${k(f, 0, 20, 0.35, 0.12)}), rgba(255,255,255,0) 40%)` }} />
          <Years from={1959} to={1961} p0={0.955} p1={1} d={0} len={12} />
          <Left top={1300}>
            <Words text="1961 · wjeżdża" d={0} style={white(70, 600)} />
          </Left>
          <In d={24} scale={1.3} dy={0} blur={24}>
            <Left top={1390}>
              <span style={shine(180, 900)}>bmw 1500</span>
            </Left>
          </In>
        </>
      );
    case 72:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.5} />
          {[8, 12, 16].map((x) => (
            <Sfx key={x} at={x} file="ui-tick.mp3" v={0.35} />
          ))}
          <KB src="bmw1500.jpg" from={1.4} to={1.45} dim={0.75} blur={18} />
          <AbsoluteFill style={{ transform: `translateX(${-f * 40}px)` }}>
            <Speed o={0.5} />
          </AbsoluteFill>
          <Timeline year={1961} p={1} />
          <In d={0} dx={300} dy={0} blur={20}>
            <Card src="bmw1500b.jpg" w={900} h={600} x={540} y={780} ry={k(f, 0, D, -24, -6)} rot={-2} caption="neue klasse" />
          </In>
          <In d={8} dy={60}>
            <Chips items={[["1,5 l", "silnik"], ["80", "KM"], ["150", "km/h"]]} top={1140} />
          </In>
          <Center top={1380}>
            <Words text="sportowy sedan, który" d={0} style={white(66, 600)} />
            <Words text="ratuje firmę" d={24} every={4} style={shine(140, 900)} />
          </Center>
        </>
      );
    case 73:
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.4} />
          <KB src="bmw507.jpg" from={1.3} to={1.36} dim={0.78} blur={16} />
          <Film srcs={["bmw1500.jpg", "isetta.jpg", "bmw507.jpg", "bmw2002.jpg", "m3-e30.jpg"]} y={500} shift={k(f, 0, D, -800, -100)} rot={6} />
          <Center top={1220}>
            <Words text="marka od" d={4} style={white(70, 600)} />
            <Words text="radości z jazdy" d={16} every={5} style={shine(120, 900)} />
          </Center>
        </>
      );
    case 81: {
      const p = k(f, 0, D - 4, 0, 0.9);
      const hits = [0.1, 0.64, 0.86].map((x) => interpolate(x, [0, 0.9], [0, D - 4]));
      return (
        <>
          {hits.map((h, i) => (
            <Sfx key={i} at={h} file="thud.mp3" v={0.7} />
          ))}
          <AbsoluteFill style={{ background: INK }} />
          <Crashes p={p} top={660} />
          <Center top={1240}>
            <Words text="zakaz · bankructwo · przejęcie" d={2} every={8} style={white(70, 600)} />
          </Center>
          <In d={at(0.6)} scale={1.25} dy={0} blur={20}>
            <Center top={1330}>
              <span style={shine(130, 900)}>3× pod ścianą</span>
            </Center>
          </In>
        </>
      );
    }
    case 82: {
      const cards: [string, number, number, number][] = [
        ["iiia-silnik.jpg", 190, 520, -8],
        ["r32.jpg", 540, 470, 3],
        ["dixi.jpg", 890, 530, 8],
        ["bmw328.jpg", 210, 1450, 6],
        ["bmw1500.jpg", 560, 1500, -4],
        ["m3-e30.jpg", 900, 1440, -9],
      ];
      return (
        <>
          <Sfx at={0} file="whoosh.mp3" v={0.45} />
          <Sfx at={14} file="impact.mp3" v={0.6} />
          <AbsoluteFill style={{ background: INK }} />
          {cards.map(([src, x, y, r], i) => (
            <In key={src} d={2 + i * 3} dy={80} rot={r * 2} origin={`${x}px ${y}px`}>
              <Card src={src} w={300} h={220} x={x} y={y} rot={r} o={0.55} />
            </In>
          ))}
          <Crashes p={k(f, 0, 16, 0.9, 1)} top={760} />
          <In d={14} scale={1.25} dy={0} blur={20}>
            <Center top={1160}>
              <span style={shine(110, 900)}>3× nowy kierunek</span>
            </Center>
          </In>
        </>
      );
    }
    default:
      return (
        <>
          <Sfx at={0} file="flyby.mp3" v={0.4} />
          <Sfx at={at(0.62)} file="impact.mp3" v={0.7} />
          <KB src="m3-e30.jpg" from={1.0} to={1.1} dim={0.7} blur={10} />
          <In d={0} scale={0.6} dy={0}>
            <div style={{ position: "absolute", left: 190, top: 560, transform: `rotate(${f * k(f, 0, D, 30, 4)}deg)` }}>
              <Propeller size={700} morph={k(f, 0, at(0.62), 0, 0.65)} spin={k(f, 0, at(0.62), 8, 2)} />
            </div>
          </In>
          <Center top={1300} gap={4}>
            <Words text="z fabryki silników do samolotów" d={2} every={3} style={white(62, 600)} />
          </Center>
          <In d={at(0.62)} scale={1.35} dy={0} blur={24}>
            <Center top={1390} gap={0}>
              <span style={shine(220, 900)}>bmw.</span>
            </Center>
          </In>
        </>
      );
  }
}

/** Scena: lektor + 3 bity z szybkim cieciem (blur) i uderzeniem kamery na wejsciu bitu. */
function SceneSeq({ i, audio }: { i: number; audio: boolean }) {
  const f = useCurrentFrame();
  const { starts, dur } = SCN[i];
  return (
    <AbsoluteFill>
      {audio ? (
        <Sequence from={VO_AT} name={`vo-${i + 1}`}>
          <Audio src={staticFile(`bmw-audio/vo-${i + 1}.mp3`)} volume={1} />
        </Sequence>
      ) : null}
      {starts.map((a, j) => {
        const b = j < starts.length - 1 ? starts[j + 1] : dur;
        if (f < a || f > b + OUT) return null;
        const lf = f - a;
        const o = Math.min(j === 0 && i === 0 ? 1 : interpolate(lf, [0, 3], [0, 1], clamp), interpolate(f, [b, b + OUT], [1, 0], clamp));
        const punch = 1 + 0.05 * (1 - sp(lf, 0));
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

export function BmwReel({ audio = true }: { audio?: boolean }) {
  return (
    <AbsoluteFill style={{ background: INK, fontFamily: GEIST, overflow: "hidden" }}>
      {SCN.map((sc, i) => (
        <Sequence key={i} from={START[i]} durationInFrames={sc.dur + OUT} name={`scena ${i + 1}: ${BEATS[i][0].slice(0, 24)}`}>
          <SceneSeq i={i} audio={audio} />
        </Sequence>
      ))}
      <Finish />
    </AbsoluteFill>
  );
}
