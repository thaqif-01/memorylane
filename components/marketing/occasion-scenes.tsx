import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

// The four occasion scenes for the homepage carousel: Evermory's own painted
// event environments (public/images/occasions, cropped to the card's 5:4
// image area) with light animation laid over them. The painting drifts very
// slowly; fairy lights twinkle, candles flicker, petals, confetti and leaves
// fall, and stage beams sway. Every overlay is decorative and hidden for
// reduced motion, which leaves the still painting as the fallback.
//
// Overlay positions are percentages of the 5:4 frame, matched to the
// paintings. Values are fixed (no randomness) so server and client agree.

type Vars = Record<string, string | number>;
const css = (base: CSSProperties, vars: Vars = {}) => ({ ...base, ...vars }) as CSSProperties;

function Scene({ src, alt, children }: { src: string; alt: string; children: ReactNode }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="scene-drift absolute inset-0">
        <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 26rem, (min-width: 640px) 46vw, 84vw" className="object-cover object-center" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 motion-reduce:hidden">
        {children}
      </div>
    </div>
  );
}

/** A point of light that twinkles (fairy lights, glints, chandelier sparkle). */
function Twinkle({ x, y, size = 10, color = "255 226 170", d = 0, t = 3.4 }: { x: number; y: number; size?: number; color?: string; d?: number; t?: number }) {
  return (
    <span
      className="twinkle absolute rounded-full mix-blend-screen"
      style={css(
        { left: `${x}%`, top: `${y}%`, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, background: `radial-gradient(circle, rgb(${color}) 0%, rgb(${color} / 0.45) 35%, transparent 70%)` },
        { "--d": `${d}s`, "--t": `${t}s` },
      )}
    />
  );
}

/** A warm candle glow that flickers. */
function Flame({ x, y, size = 14, d = 0 }: { x: number; y: number; size?: number; d?: number }) {
  return (
    <span
      className="flicker absolute rounded-full mix-blend-screen"
      style={css(
        { left: `${x}%`, top: `${y}%`, width: size, height: size * 1.3, marginLeft: -size / 2, marginTop: -size * 0.65, background: "radial-gradient(circle, rgb(255 214 140 / 0.95) 0%, rgb(255 170 80 / 0.4) 40%, transparent 72%)" },
        { "--d": `${d}s`, "--t": `${1.3 + (d % 0.6)}s` },
      )}
    />
  );
}

/** Something drifting down through the scene: a petal, confetti or a leaf. */
function Fall({ x, d, t = 10, drift = 24, fall = 360, size = 7, color, shape = "petal", o = 0.9 }: { x: number; d: number; t?: number; drift?: number; fall?: number; size?: number; color: string; shape?: "petal" | "confetti" | "leaf"; o?: number }) {
  const radius = shape === "petal" ? "70% 10% 70% 10%" : shape === "leaf" ? "0 80% 0 80%" : "1px";
  return (
    <span
      className="scene-fall absolute -top-[6%] opacity-0"
      style={css(
        { left: `${x}%`, width: size, height: shape === "confetti" ? size * 0.5 : size * 0.7, background: color, borderRadius: radius },
        { "--d": `${d}s`, "--t": `${t}s`, "--drift": `${drift}px`, "--fall": `${fall}px`, "--spin": `${180 + x * 3}deg`, "--o": o },
      )}
    />
  );
}

/** A soft mote of light rising slowly. */
function Mote({ x, y, d, size = 5, rise = 110, color = "255 240 210", o = 0.7 }: { x: number; y: number; d: number; size?: number; rise?: number; color?: string; o?: number }) {
  return (
    <span
      className="scene-rise absolute rounded-full opacity-0 mix-blend-screen"
      style={css(
        { left: `${x}%`, top: `${y}%`, width: size, height: size, background: `radial-gradient(circle, rgb(${color}) 0%, transparent 70%)` },
        { "--d": `${d}s`, "--t": `${8 + (d % 4)}s`, "--rise": `${rise}px`, "--drift": `${(x % 3) * 6 - 6}px`, "--o": o },
      )}
    />
  );
}

