-- The first customer event: Alt Thaqif & Nuren Aina.
-- Run after the migration. Safe to re-run: an existing row is left untouched,
-- so edits made in the organiser dashboard are never overwritten.
--
-- The date and venue start empty. The guest page shows "Date to be announced"
-- and "Venue to be announced" until the organiser fills them in from the
-- dashboard (Event settings).

insert into public.events (slug, groom_name, bride_name, event_title, welcome_message, theme)
values (
  'thaqif-aina',
  'Alt Thaqif',
  'Nuren Aina',
  'The Wedding of',
  'Thank you for celebrating with us. Every smile, every hug and every little moment you capture today becomes part of our story. Please share your photos and wishes with us here.',
  'baby-blue-floral'
)
on conflict (slug) do nothing;
