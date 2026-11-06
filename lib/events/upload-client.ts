"use client";

// Browser side of a guest submission:
//   1. draw the chosen frame, then resize each photo (full size + gallery
//      thumbnail) on a canvas,
//   2. ask the server for signed upload URLs,
//   3. PUT the files straight to Supabase Storage with real progress,
//   4. ask the server to record the memories.
// The server re-checks everything in steps 2 and 4; nothing here is trusted.

import { drawFramed, samplePhoto, FRAMES, type FrameDetails, type FrameId, type FrameSource } from "./frames";
import type { UploadSlotsResponse } from "./types";

const FULL_EDGE = 2560;
const THUMB_EDGE = 720;
const MAX_BYTES = 10 * 1024 * 1024;

export interface PreparedPhoto {
  full: Blob;
  thumb: Blob;
  width: number;
  height: number;
}

type Decoded = FrameSource & { close: () => void };

async function decode(file: File): Promise<Decoded> {
  if ("createImageBitmap" in window) {
    try {
      // Applies the camera's EXIF rotation, so portrait phone photos stay upright.
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
    } catch {
      // Fall through to <img> decoding (older Safari).
    }
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error("We couldn't read that photo. Please try a different one.");
  }
  return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
}

/** The photo flipped left to right, the way a selfie looked on the camera screen. */
function mirror(image: FrameSource): FrameSource {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't prepare photos. Please try another browser.");
  ctx.translate(image.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(image.source, 0, 0, image.width, image.height);
  return { source: canvas, width: image.width, height: image.height };
}

function render(image: FrameSource, maxEdge: number, quality: number): Promise<{ blob: Blob; width: number; height: number }> {
  const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't prepare photos. Please try another browser.");
  // White behind transparent PNGs, which JPEG can't store.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image.source, 0, 0, width, height);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve({ blob, width, height }) : reject(new Error("We couldn't prepare that photo."))),
      "image/jpeg",
      quality,
    );
  });
}

/**
 * Draws the chosen frame (if any), then resizes to a high-quality JPEG
 * (longest edge 2560px) plus a 720px thumbnail.
 */
export async function preparePhoto(
  file: File,
  frame: FrameId = "none",
  details?: FrameDetails,
  flip = false,
): Promise<PreparedPhoto> {
  const image = await decode(file);
  try {
    let source: FrameSource = flip ? mirror(image) : image;
    if (frame !== "none" && details) {
      const framed = await drawFramed(source, frame, FULL_EDGE, details);
      source = { source: framed, width: framed.width, height: framed.height };
    }
    let full = await render(source, FULL_EDGE, 0.86);
    if (full.blob.size > MAX_BYTES) full = await render(source, FULL_EDGE, 0.72);
    const thumb = await render(source, THUMB_EDGE, 0.8);
    return { full: full.blob, thumb: thumb.blob, width: full.width, height: full.height };
  } finally {
    image.close();
  }
}

/**
 * Small previews of one photo (or a stand-in) in every frame, as object URLs.
 * The caller revokes them.
 */
export async function renderFramePreviews(
  file: File | null,
  details: FrameDetails,
  edge = 420,
  flip = false,
): Promise<Record<FrameId, string>> {
  const image: Decoded = file ? await decode(file) : { ...samplePhoto(), close: () => {} };
  try {
    const photo = file && flip ? mirror(image) : image;
    const entries = await Promise.all(
      FRAMES.map(async ({ id }) => {
        const canvas = await drawFramed(photo, id, edge, details);
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
        if (!blob) throw new Error("We couldn't preview the frames.");
        return [id, URL.createObjectURL(blob)] as const;
      }),
    );
    return Object.fromEntries(entries) as Record<FrameId, string>;
  } finally {
    image.close();
  }
}

/** PUT a file to a Supabase signed upload URL, reporting bytes sent. */
export function uploadToSignedUrl(
  signedUrl: string,
  blob: Blob,
  onProgress: (loaded: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", signedUrl);
    xhr.setRequestHeader("content-type", blob.type || "image/jpeg");
    xhr.setRequestHeader("cache-control", "max-age=31536000");
    xhr.setRequestHeader("x-upsert", "false");
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (anon) xhr.setRequestHeader("apikey", anon);
    xhr.upload.onprogress = (event) => onProgress(event.loaded);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(blob.size);
        resolve();
      } else {
        reject(new Error(xhr.status === 413 ? "That photo is too large to upload." : "A photo didn't upload. Please check your connection and try again."));
      }
    };
    xhr.onerror = () => reject(new Error("Upload interrupted. Please check your connection and try again."));
    xhr.onabort = () => reject(new DOMException("Upload cancelled", "AbortError"));
    signal?.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(blob);
  });
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data as T;
}

export type SubmitPhase = "preparing" | "uploading" | "saving";

export interface SubmitProgress {
  phase: SubmitPhase;
  /** 0 to 1 across the whole submission. */
  fraction: number;
}

export async function submitMemories(
  slug: string,
  input: {
    files: File[];
    guestName: string;
    caption: string;
    frame?: FrameId;
    frameDetails?: FrameDetails;
    /** Per photo: flip left to right before framing. */
    flips?: boolean[];
  },
  onProgress: (progress: SubmitProgress) => void,
  signal?: AbortSignal,
): Promise<number> {
  const { files } = input;
  // Preparing is quick next to uploading, so it gets the first 10% of the bar.
  const prepared: PreparedPhoto[] = [];
  for (const [i, file] of files.entries()) {
    signal?.throwIfAborted();
    prepared.push(await preparePhoto(file, input.frame, input.frameDetails, input.flips?.[i] ?? false));
    onProgress({ phase: "preparing", fraction: ((i + 1) / files.length) * 0.1 });
  }

  const base = `/api/events/${encodeURIComponent(slug)}`;
  const { submissionId, slots } = await postJson<UploadSlotsResponse>(`${base}/uploads`, { count: prepared.length });

  const total = prepared.reduce((sum, p) => sum + p.full.size + p.thumb.size, 0);
  const sent = new Array<number>(prepared.length * 2).fill(0);
  const report = () =>
    onProgress({ phase: "uploading", fraction: 0.1 + (sent.reduce((a, b) => a + b, 0) / total) * 0.85 });

  // Two photos at a time: fast on good Wi-Fi, gentle on venue mobile data.
  let next = 0;
  async function worker() {
    while (next < prepared.length) {
      const i = next++;
      const photo = prepared[i];
      const slot = slots[i];
      await uploadToSignedUrl(slot.thumb.signedUrl, photo.thumb, (n) => ((sent[i * 2] = n), report()), signal);
      await uploadToSignedUrl(slot.full.signedUrl, photo.full, (n) => ((sent[i * 2 + 1] = n), report()), signal);
    }
  }
  await Promise.all([worker(), worker()]);

  onProgress({ phase: "saving", fraction: 0.97 });
  const result = await postJson<{ saved: number }>(`${base}/memories`, {
    submissionId,
    guestName: input.guestName,
    caption: input.caption,
    photos: slots.map((slot, i) => ({ memoryId: slot.memoryId, width: prepared[i].width, height: prepared[i].height })),
  });
  onProgress({ phase: "saving", fraction: 1 });
  return result.saved;
}
