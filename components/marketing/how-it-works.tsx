import { Heart, ImagePlus, QrCode } from "lucide-react";

const STEPS = [
  { icon: QrCode, title: "Scan the QR code", body: "Any phone camera opens your event." },
  { icon: ImagePlus, title: "Share photos and messages", body: "A name, a photo, a wish. Done." },
  { icon: Heart, title: "Keep every memory", body: "One gallery, ready to download." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-16 bg-cream">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-8 lg:py-28">
        <h2 id="how-title" data-reveal className="text-center font-serif text-[2.3rem] leading-[1.08] sm:text-[3.2rem]">
          Scan. Share. <em className="italic text-rosewood">Remember.</em>
        </h2>

        <div className="relative mx-auto mt-12 max-w-sm sm:mt-14 sm:max-w-none lg:mt-20">
          {/* Hairline joining the three steps, hidden behind the icon circles */}
          <span aria-hidden className="absolute left-[16.7%] right-[16.7%] top-10 hidden h-px bg-champagne/70 sm:block" />
          <ol data-reveal="stagger" className="relative grid gap-8 sm:grid-cols-3 sm:gap-6">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="relative grid grid-cols-[4rem_1fr] items-center gap-x-5 sm:block sm:text-center">
                <span className="relative flex size-16 items-center justify-center rounded-full border border-champagne bg-ivory text-burgundy sm:mx-auto sm:size-20">
                  <Icon className="size-7 sm:size-8" strokeWidth={1.25} aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold tabular-nums tracking-[0.2em] text-rosewood sm:mt-6">0{i + 1}</p>
                  <h3 className="mt-1 font-serif text-[1.3rem] leading-tight sm:mt-2 sm:text-[1.45rem]">{title}</h3>
                  <p className="mt-1 text-muted sm:mt-2">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
