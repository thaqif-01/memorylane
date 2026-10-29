import { LogoMark } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-ivory px-5 text-center">
      <LogoMark className="size-9 text-charcoal" />
      <p className="mt-6 text-xs uppercase tracking-[0.24em] text-champagne-deep">Page not found</p>
      <h1 className="mt-3 font-serif text-5xl text-charcoal">This memory wandered off.</h1>
      <p className="mt-4 max-w-sm text-muted">The page you&apos;re looking for isn&apos;t part of the MemoryLane demo.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/">Back to home</ButtonLink>
        <ButtonLink href="/event/demo" variant="secondary">
          Open the demo event
        </ButtonLink>
      </div>
    </main>
  );
}
