import { FlaskConical } from "lucide-react";

export function DemoStrip() {
  return (
    <div className="bg-charcoal text-ivory/85">
      <p className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-5 py-2 text-center text-xs tracking-wide">
        <FlaskConical className="size-3.5 shrink-0 text-champagne" aria-hidden />
        <span>
          Interactive prototype with sample content. Photos you add stay in your browser and are never uploaded.
        </span>
      </p>
    </div>
  );
}
