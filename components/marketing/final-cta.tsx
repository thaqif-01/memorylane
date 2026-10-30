import { EvermoryEmblem } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="border-t border-line bg-paper">
      <div className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-8 lg:py-32">
        <EvermoryEmblem className="mx-auto size-12 text-wine" />
        <h2 id="final-cta-title" className="mt-6 font-serif text-[2.2rem] leading-[1.15] sm:text-[3rem]">
          Your day. Their moments. <em className="text-wine">Your memories.</em>
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink">
          Evermory is a digital guestbook that brings people together through photos, messages and memories. Let
          guests capture special moments, share heartfelt wishes and create a beautiful collection that you can keep
          forever.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/admin/login" size="lg">
            Create Your Wedding Guestbook
          </ButtonLink>
          <ButtonLink href="/event/demo" size="lg" variant="secondary">
            Explore Sample Wedding
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
