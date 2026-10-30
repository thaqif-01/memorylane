"use client";

import { ChevronLeft, ChevronRight, Clock, Tag } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Modal } from "@/components/ui/modal";
import { formatTimestamp } from "@/lib/format";
import { MOMENT_LABELS } from "@/lib/mock-data";
import type { Memory } from "@/lib/types";
import { LikeButton } from "./like-button";

interface MemoryModalProps {
  memory: Memory | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  position?: { index: number; total: number };
  /** Extra controls, e.g. organiser actions in the dashboard. */
  actions?: ReactNode;
  showLike?: boolean;
  /** Organiser view adds upload time and moment; guests see just the memory. */
  showDetails?: boolean;
}

export function MemoryModal({
  memory,
  onClose,
  onPrev,
  onNext,
  position,
  actions,
  showLike = true,
  showDetails = true,
}: MemoryModalProps) {
  const isLocal = memory?.image.src.startsWith("data:") ?? false;

  return (
    <Modal open={Boolean(memory)} onClose={onClose} title={memory ? `Memory from ${memory.guestName ?? "a guest"}` : "Memory"} size="xl">
      {memory && (
        <div
          className="grid lg:grid-cols-[1fr_22rem]"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" && onPrev) onPrev();
            if (e.key === "ArrowRight" && onNext) onNext();
          }}
        >
          <div className="relative flex items-center justify-center bg-[#1f0007]">
            <div
              className="relative w-full max-h-[62dvh] lg:max-h-[78dvh]"
              style={{ aspectRatio: `${memory.image.width} / ${memory.image.height}` }}
            >
              <Image
                src={memory.image.src}
                alt={memory.image.alt}
                fill
                unoptimized={isLocal}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-contain"
              />
            </div>
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous memory"
                className="absolute left-3 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-burgundy shadow hover:bg-white"
              >
                <ChevronLeft className="size-5" />
              </button>
            )}
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                aria-label="Next memory"
                className="absolute right-3 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-burgundy shadow hover:bg-white"
              >
                <ChevronRight className="size-5" />
              </button>
            )}
          </div>
          <div className="flex flex-col p-6">
            {position && (
              <p className="text-sm text-muted">
                {position.index + 1} of {position.total}
              </p>
            )}
            <blockquote className="mt-3 font-serif text-2xl italic leading-snug text-burgundy">
              &ldquo;{memory.caption}&rdquo;
            </blockquote>
            <p className="mt-5 font-bold text-ink">{memory.guestName ?? "Shared anonymously"}</p>
            {showDetails && (
            <dl className="mt-4 space-y-2 text-sm text-muted">
              <div className="flex items-center gap-2">
                <dt className="sr-only">Added</dt>
                <Clock className="size-4" aria-hidden />
                <dd>{formatTimestamp(memory.createdAt)}</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="sr-only">Moment</dt>
                <Tag className="size-4" aria-hidden />
                <dd>{MOMENT_LABELS[memory.moment]}</dd>
              </div>
            </dl>
            )}
            {memory.isGuestUpload && (
              <p className="mt-4 rounded-lg bg-blush px-3 py-2 text-sm text-ink">
                Added during this demo session. Stored only in this browser.
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-2 lg:mt-auto lg:pt-6">
              {showLike && <LikeButton memory={memory} size="md" />}
              {actions}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
