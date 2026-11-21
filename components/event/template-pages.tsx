import { ArrowLeft, Camera, Heart, ImagePlus } from "lucide-react";
import type { TemplateId } from "@/lib/event-design";
import type { SampleEvent } from "@/lib/event-design";
import { formatEventDate } from "@/lib/format";
import { EventInvitation } from "./templates";
import { backdropClass, TemplatePageHeader, TemplatePrint, TemplateTopDecor } from "./templates";
import { pageHeight } from "./templates/shared";
import { templateClasses } from "./theme-scope";

// Sample renderings of a template's three guest pages, with demo content.
// The upload and gallery pages use the same header and print components as
// the real pages (/event/demo/upload and /event/demo/album); only the form
// and the photos are static. Render inside a ThemeScope.

function SampleBar({ back }: { back: string }) {
  return (
    <div className="relative border-b border-line bg-ivory/90">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-5">
        <span className="inline-flex items-center gap-2 text-sm text-ink">
          <ArrowLeft className="size-4" aria-hidden /> {back}
        </span>
        <span className="rounded-full bg-petal px-2.5 py-1 text-xs font-semibold text-rosewood">Sample</span>
      </div>
    </div>
  );
}

/** A static frame choice on the sample upload page (the real picker draws the guest's photo). */
function FrameTile({ name, selected = false, children }: { name: string; selected?: boolean; children: React.ReactNode }) {
  return (
    <span className={`flex flex-col items-center gap-1 rounded-xl p-1 ${selected ? "bg-card ring-2 ring-rosewood" : ""}`}>
      <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-lg bg-petal/40">{children}</span>
      <span className="text-center text-[0.7rem] font-semibold leading-tight text-ink">{name}</span>
    </span>
  );
}

export function InvitationPagePreview({ templateId, sample, frame }: { templateId: TemplateId; sample: SampleEvent; frame?: boolean }) {
  return <EventInvitation templateId={templateId} category={sample.category} content={sample} uploadHref="#upload" albumHref="#gallery" badge="Sample design" frame={frame} />;
}

export function UploadPagePreview({ templateId, sample, frame }: { templateId: TemplateId; sample: SampleEvent; frame?: boolean }) {
  const c = templateClasses(templateId);
  const field = "mt-2 block w-full rounded-xl border border-line bg-card px-4 py-3 text-base text-muted";
  return (
    <div className={`relative ${pageHeight(frame)} ${backdropClass(templateId)}`}>
      <TemplateTopDecor templateId={templateId} />
      <SampleBar back="Back to invitation" />
      <main className="relative mx-auto max-w-2xl overflow-x-clip px-5 pb-16 pt-10">
        <TemplatePageHeader templateId={templateId} eyebrow={sample.hosts} title="Share your memory" meta={formatEventDate(sample.date)} />
        <div className="mt-9 space-y-5" aria-hidden>
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-card px-4 py-10 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-full bg-petal text-rosewood">
              <ImagePlus className="size-6" />
            </span>
            <p className="font-display mt-2 text-xl text-burgundy">Add a photo from today</p>
            <p className="text-sm text-muted">Choose from your gallery or take one now</p>
          </div>
          <div>
            <p className="font-semibold text-ink">Choose a frame</p>
            <div className="mt-2 grid grid-cols-4 gap-2">
              <FrameTile name="Original" selected>
                <span className="absolute inset-[12%] rounded-sm bg-gradient-to-br from-petal to-champagne" />
              </FrameTile>
              <FrameTile name="Rose Arch">
                <span className="absolute inset-0 bg-[#fbf7f2]" />
                <span className="absolute inset-x-[15%] bottom-[16%] top-[9%] rounded-t-full bg-gradient-to-br from-petal to-champagne" />
                {/* eslint-disable-next-line @next/next/no-img-element -- small static frame artwork */}
                <img src="/images/frames/rose-arch.webp" alt="" className="absolute inset-0 size-full object-fill" />
              </FrameTile>
              <FrameTile name="Gold Flourish">
                <span className="absolute inset-0 bg-[#fbf7ef]" />
                <span className="absolute inset-[13%] bg-gradient-to-br from-petal to-champagne" />
                <span className="absolute inset-[10%] border-2 border-double border-[#c8963c]" />
              </FrameTile>
              <FrameTile name="Polaroid">
                <span className="absolute inset-[6%] bottom-[4%] bg-white shadow-sm" />
                <span className="absolute inset-x-[13%] bottom-[24%] top-[11%] bg-gradient-to-br from-petal to-champagne" />
                <Heart className="absolute bottom-[9%] right-[16%] size-2.5 text-[#8d8d8b]" />
              </FrameTile>
            </div>
          </div>
          <div>
            <p className="font-semibold text-ink">Your name</p>
            <span className={field}>e.g. Auntie Rosmah</span>
          </div>
          <div>
            <p className="font-semibold text-ink">Your message</p>
            <span className={`${field} h-28`}>Write a wish or a caption</span>
          </div>
          <span className={`flex h-13 items-center justify-center gap-2 font-semibold ${c.primaryButton}`}>
            <Camera className="size-5" /> Share memory
          </span>
        </div>
        <p className="mt-6 text-center text-sm text-muted">Sample page. The working upload is in the full demo.</p>
      </main>
    </div>
  );
}

