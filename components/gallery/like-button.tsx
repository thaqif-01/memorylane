"use client";

import { Heart } from "lucide-react";
import { demoActions, useDemoState } from "@/lib/demo-store";
import type { Memory } from "@/lib/types";

export function LikeButton({ memory, size = "sm" }: { memory: Memory; size?: "sm" | "md" }) {
  const { likedIds } = useDemoState();
  const liked = likedIds.includes(memory.id);
  return (
    <button
      type="button"
      onClick={() => demoActions.toggleLike(memory.id)}
      aria-pressed={liked}
      aria-label={liked ? `Remove your heart (${memory.likes})` : `Send a heart (${memory.likes})`}
      className={`inline-flex items-center gap-1.5 rounded-full border transition-colors ${
        size === "md" ? "h-10 px-4 text-sm" : "h-8 px-3 text-xs"
      } ${
        liked
          ? "border-[#c4574f]/30 bg-[#c4574f]/10 text-[#a8443d]"
          : "border-line bg-white text-ink hover:border-charcoal/25"
      }`}
    >
      <Heart className={`${size === "md" ? "size-4" : "size-3.5"} ${liked ? "fill-current" : ""}`} aria-hidden />
      <span className="tabular-nums">{memory.likes}</span>
    </button>
  );
}
