"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { previewImages } from "@/lib/image-assets";
import { BrowserFrame, PhoneFrame } from "./device-frames";

// Four real screens from the demo behind a simple tab selector. Guest screens
// sit in a phone, the organiser dashboard in a browser window.
const VIEWS = [
  {
    id: "invitation",
    label: "Invitation",
    body: "Names, date, venue and one clear button.",
    image: previewImages.invitation,
    device: "phone",
    href: "/event/demo",
    cta: "Open the invitation",
  },
  {
    id: "upload",
    label: "Upload",
    body: "Pick photos, add a name and a wish.",
    image: previewImages.upload,
    device: "phone",
    href: "/event/demo/upload",
    cta: "Try an upload",
  },
  {
    id: "gallery",
    label: "Gallery",
    body: "Every guest's photos, together in one place.",
    image: previewImages.gallery,
    device: "phone",
    href: "/event/demo/album",
    cta: "Browse the gallery",
  },
  {
    id: "dashboard",
    label: "Dashboard",
    body: "Totals, recent uploads, your QR code and a one-click ZIP.",
    image: previewImages.dashboard,
    device: "browser",
    href: "/admin/login",
    cta: "Open the organiser demo",
  },
] as const;

export function Showcase() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const view = VIEWS[active];

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + VIEWS.length) % VIEWS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="showcase" aria-labelledby="showcase-title" className="scroll-mt-16 bg-burgundy text-ivory">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-28">
        <div className="lg:col-span-5" data-reveal>
          <h2 id="showcase-title" className="font-serif text-[2.3rem] leading-[1.08] text-ivory sm:text-[3.2rem]">
            See Evermory <em className="italic text-blush">in action.</em>
          </h2>

          {/* Phones: a pill-shaped segmented control. Desktop: stacked buttons, the chosen one filled and showing its description. */}
          <div
            role="tablist"
            aria-label="Screens"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="mt-10 grid grid-cols-4 gap-1 rounded-full bg-wine/70 p-1 ring-1 ring-champagne/25 lg:grid-cols-1 lg:gap-3 lg:rounded-none lg:bg-transparent lg:p-0 lg:ring-0"
          >
            {VIEWS.map((v, i) => {
              const selected = i === active;
              return (
                <button
                  key={v.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${v.id}`}
                  aria-selected={selected}
                  aria-controls="showcase-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={`min-h-11 rounded-full px-2 text-center text-sm font-semibold transition-all duration-300 lg:rounded-2xl lg:border lg:px-6 lg:py-4 lg:text-left ${
                    selected
                      ? "bg-ivory text-burgundy shadow-[0_6px_18px_-8px_rgb(0_0_0/0.5)] lg:border-ivory"
                      : "text-ivory/75 hover:bg-ivory/10 hover:text-ivory lg:border-champagne/30"
                  }`}
                >
                  <span className="lg:font-serif lg:text-[1.4rem] lg:font-medium">{v.label}</span>
                  {selected && <span className="mt-1 hidden text-[0.95rem] font-normal text-burgundy/75 lg:block">{v.body}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div id="showcase-panel" role="tabpanel" aria-labelledby={`tab-${view.id}`} className="lg:col-span-7">
          <div key={view.id} className="animate-fade-up">
            <div className="flex min-h-[28rem] items-center justify-center sm:min-h-[34rem]">
              {view.device === "phone" ? (
                <PhoneFrame image={view.image} className="w-[15rem] sm:w-[17rem]" sizes="17rem" />
              ) : (
                <BrowserFrame image={view.image} className="w-full" sizes="(min-width: 1024px) 40rem, 92vw" />
              )}
            </div>
            <div className="mt-8 text-center lg:hidden">
              <p className="text-ivory/85">{view.body}</p>
            </div>
            <p className="mt-4 text-center lg:mt-8">
              <Link href={view.href} className="inline-flex min-h-11 items-center gap-2 font-semibold text-champagne underline-offset-4 hover:underline">
                {view.cta} <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
