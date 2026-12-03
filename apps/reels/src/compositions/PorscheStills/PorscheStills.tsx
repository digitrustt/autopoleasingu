import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { GEIST } from "../../brand/fonts";

/*
 * STATYCZNE PODGLADY scen rolki "ile pensji kosztuje porsche?".
 * Jedna klatka na scene (props.scene 1-8), bez animacji. Jedno, stale tlo.
 */

export const SHINE = "linear-gradient(180deg, #ffffff 0%, #dfe6ee 45%, #8e99a8 100%)";
const SOFT = "#8b95a1";

/** Jednolite tlo strony: --color-ink z apps/web/app/globals.css. */
export const INK = "#0b0d10";
export function Background() {
  return <AbsoluteFill style={{ background: INK }} />;
}

const shine = (size: number, weight = 600, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: GEIST,
  fontSize: size,
  fontWeight: weight,
  letterSpacing: -size * 0.03,
  lineHeight: 1.05,
  backgroundImage: SHINE,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  textTransform: "none",
  ...extra,
});

const white = (size: number, weight = 600, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: GEIST,
  fontSize: size,
  fontWeight: weight,
  letterSpacing: -size * 0.03,
  lineHeight: 1.05,
  color: "#f2f5f9",
  ...extra,
});

const small = (size = 40, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: GEIST,
  fontSize: size,
  fontWeight: 400,
  color: "#f2f5f9",
  letterSpacing: -0.5,
  ...extra,
});

function Center({ children, top = 0, gap = 28 }: { children: ReactNode; top?: number; gap?: number }) {
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap, textAlign: "center", paddingTop: top }}
    >
      {children}
    </AbsoluteFill>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return (
    <div style={{ position: "absolute", left: 48, bottom: 48, ...small(26, { color: "#5b6572", border: "1px solid #2a323d", padding: "8px 16px", borderRadius: 999 }) }}>
      {children}
    </div>
  );
}

/* ---------- placeholdery ---------- */

export function CarSilhouette({ width = 1300, opacity = 1 }: { width?: number; opacity?: number }) {
  return <img src={staticFile("stills/porsche.png")} style={{ width, opacity, filter: "drop-shadow(0 40px 40px rgba(0,0,0,0.6))" }} />;
}

function CarSilhouetteOld({ width = 1300, opacity = 1 }: { width?: number; opacity?: number }) {
  return (
    <svg width={width} viewBox="0 0 1000 300" style={{ opacity }}>
      <defs>
        <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a4352" />
          <stop offset="1" stopColor="#12161d" />
        </linearGradient>
      </defs>
      <path
        d="M30 215 C30 190 60 180 110 172 C170 160 230 112 320 78 C390 52 470 48 540 56 C620 66 700 118 760 140 C850 150 940 165 965 195 C972 205 972 215 965 222 L930 224 C925 180 840 180 835 224 L290 226 C285 180 200 180 195 226 L45 228 C35 226 30 222 30 215 Z"
        fill="url(#body)"
        stroke="#4a5566"
        strokeWidth="2"
      />
      <path d="M330 92 C400 66 470 64 530 72 C590 82 650 122 700 142 L360 142 Z" fill="#0c0f14" stroke="#4a5566" strokeWidth="2" />
      <circle cx="242" cy="226" r="52" fill="#0b0d11" stroke="#4a5566" strokeWidth="3" />
      <circle cx="242" cy="226" r="26" fill="#252c37" />
      <circle cx="882" cy="226" r="52" fill="#0b0d11" stroke="#4a5566" strokeWidth="3" />
      <circle cx="882" cy="226" r="26" fill="#252c37" />
    </svg>
  );
}

function Note({ w = 300, h = 140, rot = 0, style }: { w?: number; h?: number; rot?: number; style?: CSSProperties }) {
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: 10,
        background: "linear-gradient(135deg, #5a6f62 0%, #3d4f45 100%)",
        border: "2px solid #7f9486",
        transform: `rotate(${rot}deg)`,
        boxShadow: "0 12px 30px rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...small(48, { color: "#cfe0d4", fontWeight: 600 }),
        ...style,
      }}
    >
      <div style={{ width: h * 0.55, height: h * 0.55, borderRadius: "50%", border: "2px solid #9cb2a3", display: "flex", alignItems: "center", justifyContent: "center", fontSize: h * 0.22 }}>
        zł
      </div>
    </div>
  );
}

