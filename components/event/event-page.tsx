"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { MemoryImage } from "@/components/gallery/memory-image";
import { useDemoState } from "@/lib/demo-store";
import { THEMES } from "@/lib/themes";
import { EventInvitation } from "./event-invitation";

export function EventPage() {
  const { event, memories } = useDemoState();
  const theme = THEMES[event.category];
  const visible = memories.filter((m) => !m.hidden);
  const latest = [...visible].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);

  return (
    <EventInvitation
      theme={theme}
      content={{
        name: event.name,
        date: event.date,
        venue: event.venue,
        welcomeMessage: event.welcomeMessage,
        cover: event.coverImage,
      }}
      uploadHref="/event/demo/upload"
      albumHref="/event/demo/album"
      submissionsOpen={event.submissionsOpen}
    >
      {latest.length > 0 && (
        <section aria-labelledby="latest-title" className="mx-auto mt-16 max-w-4xl">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="latest-title" className={`text-2xl ${theme.classes.heading}`}>
              Shared so far
            </h2>
            <Link href="/event/demo/album" className={`inline-flex items-center gap-1 text-sm font-medium ${theme.classes.accent} hover:underline`}>
              {visible.length} {visible.length === 1 ? "memory" : "memories"} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {latest.map((memory) => (
              <li key={memory.id}>
                <Link href="/event/demo/album" className={`block overflow-hidden ${theme.classes.radius}`}>
                  <MemoryImage
                    image={{ ...memory.image, width: 1, height: 1 }}
                    sizes="(min-width: 640px) 220px, 45vw"
                    imageClassName="transition-transform duration-500 hover:scale-[1.04]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </EventInvitation>
  );
}
