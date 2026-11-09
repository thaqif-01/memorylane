import { ArrowRight, Download, FileArchive, Images, KeyRound, LayoutDashboard, Mail, MessageSquareHeart, PenLine, QrCode, Smartphone, Upload } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Eyebrow } from "@/components/brand/flourish";
import { DemoStrip } from "@/components/layout/demo-strip";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ButtonLink } from "@/components/ui/button";
import { DEMO_CREDENTIALS, DEMO_EVENT } from "@/lib/mock-data";
import { TEMPLATES } from "@/lib/themes";

export const metadata: Metadata = {
  title: "Demo",
  description: "Try Evermory as a guest or as an organiser, using a sample event. No sign-up needed.",
};

function Step({ icon, title, body, href, action }: { icon: ReactNode; title: string; body: string; href: string; action: string }) {
  return (
    <li className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-t border-line py-5 first:border-t-0">
      <span className="mt-0.5 inline-flex size-10 items-center justify-center rounded-full bg-petal text-rosewood" aria-hidden>
        {icon}
      </span>
      <div>
        <h3 className="font-semibold text-burgundy">{title}</h3>
        <p className="mt-1 leading-relaxed text-muted">{body}</p>
        <Link href={href} className="mt-1.5 inline-flex min-h-11 items-center gap-1.5 font-semibold text-burgundy underline-offset-4 hover:underline">
          {action} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </li>
  );
}

