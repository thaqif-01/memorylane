import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { brandingImages } from "@/lib/image-assets";

export function FinalCta() {
  const image = brandingImages.finalCtaTablescape;
  return (
    <section aria-labelledby="final-cta-title" className="relative isolate overflow-hidden bg-charcoal">
      <Image src={image.src} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-70" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-charcoal via-charcoal/60 to-charcoal/30" />
      <div className="mx-auto max-w-3xl px-5 py-28 text-center sm:px-8 lg:py-36">
        <h2 id="final-cta-title" className="font-serif text-4xl leading-[1.1] text-ivory sm:text-[3.4rem]">
          Your guests are already taking the photos.
          <span className="mt-1 block italic text-champagne-soft">Give them somewhere beautiful to put them.</span>
        </h2>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/event/demo" variant="light" size="lg">
            Explore the Experience <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
          <Link
            href="/themes"
            className={buttonClasses({ size: "lg", variant: "ghost", className: "border border-ivory/30 text-ivory hover:bg-ivory/10" })}
          >
            See theme previews
          </Link>
        </div>
      </div>
    </section>
  );
}
