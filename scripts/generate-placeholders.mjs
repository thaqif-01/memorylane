// Generates soft, photographic-looking placeholder JPGs into public/images.
// Existing files are skipped so real photos you drop in are never overwritten.
// Run with --force to regenerate everything.
//
//   node scripts/generate-placeholders.mjs [--force]

import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images");
const force = process.argv.includes("--force");

const SIZES = {
  "4:5": [1080, 1350],
  "3:2": [1500, 1000],
  "1:1": [1200, 1200],
  "16:9": [1920, 1080],
};

// [file, ratio, gradient from, gradient to, glow colours, sparkle colour or null]
const IMAGES = [
  // Homepage and wedding (the main product)
  ["wedding/home-hero-wedding.jpg", "4:5", "#3f1018", "#d9b9a4", ["#f6dccb", "#e7b3a4", "#fff3e6", "#8e3a46"], "#fff4ea"],
  ["wedding/home-hero-detail.jpg", "4:5", "#f4e7dc", "#b98a86", ["#fff8f0", "#ecc6bd", "#d7a9a2"], null],
  ["wedding/wedding-cover.jpg", "16:9", "#f3e6d4", "#b98a86", ["#fff7ee", "#ecc9bd", "#d9aaa3", "#f6e3cf"], "#fffaf3"],
  ["wedding/occasion-wedding.jpg", "4:5", "#f2e5d2", "#a86a70", ["#fff8f0", "#eccbbf", "#c98f92"], "#fffaf3"],

  // Marketing site (Deep Burgundy, Warm Ivory, Champagne tones). Replace with real event photos.
  ["marketing/hero-celebration.jpg", "4:5", "#440512", "#c5aa85", ["#eedcd1", "#a77d7d", "#fff9f0", "#8a4a52"], "#fff8ee"],
  ["marketing/hero-guest-phone.jpg", "4:5", "#f7eddd", "#a77d7d", ["#ffffff", "#eedcd1", "#c5aa85"], null],
  ["marketing/events-wedding.jpg", "4:5", "#f7f4ec", "#a8b8a8", ["#ffffff", "#e4e9e2", "#d5bfa3"], "#ffffff"],
  ["marketing/events-corporate.jpg", "4:5", "#16233b", "#4a5f80", ["#c0c7d2", "#2c3e5c", "#d5bfa3"], "#e8ecf2"],
  ["marketing/events-birthday.jpg", "4:5", "#fdf3ec", "#e9b7a6", ["#ffd9c7", "#f6dcb0", "#cfe5d6"], "#ffffff"],
  ["marketing/events-family.jpg", "4:5", "#efe2cd", "#a77d7d", ["#f7eddd", "#c5aa85", "#eedcd1"], null],

  // Other occasions
  ["annual-dinner/annual-dinner-cover.jpg", "16:9", "#1f0006", "#5a1622", ["#8c3341", "#3f0a14", "#c9a88c"], "#e8d3b8"],
  ["annual-dinner/occasion-annual-dinner.jpg", "4:5", "#220007", "#64202c", ["#9b4050", "#45101a", "#d1b394"], "#ecd8bd"],
  ["birthday/birthday-cover.jpg", "16:9", "#fbeee2", "#e8b2a6", ["#ffd9c7", "#f3b7b3", "#f6dcb0", "#fff3ea"], "#ffffff"],
  ["birthday/occasion-birthday.jpg", "4:5", "#fcefe3", "#e3a69c", ["#ffd3c1", "#f0aeb0", "#f7dbae"], "#ffffff"],
  ["special-events/special-events-cover.jpg", "16:9", "#efe8de", "#a89590", ["#f9f5ef", "#d7c7bd", "#e6d2c8"], null],
  ["special-events/occasion-special-events.jpg", "4:5", "#ece4d9", "#9a8580", ["#f8f3ec", "#d3c0b6", "#e8d8cc"], "#ffffff"],

  // Aisyah & Daniel's sample wedding album
  ["wedding/gallery/gallery-01-first-look.jpg", "4:5", "#f4e8da", "#c0928a", ["#fff7ee", "#ecc8bb", "#ddb2a8"], null],
  ["wedding/gallery/gallery-02-ceremony-aisle.jpg", "3:2", "#f1e6d8", "#a98a80", ["#fffaf2", "#e0c7b9", "#cdb3a2"], "#fffaf2"],
  ["wedding/gallery/gallery-03-ring-exchange.jpg", "1:1", "#f6ebe0", "#c99784", ["#fff4e6", "#efcab4", "#f3dccc"], "#fff9f0"],
  ["wedding/gallery/gallery-04-family-portrait.jpg", "3:2", "#ece2d4", "#9c8478", ["#f7f0e5", "#d6c1b0", "#e4cfbd"], null],
  ["wedding/gallery/gallery-05-grandparents.jpg", "4:5", "#eddfcd", "#8f6a62", ["#f9ead8", "#cfa596", "#a9807a"], null],
  ["wedding/gallery/gallery-06-garden-florals.jpg", "4:5", "#f2e9df", "#a77c7e", ["#fbf2ea", "#e8c4c0", "#d6a6a8", "#c9b5a0"], null],
  ["wedding/gallery/gallery-07-candlelit-table.jpg", "3:2", "#2c0a10", "#7a3a3c", ["#f0c6a4", "#b9706a", "#ffe2c8"], "#ffecd8"],
  ["wedding/gallery/gallery-08-first-dance.jpg", "4:5", "#250810", "#6b2a34", ["#e9b9a0", "#9a4b52", "#f8dcc6"], "#fff0e0"],
  ["wedding/gallery/gallery-09-cake-cutting.jpg", "1:1", "#f6ece2", "#c9a094", ["#fffaf4", "#eed6c8", "#e4bfb3"], "#fffaf3"],
  ["wedding/gallery/gallery-10-friends-laughing.jpg", "3:2", "#f1e2d2", "#bd8576", ["#ffe6d4", "#e3ad9b", "#f4cdb6"], null],
  ["wedding/gallery/gallery-11-sparkler-exit.jpg", "4:5", "#170409", "#4a1620", ["#d9906e", "#7e3038", "#f6c8a2"], "#ffe2c4"],
  ["wedding/gallery/gallery-12-bouquet-detail.jpg", "1:1", "#f5ebe5", "#b88a8e", ["#fff6f2", "#e8c2c0", "#cfa7a2", "#d9c3b0"], null],
  ["wedding/gallery/gallery-13-kompang-arrival.jpg", "3:2", "#efe0cc", "#a2766a", ["#fbe7d2", "#d6a890", "#c49a88"], "#fff5e8"],
  ["wedding/gallery/gallery-14-little-guests.jpg", "4:5", "#f3eae0", "#b0948c", ["#fff8f0", "#ddc6b8", "#cdb2ac"], null],
  ["wedding/gallery/gallery-15-golden-hour.jpg", "3:2", "#f5d9bf", "#b0675a", ["#ffecd6", "#f0b49a", "#de8f7e"], "#fff2e2"],
  ["wedding/gallery/gallery-16-handwritten-note.jpg", "4:5", "#f6efe6", "#c4aa9e", ["#fffbf5", "#e6d4c6", "#d8c0b2"], null],
];

