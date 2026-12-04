import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { GEIST } from "../../brand/fonts";
import { INK, SHINE, SOFT, WHITE, base, shine, soft, white } from "../BugattiStills/BugattiStills";

/*
 * STATYCZNE PODGLADY "pojebana historia bugatti" (~2:10, 27 scen). Jedna klatka na scene,
 * "przechwycona w locie" w kluczowym momencie. Bez animacji. Male napisy w rogach (nr sceny,
 * czas, ruch, dzwiek) to adnotacja podgladu i nie wejda do finalu.
 * Zdjecia: public/historia/ (od uzytkownika, prawa niepewne) - poza repo, patrz .gitignore.
 */

export const img = (f: string) => staticFile(`historia/${f}`);
export const RED = "#ff5a4a";

/* ---------- warstwy wspolne ---------- */

/** Maly szklany pasek lat u gory, rok przewija sie jak licznik. */
export function YearBar({ year, prev }: { year: string; prev?: string }) {
  return (
    <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: "16px 34px",
          borderRadius: 999,
          background: "rgba(255,255,255,0.07)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2), inset 0 0 0 1px rgba(255,255,255,0.08)",
          backdropFilter: "blur(20px)",
        }}
      >
        <div style={{ width: 12, height: 12, borderRadius: 6, background: WHITE, boxShadow: "0 0 14px #fff" }} />
        {prev ? <span style={soft(36, { opacity: 0.45, filter: "blur(2px)" })}>{prev}</span> : null}
        {prev ? <span style={soft(30)}>→</span> : null}
        <span style={white(40, 600)}>{year}</span>
      </div>
    </div>
  );
}

export type Mark = "" | "x" | "x-now";
/** Licznik tragedii: brat / syn / firma n/3. "x-now" = przekreslenie w trakcie (czerwona linia). */
export function Tally({ brat = "", syn = "", firma = 0, firmaNow = false, top = 1500, p = 0.85 }: { brat?: Mark; syn?: Mark; firma?: number; firmaNow?: boolean; top?: number; p?: number }) {
  const item = (label: string, m: Mark) => (
    <div style={{ position: "relative", padding: "0 8px" }}>
      <span style={white(46, 600, { color: m ? "#6b7280" : WHITE })}>{label}</span>
      {m ? (
        <div
          style={{
            position: "absolute",
            left: -6,
            right: -6,
            transform: `scaleX(${m === "x-now" ? p : 1})`,
            transformOrigin: "left center",
            top: "52%",
            height: 6,
            borderRadius: 3,
            background: m === "x-now" ? RED : "#9aa3ad",
            boxShadow: m === "x-now" ? `0 0 18px ${RED}` : undefined,
          }}
        />
      ) : null}
    </div>
  );
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          display: "flex",
          gap: 40,
          alignItems: "center",
          padding: "22px 44px",
          borderRadius: 40,
          background: "rgba(255,255,255,0.06)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 0 1px rgba(255,255,255,0.08)",
        }}
      >
        {item("brat", brat)}
        <span style={soft(40)}>·</span>
        {item("syn", syn)}
        <span style={soft(40)}>·</span>
        <span style={white(46, 600)}>
          firma{" "}
          <span style={{ color: firmaNow ? RED : WHITE, textShadow: firmaNow ? `0 0 20px ${RED}` : undefined }}>{firma}</span>
          <span style={{ color: SOFT }}>/3</span>
        </span>
      </div>
    </div>
  );
}

/** Zdjecie na caly ekran: Ken Burns (tu skala zamrozona), dol i gora sciemnione pod napisy. */
export function Full({ src, scale = 1.04, pos = "center", gray = false, dim = 0 }: { src: string; scale?: number; pos?: string; gray?: boolean; dim?: number }) {
  return (
    <AbsoluteFill>
      <Img
        src={img(src)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${scale})`, filter: gray ? "grayscale(1) contrast(1.05)" : undefined }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(11,13,16,0.85) 0%, rgba(11,13,16,0) 26%, rgba(11,13,16,0) 48%, rgba(11,13,16,0.92) 78%, ${INK} 100%)`,
        }}
      />
      {dim ? <AbsoluteFill style={{ background: `rgba(11,13,16,${dim})` }} /> : null}
    </AbsoluteFill>
  );
}

