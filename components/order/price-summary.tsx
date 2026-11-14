import { DELIVERY_NOTE, ENQUIRY_LABEL } from "@/lib/add-ons";
import { addOnChoices, type OrderDetails } from "@/lib/orders/schema";
import { calculateTotal, ENQUIRY_TOTAL_NOTE, getPackage, PACKAGES, rm } from "@/lib/pricing";

/**
 * The order breakdown: fixed package price, fixed paid add-ons, included
 * benefits and enquiry-based services, then the fixed subtotal. Enquiry items
 * never appear as RM0 and never count towards the total.
 */
export function PriceSummary({ details, tone = "light" }: { details: OrderDetails; tone?: "light" | "dark" }) {
  const pkg = getPackage(details.packageId) ?? PACKAGES[1];
  const price = calculateTotal(pkg, addOnChoices(details));
  const dark = tone === "dark";
  const label = dark ? "text-ivory/75" : "text-muted";
  const heading = `text-[0.68rem] font-semibold uppercase tracking-[0.2em] ${dark ? "text-champagne" : "text-rosewood"}`;
  const rule = dark ? "border-champagne/35" : "border-line";

  return (
    <div className="space-y-4 text-[0.95rem]">
      <dl className="space-y-1.5">
        <Row label={`${pkg.name} package`} value={rm(price.packagePrice)} labelClass={label} />
        {price.fixed.map((f) => (
          <Row key={f.id} label={f.name} value={`+${rm(f.price)}`} labelClass={label} />
        ))}
      </dl>

      {price.included.length > 0 && (
        <div>
          <p className={heading}>Included</p>
          <dl className="mt-1.5 space-y-1.5">
            {price.included.map((i) => (
              <Row key={i.id} label={i.name} value="FREE" labelClass={label} />
            ))}
          </dl>
        </div>
      )}

      {price.enquiry.length > 0 && (
        <div>
          <p className={heading}>On enquiry</p>
          <dl className="mt-1.5 space-y-1.5">
            {price.enquiry.map((i) => (
              <div key={i.id}>
                <dt className={label}>{i.name}</dt>
                <dd className="text-sm font-semibold">{ENQUIRY_LABEL}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {price.separate.length > 0 && (
        <div>
          <p className={heading}>Separate charges</p>
          <dl className="mt-1.5 space-y-1.5">
            {price.separate.map((s) => (
              <div key={s.id}>
                <dt className={label}>{s.name}</dt>
                <dd className="text-sm font-semibold">Confirmed separately</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className={`flex items-baseline justify-between gap-4 border-t pt-3 ${rule}`}>
        <span className="font-semibold">Estimated fixed subtotal</span>
        <span className={`font-sans font-semibold tabular-nums ${dark ? "text-[2rem] leading-none" : "text-[1.6rem] text-burgundy"}`}>{rm(price.total)}</span>
      </div>
      {price.enquiry.length > 0 && <p className={`text-sm leading-relaxed ${label}`}>{ENQUIRY_TOTAL_NOTE}</p>}
      {price.separate.length > 0 && <p className={`text-sm leading-relaxed ${label}`}>{DELIVERY_NOTE}</p>}
    </div>
  );
}

function Row({ label, value, labelClass }: { label: string; value: string; labelClass: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className={labelClass}>{label}</dt>
      <dd className="shrink-0 font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
