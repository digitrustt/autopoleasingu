import type { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { GEIST } from "../../brand/fonts";
import { Background, Coin, SHINE } from "../PorscheStills/PorscheStills";
import { FPS, SCENES, START, TOTAL, SFX } from "./script";

/*
 * Rolka "ile pensji kosztuje porsche?" — szybkie, "dopaminowe" wejscia
 * (spring + blur), ale minimalizm: jedno tlo strony, bialy tekst,
 * gradient z polyskiem tylko na tym, co najwazniejsze.
 */

export { FPS, TOTAL };

const WHITE = "#f2f5f9";
const SOFT = "#8b95a1";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/* ---------- typografia ---------- */

const base = (size: number, weight: number): CSSProperties => ({
  fontFamily: GEIST,
  fontSize: size,
  fontWeight: weight,
  letterSpacing: -size * 0.03,
  lineHeight: 1.05,
  whiteSpace: "nowrap",
});

/** Gradient z polyskiem przesuwajacym sie po tekscie (sweep 0..1). */
function Shine({ size, weight = 700, sweep = 0, children, style }: { size: number; weight?: number; sweep?: number; children: ReactNode; style?: CSSProperties }) {
  const pos = interpolate(sweep, [0, 1], [130, -30]);
  return (
    <div
      style={{
        ...base(size, weight),
        backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) 42%, rgba(255,255,255,0.95) 50%, rgba(255,255,255,0) 58%), ${SHINE}`,
        backgroundSize: "300% 100%, 100% 100%",
        backgroundPosition: `${pos}% 0, 0 0`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Plain({ size, weight = 500, color = WHITE, children, style }: { size: number; weight?: number; color?: string; children: ReactNode; style?: CSSProperties }) {
  return <div style={{ ...base(size, weight), color, ...style }}>{children}</div>;
}

/* ---------- ruch ---------- */

/** Wlot "pop": spring ze skala, uniesieniem i rozmyciem. */
function Pop({ at = 0, children, from = 70, style }: { at?: number; children: ReactNode; from?: number; style?: CSSProperties }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 180, mass: 0.7 } });
  const blur = interpolate(f - at, [0, 7], [18, 0], clamp);
  return (
    <div
      style={{
        opacity: interpolate(f - at, [0, 4], [0, 1], clamp),
        transform: `translateY(${(1 - s) * from}px) scale(${0.86 + 0.14 * s})`,
        filter: `blur(${blur}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Kazda scena: szybki wjazd (zoom out + blur) i wyjscie (zoom + fade). */
function SceneShell({ dur, children }: { dur: number; children: ReactNode }) {
  const f = useCurrentFrame();
  const inn = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: easeOut });
  const out = interpolate(f, [dur - 6, dur], [0, 1], clamp);
  return (
    <AbsoluteFill
      style={{
        opacity: 1 - out,
        transform: `scale(${(1.06 - 0.06 * inn + 0.05 * out) * (1 + (0.035 * f) / dur)})`,
        filter: `blur(${(1 - inn) * 10 + out * 12}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

function Col({ children, gap = 24, top }: { children: ReactNode; gap?: number; top?: number }) {
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: top === undefined ? "center" : "flex-start",
        paddingTop: top,
        flexDirection: "column",
        gap,
        textAlign: "center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/* ---------- sceny ---------- */

function S1() {
  const f = useCurrentFrame();
  return (
    <Col gap={6}>
      <Pop at={0}><Plain size={150} weight={600}>ile pensji</Plain></Pop>
      <Pop at={5}><Plain size={150} weight={600}>kosztuje</Plain></Pop>
      <Pop at={11}>
        <Shine size={200} sweep={interpolate(f, [20, 44], [0, 1], clamp)}>porsche?</Shine>
      </Pop>
    </Col>
  );
}

function S2({ dur }: { dur: number }) {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 16, dur - 14, dur], [-1400, -40, 40, 1500], {
    ...clamp,
    easing: Easing.bezier(0.45, 0, 0.55, 1),
  });
  const speed = Math.abs(interpolate(f, [0, 16, dur - 14, dur], [1, 0, 0, 1], clamp));
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 160 }}>
        <Img
          src={staticFile("stills/porsche.png")}
          style={{
            width: 1000,
            transform: `translateX(${x}px)`,
            filter: `blur(${speed * 6}px) drop-shadow(0 40px 40px rgba(0,0,0,0.6))`,
          }}
        />
      </AbsoluteFill>
      <Col top={1180}>
        <Pop at={12}><Plain size={84} weight={600}>911 carrera</Plain></Pop>
      </Col>
    </>
  );
}

function S3() {
  const f = useCurrentFrame();
  const v = interpolate(f, [2, 30], [0, 688000], { ...clamp, easing: easeOut });
  return (
    <Col gap={30}>
      <Pop at={0}>
        <Shine size={176} sweep={interpolate(f, [30, 52], [0, 1], clamp)}>{fmt(v)} zł</Shine>
      </Pop>
      <Pop at={22}><Plain size={56} weight={400}>nowe, cena bazowa</Plain></Pop>
    </Col>
  );
}

/** Monety spadajace na stos na srodku. `count` = ile juz lezy. */
function CoinScene({ count, spawnEvery, startAt }: { count: number; spawnEvery: number; startAt: number }) {
  const f = useCurrentFrame();
  const d = 230;
  const h = 16;
  const pileBottom = 300;
  const falling: ReactNode[] = [];
  for (let k = 0; k < 6; k++) {
    const born = startAt + Math.floor((f - startAt) / spawnEvery) * spawnEvery - k * spawnEvery;
    const age = f - born;
    if (born < startAt || age < 0 || age > 18) continue;
    const t = age / 18;
    const y = interpolate(t, [0, 1], [640, 1920 - pileBottom - 140 - count * 5], { easing: Easing.in(Easing.quad) });
    const seed = (born * 37) % 100;
    falling.push(
      <Coin
        key={born}
        d={150}
        tilt={0.3 + 0.5 * Math.abs(Math.sin(age * 0.5 + seed))}
        rot={(seed - 50) * 0.6 + age * 4}
        style={{ left: 540 - 75 + (seed - 50) * 3, top: y, opacity: interpolate(age, [0, 4], [0, 1], clamp) }}
      />,
    );
  }
  return (
    <>
      <div style={{ position: "absolute", left: "50%", bottom: pileBottom, transform: "translateX(-50%)" }}>
        <div style={{ position: "relative", width: d * 1.9, height: Math.ceil(count / 3) * h * 3 + d * 0.32 + 40 }}>
          {Array.from({ length: count }).map((_, i) => {
            const col = i % 3;
            const row = Math.floor(i / 3);
            return (
              <Coin
                key={i}
                d={d}
                style={{ left: col * d * 0.45 + ((i * 7) % 11) - 5, bottom: row * h * 3 * (col === 1 ? 1.15 : 1), zIndex: row * 3 + (col === 1 ? 2 : 1) }}
              />
            );
          })}
        </div>
      </div>
      {falling}
    </>
  );
}

function S4() {
  const f = useCurrentFrame();
  const count = Math.max(0, Math.min(3, Math.floor((f - 14) / 8) + 1));
  return (
    <>
      <CoinScene count={count} spawnEvery={8} startAt={-4} />
      <AbsoluteFill style={{ zIndex: 100 }}><Col top={300} gap={24}>
        <Pop at={0}><Plain size={54} weight={400}>średnia pensja netto</Plain></Pop>
        <Pop at={4}>
          <Shine size={210} sweep={interpolate(f, [34, 56], [0, 1], clamp)}>
            {fmt(interpolate(f, [4, 32], [0, 6741], { ...clamp, easing: easeOut }))} zł
          </Shine>
        </Pop>
        <Pop at={30}><Plain size={40} weight={400} color={SOFT}>brutto 9 405 zł</Plain></Pop>
      </Col></AbsoluteFill>
    </>
  );
}

function S5({ dur }: { dur: number }) {
  const f = useCurrentFrame();
  // licznik przyspiesza: poczatek wolno (slychac kazda kase), potem leci
  const n = Math.max(1, Math.round(interpolate(f, [0, dur - 4], [1, 102], { ...clamp, easing: Easing.bezier(0.4, 0, 0.7, 1) })));
  const pulse = 1 + 0.04 * Math.max(0, Math.cos(f * 1.2));
  return (
    <>
      <CoinScene count={3 + Math.floor((n / 102) * 21)} spawnEvery={3} startAt={-18} />
      <AbsoluteFill style={{ zIndex: 100 }}><Col top={300} gap={20}>
        <Plain size={54} weight={400}>średnich pensji netto</Plain>
        <div style={{ transform: `scale(${pulse})` }}>
          <Shine size={300} sweep={0}>{n}</Shine>
        </div>
      </Col></AbsoluteFill>
    </>
  );
}

function S6() {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 11, stiffness: 160 } });
  return (
    <Col gap={10}>
      <div style={{ transform: `scale(${1.35 - 0.35 * s})`, filter: `blur(${interpolate(f, [0, 6], [16, 0], clamp)}px)` }}>
        <Shine
          size={560}
          weight={800}
          sweep={interpolate(f, [8, 34], [0, 1], clamp)}
          style={{ letterSpacing: -24, filter: "drop-shadow(0 0 80px rgba(160,190,230,0.25))" }}
        >
          102
        </Shine>
      </div>
      <Pop at={6}><Plain size={80} weight={400}>średnich pensji netto</Plain></Pop>
      <Pop at={20}><Plain size={40} weight={400} color={SOFT} style={{ marginTop: 20 }}>102 miesiące bez jedzenia</Plain></Pop>
    </Col>
  );
}

const SITE = () => staticFile("stills/site.png");

function S7({ dur }: { dur: number }) {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.3, 1) });
  const lift = (at: number) => interpolate(f, [at, at + 22], [0, 1], { ...clamp, easing: easeOut });
  const crop = (x: number, y: number, w: number, h: number, z: number, l: number): CSSProperties => ({
    position: "absolute",
    left: x,
    top: y,
    width: w,
    height: h,
    backgroundImage: `url(${SITE()})`,
    backgroundPosition: `-${x}px -${y}px`,
    backgroundSize: "1280px 1600px",
    borderRadius: 14,
    transform: `translateZ(${z * l}px)`,
    boxShadow: `0 ${60 * l}px ${90 * l}px rgba(0,0,0,${0.65 * l}), 0 0 0 1px rgba(255,255,255,0.08)`,
  });
  return (
    <>
      <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 38%" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: interpolate(p, [0, 1], [700, 120]),
            width: 1280,
            height: 1600,
            transformStyle: "preserve-3d",
            transform: `rotateX(${interpolate(p, [0, 1], [68, 56])}deg) rotateZ(${interpolate(p, [0, 1], [-34, -20])}deg) scale(${interpolate(p, [0, 1], [0.8, 1.02])})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `url(${SITE()})`,
              backgroundSize: "1280px 1600px",
              borderRadius: 18,
              opacity: 0.85,
              boxShadow: "0 0 0 1px rgba(255,255,255,0.1), 0 80px 140px rgba(0,0,0,0.7)",
            }}
          />
          <div style={crop(16, 290, 300, 352, 160, lift(8))} />
          <div style={crop(648, 660, 300, 368, 260, lift(18))} />
          <div style={crop(964, 1045, 300, 368, 380, lift(28))} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0b0d10 0%, rgba(11,13,16,0) 28%, rgba(11,13,16,0) 75%, #0b0d10 100%)" }} />
      <Col top={150}>
        <Pop at={4}><Plain size={76} weight={600}>takie auta kosztują ułamek</Plain></Pop>
      </Col>
    </>
  );
}

function S8() {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const land = spring({ frame: f - 4, fps, config: { damping: 16, stiffness: 120 } });
  const word = "autopoleasingu.pl";
  const typed = Math.max(0, Math.min(word.length, Math.floor((f - 22) / 1.6)));
  const main = word.slice(0, Math.min(typed, 14));
  const tld = typed > 14 ? word.slice(14, typed) : "";
  const cursorOn = typed < word.length || Math.floor(f / 15) % 2 === 0;
  return (
    <>
      <Col top={150} gap={0}>
        <Pop at={0}><Plain size={88} weight={600}>auta premium</Plain></Pop>
        <Pop at={4}><Plain size={88} weight={600}>po leasingu</Plain></Pop>
      </Col>
      <div
        style={{
          position: "absolute",
          left: 290,
          top: 440,
          width: 500,
          height: 614,
          borderRadius: 24,
          overflow: "hidden",
          opacity: interpolate(f, [4, 10], [0, 1], clamp),
          transform: `translateY(${(1 - land) * 260}px) scale(${1.25 - 0.25 * land}) rotate(${(1 - land) * -6}deg)`,
          boxShadow: "0 50px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.1)",
        }}
      >
        <div
          style={{
            width: 300,
            height: 368,
            backgroundImage: `url(${SITE()})`,
            backgroundPosition: "-964px -1045px",
            backgroundSize: "1280px 1600px",
            transform: "scale(1.6667)",
            transformOrigin: "0 0",
          }}
        />
      </div>
      <div style={{ position: "absolute", top: 1130, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", height: 110 }}>
        <Shine size={92} weight={800} sweep={interpolate(f, [52, 76], [0, 1], clamp)} style={{ letterSpacing: -2 }}>
          {main}
        </Shine>
        <Plain size={92} weight={800} color="#525a66" style={{ letterSpacing: -2 }}>{tld}</Plain>
        <div style={{ width: 5, height: 92, marginLeft: 8, background: WHITE, opacity: cursorOn ? 1 : 0 }} />
      </div>
      <Col top={1300} gap={30}>
        <Pop at={54}><Plain size={46} weight={400}>takie porsche znajdziesz na autopoleasingu.pl</Plain></Pop>
        <Pop at={66}><Plain size={46} weight={400} color="#6b7482" style={{ fontStyle: "italic" }}>po leasingu, za ułamek ceny.</Plain></Pop>
      </Col>
    </>
  );
}

const COMPONENTS: Record<string, (p: { dur: number }) => ReactNode> = {
  hook: S1,
  car: S2,
  price: S3,
  salary: S4,
  counter: S5,
  result: S6,
  flyover: S7,
  end: S8,
};

export function PorscheReel({ audio }: { audio: boolean }) {
  return (
    <AbsoluteFill>
      <Background />
      {SCENES.map((s, i) => {
        const C = COMPONENTS[s.id];
        return (
          <Sequence key={s.id} from={START[i]} durationInFrames={s.frames} name={s.id}>
            <SceneShell dur={i === SCENES.length - 1 ? s.frames + 100 : s.frames}>
              <C dur={s.frames} />
            </SceneShell>
            {audio && s.vo ? <Audio src={staticFile(`porsche/vo-${s.id}.mp3`)} /> : null}
          </Sequence>
        );
      })}
      {audio
        ? SFX.map((x, i) => (
            <Sequence key={i} from={x.at}>
              <Audio
                src={staticFile(`porsche/${x.file}`)}
                loop={x.file === "bed.mp3"}
                volume={(f) => (x.file === "bed.mp3" ? x.volume * interpolate(f, [0, 10, TOTAL - 30, TOTAL], [0, 1, 1, 0], clamp) : x.volume)}
              />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
}
