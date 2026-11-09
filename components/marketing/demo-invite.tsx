import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Eyebrow } from "@/components/brand/flourish";
import { ButtonLink } from "@/components/ui/button";

const PATHS = [
  {
    label: "As a guest",
    title: "Experience Evermory as an event guest.",
    body: "Open the sample invitation, share a photo with a message and explore the shared gallery. No login.",
    href: "/event/demo",
    cta: "Start as a guest",
  },
  {
    label: "As an organiser",
    title: "Explore how organisers manage their memories.",
    body: "Sign in with the demo details to see the dashboard, QR code and downloads for the same sample event.",
    href: "/admin/login",
    cta: "Open organiser demo",
  },
];

// Homepage invitation to the demo: two clearly different ways in.
export function DemoInvite() {
  return (
    <section id="demo" aria-labelledby="demo-title" className="scroll-mt-16 bg-wine text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <Eyebrow tone="light">Try it now</Eyebrow>
            <h2 id="demo-title" className="mt-5 font-serif text-[2.2rem] leading-[1.1] text-ivory sm:text-[3rem]">
              See both sides of the guestbook.
            </h2>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-ivory/85 lg:col-span-5 lg:col-start-8">
            One sample event, two experiences. The demo runs in your browser with sample memories.
          </p>
        </div>
        <div className="mt-12 grid border-y border-champagne/30 md:grid-cols-2">
          {PATHS.map((path, i) => (
            <div key={path.href} className={`py-9 md:px-10 ${i === 0 ? "md:pl-0" : "border-t border-champagne/30 md:border-l md:border-t-0 md:pr-0"}`}>
              <p className="font-serif text-lg italic text-champagne">{path.label}</p>
              <h3 className="mt-2 font-serif text-[1.7rem] leading-snug text-ivory">{path.title}</h3>
              <p className="mt-3 max-w-md leading-relaxed text-ivory/85">{path.body}</p>
              <ButtonLink href={path.href} variant={i === 0 ? "light" : "outlineLight"} className="mt-7">
                {path.cta}
              </ButtonLink>
            </div>
          ))}
        </div>
        <Link href="/demo" className="mt-8 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-champagne underline-offset-4 hover:underline">
          How the demo works <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
