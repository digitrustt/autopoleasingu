import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { GEIST } from "../../brand/fonts";
import { INK, SOFT, WHITE, base, shine, soft, white } from "../BugattiStills/BugattiStills";
import { CAPTION_AT, SFX, FPS, GO, KEY_AT, KEY_EVERY, KB_DOWN, KB_UP, LOAD_END, LOAD_START, SCROLL_END, SCROLL_START, TOTAL, URL_TEXT } from "./script";

/*
 * OUTRO rolek: iPhone (dark mode) -> Safari -> wpisanie "autopoleasingu.pl" -> strona -> przewijanie.
 * Strona na ekranie to prawdziwy zrzut autopoleasingu.pl (public/outro/site-top.jpg, 390 px, dark mode),
 * a nie atrapa. Wszystkie wymiary w px kompozycji 1080x1920; ekran telefonu = 640 x 1387
 * (proporcje iPhone'a 15 Pro, 1 pt = 1.64 px).
 */
export { FPS, TOTAL };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
const SYS = `-apple-system, "SF Pro Text", ${GEIST}, system-ui, sans-serif`;

const SW = 640;
const SH = 1387;
const K = SW / 390; // px na 1 pt
const BEZEL = 12;
const PHONE_TOP = 440;
const PAGE_H = 9000 * (SW / 1170); // wysokosc zrzutu po skalowaniu

const sp = (t: number, cfg: { damping?: number; stiffness?: number; mass?: number } = {}) =>
  spring({ frame: t, fps: FPS, config: { damping: 15, stiffness: 150, mass: 0.8, ...cfg } });

/* ---------- stan animacji z numeru klatki ---------- */

export function stateAt(f: number) {
  const typed = Math.max(0, Math.min(URL_TEXT.length, Math.floor((f - KEY_AT) / KEY_EVERY) + 1));
  const kb = interpolate(f, [KB_UP, KB_UP + 9, KB_DOWN, KB_DOWN + 11], [0, 1, 1, 0], { ...clamp, easing: easeOut });
  const load = interpolate(f, [LOAD_START, LOAD_END], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.6, 0.4, 1) });
  const pageOn = interpolate(f, [LOAD_START + 8, LOAD_START + 20], [0, 1], clamp);
  const scrollT = interpolate(f, [SCROLL_START, SCROLL_END], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0.05, 0.2, 1) });
  const scroll = scrollT * 1500 * K; // css px 1500 -> trzy auta
  return { typed, kb, load, pageOn, scroll };
}

/* ---------- ikony ---------- */

const Ico = ({ d, size = 40, stroke = "#0a84ff", fill = "none", w = 2.2 }: { d: string; size?: number; stroke?: string; fill?: string; w?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const ICON = {
  back: "M15 5l-7 7 7 7",
  fwd: "M9 5l7 7-7 7",
  share: "M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 00-1 1v8a1 1 0 001 1h14a1 1 0 001-1v-8a1 1 0 00-1-1h-1",
  book: "M4 5a2 2 0 012-2h13v17H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13",
  tabs: "M4 8a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2zM8 4h10a2 2 0 012 2v10",
  reload: "M20 12a8 8 0 11-2.6-5.9M20 4v5h-5",
  lock: "M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z",
  mag: "M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5",
};

/* ---------- elementy iOS ---------- */

function StatusBar() {
  return (
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 108, zIndex: 40, fontFamily: SYS }}>
      <div style={{ position: "absolute", left: 66, top: 34, fontSize: 31, fontWeight: 600, color: WHITE, letterSpacing: -0.5 }}>9:41</div>
      <div style={{ position: "absolute", right: 58, top: 38, display: "flex", gap: 12, alignItems: "center" }}>
        <svg width="34" height="22" viewBox="0 0 17 11" fill={WHITE}>
          <rect x="0" y="7" width="3" height="4" rx="0.8" />
          <rect x="4.6" y="5" width="3" height="6" rx="0.8" />
          <rect x="9.2" y="2.6" width="3" height="8.4" rx="0.8" />
          <rect x="13.8" y="0" width="3" height="11" rx="0.8" />
        </svg>
        <svg width="32" height="23" viewBox="0 0 16 12" fill={WHITE}>
          <path d="M8 2.2c2.2 0 4.2.9 5.7 2.3l.9-.9A9.6 9.6 0 008 .9 9.6 9.6 0 001.4 3.6l.9.9A8.2 8.2 0 018 2.2zm0 3.4c1.3 0 2.5.5 3.4 1.4l.9-.9A6.6 6.6 0 008 4.3c-1.8 0-3.5.7-4.7 1.8l.9.9A5 5 0 018 5.6zm0 3.3c-.7 0-1.3.3-1.8.7L8 11.4l1.8-1.8A2.6 2.6 0 008 8.900z" />
        </svg>
        <div style={{ position: "relative", width: 56, height: 26, borderRadius: 8, border: "2px solid rgba(255,255,255,0.4)", padding: 2.5 }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 4.5, background: WHITE }} />
          <div style={{ position: "absolute", right: -7, top: 8, width: 3.5, height: 9, borderRadius: 2, background: "rgba(255,255,255,0.4)" }} />
        </div>
      </div>
    </div>
  );
}

