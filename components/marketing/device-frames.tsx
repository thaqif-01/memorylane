import Image from "next/image";
import type { ImageAsset } from "@/lib/types";

// Thin device frames around real screenshots of the demo
// (lib/image-assets.ts → previewImages, captured by scripts/capture-previews.mjs).

export function PhoneFrame({ image, className = "", sizes = "16rem", priority = false }: { image: ImageAsset; className?: string; sizes?: string; priority?: boolean }) {
  return (
    <div className={`rounded-[2.1rem] bg-[#1b0a0d] p-[6px] shadow-lift ring-1 ring-black/10 ${className}`}>
      <div className="relative overflow-hidden rounded-[1.75rem] bg-cream" style={{ aspectRatio: `${image.width} / ${image.height}` }}>
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          loading={priority ? "eager" : undefined}
          fetchPriority={priority ? "high" : undefined}
          className="object-cover object-top"
        />
      </div>
    </div>
  );
}

export function BrowserFrame({ image, className = "", sizes = "48rem" }: { image: ImageAsset; className?: string; sizes?: string }) {
  return (
    <div className={`overflow-hidden rounded-lg bg-[#efe6d8] shadow-lift ring-1 ring-black/10 ${className}`}>
      <div aria-hidden className="flex h-7 items-center gap-1.5 px-3">
        <span className="size-2.5 rounded-full bg-[#d8c6ad]" />
        <span className="size-2.5 rounded-full bg-[#d8c6ad]" />
        <span className="size-2.5 rounded-full bg-[#d8c6ad]" />
      </div>
      <div className="relative bg-cream" style={{ aspectRatio: `${image.width} / ${image.height}` }}>
        <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover object-top" />
      </div>
    </div>
  );
}
