// Generates the baby blue & white floral artwork for the wedding theme:
// watercolour-style hydrangeas, white roses, soft leaves and baby's breath.
//
//   node scripts/generate-wedding-florals.mjs
//
// Writes full-colour SVGs to public/images/botanicals/wedding/. Every shape is
// placed with a seeded random generator, so re-running produces identical
// files. Replace any output with a hand-painted PNG or SVG at the same path
// (and update lib/botanical-assets.ts if the size changes).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public/images/botanicals/wedding");
mkdirSync(outDir, { recursive: true });

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;
const polar = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];

const PALETTE = {
  blues: ["#DCEBFA", "#CFE2F6", "#BFD7F0", "#A9C9E8", "#B6D1EE", "#E8F1FB"],
  deepBlue: "#7FA6CC",
  line: "#8DB1D6",
  white: "#FFFFFF",
  roseShade: "#DCE6F1",
  roseShadow: "#C4D3E4",
  leaves: ["#A9C0BA", "#B9CEC9", "#9CB4B8", "#B4C8D3", "#C7D7D2"],
  leafLine: "#8BA5A3",
  stem: "#A3B9B4",
};

function defs() {
  return `
  <defs>
    <filter id="wc" x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="wash" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="18"/>
    </filter>
    <radialGradient id="floret" cx="45%" cy="40%" r="70%">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="petal" cx="50%" cy="20%" r="85%">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset="0.65" stop-color="#F7FAFD"/>
      <stop offset="1" stop-color="${PALETTE.roseShade}"/>
    </radialGradient>
    <radialGradient id="roseCore" cx="50%" cy="50%" r="60%">
      <stop offset="0" stop-color="${PALETTE.roseShadow}"/>
      <stop offset="1" stop-color="#F3F7FB"/>
    </radialGradient>
    <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
  </defs>`;
}

function svg(width, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${defs()}
${body}
</svg>
`;
}

// A soft watercolour bloom of colour behind an arrangement.
function wash(cx, cy, rx, ry, color = "#DCEBFA", opacity = 0.55) {
  return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${color}" opacity="${opacity}" filter="url(#wash)"/>`;
}

// ---------------------------------------------------------------------------
// Shapes
// ---------------------------------------------------------------------------

function leaf(x, y, length, angle, width, color, rand) {
  // A lanceolate leaf from its base at (x, y) pointing along `angle`.
  const [tx, ty] = polar(x, y, length, angle);
  const n = angle + Math.PI / 2;
  const bend = (rand() - 0.5) * 0.35;
  const [c1x, c1y] = polar(...polar(x, y, length * 0.45, angle + bend), width, n);
  const [c2x, c2y] = polar(...polar(x, y, length * 0.55, angle + bend), -width, n);
  const [mx, my] = polar(x, y, length * 0.5, angle + bend * 0.6);
  return `<g filter="url(#wc)">
    <path d="M${f(x)} ${f(y)} Q${f(c1x)} ${f(c1y)} ${f(tx)} ${f(ty)} Q${f(c2x)} ${f(c2y)} ${f(x)} ${f(y)}Z" fill="${color}" opacity="0.88"/>
    <path d="M${f(x)} ${f(y)} Q${f(c1x)} ${f(c1y)} ${f(tx)} ${f(ty)} Q${f(mx)} ${f(my)} ${f(x)} ${f(y)}Z" fill="url(#leaf)"/>
    <path d="M${f(x)} ${f(y)} Q${f(mx)} ${f(my)} ${f(tx)} ${f(ty)}" fill="none" stroke="${PALETTE.leafLine}" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>
  </g>`;
}

function stem(points, width = 1.6) {
  const [first, ...rest] = points;
  let d = `M${f(first[0])} ${f(first[1])}`;
  for (let i = 0; i < rest.length; i += 2) {
    const c = rest[i];
    const p = rest[i + 1] ?? rest[i];
    d += ` Q${f(c[0])} ${f(c[1])} ${f(p[0])} ${f(p[1])}`;
  }
  return `<path d="${d}" fill="none" stroke="${PALETTE.stem}" stroke-width="${width}" stroke-linecap="round" opacity="0.8"/>`;
}

