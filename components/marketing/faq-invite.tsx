import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

const v = (d: string, t?: string) => ({ "--d": d, ...(t ? { "--t": t } : {}) }) as CSSProperties;

/** Two speech bubbles in conversation, one asking, one answering. Original artwork. */
function BubbleArt() {
  return (
    <svg aria-hidden viewBox="0 0 120 100" className="h-full w-full">
      {/* the answer, behind */}
      <g className="bob" style={v("-1.6s", "5.5s")}>
        <path d="M58 30 h44 a12 12 0 0 1 12 12 v18 a12 12 0 0 1 -12 12 h-6 l2 10 l-12 -10 h-28 a12 12 0 0 1 -12 -12 v-18 a12 12 0 0 1 12 -12 Z" fill="#F3E3DA" stroke="#A77D7D" strokeWidth="1.6" strokeLinejoin="round" />
        {[70, 80, 90].map((x, i) => (
          <circle key={x} className="twinkle" style={v(`${i * 0.35}s`, "1.8s")} cx={x} cy={51} r={3} fill="#A77D7D" />
        ))}
      </g>
      {/* the question, in front */}
      <g className="bob" style={v("0s", "5s")}>
        <path d="M14 12 h42 a12 12 0 0 1 12 12 v20 a12 12 0 0 1 -12 12 h-24 l-12 11 l2 -11 h-8 a12 12 0 0 1 -12 -12 v-20 a12 12 0 0 1 12 -12 Z" fill="#570D13" />
        <path d="M30 27 c0 -6 5 -9 9 -9 c5 0 9 3 9 8 c0 6 -8 6 -8 12" fill="none" stroke="#F7EDDD" strokeWidth="3" strokeLinecap="round" />
        <circle cx={40} cy={45} r={2.2} fill="#F7EDDD" />
      </g>
      <g transform="translate(108 14)">
        <path className="twinkle" style={v("0.8s")} d="M0 -6 C0.7 -2 2 -0.7 6 0 C2 0.7 0.7 2 0 6 C-0.7 2 -2 0.7 -6 0 C-2 -0.7 -0.7 -2 0 -6 Z" fill="#C5AA85" />
      </g>
    </svg>
  );
}

/**
 * Homepage invitation to the FAQ page: a compact cream strip with a small
 * animated conversation, a heading and one link. The full list lives at /faq.
 */
export function FaqInvite() {
  return (
    <section aria-labelledby="faq-invite-title" className="bg-ivory">
      <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28">
        <div
          data-reveal
          className="group mx-auto flex max-w-4xl flex-col items-center gap-5 rounded-[2rem] border border-line bg-cream px-6 py-8 text-center shadow-[0_24px_50px_-40px_rgb(68_5_18/0.5)] sm:flex-row sm:gap-7 sm:px-9 sm:py-7 sm:text-left"
        >
          <div className="size-24 shrink-0 sm:size-28">
            <BubbleArt />
          </div>
          <div className="flex-1">
            <h2 id="faq-invite-title" className="font-serif text-[2rem] leading-tight sm:text-[2.3rem]">
              Have <em className="font-normal italic text-rosewood">questions?</em>
            </h2>
            <p className="mt-1.5 text-[1.08rem] text-muted">Find quick answers in our FAQ.</p>
          </div>
          <Link
            href="/faq"
            className="inline-flex h-13 shrink-0 items-center gap-2 rounded-[3px] bg-burgundy px-7 font-semibold text-ivory transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-wine"
          >
            Explore FAQs
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
