import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "ghost" | "light" | "outlineLight" | "danger";
type Size = "sm" | "md" | "lg";

// Buttons use a modest 8px radius: square enough to feel tailored next to the
// arch-framed photos, soft enough not to look corporate.
const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-sans font-bold tracking-[0.01em] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary: "bg-maroon text-cream hover:bg-burgundy active:bg-burgundy",
  secondary: "border border-burgundy/70 bg-cream/40 text-burgundy hover:bg-cream active:bg-cream",
  ghost: "text-ink hover:bg-burgundy/[0.06] active:bg-burgundy/10",
  light: "bg-cream text-burgundy hover:bg-ivory active:bg-ivory",
  outlineLight: "border border-cream/50 text-cream hover:bg-cream/10 active:bg-cream/15",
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
