// The orange date stamp of a retro film camera, drawn as seven-segment digits.
// The photo's date is the guest's own device date at the moment they shoot.

const SEGMENTS: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abdeg",
  "3": "abcdg",
  "4": "bcfg",
  "5": "acdfg",
  "6": "acdefg",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
};

/** "'26 12 07": the year, month and day. */
export function stampText(date = new Date()): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `'${two(date.getFullYear() % 100)} ${two(date.getMonth() + 1)} ${two(date.getDate())}`;
}

/** Draws the stamp in the bottom right corner of a canvas of this size. */
export function drawDateStamp(ctx: CanvasRenderingContext2D, width: number, height: number, date = new Date()) {
  const text = stampText(date);
  // Everything scales from the digit height, so the stamp looks the same at any resolution.
  const digitH = height * 0.04;
  const digitW = digitH * 0.58;
  const thick = digitH * 0.15;
  const space = digitH * 0.34;

  const widthOf = (ch: string) => (ch === " " ? digitW : ch === "'" ? thick * 1.6 : digitW);
  const total = [...text].reduce((sum, ch) => sum + widthOf(ch) + space, -space);
  const right = width - width * 0.06;
  const bottom = height - height * 0.05;
  let x = right - total;
  const top = bottom - digitH;

  // Each bar runs the full length of its side and meets its neighbours at the corners.
  const middle = (digitH - thick) / 2;
  const upper = middle + thick;

  ctx.save();
  // A slight slant, like a printed date.
  ctx.transform(1, 0, -0.14, 1, digitH * 0.14, 0);
  ctx.fillStyle = "#ffa23c";
  ctx.shadowColor = "rgba(255, 120, 0, 0.9)";
  ctx.shadowBlur = digitH * 0.45;
  ctx.globalAlpha = 1;

  for (const ch of text) {
    if (ch === "'") {
      ctx.beginPath();
      ctx.moveTo(x + thick * 0.4, top);
      ctx.lineTo(x + thick * 1.5, top);
      ctx.lineTo(x + thick * 0.6, top + digitH * 0.3);
      ctx.lineTo(x - thick * 0.1, top + digitH * 0.3);
      ctx.closePath();
      ctx.fill();
    } else if (SEGMENTS[ch]) {
      const on = SEGMENTS[ch];
      // One path per digit, so the glow is even where bars overlap.
      ctx.beginPath();
      if (on.includes("a")) ctx.rect(x, top, digitW, thick);
      if (on.includes("g")) ctx.rect(x, top + middle, digitW, thick);
      if (on.includes("d")) ctx.rect(x, top + digitH - thick, digitW, thick);
      if (on.includes("f")) ctx.rect(x, top, thick, upper);
      if (on.includes("b")) ctx.rect(x + digitW - thick, top, thick, upper);
      if (on.includes("e")) ctx.rect(x, top + middle, thick, upper);
      if (on.includes("c")) ctx.rect(x + digitW - thick, top + middle, thick, upper);
      ctx.fill();
    }
    x += widthOf(ch) + space;
  }
  ctx.restore();
}
