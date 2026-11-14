import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { RsvpDemo } from "@/components/marketing/add-on-demos";
import { PhoneGuestbookIllustration, QrCardPreview } from "@/components/marketing/add-on-visuals";
import { AddOnsSection } from "@/components/marketing/add-ons";

export const metadata: Metadata = {
  title: "Add-ons",
  description:
    "Physical QR Cards (RM30, included with Memories and Signature), Custom Design (RM49, free with Signature), Audio Guestbook and Digital Invitation & RSVP.",
};

export default function AddOnsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-ivory">
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-8 lg:pt-24">
          <AddOnsSection headingLevel={1} />

          <section aria-labelledby="closer-title" className="mt-24 border-t border-line pt-16">
            <h2 id="closer-title" className="font-serif text-[2rem] leading-tight sm:text-[2.4rem]">
              A closer look
            </h2>
            <p className="mt-2 max-w-xl text-muted">Samples only. Your cards and invitation carry your own event details once your booking is confirmed.</p>

            <div className="mt-10 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
              <figure>
                <RsvpDemo />
                <figcaption className="mt-4 text-center text-sm text-muted">
                  Digital Invitation &amp; RSVP: try the guest side. Demo only, nothing is sent or stored.
                </figcaption>
              </figure>
              <div className="grid gap-12 sm:grid-cols-[auto_1fr] sm:items-end lg:grid-cols-1">
                <figure className="flex flex-col items-center">
                  <QrCardPreview />
                  <p className="mt-2 max-w-[14rem] text-center text-sm text-muted">Physical QR Cards: A7, for the tables.</p>
                </figure>
                <figure>
                  <PhoneGuestbookIllustration className="w-full" />
                  <figcaption className="mt-2 text-sm text-muted">Audio Guestbook (illustration): guests pick up the phone and leave a voice message.</figcaption>
                </figure>
              </div>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