/** Zdjecie w zaokraglonej ramce, lekki obrot 3D. */
export function Card({ src, w, h, x, y, rot = 0, ry = 0, r = 48, gray = false, o = 1, blur = 0, pos = "center", z = 0 }: {
  src: string; w: number; h: number; x: number; y: number; rot?: number; ry?: number; r?: number; gray?: boolean; o?: number; blur?: number; pos?: string; z?: number;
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
        zIndex: z,
        transform: `perspective(1800px) rotateY(${ry}deg) rotate(${rot}deg)`,
        boxShadow: "0 0 0 1.5px rgba(255,255,255,0.16), 0 50px 100px rgba(0,0,0,0.6)",
        filter: blur ? `blur(${blur}px)` : undefined,
      }}
    >
      <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: gray ? "grayscale(1)" : undefined }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: r, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25)" }} />
    </div>
  );
}

/** Auto bez tla: poswiata z tylu, odbicie na "podlodze". */
export function Cut({ src, w, x = 540, y, glow = 0.35, reflect = true, rot = 0 }: { src: string; w: number; x?: number; y: number; glow?: number; reflect?: boolean; rot?: number }) {
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, transform: `rotate(${rot}deg)` }}>
      <div
        style={{
          position: "absolute",
          left: "5%",
          right: "5%",
          top: "10%",
          bottom: "-10%",
          background: `radial-gradient(ellipse at center, rgba(200,215,240,${glow}) 0%, rgba(200,215,240,0) 65%)`,
          filter: "blur(30px)",
        }}
      />
      <Img src={img(src)} style={{ position: "relative", width: "100%", filter: "drop-shadow(0 0 1.5px rgba(255,255,255,0.5)) brightness(1.15)" }} />
      {reflect ? (
        <Img
          src={img(src)}
          style={{
            position: "relative",
            width: "100%",
            transform: "scaleY(-1)",
            opacity: 0.18,
            marginTop: -6,
            WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,1) 100%)",
            maskImage: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,1) 100%)",
          }}
        />
      ) : null}
    </div>
  );
}

export const Center = ({ top, children, gap = 10 }: { top: number; children: ReactNode; gap?: number }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap }}>{children}</div>
);

/** Slowo "w locie": rozmycie + przesuniecie (zamrozone wejscie sprezynowe). */
const flying = (o: number, dy = 40): CSSProperties => ({ opacity: o, transform: `translateY(${(1 - o) * dy}px) scale(${0.94 + 0.06 * o})`, filter: `blur(${(1 - o) * 16}px)` });

