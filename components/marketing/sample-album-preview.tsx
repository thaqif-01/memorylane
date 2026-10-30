import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { SEED_MEMORIES } from "@/lib/mock-data";
import { SectionHeading } from "./section-heading";

const PREVIEW_IDS = ["m01", "m04", "m11", "m08", "m13", "m15"];

export function SampleAlbumPreview() {
  const memories = PREVIEW_IDS.map((id) => SEED_MEMORIES.find((m) => m.id === id)).filter((m) => m !== undefined);

  return (
    <section id="sample-album" aria-labelledby="sample-album-title" className="bg-cream">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="sample-album-title"
            eyebrow="Sample album"
            title={
              <>
                Aisyah &amp; Daniel, <em className="text-wine">through their guests&apos; eyes.</em>
              </>
            }
          >
            One evening at Laman Seri Garden Hall. Here are a few of the memories their guests left behind.
          </SectionHeading>
          <ButtonLink href="/event/demo/album" variant="secondary" className="self-start md:self-auto">
            Open the full album
          </ButtonLink>
        </div>

        <ul className="mt-14 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {memories.map((memory) => (
            <li key={memory.id} className="mb-5 break-inside-avoid">
              <Link href="/event/demo/album" className="group block overflow-hidden rounded-2xl bg-card transition-shadow hover:shadow-soft">
                <div className="relative overflow-hidden bg-sand" style={{ aspectRatio: `${memory.image.width} / ${memory.image.height}` }}>
                  <Image
                    src={memory.image.src}
                    alt={memory.image.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="p-5">
                  <p className="font-serif text-lg italic leading-snug text-burgundy">&ldquo;{memory.caption}&rdquo;</p>
                  <p className="mt-3 text-sm font-bold text-muted">{memory.guestName ?? "A guest"}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
