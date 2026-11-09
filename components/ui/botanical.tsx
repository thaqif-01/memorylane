import type { CSSProperties } from "react";
import { botanicals, type BotanicalAsset, type BotanicalName } from "@/lib/botanical-assets";

interface BotanicalProps {
  name: BotanicalName;
  /** Size, position and colour, e.g. "absolute -left-8 top-0 w-64 text-rosewood/50". */
  className?: string;
  /** Mirror the artwork so one drawing can sit in any corner. */
  flip?: "x" | "y" | "xy";
}

const FLIPS = { x: "scaleX(-1)", y: "scaleY(-1)", xy: "scale(-1, -1)" };

// Purely decorative botanical artwork. Hidden from assistive technology and
// never interactive, so it can sit beside text without getting in the way.
export function Botanical({ name, className = "", flip }: BotanicalProps) {
  const asset: BotanicalAsset = botanicals[name];
  const style: CSSProperties = {
    aspectRatio: `${asset.width} / ${asset.height}`,
    transform: flip ? FLIPS[flip] : undefined,
  };

  if (asset.mode === "image") {
    return (
      // A decorative SVG or PNG that needs no optimisation.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={asset.src} alt="" aria-hidden width={asset.width} height={asset.height} className={`pointer-events-none select-none ${className}`} style={style} />
    );
  }

  const mask = `url(${asset.src})`;
  return (
    <span
      aria-hidden
      className={`pointer-events-none block select-none bg-current ${className}`}
      style={{
        ...style,
        maskImage: mask,
        WebkitMaskImage: mask,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}
