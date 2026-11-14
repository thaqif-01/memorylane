import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "ghost" | "light" | "outlineLight" | "outlineIvory" | "danger";
type Size = "sm" | "md" | "lg";

// Buttons are near-square (2px) like a stationery card edge, with slightly
// tracked semibold labels: tailored rather than "app-like".
const base =
  "inline-flex items-center justify-center gap-2 rounded-[3px] font-sans font-semibold tracking-[0.03em] transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary: "bg-burgundy text-white hover:bg-wine active:bg-wine",
  secondary: "border border-burgundy/45 bg-transparent text-burgundy hover:border-burgundy hover:bg-burgundy/[0.04] active:bg-blush",
  ghost: "text-ink hover:bg-burgundy/[0.06] active:bg-burgundy/10",
  light: "bg-ivory text-burgundy hover:bg-cream active:bg-cream",
  outlineLight: "border border-champagne/70 text-ivory hover:border-champagne hover:bg-ivory/[0.06] active:bg-ivory/10",
  outlineIvory: "border border-ivory/80 bg-transparent text-ivory hover:border-ivory hover:bg-ivory/[0.08] active:bg-ivory/[0.12]",
  danger: "bg-danger text-white hover:bg-[#93201a] active:bg-[#93201a]",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-11 px-5 text-[0.95rem]",
  lg: "h-13 px-7 text-base",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className = "",
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`;
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses({ variant, size, className })} {...props} />;
}
