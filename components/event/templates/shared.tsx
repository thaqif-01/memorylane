import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/layout/logo";
import type { TemplateId } from "@/lib/event-design";
import type { EventCategory, ImageAsset } from "@/lib/types";

// Shared contract for the three template layouts. Each template owns its own
// composition; this file only holds what every one of them needs.

export interface InvitationContent {
  name: string;
  hosts: string;
  date: string;
  venue: string;
  welcomeMessage: string;
  cover: ImageAsset;
}

export interface InvitationProps {
  templateId: TemplateId;
  /** Event type: only changes the wording above the headline. */
  category: EventCategory;
  content: InvitationContent;
  uploadHref: string;
  albumHref: string;
  submissionsOpen?: boolean;
  /** Label in the top corner, e.g. "Demo event" or "Sample design". */
  badge?: string;
  /** Shown under the invitation: memory count, previews, theme samples. */
  children?: ReactNode;
  /** Rendered above everything, e.g. the template preview toolbar. */
  topBar?: ReactNode;
  /**
   * Inside a phone preview: fills its container instead of the viewport and
   * loads small images.
   */
  frame?: boolean;
}

/** Date pieces for typographic layouts: "Saturday", "24", "October", "2026". */
export function dateParts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return { weekday: "", day: "", month: "", monthShort: "", year: "", numeric: iso };
  const date = new Date(Date.UTC(y, m - 1, d));
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(date);
  return {
    weekday: fmt({ weekday: "long" }),
    day: String(d),
    month: fmt({ month: "long" }),
    monthShort: fmt({ month: "short" }),
    year: String(y),
    numeric: `${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}.${y}`,
  };
}

/**
 * "Aisyah & Daniel" → ["Aisyah", "Daniel"] so a template can set the
 * ampersand on its own; anything else stays whole.
 */
export function splitNames(text: string): [string, string] | null {
  const parts = text.split(/\s+&\s+/);
  return parts.length === 2 && parts[0] && parts[1] ? [parts[0], parts[1]] : null;
}

/**
 * The Evermory mark and the demo badge. Fixed brand colours on every
 * template, small and quiet so the event's own design leads.
 */
export function BrandBar({ badge }: { badge?: string; frame?: boolean }) {
  const chip = "rounded-[0.4rem] bg-[#440512]/85 text-[#f7eddd] backdrop-blur-sm";
  return (
    <div className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 @xl:px-8">
        <Link href="/" className={`inline-flex items-center px-3 py-1.5 hover:bg-[#440512] ${chip}`} aria-label="Evermory home">
          <Wordmark className="text-[0.95rem]" />
        </Link>
        {badge && <span className={`px-2.5 py-1.5 text-xs font-semibold ${chip}`}>{badge}</span>}
      </div>
    </div>
  );
}

/** Root wrapper: full viewport on the real page, the container's height in a preview. */
export function pageHeight(frame?: boolean) {
  return frame ? "min-h-[844px]" : "min-h-dvh";
}
