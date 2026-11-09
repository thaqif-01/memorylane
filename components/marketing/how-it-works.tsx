// Three plain steps, read top to bottom like a short printed programme.
const STEPS = [
  {
    title: "Create your event and receive your QR code.",
    body: "Add your event name, date and cover photo, pick a template, and get a QR code ready to print for tables, signage and invitations.",
  },
  {
    title: "Guests scan, upload photos or videos and leave messages.",
    body: "They open your event page in their phone browser. No app to download and no account to create.",
  },
  {
    title: "Organisers collect and download all the memories.",
    body: "Everything arrives in one private dashboard. Save single photos or download the whole collection as a ZIP.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="scroll-mt-16 bg-card">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:py-28">
        <div className="lg:col-span-4">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-moss">How it works</p>
          <h2 id="how-it-works-title" className="mt-4 font-serif text-[2.1rem] leading-[1.12] sm:text-[2.7rem]">
            One QR code. Three simple steps.
          </h2>
        </div>

        <ol className="lg:col-span-7 lg:col-start-6">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="grid grid-cols-[3.25rem_1fr] gap-x-4 border-t border-line py-8 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[4.5rem_1fr]"
            >
              <span aria-hidden className="font-serif text-[2.4rem] leading-none text-sand sm:text-5xl">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-serif text-[1.4rem] leading-snug sm:text-[1.6rem]">{step.title}</h3>
                <p className="mt-3 max-w-xl leading-relaxed text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
