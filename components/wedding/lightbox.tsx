"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import type { GuestMemory } from "@/lib/events/types";
import { formatTimestamp } from "@/lib/format";

interface LightboxProps {
  memories: GuestMemory[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

// Full-screen photo viewer: arrow keys, on-screen arrows and swipe to move,
// Escape or the close button to leave. Built on <dialog> for focus handling.
export function Lightbox({ memories, index, onClose, onNavigate }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const touchStart = useRef<number | null>(null);
  const memory = index !== null ? memories[index] : null;
  const open = memory !== null;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const go = (delta: number) => {
    if (index === null) return;
    const next = index + delta;
    if (next >= 0 && next < memories.length) onNavigate(next);
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onTouchStart={(e) => (touchStart.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        const end = e.changedTouches[0]?.clientX;
        touchStart.current = null;
        if (start === null || end === undefined || Math.abs(end - start) < 50) return;
        go(end < start ? 1 : -1);
      }}
      className="bb-dialog m-0 h-dvh max-h-none w-full max-w-none bg-[#1b2736] p-0 text-white"
    >
      {memory && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-3 py-2">
            <p className="px-2 text-sm text-white/70">
              {index! + 1} of {memories.length}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo"
              className="inline-flex size-12 items-center justify-center rounded-full text-white/85 hover:bg-white/10 hover:text-white"
            >
              <X className="size-6" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2">
            {/* Signed Supabase URL: shown as-is so it isn't re-fetched through the optimiser. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={memory.id}
              src={memory.fullUrl}
              alt={memory.caption ? `Photo from ${memory.guestName}: ${memory.caption}` : `Photo from ${memory.guestName}`}
              className="max-h-full max-w-full animate-fade-up object-contain"
            />
            {index! > 0 && (
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous photo"
                className="absolute left-2 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur hover:bg-black/50 sm:inline-flex"
              >
                <ChevronLeft className="size-6" />
              </button>
            )}
            {index! < memories.length - 1 && (
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next photo"
                className="absolute right-2 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur hover:bg-black/50 sm:inline-flex"
              >
                <ChevronRight className="size-6" />
              </button>
            )}
          </div>

          <div className="mx-auto w-full max-w-2xl px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            <p id={titleId} className="font-wedding text-2xl leading-tight text-white">
              {memory.guestName}
            </p>
            {memory.caption && <p className="mt-1.5 whitespace-pre-line leading-relaxed text-white/85">{memory.caption}</p>}
            <div className="mt-3 flex items-center justify-between gap-4 text-xs text-white/55">
              <span>{formatTimestamp(memory.createdAt)}</span>
              <span className="flex gap-1 sm:hidden">
                <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous photo" className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 disabled:opacity-30">
                  <ChevronLeft className="size-5" />
                </button>
                <button type="button" onClick={() => go(1)} disabled={index === memories.length - 1} aria-label="Next photo" className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 disabled:opacity-30">
                  <ChevronRight className="size-5" />
                </button>
              </span>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
