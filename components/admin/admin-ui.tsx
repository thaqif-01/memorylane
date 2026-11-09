import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, children, actions }: { eyebrow?: string; title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div>
        {eyebrow && <p className="font-serif text-lg italic text-rosewood">{eyebrow}</p>}
        <h1 className="mt-1 font-serif text-[2.2rem] leading-tight sm:text-[2.6rem]">{title}</h1>
        {children && <div className="mt-2 max-w-2xl text-[1.02rem] text-muted">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, description, children, className = "", actions }: { title?: string; description?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={`min-w-0 rounded-lg border border-line bg-card p-5 sm:p-7 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {title && <h2 className="font-serif text-2xl">{title}</h2>}
            {description && <p className="mt-1 text-[0.95rem] text-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

const FEEDBACK_STYLES = {
  success: { icon: CheckCircle2, className: "border-success/30 bg-success-soft text-success" },
  error: { icon: AlertCircle, className: "border-danger/25 bg-danger/8 text-danger" },
  info: { icon: Info, className: "border-line bg-card text-ink" },
};

export type FeedbackTone = keyof typeof FEEDBACK_STYLES;

export function Feedback({ tone, children }: { tone: FeedbackTone; children: ReactNode }) {
  const style = FEEDBACK_STYLES[tone];
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-2 rounded-md border px-4 py-3 text-[0.95rem] ${style.className}`}>
      <style.icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

// The dot marks a real state: whether guests can currently upload.
export function StatusPill({ open }: { open: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-sm font-bold ${
        open ? "bg-success-soft text-success" : "bg-burgundy/[0.07] text-muted"
      }`}
    >
      <span className={`size-1.5 rounded-full ${open ? "bg-success" : "bg-muted"}`} aria-hidden />
      {open ? "Accepting memories" : "Submissions closed"}
    </span>
  );
}
