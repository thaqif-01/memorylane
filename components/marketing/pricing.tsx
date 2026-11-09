import { Check, Sparkles } from "lucide-react";
import Link from "next/link";
import { Eyebrow } from "@/components/brand/flourish";
import { buttonClasses } from "@/components/ui/button";
import { CUSTOM_TEMPLATE_FEATURE, PACKAGES } from "@/lib/pricing";
import { contactHref } from "@/lib/site-config";

// One ruled panel split into three columns (stacked on phones). Memories, the
// recommended package, is set in burgundy; Signature carries a "Free custom
// design" band and a highlighted custom template line. Every column opens with
// the same Media / Video / Access lines so packages compare in a second.
export function Pricing() {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-16 bg-ivory">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">Packages</Eyebrow>
          <h2 id="pricing-title" className="mt-5 font-serif text-[2.2rem] leading-[1.1] sm:text-[3rem]">
            One price per event. <em className="italic">No subscription.</em>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            A one-time payment for each event. No monthly fees, and nothing for your guests to pay.
          </p>
        </div>

        <ul className="mt-12 grid border border-line md:grid-cols-3 lg:mt-16">
          {PACKAGES.map((pkg, index) => {
            const contact = contactHref(`the ${pkg.name} package`);
            const featured = Boolean(pkg.recommended);
            const custom = Boolean(pkg.customDesign);
            return (
              <li
                key={pkg.id}
                className={`relative flex flex-col px-5 pb-9 pt-10 sm:px-8 ${index > 0 ? "border-t border-line md:border-l md:border-t-0" : ""} ${
                  featured ? "bg-burgundy pt-14 text-ivory md:-my-4 md:pb-13 md:shadow-lift" : custom ? "bg-cream pt-14" : "bg-cream"
                }`}
              >
                {featured && (
                  <p className="absolute inset-x-0 top-0 bg-wine py-1.5 text-center text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-champagne">
                    Recommended
                  </p>
                )}
                {custom && (
                  <p className="absolute inset-x-0 top-0 flex items-center justify-center gap-1.5 bg-champagne py-1.5 text-center text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-burgundy">
                    <Sparkles className="size-3" aria-hidden /> Free custom design
                  </p>
                )}
                <h3 className={`font-serif text-[1.9rem] leading-tight ${featured ? "text-ivory" : ""}`}>{pkg.name}</h3>
                <p className={`mt-1 ${featured ? "text-ivory/80" : custom ? "font-serif text-[1.05rem] italic text-burgundy" : "text-muted"}`}>{pkg.summary}</p>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className={`font-sans text-[2.6rem] font-semibold leading-none tracking-tight tabular-nums ${featured ? "text-ivory" : "text-burgundy"}`}>RM{pkg.price}</span>
                  <span className={`text-sm ${featured ? "text-ivory/80" : "text-muted"}`}>per event, one-time</span>
                </p>
                <dl className={`mt-7 border-y ${featured ? "border-champagne/35" : "border-line"}`}>
                  {[
                    ["Media", pkg.glance.media],
                    ["Video", pkg.glance.video],
                    ["Access", `${pkg.accessDays} days after the event`],
                  ].map(([label, value], i) => (
                    <div
                      key={label}
                      className={`grid grid-cols-[4.5rem_1fr] gap-2 py-2.5 text-[0.95rem] ${
                        i > 0 ? (featured ? "border-t border-champagne/35" : "border-t border-line") : ""
                      }`}
                    >
                      <dt className={`text-[0.72rem] font-semibold uppercase leading-6 tracking-[0.18em] ${featured ? "text-champagne" : "text-rosewood"}`}>
                        {label}
                      </dt>
                      <dd className={`font-semibold ${featured ? "text-ivory" : "text-ink"}`}>{value}</dd>
                    </div>
                  ))}
                </dl>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {pkg.features.map((feature) =>
                    feature === CUSTOM_TEMPLATE_FEATURE ? (
                      <li key={feature} className="-mx-2 border border-champagne bg-ivory px-3 py-3">
                        <p className="flex items-center gap-2 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-burgundy">
                          <Sparkles className="size-4 shrink-0 text-rosewood" aria-hidden /> Free custom template
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink">
                          Share your inspiration and we&apos;ll design your guest invitation page, upload page and gallery,
                          subject to review and agreement with the Evermory team.
                        </p>
                        <Link href="/#custom-creation" className="mt-1 inline-flex min-h-9 items-center text-sm font-semibold text-burgundy underline underline-offset-4">
                          About Custom Creation
                        </Link>
                      </li>
                    ) : (
                    <li key={feature} className={`flex items-start gap-2.5 text-[0.95rem] ${featured ? "text-ivory/90" : "text-ink"}`}>
                      <Check className={`mt-1 size-4 shrink-0 ${featured ? "text-champagne" : "text-rosewood"}`} aria-hidden />
                      {feature}
                    </li>
                    ),
                  )}
                </ul>
                {contact && (
                  <a
                    href={contact}
                    className={buttonClasses({ variant: featured ? "light" : "secondary", className: "mt-8 w-full" })}
                  >
                    Enquire about {pkg.name}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-muted">
          Prices in Malaysian Ringgit (RM), one-time per event. The free custom template is included only in Signature.
          Media limits and video uploads describe each package; the online demo shows photo uploads only.
        </p>
      </div>
    </section>
  );
}
