"use client";

import type { Memory } from "@/lib/types";
import { LikeButton } from "./like-button";
import { MemoryImage } from "./memory-image";

interface MemoryCardProps {
  memory: Memory;
  onOpen: (memory: Memory) => void;
  highlighted?: boolean;
  /** The first card is usually the largest visible image, so load it eagerly. */
  priority?: boolean;
}

// A scrapbook page rather than a data card: photo first, the guest's words in
// italic serif, and only the name and heart underneath. No border; a soft
// surface separates it from the cream page.
export function MemoryCard({ memory, onOpen, highlighted, priority }: MemoryCardProps) {
  return (
    <article
      className={`group overflow-hidden rounded-xl bg-card transition-shadow hover:shadow-soft ${
        highlighted ? "ring-2 ring-wine ring-offset-4 ring-offset-ivory" : ""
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
          priority={priority}
          sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          imageClassName="transition-transform duration-700 group-hover:scale-[1.02]"
        />
        <p className="line-clamp-3 px-4 pt-4 font-serif text-[1.08rem] italic leading-snug text-burgundy">
          &ldquo;{memory.caption}&rdquo;
        </p>
      </button>
      <div className="flex items-center justify-between gap-3 px-4 pb-4 pt-3">
        <p className="min-w-0 truncate text-[0.95rem] font-bold text-ink">{memory.guestName ?? "A guest"}</p>
        <LikeButton memory={memory} />
      </div>
    </article>
  );
}
