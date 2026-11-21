"use client";

// Photo frames guests can choose in "Share Your Memories". A frame is drawn
// onto the photo in the browser before upload, so the album, the organiser's
// ZIP download and any prints all show it. "Original" leaves the photo as is.
//
// - Rose Arch uses the watercolour artwork in public/images/frames/rose-arch.webp
//   (supplied by Evermory); the photo sits in its arched opening, tucked behind
//   the flowers.
// - Gold Flourish and Polaroid are drawn as vectors here, so they stay sharp
//   at any photo size.

export type FrameId = "none" | "rose-arch" | "gold-flourish" | "polaroid";

export interface FrameOption {
  id: FrameId;
  name: string;
  hint: string;
}

export const FRAMES: FrameOption[] = [
  { id: "none", name: "Original", hint: "Your photo exactly as you took it." },
  { id: "rose-arch", name: "Rose Arch", hint: "Blush roses and greenery around an arched window." },
  { id: "gold-flourish", name: "Gold Flourish", hint: "A double gold frame with hand-drawn flourishes." },
  { id: "polaroid", name: "Polaroid", hint: "A white instant print with a little heart." },
];

export interface FrameSource {
  source: CanvasImageSource;
  width: number;
  height: number;
}

function canvas2d(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't prepare photos. Please try another browser.");
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

/** Fill a box with the photo like CSS object-fit: cover. focusY 0 = top, 1 = bottom. */
function drawCover(ctx: CanvasRenderingContext2D, img: FrameSource, x: number, y: number, w: number, h: number, focusY = 0.45) {
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (img.width - sw) / 2;
  const sy = Math.min(Math.max((img.height - sh) * focusY, 0), img.height - sh);
  ctx.drawImage(img.source, sx, sy, sw, sh, x, y, w, h);
}

// --- Rose Arch ----------------------------------------------------------------

const ROSE_ARCH = {
  src: "/images/frames/rose-arch.webp",
  width: 1113,
  height: 1414,
  paper: "#fbf7f2",
  /**
   * The photo opening, in artwork pixels: a softly flattened arch (a
   * superellipse with exponent n) over straight sides, ending where the
   * artwork's bottom flowers were cut, so they read as tucked behind the photo.
   */
  opening: { cx: 556, halfWidth: 461.5, top: 70, curveHeight: 471, n: 2.08, bottom: 1250 },
};

let roseArch: Promise<HTMLImageElement> | null = null;

function loadRoseArch(): Promise<HTMLImageElement> {
  if (!roseArch) {
    roseArch = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("We couldn't load the frame artwork. Please try again."));
      img.src = ROSE_ARCH.src;
    });
    roseArch.catch(() => {
      roseArch = null;
    });
  }
  return roseArch;
}

