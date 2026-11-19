import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { FaqPage } from "@/components/marketing/faq";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Questions, answered: how Evermory works, packages and templates, uploads and the gallery, QR cards and delivery, access, add-ons and booking.",
};

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-ivory">
        <FaqPage />
      </main>
      <SiteFooter />
    </>
  );
}
