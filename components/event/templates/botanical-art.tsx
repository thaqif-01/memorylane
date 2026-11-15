import type { CSSProperties } from "react";

// Original watercolor botanical artwork for the Botanical template, drawn as
// SVG and finished with the filters in botanical-filters.tsx. Every colour is
// a palette variable (--bf-bloom, --bf-leaf, ...), so the five palettes repaint
// the flowers without separate image files. Petals are translucent washes laid
// over one another, as a watercolourist builds colour, with a fine darker edge
// where each petal dries.
//
// Pieces: GardenRose (crescent petals spiralling into the heart), Peony,
// Ranunculus, Wildflower, Bud, Berries, Leaf, LeafSpray, OliveLeaf and
// eucalyptus coins. Arrangements: CornerArrangement ("lush" and "light"),
// plus BotanicalBorder, BotanicalDivider and Monogram.

const C = {
  bloom: "var(--bf-bloom)",
  bloomLight: "var(--bf-bloom-light)",
  bloomDeep: "var(--bf-bloom-deep)",
  leaf: "var(--bf-leaf)",
  leafLight: "var(--bf-leaf-light)",
  leafDeep: "var(--bf-leaf-deep)",
  berry: "var(--bf-berry)",
  line: "var(--bf-line)",
};
const wash = (color: string, opacity: number): CSSProperties => ({ fill: color, opacity });
/** A wash with a fine darker edge, as pigment gathers where a petal dries. */
const petalWash = (color: string, opacity: number, edge: number): CSSProperties => ({
  fill: color,
  fillOpacity: opacity,
  stroke: C.bloomDeep,
  strokeWidth: edge,
  strokeOpacity: 0.24,
});
const ink = (color: string, width: number, opacity = 1): CSSProperties => ({ fill: "none", stroke: color, strokeWidth: width, opacity, strokeLinecap: "round" });

/** Natural irregularity: petal lengths and angles vary, deterministically. */
const JITTER = [1, 0.88, 0.97, 0.84, 1.02, 0.9, 0.95, 0.86, 0.99, 0.92, 0.87, 0.96];
const TURN = [0, 7, -5, 4, -8, 3, -4, 6, -3, 5, -6, 2];

/** A broad petal with a softly rounded tip, base at the origin, pointing up. */
function petal(length: number, width: number) {
  const l = length;
  const w = width / 2;
  return `M0 0 C ${-w} ${-l * 0.15} ${-w * 1.15} ${-l * 0.78} ${-w * 0.45} ${-l * 0.97} Q 0 ${-l * 1.06} ${w * 0.45} ${-l * 0.97} C ${w * 1.15} ${-l * 0.78} ${w} ${-l * 0.15} 0 0 Z`;
}

function Ring({
  count,
  length,
  width,
  offset = 0,
  color,
  opacity,
  seed = 0,
  edge = 0,
}: {
  count: number;
  length: number;
  width: number;
  offset?: number;
  color: string;
  opacity: number;
  seed?: number;
  edge?: number;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const k = (i + seed) % JITTER.length;
        return (
          <path
            key={i}
            d={petal(length * JITTER[k], width)}
            transform={`rotate(${offset + (360 / count) * i + TURN[k]})`}
            style={edge ? petalWash(color, opacity, edge) : wash(color, opacity)}
          />
        );
      })}
    </>
  );
}

/** Point on a circle, rounded so server and browser print identical paths. */
function onCircle(radius: number, degrees: number): [number, number] {
  const a = (degrees * Math.PI) / 180;
  return [Math.round(Math.cos(a) * radius * 100) / 100, Math.round(Math.sin(a) * radius * 100) / 100];
}

/**
 * A crescent petal: an arc of the flower's outline closed by a curve that
 * dips towards the heart, the way a cupped rose petal reads from above.
 */
function crescent(radius: number, start: number, sweep: number, depth = 0.42) {
  const [x1, y1] = onCircle(radius, start);
  const [x2, y2] = onCircle(radius, start + sweep);
  const [cx, cy] = onCircle(radius * depth, start + sweep / 2);
  return `M${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Q ${cx} ${cy} ${x1} ${y1} Z`;
}

