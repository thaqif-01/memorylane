import type { Metadata } from "next";
import { AlbumView } from "@/components/gallery/album-view";

export const metadata: Metadata = {
  title: "Shared album",
  description: "Photos and messages from guests at Aisyah & Daniel's wedding. Demonstration album.",
};

export default function AlbumPage() {
  return <AlbumView />;
}