function Island() {
  return <div style={{ position: "absolute", top: 22, left: (SW - 192) / 2, width: 192, height: 56, borderRadius: 28, background: "#000", zIndex: 50 }} />;
}

/** Pasek adresu Safari (kompaktowy, na dole) + dolny pasek narzedzi. open = 0..1 -> wersja nad klawiatura. */
function SafariBar({ typed, kb, load, pageOn, typing }: { typed: number; kb: number; load: number; pageOn: number; typing: boolean }) {
  const text = URL_TEXT.slice(0, typed);
  const showDomain = !typing && pageOn > 0;
  const barBottom = interpolate(kb, [0, 1], [150, 477 + 30]);
  const toolsOp = 1 - kb;
  return (
    <>
      {/* material pod paskiem */}
      <div
        style={{
          position: "absolute", left: 0, right: 0, bottom: 0, height: 262, zIndex: 20, opacity: toolsOp,
          background: "linear-gradient(180deg, rgba(28,28,30,0) 0%, rgba(22,22,24,0.9) 36%, rgba(22,22,24,0.97) 100%)",
        }}
      />
      {/* dolny pasek narzedzi */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, height: 90, zIndex: 25, opacity: toolsOp, display: "flex", justifyContent: "space-around", alignItems: "center", padding: "0 34px" }}>
        <Ico d={ICON.back} size={48} stroke="#0a84ff" />
        <Ico d={ICON.fwd} size={48} stroke="#4a4a4d" />
        <Ico d={ICON.share} size={48} />
        <Ico d={ICON.book} size={48} />
        <Ico d={ICON.tabs} size={48} />
      </div>
      {/* pasek adresu */}
      <div style={{ position: "absolute", left: 30, right: 30, bottom: barBottom, zIndex: 30, display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            flex: 1, height: 84, borderRadius: 30, background: "#2c2c2e", position: "relative", overflow: "hidden",
            boxShadow: "0 8px 30px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.05)", display: "flex", alignItems: "center",
          }}
        >
          {/* postep ladowania */}
          {load > 0 && load < 1 && <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${load * 100}%`, background: "#0a84ff", borderRadius: 3 }} />}
          {typing ? (
            <>
              <div style={{ marginLeft: 26 }}><Ico d={ICON.mag} size={34} stroke="#8e8e93" /></div>
              <div style={{ marginLeft: 14, fontFamily: SYS, fontSize: 35, color: WHITE, letterSpacing: -0.4, display: "flex", alignItems: "center" }}>
                <span>{text}</span>
                <span style={{ width: 3, height: 42, background: "#0a84ff", marginLeft: 2, opacity: typed < URL_TEXT.length ? 1 : 0.0 }} />
                {typed === 0 && <span style={{ color: "#8e8e93", marginLeft: -3, whiteSpace: "nowrap" }}>szukaj lub wpisz adres</span>}
              </div>
            </>
          ) : (
            <>
              <div style={{ position: "absolute", left: 22, fontFamily: SYS, fontSize: 31, fontWeight: 500, color: WHITE }}>
                <span style={{ fontSize: 24 }}>a</span>
                <span style={{ fontSize: 34 }}>A</span>
              </div>
              <div style={{ flex: 1, textAlign: "center", fontFamily: SYS, fontSize: 34, color: showDomain ? WHITE : "#8e8e93", letterSpacing: -0.4, display: "flex", justifyContent: "center", alignItems: "center", gap: 8 }}>
                {showDomain ? (
                  <>
                    <Ico d={ICON.lock} size={26} stroke="#c7c7cc" w={2.6} />
                    <span>autopoleasingu.pl</span>
                  </>
                ) : (
                  <span>szukaj lub wpisz adres</span>
                )}
              </div>
              <div style={{ position: "absolute", right: 22 }}>{showDomain && <Ico d={ICON.reload} size={34} stroke="#c7c7cc" w={2.4} />}</div>
            </>
          )}
        </div>
        {typing && <div style={{ fontFamily: SYS, fontSize: 33, color: "#0a84ff", paddingRight: 4 }}>anuluj</div>}
      </div>
    </>
  );
}

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
function keyCenter(ch: string): { x: number; y: number; w: number } | null {
  const KW = 54, GAP = 8;
  for (let r = 0; r < 3; r++) {
    const i = ROWS[r].indexOf(ch);
    if (i >= 0) {
      const n = ROWS[r].length;
      const total = n * KW + (n - 1) * GAP;
      const x0 = (SW - total) / 2;
      return { x: x0 + i * (KW + GAP) + KW / 2, y: 22 + r * 84 + 36, w: KW };
    }
  }
  if (ch === ".") return { x: SW - 190, y: 22 + 3 * 84 + 36, w: 54 };
  return null;
}

/** Ciemna klawiatura iOS. Wciskany klawisz: podswietlenie + dymek. */
function Keyboard({ kb, typed }: { kb: number; typed: number }) {
  const cur = typed > 0 && typed <= URL_TEXT.length ? URL_TEXT[typed - 1] : null;
  const since = typed > 0 ? 0 : 99; // dymek pokazujemy zawsze dla ostatniego znaku
  const KW = 54, GAP = 8;
  const key = (label: string, x: number, y: number, w: number, bg = "#5b5b5e", color = WHITE, fs = 40) => (
    <div key={label + x + y} style={{ position: "absolute", left: x, top: y, width: w, height: 72, borderRadius: 11, background: bg, color, fontFamily: SYS, fontSize: fs, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 0 rgba(0,0,0,0.5)" }}>
      {label}
    </div>
  );
  const keys: ReactNode[] = [];
  ROWS.forEach((row, r) => {
    const total = row.length * KW + (row.length - 1) * GAP;
    const x0 = (SW - total) / 2;
    [...row].forEach((ch, i) => keys.push(key(ch, x0 + i * (KW + GAP), 22 + r * 84, KW, ch === cur ? "#ffffff" : "#5b5b5e", ch === cur ? "#000" : WHITE)));
  });
  keys.push(key("⇧", 20, 22 + 2 * 84, 80, "#3a3a3d", WHITE, 38));
  keys.push(key("⌫", SW - 100, 22 + 2 * 84, 80, "#3a3a3d", WHITE, 38));
  keys.push(key("123", 20, 22 + 3 * 84, 100, "#3a3a3d", WHITE, 32));
  keys.push(key(".", SW - 217, 22 + 3 * 84, 54, cur === "." ? "#ffffff" : "#5b5b5e", cur === "." ? "#000" : WHITE));
  keys.push(key("spacja", 132, 22 + 3 * 84, SW - 132 - 232, "#5b5b5e", WHITE, 30));
  keys.push(key("przejdź", SW - 150, 22 + 3 * 84, 130, typed >= URL_TEXT.length ? "#0a84ff" : "#0a84ff", WHITE, 30));
  const c = cur ? keyCenter(cur) : null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 477, zIndex: 35, background: "rgba(30,30,32,0.98)", transform: `translateY(${(1 - kb) * 520}px)` }}>
      {keys}
      {c && since === 0 && (
        <div style={{ position: "absolute", left: c.x - 44, top: c.y - 124, width: 88, height: 110, borderRadius: 18, background: "#fff", color: "#000", fontFamily: SYS, fontSize: 64, display: "flex", justifyContent: "center", paddingTop: 12, boxShadow: "0 6px 20px rgba(0,0,0,0.5)" }}>{cur}</div>
      )}
      <div style={{ position: "absolute", left: SW / 2 - 140, bottom: 18, width: 280, height: 10, borderRadius: 5, background: "#f2f5f9" }} />
    </div>
  );
}

function StartPage() {
  const tiles = ["", "", "", ""];
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#101114,#000)", fontFamily: SYS }}>
      <div style={{ position: "absolute", left: 44, top: 190, fontSize: 40, fontWeight: 700, color: WHITE, letterSpacing: -0.6 }}>ulubione</div>
      <div style={{ position: "absolute", left: 44, right: 44, top: 270, display: "flex", justifyContent: "space-between" }}>
        {tiles.map((_, i) => (
          <div key={i} style={{ width: 112, height: 112, borderRadius: 26, background: "#1c1c1e", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.05)" }} />
        ))}
      </div>
    </div>
  );
}

/* ---------- telefon ---------- */

function Phone({ children }: { children: ReactNode }) {
  const o = BEZEL;
  return (
    <div style={{ position: "relative", width: SW + o * 2, height: SH + o * 2 }}>
      <div style={{ position: "absolute", left: -5, top: 270, width: 6, height: 70, borderRadius: 3, background: "#2a2c31" }} />
      <div style={{ position: "absolute", left: -5, top: 380, width: 6, height: 120, borderRadius: 3, background: "#2a2c31" }} />
      <div style={{ position: "absolute", right: -5, top: 330, width: 6, height: 170, borderRadius: 3, background: "#2a2c31" }} />
      <div
        style={{
          position: "absolute", inset: 0, borderRadius: 112, background: "linear-gradient(145deg,#4a4d54 0%,#25272c 40%,#3a3d44 100%)",
          boxShadow: "0 0 0 2px #14161a, 0 60px 140px rgba(0,0,0,0.65), 0 0 120px rgba(120,150,200,0.07)",
        }}
      />
      <div style={{ position: "absolute", inset: 5, borderRadius: 107, background: "#050607" }} />
      <div style={{ position: "absolute", left: o, top: o, width: SW, height: SH, borderRadius: 100, overflow: "hidden", background: "#000" }}>{children}</div>
    </div>
  );
}

function Screen({ f }: { f: number }) {
  const s = stateAt(f);
  const typing = f >= KB_UP && f < GO + 2;
  const pageVisible = s.pageOn > 0;
  return (
    <>
      <Island />
      <StatusBar />
      {s.pageOn < 0.6 && <StartPage />}
      {/* strona: prawdziwy zrzut autopoleasingu.pl */}
      <div style={{ position: "absolute", inset: 0, background: INK, opacity: s.pageOn, filter: `blur(${(1 - s.pageOn) * 10}px)`, overflow: "hidden" }}>
        {pageVisible && (
          <Img src={staticFile("outro/site-top.jpg")} style={{ position: "absolute", left: 0, top: 0, width: SW, height: PAGE_H, transform: `translateY(${-s.scroll}px)` }} />
        )}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 116, background: "linear-gradient(180deg, rgba(11,13,16,0.97) 55%, rgba(11,13,16,0))", zIndex: 5 }} />
      </div>
      <SafariBar typed={s.typed} kb={s.kb} load={s.load} pageOn={s.pageOn} typing={typing} />
      <Keyboard kb={s.kb} typed={s.typed} />
      <div style={{ position: "absolute", left: SW / 2 - 140, bottom: 18, width: 280, height: 10, borderRadius: 5, background: WHITE, zIndex: 60, opacity: s.kb > 0.5 ? 0 : 0.95 }} />
    </>
  );
}

/* ---------- caption + calosc ---------- */

export function OutroReel({ f: fixed, audio = false, ghost: showGhost = true }: { f?: number; audio?: boolean; ghost?: boolean }) {
  const cf = useCurrentFrame();
  const f = fixed ?? cf;
  // wejscie telefonu: spod dolu, z rozmyciem
  const e = sp(f - 1, { damping: 16, stiffness: 120 });
  const phoneStyle: CSSProperties = {
    position: "absolute", left: (1080 - (SW + BEZEL * 2)) / 2, top: PHONE_TOP,
    transform: `translateY(${(1 - e) * 1300}px) scale(${0.96 + 0.04 * e})`,
    filter: `blur(${interpolate(f, [0, 10], [14, 0], clamp)}px)`,
  };
  // slad poprzedniej sceny ("radę?") wychodzi w gore, jak w BugattiReel
  const left = interpolate(f, [0, 10], [0, 1], clamp);
  const ghost = showGhost ? 1 - left : 0;
  const c = (d: number, from = 40): CSSProperties => {
    const t = f - CAPTION_AT - d;
    const s = sp(t);
    return { opacity: interpolate(t, [0, 5], [0, 1], clamp), transform: `translateY(${(1 - s) * from}px) scale(${0.94 + 0.06 * s})`, filter: `blur(${interpolate(t, [0, 8], [14, 0], clamp)}px)` };
  };
  return (
    <AbsoluteFill style={{ background: INK, color: WHITE }}>
      {ghost > 0.001 && (
        <div style={{ position: "absolute", top: 960, left: 0, right: 0, textAlign: "center", opacity: ghost, transform: `translateY(${-((1 - ghost) ** 2) * 120}px)`, filter: `blur(${(1 - ghost) * 14}px)` }}>
          <div style={shine(250, 800, { letterSpacing: -10 })}>radę?</div>
        </div>
      )}
      <div style={{ position: "absolute", top: 130, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <div style={{ ...shine(124, 800, { letterSpacing: -4.5 }), ...c(0) }}>najlepsze auta</div>
        <div style={{ ...white(66, 600, { letterSpacing: -2 }), ...c(5) }}>na rynku poleasingowym</div>
        <div style={{ ...soft(44, { color: "#c3ccd6" }), ...c(10, 24) }}>autopoleasingu.pl</div>
      </div>
      {audio &&
        SFX.map((x, i) => (
          <Sequence key={i} from={Math.max(0, x.at)} durationInFrames={Math.round(x.len * FPS)} name={x.file}>
            <Audio src={staticFile(`outro/${x.file}`)} volume={x.volume} playbackRate={x.rate ?? 1} />
          </Sequence>
        ))}
      <div style={phoneStyle}>
        <Phone>
          <Screen f={f} />
        </Phone>
      </div>
    </AbsoluteFill>
  );
}