// --- Flowers ---------------------------------------------------------------------

/** A cupped English garden rose seen from above: crescent petals spiralling into the heart. */
export function GardenRose({ x, y, r, light, seed = 0 }: { x: number; y: number; r: number; light?: boolean; seed?: number }) {
  const base = light ? C.bloomLight : C.bloom;
  const turn = seed * 23;
  const edge = r * 0.022;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      {/* the open outer petals: a scalloped first wash */}
      <g filter="url(#bf-wash)">
        <Ring count={8} length={r} width={r * 0.92} color={light ? C.bloomLight : C.bloomLight} opacity={0.9} seed={seed} edge={edge} />
        <Ring count={7} length={r * 0.9} width={r * 0.95} offset={22} color={base} opacity={light ? 0.4 : 0.6} seed={seed + 3} edge={edge} />
      </g>
      {/* the cup: crescent petals, each layer smaller, deeper and turned */}
      <g filter="url(#bf-wash)">
        {[0, 125, 245].map((a) => (
          <path key={`a${a}`} d={crescent(r * 0.86, a, 150)} style={petalWash(light ? C.bloom : base, light ? 0.55 : 0.62, edge)} />
        ))}
        {[60, 185, 300].map((a) => (
          <path key={`b${a}`} d={crescent(r * 0.66, a, 145)} style={petalWash(C.bloom, 0.66, edge)} />
        ))}
        {[20, 140, 262].map((a) => (
          <path key={`c${a}`} d={crescent(r * 0.47, a, 140, 0.35)} style={petalWash(C.bloomDeep, 0.48, edge)} />
        ))}
        {[90, 215, 330].map((a) => (
          <path key={`d${a}`} d={crescent(r * 0.3, a, 150, 0.3)} style={petalWash(C.bloomDeep, 0.6, edge)} />
        ))}
        <circle r={r * 0.12} style={wash(C.bloomDeep, 0.85)} />
      </g>
      {/* lifted highlights on the outer petals */}
      <g filter="url(#bf-line)">
        <path d={`M${-r * 0.86} ${-r * 0.24} Q ${-r * 0.66} ${-r * 0.8} ${-r * 0.08} ${-r * 0.92}`} style={ink("#ffffff", r * 0.05, 0.5)} />
        <path d={`M${r * 0.48} ${r * 0.66} Q ${r * 0.8} ${r * 0.42} ${r * 0.88} ${r * 0.04}`} style={ink("#ffffff", r * 0.04, 0.35)} />
      </g>
    </g>
  );
}

/** A full, ruffled peony. */
export function Peony({ x, y, r, seed = 0 }: { x: number; y: number; r: number; seed?: number }) {
  const edge = r * 0.016;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g filter="url(#bf-ruffle)">
        <Ring count={10} length={r} width={r * 0.9} color={C.bloomLight} opacity={0.95} seed={seed} edge={edge} />
        <Ring count={9} length={r * 0.86} width={r * 0.86} offset={18} color={C.bloom} opacity={0.48} seed={seed + 4} edge={edge} />
      </g>
      <g filter="url(#bf-ruffle)">
        <Ring count={8} length={r * 0.68} width={r * 0.78} offset={8} color={C.bloom} opacity={0.7} seed={seed + 2} edge={edge} />
        {[30, 150, 270].map((a) => (
          <path key={a} d={crescent(r * 0.52, a, 140, 0.3)} style={petalWash(C.bloomDeep, 0.42, edge)} />
        ))}
        <Ring count={6} length={r * 0.3} width={r * 0.48} offset={4} color={C.bloomDeep} opacity={0.5} seed={seed + 1} edge={edge} />
        <circle r={r * 0.1} style={wash(C.bloomDeep, 0.8)} />
      </g>
      <g filter="url(#bf-line)">
        <path d={`M${-r * 0.9} ${-r * 0.1} Q ${-r * 0.78} ${-r * 0.7} ${-r * 0.2} ${-r * 0.92}`} style={ink("#ffffff", r * 0.04, 0.45)} />
        <path d={`M${r * 0.3} ${r * 0.88} Q ${r * 0.8} ${r * 0.62} ${r * 0.92} ${r * 0.18}`} style={ink("#ffffff", r * 0.035, 0.3)} />
      </g>
      <g filter="url(#bf-wash)">
        {[
          [-0.06, -0.08],
          [0.07, -0.03],
          [-0.02, 0.07],
          [0.05, 0.06],
          [-0.08, 0.02],
        ].map(([dx, dy], i) => (
          <circle key={i} cx={dx * r} cy={dy * r} r={r * 0.032} style={wash(C.berry, 0.55)} />
        ))}
      </g>
    </g>
  );
}

