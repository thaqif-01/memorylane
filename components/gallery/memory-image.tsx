import Image from "next/image";
import type { ImageAsset } from "@/lib/types";

interface MemoryImageProps {
  image: ImageAsset;
  sizes: string;
  className?: string;
  imageClassName?: string;
  preload?: boolean;
}

// Reserves the photo's exact aspect ratio before it loads so the grid never jumps.
export function MemoryImage({ image, sizes, className = "", imageClassName = "", preload }: MemoryImageProps) {
  const isLocalUpload = image.src.startsWith("data:") || image.src.startsWith("blob:");
  return (
    <div
      className={`relative overflow-hidden bg-sand ${className}`}
      style={{ aspectRatio: `${image.width} / ${image.height}` }}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={preload}
        unoptimized={isLocalUpload}
        className={`object-cover ${imageClassName}`}
      />
    </div>
  );
}
