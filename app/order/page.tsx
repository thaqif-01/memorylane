import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { OrderForm } from "@/components/order/order-form";

export const metadata: Metadata = {
  title: "Book Your Guestbook",
  description: "Send a booking request for an Evermory digital guestbook: choose Essential, Memories or Signature and a ready-made or custom design.",
};

export default function OrderPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-ivory">
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-8 sm:pt-14">
          {/* The form reads ?package= from the URL, so it renders in the browser. */}
          <Suspense fallback={<OrderFormFallback />}>
            <OrderForm />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function OrderFormFallback() {
  return (
    <div aria-busy className="animate-pulse">
      <div className="h-4 w-32 bg-line" />
      <div className="mt-4 h-12 w-3/4 max-w-xl bg-line" />
      <div className="mt-10 h-1 w-full bg-line" />
      <div className="mt-10 max-w-2xl space-y-6">
        <div className="h-12 bg-paper" />
        <div className="h-12 bg-paper" />
        <div className="h-12 bg-paper" />
      </div>
    </div>
  );
}
