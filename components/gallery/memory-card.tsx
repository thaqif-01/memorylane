"use client";

import { formatTimestamp } from "@/lib/format";
import type { Memory } from "@/lib/types";
import { LikeButton } from "./like-button";
import { MemoryImage } from "./memory-image";

interface MemoryCardProps {
  memory: Memory;
  onOpen: (memory: Memory) => void;
  highlighted?: boolean;
}

export function MemoryCard({ memory, onOpen, highlighted }: MemoryCardProps) {
  return (
    <article
      className={`group overflow-hidden rounded-2xl border bg-white transition-shadow hover:shadow-soft ${
        highlighted ? "border-champagne ring-4 ring-champagne/25" : "border-line"
      }`}
    >
      <button
        type="button"
        onClick={() => onOpen(memory)}
        className="block w-full text-left"
        aria-label={`Open memory${memory.guestName ? ` from ${memory.guestName}` : ""}: ${memory.caption}`}
      >
        <MemoryImage
          image={memory.image}
          sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          imageClassName="transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <p className="line-clamp-3 px-4 pt-4 font-serif text-[1.15rem] italic leading-snug text-charcoal">
          &ldquo;{memory.caption}&rdquo;
        </p>
      </button>
      <div className="flex items-center justify-between gap-3 px-4 pb-4 pt-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{memory.guestName ?? "A guest"}</p>
          <p className="text-xs text-muted">{formatTimestamp(memory.createdAt)}</p>
        </div>
        <LikeButton memory={memory} />
      </div>
    </article>
  );
}