function Stack({ n, w = 360 }: { n: number; w?: number }) {
  return (
    <div style={{ position: "relative", width: w, height: n * 10 + 150 }}>
      {Array.from({ length: n }).map((_, i) => (
        <Note
          key={i}
          w={w}
          h={150}
          rot={((i * 7) % 5) - 2}
          style={{ position: "absolute", left: ((i * 13) % 17) - 8, bottom: i * 10 }}
        />
      ))}
    </div>
  );
}

function FallingNotes() {
  const pos = [
    [80, 40, -14], [250, 150, 10], [30, 280, 18], [210, 400, -8], [120, 520, 12],
  ];
  return (
    <>
      {pos.map(([x, y, r], i) => (
        <Note key={i} w={220} h={100} rot={r} style={{ position: "absolute", left: 330 + x, top: 640 + y, opacity: 0.95 - i * 0.12, fontSize: 34 }} />
      ))}
    </>
  );
}

/* ---------- sceny ---------- */

function S1() {
  return (
    <Center>
      <div style={white(150, 600)}>ile pensji</div>
      <div style={white(150, 600)}>kosztuje</div>
      <div style={shine(190, 700)}>porsche?</div>
    </Center>
  );
}

function S2() {
  return (
    <>
      <Center top={-120}>
        <div style={{ transform: "translateX(-40px)" }}>
          <CarSilhouette width={1000} />
        </div>
        <div style={{ ...small(34, { color: "#5b6572" }), marginTop: -10 }}>kierunek jazdy →</div>
      </Center>
      <div style={{ position: "absolute", bottom: 380, width: "100%", textAlign: "center", ...white(84, 600) }}>911 carrera</div>
      <Tag>zdjęcie: porsche 911 (992), materiał prasowy porsche</Tag>
    </>
  );
}

function S3() {
  return (
    <Center>
      <div style={shine(200, 700, { whiteSpace: "nowrap" })}>688 000 zł</div>
      <div style={small(56)}>nowe, cena bazowa</div>
      <div style={{ marginTop: 140, opacity: 0.35 }}>
        <CarSilhouette width={620} />
      </div>
    </Center>
  );
}

/* Groszowki: metaliczne monety (CSS), stos widziany lekko z gory. */
export function Coin({ d = 200, tilt = 0.32, rot = 0, style }: { d?: number; tilt?: number; rot?: number; style?: CSSProperties }) {
  return (
    <div style={{ position: "absolute", width: d, height: d * tilt + 18, transform: `rotate(${rot}deg)`, ...style }}>
      <div style={{ position: "absolute", left: 0, top: 18, width: d, height: d * tilt, borderRadius: "50%", background: "linear-gradient(90deg, #6b4a22 0%, #b9874a 45%, #5a3d1b 100%)" }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: d,
          height: d * tilt,
          borderRadius: "50%",
          background: "radial-gradient(ellipse at 35% 30%, #ffe3b0 0%, #d9a15c 35%, #9c6a2f 75%, #6e4a20 100%)",
          boxShadow: "inset 0 0 0 4px rgba(255,230,190,0.35), inset 0 0 0 10px rgba(120,80,30,0.25)",
        }}
      />
    </div>
  );
}

