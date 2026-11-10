import { ArrowRight, Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BrowserFrame, PhoneFrame } from "@/components/marketing/device-frames";
import { ButtonLink } from "@/components/ui/button";
import { previewImages } from "@/lib/image-assets";
import { DEMO_CREDENTIALS, DEMO_EVENT } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Demo",
  description: "Try Evermory as a guest or as an organiser, using a sample event. No sign-up needed.",
};

const GUEST_STEPS = [
  { label: "Open the invitation", href: "/event/demo" },
  { label: "Share a photo", href: "/event/demo/upload" },
  { label: "Browse the gallery", href: "/event/demo/album" },
];

function StepLinks({ steps, tone }: { steps: { label: string; href: string }[]; tone: "dark" | "light" }) {
  return (
    <ol className={`mt-6 border-t ${tone === "light" ? "border-champagne/30" : "border-line"}`}>
      {steps.map((s, i) => (
        <li key={s.href} className={`border-b ${tone === "light" ? "border-champagne/30" : "border-line"}`}>
          <Link
            href={s.href}
            className={`group flex min-h-13 items-center gap-4 font-semibold ${tone === "light" ? "text-ivory" : "text-burgundy"}`}
          >
            <span className={`text-sm tabular-nums ${tone === "light" ? "text-champagne" : "text-rosewood"}`}>0{i + 1}</span>
            {s.label}
            <ArrowRight className="ml-auto size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} aria-hidden />
          </Link>
        </li>
      ))}
    </ol>
  );
}

export default function DemoPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-ivory">
        <section className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-8 sm:pt-16">
          <h1 className="hero-in font-serif text-[2.5rem] leading-[1.06] sm:text-[3.6rem]">
            Try Evermory. <em className="italic text-rosewood">Both sides.</em>
          </h1>
          <p className="hero-in mt-4 max-w-xl text-lg text-muted" style={{ "--d": "100ms" } as React.CSSProperties}>
            One sample event, {DEMO_EVENT.name}. Be a guest, then see the same memories as the organiser.
          </p>
          <p className="hero-in mt-5 inline-flex items-start gap-2 text-sm text-muted" style={{ "--d": "160ms" } as React.CSSProperties}>
            <Info className="mt-0.5 size-4 shrink-0 text-rosewood" strokeWidth={1.5} aria-hidden />
            This is a demo. Photos you add stay in this browser and are never uploaded.
          </p>
        </section>

        <section aria-label="Choose a demo" className="mx-auto max-w-7xl px-4 pb-20 sm:px-8 lg:pb-28">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
            {/* Guest */}
            <article aria-labelledby="guest-demo" className="grid gap-8 border border-line bg-cream p-6 sm:grid-cols-[1fr_11rem] sm:p-8 lg:grid-cols-[1fr_12rem]">
              <div className="flex flex-col">
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.22em] text-rosewood">No login needed</p>
                <h2 id="guest-demo" className="mt-2 font-serif text-[1.9rem] leading-tight">As a guest</h2>
                <StepLinks steps={GUEST_STEPS} tone="dark" />
                <ButtonLink href="/event/demo" size="lg" className="mt-8 self-start">
                  Start as a guest
                </ButtonLink>
              </div>
              <PhoneFrame image={previewImages.invitation} className="mx-auto w-44 self-start sm:w-full" sizes="12rem" />
            </article>

            {/* Organiser */}
            <article aria-labelledby="organiser-demo" className="flex flex-col bg-burgundy p-6 text-ivory sm:p-8">
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.22em] text-champagne">Demo sign-in</p>
              <h2 id="organiser-demo" className="mt-2 font-serif text-[1.9rem] leading-tight text-ivory">As the organiser</h2>
              <BrowserFrame image={previewImages.dashboard} className="mt-6" sizes="(min-width: 1024px) 34rem, 92vw" />
              <dl className="mt-6 grid grid-cols-[5.5rem_1fr] gap-y-2 text-[0.95rem]">
                <dt className="text-ivory/75">Email</dt>
                <dd className="break-all font-mono text-white">{DEMO_CREDENTIALS.email}</dd>
                <dt className="text-ivory/75">Password</dt>
                <dd className="font-mono text-white">{DEMO_CREDENTIALS.password}</dd>
              </dl>
              <ButtonLink href="/admin/login" size="lg" variant="light" className="mt-8 self-start">
                Open organiser demo
              </ButtonLink>
            </article>
          </div>

          <p className="mt-10">
            <Link href="/themes" className="inline-flex min-h-11 items-center gap-2 font-semibold text-burgundy underline-offset-4 hover:underline">
              Preview the three templates <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden />
            </Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
