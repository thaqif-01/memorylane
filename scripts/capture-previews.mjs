// Retakes the real demo screenshots used on the homepage and template gallery
// (public/images/previews, listed in lib/image-assets.ts → previewImages).
//
//   1. Start the dev server:        npm run dev
//   2. In another terminal:         npm run capture:previews
//
// Options (environment variables):
//   PREVIEW_BASE   site to capture, default http://localhost:3000
//   CHROME_PATH    Chrome or Edge executable, found automatically on Windows/macOS/Linux
//
// Uses a throwaway browser profile, so the demo shows its sample memories
// rather than anything you uploaded while testing.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "images", "previews");
const base = (process.env.PREVIEW_BASE ?? "http://localhost:3000").replace(/\/$/, "");

const PHONE = { width: 390, height: 780, scale: 2, mobile: true };
const DESKTOP = { width: 1280, height: 800, scale: 1.5, mobile: false };

const SHOTS = [
  { file: "guest-invitation.webp", path: "/event/demo", device: PHONE },
  { file: "guest-upload.webp", path: "/event/demo/upload", device: PHONE },
  { file: "guest-gallery.webp", path: "/event/demo/album", device: PHONE, scrollTo: "main img" },
  { file: "organiser-dashboard.webp", path: "/admin", device: DESKTOP, organiser: true },
  { file: "template-wedding.webp", path: "/themes/wedding", device: PHONE },
  { file: "template-annual-dinner.webp", path: "/themes/annual-dinner", device: PHONE },
  { file: "template-birthday.webp", path: "/themes/birthday", device: PHONE },
];

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error("No Chrome or Edge found. Set CHROME_PATH.");
  return found;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), "evermory-capture-"));
const port = 9400 + Math.floor(Math.random() * 400);
const browser = spawn(findBrowser(), [
  "--headless=new",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  "--hide-scrollbars",
  "--no-first-run",
  "--no-default-browser-check",
  "about:blank",
]);

let ws;
try {
  let target;
  for (let i = 0; i < 100 && !target; i++) {
    await sleep(150);
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      target = list.find((t) => t.type === "page");
    } catch {
      // browser still starting
    }
  }
  if (!target) throw new Error("Browser did not start.");

  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      pending.set(n, (msg) => (msg.error ? reject(new Error(`${method}: ${msg.error.message}`)) : resolve(msg.result)));
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  const evaluate = (expression) => send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });

  await send("Page.enable");
  // Screenshots should show settled pages, not entrance animations.
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });

  mkdirSync(outDir, { recursive: true });
  for (const shot of SHOTS) {
    const d = shot.device;
    await send("Emulation.setDeviceMetricsOverride", { width: d.width, height: d.height, deviceScaleFactor: d.scale, mobile: d.mobile });
    if (shot.organiser) {
      // The demo organiser session is a sessionStorage flag (lib/demo-store.ts).
      await send("Page.navigate", { url: `${base}/admin/login` });
      await sleep(1500);
      await evaluate(`sessionStorage.setItem("memorylane-demo-admin", "1")`);
    }
    await send("Page.navigate", { url: base + shot.path });
    await sleep(2500);
    // Hide what isn't part of the product: the Next.js dev badge and the
    // template preview toolbar on /themes pages.
    await evaluate(`document.querySelectorAll("nextjs-portal").forEach(n => n.remove());
      [...document.querySelectorAll("a")].find(a => a.textContent.includes("All templates"))?.closest(".sticky")?.remove();`);
    if (shot.scrollTo) {
      // Bring the first photos up so the gallery shot shows the gallery.
      await evaluate(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(shot.scrollTo)})].find(e => e.getBoundingClientRect().width > 0); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 140, behavior: "instant" }); })()`);
      await sleep(800);
    }
    // Wait (up to 8 s) for the visible images in the first screen to load.
    await evaluate(`Promise.race([
      new Promise(r => setTimeout(r, 8000)),
      Promise.all([...document.images]
        .filter(i => { const b = i.getBoundingClientRect(); return b.width > 0 && b.top < innerHeight; })
        .map(i => i.complete ? 0 : new Promise(r => { i.addEventListener("load", r); i.addEventListener("error", r); })))
    ])`);
    await sleep(600);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    const out = join(outDir, shot.file);
    await sharp(Buffer.from(data, "base64")).webp({ quality: 82 }).toFile(out);
    console.log(`saved ${shot.file}  (${base}${shot.path})`);
  }
} finally {
  ws?.close();
  browser.kill();
  await sleep(500);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    // the browser may still hold the profile on Windows; it lives in the temp folder
  }
}
