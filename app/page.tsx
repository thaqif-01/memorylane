import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { DemoInvite } from "@/components/marketing/demo-invite";
import { Faq } from "@/components/marketing/faq";
import { FinalCta } from "@/components/marketing/final-cta";
import { ForHosts } from "@/components/marketing/for-hosts";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Occasions } from "@/components/marketing/occasions";
import { Pricing } from "@/components/marketing/pricing";
import { Templates } from "@/components/marketing/templates";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <Occasions />
        <ForHosts />
        <Templates />
        <DemoInvite />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
