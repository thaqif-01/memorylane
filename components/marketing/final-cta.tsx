import { Botanical } from "@/components/ui/botanical";
import { ButtonLink } from "@/components/ui/button";

// Burgundy closing spread. It flows straight into the burgundy footer, so the
// page ends on one rich colour, framed by cream roses in opposite corners.
export function FinalCta() {
  return (
    <section
      aria-labelledby="final-cta-title"
      className="relative overflow-hidden rounded-t-[50%_3rem] bg-burgundy text-cream sm:rounded-t-[50%_5rem]"
    >
      <Botanical name="roseCornerSpray" className="absolute -left-16 top-6 w-64 text-cream/45 sm:w-80" />
      <Botanical name="roseCornerSpray" flip="xy" className="absolute -bottom-10 -right-16 w-64 text-cream/40 sm:w-80" />
      <div className="relative mx-auto max-w-3xl px-5 pb-24 pt-28 text-center sm:px-8 lg:pb-28 lg:pt-36">
        <Botanical name="roseSprigDivider" className="mx-auto w-48 text-cream/70" />
        <h2 id="final-cta-title" className="mt-8 font-serif text-[2.3rem] leading-[1.12] text-cream sm:text-[3.2rem]">
          Your day. Their moments. <em className="text-cream/85">Your memories.</em>
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-cream/85">
          Evermory is a digital guestbook that brings people together through photos, messages and memories. Let
          guests capture special moments, share heartfelt wishes and create a beautiful collection that you can keep
          forever.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/admin/login" size="lg" variant="light">
            Create Your Wedding Guestbook
          </ButtonLink>
          <ButtonLink href="/event/demo" size="lg" variant="outlineLight">
            Explore Sample Wedding
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
