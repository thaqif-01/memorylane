// Builds the Botanical watercolor florals for each palette.
//
//   node scripts/build-botanical-florals.mjs
//
// Source: assets/botanical/floral-frame-source.webp (transparent watercolor).
// Output: public/images/botanical/<palette>/{cluster,spray,posy}.webp
//
// The source is cut into three arrangements (the large top-left cluster, the
// small top-right spray and the bottom-right posy) so they can dress corners
// of any size. Each palette is a selective recolour, never a global hue
// rotate: every pixel is weighed as petal (pink), pale flower (cream) or
// foliage (green) in OKLCH, and only that part is moved to the palette's
// colour. Lightness, which carries the watercolor shading, granulation and
// highlights, is kept, and the original alpha is copied untouched.

import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const SOURCE = "assets/botanical/floral-frame-source.webp";
const OUT = "public/images/botanical";
const OUT_WIDTH = { cluster: 600, spray: 290, posy: 520 };

/** Which arrangement a source pixel belongs to. */
function pieceAt(x, y) {
  if (y >= 700 && x >= 300) return "posy";
  // A stepped line between the cluster's leaf tips (to x 755 at y 120-138, and
  // x 772 at y 350-445) and the spray's wax flowers and broad leaf.
  if (x >= 840 || (x >= 760 && y < 300) || (x >= 712 && y < 116)) return "spray";
  if (y < 1080) return "cluster";
  return null;
}

// --- Colour maths (sRGB <-> OKLab) -------------------------------------------------
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function rgbToOklch(r, g, b) {
  const R = toLinear(r / 255), G = toLinear(g / 255), B = toLinear(b / 255);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(a, bb), ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360];
}

function oklchToRgb(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const R = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const G = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const B = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [R, G, B].map((c) => Math.round(Math.min(1, Math.max(0, toGamma(Math.min(1, Math.max(0, c))))) * 255));
}

const hueDist = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

// Hue centres measured from the source: petals ~10 (pink to peach), foliage ~135 (sage).
const PETAL_HUE = 15;
const LEAF_HUE = 135;

/**
 * Per palette, how each part changes. hue: target hue (null keeps the source
 * hue). spread: how much of the source's hue variation survives (keeps
 * petals from going flat). chroma: multiplier. addChroma: tint added to
 * near-neutral cream petals. light: small lightness shift.
 */
const PALETTES = {
  "soft-ivory": {
    // The original: blush pink and dusty rose, cream, muted sage.
    petal: { hue: null, chroma: 0.92 },
    cream: { hue: 75, addChroma: 0.004 },
    leaf: { hue: null, chroma: 0.85 },
  },
  "sage-garden": {
    // Ivory and warm cream flowers, sage and olive foliage. The petals keep a
    // little warm chroma and lift slightly, so they read as cream, not grey.
    petal: { hue: 78, spread: 0.2, chroma: 0.42, light: 0.05, minChroma: 0.022 },
    cream: { hue: 88, addChroma: 0.014 },
    leaf: { hue: 128, spread: 0.6, chroma: 1.05, light: -0.015 },
  },
  "dusty-rose": {
    // Dusty pink and muted rose, blush highlights, soft mauve hearts, subtle sage.
    petal: { hue: 12, spread: 0.45, chroma: 0.6, light: -0.025, deepHue: 358 },
    cream: { hue: 25, addChroma: 0.016 },
    leaf: { hue: 145, spread: 0.5, chroma: 0.62 },
  },
  "lavender-bloom": {
    // Lavender and pale lilac, muted violet hearts, cool grey-green foliage.
    petal: { hue: 318, spread: 0.3, chroma: 0.66, light: 0.015, deepHue: 308 },
    cream: { hue: 315, addChroma: 0.014 },
    leaf: { hue: 160, spread: 0.4, chroma: 0.5, light: 0.01 },
  },
  "white-garden": {
    // White garden roses and peonies on a white page. The petals go almost
    // white but keep their full watercolor shading (lightness is untouched),
    // so edges and folds still read; their hearts warm to champagne. Pale
    // hydrangea takes a champagne tint, foliage turns soft sage-eucalyptus.
    petal: { hue: 84, spread: 0.12, chroma: 0.2, light: 0.02, minChroma: 0.012, deepHue: 76, deepChroma: 0.058 },
    cream: { hue: 80, addChroma: 0.026 },
    leaf: { hue: 158, spread: 0.45, chroma: 0.58, light: 0.01 },
  },
};

