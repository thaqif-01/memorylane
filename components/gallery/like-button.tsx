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
      className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border transition-colors ${
        size === "md" ? "px-5 text-base" : "px-3.5 text-sm"
      } ${
        liked
          ? "border-rosewood/30 bg-petal text-rosewood"
          : "border-line bg-card text-ink hover:border-rosewood/40 hover:text-rosewood active:bg-petal"
      }`}
    >
      <Heart className={`size-4 ${liked ? "fill-current" : ""}`} aria-hidden />
      <span className="tabular-nums">{memory.likes}</span>
    </button>
  );
}
