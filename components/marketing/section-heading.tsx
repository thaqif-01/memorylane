import type { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  align?: "left" | "center";
  id?: string;
  tone?: "dark" | "light";
}

// Section labels are set in italic Playfair rather than tracked uppercase:
// it reads like a line of handwriting on stationery and is the site's voice.
export function SectionHeading({ eyebrow, title, children, align = "left", id, tone = "dark" }: SectionHeadingProps) {
  const light = tone === "light";
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className={`font-serif text-lg italic ${light ? "text-blush/80" : "text-rosewood"}`}>{eyebrow}</p>
      <h2
        id={id}
        className={`mt-3 font-serif text-[2.1rem] leading-[1.15] sm:text-[2.75rem] ${light ? "text-blush" : "text-burgundy"}`}
      >
        {title}
      </h2>
      {children && (
        <div className={`mt-5 text-lg leading-relaxed ${light ? "text-blush/85" : "text-muted"}`}>{children}</div>
      )}
    </div>
  );
}