/** A broad glow that breathes (sunset, stage haze, sunlight). */
function Glow({ x, y, w, h, color, lo = 0.25, hi = 0.6, t = 6, d = 0 }: { x: number; y: number; w: number; h: number; color: string; lo?: number; hi?: number; t?: number; d?: number }) {
  return (
    <span
      className="scene-glow absolute rounded-full mix-blend-screen"
      style={css(
        { left: `${x - w / 2}%`, top: `${y - h / 2}%`, width: `${w}%`, height: `${h}%`, background: `radial-gradient(closest-side, ${color}, transparent)`, opacity: lo },
        { "--lo": lo, "--hi": hi, "--t": `${t}s`, "--d": `${d}s` },
      )}
    />
  );
}

/** A stage light beam swaying from a fixed point at its top. */
function Beam({ x, y, angle, width = 20, d = 0, t = 9 }: { x: number; y: number; angle: number; width?: number; d?: number; t?: number }) {
  return (
    <span
      className="scene-beam absolute mix-blend-screen"
      style={css(
        {
          left: `${x - width / 2}%`,
          top: `${y}%`,
          width: `${width}%`,
          height: "95%",
          transformOrigin: "50% 0",
          transform: `rotate(${angle}deg)`,
          clipPath: "polygon(46% 0, 54% 0, 100% 100%, 0 100%)",
          background: "linear-gradient(to bottom, rgb(255 244 222 / 0.55), rgb(255 236 200 / 0.12) 70%, transparent)",
          filter: "blur(3px)",
        },
        { "--a": `${angle}deg`, "--d": `${d}s`, "--t": `${t}s`, "--swing": "6deg" },
      )}
    />
  );
}

// --- 01 Weddings & Engagements ------------------------------------------------------

const WEDDING_LIGHTS = [
  [4, 7],
  [13, 5],
  [23, 3.5],
  [34, 2.5],
  [46, 2],
  [58, 2.5],
  [70, 3.5],
  [81, 5],
  [93, 6.5],
  [10, 12],
  [26, 10.5],
  [42, 9.5],
  [62, 9.5],
  [78, 10.5],
  [92, 11.5],
];
const WEDDING_CANDLES = [
  [2, 72],
  [12, 67],
  [21, 64],
  [9, 79],
  [80, 66],
  [88, 68],
  [95, 72],
  [91, 79],
];

export function WeddingScene() {
  return (
    <Scene src="/images/occasions/wedding.webp" alt="A garden wedding at golden hour: a floral arch with peach drapes, a small bride and groom on the stage, candlelit tables and fairy lights">
      <Glow x={48} y={46} w={46} h={48} color="rgb(255 210 150 / 0.9)" lo={0.15} hi={0.42} t={7} />
      {WEDDING_LIGHTS.map(([x, y], i) => (
        <Twinkle key={i} x={x} y={y} size={11} d={-i * 0.37} t={2.8 + (i % 4) * 0.5} />
      ))}
      {WEDDING_CANDLES.map(([x, y], i) => (
        <Flame key={i} x={x} y={y} d={-i * 0.21} />
      ))}
      {[30, 38, 45, 52, 60, 67, 34, 56, 64].map((x, i) => (
        <Fall key={i} x={x} d={-i * 1.3} t={9 + (i % 3) * 2} drift={(i % 2 ? 1 : -1) * (18 + i * 3)} color={i % 3 === 0 ? "#FFFFFF" : i % 3 === 1 ? "#F6B8B3" : "#F4C9A8"} size={6 + (i % 3)} />
      ))}
    </Scene>
  );
}

// --- 02 Birthdays -------------------------------------------------------------------

const BIRTHDAY_CANDLES = [
  [1.5, 44],
  [5, 42],
  [8.5, 46],
  [11.5, 44],
  [17.5, 47],
  [77, 45],
  [81, 43],
  [85, 46],
  [89.5, 44],
  [93, 47],
  [97, 45],
  [47, 13],
  [50, 12],
  [53, 13],
];
const CONFETTI = ["#F6C7D4", "#BFE3E6", "#FFFFFF", "#F2D6A2", "#D9C5EC"];

