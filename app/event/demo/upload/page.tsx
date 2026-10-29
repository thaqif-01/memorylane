import type { Metadata } from "next";
import { UploadMemoryForm } from "@/components/event/upload-memory-form";

export const metadata: Metadata = {
  title: "Share a memory",
  description: "Add a photo and caption to the demo wedding album.",
};

export default function UploadPage() {
  return <UploadMemoryForm />;
}
