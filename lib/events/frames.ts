"use client";

// Photo frames guests can choose in "Share Your Memories". A frame is drawn
// onto the photo in the browser before upload, so the album, the organiser's
// ZIP download and any prints all show it. "Original" leaves the photo as is.

export type FrameId = "none" | "garden" | "arch" | "keepsake";

export interface FrameOption {
  id: FrameId;
  name: string;
  hint: string;
}

export const FRAMES: FrameOption[] = [
  { id: "none", name: "Original", hint: "Your photo exactly as you took it." },
  { id: "garden", name: "Garden", hint: "Hydrangeas and white roses bloom around your photo." },
  { id: "arch", name: "Arch", hint: "An arched window with the couple's names beneath." },
  { id: "keepsake", name: "Keepsake", hint: "A classic white print, signed with the couple's names." },
];

/** What a frame may print on the photo. */
export interface FrameDetails {
  groomName: string;
  brideName: string;
  eventTitle: string;
  /** e.g. "Saturday, 14 March 2027", or null while the date isn't set. */
  dateLabel: string | null;
}

export interface FrameSource {
  source: CanvasImageSource;
  width: number;
  height: number;
}

const COLOR = {
  sky: "#dcebfa",
  soft: "#a9c9e8",
  mist: "#f5f8fc",
  slate: "#526d8c",
  ink: "#25364a",
  white: "#ffffff",
};

interface Assets {
  corner: HTMLImageElement;
  divider: HTMLImageElement;
  rose: HTMLImageElement;
  serif: string;
  script: string;
}

let assets: Promise<Assets> | null = null;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("We couldn't load the frame artwork. Please try again."));
    img.src = src;
  });
}

/** The real family names behind next/font's CSS variables. */
function fontFamily(variable: string, fallback: string): string {
  const el = document.querySelector(".bb-theme") ?? document.documentElement;
  return getComputedStyle(el).getPropertyValue(variable).trim() || fallback;
}

/** Floral artwork and wedding fonts, loaded once per visit. */
export function loadFrameAssets(): Promise<Assets> {
  if (!assets) {
    assets = (async () => {
      const serif = fontFamily("--font-wedding-serif", "Georgia, serif");
      const script = fontFamily("--font-wedding-script", "cursive");
      const base = "/images/botanicals/wedding/";
      const [corner, divider, rose] = await Promise.all([
        loadImage(`${base}corner-arrangement.webp`),
        loadImage(`${base}floral-divider.webp`),
        loadImage(`${base}white-rose.webp`),
      ]);
      // Canvas text silently falls back if a web font isn't loaded yet.
      await Promise.all(
        [`600 48px ${serif}`, `italic 500 48px ${serif}`, `48px ${script}`].map((font) =>
          document.fonts ? document.fonts.load(font).catch(() => []) : Promise.resolve([]),
        ),
      );
      return { corner, divider, rose, serif, script };
    })();
    assets.catch(() => {
      assets = null;
    });
  }
  return assets;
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

/** Draw an image by width, keeping its proportions. */
function drawArt(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, width: number) {
  ctx.drawImage(img, x, y, width, (width * img.naturalHeight) / img.naturalWidth);
}

/** Largest font size (up to `start`) at which the text fits `maxWidth`. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, start: number, maxWidth: number) {
  let size = start;
  ctx.font = font(size);
  while (size > 8 && ctx.measureText(text).width > maxWidth) {
    size *= 0.94;
    ctx.font = font(size);
  }
  return size;
}

/** Centred, letter-spaced small capitals (canvas letterSpacing isn't everywhere yet). */
function spacedText(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, spacing: number) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = "left";
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += widths[i] + spacing;
  });
}

function names(details: FrameDetails) {
  return `${details.groomName} & ${details.brideName}`;
}

