import { Check } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { PACKAGES } from "@/lib/pricing";
import { contactHref } from "@/lib/site-config";

// One ruled panel split into three columns (stacked on phones), rather than
// three floating cards. The middle package sits on a warm sand highlight.
export function Pricing() {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-16 bg-card">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-moss">Pricing</p>
          <h2 id="pricing-title" className="mt-4 font-serif text-[2.1rem] leading-[1.12] sm:text-[2.7rem]">
            One price per event. No subscription.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            Pay once for each event. No monthly fees, and nothing for your guests to pay.
          </p>
        </div>

        <ul className="mt-12 grid border-y border-line md:grid-cols-3 md:border lg:mt-16">
          {PACKAGES.map((pkg, index) => {
            const contact = contactHref(`the ${pkg.name} package`);
            const featured = Boolean(pkg.highlight);
            return (
              <li
                key={pkg.id}
                className={`flex flex-col px-5 py-9 sm:px-8 ${index > 0 ? "border-t border-line md:border-l md:border-t-0" : ""} ${
                  featured ? "bg-sand-soft" : ""
                }`}
              >
                {/* Keeps the three names level on desktop; empty for packages without a highlight. */}
                <p className="min-h-4 text-xs font-bold uppercase leading-4 tracking-[0.2em] text-moss max-md:empty:hidden">{pkg.highlight}</p>
                <h3 className="mt-2 font-serif text-[1.75rem] leading-tight">{pkg.name}</h3>
                <p className="mt-1 text-muted">{pkg.summary}</p>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className="font-serif text-5xl lining-nums text-forest">RM{pkg.price}</span>
                  <span className="text-sm text-muted">per event, one-time</span>
                </p>
                <ul className="mt-7 flex-1 space-y-2.5">
                  {pkg.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[0.95rem] text-ink">
                      <Check className="mt-1 size-4 shrink-0 text-moss" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm text-muted">Suggested storage: {pkg.storage}</p>
                {contact && (
                  <a
                    href={contact}
                    className={buttonClasses({ variant: featured ? "primary" : "secondary", className: "mt-6 w-full" })}
                  >
                    Enquire about {pkg.name}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-center text-sm text-muted">
          Prices in Malaysian Ringgit (RM). Each package covers one event.
        </p>
      </div>
    </section>
  );
}
