import type { TemplateId } from "@/lib/event-design";
import type { EventCategory } from "@/lib/types";
import { LivePhone } from "./live-phone";
import { EventInvitation, type InvitationContent } from "./templates";
import { ThemeScope } from "./theme-scope";

/**
 * The real invitation page in a given template and palette, shown on a phone.
 * Used by the order form and the organiser dashboard so their previews are
 * exactly what guests will see.
 */
export function InvitationPhonePreview({
  templateId,
  paletteId,
  category,
  content,
  width = 250,
  className = "",
}: {
  templateId: TemplateId;
  paletteId: string;
  category: EventCategory;
  content: InvitationContent;
  width?: number;
  className?: string;
}) {
  return (
    <LivePhone width={width} label={`Preview of the invitation page for ${content.name || "your event"}`} className={className}>
      <ThemeScope templateId={templateId} paletteId={paletteId}>
        <EventInvitation templateId={templateId} category={category} content={content} uploadHref="#" albumHref="#" badge="Preview" frame />
      </ThemeScope>
    </LivePhone>
  );
}
