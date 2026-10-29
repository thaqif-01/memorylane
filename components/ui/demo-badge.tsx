import { FlaskConical } from "lucide-react";

export function DemoBadge({ label = "Demo", className = "" }: { label?: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-current/20 px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.14em] ${className}`}
    >
      <FlaskConical className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}

export function DemoNotice({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={`flex items-start gap-2.5 rounded-xl border border-champagne/30 bg-champagne-soft/50 px-4 py-3 text-sm leading-relaxed text-ink ${className}`}
    >
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-champagne-deep" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