export function GalleryPagePreview({ templateId, sample, frame }: { templateId: TemplateId; sample: SampleEvent; frame?: boolean }) {
  const modern = templateId === "modern";
  const columns = [sample.samples.filter((_, i) => i % 2 === 0), sample.samples.filter((_, i) => i % 2 === 1)];
  return (
    <div className={`relative ${pageHeight(frame)} ${backdropClass(templateId)}`}>
      <TemplateTopDecor templateId={templateId} />
      <SampleBar back="Invitation" />
      <main className="relative mx-auto max-w-5xl overflow-x-clip px-4 pb-16 pt-10 @xl:px-8">
        <TemplatePageHeader templateId={templateId} eyebrow="The shared album" title={sample.name} meta={`${formatEventDate(sample.date)} · ${sample.venue}`} />
        <p className={`mt-6 text-ink ${modern ? "mx-auto max-w-5xl" : "text-center"}`}>
          <span className="font-display text-3xl tabular-nums text-burgundy">{sample.samples.length}</span> memories from {sample.samples.length} guests
        </p>
        {/* Two columns on a phone so a preview shows several prints; three on wide screens. */}
        <ul className="mt-9 grid grid-cols-2 gap-x-3 gap-y-6 @3xl:hidden">
          {columns.map((column, ci) => (
            <li key={ci} className={`flex flex-col gap-6 ${ci === 1 ? "pt-8" : ""}`}>
              {column.map((s, i) => (
                <TemplatePrint
                  key={s.image.src}
                  templateId={templateId}
                  image={{ ...s.image, width: 4, height: i % 2 === ci % 2 ? 5 : 4 }}
                  caption={s.caption}
                  guestName={s.guestName}
                  index={i * 2 + ci}
                  sizes="180px"
                  action={<Heart className="size-4 text-rosewood" aria-hidden />}
                />
              ))}
            </li>
          ))}
        </ul>
        <ul className="mt-12 hidden grid-cols-3 gap-8 @3xl:grid">
          {sample.samples.map((s, i) => (
            <li key={s.image.src} className={i % 3 === 1 ? "pt-10" : ""}>
              <TemplatePrint
                templateId={templateId}
                image={{ ...s.image, width: 4, height: i % 2 ? 4 : 5 }}
                caption={s.caption}
                guestName={s.guestName}
                index={i}
                sizes="(min-width: 1024px) 22rem, 30vw"
                action={<Heart className="size-4 text-rosewood" aria-hidden />}
              />
            </li>
          ))}
        </ul>
        <p className="mt-10 text-center text-sm text-muted">Sample photos and messages.</p>
      </main>
    </div>
  );
}
