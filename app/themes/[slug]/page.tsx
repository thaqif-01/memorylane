import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TemplatePreview } from "@/components/event/template-preview";
import { EVENT_TEMPLATES, getEventTemplate } from "@/lib/event-design";

export function generateStaticParams() {
  return EVENT_TEMPLATES.map((t) => ({ slug: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/themes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const template = getEventTemplate(slug);
  return {
    title: template ? `${template.name} template preview` : "Template preview",
    description: template ? `${template.description} Five colour palettes. Suitable for any event.` : undefined,
  };
}

export default function ThemePreviewPage({ params }: PageProps<"/themes/[slug]">) {
  // Reading params and search params inside Suspense keeps navigation
  // instant; every template is still prerendered via generateStaticParams.
  return (
    <Suspense fallback={<div className="min-h-dvh bg-ivory" aria-busy="true" />}>
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: PageProps<"/themes/[slug]">["params"] }) {
  const { slug } = await params;
  const template = getEventTemplate(slug);
  if (!template) notFound();
  return <TemplatePreview templateId={template.id} />;
}