export function BirthdayScene() {
  return (
    <Scene src="/images/occasions/birthday.webp" alt="A pastel birthday party: a tiered cake on a gold stand at the centre of a long table, balloon clusters, candles, gifts and flowers">
      {BIRTHDAY_CANDLES.map(([x, y], i) => (
        <Flame key={i} x={x} y={y} size={11} d={-i * 0.17} />
      ))}
      {[
        [22, 10],
        [42, 4],
        [66, 7],
        [88, 14],
        [30, 26],
        [80, 30],
      ].map(([x, y], i) => (
        <Twinkle key={i} x={x} y={y} size={14} color="255 255 255" d={-i * 0.6} t={3.6} />
      ))}
      {[8, 18, 27, 36, 58, 69, 78, 88, 95, 46].map((x, i) => (
        <Fall key={i} x={x} d={-i * 1.1} t={11 + (i % 3) * 2} drift={(i % 2 ? 1 : -1) * (14 + i * 2)} color={CONFETTI[i % CONFETTI.length]} shape="confetti" size={8} o={0.95} />
      ))}
      {[20, 40, 62, 84].map((x, i) => (
        <Mote key={i} x={x} y={62} d={-i * 2.2} size={18} rise={160} color="255 236 245" o={0.55} />
      ))}
    </Scene>
  );
}

// --- 03 Corporate Events & Annual Dinners -------------------------------------------

export function CorporateScene() {
  return (
    <Scene src="/images/occasions/corporate.webp" alt="An annual dinner in a grand ballroom: crystal chandeliers, a glowing stage, round candlelit tables and guests in formal wear">
      {/* stage haze breathing, and two beams sweeping the stage */}
      <Glow x={52} y={58} w={44} h={30} color="rgb(255 246 228 / 0.95)" lo={0.2} hi={0.5} t={6} />
      <Beam x={38} y={30} angle={-18} d={0} />
      <Beam x={64} y={30} angle={18} d={-4.5} />
      {/* chandelier sparkle */}
      {[
        [29, 6],
        [34, 11],
        [40, 13],
        [46, 11],
        [51, 6],
        [37, 17],
        [44, 17],
        [46, 30],
        [51, 33],
        [55, 31],
        [52, 44],
      ].map(([x, y], i) => (
        <Twinkle key={i} x={x} y={y} size={12} color="255 248 230" d={-i * 0.43} t={2.6 + (i % 3) * 0.6} />
      ))}
      {/* table candles */}
      {[
        [9, 72],
        [21, 74],
        [31, 80],
        [64, 72],
        [83, 86],
        [87, 84],
        [90, 87],
        [58, 69],
      ].map(([x, y], i) => (
        <Flame key={i} x={x} y={y} size={12} d={-i * 0.27} />
      ))}
      {[38, 45, 52, 58, 64, 48].map((x, i) => (
        <Mote key={i} x={x} y={60} d={-i * 1.6} size={5} rise={120} o={0.8} />
      ))}
    </Scene>
  );
}

// --- 04 Family Gatherings -------------------------------------------------------------

export function FamilyScene() {
  return (
    <Scene src="/images/occasions/family.webp" alt="A family gathering in a sunny park: picnic tables under large trees, bunting, balloons and families sharing food">
      {/* sunlight drifting across the lawn */}
      <span
        className="scene-shift absolute left-[10%] top-[52%] h-[40%] w-[70%] rounded-full mix-blend-soft-light"
        style={css({ background: "radial-gradient(closest-side, rgb(255 248 210 / 0.75), transparent)" }, { "--t": "16s", "--shift": "12%" })}
      />
      {/* leaves drifting down from the canopy */}
      {[6, 16, 26, 38, 52, 64, 76, 88].map((x, i) => (
        <Fall key={i} x={x} d={-i * 1.4} t={12 + (i % 3) * 2} drift={(i % 2 ? 1 : -1) * (26 + i * 3)} color={i % 3 === 0 ? "#7FA85A" : i % 3 === 1 ? "#A9C77A" : "#C7B55E"} shape="leaf" size={9} />
      ))}
      {/* sunlit glints in the trees and on the balloons */}
      {[
        [30, 8],
        [55, 14],
        [72, 6],
        [93, 30],
        [97, 28],
        [86, 31],
      ].map(([x, y], i) => (
        <Twinkle key={i} x={x} y={y} size={13} color="255 252 225" d={-i * 0.55} t={3.8} />
      ))}
      {[14, 34, 58, 80].map((x, i) => (
        <Mote key={i} x={x} y={70} d={-i * 2} size={6} rise={140} color="255 250 220" o={0.75} />
      ))}
    </Scene>
  );
}