/** A ranunculus: tight rings of small petals closing towards a green heart. */
export function Ranunculus({ x, y, r, seed = 0 }: { x: number; y: number; r: number; seed?: number }) {
  const edge = r * 0.02;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g filter="url(#bf-wash)">
        <Ring count={12} length={r} width={r * 0.64} color={C.bloomLight} opacity={0.92} seed={seed} edge={edge} />
        <Ring count={11} length={r * 0.82} width={r * 0.58} offset={15} color={C.bloom} opacity={0.62} seed={seed + 2} edge={edge} />
        <Ring count={9} length={r * 0.62} width={r * 0.52} offset={7} color={C.bloom} opacity={0.72} seed={seed + 4} edge={edge} />
        <Ring count={7} length={r * 0.42} width={r * 0.46} offset={22} color={C.bloomDeep} opacity={0.55} seed={seed + 1} edge={edge} />
      </g>
      <circle r={r * 0.15} filter="url(#bf-wash)" style={wash(C.leafDeep, 0.75)} />
    </g>
  );
}

/** A small five-petalled wildflower. */
export function Wildflower({ x, y, r, rotate = 0 }: { x: number; y: number; r: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <g filter="url(#bf-wash)">
        <Ring count={5} length={r} width={r * 0.95} color={C.bloomLight} opacity={0.95} edge={r * 0.05} />
        <Ring count={5} length={r * 0.55} width={r * 0.6} offset={36} color={C.bloom} opacity={0.45} />
      </g>
      <circle r={r * 0.22} style={wash(C.berry, 0.7)} />
    </g>
  );
}