// --- Garden: the photo keeps its shape, on a mat with florals in two corners.
function garden(img: FrameSource, maxEdge: number, a: Assets) {
  const fit = Math.min(1, (maxEdge * 0.86) / Math.max(img.width, img.height));
  const pw = Math.round(img.width * fit);
  const ph = Math.round(img.height * fit);
  const border = Math.round(Math.max(pw, ph) * 0.085);
  const W = pw + border * 2;
  const H = ph + border * 2;
  const { canvas, ctx } = canvas2d(W, H);

  const wash = ctx.createLinearGradient(0, 0, W, H);
  wash.addColorStop(0, COLOR.sky);
  wash.addColorStop(0.5, COLOR.mist);
  wash.addColorStop(1, COLOR.sky);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, H);

  // Fine keyline around the mat.
  const inset = border * 0.4;
  ctx.strokeStyle = COLOR.soft;
  ctx.lineWidth = Math.max(2, W * 0.0018);
  ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);

  // White edge and a soft shadow lift the photo off the mat.
  const edge = Math.max(4, border * 0.12);
  ctx.save();
  ctx.shadowColor = "rgba(37, 54, 74, 0.22)";
  ctx.shadowBlur = border * 0.35;
  ctx.shadowOffsetY = border * 0.08;
  ctx.fillStyle = COLOR.white;
  ctx.fillRect(border - edge, border - edge, pw + edge * 2, ph + edge * 2);
  ctx.restore();
  ctx.drawImage(img.source, border, border, pw, ph);

  // Hydrangea spray top left, and the same spray turned round at bottom right.
  const spray = Math.min(W, H) * 0.66;
  const sprayH = (spray * a.corner.naturalHeight) / a.corner.naturalWidth;
  drawArt(ctx, a.corner, -spray * 0.04, -sprayH * 0.05, spray);
  ctx.save();
  ctx.translate(W, H);
  ctx.rotate(Math.PI);
  drawArt(ctx, a.corner, -spray * 0.03, -sprayH * 0.04, spray * 0.86);
  ctx.restore();
  // A single white rose balances the two empty corners.
  const rose = Math.min(W, H) * 0.13;
  drawArt(ctx, a.rose, W - rose * 1.05, border * 0.1, rose);
  drawArt(ctx, a.rose, border * 0.05, H - rose * 1.05, rose * 0.9);
  return canvas;
}

// --- Arch: a portrait card with the photo in an arched window and the names below.
function arch(img: FrameSource, maxEdge: number, details: FrameDetails, a: Assets) {
  const H = Math.round(maxEdge);
  const W = Math.round(maxEdge * 0.8);
  const { canvas, ctx } = canvas2d(W, H);

  ctx.fillStyle = COLOR.mist;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, H * 0.3, W * 0.05, W / 2, H * 0.3, W * 0.75);
  glow.addColorStop(0, "rgba(220, 235, 250, 0.95)");
  glow.addColorStop(1, "rgba(220, 235, 250, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const margin = W * 0.13;
  const left = margin;
  const width = W - margin * 2;
  const radius = width / 2;
  const top = H * 0.085;
  const bottom = H * 0.7;

  const archPath = (grow: number) => {
    const p = new Path2D();
    p.moveTo(left - grow, bottom + grow);
    p.lineTo(left - grow, top + radius);
    p.arc(left + radius, top + radius, radius + grow, Math.PI, 0);
    p.lineTo(left + width + grow, bottom + grow);
    p.closePath();
    return p;
  };

  // Outer hairline, then the photo inside the arch with a white keyline.
  ctx.strokeStyle = COLOR.soft;
  ctx.lineWidth = Math.max(2, W * 0.003);
  ctx.stroke(archPath(W * 0.024));

  const opening = archPath(0);
  ctx.save();
  ctx.clip(opening);
  drawCover(ctx, img, left, top, width, bottom - top, 0.4);
  ctx.restore();
  ctx.strokeStyle = COLOR.white;
  ctx.lineWidth = W * 0.01;
  ctx.stroke(opening);

  // A hydrangea spray turned round so it blooms from the arch's bottom right
  // corner, and a white rose at its bottom left.
  const spray = W * 0.42;
  const sprayH = (spray * a.corner.naturalHeight) / a.corner.naturalWidth;
  ctx.save();
  ctx.translate(left + width + spray * 0.12, bottom + sprayH * 0.1);
  ctx.rotate(Math.PI);
  drawArt(ctx, a.corner, 0, 0, spray);
  ctx.restore();
  const roseSize = W * 0.2;
  drawArt(ctx, a.rose, left - roseSize * 0.42, bottom - roseSize * 0.66, roseSize);

  // Lettering, like the invitation.
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLOR.slate;
  ctx.font = `600 ${W * 0.026}px ${a.serif}`;
  spacedText(ctx, details.eventTitle.toUpperCase(), W / 2, H * 0.782, W * 0.009);

  ctx.textAlign = "center";
  ctx.fillStyle = COLOR.ink;
  fitFont(ctx, names(details), (s) => `${s}px ${a.script}`, W * 0.088, W * 0.84);
  ctx.fillText(names(details), W / 2, H * 0.862);

  let y = H * 0.905;
  if (details.dateLabel) {
    ctx.fillStyle = COLOR.slate;
    fitFont(ctx, details.dateLabel, (s) => `italic 500 ${s}px ${a.serif}`, W * 0.036, W * 0.8);
    ctx.fillText(details.dateLabel, W / 2, H * 0.918);
    y = H * 0.94;
  }
  const dividerW = W * 0.3;
  drawArt(ctx, a.divider, (W - dividerW) / 2, y, dividerW);
  return canvas;
}

