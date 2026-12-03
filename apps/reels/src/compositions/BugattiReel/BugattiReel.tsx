import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import {
  Car,
  ClockChip,
  FuelRing,
  Glass,
  INK,
  PumpGlyph,
  SHINE,
  SOFT,
  Speedo,
  TyreIcon,
  WARN,
  WHITE,
  shine,
  soft,
  white,
} from "../BugattiStills/BugattiStills";
import { OutroReel } from "../OutroReel/OutroReel";
import { LOAD_START, TOTAL as OUTRO_FRAMES } from "../OutroReel/script";
import { BODY, FPS, SCENES, SFX, START, at } from "./script";

/*
 * Rolka C "bugatti chiron: 9 minut do pustego baku". Jedna ciagla os czasu (bez <Sequence> na
 * obraz), bo elementy przechodza miedzy scenami: pierscien paliwa zyje w scenach 1-2, a potem
 * zapada sie w punkt, z ktorego rozkwita predkosciomierz. Jedno tlo, gradient tylko na kluczowym.
 */

export { FPS };
export const totalFrames = (endCard: boolean) => BODY + (endCard ? OUTRO_FRAMES : 0);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
const easeIn = Easing.bezier(0.5, 0, 0.75, 0);

const sp = (t: number, cfg: { damping?: number; stiffness?: number; mass?: number } = {}) =>
  spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 180, mass: 0.7, ...cfg } });

/** Wejscie sprezynowe: uniesienie, skala, rozmycie. t = klatki od startu wejscia. */
function pop(t: number, from = 60, scale0 = 0.9): CSSProperties {
  const s = sp(t);
  return {
    opacity: interpolate(t, [0, 5], [0, 1], clamp),
    transform: `translateY(${(1 - s) * from}px) scale(${scale0 + (1 - scale0) * s})`,
    filter: `blur(${interpolate(t, [0, 8], [16, 0], clamp)}px)`,
  };
}
/** Wyjscie: szybsze od wejscia, w gore z rozmyciem. t = klatki do konca sceny (dur - local). */
function leave(left: number, len = 9, dy = -70): CSSProperties {
  const k = interpolate(left, [0, len], [1, 0], clamp) ** 2;
  if (k <= 0) return {};
  return { opacity: 1 - k, transform: `translateY(${k * dy}px) scale(${1 + 0.05 * k})`, filter: `blur(${k * 14}px)` };
}
const merge = (...s: CSSProperties[]): CSSProperties => {
  const transform = s.map((x) => x.transform).filter(Boolean).join(" ");
  const opacity = s.reduce((a, x) => a * (x.opacity === undefined ? 1 : Number(x.opacity)), 1);
  const blur = s.map((x) => x.filter).filter(Boolean).join(" ");
  return { opacity, transform: transform || undefined, filter: blur || undefined };
};

const Abs = ({ top, children, gap = 0, style }: { top: number; children: ReactNode; gap?: number; style?: CSSProperties }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap, textAlign: "center", ...style }}>
    {children}
  </div>
);

/** Tekst litera po literze (kazda z wlasnym, lekko opoznionym wejsciem). */
function Letters({ text, t, style, stagger = 1.1 }: { text: string; t: number; style: CSSProperties; stagger?: number }) {
  return (
    <div style={{ display: "flex", ...style }}>
      {[...text].map((ch, i) => (
        <span key={i} style={{ display: "inline-block", whiteSpace: "pre", ...pop(t - i * stagger, 40, 0.7) }}>
          {ch}
        </span>
      ))}
    </div>
  );
}

const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ---------- sceny 1-2: pierscien paliwa (wspolny element) ---------- */

