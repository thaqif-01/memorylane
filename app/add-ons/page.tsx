import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AddOnsSection } from "@/components/marketing/add-ons";
import { getAddOn, type AddOnId } from "@/lib/add-ons";
import { rm } from "@/lib/pricing";

const price = (id: AddOnId) => rm(getAddOn(id).price ?? 0);

export const metadata: Metadata = {
  title: "Add-ons",
  description:
    `Physical QR Cards (${price("qr-cards")}, included with Memories and Signature), Custom Design (${price("custom-design")}, included with Signature) and Digital Invitation with RSVP / Wish (${price("invitation-rsvp")}, included with Signature).`,
};

export default function AddOnsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-ivory">
        <div className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-8 lg:pt-20">
          <AddOnsSection headingLevel={1} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
