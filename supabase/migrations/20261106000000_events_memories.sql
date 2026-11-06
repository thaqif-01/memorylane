-- Evermory: multi-event guestbooks.
--
-- One Supabase project serves every customer event. Each event is a row in
-- `events`; its guest page, album, admin dashboard and storage folder are all
-- keyed by that row's id. Adding a new wedding means inserting a row (and an
-- organiser link), never copying frontend code.
--
-- Security model
--   * Guests (anon) can read active events and their memories. They cannot
--     write to any table or upload to storage directly: the Next.js server
--     validates every submission and writes with the service role.
--   * Organisers (authenticated) can read, edit and delete only the events
--     they are linked to in `event_organisers`. Row Level Security enforces
--     this in the database, so a forged client request cannot reach another
--     customer's event.
--   * Nobody can create events or organiser links through the API. Do that in
--     the SQL editor (see supabase/seed/).
--
-- Run this whole file once in the Supabase SQL editor. It is safe to re-run.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  groom_name text not null,
  bride_name text not null,
  event_title text not null default 'The Wedding of',
  -- Null until the couple confirms it; the guest page shows a placeholder.
  event_date date,
  venue text,
  welcome_message text,
  -- Storage path inside the `memories` bucket, e.g. events/<id>/cover/<file>.jpg
  cover_image text,
  theme text not null default 'baby-blue-floral',
  -- Inactive events disappear from the public site entirely.
  is_active boolean not null default true,
  -- Organisers can pause guest uploads while keeping the album visible.
  uploads_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint events_slug_format check (
    slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    and char_length(slug) between 3 and 60
    -- Top-level routes of the Next.js app that a slug must never shadow.
    and slug not in ('admin', 'api', 'event', 'themes', 'login', 'icon', 'apple-icon')
  ),
  constraint events_groom_name_length check (char_length(groom_name) between 1 and 80),
  constraint events_bride_name_length check (char_length(bride_name) between 1 and 80),
  constraint events_title_length check (char_length(event_title) between 1 and 120),
  constraint events_venue_length check (venue is null or char_length(venue) <= 200),
  constraint events_welcome_length check (welcome_message is null or char_length(welcome_message) <= 600),
  constraint events_theme_known check (theme in ('baby-blue-floral')),
  constraint events_cover_in_folder check (
    cover_image is null or cover_image like 'events/' || id::text || '/cover/%'
  )
);

create table if not exists public.event_organisers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'owner',
  created_at timestamptz not null default now(),
  constraint event_organisers_role check (role in ('owner', 'editor')),
  constraint event_organisers_unique unique (event_id, user_id)
);

create index if not exists event_organisers_user_idx on public.event_organisers (user_id);

create table if not exists public.memories (
  id uuid primary key,
  event_id uuid not null references public.events (id) on delete cascade,
  -- Photos sent together in one "Share Your Memories" submission share an id,
  -- which is how the dashboard counts guest contributions.
  submission_id uuid not null,
  guest_name text not null,
  caption text,
  -- Full-size photo and gallery thumbnail, both inside the event's folder.
  image_path text not null unique,
  thumb_path text not null,
  width integer,
  height integer,
  size_bytes integer,
  created_at timestamptz not null default now(),

  constraint memories_guest_name_length check (char_length(guest_name) between 1 and 80),
  constraint memories_caption_length check (caption is null or char_length(caption) <= 500),
  constraint memories_image_in_folder check (image_path like 'events/' || event_id::text || '/memories/%'),
  constraint memories_thumb_in_folder check (thumb_path like 'events/' || event_id::text || '/memories/%'),
  constraint memories_dimensions check (
    (width is null or width between 1 and 10000) and (height is null or height between 1 and 10000)
  )
);

create index if not exists memories_event_created_idx on public.memories (event_id, created_at desc);
create index if not exists memories_submission_idx on public.memories (event_id, submission_id);

-- Keep updated_at honest on edits from the dashboard.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Authorisation helpers
-- ---------------------------------------------------------------------------