function Fuel({ f }: { f: number }) {
  const s2 = START[1];
  const end = START[2];
  if (f >= end) return null;
  const t2 = f - s2;
  const d2 = SCENES[1].frames;
  // poziom: napelnianie (scena 1), potem liniowy spadek w tempie zegara (scena 2)
  const fill = interpolate(f, [4, 62], [0, 1], { ...clamp, easing: easeOut });
  const drain = interpolate(t2, [10, d2 - 12], [0, 0.96], clamp);
  const p = f < s2 ? fill : 1 - drain;
  const warnK = f < s2 ? 0 : interpolate(p, [0.06, 0.16], [1, 0], clamp);
  const secs = f < s2 ? 540 : 540 * p;
  // "oddech" po napelnieniu
  const breathe = 1 + 0.025 * Math.sin(interpolate(f, [62, 80], [0, Math.PI], clamp));
  // przejscie 2->3: zapadniecie w punkt
  const col = interpolate(f, [end - 11, end], [0, 1], { ...clamp, easing: easeIn });
  const ringStyle: CSSProperties = {
    transform: `scale(${breathe * (1 - 0.85 * col)})`,
    opacity: 1 - col,
    filter: col > 0 ? `blur(${col * 10}px)` : undefined,
  };
  const n = Math.round(p * 100);
  return (
    <>
      <Abs top={290} style={merge(pop(f - 6, 60), leave(end - f, 9, -40))}>
        <ClockChip time={mmss(secs)} warn={warnK > 0.5} />
      </Abs>
      <Abs top={480} style={ringStyle}>
        <div style={{ position: "relative", width: 800, height: 800 }}>
          <div style={{ position: "absolute", inset: 0, opacity: 1 - warnK }}>
            <FuelRing size={800} p={p} />
          </div>
          <div style={{ position: "absolute", inset: 0, opacity: warnK }}>
            <FuelRing size={800} p={p} warn />
          </div>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...pop(f - 2, 30) }}>
            <PumpGlyph s={76} color={warnK > 0.5 ? WARN : SOFT} />
            <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 6 }}>
              <div style={warnK > 0.5 ? white(250, 700, { color: WARN, letterSpacing: -10 }) : shine(250, 700, { letterSpacing: -10 })}>{n}</div>
              <div style={white(90, 500, { color: SOFT })}>l</div>
            </div>
          </div>
        </div>
      </Abs>
      {/* naglowki: scena 1 ucieka w gore, scena 2 wjezdza (match cut, bez ciecia) */}
      {f < s2 + 10 && (
        <Abs top={1370} style={merge(pop(f - 40, 50), leave(s2 + 8 - f, 9))}>
          <div style={white(110, 600, { letterSpacing: -3 })}>
            100 l / <span style={shine(110, 700)}>9 min</span>
          </div>
        </Abs>
      )}
      {f >= s2 && (
        <Abs top={1370} style={merge(pop(t2 - 6, 50), leave(end - f, 9))}>
          <div style={white(104, 600, { letterSpacing: -3 })}>
            pełny gaz ={" "}
            <span style={warnK > 0.5 ? white(104, 700, { color: WARN, letterSpacing: -3 }) : shine(104, 700)}>pusty bak</span>
          </div>
        </Abs>
      )}
    </>
  );
}

/* ---------- scena 3: predkosciomierz ---------- */

function Speed({ f }: { f: number }) {
  const s = START[2];
  const dur = SCENES[2].frames;
  const t = f - s;
  if (t < 0 || t >= dur) return null;
  const ramp = interpolate(t, [6, 92], [0, 421], { ...clamp, easing: easeInOut });
  const settle = interpolate(t, [92, 112], [0, 1], { ...clamp, easing: easeOut });
  const v = t < 92 ? ramp : 421 - 8 * settle;
  const bloom = sp(t, { damping: 13, stiffness: 140, mass: 0.8 });
  const streaks = interpolate(v, [230, 380], [0, 1], clamp) * interpolate(t, [96, 112], [1, 0], clamp);
  const leaving = interpolate(t, [dur - 11, dur], [0, 1], { ...clamp, easing: easeIn });
  const shake = t > 60 && t < 96 ? Math.sin(t * 2.7) * 2.2 * interpolate(t, [60, 80, 96], [0, 1, 0], clamp) : 0;
  return (
    <>
      {streaks > 0 &&
        Array.from({ length: 16 }).map((_, i) => {
          const y = 200 + ((i * 97) % 1500);
          const w = 220 + ((i * 53) % 340);
          const speed = 70 + ((i * 31) % 50);
          const x = 1300 - ((t * speed + i * 211) % 2000);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                top: y,
                left: x,
                width: w,
                height: 3,
                borderRadius: 3,
                opacity: streaks * (0.15 + ((i * 13) % 10) / 30),
                background: "linear-gradient(90deg, rgba(255,255,255,0.0), rgba(255,255,255,0.9))",
              }}
            />
          );
        })}
      <Abs
        top={270}
        style={{
          opacity: interpolate(t, [0, 5], [0, 1], clamp) * (1 - leaving),
          transform: `translate(${shake}px, ${-leaving * 260}px) scale(${(0.2 + 0.8 * bloom) * (1 - 0.4 * leaving)})`,
          filter: leaving > 0 ? `blur(${leaving * 10}px)` : undefined,
        }}
      >
        <Speedo size={880} v={v} warm={v > 300} />
      </Abs>
      <Abs top={1010} style={merge(pop(t - 4, 50), { transform: `translateX(${-leaving * 420}px)`, opacity: 1 - leaving })}>
        <div style={shine(250, 700, { letterSpacing: -9 })}>{Math.round(v)}</div>
        <div style={soft(54)}>km/h</div>
      </Abs>
      <Abs top={1430} style={merge(pop(t - 104, 50), leave(dur - t, 9))}>
        <div style={white(98, 600, { letterSpacing: -3 })}>
          rekord: <span style={shine(98, 700)}>413 km/h</span>
        </div>
      </Abs>
    </>
  );
}