// One four-petalled hydrangea floret.
function floret(cx, cy, size, color, rand, opacity = 1) {
  const rot = rand() * Math.PI;
  const petals = [];
  for (let i = 0; i < 4; i++) {
    const a = rot + (i * Math.PI) / 2 + (rand() - 0.5) * 0.25;
    const r = size * (0.92 + rand() * 0.2);
    const [px, py] = polar(cx, cy, r * 0.48, a);
    const deg = (a * 180) / Math.PI;
    petals.push(
      `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(r * 0.5)}" ry="${f(r * 0.4)}" transform="rotate(${f(deg)} ${f(px)} ${f(py)})" fill="${color}" stroke="${PALETTE.line}" stroke-width="0.5" stroke-opacity="0.45"/>`,
      `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(r * 0.32)}" ry="${f(r * 0.24)}" transform="rotate(${f(deg)} ${f(px)} ${f(py)})" fill="url(#floret)"/>`,
    );
  }
  return `<g opacity="${f(opacity)}">${petals.join("")}<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(size * 0.09)}" fill="${PALETTE.deepBlue}" opacity="0.7"/></g>`;
}

// A domed hydrangea head made of many florets, darker at the back and base.
function hydrangea(cx, cy, radius, seed, { pale = false, soft = true } = {}) {
  const rand = rng(seed);
  const parts = [];
  if (soft) parts.push(wash(cx, cy + radius * 0.1, radius * 1.05, radius * 0.9, pale ? "#E8F1FB" : "#CFE2F6", 0.7));
  const count = Math.round(radius * 0.95);
  const florets = [];
  for (let i = 0; i < count * 3 && florets.length < count; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * radius * 0.92;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d * 0.88;
    const size = radius * (0.2 + rand() * 0.08) * (1 - (d / radius) * 0.25);
    if (florets.some((o) => Math.hypot(o.x - x, o.y - y) < size * 0.55)) continue;
    florets.push({ x, y, size, depth: y - cy + rand() * radius * 0.4 });
  }
  florets.sort((p, q) => q.depth - p.depth);
  for (const fl of florets) {
    const lower = (fl.y - cy) / radius; // -1 top .. 1 bottom
    const pool = pale ? ["#FFFFFF", "#F3F8FD", "#E8F1FB", "#DCEBFA"] : PALETTE.blues;
    let color = pool[Math.floor(rand() * pool.length)];
    if (!pale && lower > 0.35 && rand() < 0.5) color = "#A9C9E8";
    if (lower < -0.3 && rand() < 0.45) color = pale ? "#FFFFFF" : "#E8F1FB";
    parts.push(floret(fl.x, fl.y, fl.size, color, rand, 0.82 + rand() * 0.18));
  }
  return `<g filter="url(#wc)">${parts.join("")}</g>`;
}

// A white garden rose seen from slightly above.
function rose(cx, cy, radius, seed, tilt = 0) {
  const rand = rng(seed);
  const parts = [wash(cx, cy + radius * 0.12, radius * 1.15, radius * 1.0, "#DCEBFA", 0.6)];
  const rings = [
    { r: 1.0, n: 6, rx: 0.52, ry: 0.4 },
    { r: 0.78, n: 6, rx: 0.44, ry: 0.34 },
    { r: 0.56, n: 5, rx: 0.36, ry: 0.28 },
    { r: 0.36, n: 4, rx: 0.27, ry: 0.22 },
  ];
  rings.forEach((ring, ri) => {
    const offset = rand() * Math.PI;
    for (let i = 0; i < ring.n; i++) {
      const a = offset + (i / ring.n) * Math.PI * 2 + (rand() - 0.5) * 0.3;
      const [px, py] = polar(cx, cy, radius * ring.r * 0.55, a);
      const deg = (a * 180) / Math.PI + 90;
      const rx = radius * ring.rx * (0.92 + rand() * 0.16);
      const ry = radius * ring.ry * (0.92 + rand() * 0.16);
      parts.push(
        `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${f(deg)} ${f(px)} ${f(py)})" fill="url(#petal)" stroke="${PALETTE.roseShadow}" stroke-width="${ri === 0 ? 0.9 : 0.7}" stroke-opacity="0.75"/>`,
      );
    }
  });
  // Cupped centre with a loose spiral.
  parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(radius * 0.2)}" fill="url(#roseCore)"/>`);
  let d = "";
  for (let t = 0; t < 2.6 * Math.PI; t += 0.35) {
    const r = radius * (0.03 + t * 0.022);
    const [x, y] = polar(cx, cy, r, t + seed);
    d += d ? ` L${f(x)} ${f(y)}` : `M${f(x)} ${f(y)}`;
  }
  parts.push(`<path d="${d}" fill="none" stroke="#A8BCD3" stroke-width="0.9" stroke-linecap="round" opacity="0.8"/>`);
  return `<g filter="url(#wc)" transform="rotate(${tilt} ${f(cx)} ${f(cy)})">${parts.join("")}</g>`;
}

