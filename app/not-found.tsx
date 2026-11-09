import { EvermoryEmblem } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-ivory px-5 text-center">
      <EvermoryEmblem className="size-12 text-rosewood" />
      <p className="mt-6 font-serif text-lg italic text-rosewood">Page not found</p>
      <h1 className="mt-2 font-serif text-[2.6rem] leading-tight">This memory wandered off.</h1>
      <p className="mt-4 max-w-sm text-muted">The page you&apos;re looking for isn&apos;t part of the Evermory demo.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/">Back to Evermory</ButtonLink>
        <ButtonLink href="/event/demo" variant="secondary">
          Explore Sample Wedding
        </ButtonLink>
      </div>
    </main>
  );
}
