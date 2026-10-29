// Browser-side downloads for the organiser dashboard. Images are fetched from
// this site (or read from in-browser data URLs) and saved locally.

import { formatEventDate, formatTimestamp } from "./format";
import { MOMENT_LABELS } from "./mock-data";
import type { EventDetails, Memory } from "./types";

export class NoImagesError extends Error {}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function extensionFor(type: string): string {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}

function baseName(memory: Memory, index?: number): string {
  const who = slugify(memory.guestName ?? "guest") || "guest";
  const prefix = index !== undefined ? `${String(index + 1).padStart(2, "0")}-` : "";
  return `${prefix}${who}-${memory.id.slice(-6)}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function fetchImage(src: string): Promise<Blob> {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`Could not load ${src} (${response.status})`);
  const blob = await response.blob();
  if (!blob.type.startsWith("image/")) throw new Error(`${src} is not an image`);
  return blob;
}

export async function downloadMemory(memory: Memory) {
  const blob = await fetchImage(memory.image.src);
  downloadBlob(blob, `${baseName(memory)}.${extensionFor(blob.type)}`);
}

export interface ZipResult {
  added: number;
  failed: number;
}

export async function downloadMemoriesZip(
  memories: Memory[],
  event: EventDetails,
  onProgress?: (done: number, total: number) => void,
): Promise<ZipResult> {
  if (memories.length === 0) throw new NoImagesError("There are no memories selected to download.");

  // Loaded on demand so JSZip only reaches users who actually download.
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const folder = zip.folder("photos")!;
  const lines: string[] = [
    event.name,
    `${formatEventDate(event.date)} · ${event.venue}`,
    "",
    "Downloaded from the MemoryLane demo. Captions and guest names are listed below.",
    "",
  ];

  let added = 0;
  let failed = 0;
  for (const [index, memory] of memories.entries()) {
    try {
      const blob = await fetchImage(memory.image.src);
      const file = `${baseName(memory, index)}.${extensionFor(blob.type)}`;
      folder.file(file, blob);
      added++;
      lines.push(
        `${file}`,
        `  Guest:   ${memory.guestName ?? "Anonymous guest"}`,
        `  Moment:  ${MOMENT_LABELS[memory.moment]}`,
        `  Added:   ${formatTimestamp(memory.createdAt)}`,
        `  Caption: ${memory.caption}`,
        "",
      );
    } catch {
      failed++;
      lines.push(`(Skipped: photo from ${memory.guestName ?? "a guest"} could not be read)`, "");
    }
    onProgress?.(index + 1, memories.length);
  }

  if (added === 0) {
    throw new NoImagesError("None of the selected photos could be read, so no ZIP was created.");
  }

  zip.file("README.txt", lines.join("\n"));
  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob(blob, `${slugify(event.name) || "memories"}-memories.zip`);
  return { added, failed };
}