// A spray of baby's breath: thin stems with tiny white dots.
function babysBreath(x, y, length, angle, seed) {
  const rand = rng(seed);
  const parts = [];
  const [ex, ey] = polar(x, y, length, angle);
  const [cx, cy] = polar(...polar(x, y, length * 0.5, angle), length * 0.12, angle + Math.PI / 2);
  parts.push(stem([[x, y], [cx, cy], [ex, ey]], 1));
  for (let i = 0; i < 7; i++) {
    const t = 0.35 + (i / 7) * 0.65;
    const [bx, by] = polar(x, y, length * t, angle + (rand() - 0.5) * 0.15);
    const branch = angle + (i % 2 ? 1 : -1) * (0.5 + rand() * 0.4);
    const bl = length * (0.12 + rand() * 0.12);
    const [tx, ty] = polar(bx, by, bl, branch);
    parts.push(`<path d="M${f(bx)} ${f(by)} L${f(tx)} ${f(ty)}" stroke="${PALETTE.stem}" stroke-width="0.7" opacity="0.7"/>`);
    for (let k = 0; k < 3; k++) {
      const [dx, dy] = polar(tx, ty, 2 + rand() * 4, rand() * Math.PI * 2);
      parts.push(`<circle cx="${f(dx)}" cy="${f(dy)}" r="${f(1.6 + rand() * 1.4)}" fill="#FFFFFF" stroke="${PALETTE.line}" stroke-width="0.5" stroke-opacity="0.7"/>`);
    }
  }
  for (let k = 0; k < 4; k++) {
    const [dx, dy] = polar(ex, ey, 2 + rand() * 5, rand() * Math.PI * 2);
    parts.push(`<circle cx="${f(dx)}" cy="${f(dy)}" r="${f(1.8 + rand() * 1.4)}" fill="#FFFFFF" stroke="${PALETTE.line}" stroke-width="0.5" stroke-opacity="0.7"/>`);
  }
  return `<g>${parts.join("")}</g>`;
}

function leafSpray(x, y, length, angle, seed, count = 6) {
  const rand = rng(seed);
  const [ex, ey] = polar(x, y, length, angle);
  const parts = [stem([[x, y], polar(...polar(x, y, length * 0.5, angle), length * 0.06, angle + Math.PI / 2), [ex, ey]], 1.3)];
  for (let i = 0; i < count; i++) {
    const t = 0.18 + (i / count) * 0.8;
    const [bx, by] = polar(x, y, length * t, angle);
    const side = i % 2 ? 1 : -1;
    const la = angle + side * (0.55 + rand() * 0.25);
    const color = PALETTE.leaves[Math.floor(rand() * PALETTE.leaves.length)];
    parts.push(leaf(bx, by, length * (0.27 - t * 0.07), la, length * 0.055, color, rand));
  }
  parts.push(leaf(ex, ey, length * 0.16, angle, length * 0.04, PALETTE.leaves[1], rand));
  return `<g>${parts.join("")}</g>`;
}

