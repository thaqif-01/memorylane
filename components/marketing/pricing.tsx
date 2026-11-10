import { Check } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { PACKAGES } from "@/lib/pricing";
import { contactHref } from "@/lib/site-config";

// What every package shares, stated once so the columns only show differences.
const EVERY_PACKAGE = ["Three ready-made templates", "Event QR code", "Guest names and messages", "Shared gallery", "Organiser dashboard", "ZIP download"];

/** Three packages side by side. Memories, the recommended one, is set in burgundy. */
export function Pricing() {
  return (
    <div id="pricing" className="scroll-mt-20">
      <div data-reveal className="mx-auto max-w-2xl text-center">
        <h2 className="font-serif text-[2.3rem] leading-[1.08] sm:text-[3.2rem]">
          One price. <em className="italic text-rosewood">One event.</em>
        </h2>
        <p className="mt-4 text-lg text-muted">Pay once per event. Nothing for guests to pay.</p>
      </div>

      <ul data-reveal="stagger" className="mt-12 grid gap-4 md:grid-cols-3 md:gap-0 lg:mt-14">
        {PACKAGES.map((pkg) => {
          const featured = Boolean(pkg.recommended);
          const suggested = pkg.features.find((f) => f.startsWith("Suggested"));
          const extras = pkg.customDesign ? ["Free custom design", "Priority support"] : [];
          const contact = contactHref(`the ${pkg.name} package`);
          const rows: [string, string, string?][] = [
            ["Media", pkg.glance.media, suggested],
            ["Video", pkg.glance.video],
            ["Access", `${pkg.accessDays} days after the event`],
          ];
          return (
            <li
              key={pkg.id}
              className={`relative flex flex-col px-6 py-9 sm:px-8 ${
                featured ? "bg-burgundy text-ivory md:-my-5 md:py-14 md:shadow-lift" : "border border-line bg-cream"
              }`}
            >
              {featured && (
                <p className="absolute inset-x-0 top-0 bg-wine py-1.5 text-center text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-champagne">
                  Recommended
                </p>
              )}
              <h3 className={`font-serif text-[1.8rem] leading-tight ${featured ? "text-ivory" : ""}`}>{pkg.name}</h3>
              <p className="mt-3 flex items-baseline gap-2">
                <span className={`font-sans text-[2.6rem] font-semibold leading-none tracking-tight tabular-nums ${featured ? "text-ivory" : "text-burgundy"}`}>
                  RM{pkg.price}
                </span>
                <span className={`text-sm ${featured ? "text-ivory/80" : "text-muted"}`}>per event</span>
              </p>
              <dl className={`mt-7 flex-1 border-t ${featured ? "border-champagne/35" : "border-line"}`}>
                {rows.map(([label, value, note]) => (
                  <div key={label} className={`grid grid-cols-[4.5rem_1fr] gap-2 border-b py-3 ${featured ? "border-champagne/35" : "border-line"}`}>
                    <dt className={`text-[0.72rem] font-semibold uppercase leading-6 tracking-[0.18em] ${featured ? "text-champagne" : "text-rosewood"}`}>{label}</dt>
                    <dd>
                      <span className={`font-semibold ${featured ? "text-ivory" : "text-ink"}`}>{value}</span>
                      {note && <span className={`mt-0.5 block text-sm ${featured ? "text-ivory/75" : "text-muted"}`}>{note}</span>}
                    </dd>
                  </div>
                ))}
                {extras.length > 0 && (
                  <div className="grid grid-cols-[4.5rem_1fr] gap-2 border-b border-line py-3">
                    <dt className="text-[0.72rem] font-semibold uppercase leading-6 tracking-[0.18em] text-rosewood">Extras</dt>
                    <dd className="font-semibold text-ink">
                      {extras.map((x) => (
                        <span key={x} className="block">
                          {x}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
              {contact && (
                <a href={contact} className={buttonClasses({ variant: featured ? "light" : "secondary", className: "mt-8 w-full" })}>
                  Choose {pkg.name}
                </a>
              )}
            </li>
          );
        })}
      </ul>

      <div data-reveal className="mx-auto mt-12 max-w-3xl text-center">
        <p className="text-[0.75rem] font-semibold uppercase tracking-[0.22em] text-rosewood">Every package includes</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
          {EVERY_PACKAGE.map((item) => (
            <li key={item} className="inline-flex items-center gap-2 text-ink">
              <Check className="size-4 text-rosewood" strokeWidth={1.75} aria-hidden /> {item}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">Prices in Malaysian Ringgit. The online demo shows photo uploads only.</p>
      </div>
    </div>
  );
}
