import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { GEIST } from "../../brand/fonts";
import { Logo } from "../../brand/Logo";
import { DEAL, DEAL_INK, INK, TEXT, TEXT_SOFT } from "../../brand/palette";
import { SAMPLE_DEAL } from "../../data/deal";
import { formatKm, formatPln, fuelLabel } from "../../data/format";
import {
  Backdrop,
  Eyebrow,
  GRAD_DEAL,
  GRAD_TEXT,
  Kinetic,
  Orb,
  Scene,
  clamp,
  easeInOut,
  easeOut,
} from "./parts";
import { OVERLAP, SCENES, STARTS } from "./script";

const D = SAMPLE_DEAL;

/** Szklana karta oferty — czysta wersja prezentacyjna OfferCard ze strony. */
function GlassCard({
  rotY,
  rotX,
  scale = 1,
  price,
  showBadge,
  badgeP = 1,
}: {
  rotY: number;
  rotX: number;
  scale?: number;
  price: string;
  showBadge: boolean;
  badgeP?: number;
}) {
  return (
    <div style={{ perspective: 1800 }}>
      <div
        style={{
          width: 820,
          padding: 52,
          borderRadius: 56,
          fontFamily: GEIST,
          color: TEXT,
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 40%, rgba(52,211,153,0.10) 100%)",
          border: "1.5px solid rgba(255,255,255,0.22)",
          boxShadow:
            "0 80px 140px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.35), inset 0 -40px 80px rgba(52,211,153,0.07)",
          backdropFilter: "blur(30px)",
          transform: `rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${scale})`,
          transformStyle: "preserve-3d",
        }}
      >
        <div style={{ fontSize: 30, letterSpacing: 6, color: TEXT_SOFT, textTransform: "uppercase" }}>
          {D.year} · {formatKm(D.mileageKm ?? 0)} · {fuelLabel(D.fuel)}
        </div>
        <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -3, marginTop: 14 }}>
          {D.make} {D.model}
        </div>
        <div style={{ fontSize: 34, color: TEXT_SOFT, marginTop: 6 }}>{D.trim}</div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 56 }}>
          <div
            style={{
              fontSize: 104,
              fontWeight: 800,
              letterSpacing: -4,
              backgroundImage: showBadge ? GRAD_DEAL : GRAD_TEXT,
              WebkitBackgroundClip: "text",
              color: "transparent",
              WebkitTextFillColor: "transparent",
            }}
          >
            {price}
          </div>
          {showBadge && (
            <div
              style={{
                transform: `scale(${0.6 + badgeP * 0.4})`,
                opacity: badgeP,
                padding: "18px 30px",
                borderRadius: 999,
                background: DEAL,
                color: DEAL_INK,
                fontSize: 32,
                whiteSpace: "nowrap",
                fontWeight: 800,
                boxShadow: "0 0 80px rgba(52,211,153,0.55)",
              }}
            >
              −{Math.round(D.dealScore * 100)}% pod rynkiem
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Center({ children, top = 0 }: { children: React.ReactNode; top?: number }) {
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: top }}>
      {children}
    </AbsoluteFill>
  );
}