function CoinPile({ n, d = 230 }: { n: number; d?: number }) {
  const h = 16;
  return (
    <div style={{ position: "relative", width: d * 1.9, height: n * h + d * 0.32 + 40 }}>
      {Array.from({ length: n }).map((_, i) => {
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
  );
}

function FallingCoins({ top }: { top: number }) {
  const c: [number, number, number, number][] = [
    [-160, 0, 0.55, -18], [90, 110, 0.75, 22], [-40, 230, 0.45, 8], [150, 330, 0.62, -30], [-140, 420, 0.8, 14],
  ];
  return (
    <>
      {c.map(([x, y, tilt, r], i) => (
        <Coin key={i} d={150} tilt={tilt} rot={r} style={{ left: 540 - 75 + x, top: top + y, opacity: 1 - i * 0.1 }} />
      ))}
    </>
  );
}

function S4() {
  return (
    <>
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}>
        <div style={small(54)}>średnia pensja netto</div>
        <div style={shine(210, 700)}>6 741 zł</div>
      </div>
      <FallingCoins top={760} />
      <div style={{ position: "absolute", left: "50%", bottom: 300, transform: "translateX(-50%)" }}>
        <CoinPile n={3} />
      </div>
      <Tag>placeholder: monety rysowane</Tag>
    </>
  );
}

function S5() {
  return (
    <>
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
        <div style={small(54)}>pensje netto</div>
        <div style={shine(300, 700)}>60</div>
      </div>
      <FallingCoins top={760} />
      <div style={{ position: "absolute", left: "50%", bottom: 300, transform: "translateX(-50%)" }}>
        <CoinPile n={21} />
      </div>
      <Tag>placeholder: monety rysowane</Tag>
    </>
  );
}

function S6() {
  return (
    <Center gap={10}>
      <div style={shine(560, 800, { letterSpacing: -24, filter: "drop-shadow(0 0 80px rgba(160,190,230,0.25))" })}>102</div>
      <div style={{ ...small(80) }}>pensji netto</div>
      <div style={{ ...small(40), marginTop: 20 }}>około 8,5 roku bez wydawania ani złotówki</div>
    </Center>
  );
}

function S7() {
  const crop = (x: number, y: number, w: number, h: number, z: number, tx: number, ty: number, rot: number): CSSProperties => ({
    position: "absolute",
    left: tx,
    top: ty,
    width: w,
    height: h,
    backgroundImage: `url(${staticFile("stills/site.png")})`,
    backgroundPosition: `-${x}px -${y}px`,
    backgroundSize: "1280px 1600px",
    borderRadius: 14,
    transform: `translateZ(${z}px) rotateZ(${rot}deg)`,
    boxShadow: "0 60px 90px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08)",
  });
  return (
    <>
      <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 38%" }}>
        <div
          style={{
            position: "absolute",
            left: 110,
            top: 230,
            width: 1280,
            height: 1600,
            transformStyle: "preserve-3d",
            transform: "rotateX(62deg) rotateZ(-24deg) scale(0.95)",
            transformOrigin: "50% 50%",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `url(${staticFile("stills/site.png")})`,
              backgroundSize: "1280px 1600px",
              borderRadius: 18,
              opacity: 0.85,
              boxShadow: "0 0 0 1px rgba(255,255,255,0.1), 0 80px 140px rgba(0,0,0,0.7)",
            }}
          />
          <div style={crop(16, 290, 300, 352, 120, 16, 290, 0)} />
          <div style={crop(648, 660, 300, 368, 220, 648, 660, 0)} />
          <div style={crop(964, 1045, 300, 368, 330, 964, 1045, 0)} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0b0d10 0%, rgba(11,13,16,0) 28%, rgba(11,13,16,0) 75%, #0b0d10 100%)" }} />
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", ...white(76, 600) }}>takie auta kosztują ułamek</div>
      <Tag>podgląd z zrzutu ekranu strony; zdjęcia aut tylko poglądowo</Tag>
    </>
  );
}

function S8() {
  const typed = "autopoleasi";
  return (
    <>
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", ...white(88, 600), lineHeight: 1.1 }}>
        auta premium<br />po leasingu
      </div>
      <div
        style={{
          position: "absolute",
          left: 290,
          top: 440,
          width: 500,
          height: 614,
          borderRadius: 24,
          boxShadow: "0 50px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.1)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: 300,
            height: 368,
            backgroundImage: `url(${staticFile("stills/site.png")})`,
            backgroundPosition: "-964px -1045px",
            backgroundSize: "1280px 1600px",
            transform: "scale(1.6667)",
            transformOrigin: "0 0",
          }}
        />
      </div>
      <div style={{ position: "absolute", top: 1130, width: "100%", display: "flex", justifyContent: "center", ...shine(92, 800, { letterSpacing: -2 }) }}>
        <span>{typed}</span>
        <span style={{ WebkitTextFillColor: "#e8edf3", marginLeft: 6, fontWeight: 300 }}>|</span>
      </div>
      <div style={{ position: "absolute", top: 1300, width: "100%", textAlign: "center", ...small(46, { color: "#d6dce5", whiteSpace: "nowrap" }) }}>
        takie porsche znajdziesz na autopoleasingu.pl
      </div>
      <div style={{ position: "absolute", top: 1380, width: "100%", textAlign: "center", ...small(46, { fontStyle: "italic", color: "#6b7482" }) }}>
        po leasingu, za ułamek ceny.
      </div>
      <Tag>karta i logo: zrzut strony, tekst logo pisany (klatka w połowie)</Tag>
    </>
  );
}

export type StillProps = { scene: number };

export function PorscheStill({ scene }: StillProps) {
  const S = [S1, S2, S3, S4, S5, S6, S7, S8][scene - 1] ?? S1;
  return (
    <AbsoluteFill>
      <Background />
      <S />
    </AbsoluteFill>
  );
}
