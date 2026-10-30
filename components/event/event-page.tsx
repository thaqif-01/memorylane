"use client";

import Link from "next/link";
import { MemoryImage } from "@/components/gallery/memory-image";
import { useDemoState } from "@/lib/demo-store";
import { THEMES } from "@/lib/themes";
import { EventInvitation } from "./event-invitation";

export function EventPage() {
  const { event, memories } = useDemoState();
  const theme = THEMES[event.category];
  const visible = memories.filter((m) => !m.hidden);
  const latest = [...visible].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);

  return (
    <EventInvitation
      theme={theme}
      content={{
        name: event.name,
        hosts: event.hosts,
        date: event.date,
        venue: event.venue,
        welcomeMessage: event.welcomeMessage,
        cover: event.coverImage,
      }}
      uploadHref="/event/demo/upload"
      albumHref="/event/demo/album"
      submissionsOpen={event.submissionsOpen}
    >
      <section aria-labelledby="shared-title" className="mx-auto mt-12 max-w-xl text-center">
        <h2 id="shared-title" className={`text-2xl ${theme.classes.heading}`}>
          {visible.length === 0
            ? "No memories shared yet"
            : `${visible.length} ${visible.length === 1 ? "memory" : "memories"} shared so far`}
        </h2>
        {visible.length === 0 ? (
          <p className={`mt-2 ${theme.classes.muted}`}>Be the first to add a photo from today.</p>
        ) : (
          <ul className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
            {latest.map((memory) => (
              <li key={memory.id}>
                <Link href="/event/demo/album" className={`block overflow-hidden ${theme.classes.radius}`} aria-label={`Open the album: ${memory.caption}`}>
                  <MemoryImage
                    image={{ ...memory.image, width: 1, height: 1 }}
                    sizes="(min-width: 640px) 180px, 31vw"
                    imageClassName="transition-transform duration-500 hover:scale-[1.04]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </EventInvitation>
  );
}
