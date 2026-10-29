import type { Metadata } from "next";
import { EventPage } from "@/components/event/event-page";

export const metadata: Metadata = {
  title: "Aisyah & Daniel's Wedding",
  description: "Share a photo and a few words for Aisyah & Daniel's wedding album. Demonstration event.",
};

export default function DemoEventPage() {
  return <EventPage />;
}
