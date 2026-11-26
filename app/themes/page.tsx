import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { TemplateGrid } from "@/components/marketing/template-grid";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { getAddOn } from "@/lib/add-ons";
import { rm } from "@/lib/pricing";

const CUSTOM_DESIGN_PRICE = rm(getAddOn("custom-design").price ?? 0);

export const metadata: Metadata = {
  title: "Templates",
  description:
    `Botanical, Modern and Joyful: three general-purpose templates, each with five curated color palettes. Any template suits any event. Custom Design available from ${CUSTOM_DESIGN_PRICE}, free with Signature.`,
};

export default function ThemesPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-ivory">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-24">
          <div className="max-w-3xl">
            <h1 className="hero-in font-serif text-[2.3rem] leading-[1.08] sm:text-[3.2rem]">
              Three signature styles. Fifteen color combinations. <em className="italic text-rosewood">Your event, your way.</em>
            </h1>
            <p className="hero-in mt-4 text-lg text-muted" style={{ "--d": "100ms" } as React.CSSProperties}>
              Choose your favorite style and make it yours with five curated color palettes. Weddings, birthdays, anniversaries, corporate events and
              family celebrations can use any template.
            </p>
          </div>
          <div className="mt-12 lg:mt-14">
            <TemplateGrid />
          </div>
          <p className="mt-14 border-t border-line pt-8 text-ink">
            Want something of your own? <strong className="font-semibold text-burgundy">Custom Design</strong> is {CUSTOM_DESIGN_PRICE} with Essential or Memories, and
            free with Signature.{" "}
            <Link href="/add-ons#addon-custom-design" className="inline-flex items-center gap-1 font-semibold text-burgundy underline underline-offset-4">
              How Custom Design works <ArrowRight className="size-4" aria-hidden />
            </Link>
          </p>
        </div>
      </main>
      <SiteFooter />
      <RevealOnScroll />
    </>
  );
}