/* S1 — hook: wielki tekst, kamera wjezdza w "?" */
function Hook() {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 160], [1, 1.12], { ...clamp, easing: easeInOut });
  return (
    <AbsoluteFill>
      <Backdrop drift={0} />
      <Orb size={340} x={-90} y={300} phase={0} />
      <Orb size={180} x={850} y={1230} phase={2} speed={1.3} />
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 52%" }}>
        <Center top={-60}>
          <Eyebrow at={4}>Rynek aut</Eyebrow>
          <div style={{ height: 40 }} />
          <Kinetic text="Przepłacasz" size={158} inAt={8} outAt={136} />
          <Kinetic text="za auto?" size={158} inAt={20} outAt={140} style={{ marginTop: 6 }} />
        </Center>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/* S2 — rynek: lawina kart w perspektywie, kamera dolly do przodu */
function Market() {
  const f = useCurrentFrame();
  const dolly = interpolate(f, [0, 160], [0, 1], { ...clamp, easing: easeInOut });
  const cards = Array.from({ length: 14 }, (_, i) => i);
  return (
    <AbsoluteFill>
      <Backdrop drift={1} hue={-10} />
      <AbsoluteFill style={{ perspective: 1400, perspectiveOrigin: "50% 45%" }}>
        <AbsoluteFill style={{ transformStyle: "preserve-3d", transform: `rotateX(52deg) translateY(${300 + dolly * 640}px) translateZ(${60 + dolly * 420}px) scale(1.25)` }}>
          {cards.map((i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const price = 62_000 + ((i * 7919) % 41) * 1_300;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 190 + col * 400,
                  top: 100 - row * 360,
                  width: 360,
                  height: 280,
                  borderRadius: 36,
                  padding: 30,
                  fontFamily: GEIST,
                  color: TEXT,
                  background: "linear-gradient(150deg, rgba(255,255,255,0.14), rgba(255,255,255,0.03))",
                  border: "1.5px solid rgba(255,255,255,0.18)",
                  boxShadow: "0 30px 70px rgba(0,0,0,0.5)",
                  opacity: interpolate(f, [i * 3, i * 3 + 20], [0, 1], clamp),
                }}
              >
                <div style={{ width: "100%", height: 130, borderRadius: 22, background: `linear-gradient(${120 + i * 17}deg, rgba(52,211,153,${0.15 + (i % 3) * 0.1}), rgba(60,90,140,0.25))` }} />
                <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -1, marginTop: 22 }}>{formatPln(price)}</div>
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${INK} 0%, rgba(11,13,16,0) 30%, rgba(11,13,16,0) 62%, ${INK} 100%)` }} />
      <Center top={-60}>
        <Kinetic text="Tysiące ofert." size={128} inAt={6} outAt={136} />
        <div style={{ height: 28 }} />
        <Kinetic text="Dziesiątki tysięcy różnicy." size={74} inAt={22} outAt={140} weight={700} gradient={GRAD_DEAL} stagger={1} />
      </Center>
    </AbsoluteFill>
  );
}

/* S3 — wycena: cena rynkowa spada do ceny oferty, wyskakuje plakietka */
function DealScene() {
  const f = useCurrentFrame();
  const t = interpolate(f, [40, 110], [0, 1], { ...clamp, easing: easeInOut });
  const priceNow = Math.round(D.marketPrice + (D.priceGross - D.marketPrice) * t);
  const badgeP = interpolate(f, [110, 134], [0, 1], { ...clamp, easing: easeOut });
  const rot = interpolate(f, [0, 210], [-18, 8], clamp);
  return (
    <AbsoluteFill>
      <Backdrop drift={2} hue={8} />
      <Orb size={260} x={800} y={1100} phase={1} />
      <Center top={30}>
        <div style={{ position: "absolute", top: 330 }}>
          <Eyebrow at={4}>Porównanie z rynkiem</Eyebrow>
        </div>
        <GlassCard rotY={rot} rotX={6} price={formatPln(priceNow)} showBadge={f > 110} badgeP={badgeP} />
        <div
          style={{
            marginTop: 60,
            fontFamily: GEIST,
            fontSize: 38,
            color: TEXT_SOFT,
            opacity: interpolate(f, [20, 40], [0, 1], clamp),
          }}
        >
          mediana rynku {formatPln(D.marketPrice)} · {D.dealSamples} porównywalnych aut
        </div>
        <div style={{ fontFamily: GEIST, fontSize: 28, letterSpacing: 4, color: "#525a66", marginTop: 14, textTransform: "uppercase" }}>
          przykład
        </div>
      </Center>
    </AbsoluteFill>
  );
}

/* S4 — okazja dnia: duze slowo, kamera wjezdza w "dnia" */
function Daily() {
  const f = useCurrentFrame();
  const spin = interpolate(f, [0, 150], [0, 360], clamp);
  return (
    <AbsoluteFill>
      <Backdrop drift={3} hue={-6} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            width: 900,
            height: 900,
            borderRadius: "50%",
            border: "3px solid rgba(255,255,255,0.1)",
            background: `conic-gradient(from ${spin}deg, rgba(52,211,153,0.0), rgba(52,211,153,0.5), rgba(52,211,153,0.0) 40%)`,
            maskImage: "radial-gradient(circle, transparent 56%, #000 57%, #000 60%, transparent 61%)",
            WebkitMaskImage: "radial-gradient(circle, transparent 56%, #000 57%, #000 60%, transparent 61%)",
            filter: "drop-shadow(0 0 40px rgba(52,211,153,0.5))",
          }}
        />
      </AbsoluteFill>
      <Orb size={220} x={110} y={1180} phase={3} />
      <Center top={-30}>
        <Eyebrow at={4}>Codziennie</Eyebrow>
        <div style={{ height: 36 }} />
        <Kinetic text="Okazja" size={230} inAt={8} outAt={118} />
        <Kinetic text="dnia" size={230} inAt={20} outAt={122} gradient={GRAD_DEAL} style={{ marginTop: 4 }} />
      </Center>
    </AbsoluteFill>
  );
}

/* S5 — outro: logo i adres */
function Outro() {
  const f = useCurrentFrame();
  const p = interpolate(f, [20, 50], [0, 1], { ...clamp, easing: easeOut });
  return (
    <AbsoluteFill>
      <Backdrop drift={4} />
      <Orb size={420} x={330} y={330} phase={0.5} speed={0.7} />
      <Center top={120}>
        <Kinetic text="Kupuj mądrzej." size={120} inAt={4} />
        <div style={{ height: 90, opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${1 + (1 - p) * 0.1})` }} />
        <div style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, fontFamily: GEIST }}>
          <Logo size={92} />
        </div>
      </Center>
    </AbsoluteFill>
  );
}

const COMPONENTS = [Hook, Market, DealScene, Daily, Outro];
const PORTALS = [{ x: 540, y: 900 }, { x: 540, y: 880 }, { x: 540, y: 960 }, { x: 540, y: 900 }, { x: 540, y: 960 }];

export function Scenes({ withVoice }: { withVoice: boolean }) {
  return (
    <AbsoluteFill style={{ background: INK }}>
      {SCENES.map((s, i) => {
        const C = COMPONENTS[i];
        return (
          <Sequence key={s.id} from={STARTS[i]} durationInFrames={s.frames} layout="none">
            <Sequence from={0} durationInFrames={s.frames}>
              <Scene
                frames={s.frames}
                overlap={OVERLAP}
                first={i === 0}
                last={i === SCENES.length - 1}
                portal={PORTALS[i - 1] ?? PORTALS[0]}
              >
                <C />
              </Scene>
            </Sequence>
            {withVoice && (
              <Sequence from={OVERLAP}>
                <Audio src={staticFile(`vo/${s.id}.mp3`)} />
              </Sequence>
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
}
