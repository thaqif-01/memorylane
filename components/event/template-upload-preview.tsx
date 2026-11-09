import { ArrowRight, Camera, ImagePlus } from "lucide-react";
import Link from "next/link";
import type { EventTheme } from "@/lib/themes";

// A non-working rendition of the guest upload page in a template's styling.
// The real, interactive upload lives in the sample event (/event/demo/upload).
export function TemplateUploadPreview({ theme }: { theme: EventTheme }) {
  const c = theme.classes;
  const field = `mt-2 block w-full border bg-transparent px-4 py-3 text-base ${c.rule} rounded-lg`;
  return (
    <div className={`mx-auto max-w-md px-5 py-8 sm:px-8 ${c.radius} ${c.surface}`}>
      <p className={`text-center text-sm ${c.eyebrow}`}>{theme.preview.name}</p>
      <h3 className={`mt-1 text-center text-[1.9rem] leading-tight ${c.heading}`}>Share a memory</h3>
      <div
        aria-hidden
        className={`mt-6 flex flex-col items-center justify-center gap-2 border-2 border-dashed px-4 py-9 text-center ${c.rule} ${c.radius}`}
      >
        <ImagePlus className={`size-7 ${c.accent}`} />
        <p className="font-bold">Add photos or videos</p>
        <p className={`text-sm ${c.muted}`}>Choose from your gallery or take one now</p>
      </div>
      <div aria-hidden className="mt-5 space-y-4 text-left">
        <div>
          <p className="font-bold">Your name</p>
          <span className={`${field} ${c.muted}`}>e.g. Auntie Rosmah</span>
        </div>
        <div>
          <p className="font-bold">Your message</p>
          <span className={`${field} h-24 ${c.muted}`}>Write a wish or a caption</span>
        </div>
      </div>
      <span aria-hidden className={`mt-6 flex h-13 items-center justify-center gap-2 text-base font-bold ${c.primaryButton}`}>
        <Camera className="size-5" /> Share memory
      </span>
      <p className={`mt-5 text-center text-sm ${c.muted}`}>
        Design preview only.{" "}
        <Link href="/event/demo/upload" className="inline-flex items-center gap-1 font-bold underline underline-offset-4">
          Try the working upload <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </p>
    </div>
  );
}