/** A closed bud with two sepals, on a short stem, pointing along `angle`. */
export function Bud({ x, y, r, angle }: { x: number; y: number; r: number; angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 ${r * 1.8} L0 ${r * 0.4}`} filter="url(#bf-line)" style={ink(C.leafDeep, r * 0.14, 0.8)} />
      <path
        d={`M0 ${r * 0.5} C ${-r * 0.75} ${r * 0.1} ${-r * 0.55} ${-r * 0.85} 0 ${-r} C ${r * 0.55} ${-r * 0.85} ${r * 0.75} ${r * 0.1} 0 ${r * 0.5} Z`}
        filter="url(#bf-wash)"
        style={petalWash(C.bloom, 0.9, r * 0.05)}
      />
      <path
        d={`M0 ${r * 0.55} C ${-r * 0.5} ${r * 0.2} ${-r * 0.55} ${-r * 0.2} ${-r * 0.3} ${-r * 0.35} M0 ${r * 0.55} C ${r * 0.5} ${r * 0.2} ${r * 0.55} ${-r * 0.2} ${r * 0.3} ${-r * 0.35}`}
        filter="url(#bf-leaf)"
        style={ink(C.leaf, r * 0.22, 0.85)}
      />
    </g>
  );
}

/** A sprig of small berries on fine stems. */
export function Berries({ x, y, angle, size = 1 }: { x: number; y: number; angle: number; size?: number }) {
  const ends: [number, number][] = [
    [-11, -28],
    [2, -36],
    [13, -26],
    [-4, -19],
    [9, -13],
    [-14, -14],
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <g filter="url(#bf-line)">
        {ends.map(([ex, ey], i) => (
          <path key={i} d={`M0 0 Q ${ex * 0.3} ${ey * 0.6} ${ex} ${ey}`} style={ink(C.leafDeep, 0.8, 0.7)} />
        ))}
      </g>
      <g filter="url(#bf-wash)">
        {ends.map(([ex, ey], i) => (
          <circle key={i} cx={ex} cy={ey} r={i % 2 ? 2.8 : 3.4} style={wash(C.berry, 0.62)} />
        ))}
      </g>
    </g>
  );
}

// --- Foliage -----------------------------------------------------------------------

/** An ovate garden leaf with a midrib and veins, pointing along `angle` (0 = up). */
export function Leaf({ x, y, angle, length, width, tone = C.leaf, opacity = 0.92 }: { x: number; y: number; angle: number; length: number; width: number; tone?: string; opacity?: number }) {
  const l = length;
  const w = width / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 0 C ${w * 1.6} ${-l * 0.2} ${w * 1.3} ${-l * 0.75} 0 ${-l} C ${-w * 1.3} ${-l * 0.75} ${-w * 1.6} ${-l * 0.2} 0 0 Z`} style={wash(tone, opacity)} />
      {/* the far half a touch deeper, as light falls across the leaf */}
      <path d={`M0 0 C ${w * 1.6} ${-l * 0.2} ${w * 1.3} ${-l * 0.75} 0 ${-l} Z`} style={wash(C.leafDeep, 0.22)} />
      <path d={`M0 ${-l * 0.04} Q ${w * 0.18} ${-l * 0.5} 0 ${-l * 0.94}`} style={ink(C.leafDeep, Math.max(0.6, l * 0.022), 0.5)} />
      {[0.3, 0.5, 0.7].map((t) => (
        <path key={t} d={`M0 ${-l * t} q ${w * 0.6} ${-l * 0.06} ${w * 0.9} ${-l * 0.14} M0 ${-l * t} q ${-w * 0.6} ${-l * 0.06} ${-w * 0.9} ${-l * 0.14}`} style={ink(C.leafDeep, Math.max(0.45, l * 0.013), 0.32)} />
      ))}
    </g>
  );
}

/**
 * A spray of five leaves on one short stem, pointing along `angle`: a long
 * leaf at the tip and two pairs below, alternating in tone.
 */
export function LeafSpray({ x, y, angle, size, deep }: { x: number; y: number; angle: number; size: number; deep?: boolean }) {
  const s = size;
  const main = deep ? C.leafDeep : C.leaf;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 0 Q ${s * 0.06} ${-s * 0.5} 0 ${-s * 0.9}`} style={ink(C.leafDeep, Math.max(0.8, s * 0.02), 0.75)} />
      <Leaf x={0} y={-s * 0.82} angle={0} length={s * 0.62} width={s * 0.26} tone={main} opacity={0.92} />
      <Leaf x={0} y={-s * 0.6} angle={-48} length={s * 0.5} width={s * 0.22} tone={C.leafLight} />
      <Leaf x={0} y={-s * 0.52} angle={46} length={s * 0.52} width={s * 0.22} tone={main} opacity={0.85} />
      <Leaf x={0} y={-s * 0.28} angle={-62} length={s * 0.42} width={s * 0.19} tone={main} opacity={0.85} />
      <Leaf x={0} y={-s * 0.2} angle={64} length={s * 0.4} width={s * 0.18} tone={C.leafLight} />
    </g>
  );
}

/** A slender olive leaf, darker above and silvery below. */
export function OliveLeaf({ x, y, angle, length }: { x: number; y: number; angle: number; length: number }) {
  const l = length;
  const w = l * 0.14;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 0 C ${w} ${-l * 0.3} ${w} ${-l * 0.7} 0 ${-l} Z`} style={wash(C.leafDeep, 0.85)} />
      <path d={`M0 0 C ${-w} ${-l * 0.3} ${-w} ${-l * 0.7} 0 ${-l} Z`} style={wash(C.leafLight, 0.92)} />
    </g>
  );
}

