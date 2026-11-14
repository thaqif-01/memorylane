import type { ReactNode } from "react";
import { MemoryImage } from "@/components/gallery/memory-image";
import type { TemplateId } from "@/lib/event-design";
import type { ImageAsset } from "@/lib/types";
import { BotanicalHeader, BotanicalInvitation, botanicalPrint } from "./botanical";
import { JoyfulHeader, JoyfulInvitation, joyfulPrint } from "./joyful";
import { ModernHeader, ModernInvitation, modernPrint } from "./modern";
import type { InvitationProps } from "./shared";

export type { InvitationContent, InvitationProps } from "./shared";

/** The guest invitation page in the event's template. Render inside a ThemeScope. */
export function EventInvitation(props: InvitationProps) {
  if (props.templateId === "modern") return <ModernInvitation {...props} />;
  if (props.templateId === "joyful") return <JoyfulInvitation {...props} />;
  return <BotanicalInvitation {...props} />;
}

/** Page heading for the upload page and gallery, in the event's template. */
export function TemplatePageHeader({
  templateId,
  ...props
}: {
  templateId: TemplateId;
  eyebrow: string;
  title: string;
  meta?: string;
  children?: ReactNode;
}) {
  if (templateId === "modern") return <ModernHeader {...props} />;
  if (templateId === "joyful") return <JoyfulHeader {...props} />;
  return <BotanicalHeader {...props} />;
}

/** Background treatment for a whole template page: paper, drawing grid or polka. */
export function backdropClass(templateId: TemplateId): string {
  if (templateId === "modern") return "ev-columns bg-ivory";
  if (templateId === "joyful") return "bg-ivory";
  return "ev-paper";
}

/** A soft polka band behind the top of Joyful pages; nothing for the others. */
export function TemplateTopDecor({ templateId }: { templateId: TemplateId }) {
  if (templateId !== "joyful") return null;
  return <div aria-hidden className="ev-dots pointer-events-none absolute inset-x-0 top-0 h-80 [mask-image:linear-gradient(to_bottom,black,transparent)]" />;
}

const PRINTS = { botanical: botanicalPrint, modern: modernPrint, joyful: joyfulPrint } as const;
const TILTS = ["@xl:-rotate-[1.4deg]", "@xl:rotate-[1deg]", "@xl:rotate-[1.8deg]", "@xl:-rotate-[0.8deg]"];
const TAPE = ["var(--ev-c2)", "var(--ev-c3)", "var(--ev-c4)", "var(--ev-c5)"];

/**
 * One guest photo in the template's gallery style: a mounted print
 * (Botanical), an indexed plate (Modern) or a taped instant print (Joyful).
 * `action` sits beside the guest name (e.g. the heart button).
 */
export function TemplatePrint({
  templateId,
  image,
  caption,
  guestName,
  index = 0,
  priority,
  sizes = "(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw",
  highlighted,
  action,
  wrap,
}: {
  templateId: TemplateId;
  image: ImageAsset;
  caption: string;
  guestName?: string;
  index?: number;
  priority?: boolean;
  sizes?: string;
  highlighted?: boolean;
  action?: ReactNode;
  /** Wraps the photo and caption, e.g. in a button that opens the photo. */
  wrap?: (children: ReactNode) => ReactNode;
}) {
  const p = PRINTS[templateId];
  const ring = highlighted ? "ring-2 ring-rosewood ring-offset-4 ring-offset-ivory" : "";
  const body = (
    <>
      {templateId === "modern" && (
        <span className="mb-2 flex items-center gap-3 text-[0.62rem] font-medium uppercase tracking-[0.26em] text-muted">
          {String(index + 1).padStart(2, "0")}
          <span aria-hidden className="h-px flex-1 bg-line" />
        </span>
      )}
      <div className={`relative overflow-hidden ${p.frame}`}>
        <MemoryImage image={image} priority={priority} sizes={sizes} imageClassName="transition-transform duration-700 group-hover:scale-[1.02]" />
      </div>
      <p className={`line-clamp-4 pt-3.5 ${templateId === "modern" ? "" : "px-1.5"} ${p.caption}`}>{templateId === "modern" ? caption : <>&ldquo;{caption}&rdquo;</>}</p>
    </>
  );
  return (
    <article className={`group relative ${p.card} ${templateId === "joyful" ? `transition-transform duration-500 hover:rotate-0 ${TILTS[index % TILTS.length]}` : ""} ${ring}`}>
      {templateId === "joyful" && (
        <span aria-hidden className="absolute -top-2.5 left-1/2 z-10 h-5 w-16 -translate-x-1/2 -rotate-3 opacity-80" style={{ background: TAPE[index % TAPE.length] }} />
      )}
      {wrap ? wrap(body) : body}
      <div className={`flex items-center justify-between gap-3 pt-2.5 ${templateId === "modern" ? "" : "px-1.5"}`}>
        <p className={`min-w-0 truncate ${p.name}`}>{guestName ?? "A guest"}</p>
        {action}
      </div>
    </article>
  );
}