// Small deterministic PRNG so placeholders are identical between runs.
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function hash(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}

function svgFor([file, ratio, from, to, glows, sparkle]) {
  const [w, h] = SIZES[ratio];
  const min = Math.min(w, h);
  const rand = rng(hash(file));

  const blobs = Array.from({ length: 7 }, (_, i) => {
    const cx = (0.1 + rand() * 0.8) * w;
    const cy = (0.15 + rand() * 0.75) * h;
    const r = (0.18 + rand() * 0.28) * min;
    const fill = glows[i % glows.length];
    const opacity = (0.45 + rand() * 0.4).toFixed(2);
    return `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="${fill}" opacity="${opacity}"/>`;
  }).join("");

  const sparkles = sparkle
    ? Array.from({ length: 26 }, () => {
        const cx = rand() * w;
        const cy = (0.05 + rand() * 0.6) * h;
        const r = (0.008 + rand() * 0.03) * min;
        const opacity = (0.2 + rand() * 0.5).toFixed(2);
        return `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(1)}" fill="${sparkle}" opacity="${opacity}"/>`;
      }).join("")
    : "";

  const name = file.split("/").pop().replace(".jpg", "").toUpperCase();
  const fontSize = Math.round(min * 0.018);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.8">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.32"/>
    </radialGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${(min * 0.11).toFixed(0)}"/></filter>
    <filter id="bokeh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${(min * 0.006).toFixed(1)}"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.07"/></feComponentTransfer></filter>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <g filter="url(#soft)">${blobs}</g>
  <g filter="url(#bokeh)">${sparkles}</g>
  <rect width="100%" height="100%" fill="url(#vignette)"/>
  <rect width="100%" height="100%" filter="url(#grain)"/>
  <text x="${Math.round(min * 0.04)}" y="${h - Math.round(min * 0.04)}" font-family="Segoe UI, Arial, sans-serif" font-size="${fontSize}" letter-spacing="${(fontSize * 0.18).toFixed(1)}" fill="#ffffff" fill-opacity="0.72">PLACEHOLDER · ${name} · ${ratio}</text>
</svg>`;
}

let written = 0;
for (const image of IMAGES) {
  const out = join(root, image[0]);
  if (existsSync(out) && !force) continue;
  mkdirSync(dirname(out), { recursive: true });
  await sharp(Buffer.from(svgFor(image))).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
  written++;
}
console.log(`Placeholders written: ${written} (skipped ${IMAGES.length - written} existing)`);