-- True when the signed-in user organises the given event. SECURITY DEFINER so
-- policies on other tables can consult event_organisers without granting
-- broader read access to it.
create or replace function public.is_event_organiser(target_event uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.event_organisers eo
    where eo.event_id = target_event
      and eo.user_id = (select auth.uid())
  );
$$;

-- Same check for a storage object name such as events/<event id>/cover/x.jpg.
-- Compares as text so a malformed folder name simply fails instead of raising.
create or replace function public.is_event_organiser_for_object(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (storage.foldername(object_name))[1] = 'events'
    and exists (
      select 1
      from public.event_organisers eo
      where eo.event_id::text = (storage.foldername(object_name))[2]
        and eo.user_id = (select auth.uid())
    );
$$;

revoke all on function public.is_event_organiser(uuid) from public;
revoke all on function public.is_event_organiser_for_object(text) from public;
grant execute on function public.is_event_organiser(uuid) to anon, authenticated;
grant execute on function public.is_event_organiser_for_object(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Table privileges: least privilege first, RLS second
-- ---------------------------------------------------------------------------

alter table public.events enable row level security;
alter table public.event_organisers enable row level security;
alter table public.memories enable row level security;

revoke all on public.events, public.event_organisers, public.memories from anon, authenticated;

grant select on public.events to anon, authenticated;
-- Organisers may change presentation fields only, never the slug, theme,
-- active flag or id.
grant update (
  groom_name, bride_name, event_title, event_date, venue, welcome_message, cover_image, uploads_enabled
) on public.events to authenticated;

grant select on public.memories to anon, authenticated;
grant delete on public.memories to authenticated;

grant select on public.event_organisers to authenticated;

-- The server (service role, never sent to browsers) records guest uploads.
-- Granted explicitly so this works even when the project doesn't expose new
-- tables automatically.
grant select, insert, update, delete on public.events, public.event_organisers, public.memories to service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security policies
-- ---------------------------------------------------------------------------

drop policy if exists "Active events are public" on public.events;
create policy "Active events are public"
  on public.events for select
  to anon, authenticated
  using (is_active or public.is_event_organiser(id));

drop policy if exists "Organisers update their events" on public.events;
create policy "Organisers update their events"
  on public.events for update
  to authenticated
  using (public.is_event_organiser(id))
  with check (public.is_event_organiser(id));

drop policy if exists "Memories of active events are public" on public.memories;
create policy "Memories of active events are public"
  on public.memories for select
  to anon, authenticated
  using (
    exists (select 1 from public.events e where e.id = event_id and e.is_active)
    or public.is_event_organiser(event_id)
  );

drop policy if exists "Organisers delete their memories" on public.memories;
create policy "Organisers delete their memories"
  on public.memories for delete
  to authenticated
  using (public.is_event_organiser(event_id));

drop policy if exists "Organisers see their own links" on public.event_organisers;
create policy "Organisers see their own links"
  on public.event_organisers for select
  to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Storage: one private bucket, one folder per event
-- ---------------------------------------------------------------------------
--   events/<event id>/memories/<memory id>/full.jpg   guest photo
--   events/<event id>/memories/<memory id>/thumb.jpg  gallery thumbnail
--   events/<event id>/cover/<file>.jpg                cover image
--
-- The bucket is private. Guests receive short-lived signed URLs from the
-- server, both to upload (after validation) and to view photos. The bucket
-- itself rejects anything over 10 MB or outside JPG, PNG and WebP.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('memories', 'memories', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- No anon policies at all: guests never touch storage without a signed URL.

drop policy if exists "Organisers read their event files" on storage.objects;
create policy "Organisers read their event files"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'memories' and public.is_event_organiser_for_object(name));

drop policy if exists "Organisers delete their event files" on storage.objects;
create policy "Organisers delete their event files"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'memories' and public.is_event_organiser_for_object(name));

-- Organisers may upload only cover images, only into their own event folder.
drop policy if exists "Organisers upload covers" on storage.objects;
create policy "Organisers upload covers"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'memories'
    and (storage.foldername(name))[3] = 'cover'
    and public.is_event_organiser_for_object(name)
  );
