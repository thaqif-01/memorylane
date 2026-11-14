"use client";

import { TemplatePrint } from "@/components/event/templates";
import type { TemplateId } from "@/lib/event-design";
import type { Memory } from "@/lib/types";
import { LikeButton } from "./like-button";

interface MemoryCardProps {
  memory: Memory;
  /** The event's template: decides how the print is styled. */
  templateId: TemplateId;
  onOpen: (memory: Memory) => void;
  highlighted?: boolean;
  /** The first card is usually the largest visible image, so load it eagerly. */
  priority?: boolean;
  /** Position in the album: numbering (Modern) and tilt (Joyful). */
  index?: number;
}

// One guest memory in the shared album, in the template's print style, with
// the guest's words beneath the photo and a heart beside their name.
export function MemoryCard({ memory, templateId, onOpen, highlighted, priority, index = 0 }: MemoryCardProps) {
  return (
    <TemplatePrint
      templateId={templateId}
      image={memory.image}
      caption={memory.caption}
      guestName={memory.guestName}
      index={index}
      priority={priority}
      highlighted={highlighted}
      action={<LikeButton memory={memory} />}
      wrap={(children) => (
        <button
          type="button"
          onClick={() => onOpen(memory)}
          className="block w-full text-left"
          aria-label={`Open memory${memory.guestName ? ` from ${memory.guestName}` : ""}: ${memory.caption}`}
        >
          {children}
        </button>
      )}
    />
  );
}
