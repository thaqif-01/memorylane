import { Monogram } from "@/components/brand/monogram";
import { SIGNATURE } from "@/lib/pricing";
import { CustomDesignButton } from "./custom-design-request";

// 04 · Custom Creation: a design service, not a ready-made template, so it is
// shown as a designer's moodboard (swatches, fabric, a pinned note) rather
// than as an invitation preview.
export function CustomCreationMoodboard({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`relative overflow-hidden rounded-2xl bg-cream p-3 ${className}`}>
      <div className="relative flex h-full min-h-[25rem] flex-col border border-dashed border-champagne px-5 pb-6 pt-5">
        <span className="self-start rounded-full bg-burgundy px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-ivory">
          Personalised Design
        </span>

        {/* Pinned inspiration */}
        <div className="relative mx-auto mt-6 h-44 w-full max-w-[15rem]">
          <div
            className="absolute left-0 top-3 h-32 w-24 -rotate-6 shadow-soft"
            style={{
              background:
                "repeating-linear-gradient(45deg, #1f4a3c 0 6px, #2a5b4b 6px 12px), #1f4a3c",
            }}
          >
            <div className="absolute inset-2 border border-[#d9b96a]/70" />
          </div>
          <div className="absolute left-1/2 top-0 h-36 w-28 -translate-x-1/2 rotate-2 bg-white p-1.5 shadow-lift">
            <div className="h-full w-full bg-[radial-gradient(circle_at_30%_30%,#f3d9d3,#d9a5a0_55%,#b77c7c)]" />
          </div>
          <div className="absolute right-0 top-6 h-28 w-24 rotate-[8deg] bg-[#16233b] shadow-soft">
            <div className="absolute inset-x-3 top-1/2 h-px bg-[#c0c7d2]" />
          </div>
          <span className="absolute left-1/2 top-[-6px] size-3 -translate-x-1/2 rounded-full bg-rosewood shadow" />
        </div>

        {/* Palette chips */}
        <div className="mt-5 flex justify-center gap-2">
          {["#570d13", "#d9a5a0", "#f3e3da", "#c5aa85", "#1f4a3c"].map((c) => (
            <span key={c} className="size-6 rounded-full border border-black/10" style={{ background: c }} />
          ))}
        </div>

        <p className="mt-auto pt-5 text-center font-calligraphy text-[2.1rem] leading-none text-burgundy">your vision</p>
        <Monogram variant="mark" className="mx-auto mt-2 size-7 text-rosewood" />
      </div>
    </div>
  );
}

export function CustomCreationDetails({ tone = "light" }: { tone?: "light" | "dark" }) {
  const onDark = tone === "light";
  return (
    <>
      <div className="mt-7 flex items-baseline gap-3">
        <span className={`font-sans text-base font-semibold tabular-nums ${onDark ? "text-champagne" : "text-rosewood"}`}>04</span>
        <h3 className={`font-serif text-[1.75rem] leading-tight ${onDark ? "text-ivory" : "text-burgundy"}`}>Custom Creation</h3>
      </div>
      <p className={`mt-1.5 text-[0.78rem] font-semibold uppercase tracking-[0.2em] ${onDark ? "text-champagne" : "text-rosewood"}`}>
        Signature exclusive
      </p>
      <p className={`mt-3 leading-relaxed ${onDark ? "text-ivory/85" : "text-muted"}`}>
        Have something special in mind? Share your inspiration and let us create a personalised event guestbook design
        that matches your vision.
      </p>
      <p className={`mt-3 text-sm leading-relaxed ${onDark ? "text-ivory/80" : "text-muted"}`}>
        Free with the Signature package (RM{SIGNATURE.price}). Not included in Essential or Memories.
      </p>
      <div className={`mt-6 border-t pt-5 ${onDark ? "border-champagne/25" : "border-line"}`}>
        <CustomDesignButton variant={onDark ? "light" : "primary"} />
      </div>
    </>
  );
}
