import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CustomCreationBand, TemplateGrid } from "@/components/marketing/template-grid";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";

export const metadata: Metadata = {
  title: "Templates",
  description:
    "Botanical Elegance, Modern Signature and Joyful Moments, plus Custom Creation: a personalised guestbook design included with Signature.",
};

export default function ThemesPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-ivory">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-24">
          <div className="max-w-2xl">
            <h1 className="hero-in font-serif text-[2.3rem] leading-[1.08] sm:text-[3.2rem]">
              Three designs. <em className="italic text-rosewood">Or your own.</em>
            </h1>
            <p className="hero-in mt-4 text-lg text-muted" style={{ "--d": "100ms" } as React.CSSProperties}>
              Open a template to see its invitation, upload page and gallery.
            </p>
          </div>
          <div className="mt-12 lg:mt-14">
            <TemplateGrid />
          </div>
          <div className="mt-10">
            <CustomCreationBand />
          </div>
        </div>
      </main>
      <SiteFooter />
      <RevealOnScroll />
    </>
  );
}