// ---------------------------------------------------------------------------
// Compositions
// ---------------------------------------------------------------------------

// Large arrangement that grows out of the top-left corner.
function cornerArrangement() {
  const W = 620;
  const H = 540;
  const r = rng(11);
  const body = [
    wash(170, 150, 240, 170, "#DCEBFA", 0.5),
    leafSpray(10, 40, 360, 0.18, 21, 7),
    leafSpray(30, 10, 300, 0.95, 22, 6),
    leafSpray(0, 160, 260, 0.62, 23, 5),
    hydrangea(438, 100, 58, 43, { pale: true }),
    hydrangea(96, 438, 56, 44, { pale: true }),
    babysBreath(120, 80, 330, 0.08, 31),
    babysBreath(60, 150, 320, 1.2, 32),
    babysBreath(230, 170, 210, 0.62, 33),
    hydrangea(318, 92, 92, 41),
    hydrangea(96, 318, 88, 42),
    leaf(210, 230, 120, 0.78, 22, PALETTE.leaves[0], r),
    leaf(250, 200, 100, 0.25, 18, PALETTE.leaves[3], r),
    leaf(185, 265, 110, 1.3, 18, PALETTE.leaves[2], r),
    rose(160, 150, 86, 51, 8),
    rose(305, 238, 52, 52, -12),
    rose(250, 40, 40, 53, 20),
  ];
  return svg(W, H, body.join("\n"));
}

// Smaller arrangement for the lower corners.
function smallCluster() {
  const W = 360;
  const H = 300;
  const r = rng(61);
  const body = [
    wash(180, 160, 150, 110, "#DCEBFA", 0.5),
    leafSpray(180, 170, 170, Math.PI + 0.2, 62, 5),
    leafSpray(180, 170, 170, -0.2, 63, 5),
    babysBreath(180, 160, 150, -0.9, 64),
    babysBreath(180, 160, 150, -2.25, 65),
    hydrangea(118, 150, 58, 66),
    hydrangea(250, 140, 50, 67, { pale: true }),
    leaf(180, 200, 70, 1.5, 14, PALETTE.leaves[0], r),
    rose(185, 168, 56, 68, 0),
  ];
  return svg(W, H, body.join("\n"));
}

// Horizontal divider: a tiny hydrangea flanked by leafy sprigs.
function divider() {
  const W = 320;
  const H = 70;
  const body = [
    leafSpray(160, 36, 140, Math.PI, 71, 6),
    leafSpray(160, 36, 140, 0, 72, 6),
    babysBreath(160, 36, 56, Math.PI + 0.3, 73),
    babysBreath(160, 36, 56, -0.3, 74),
    hydrangea(160, 34, 22, 75, { soft: false }),
  ];
  return svg(W, H, body.join("\n"));
}

// A single white rose with two leaves, for small ornaments.
function single() {
  const W = 160;
  const H = 160;
  const r = rng(81);
  const body = [
    leaf(80, 92, 70, 2.4, 14, PALETTE.leaves[0], r),
    leaf(80, 92, 66, 0.7, 13, PALETTE.leaves[3], r),
    rose(80, 78, 44, 82, 0),
  ];
  return svg(W, H, body.join("\n"));
}

const files = {
  "corner-arrangement.svg": cornerArrangement(),
  "small-cluster.svg": smallCluster(),
  "floral-divider.svg": divider(),
  "white-rose.svg": single(),
};

// The SVGs are the editable source. The site loads WebP renders at twice the
// drawing size: watercolour filters are slow to paint on phones, a bitmap is not.
const { default: sharp } = await import("sharp");
for (const [name, content] of Object.entries(files)) {
  writeFileSync(join(outDir, name), content);
  const webp = name.replace(/\.svg$/, ".webp");
  const info = await sharp(Buffer.from(content), { density: 144 }).webp({ quality: 82, alphaQuality: 90 }).toFile(join(outDir, webp));
  console.log(`wrote public/images/botanicals/wedding/${webp} (${info.width}×${info.height}, ${(info.size / 1024).toFixed(0)} KB)`);
}
