import { EvermoryGrandEntrance } from "@/components/brand/grand-entrance";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { FaqInvite } from "@/components/marketing/faq-invite";
import { FinalCta } from "@/components/marketing/final-cta";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Occasions } from "@/components/marketing/occasions";
import { Showcase } from "@/components/marketing/showcase";
import { TemplatesAndPricing } from "@/components/marketing/templates";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import type { CSSProperties, ReactNode } from "react";

/** Skips rendering a section while it is off-screen (.cv-auto in globals.css). */
function Deferred({ height, children }: { height: string; children: ReactNode }) {
  return (
    <div className="cv-auto" style={{ "--cv-h": height } as CSSProperties}>
      {children}
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <EvermoryGrandEntrance />
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <Deferred height="800px">
          <HowItWorks />
        </Deferred>
        <Deferred height="1000px">
          <Occasions />
        </Deferred>
        <Deferred height="1000px">
          <Showcase />
        </Deferred>
        <Deferred height="9000px">
          <TemplatesAndPricing />
        </Deferred>
        <Deferred height="500px">
          <FaqInvite />
        </Deferred>
        <Deferred height="600px">
          <FinalCta />
        </Deferred>
      </main>
      <Deferred height="900px">
        <SiteFooter />
      </Deferred>
      <RevealOnScroll />
    </>
  );
}
