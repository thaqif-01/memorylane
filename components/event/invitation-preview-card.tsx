import { Camera, Images, MapPin } from "lucide-react";
import Image from "next/image";
import { formatEventDate } from "@/lib/format";
import type { EventTheme } from "@/lib/themes";
import type { InvitationContent } from "./event-invitation";
import { ThemeOrnamentMark } from "./theme-ornament";

// A compact, non-interactive rendition of the guest invitation page, used for
// live previews in the dashboard and on the theme index.
export function InvitationPreviewCard({ theme, content, className = "", priority }: { theme: EventTheme; content: InvitationContent; className?: string; priority?: boolean }) {
  const c = theme.classes;
  const headline = (theme.headline === "hosts" ? content.hosts : content.name) || "Untitled event";
  return (
    <div className={`overflow-hidden rounded-2xl border border-black/5 ${c.page} ${className}`}>
      <div className="relative aspect-[16/8]">
        <Image src={content.cover.src} alt="" fill loading={priority ? "eager" : undefined} sizes="(min-width: 1024px) 28rem, 92vw" className="object-cover" />
        <div className={`absolute inset-0 bg-gradient-to-t ${c.coverFade}`} />
      </div>
      <div className="relative -mt-8 px-5 pb-7 text-center">
        <ThemeOrnamentMark type={theme.ornament} className="mx-auto scale-75" />
        <p className={`mt-2 text-sm ${c.eyebrow}`}>{theme.invitationLabel}</p>
        <p className={`mt-1 text-[1.65rem] leading-tight ${c.heading}`}>{headline}</p>
        <p className={`mt-2 text-sm font-bold ${c.accent}`}>{formatEventDate(content.date)}</p>
        <p className={`mt-0.5 inline-flex items-center gap-1 text-sm ${c.muted}`}>
          <MapPin className="size-3.5" aria-hidden /> {content.venue}
        </p>
        <p className="mx-auto mt-3 line-clamp-3 max-w-xs font-serif text-base italic leading-relaxed">
          {content.welcomeMessage}
        </p>
        <div className="mt-5 flex justify-center gap-2" aria-hidden>
          <span className={`inline-flex h-9 items-center gap-1.5 px-4 text-sm font-bold ${c.primaryButton}`}>
            <Camera className="size-4" /> Upload
          </span>
          <span className={`inline-flex h-9 items-center gap-1.5 px-4 text-sm font-bold ${c.secondaryButton}`}>
            <Images className="size-4" /> Memories
          </span>
        </div>
      </div>
    </div>
  );
}