/* ---------- scena 4: opony ---------- */

function Tyres({ f }: { f: number }) {
  const s = START[3];
  const dur = SCENES[3].frames;
  const t = f - s;
  if (t < 0 || t >= dur) return null;
  const price = Math.round(interpolate(t, [20, 108], [0, 45000], { ...clamp, easing: easeOut }) / 500) * 500;
  const bar = interpolate(t, [118, 140], [0, 1], { ...clamp, easing: easeInOut });
  const out = leave(dur - t, 10, -160);
  return (
    <>
      <Abs top={300} style={merge(pop(t - 2, 50), out)}>
        <Letters text="4 opony" t={t - 2} style={white(120, 600, { letterSpacing: -4 })} />
      </Abs>
      <div style={{ position: "absolute", top: 480, left: 0, right: 0, display: "flex", justifyContent: "center", ...merge(pop(t - 6, 260, 0.92), out) }}>
        <Glass w={860} h={840} r={72}>
          <div style={{ position: "absolute", left: 150, top: 70, display: "grid", gridTemplateColumns: "250px 250px", gap: 60 }}>
            {[0, 1, 2, 3].map((i) => {
              const tt = t - 14 - i * 8;
              const sp1 = sp(tt, { damping: 11, stiffness: 200, mass: 0.8 });
              return (
                <div
                  key={i}
                  style={{
                    width: 250,
                    height: 250,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: interpolate(tt, [0, 4], [0, 1], clamp),
                    transform: `translateY(${(1 - sp1) * -140}px) rotate(${(1 - sp1) * -120}deg) scale(${0.6 + 0.4 * sp1})`,
                  }}
                >
                  <TyreIcon s={240} />
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 650, textAlign: "center", ...pop(t - 18, 30) }}>
            <div style={shine(110, 700, { letterSpacing: -4 })}>ok. {fmt(price)} zł</div>
          </div>
        </Glass>
      </div>
      <Abs top={1430} gap={26} style={out}>
        <div style={{ position: "relative", width: 760, height: 18, opacity: bar > 0 ? 1 : 0 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 9, background: "rgba(255,255,255,0.08)" }} />
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${bar * 100}%`, borderRadius: 9, background: SHINE }} />
          <div style={{ position: "absolute", left: -14, top: -11, width: 40, height: 40, borderRadius: 20, background: "#fff", boxShadow: "0 0 24px rgba(255,255,255,0.5)", ...pop(t - 116, 0, 0.3) }} />
          <div style={{ position: "absolute", left: `calc(${bar * 100}% - 26px)`, top: -11, width: 40, height: 40, borderRadius: 20, background: "#fff", boxShadow: "0 0 24px rgba(255,255,255,0.5)", ...pop(t - 116, 0, 0.3) }} />
        </div>
        <div style={{ ...white(78, 600, { letterSpacing: -2 }), ...pop(t - 128, 40) }}>
          do <span style={shine(78, 700)}>150 000 zł</span>
        </div>
        <div style={{ ...soft(30, { color: "#5b6572" }), ...pop(t - 136, 20) }}>zakres z parkers i supercar blondie, przeliczony na zł (kursy przybliżone)</div>
      </Abs>
    </>
  );
}

/* ---------- scena 5: przebieg do wymiany ---------- */

function Service({ f }: { f: number }) {
  const s = START[4];
  const dur = SCENES[4].frames;
  const t = f - s;
  if (t < 0 || t >= dur) return null;
  const p = interpolate(t, [16, 98], [0, 1], { ...clamp, easing: easeInOut });
  const col = interpolate(t, [dur - 11, dur], [0, 1], { ...clamp, easing: easeIn });
  const collapse: CSSProperties = col > 0 ? { opacity: 1 - col, transform: `scale(${1 - 0.9 * col})`, filter: `blur(${col * 8}px)` } : {};
  return (
    <>
      <Abs top={300} style={leave(dur - t, 9)}>
        <Letters text="co kilka tysięcy km" t={t - 2} stagger={0.8} style={white(112, 600, { letterSpacing: -4 })} />
      </Abs>
      <div style={{ position: "absolute", top: 500, left: 0, right: 0, display: "flex", justifyContent: "center", ...merge(pop(t - 6, 240, 0.92), collapse) }}>
        <Glass w={860} h={900} r={72}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center" }}>
            <FuelRing size={500} p={p}>
              <div style={{ transform: `rotate(${p * 540}deg)` }}>
                <TyreIcon s={150} />
              </div>
            </FuelRing>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 610, textAlign: "center" }}>
            <div style={shine(150, 700, { letterSpacing: -6 })}>
              {fmt(p * 3200)} <span style={white(70, 500, { color: SOFT })}>km</span>
            </div>
            <div style={{ ...white(64, 500), marginTop: 6, ...pop(t - 100, 30) }}>lub 1,5 roku</div>
          </div>
        </Glass>
      </div>
      <Abs top={1470} style={leave(dur - t, 9)}>
        <div style={{ ...soft(46, { color: "#c3ccd6" }), ...pop(t - 108, 30) }}>opony do wymiany · chiron pur sport</div>
        <div style={{ ...soft(38), marginTop: 10, ...pop(t - 114, 30) }}>akcja serwisowa bugatti, 2022</div>
      </Abs>
    </>
  );
}

/* ---------- scena 6: pytanie ---------- */

function Question({ f, endCard }: { f: number; endCard: boolean }) {
  const s = START[5];
  const dur = SCENES[5].frames;
  const t = f - s;
  if (t < 0 || (endCard && t >= dur) || (!endCard && t > dur)) return null;
  const glow = interpolate(t, [0, 30], [0.2, 1], clamp) * (1 + 0.08 * Math.sin(t / 6));
  const big = sp(t - 18, { damping: 10, stiffness: 170, mass: 0.7 });
  const out = endCard ? leave(dur - t, 10, 120) : {};
  return (
    <>
      <Abs top={380} style={merge(pop(t, 80, 0.94), out)}>
        <div style={{ transform: `translateX(${interpolate(t, [0, 24], [-60, 0], { ...clamp, easing: easeOut })}px)` }}>
          <Car width={1040} glow={glow} reflect />
        </div>
      </Abs>
      <Abs top={960} gap={8} style={out}>
        <div style={{ ...white(124, 600, { letterSpacing: -4 }), ...pop(t - 8, 50) }}>dałbyś</div>
        <div
          style={{
            ...shine(250, 800, { letterSpacing: -10 }),
            opacity: interpolate(t - 18, [0, 3], [0, 1], clamp),
            transform: `scale(${1.3 - 0.3 * big})`,
            filter: `blur(${interpolate(t - 18, [0, 6], [14, 0], clamp)}px) drop-shadow(0 0 ${40 * (1 - big) + 20}px rgba(200,220,255,0.25))`,
          }}
        >
          radę?
        </div>
        <div style={{ ...soft(58), marginTop: 12, ...pop(t - 34, 40) }}>utrzymać takie auto</div>
      </Abs>
    </>
  );
}

/* ---------- opcjonalnie: klatka koncowa ---------- */

function End({ f }: { f: number }) {
  const t = f - BODY;
  if (t < 0) return null;
  const word = "autopoleasingu";
  const n = Math.floor(interpolate(t, [4, 30], [0, word.length], clamp));
  return (
    <Abs top={760} gap={36}>
      <div style={{ display: "flex", ...shine(100, 800, { letterSpacing: -3 }) }}>
        <span>{word.slice(0, n)}</span>
        <span style={{ WebkitTextFillColor: "#525a66", opacity: n >= word.length ? 1 : 0 }}>.pl</span>
      </div>
      <div style={{ ...soft(52, { color: "#c3ccd6" }), ...pop(t - 34, 30) }}>auta premium po leasingu</div>
    </Abs>
  );
}

export type BugattiReelProps = { audio: boolean; endCard: boolean };

export function BugattiReel({ audio, endCard }: BugattiReelProps) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: INK, color: WHITE }}>
      <Fuel f={f} />
      <Speed f={f} />
      <Tyres f={f} />
      <Service f={f} />
      <Question f={f} endCard={endCard} />
      {endCard && (
        <Sequence from={BODY} name="outro">
          <OutroReel audio={audio} ghost={false} />
        </Sequence>
      )}
      {audio && (
        <>
          {SCENES.map((s, i) => (
            <Sequence key={s.id} from={START[i] + 4} name={`vo-${s.id}`}>
              <Audio src={staticFile(`bugatti/vo-${s.id}.mp3`)} />
            </Sequence>
          ))}
          {endCard && (
            <Sequence from={BODY + LOAD_START + 6} name="vo-outro">
              <Audio src={staticFile("bugatti/vo-outro.mp3")} />
            </Sequence>
          )}
          {SFX.map((x, i) => (
            <Sequence key={i} from={Math.max(0, x.at)} name={x.file}>
              <Audio src={staticFile(`bugatti/${x.file}`)} volume={x.volume} />
            </Sequence>
          ))}
        </>
      )}
    </AbsoluteFill>
  );
}

export { at };
