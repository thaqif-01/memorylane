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
  ["branding/hero-reception.jpg", "4:5", "#3a2f25", "#c9a877", ["#f3d9a4", "#e7b98a", "#fff1d6", "#9b7a52"], "#fff4dc"],
  ["branding/final-cta-tablescape.jpg", "16:9", "#2d2720", "#8c7354", ["#e9c993", "#f6e3bf", "#b78c5b"], "#ffefcf"],
  ["branding/hosts-organiser.jpg", "3:2", "#e9e2d4", "#b9b39f", ["#f7f1e4", "#a3ac92", "#d8c7a5"], null],

  ["wedding/wedding-cover.jpg", "16:9", "#efe6d8", "#b89c74", ["#fff8ec", "#e8cfa8", "#c7b28e", "#f4e6d2"], "#fffaf0"],
  ["wedding/occasion-wedding.jpg", "4:5", "#f1e8da", "#c4a57a", ["#fffaf1", "#e9d2ae", "#d3b9b0"], "#fffaf0"],

  ["annual-dinner/annual-dinner-cover.jpg", "16:9", "#141312", "#3b342a", ["#a88a55", "#6d5a3c", "#d6b77a"], "#f0d79c"],
  ["annual-dinner/occasion-annual-dinner.jpg", "4:5", "#171614", "#4a3f30", ["#b8975f", "#5d4f3b", "#e2c58c"], "#f2dba6"],

  ["birthday/birthday-cover.jpg", "16:9", "#ffe9d6", "#f7a98f", ["#ffd166", "#ef6f6c", "#5bc0be", "#ffb4a2"], "#ffffff"],
  ["birthday/occasion-birthday.jpg", "4:5", "#fff0de", "#f4a28c", ["#ffd166", "#ef6f6c", "#7bdff2", "#f6bd60"], "#ffffff"],

  ["special-events/special-events-cover.jpg", "16:9", "#e9e7e2", "#9fa39a", ["#f7f6f2", "#c3c8bc", "#d9d2c3"], null],
  ["special-events/occasion-special-events.jpg", "4:5", "#e6e3dc", "#8f968a", ["#f8f7f3", "#b9c0b0", "#d8cdb8"], "#ffffff"],

  ["gallery/gallery-01-first-look.jpg", "4:5", "#f2e9db", "#c8a982", ["#fff7ea", "#e7cda6", "#d9bfa6"], null],
  ["gallery/gallery-02-ceremony-aisle.jpg", "3:2", "#efe7da", "#a99a7c", ["#fffaf0", "#d8c8a6", "#b5bfa3"], "#fffaf0"],
  ["gallery/gallery-03-ring-exchange.jpg", "1:1", "#f5ede2", "#cfae7d", ["#fff4dc", "#e9c98f", "#f2dcc2"], "#fff9ea"],
  ["gallery/gallery-04-family-portrait.jpg", "3:2", "#e8e3d6", "#8f9b7f", ["#f6f2e7", "#b9c4a6", "#d7c9a9"], null],
  ["gallery/gallery-05-grandparents.jpg", "4:5", "#eadfcd", "#9c7f5f", ["#f9ecd6", "#c9a57d", "#a88b6c"], null],
  ["gallery/gallery-06-garden-florals.jpg", "4:5", "#eef0e6", "#8d9c7a", ["#f9f3ea", "#c8d1b4", "#e6c9c0", "#a6b48e"], null],
  ["gallery/gallery-07-candlelit-table.jpg", "3:2", "#2b241d", "#7a6145", ["#f0cf94", "#c79a60", "#ffe7b8"], "#ffeec8"],
  ["gallery/gallery-08-first-dance.jpg", "4:5", "#221d19", "#5d4a36", ["#e8c58c", "#a17d52", "#f8e2b4"], "#fff0cf"],
  ["gallery/gallery-09-cake-cutting.jpg", "1:1", "#f4ece0", "#c9ad8a", ["#fffaf2", "#ecd9bd", "#e2c6b0"], "#fffaf0"],
  ["gallery/gallery-10-friends-laughing.jpg", "3:2", "#efe2cf", "#c08f63", ["#ffe8c6", "#e2b083", "#f5d2a4"], null],
  ["gallery/gallery-11-sparkler-exit.jpg", "4:5", "#15120f", "#3f3123", ["#d9a25a", "#8a6235", "#f6cf8c"], "#ffe4a8"],
  ["gallery/gallery-12-bouquet-detail.jpg", "1:1", "#f3ebe3", "#b99b93", ["#fff6f0", "#e6c6bd", "#cdb6a0", "#b8c2a3"], null],
  ["gallery/gallery-13-kompang-arrival.jpg", "3:2", "#ecdfc8", "#a5865c", ["#fbeacb", "#d4b07a", "#c2a27a"], "#fff6e0"],
  ["gallery/gallery-14-little-guests.jpg", "4:5", "#f1eadf", "#b3a487", ["#fff8ee", "#dccdb0", "#c4cbb3"], null],
  ["gallery/gallery-15-golden-hour.jpg", "3:2", "#f6d9a8", "#b27b4c", ["#ffeec6", "#f2b872", "#e39a63"], "#fff3d6"],
  ["gallery/gallery-16-handwritten-note.jpg", "4:5", "#f5efe4", "#cbbca2", ["#fffbf3", "#e5d8bf", "#d6c6a8"], null],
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
