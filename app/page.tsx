import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Faq } from "@/components/marketing/faq";
import { FinalCta } from "@/components/marketing/final-cta";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Occasions } from "@/components/marketing/occasions";
import { Showcase } from "@/components/marketing/showcase";
import { TemplatesAndPricing } from "@/components/marketing/templates";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <Occasions />
        <Showcase />
        <TemplatesAndPricing />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <RevealOnScroll />
    </>
  );
}
