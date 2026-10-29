import { Camera, Images, MapPin } from "lucide-react";
import Image from "next/image";
import { formatEventDate } from "@/lib/format";
import type { EventTheme } from "@/lib/themes";
import type { InvitationContent } from "./event-invitation";
import { ThemeOrnamentMark } from "./theme-ornament";

// A compact, non-interactive rendition of the guest invitation page.
export function InvitationPreviewCard({ theme, content, className = "" }: { theme: EventTheme; content: InvitationContent; className?: string }) {
  const c = theme.classes;
  return (
    <div className={`overflow-hidden rounded-2xl border border-black/5 shadow-soft ${c.page} ${className}`}>
      <div className="relative aspect-[16/8]">
        <Image src={content.cover.src} alt="" fill sizes="(min-width: 1024px) 28rem, 92vw" className="object-cover" />
        <div className={`absolute inset-0 bg-gradient-to-t ${c.coverFade}`} />
      </div>
      <div className="relative -mt-10 px-5 pb-6 text-center">
        <ThemeOrnamentMark type={theme.ornament} className="mx-auto scale-75" />
        <p className={`mt-2 ${c.eyebrow} text-[0.65rem]`}>{formatEventDate(content.date)}</p>
        <p className={`mt-2 text-2xl leading-tight ${c.heading}`}>{content.name || "Untitled event"}</p>
        <p className={`mt-1.5 inline-flex items-center gap-1 text-xs ${c.muted}`}>
          <MapPin className="size-3" aria-hidden /> {content.venue}
        </p>
        <p className={`mx-auto mt-3 line-clamp-3 max-w-xs text-sm leading-relaxed ${theme.ornament === "floral" ? "font-serif text-base italic" : ""}`}>
          {content.welcomeMessage}
        </p>
        <div className="mt-4 flex justify-center gap-2" aria-hidden>
          <span className={`inline-flex h-8 items-center gap-1.5 px-3.5 text-xs font-medium ${c.primaryButton}`}>
            <Camera className="size-3.5" /> Upload
          </span>
          <span className={`inline-flex h-8 items-center gap-1.5 px-3.5 text-xs font-medium ${c.secondaryButton}`}>
            <Images className="size-3.5" /> Memories
          </span>
        </div>
      </div>
    </div>
  );
}
