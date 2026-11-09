import Image from "next/image";
import type { ImageAsset } from "@/lib/types";

interface MemoryImageProps {
  image: ImageAsset;
  sizes: string;
  className?: string;
  imageClassName?: string;
  /** For the main above-the-fold image: load eagerly at high priority. */
  priority?: boolean;
}

// Reusable photo frame. It reserves the photo's exact aspect ratio before the
// image loads (no layout shift) and crops with object-cover (never stretches).
export function MemoryImage({ image, sizes, className = "", imageClassName = "", priority }: MemoryImageProps) {
  const isLocalUpload = image.src.startsWith("data:") || image.src.startsWith("blob:");
  return (
    <div
      className={`relative overflow-hidden bg-champagne ${className}`}
      style={{ aspectRatio: `${image.width} / ${image.height}` }}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        loading={priority ? "eager" : undefined}
        fetchPriority={priority ? "high" : undefined}
        unoptimized={isLocalUpload}
        className={`object-cover ${imageClassName}`}
      />
    </div>
  );
}
