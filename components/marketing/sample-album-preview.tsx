import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { SEED_MEMORIES } from "@/lib/mock-data";
import { SectionHeading } from "./section-heading";

const PREVIEW_IDS = ["m01", "m04", "m11", "m08", "m13", "m15"];

export function SampleAlbumPreview() {
  const memories = PREVIEW_IDS.map((id) => SEED_MEMORIES.find((m) => m.id === id)!).filter(Boolean);

  return (
    <section id="sample-album" aria-labelledby="sample-album-title" className="bg-ivory">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading id="sample-album-title" eyebrow="Sample album" title={<>Aisyah &amp; Daniel, <span className="italic">through their guests&apos; eyes.</span></>}>
            Sixteen guests, one evening in the garden. Here are a few of the memories they left behind.
          </SectionHeading>
          <ButtonLink href="/event/demo/album" variant="secondary" className="self-start md:self-auto">
            Open the full album <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>

        <ul className="mt-14 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {memories.map((memory) => (
            <li key={memory.id} className="mb-5 break-inside-avoid">
              <Link
                href="/event/demo/album"
                className="group block overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-soft"
              >
                <div className="relative overflow-hidden bg-sand" style={{ aspectRatio: `${memory.image.width} / ${memory.image.height}` }}>
                  <Image
                    src={memory.image.src}
                    alt={memory.image.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5">
                  <p className="font-serif text-lg italic leading-snug text-charcoal">&ldquo;{memory.caption}&rdquo;</p>
                  <p className="mt-3 text-xs uppercase tracking-[0.16em] text-muted">{memory.guestName ?? "A guest"}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