// --- Keepsake: a square photo on a white print with a deep signed border.
function keepsake(img: FrameSource, maxEdge: number, details: FrameDetails, a: Assets) {
  const P = Math.round(maxEdge / 1.34);
  const side = Math.round(P * 0.06);
  const foot = Math.round(P * 0.28);
  const W = P + side * 2;
  const H = P + side + foot;
  const { canvas, ctx } = canvas2d(W, H);

  const paper = ctx.createLinearGradient(0, 0, 0, H);
  paper.addColorStop(0, "#ffffff");
  paper.addColorStop(1, "#f8fafd");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);

  drawCover(ctx, img, side, side, P, P, 0.45);
  ctx.strokeStyle = "rgba(37, 54, 74, 0.1)";
  ctx.lineWidth = Math.max(1, W * 0.0012);
  ctx.strokeRect(side, side, P, P);

  const base = side + P;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLOR.ink;
  fitFont(ctx, names(details), (s) => `${s}px ${a.script}`, P * 0.088, P * 0.86);
  ctx.fillText(names(details), W / 2, base + foot * 0.5);

  if (details.dateLabel) {
    ctx.fillStyle = COLOR.slate;
    fitFont(ctx, details.dateLabel, (s) => `italic 500 ${s}px ${a.serif}`, P * 0.04, P * 0.8);
    ctx.fillText(details.dateLabel, W / 2, base + foot * 0.78);
  } else {
    const dividerW = P * 0.28;
    drawArt(ctx, a.divider, (W - dividerW) / 2, base + foot * 0.64, dividerW);
  }
  return canvas;
}

/**
 * Draw `img` in the chosen frame. The result's longest edge is at most
 * `maxEdge`. For "none" this is just the photo, scaled down if needed.
 */
export async function drawFramed(img: FrameSource, frame: FrameId, maxEdge: number, details: FrameDetails): Promise<HTMLCanvasElement> {
  if (frame === "none") {
    const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
    const { canvas, ctx } = canvas2d(Math.max(1, Math.round(img.width * scale)), Math.max(1, Math.round(img.height * scale)));
    ctx.fillStyle = COLOR.white;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img.source, 0, 0, canvas.width, canvas.height);
    return canvas;
  }
  const a = await loadFrameAssets();
  if (frame === "garden") return garden(img, maxEdge, a);
  if (frame === "arch") return arch(img, maxEdge, details, a);
  return keepsake(img, maxEdge, details, a);
}

/** A gentle stand-in photo for frame previews before a guest picks one. */
export function samplePhoto(): FrameSource {
  const { canvas, ctx } = canvas2d(900, 1200);
  const sky = ctx.createLinearGradient(0, 0, 900, 1200);
  sky.addColorStop(0, "#c9dcef");
  sky.addColorStop(1, "#8fb1d3");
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