function archOpening(): Path2D {
  const { cx, halfWidth: a, top, curveHeight: b, n, bottom } = ROSE_ARCH.opening;
  const cy = top + b;
  const path = new Path2D();
  const steps = 72;
  for (let i = 0; i <= steps; i++) {
    const t = Math.PI - (Math.PI * i) / steps; // left side, over the top, to the right side
    const c = Math.cos(t);
    const x = cx + a * Math.sign(c) * Math.abs(c) ** (2 / n);
    const y = cy - b * Math.abs(Math.sin(t)) ** (2 / n);
    if (i === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  path.lineTo(cx + a, bottom);
  path.lineTo(cx - a, bottom);
  path.closePath();
  return path;
}

function roseArchFrame(img: FrameSource, maxEdge: number, art: HTMLImageElement) {
  const H = Math.round(maxEdge);
  const W = Math.round((maxEdge * ROSE_ARCH.width) / ROSE_ARCH.height);
  const { canvas, ctx } = canvas2d(W, H);
  ctx.fillStyle = ROSE_ARCH.paper;
  ctx.fillRect(0, 0, W, H);

  const k = H / ROSE_ARCH.height;
  const { cx, halfWidth, top, bottom } = ROSE_ARCH.opening;
  ctx.save();
  ctx.scale(k, k);
  ctx.clip(archOpening());
  drawCover(ctx, img, cx - halfWidth, top, halfWidth * 2, bottom - top, 0.4);
  ctx.restore();

  ctx.drawImage(art, 0, 0, W, H);
  return canvas;
}

// --- Gold Flourish ------------------------------------------------------------
// Drawn in a 286 x 331 box. One half (top and right edges with the top-right
// flourish) is drawn, then the same again turned 180° for the bottom left.

const GOLD = {
  width: 286,
  height: 331,
  paper: "#fbf7ef",
  /** Inside the inner gold line. */
  photo: { x: 39.5, y: 29, w: 207, h: 273 },
  lines: [
    { d: "M34,23.5 H168", width: 2.4 },
    { d: "M38.5,28 H158", width: 1.2 },
    { d: "M252,82 V307.5", width: 2.4 },
    { d: "M247.5,92 V303", width: 1.2 },
  ],
  curlWidth: 1.5,
  curls: [
    "M168,23.5 C181,23.5 188,29 188,37 C188,45 179,47 176,42 C173.5,37.5 178,34 181.5,36.5",
    "M168,23.5 C188,22 200,10 220,12 C238,14 242,32 230,36 C221,39 216,30 222,26 C228,22 236,27 236,27 C246,33 255,45 252,62 L252,82",
    "M222,12 C232,5 246,5 250,14 C254,23 245,28 240,24 C236,21 239,16 243,17",
    "M236,27 C246,30 256,26 258,17 C259,10 253,8 250,11",
  ],
  leaves: ["M96,31 C112,47 140,49 166,35 C142,41 118,41 96,31 Z", "M257,66 C271,79 270,98 259,111 C263,96 263,80 257,66 Z"],
};

function goldFlourishFrame(img: FrameSource, maxEdge: number) {
  const H = Math.round(maxEdge);
  const W = Math.round((maxEdge * GOLD.width) / GOLD.height);
  const { canvas, ctx } = canvas2d(W, H);
  const k = H / GOLD.height;
  ctx.scale(k, k);

  ctx.fillStyle = GOLD.paper;
  ctx.fillRect(0, 0, GOLD.width, GOLD.height);
  const { x, y, w, h } = GOLD.photo;
  drawCover(ctx, img, x, y, w, h, 0.45);

  // Polished gold: light and dark bands running diagonally across the frame.
  const gold = ctx.createLinearGradient(0, 0, GOLD.width, GOLD.height);
  [
    [0, "#b98a35"],
    [0.18, "#f1d48f"],
    [0.36, "#c8963c"],
    [0.55, "#f3d995"],
    [0.75, "#c18d36"],
    [1, "#e8c777"],
  ].forEach(([at, color]) => gold.addColorStop(at as number, color as string));

  const lines = GOLD.lines.map((l) => ({ path: new Path2D(l.d), width: l.width }));
  const curls = GOLD.curls.map((d) => new Path2D(d));
  const leaves = GOLD.leaves.map((d) => new Path2D(d));
  const half = () => {
    ctx.strokeStyle = gold;
    ctx.fillStyle = gold;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const line of lines) {
      ctx.lineWidth = line.width;
      ctx.stroke(line.path);
    }
    ctx.lineWidth = GOLD.curlWidth;
    curls.forEach((p) => ctx.stroke(p));
    leaves.forEach((p) => ctx.fill(p));
  };

  // A faint shadow lifts the gold where it crosses the photo.
  ctx.shadowColor = "rgba(70, 45, 10, 0.28)";
  ctx.shadowBlur = 1.2 * k;
  ctx.shadowOffsetY = 0.3 * k;
  half();
  ctx.translate(GOLD.width, GOLD.height);
  ctx.rotate(Math.PI);
  half();
  return canvas;
}

// --- Polaroid -----------------------------------------------------------------
// Drawn in a 166 x 246 box: a white print with a deep bottom edge and a small
// glittery heart in the corner.

const POLAROID = {
  width: 166,
  height: 246,
  photo: { x: 12.5, y: 12.5, w: 141, h: 194 },
  heart: "M133.5,226.5 C126.6,221.8 125.6,217 127.7,214.6 C129.8,212.3 132.7,213.3 133.5,215.6 C134.4,213.2 137.3,212.2 139.4,214.5 C141.5,216.9 140.3,221.8 133.5,226.5 Z",
  /** Glitter in the heart: x, y, radius. */
  sparkles: [
    [130.6, 216.4, 0.55],
    [133.4, 219.4, 0.7],
    [136.8, 217, 0.5],
    [131.8, 221, 0.45],
    [135.6, 221.6, 0.5],
    [138.2, 215.3, 0.4],
  ],
};

function polaroidFrame(img: FrameSource, maxEdge: number) {
  const H = Math.round(maxEdge);
  const W = Math.round((maxEdge * POLAROID.width) / POLAROID.height);
  const { canvas, ctx } = canvas2d(W, H);
  const k = H / POLAROID.height;
  ctx.scale(k, k);

  const paper = ctx.createLinearGradient(0, 0, 0, POLAROID.height);
  paper.addColorStop(0, "#ffffff");
  paper.addColorStop(1, "#f4f4f1");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, POLAROID.width, POLAROID.height);
  ctx.strokeStyle = "#e3e3e0";
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, POLAROID.width - 1, POLAROID.height - 1);

  const { x, y, w, h } = POLAROID.photo;
  drawCover(ctx, img, x, y, w, h, 0.45);
  // The print's slight recess around the photo.
  ctx.strokeStyle = "rgba(0, 0, 0, 0.1)";
  ctx.lineWidth = 0.5;
  ctx.strokeRect(x + 0.25, y + 0.25, w - 0.5, h - 0.5);

  const heart = new Path2D(POLAROID.heart);
  ctx.fillStyle = "#d8d8d6";
  ctx.fill(heart);
  ctx.fillStyle = "#ffffff";
  for (const [sx, sy, r] of POLAROID.sparkles) {
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#7d7d7b";
  ctx.lineWidth = 0.9;
  ctx.lineJoin = "round";
  ctx.stroke(heart);
  return canvas;
}

/**
 * Draw `img` in the chosen frame. The result's longest edge is at most
 * `maxEdge`. For "none" this is just the photo, scaled down if needed.
 */
export async function drawFramed(img: FrameSource, frame: FrameId, maxEdge: number): Promise<HTMLCanvasElement> {
  switch (frame) {
    case "rose-arch":
      return roseArchFrame(img, maxEdge, await loadRoseArch());
    case "gold-flourish":
      return goldFlourishFrame(img, maxEdge);
    case "polaroid":
      return polaroidFrame(img, maxEdge);
    default: {
      const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
      const { canvas, ctx } = canvas2d(Math.max(1, Math.round(img.width * scale)), Math.max(1, Math.round(img.height * scale)));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img.source, 0, 0, canvas.width, canvas.height);
      return canvas;
    }
  }
}

/** A gentle stand-in photo for frame previews before a guest picks one. */
export function samplePhoto(): FrameSource {
  const { canvas, ctx } = canvas2d(900, 1200);
  const sky = ctx.createLinearGradient(0, 0, 900, 1200);
  sky.addColorStop(0, "#ecd3c6");
  sky.addColorStop(1, "#b9a3a8");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 900, 1200);
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.arc(450, 470, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(450, 1080, 330, 380, 0, Math.PI, 0);
  ctx.fill();
  return { source: canvas, width: 900, height: 1200 };
}