/** Napis odkrywajacy zdjecie przez litery (maska). */
export function MaskText({ text, src, size }: { text: string; src: string; size: number }) {
  return (
    <span
      style={base(size, 900, {
        backgroundImage: `url(${img(src)})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        letterSpacing: -size * 0.05,
        WebkitTextStroke: "3px rgba(255,255,255,0.9)",
        filter: "brightness(1.6) contrast(1.1) drop-shadow(0 0 30px rgba(255,255,255,0.25))",
      })}
    >
      {text}
    </span>
  );
}

export function Label({ children, x, y, align = "left" }: { children: ReactNode; x: number; y: number; align?: "left" | "right" }) {
  return (
    <div style={{ position: "absolute", top: y, [align]: x, display: "flex", alignItems: "center", gap: 14, flexDirection: align === "left" ? "row" : "row-reverse" } as CSSProperties}>
      <div style={{ width: 14, height: 14, borderRadius: 7, background: WHITE, boxShadow: "0 0 12px #fff" }} />
      <div style={{ width: 70, height: 2, background: "rgba(255,255,255,0.5)" }} />
      <span style={white(40, 600)}>{children}</span>
    </div>
  );
}

/** Pierscien z cyframi licznika (powtorka z rolki chiron), uzyty przy predkosci. */
export function Gauge({ p, value, unit }: { p: number; value: string; unit: string }) {
  const size = 720;
  const r = 300;
  const a0 = 135;
  const a1 = 135 + 270 * p;
  const pt = (a: number) => [size / 2 + r * Math.cos((a * Math.PI) / 180), size / 2 + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(a1);
  const [xe, ye] = pt(405);
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8e99a8" />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
        </defs>
        <path d={`M ${x0} ${y0} A ${r} ${r} 0 1 1 ${xe} ${ye}`} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={40} strokeLinecap="round" />
        <path d={`M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`} fill="none" stroke="url(#g)" strokeWidth={40} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 24px rgba(200,220,255,0.4))" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={shine(170, 700)}>{value}</span>
        <span style={soft(44)}>{unit}</span>
      </div>
    </div>
  );
}

/** Ikona "tick" przy kartach: kazde zdjecie = jeden dzwiek. */
export const Ticks = ({ n, y }: { n: number; y: number }) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
    {Array.from({ length: n }, (_, i) => (
      <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: i < n - 1 ? WHITE : "rgba(255,255,255,0.3)" }} />
    ))}
  </div>
);

/* ---------- 27 scen ---------- */

export interface SceneInfo {
  n: number;
  t: string;
  vo: string;
  move: string;
  sfx: string;
}

export const SCENES: SceneInfo[] = [
  { n: 1, t: "0:00–0:02", vo: "pojebana historia bugatti", move: "„pojebana” wbija się na full z shake, logo za nim rozmyte", sfx: "thud na klatce 0" },
  { n: 2, t: "0:02–0:06", vo: "brat się zabił, syn zginął, firma padała 3×…", move: "3 karty wskakują po kolei, pod nimi licznik tragedii", sfx: "3 tiki (po jednym na kartę)" },
  { n: 3, t: "0:06–0:11", vo: "początek XX wieku, artystyczna rodzina", move: "Ken Burns w twarz, pasek lat startuje", sfx: "miękki impact" },
  { n: 4, t: "0:11–0:14", vo: "rzeźby na kołach", move: "napis odkrywa zdjęcie przez litery, potem karta 1903", sfx: "whoosh" },
  { n: 5, t: "0:14–0:17", vo: "1909, Molsheim, rewolucja w wyścigach", move: "rok odlicza 1881→1909, „molsheim” litera po literze", sfx: "tick licznika" },
  { n: 6, t: "0:17–0:21", vo: "felgi, Type 35, 2000+ wygranych", move: "4 zdjęcia wyścigów wskakują wachlarzem, licznik 2000+", sfx: "4 tiki + szum tłumu" },
  { n: 7, t: "0:21–0:25", vo: "ale w cieniu sukcesów rośnie dramat", move: "zdjęcia gasną, zostaje snop światła na portret brata", sfx: "cisza + niski dron" },
  { n: 8, t: "0:25–0:30", vo: "Rembrandt, rzeźbiarz, zoo", move: "zoo na full, 3 rzeźby wskakują kartami", sfx: "3 tiki" },
  { n: 9, t: "0:30–0:34", vo: "wojna, depresja, styczeń 1916, gaz", move: "portret szarzeje, „brat” przekreśla się czerwoną linią", sfx: "jeden impact, potem cisza" },
  { n: 10, t: "0:34–0:37", vo: "słoń na korku chłodnicy Royale", move: "Royale wjeżdża z boku, kamera zoom w maskę", sfx: "chime" },
  { n: 11, t: "0:37–0:42", vo: "Royale okazuje się klapą", move: "karta przechyla się i spada, „klapa” wbija się na full", sfx: "thud" },
  { n: 12, t: "0:42–0:47", vo: "wchodzi syn, Jean", move: "Ken Burns na Jeana, podpis „syn” wjeżdża", sfx: "whoosh" },
  { n: 13, t: "0:47–0:52", vo: "Type 57 SC Atlantic, nit przez środek", move: "dwa ujęcia Atlantica, świetlna linia jedzie po grzbiecie", sfx: "tick + metaliczny szum" },
  { n: 14, t: "0:52–0:55", vo: "Le Mans 1937 i 1939", move: "2 zdjęcia + tor rysuje się w tle, lata wskakują", sfx: "2 tiki" },
  { n: 15, t: "0:55–1:01", vo: "11.08.1939, testy, rowerzysta", move: "czerń, droga linią, kropka zjeżdża z linii", sfx: "szum silnika, nagła cisza" },
  { n: 16, t: "1:01–1:10", vo: "drzewo, ginie, 30 lat", move: "karta Jeana blaknie, „syn” przekreślony", sfx: "jeden impact" },
  { n: 17, t: "1:10–1:16", vo: "wojna, Ettore umiera w 1947", move: "portret Ettorego w szarości, firma 1/3", sfx: "dron" },
  { n: 18, t: "1:16–1:20", vo: "1963, wchłania ją Hispano-Suiza", move: "napis Hispano-Suiza połyka logo Bugatti, firma 2/3", sfx: "thud" },
  { n: 19, t: "1:20–1:24", vo: "Romano Artioli wskrzesza markę", move: "karta Artiolego, za nią EB110 na full", sfx: "whoosh" },
  { n: 20, t: "1:24–1:28", vo: "karbon, 4×4, 4 turbo, 1995 bankructwo", move: "etykiety wskazują części, auto blednie, firma 3/3", sfx: "3 tiki + impact" },
  { n: 21, t: "1:28–1:33", vo: "trzy lata później wchodzi Volkswagen", move: "logo VW, z niego wysuwa się nowe logo EB", sfx: "chime" },
  { n: 22, t: "1:33–1:44", vo: "Veyron, W16, 1000 KM, 400 km/h, dopłaty", move: "silnik W16 obraca się, Veyron wjeżdża, licznik do 407", sfx: "rev + tiki" },
  { n: 23, t: "1:44–1:51", vo: "Czejron, 300 mph, prawie 500 km/h", move: "Chiron z poświatą, smugi prędkości, licznik 490", sfx: "przelot" },
  { n: 24, t: "1:51–1:55", vo: "2021, Bugatti Rimac, Mate Rimac", move: "karta Mate Rimaca, napis „bugatti × rimac”", sfx: "whoosh" },
  { n: 25, t: "1:55–1:59", vo: "Tourbillon, V16, 1800 KM, prawie 4 mln €", move: "Tourbillon na full, potem wycinek + 3 liczby", sfx: "rev" },
  { n: 26, t: "1:59–2:03", vo: "marka przetrwała wszystko… rodzina nie", move: "czerń, cień słonia, cały licznik przekreślony", sfx: "impact, cisza" },
  { n: 27, t: "2:03–2:10", vo: "sprawdź bugatti na autopoleasingu", move: "gotowe outro z iPhonem (jak v5)", sfx: "klawiatura, chime" },
];

function Scene({ n }: { n: number }) {
  switch (n) {
    case 1:
      return (
        <>
          <Img src={img("logo-old.png")} style={{ position: "absolute", width: 900, left: 90, top: 760, filter: "blur(26px)", opacity: 0.35 }} />
          <Center top={720} gap={0}>
            <span style={{ ...shine(200, 900, { letterSpacing: -12 }), transform: "rotate(-2deg) translateX(-8px)" }}>pojebana</span>
            <span style={white(84, 600)}>historia bugatti</span>
          </Center>
        </>
      );
    case 2:
      return (
        <>
          <Center top={330}>
            <span style={white(64, 600)}>pojebana historia bugatti</span>
          </Center>
          <Card src="rembrandt.jpg" w={280} h={400} x={220} y={760} rot={-5} />
          <Card src="jean-g1.jpg" w={280} h={400} x={540} y={740} />
          <div style={{ position: "absolute", left: 860 - 140, top: 760 - 200, width: 280, height: 400, borderRadius: 48, background: "#14181d", boxShadow: "0 0 0 1.5px rgba(255,255,255,0.16)", display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(5deg) translateY(30px)", opacity: 0.7, filter: "blur(6px)" }}>
            <Img src={img("logo-old.png")} style={{ width: 230 }} />
          </div>
          <Center top={1040} gap={6}>
            <span style={white(60, 600)}>najlepsze auta</span>
            <span style={white(60, 600)}>
              obok osobistych <span style={shine(60, 800)}>tragedii</span>
            </span>
          </Center>
          <Tally top={1300} />
        </>
      );
    case 3:
      return (
        <>
          <Full src="ettore1932.jpg" scale={1.08} pos="50% 20%" gray />
          <YearBar year="1881" />
          <Center top={1280} gap={8}>
            <span style={soft(44)}>początek xx wieku</span>
            <span style={shine(120, 800)}>ettore bugatti</span>
            <span style={white(48, 500, { opacity: 0.6, filter: "blur(4px)" })}>z artystycznej rodziny</span>
          </Center>
        </>
      );
    case 4:
      return (
        <>
          <Center top={430} gap={0}>
            <MaskText text="rzeźby" src="type35c-1927.jpg" size={260} />
            <span style={white(110, 700)}>na kołach</span>
          </Center>
          <Card src="ettore1903.jpg" w={820} h={538} x={540} y={1180} ry={-8} />
          <div style={{ position: "absolute", top: 1470, left: 170 }}>
            <span style={soft(34)}>ettore za kierownicą, wiedeń 1903</span>
          </div>
        </>
      );
    case 5:
      return (
        <>
          <YearBar year="1909" prev="1881" />
          <Card src="race-g1.jpg" w={860} h={556} x={540} y={760} />
          <Center top={1110} gap={4}>
            <span style={{ ...shine(220, 800), fontVariantNumeric: "tabular-nums" }}>1909</span>
            <span style={white(80, 600)}>
              molsh<span style={{ opacity: 0.35, filter: "blur(6px)" }}>eim</span>
            </span>
            <span style={soft(40)}>alzacja · własna fabryka</span>
          </Center>
        </>
      );
    case 6:
      return (
        <>
          <Full src="type35c-1927.jpg" scale={1.12} pos="35% 50%" dim={0.35} gray />
          <Card src="race-g2.jpg" w={300} h={380} x={250} y={700} rot={-8} />
          <Card src="race-g3.jpg" w={360} h={270} x={790} y={620} rot={6} />
          <Card src="race-rcd.jpg" w={330} h={330} x={560} y={930} rot={-2} z={2} />
          <Card src="race-bugatti.jpg" w={420} h={272} x={800} y={1000} rot={7} o={0.6} blur={8} />
          <Ticks n={4} y={1150} />
          <Center top={1210} gap={4}>
            <span style={white(64, 600)}>type 35</span>
            <span style={shine(200, 800)}>2000+</span>
            <span style={soft(40)}>wygranych wyścigów · według bugatti</span>
          </Center>
        </>
      );
    case 7:
      return (
        <>
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 32%)" }} />
          <Card src="race-rcd.jpg" w={300} h={300} x={180} y={600} rot={-6} o={0.12} gray />
          <Card src="race-g3.jpg" w={320} h={240} x={900} y={700} rot={6} o={0.1} gray />
          <Card src="rembrandt.jpg" w={420} h={600} x={540} y={780} gray />
          <Center top={1170} gap={4}>
            <span style={white(66, 600)}>ale w cieniu sukcesów</span>
            <span style={white(66, 600)}>
              rośnie <span style={shine(110, 800)}>dramat</span>
            </span>
          </Center>
        </>
      );
    case 8:
      return (
        <>
          <Full src="rembrandt-zoo.jpg" scale={1.05} pos="40% 50%" gray dim={0.2} />
          <Card src="panthere.jpg" w={420} h={300} x={300} y={1090} rot={-6} />
          <Card src="sothebys.jpg" w={280} h={354} x={780} y={1010} rot={5} />
          <Card src="rembrandt-g1.jpg" w={260} h={290} x={600} y={1280} rot={-1} o={0.7} blur={10} z={3} />
          <Center top={300} gap={6}>
            <span style={soft(44)}>młodszy brat</span>
            <span style={shine(110, 800)}>rembrandt</span>
          </Center>
          <Ticks n={3} y={1470} />
        </>
      );
    case 9:
      return (
        <>
          <YearBar year="1916" prev="1909" />
          <Card src="rembrandt.jpg" w={460} h={726} x={540} y={760} gray o={0.75} />
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(11,13,16,0) 30%, rgba(11,13,16,0.9) 70%)" }} />
          <Center top={1180} gap={4}>
            <span style={soft(44)}>styczeń 1916</span>
            <span style={white(70, 600)}>odkręca gaz w pracowni</span>
          </Center>
          <Tally brat="x-now" top={1420} />
        </>
      );
    case 10:
      return (
        <>
          <Cut src="old-car-nobg.png" w={1060} x={560} y={720} glow={0.3} />
          <div style={{ position: "absolute", left: 700, top: 700, width: 150, height: 150, borderRadius: 75, boxShadow: "0 0 0 3px rgba(255,255,255,0.8), 0 0 40px rgba(255,255,255,0.4)" }} />
          <Card src="sothebys.jpg" w={280} h={354} x={800} y={420} r={140} />
          <div style={{ position: "absolute", left: 774, top: 597, width: 3, height: 105, background: "rgba(255,255,255,0.6)" }} />
          <Center top={1300} gap={4}>
            <span style={soft(44)}>słoń brata na korku chłodnicy</span>
            <span style={shine(150, 800)}>royale</span>
          </Center>
        </>
      );
    case 11:
      return (
        <>
          <Card src="royale-wiki.jpg" w={820} h={488} x={540} y={830} rot={-9} ry={10} o={0.85} />
          <Card src="royale-sc.jpg" w={600} h={338} x={720} y={480} rot={4} o={0.4} blur={6} />
          <Center top={1180} gap={4}>
            <span style={soft(44)}>wielki kryzys</span>
            <span style={{ ...shine(220, 900), transform: "scale(1.08)" }}>klapa</span>
          </Center>
        </>
      );
    case 12:
      return (
        <>
          <Full src="jean-scd.jpg" scale={1.1} pos="30% 40%" gray />
          <YearBar year="1932" prev="1929" />
          <Center top={1270} gap={6}>
            <span style={soft(44)}>syn · następca</span>
            <span style={shine(120, 800)}>jean bugatti</span>
          </Center>
        </>
      );
    case 13:
      return (
        <>
          <Cut src="atlantic-side-nobg.png" w={1000} y={430} glow={0.4} reflect={false} />
          <Cut src="atlantic-side2-nobg.png" w={1000} y={850} glow={0.4} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d="M 180 1000 C 330 870, 560 860, 700 930" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 14px #fff)" }} />
          </svg>
          <Center top={1300} gap={4}>
            <span style={soft(44)}>nit przez środek karoserii</span>
            <span style={shine(110, 800)}>type 57 sc atlantic</span>
          </Center>
        </>
      );
    case 14:
      return (
        <>
          <Img src={img("track-nobg.png")} style={{ position: "absolute", width: 1400, left: -160, top: 700, opacity: 0.25, filter: "grayscale(1)" }} />
          <YearBar year="1939" prev="1937" />
          <Card src="jean-g3.jpg" w={760} h={428} x={500} y={620} rot={-3} />
          <Card src="jean-g2.jpg" w={460} h={344} x={720} y={960} rot={4} />
          <Ticks n={2} y={1170} />
          <Center top={1220} gap={4}>
            <span style={white(66, 600)}>24h le mans</span>
            <span style={shine(140, 800)}>1937 · 1939</span>
          </Center>
        </>
      );
    case 15:
      return (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d="M 540 1500 C 540 1200, 380 1050, 520 820 S 700 520, 560 300" stroke="rgba(255,255,255,0.35)" strokeWidth={4} fill="none" />
            <circle cx={598} cy={700} r={14} fill="#fff" style={{ filter: "drop-shadow(0 0 16px #fff)" }} />
            <path d="M 580 735 Q 600 715 598 700" stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} />
            <circle cx={450} cy={720} r={9} fill={SOFT} />
          </svg>
          <Center top={1200} gap={4}>
            <span style={{ ...shine(170, 800), fontVariantNumeric: "tabular-nums" }}>11.08.1939</span>
            <span style={soft(44)}>test pod fabryką · rowerzysta na drodze</span>
          </Center>
        </>
      );
    case 16:
      return (
        <>
          <Card src="jean-g1.jpg" w={460} h={654} x={540} y={740} gray o={0.55} blur={3} />
          <Center top={1110} gap={0}>
            <span style={shine(220, 800)}>30 lat</span>
          </Center>
          <Tally brat="x" syn="x-now" top={1420} />
        </>
      );
    case 17:
      return (
        <>
          <Full src="ettore1932.jpg" scale={1.0} pos="50% 20%" gray dim={0.45} />
          <YearBar year="1947" prev="1939" />
          <Center top={1150} gap={4}>
            <span style={soft(44)}>trzy tygodnie później wojna</span>
            <span style={white(70, 600)}>ettore umiera w 1947</span>
          </Center>
          <Tally brat="x" syn="x" firma={1} firmaNow top={1420} />
        </>
      );
    case 18:
      return (
        <>
          <YearBar year="1963" prev="1947" />
          <Img src={img("logo-old.png")} style={{ position: "absolute", width: 520, left: 280, top: 700, transform: "scale(0.7)", opacity: 0.5, filter: "blur(4px) grayscale(0.6)" }} />
          <Center top={640} gap={0}>
            <span style={shine(140, 800, { letterSpacing: 6 })}>HISPANO</span>
            <span style={shine(140, 800, { letterSpacing: 6 })}>SUIZA</span>
          </Center>
          <Center top={1160} gap={4}>
            <span style={white(66, 600)}>marka wchłonięta</span>
            <span style={soft(40)}>logo bugatti znika w środku</span>
          </Center>
          <Tally brat="x" syn="x" firma={2} firmaNow top={1420} />
        </>
      );
    case 19:
      return (
        <>
          <Full src="eb110-artcurial.jpg" scale={1.05} />
          <YearBar year="1991" prev="1963" />
          <Card src="artioli.jpg" w={380} h={676} x={300} y={900} rot={-4} />
          <Center top={1320} gap={4}>
            <span style={soft(44)}>włoski przedsiębiorca</span>
            <span style={shine(110, 800)}>romano artioli</span>
          </Center>
        </>
      );
    case 20:
      return (
        <>
          <Cut src="eb110-png.png" w={1000} y={620} glow={0.3} />
          <Label x={70} y={560}>karbon</Label>
          <Label x={70} y={960} align="right">4 turbo</Label>
          <Label x={120} y={1060}>4×4</Label>
          <Card src="eb110-g1.jpg" w={250} h={314} x={850} y={420} rot={6} o={0.6} />
          <Center top={1160} gap={0}>
            <span style={soft(44)}>bankructwo</span>
            <span style={{ ...shine(170, 800), fontVariantNumeric: "tabular-nums" }}>1995</span>
          </Center>
          <Tally brat="x" syn="x" firma={3} firmaNow top={1420} />
        </>
      );
    case 21:
      return (
        <>
          <YearBar year="1998" prev="1995" />
          <Img src={img("vw-logo.png")} style={{ position: "absolute", width: 420, left: 120, top: 560, opacity: 0.9 }} />
          <Img src={img("logo-new.png")} style={{ position: "absolute", width: 380, left: 600, top: 640, filter: "invert(1) drop-shadow(0 0 30px rgba(255,255,255,0.3))" }} />
          <div style={{ position: "absolute", left: 530, top: 760, width: 60, height: 2, background: "rgba(255,255,255,0.5)" }} />
          <Center top={1150} gap={4}>
            <span style={soft(44)}>trzy lata później</span>
            <span style={shine(130, 800)}>volkswagen</span>
          </Center>
        </>
      );
    case 22:
      return (
        <>
          <YearBar year="2005" prev="1998" />
          <Img src={img("chiron-meshy.png")} style={{ position: "absolute", width: 560, left: 40, top: 370, opacity: 0.85, transform: "rotate(-6deg)" }} />
          <span style={{ position: "absolute", left: 620, top: 480, ...shine(110, 800) }}>w16</span>
          <Cut src="veyron-nobg.png" w={900} y={780} glow={0.35} />
          <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 70 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={shine(140, 800)}>1001</span>
              <span style={soft(40)}>km</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={shine(140, 800)}>407</span>
              <span style={soft(40)}>km/h</span>
            </div>
          </div>
          <Center top={1440}>
            <span style={soft(36)}>według doniesień vw dopłacał miliony € do każdej sztuki</span>
          </Center>
        </>
      );
    case 23:
      return (
        <>
          <YearBar year="2019" prev="2016" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ position: "absolute", left: -100 + i * 37, top: 520 + i * 60, width: 700 - i * 60, height: 3, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.4))", filter: "blur(2px)" }} />
          ))}
          <Cut src="chiron-webp.png" w={900} x={600} y={540} glow={0.45} />
          <div style={{ position: "absolute", left: 180, top: 940, transform: "scale(0.8)" }}>
            <Gauge p={0.98} value="490" unit="km/h" />
          </div>
          <Center top={1500}>
            <span style={white(60, 600)}>
              pierwsze <span style={shine(60, 800)}>300 mph</span>
            </span>
          </Center>
        </>
      );
    case 24:
      return (
        <>
          <YearBar year="2021" prev="2019" />
          <Card src="mate-g1.jpg" w={640} h={640} x={540} y={760} />
          <Center top={1150} gap={4}>
            <span style={soft(44)}>ster przejmuje mate rimac</span>
            <span style={shine(120, 800)}>bugatti × rimac</span>
          </Center>
        </>
      );
    case 25:
      return (
        <>
          <Full src="tourbillon-webp.jpg" scale={1.15} pos="45% 70%" dim={0.25} />
          <YearBar year="2024" prev="2021" />
          <Cut src="tourbillon-png.png" w={940} y={820} glow={0.3} />
          <Card src="tourbillon-g1.jpg" w={220} h={392} x={890} y={560} rot={6} o={0.8} />
          <div style={{ position: "absolute", top: 1200, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 56 }}>
            {[
              ["v16", "wolnossące"],
              ["1800", "km"],
              ["≈4 mln", "€"],
            ].map(([a, b]) => (
              <div key={a} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={shine(100, 800)}>{a}</span>
                <span style={soft(38)}>{b}</span>
              </div>
            ))}
          </div>
          <Center top={1420}>
            <span style={white(60, 600)}>tourbillon</span>
          </Center>
        </>
      );
    case 26:
      return (
        <>
          <Img src={img("sothebys.jpg")} style={{ position: "absolute", width: 900, left: 90, top: 300, opacity: 0.35, filter: "grayscale(1) invert(1) contrast(2.2) brightness(0.55)", mixBlendMode: "screen", WebkitMaskImage: "radial-gradient(ellipse at 50% 55%, #000 30%, transparent 62%)", maskImage: "radial-gradient(ellipse at 50% 55%, #000 30%, transparent 62%)" }} />
          <Center top={760} gap={30}>
            <span style={white(74, 600)}>marka przetrwała wszystko.</span>
            <span style={shine(170, 800)}>rodzina nie.</span>
          </Center>
          <Tally brat="x" syn="x" firma={3} top={1300} />
        </>
      );
    default:
      return (
        <Center top={760} gap={20}>
          <span style={soft(44)}>scena 27</span>
          <span style={white(70, 600)}>outro z iPhonem (gotowe)</span>
          <span style={soft(40)}>reels/outro/outro-iphone.mp4</span>
        </Center>
      );
  }
}

export function HistoriaStill({ scene }: { scene: number }) {
  const s = SCENES[scene - 1];
  return (
    <AbsoluteFill style={{ background: INK, fontFamily: GEIST, overflow: "hidden" }}>
      <Scene n={scene} />
      {/* adnotacja podgladu (nie wchodzi do finalu) */}
      <div style={{ position: "absolute", left: 40, right: 40, bottom: 40, padding: "22px 28px", borderRadius: 24, background: "rgba(0,0,0,0.72)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)" }}>
        <div style={white(30, 700, { whiteSpace: "normal" })}>
          {s.n}/27 · {s.t} · „{s.vo}”
        </div>
        <div style={soft(26, { whiteSpace: "normal", marginTop: 8, lineHeight: 1.3 })}>ruch: {s.move}</div>
        <div style={soft(26, { whiteSpace: "normal", marginTop: 4, lineHeight: 1.3 })}>dźwięk: {s.sfx}</div>
      </div>
    </AbsoluteFill>
  );
}

export { flying, SHINE };
