import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, children, actions }: { eyebrow?: string; title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div>
        {eyebrow && <p className="text-xs uppercase tracking-[0.2em] text-champagne-deep">{eyebrow}</p>}
        <h1 className="mt-2 font-serif text-4xl leading-tight text-charcoal">{title}</h1>
        {children && <div className="mt-2 max-w-2xl text-muted">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, description, children, className = "", actions }: { title?: string; description?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={`rounded-2xl border border-line bg-ivory p-5 sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {title && <h2 className="font-serif text-2xl text-charcoal">{title}</h2>}
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

const FEEDBACK_STYLES = {
  success: { icon: CheckCircle2, className: "border-sage/40 bg-sage-soft text-sage-deep" },
  error: { icon: AlertCircle, className: "border-danger/25 bg-danger/8 text-danger" },
  info: { icon: Info, className: "border-line bg-white text-ink" },
};

export type FeedbackTone = keyof typeof FEEDBACK_STYLES;

export function Feedback({ tone, children }: { tone: FeedbackTone; children: ReactNode }) {
  const style = FEEDBACK_STYLES[tone];
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${style.className}`}>
      <style.icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function StatusPill({ open }: { open: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
        open ? "bg-sage-soft text-sage-deep" : "bg-charcoal/8 text-muted"
      }`}
    >
      <span className={`size-1.5 rounded-full ${open ? "bg-sage-deep" : "bg-muted"}`} />
      {open ? "Accepting memories" : "Submissions closed"}
    </span>
  );
}
