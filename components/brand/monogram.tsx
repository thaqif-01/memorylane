// The Evermory EM monogram: the client's floral E + M artwork, traced to a
// vector (public/brand/evermory-monogram.svg).
//
// It is drawn as a CSS mask filled with currentColor, so one cached file gives
// every colour: text-burgundy for the dark version, text-ivory for the light
// version. The artwork is detailed, so it is loaded once rather than inlined
// into every page.
//
// variant="full": the whole monogram with the lily sprigs.
// variant="mark": cropped to the letters, for favicons, buttons and anything
//   under ~48px where the flowers would turn to noise.
export function Monogram({
  variant = "full",
  className = "size-16",
  title,
}: {
  variant?: "full" | "mark";
  className?: string;
  title?: string;
}) {
  const src = variant === "full" ? "/brand/evermory-monogram.svg" : "/brand/evermory-monogram-mark.svg";
  const mask = `url(${src}) center / contain no-repeat`;
  return (
    <span
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{ mask, WebkitMask: mask }}
    />
  );
}