function Coins({ items }: { items: readonly (readonly [number, number, number, number])[] }) {
  return (
    <>
      {items.map(([x, y, r, t], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.86} transform={`rotate(${t} ${x} ${y})`} style={wash(i % 3 === 1 ? C.leaf : C.leafLight, i % 3 === 1 ? 0.72 : 0.88)} />
      ))}
    </>
  );
}

// --- Arrangements ----------------------------------------------------------------------

type Variant = "lush" | "light";

/**
 * A corner arrangement drawn for the top-left corner of its box: blooms
 * gathered into the corner and backed by leaf sprays, eucalyptus trailing
 * along the top edge and olive down the side. Mirror or rotate the wrapper to
 * dress other corners. "lush" is the full arrangement; "light" is smaller and
 * airier so no two corners repeat.
 */
export function CornerArrangement({ variant = "lush", className = "", style }: { variant?: Variant; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 420 420" aria-hidden focusable="false" className={`pointer-events-none select-none ${className}`} style={style}>
      {variant === "lush" ? <Lush /> : <Light />}
    </svg>
  );
}

function Lush() {
  return (
    <>
      {/* stems along the edges, mostly hidden behind foliage */}
      <g filter="url(#bf-line)">
        <path d="M20 40 C 140 14 270 26 372 16" style={ink(C.leafDeep, 1.4, 0.75)} />
        <path d="M34 20 C 12 140 26 270 16 362" style={ink(C.leafDeep, 1.4, 0.75)} />
      </g>
      {/* eucalyptus trailing along the top and down the side */}
      <g filter="url(#bf-leaf)">
        <Coins
          items={[
            [276, 22, 17, -20],
            [310, 40, 16, 15],
            [340, 18, 14, -10],
            [366, 34, 12, 20],
            [26, 304, 16, 10],
            [44, 334, 14, -10],
            [24, 356, 11, 0],
          ]}
        />
        {(
          [
            [232, 30, 64, 44],
            [252, 44, 116, 40],
            [30, 254, 212, 44],
            [24, 280, 150, 40],
          ] as const
        ).map(([x, y, a, l], i) => (
          <OliveLeaf key={i} x={x} y={y} angle={a} length={l} />
        ))}
      </g>
      {/* leaf sprays behind the blooms, reaching outwards */}
      <g filter="url(#bf-leaf)">
        <LeafSpray x={190} y={112} angle={62} size={130} deep />
        <LeafSpray x={118} y={196} angle={204} size={128} deep />
        <LeafSpray x={210} y={170} angle={128} size={104} />
        <LeafSpray x={70} y={70} angle={-44} size={90} />
        <LeafSpray x={150} y={250} angle={168} size={78} />
        <LeafSpray x={268} y={92} angle={98} size={70} />
      </g>
      {/* blooms, largest in the corner */}
      <Peony x={106} y={104} r={88} />
      <GardenRose x={232} y={78} r={56} light seed={2} />
      <GardenRose x={86} y={238} r={52} seed={5} />
      <Ranunculus x={200} y={176} r={32} seed={3} />
      <GardenRose x={300} y={46} r={27} seed={8} />
      {/* small finishing touches, kept close to the bouquet */}
      <Bud x={318} y={98} r={12} angle={64} />
      <Bud x={60} y={318} r={11} angle={204} />
      <Wildflower x={238} y={226} r={11} rotate={10} />
      <Wildflower x={146} y={300} r={9} rotate={40} />
      <Berries x={292} y={124} angle={58} />
      <Berries x={124} y={300} angle={204} size={0.95} />
    </>
  );
}

