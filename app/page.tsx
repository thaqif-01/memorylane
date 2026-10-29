import { DemoStrip } from "@/components/layout/demo-strip";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { FinalCta } from "@/components/marketing/final-cta";
import { ForHosts } from "@/components/marketing/for-hosts";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Occasions } from "@/components/marketing/occasions";
import { SampleAlbumPreview } from "@/components/marketing/sample-album-preview";

export default function HomePage() {
  return (
    <>
      <DemoStrip />
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <Occasions />
        <SampleAlbumPreview />
        <ForHosts />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
