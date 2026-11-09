import { Info } from "lucide-react";

// A real status label: everything in this prototype is sample content.
export function DemoBadge({ label = "Demo", className = "" }: { label?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-md border border-current/25 px-2.5 py-1 text-sm ${className}`}>
      {label}
    </span>
  );
}

export function DemoNotice({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={`flex items-start gap-2.5 rounded-xl border border-line bg-petal/60 px-4 py-3 text-[0.95rem] leading-relaxed text-ink ${className}`}
    >
      <Info className="mt-0.5 size-4 shrink-0 text-rosewood" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