export default function DemoPage() {
  return (
    <>
      <DemoStrip />
      <SiteHeader />
      <main className="flex-1 bg-ivory">
        <section className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-8 sm:pt-16 lg:pb-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Eyebrow>Demonstration</Eyebrow>
              <h1 className="mt-5 font-serif text-[2.5rem] leading-[1.06] sm:text-[3.6rem]">
                Try Evermory <em className="italic">before your event.</em>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink">
                Both demos use the same sample event, <strong className="text-burgundy">{DEMO_EVENT.name}</strong> at{" "}
                {DEMO_EVENT.venue}. Explore as a guest, then sign in as the organiser and see the same memories arrive.
              </p>
            </div>
            <p className="border-l-2 border-champagne pl-4 text-[0.95rem] leading-relaxed text-muted lg:col-span-4 lg:col-start-9">
              This is a simulation. Photos you add stay in this browser only: they are not uploaded to a server and
              won&apos;t appear on other browsers or devices. The organiser sign-in is simulated too.
            </p>
          </div>
        </section>

        <section aria-label="Choose a demo" className="mx-auto max-w-7xl px-4 pb-20 sm:px-8 lg:pb-28">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
            {/* Guest experience */}
            <article aria-labelledby="guest-demo" className="flex flex-col border border-line bg-cream">
              <div className="relative aspect-[16/7] overflow-hidden bg-paper">
                <Image src={DEMO_EVENT.coverImage.src} alt="" fill sizes="(min-width: 1024px) 40rem, 100vw" className="object-cover" />
                <span className="absolute left-4 top-4 bg-cream/95 px-2.5 py-1 text-sm font-semibold text-burgundy">No login required</span>
              </div>
              <div className="flex flex-1 flex-col px-5 pb-6 pt-7 sm:px-8">
                <p className="text-[0.78rem] font-semibold uppercase tracking-[0.26em] text-rosewood">A · Guest experience</p>
                <h2 id="guest-demo" className="mt-2 font-serif text-[1.9rem] leading-tight">Experience Evermory as an event guest.</h2>
                <ol className="mt-5 flex-1">
                  <Step
                    icon={<Smartphone className="size-5" />}
                    title="View the event invitation"
                    body="The page guests open after scanning the QR code."
                    href="/event/demo"
                    action="Open the invitation"
                  />
                  <Step
                    icon={<Upload className="size-5" />}
                    title="Upload a photo with your name and a message"
                    body="Choose a photo, enter your name and leave a message. It stays in this browser only."
                    href="/event/demo/upload"
                    action="Try uploading"
                  />
                  <Step
                    icon={<Images className="size-5" />}
                    title="Explore the shared gallery"
                    body="Every guest's photos and messages in one album."
                    href="/event/demo/album"
                    action="View the gallery"
                  />
                </ol>
                <ButtonLink href="/event/demo" size="lg" className="mt-4 w-full sm:w-auto sm:self-start">
                  Start as a guest
                </ButtonLink>
              </div>
            </article>

            {/* Organiser experience */}
            <article aria-labelledby="organiser-demo" className="flex flex-col bg-burgundy text-ivory">
              <div className="flex flex-1 flex-col px-5 pb-6 pt-7 sm:px-8 sm:pt-9">
                <p className="text-[0.78rem] font-semibold uppercase tracking-[0.26em] text-champagne">B · Organiser experience</p>
                <h2 id="organiser-demo" className="mt-2 font-serif text-[1.9rem] leading-tight text-ivory">
                  Explore how event organisers manage their memories.
                </h2>
                <p className="mt-3 max-w-md leading-relaxed text-ivory/80">
                  Sign in to the simulated dashboard for the same sample event, with its sample memories.
                </p>

                <div className="mt-7 border border-champagne/40 bg-wine/40 p-5">
                  <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-champagne">
                    <KeyRound className="size-4" aria-hidden /> Demo credentials
                  </h3>
                  <dl className="mt-4 grid gap-3 sm:grid-cols-[6rem_1fr] sm:gap-y-2">
                    <dt className="flex items-center gap-1.5 text-sm text-ivory/85">
                      <Mail className="size-3.5" aria-hidden /> Email
                    </dt>
                    <dd className="-mt-2 break-all font-mono text-[0.95rem] text-white sm:mt-0">{DEMO_CREDENTIALS.email}</dd>
                    <dt className="flex items-center gap-1.5 text-sm text-ivory/85">
                      <KeyRound className="size-3.5" aria-hidden /> Password
                    </dt>
                    <dd className="-mt-2 font-mono text-[0.95rem] text-white sm:mt-0">{DEMO_CREDENTIALS.password}</dd>
                  </dl>
                  <p className="mt-4 text-sm leading-relaxed text-ivory/80">
                    For this demo only. The sign-in is simulated in your browser and is not a real account.
                  </p>
                </div>

                <ul className="mt-7 flex-1 space-y-3">
                  {[
                    [<LayoutDashboard key="i" className="size-4" />, "Organiser dashboard"],
                    [<MessageSquareHeart key="i" className="size-4" />, "View uploaded memories"],
                    [<PenLine key="i" className="size-4" />, "Manage event details"],
                    [<QrCode key="i" className="size-4" />, "Generate the event QR code"],
                    [<Download key="i" className="size-4" />, "Download photos"],
                    [<FileArchive key="i" className="size-4" />, "Download all memories as a ZIP"],
                  ].map(([icon, label]) => (
                    <li key={label as string} className="flex items-center gap-3 text-ivory/90">
                      <span className="text-champagne" aria-hidden>
                        {icon}
                      </span>
                      {label}
                    </li>
                  ))}
                </ul>
                <ButtonLink href="/admin/login" size="lg" variant="light" className="mt-8 w-full sm:w-auto sm:self-start">
                  Open organiser demo
                </ButtonLink>
              </div>
            </article>
          </div>

          <div className="mt-14 border-t border-line pt-8">
            <h2 className="font-serif text-2xl">Preview the templates</h2>
            <p className="mt-2 text-muted">The same guest experience in each of our three designs.</p>
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-1">
              {TEMPLATES.map((theme) => (
                <li key={theme.slug}>
                  <Link
                    href={`/themes/${theme.slug}`}
                    className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-burgundy underline-offset-4 hover:underline"
                  >
                    {theme.template.name} <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
