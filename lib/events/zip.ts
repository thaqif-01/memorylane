"use client";

// Organiser downloads, built in the browser from fresh signed URLs: the
// stored full-size photos (resized to 2560px on upload) plus a CSV and README
// listing every guest name and caption.

import { downloadBlob, slugify } from "@/lib/download";
import { formatTimestamp } from "@/lib/format";
import { coupleNames, eventDateLabel, venueLabel } from "./format";
import type { AdminMemory, WeddingEvent } from "./types";

function fileName(memory: AdminMemory, index?: number): string {
  const who = slugify(memory.guestName) || "guest";
  const prefix = index !== undefined ? `${String(index + 1).padStart(3, "0")}-` : "";
  return `${prefix}${who}-${memory.id.slice(0, 8)}.jpg`;
}

async function fetchBlob(url: string): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed (${response.status})`);
  return response.blob();
}

function csvCell(value: string): string {
  // Quote everything; neutralise spreadsheet formulas in guest-written text.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function downloadSingle(memory: AdminMemory, url: string) {
  downloadBlob(await fetchBlob(url), fileName(memory));
}

export async function downloadZip(
  event: WeddingEvent,
  memories: AdminMemory[],
  urls: Record<string, string>,
  onProgress: (done: number, total: number) => void,
): Promise<{ added: number; failed: number }> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const photos = zip.folder("photos")!;
  const csv = [["file", "guest_name", "caption", "uploaded_at"].map(csvCell).join(",")];
  const readme = [
    coupleNames(event),
    `${event.eventTitle}`,
    `${eventDateLabel(event)} · ${venueLabel(event)}`,
    "",
    `${memories.length} memories shared by guests through Evermory.`,
    "Photos are in the photos/ folder. memories.csv lists each file with the guest's name and message.",
    "",
  ];

  let added = 0;
  let failed = 0;
  // Oldest first, so the numbering follows the day.
  const ordered = [...memories].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const [index, memory] of ordered.entries()) {
    const url = urls[memory.id];
    const name = fileName(memory, index);
    try {
      if (!url) throw new Error("missing url");
      photos.file(name, await fetchBlob(url));
      added++;
      csv.push([`photos/${name}`, memory.guestName, memory.caption ?? "", memory.createdAt].map(csvCell).join(","));
      readme.push(name, `  From:    ${memory.guestName}`, `  Shared:  ${formatTimestamp(memory.createdAt)}`, ...(memory.caption ? [`  Message: ${memory.caption}`] : []), "");
    } catch {
      failed++;
      readme.push(`(Skipped: a photo from ${memory.guestName} could not be downloaded)`, "");
    }
    onProgress(index + 1, ordered.length);
  }
  if (added === 0) throw new Error("None of the photos could be downloaded, so no ZIP was created.");

  // Excel opens UTF-8 CSVs correctly only with a byte-order mark.
  zip.file("memories.csv", "﻿" + csv.join("\r\n"));
  zip.file("README.txt", readme.join("\n"));
  const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });
  downloadBlob(blob, `${event.slug}-memories.zip`);
  return { added, failed };
}
