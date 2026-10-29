import type { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  align?: "left" | "center";
  id?: string;
}

export function SectionHeading({ eyebrow, title, children, align = "left", id }: SectionHeadingProps) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-xs font-medium uppercase tracking-[0.28em] text-champagne-deep">{eyebrow}</p>
      <h2 id={id} className="mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-charcoal sm:text-5xl">
        {title}
      </h2>
      {children && <div className="mt-5 text-lg leading-relaxed text-muted">{children}</div>}
    </div>
  );
}