function Light() {
  return (
    <>
      <g filter="url(#bf-line)">
        <path d="M18 34 C 120 18 220 28 312 18" style={ink(C.leafDeep, 1.3, 0.7)} />
        <path d="M30 22 C 14 110 24 200 16 256" style={ink(C.leafDeep, 1.3, 0.7)} />
      </g>
      <g filter="url(#bf-leaf)">
        <Coins
          items={[
            [184, 34, 14, 20],
            [214, 16, 13, -10],
            [242, 32, 12, 15],
            [270, 14, 11, -10],
            [296, 28, 9, 10],
          ]}
        />
        {(
          [
            [24, 160, 214, 38],
            [22, 190, 148, 35],
            [20, 220, 212, 31],
            [18, 250, 150, 27],
          ] as const
        ).map(([x, y, a, l], i) => (
          <OliveLeaf key={i} x={x} y={y} angle={a} length={l} />
        ))}
        <LeafSpray x={130} y={80} angle={66} size={92} deep />
        <LeafSpray x={78} y={138} angle={200} size={90} deep />
        <LeafSpray x={140} y={120} angle={132} size={70} />
      </g>
      <GardenRose x={82} y={74} r={58} seed={1} />
      <Ranunculus x={166} y={52} r={27} seed={6} />
      <Bud x={186} y={110} r={10} angle={116} />
      <Wildflower x={146} y={168} r={9} rotate={30} />
      <Berries x={226} y={58} angle={68} size={0.85} />
    </>
  );
}

// --- Border, divider, monogram ----------------------------------------------------------

/**
 * The stationery border: an outer hairline and an inner finer one, with a
 * small leaf scroll set into the bottom-left corner of the inner frame.
 */
export function BotanicalBorder() {
  return (
    <>
      <div aria-hidden className="pointer-events-none absolute inset-3 border" style={{ borderColor: "color-mix(in oklab, var(--bf-line) 85%, transparent)" }} />
      <div aria-hidden className="pointer-events-none absolute inset-[19px] border" style={{ borderColor: "color-mix(in oklab, var(--bf-line) 45%, transparent)" }} />
      <svg aria-hidden viewBox="0 0 60 60" className="pointer-events-none absolute bottom-[13px] left-[13px] size-14">
        <g filter="url(#bf-line)">
          <path d="M6 54 C 10 40 18 30 32 26" style={ink(C.line, 0.9, 0.9)} />
        </g>
        <g filter="url(#bf-leaf)">
          <Leaf x={14} y={40} angle={30} length={13} width={6} tone={C.leafLight} />
          <Leaf x={22} y={31} angle={70} length={12} width={5} tone={C.leaf} />
          <Leaf x={11} y={47} angle={-20} length={10} width={5} tone={C.leaf} />
        </g>
      </svg>
    </>
  );
}

/** A fine horizontal sprig: two leafy stems meeting at a small bloom. */
export function BotanicalDivider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 32" aria-hidden focusable="false" className={`pointer-events-none ${className}`}>
      <g filter="url(#bf-line)">
        <path d="M10 17 C 50 13 72 18 88 16 M112 16 C 128 18 150 13 190 17" style={ink(C.line, 0.9, 0.95)} />
      </g>
      <g filter="url(#bf-leaf)">
        {[30, 52, 74].map((x, i) => (
          <Leaf key={`l${x}`} x={x} y={16} angle={i % 2 ? 126 : 54} length={11} width={5} tone={i % 2 ? C.leafLight : C.leaf} />
        ))}
        {[126, 148, 170].map((x, i) => (
          <Leaf key={`r${x}`} x={x} y={16} angle={i % 2 ? -54 : -126} length={11} width={5} tone={i % 2 ? C.leafLight : C.leaf} />
        ))}
      </g>
      <Wildflower x={100} y={16} r={8} />
    </svg>
  );
}

/** Initials in script inside a fine oval, like an engraved monogram. */
export function Monogram({ first, second, className = "" }: { first: string; second: string; className?: string }) {
  return (
    <div aria-hidden className={`relative mx-auto flex h-20 w-[4.6rem] items-center justify-center ${className}`}>
      <svg viewBox="0 0 74 80" className="absolute inset-0 size-full">
        <ellipse cx="37" cy="40" rx="34" ry="37" filter="url(#bf-line)" style={ink(C.line, 0.9, 1)} />
        <ellipse cx="37" cy="40" rx="30.5" ry="33.5" style={ink(C.line, 0.5, 0.6)} />
      </svg>
      <span className="font-calligraphy relative -mt-1 text-[1.9rem] leading-none text-burgundy">
        {first}
        <span className="mx-0.5 text-[1.2rem] text-rosewood">&amp;</span>
        {second}
      </span>
    </div>
  );
}
