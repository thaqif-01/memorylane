import Image from "next/image";
import Link from "next/link";
import { Botanical } from "@/components/ui/botanical";
import { ButtonLink } from "@/components/ui/button";
import { SEED_MEMORIES } from "@/lib/mock-data";
import type { Memory } from "@/lib/types";

// A curated scrapbook spread: three staggered columns of mounted prints, each
// tilted slightly as if placed by hand. Photos stay the focus; the mats and
// tilt only frame them.
const COLUMNS: { ids: string[]; offset: string; tilts: string[] }[] = [
  { ids: ["m01", "m04"], offset: "", tilts: ["md:-rotate-[1.5deg]", "md:rotate-[1deg]"] },
  { ids: ["m11", "m15"], offset: "md:pt-20", tilts: ["md:rotate-[1.2deg]", "md:-rotate-[1deg]"] },
  { ids: ["m13", "m08"], offset: "md:pt-8", tilts: ["md:-rotate-[0.8deg]", "md:rotate-[1.4deg]"] },
];

function Print({ memory, tilt }: { memory: Memory; tilt: string }) {
  return (
    <Link href="/event/demo/album" className={`group block bg-card p-2.5 pb-4 shadow-soft transition-transform duration-500 hover:rotate-0 ${tilt}`}>
      <div className="relative overflow-hidden bg-champagne" style={{ aspectRatio: `${memory.image.width} / ${memory.image.height}` }}>
        <Image
          src={memory.image.src}
          alt={memory.image.alt}
          fill
          sizes="(min-width: 768px) 30vw, 92vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
      </div>
      <p className="px-2 pt-4 font-serif text-lg italic leading-snug text-burgundy">&ldquo;{memory.caption}&rdquo;</p>
      <p className="px-2 pt-2 text-xs uppercase tracking-[0.16em] text-muted">{memory.guestName ?? "A guest"}</p>
    </Link>
  );
}

export function SampleAlbumPreview() {
  const byId = (id: string) => SEED_MEMORIES.find((m) => m.id === id);

  return (
    <section
      id="sample-album"
      aria-labelledby="sample-album-title"
      className="relative rounded-t-[50%_3rem] bg-blush sm:rounded-t-[50%_5rem]"
    >
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-20 sm:px-8 lg:pb-32 lg:pt-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-serif text-lg italic text-rosewood">Sample album</p>
          <h2 id="sample-album-title" className="mt-2 font-serif text-[2.2rem] leading-[1.15] sm:text-[2.9rem]">
            Aisyah &amp; Daniel, <em className="text-rosewood">through their guests&apos; eyes.</em>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ink">
            One evening at Laman Seri Garden Hall. A few of the memories their guests left behind.
          </p>
          <Botanical name="roseSprigDivider" className="mx-auto mt-8 w-44 text-rosewood/60" />
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3 md:gap-7 lg:gap-10">
          {COLUMNS.map((column, c) => (
            <ul key={c} className={`flex flex-col gap-8 lg:gap-10 ${column.offset}`}>
              {column.ids.map((id, i) => {
                const memory = byId(id);
                return memory ? (
                  <li key={id}>
                    <Print memory={memory} tilt={column.tilts[i]} />
                  </li>
                ) : null;
              })}
            </ul>
          ))}
        </div>

        <div className="mt-16 text-center">
          <ButtonLink href="/event/demo/album" variant="secondary">
            Open the full album
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
