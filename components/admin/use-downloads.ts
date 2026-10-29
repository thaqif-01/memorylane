"use client";

import { useState } from "react";
import { NoImagesError, downloadMemoriesZip, downloadMemory } from "@/lib/download";
import type { EventDetails, Memory } from "@/lib/types";
import type { FeedbackTone } from "./admin-ui";

export interface DownloadFeedback {
  tone: FeedbackTone;
  message: string;
}

// Shared download state for the overview and memories screens.
export function useDownloads(event: EventDetails) {
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [feedback, setFeedback] = useState<DownloadFeedback | null>(null);

  async function downloadZip(memories: Memory[]) {
    setFeedback(null);
    if (memories.length === 0) {
      setFeedback({ tone: "error", message: "There are no memories to download yet." });
      return;
    }
    setProgress({ done: 0, total: memories.length });
    try {
      const { added, failed } = await downloadMemoriesZip(memories, event, (done, total) => setProgress({ done, total }));
      setFeedback({
        tone: failed ? "info" : "success",
        message: failed
          ? `ZIP saved with ${added} photos. ${failed} couldn't be read and are listed in README.txt.`
          : `ZIP saved with ${added} ${added === 1 ? "photo" : "photos"} and a README of captions and guest names.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof NoImagesError ? error.message : "Something went wrong while building the ZIP. Please try again.",
      });
    } finally {
      setProgress(null);
    }
  }

  async function downloadOne(memory: Memory) {
    setFeedback(null);
    try {
      await downloadMemory(memory);
      setFeedback({ tone: "success", message: `Photo from ${memory.guestName ?? "a guest"} downloaded.` });
    } catch {
      setFeedback({ tone: "error", message: "That photo couldn't be read, so nothing was downloaded." });
    }
  }

  return { progress, feedback, setFeedback, downloadZip, downloadOne, busy: progress !== null };
}