function shift(L, C, h, rule, centre, isPetal) {
  let hue = h;
  // How deep in the flower a pixel sits: 0 on pale outer petals, 1 in the heart.
  const depth = smooth(0.82, 0.6, L);
  if (rule.hue != null) {
    const offset = ((h - centre + 540) % 360) - 180;
    hue = (rule.hue + offset * (rule.spread ?? 0.5) + 360) % 360;
    // Deeper petal hearts lean toward deepHue (mauve, violet, champagne).
    if (isPetal && rule.deepHue != null) {
      hue = (hue + (((rule.deepHue - hue + 540) % 360) - 180) * depth + 360) % 360;
    }
  }
  let chroma = Math.max(C * (rule.chroma ?? 1), rule.minChroma ?? 0);
  // deepChroma: warm colour that pools in the heart (White Garden's champagne centres).
  if (isPetal && rule.deepChroma) chroma = Math.max(chroma, rule.deepChroma * depth);
  return [Math.min(0.99, L + (rule.light ?? 0)), chroma, hue];
}

function recolour(data, rules) {
  const out = Buffer.from(data);
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const [L, C, h] = rgbToOklch(data[i], data[i + 1], data[i + 2]);
    // How strongly this pixel reads as petal, foliage or pale cream flower.
    const colourful = smooth(0.012, 0.035, C);
    const wPetal = colourful * (1 - smooth(55, 75, hueDist(h, PETAL_HUE)));
    const wLeaf = colourful * (1 - smooth(45, 65, hueDist(h, LEAF_HUE)));
    const wCream = Math.max(0, 1 - wPetal - wLeaf);

    const parts = [];
    if (wPetal > 0) parts.push([wPetal, shift(L, C, h, rules.petal, PETAL_HUE, true)]);
    if (wLeaf > 0) parts.push([wLeaf, shift(L, C, h, rules.leaf, LEAF_HUE, false)]);
    if (wCream > 0) {
      const c = rules.cream;
      // Pale flowers: keep lightness, add a gentle tint of the palette.
      parts.push([wCream, [L, C * (1 - colourful) + c.addChroma * smooth(0.55, 0.85, L), c.hue ?? h]]);
    }
    // Blend in OKLab so hue weights mix smoothly at petal and leaf edges.
    let A = 0, Bv = 0, Lsum = 0, wsum = 0;
    for (const [w, [l, c, hh]] of parts) {
      Lsum += w * l;
      A += w * c * Math.cos((hh * Math.PI) / 180);
      Bv += w * c * Math.sin((hh * Math.PI) / 180);
      wsum += w;
    }
    const [r, g, b] = oklchToRgb(Lsum / wsum, Math.hypot(A, Bv) / wsum, (Math.atan2(Bv, A) * 180) / Math.PI);
    out[i] = r;
    out[i + 1] = g;
    out[i + 2] = b;
  }
  return out;
}

const { data, info } = await sharp(SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;

// Cut the three arrangements and find each one's tight bounds.
const pieces = {};
for (const name of ["cluster", "spray", "posy"]) {
  const buf = Buffer.alloc(data.length);
  let [x0, y0, x1, y1] = [width, height, 0, 0];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (data[i + 3] === 0 || pieceAt(x, y) !== name) continue;
      data.copy(buf, i, i, i + 4);
      if (data[i + 3] > 8) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
    }
  }
  pieces[name] = { buf, box: { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 } };
}

for (const [palette, rules] of Object.entries(PALETTES)) {
  const dir = join(OUT, palette);
  await mkdir(dir, { recursive: true });
  for (const [name, { buf, box }] of Object.entries(pieces)) {
    const recoloured = recolour(buf, rules);
    await sharp(recoloured, { raw: { width, height, channels: 4 } })
      .extract(box)
      // Twice the largest size each piece is shown at (cluster 18.5rem, posy 16rem, spray 9rem).
      .resize({ width: OUT_WIDTH[name], withoutEnlargement: true })
      .webp({ quality: 86, alphaQuality: 90, effort: 6 })
      .toFile(join(dir, `${name}.webp`));
  }
  console.log(`${palette}: done`);
}
console.log(Object.fromEntries(Object.entries(pieces).map(([k, v]) => [k, `${v.box.width}x${v.box.height}`])));
