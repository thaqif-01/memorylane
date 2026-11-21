import { Check, Clock, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { addOnPriceLabel, optionalAddOns } from "@/lib/add-ons";
import { PACKAGES, PROMO, promoFor, rm, type Package } from "@/lib/pricing";

/** Essential, Memories and Signature, each with its complete feature list and optional add-ons. */
export function Pricing() {
  return (
    <div id="pricing" className="scroll-mt-20">
      <div data-reveal className="mx-auto max-w-2xl text-center">
        <h2 className="font-serif text-[2.3rem] leading-[1.08] sm:text-[3.2rem]">
          One price. <em className="italic text-rosewood">One event.</em>
        </h2>
        <p className="mt-4 text-lg text-muted">Pay once per event. Nothing for guests to pay.</p>
      </div>

      <ul data-reveal="stagger" className="mx-auto mt-12 grid max-w-xl gap-6 lg:mt-16 lg:max-w-none lg:grid-cols-3 lg:items-start lg:gap-0">
        {PACKAGES.map((pkg) => (
          <PricingCard key={pkg.id} pkg={pkg} />
        ))}
      </ul>

      <div data-reveal className="mx-auto mt-12 max-w-3xl text-center">
        <p className="text-ink">
          Physical QR Cards, Custom Design and a Digital Invitation can be added to any package.{" "}
          <Link href="/add-ons" className="font-semibold text-burgundy underline underline-offset-4">
            About the add-ons
          </Link>
        </p>
        <p className="mt-3 text-sm text-muted">Prices in Malaysian Ringgit, per event. The online demo shows photo uploads only.</p>
      </div>
    </div>
  );
}

export function PricingCard({ pkg }: { pkg: Package }) {
  const featured = Boolean(pkg.recommended);
  const premium = Boolean(pkg.premium);
  const surface = featured
    ? "bg-burgundy text-ivory lg:-mt-6 lg:shadow-lift lg:z-10"
    : premium
      ? "border-2 border-champagne bg-cream"
      : "border border-line bg-cream";
  const rule = featured ? "border-champagne/35" : "border-line";
  const subtle = featured ? "text-ivory/80" : "text-muted";
  const addOns = optionalAddOns(pkg.id);
  const promo = promoFor(pkg);

  return (
    <li className={`relative flex flex-col ${surface}`}>
      {featured && (
        <p className="bg-wine py-2 text-center text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-champagne">Recommended</p>
      )}
      {premium && (
        <p className="flex items-center justify-center gap-2 bg-champagne px-3 py-2 text-center text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-wine">
          <Sparkles className="size-3.5 shrink-0" strokeWidth={2} aria-hidden /> Free Custom Design &amp; Invitation
        </p>
      )}

      <div className="flex flex-1 flex-col px-6 pb-8 pt-8 sm:px-8">
        <h3 className={`font-serif text-[1.9rem] leading-tight ${featured ? "text-ivory" : "text-burgundy"}`}>{pkg.name}</h3>
        <p className={`mt-1.5 min-h-[3rem] leading-snug ${premium ? "font-serif text-[1.05rem] italic text-rosewood" : subtle}`}>{pkg.summary}</p>

        {promo && (
          <div className="mt-5">
            <p
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.18em] ${
                featured ? "bg-champagne text-wine" : "bg-burgundy text-ivory"
              }`}
            >
              <Sparkles className="size-3 shrink-0" strokeWidth={2} aria-hidden /> {PROMO.label}
            </p>
            <p className="mt-3 flex items-center gap-3">
              <s className="relative text-[1.25rem] font-semibold tabular-nums no-underline">
                <span className="sr-only">Usual price </span>
                <span className={featured ? "text-ivory/60" : "text-muted"}>{rm(promo.regular)}</span>
                {/* a hand-drawn style strike, slightly tilted */}
                <span
                  aria-hidden
                  className={`absolute -inset-x-1.5 top-1/2 h-[2px] -translate-y-1/2 -rotate-[14deg] rounded-full ${featured ? "bg-champagne" : "bg-[#b3343f]"}`}
                />
              </s>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[0.8rem] font-semibold ${
                  featured ? "border-champagne/60 text-champagne" : "border-[#b3343f]/35 text-[#9c2a35]"
                }`}
              >
                Save {rm(promo.saving)}
              </span>
            </p>
          </div>
        )}
        <p className={`${promo ? "mt-2" : "mt-5"} flex items-baseline gap-2`}>
          <span className={`font-sans text-[2.9rem] font-semibold leading-none tracking-tight tabular-nums ${featured ? "text-ivory" : "text-burgundy"}`}>
            {promo && <span className="sr-only">{PROMO.label} price </span>}
            {rm(pkg.price)}
          </span>
          <span className={`text-sm ${subtle}`}>per event</span>
        </p>
        <p className={`mt-4 flex items-center gap-2 border-y py-2.5 text-[0.92rem] font-semibold ${rule} ${featured ? "text-champagne" : "text-rosewood"}`}>
          <Clock className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
          Gallery open {pkg.accessDays} days after the event
        </p>

        <ul className="mt-5 space-y-2.5" aria-label={`${pkg.name} features`}>
          {pkg.features.map((feature) =>
            pkg.highlights.includes(feature) ? (
              <li
                key={feature}
                className={`-mx-3 flex items-center gap-3 px-3 py-2 font-semibold ${
                  featured ? "border border-champagne/50 bg-wine/40 text-ivory" : "border border-champagne bg-petal text-burgundy"
                }`}
              >
                <Sparkles className={`size-4 shrink-0 ${featured ? "text-champagne" : ""}`} strokeWidth={2} aria-hidden /> {feature}
              </li>
            ) : (
              <li key={feature} className={`grid grid-cols-[1rem_1fr] gap-3 text-[0.97rem] leading-snug ${featured ? "text-ivory" : "text-ink"}`}>
                <Check className={`mt-0.5 size-4 ${featured ? "text-champagne" : "text-rosewood"}`} strokeWidth={2.25} aria-hidden />
                <span>{feature}</span>
              </li>
            ),
          )}
        </ul>

        {addOns.length > 0 && (
          <div className={`mt-6 border-t pt-4 ${rule}`}>
            <p className={`text-[0.72rem] font-semibold uppercase tracking-[0.2em] ${featured ? "text-champagne" : "text-rosewood"}`}>Optional add-ons</p>
            <ul className="mt-2.5 space-y-2" aria-label={`${pkg.name} optional add-ons`}>
              {addOns.map((addOn) => {
                const price = addOnPriceLabel(addOn.id, pkg.id);
                const enquiry = !price.startsWith("RM");
                return (
                  <li key={addOn.id} className={`grid grid-cols-[1rem_1fr] gap-3 text-[0.93rem] leading-snug ${featured ? "text-ivory" : "text-ink"}`}>
                    <Plus className={`mt-0.5 size-4 ${featured ? "text-champagne" : "text-rosewood"}`} strokeWidth={2} aria-hidden />
                    <span>
                      {addOn.id === "qr-cards" ? "100 physical A7 QR cards" : addOn.name}
                      <span className={`block text-sm ${enquiry ? subtle : `font-semibold ${featured ? "text-champagne" : "text-burgundy"}`}`}>{price}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <ButtonLink href={`/order?package=${pkg.id}`} variant={featured ? "light" : "primary"} size="lg" className="mt-8 w-full">
          Order {pkg.name}
        </ButtonLink>
      </div>
    </li>
  );
}
