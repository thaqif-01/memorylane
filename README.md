# Evermory

**Every moment, remembered forever.**

Evermory is a digital wedding guestbook. Guests scan a QR code, add a photo and
a few words, and everything gathers in one album the couple can keep. It also
adapts to corporate annual dinners, birthdays and other special events.

The site has two parts:

- **Real customer events** at `/[slug]` (the first is `/thaqif-aina`), backed by
  Supabase: database, photo storage, organiser sign-in and Row Level Security.
  See [Customer events (Supabase)](#customer-events-supabase).
- **The marketing site and sample demo** (`/`, `/event/demo`, `/admin`,
  `/themes`), which still runs entirely in the browser with sample data.

(The project folder and repository are still called `memorylane`, the
prototype's earlier name. Renaming them is optional and doesn't affect the site.)

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Other scripts: `npm run lint`, `npm run build`, `npm start` (serves the production build).

**Demo organiser sign-in** (also shown on the sign-in page):
`host@evermory.demo` / `memories2026`

## Brand

| | |
| --- | --- |
| Colours | Burgundy `#3A000C` (headings, footer, admin sidebar), Dark maroon `#550B18` (primary buttons), Wine `#75162E` (accent, active states), Warm cream `#F2E5C5` (bands, text on burgundy). Lighter creams for page and card backgrounds are derived from it in `app/globals.css`. |
| Type | Playfair Display for headings and the wordmark, Lato for body, buttons and navigation |
| Logo | `components/layout/logo.tsx`: `Logo` (emblem + wordmark), `Logo variant="compact"` (wordmark only), `EvermoryEmblem` (standalone E in an arch) |
| Favicon | `app/icon.svg`, plus `app/apple-icon.png` for home-screen icons |
| Motif | The arch: around the E emblem, the hero photo and the guest invitation card |
| Botanicals | Fine-line rose and leaf artwork used as stationery-style decoration (see below) |

## Botanical artwork

Decorative florals are lightweight, single-colour SVG line drawings. The site
uses each one as a CSS mask and paints it in the surrounding text colour, so the
same file appears in wine on cream and in cream on burgundy.

| Artwork | File in `public/images/botanicals/` | Used for |
| --- | --- | --- |
| Rose corner spray | `florals/rose-corner-spray.svg` | Hero corners, wedding feature, invitation card, closing section, sign-in photo |
| Single rose bloom | `florals/rose-bloom.svg` | Small ornaments, list markers, footer |
| Rose sprig divider | `decorations/rose-sprig-divider.svg` | Section dividers, invitation and upload headers, album title |
| Leaf branch | `decorations/leaf-branch.svg` | Side accents |

Use them through the reusable component in `components/ui/botanical.tsx`, for
example `<Botanical name="roseSprigDivider" className="w-44 text-wine/70" />`.
The `flip` prop mirrors a drawing for other corners. Every drawing is listed in
`lib/botanical-assets.ts`.

To replace one, save your own **single-colour** SVG or transparent PNG at the
same path. For a full-colour illustration, set its `mode` to `"image"` in
`lib/botanical-assets.ts` so it is shown as-is instead of being recoloured.

### Botanical template watercolor florals

The Botanical event template uses one hand-painted watercolor illustration,
`assets/botanical/floral-frame-source.webp` (transparent), cut into three
arrangements (`cluster`, `spray`, `posy`) and recoloured for each of the five
palettes into `public/images/botanical/<palette>/`. The recolour is selective:
petals, pale flowers and foliage are each shifted to the palette's colours in
OKLCH while lightness, texture and transparency are kept. After changing the
source or the colour rules, rebuild with:

```bash
node scripts/build-botanical-florals.mjs
```

Each palette's image paths live in `lib/event-design.ts` (`florals`), and
`themeStyle()` exposes them as `--bf-art-cluster`, `--bf-art-spray` and
`--bf-art-posy`, so `<FloralArt piece="cluster" />` always shows the active
palette's version.

## Routes

| Route | What it is |
| --- | --- |
| `/` | Wedding-focused homepage: hero, how it works, occasions, sample album, for hosts |
| `/event/demo` | Guest invitation for Aisyah & Daniel's wedding (styled by event category) |
| `/event/demo/upload` | Guest upload: take or choose a photo, preview, caption, name, moment |
| `/event/demo/album` | Shared album: masonry gallery, captions, names, hearts, photo detail view |
| `/admin/login` | Simulated organiser sign-in |
| `/admin` | Overview: totals, recent uploads, event status, download all |
| `/admin/memories` | Manage memories: preview, download, select, ZIP, hide, delete |
| `/admin/event` | Edit couple names, event title, date, venue, welcome message, cover image, category |
| `/admin/qr` | QR code preview, colour and size options, PNG download, copy link |
| `/admin/settings` | Gallery visibility, access code, participation toggles, reset demo data |
| `/themes` and `/themes/[wedding, annual-dinner, birthday, special-event]` | Event theme previews |
| `/[slug]` | **Real event.** Guest invitation from the QR code, with "Share Your Memories" upload |
| `/[slug]/album` | **Real event.** Shared gallery of every guest's photos |
| `/[slug]/admin/login` | **Real event.** Organiser sign-in (Supabase Auth) |
| `/[slug]/admin` | **Real event.** Dashboard: overview, manage/delete/ZIP memories, event settings, cover image, QR code |

## Project structure

```
app/                     Routes (App Router), global styles, favicon
components/
  layout/                Header, footer, logo, demo strip
  marketing/             Homepage sections
  event/                 Invitation (shared by every theme), upload form, preview card
  gallery/               Album, masonry grid, memory card and modal, heart button
  admin/                 Dashboard shell and panels
  ui/                    Button, modal (native <dialog>), switch, demo label
lib/
  types.ts               Event, memory and settings types
  mock-data.ts           Sample event, 16 seed memories, occasions, demo credentials
  image-assets.ts        Central map of every image path, size and alt text
  themes.ts              The four event themes and their preview content
  demo-store.ts          Shared client state (the one place a backend would plug in)
  image-utils.ts         Upload validation and in-browser resizing
  download.ts            Single-photo and ZIP downloads
  format.ts              Date formatting (fixed locale and timezone)
public/images/           Placeholder photos (see below)
scripts/generate-placeholders.mjs
```

## Replacing the placeholder images

Every image is a soft, clearly labelled placeholder. Replace them one at a time
by saving your photo **at the same path with the same aspect ratio**:

| # | What | Path in `public/images/` | Ratio |
| --- | --- | --- | --- |
| 1 | Homepage wedding hero | `wedding/home-hero-wedding.jpg` | 4:5 |
| 1 | Hero detail photo (overlapping print) | `wedding/home-hero-detail.jpg` | 4:5 |
| 2 | Wedding event cover | `wedding/wedding-cover.jpg` | 16:9 |
| 2 | Wedding occasion card | `wedding/occasion-wedding.jpg` | 4:5 |
| 3 | Wedding gallery samples (16) | `wedding/gallery/gallery-01-first-look.jpg` … `gallery-16-handwritten-note.jpg` | 4:5, 3:2 or 1:1 (named in `lib/image-assets.ts`) |
| 4 | Corporate annual dinner | `annual-dinner/annual-dinner-cover.jpg`, `annual-dinner/occasion-annual-dinner.jpg` | 16:9, 4:5 |
| 5 | Birthday celebration | `birthday/birthday-cover.jpg`, `birthday/occasion-birthday.jpg` | 16:9, 4:5 |
| 6 | Special event | `special-events/special-events-cover.jpg`, `special-events/occasion-special-events.jpg` | 16:9, 4:5 |

If a replacement uses a different ratio, update its `width`/`height` in
`lib/image-assets.ts` so the layout reserves the right space. Alt text lives in
the same file. Images are always cropped with `object-cover`, never stretched.

`node scripts/generate-placeholders.mjs` recreates any missing placeholder. It
never overwrites existing files unless you pass `--force`.

## What is simulated

| Feature | In this prototype | Needs a real backend later |
| --- | --- | --- |
| Guest uploads | Resized in the browser, stored as data URLs in `localStorage`; may vanish on refresh or when storage fills | Upload to object storage, server-side validation, moderation |
| Album and hearts | Shared React state mirrored to `localStorage`, per browser only | Database tables, real-time updates across guests, one heart per guest |
| Organiser sign-in | Compares against the demo credentials in the browser; sets a `sessionStorage` flag (no password stored). **Not security.** | Real auth (e.g. Supabase Auth), server-side session checks, row-level security |
| Dashboard protection | Client-side redirect only | Server-verified access to every admin route and API |
| Event editing, submissions open/closed, cover choice | Saved in `localStorage` | Persisted per event, enforced on upload, real cover uploads |
| Gallery visibility, access code, approval | Visual settings only, not enforced | Enforcement in the API and storage policies |
| Hide / delete | Changes local demo state | Soft delete, audit trail, storage cleanup |
| Downloads and ZIP | Built in the browser with JSZip from the images on this site | Server-side ZIP of original files for large events |
| QR code | Generated in the browser, links to `/event/demo` on the current host | Per-event short links |
| Creating a guestbook | "Create Your Wedding Guestbook" opens the demo dashboard | Sign-up, event creation, payments |

This table describes the sample demo only. Real customer events use Supabase
(see above) and share none of this simulated state.

## Live film camera

"Take a photo" on the guest upload page (demo and real events) opens a
full-screen camera that shows the phone's camera live with a film look applied.
The guest picks a look, optionally keeps the orange date stamp, takes the shot,
then retakes or uses it. The result is an ordinary JPEG, so it goes through the
same frame picker and upload path as any other photo.

| File | What it does |
| --- | --- |
| `lib/camera/filters.ts` | The looks (Sunday Film, Golden Hour, Soft Rose, Flash Roll, Mono Grain, Midnight, plus Original) as plain numbers. Add or tune a look here. |
| `lib/camera/renderer.ts` | The WebGL shader that draws the live picture and the saved photo, so they match. |
| `lib/camera/date-stamp.ts` | The seven-segment date stamp. |
| `components/camera/live-camera.tsx` | The camera screen: permission handling, look picker, shutter, review. |

Everything runs in the browser; video is never recorded or uploaded, only the
photo a guest chooses to share. The camera needs HTTPS (or localhost). When it
is denied, busy, missing, or blocked by an in-app browser, the screen offers
"Use my phone's camera", which opens the phone's own camera app as before. The
camera code is loaded only when a guest taps the button.

## Customer events (Supabase)

Every customer event (`thaqif-aina`, later `daniel-aishah`, `akmal-sarah`, …)
runs on the same code and the same Supabase project. An event is a row in
`events`; its guest page, album, dashboard, storage folder and organisers all
hang off that row. **Adding a wedding means adding rows, not copying code.**

### How it fits together

| Piece | Where |
| --- | --- |
| Schema, RLS, storage bucket and policies | `supabase/migrations/20261106000000_events_memories.sql` |
| First event (Alt Thaqif & Nuren Aina) | `supabase/seed/01_thaqif_aina_event.sql` |
| Give an organiser access to an event | `supabase/seed/02_link_organiser.sql` |
| Supabase clients (browser, organiser session, anon, service role) | `lib/supabase/` |
| Data access layer and the organiser access check | `lib/events/server.ts` |
| Guest upload API (signed upload URLs, then record) | `app/api/events/[slug]/uploads`, `app/api/events/[slug]/memories` |
| Organiser server actions (delete, settings, cover, downloads) | `app/[slug]/admin/actions.ts` |
| Pages | `app/[slug]/…` |
| Baby blue floral theme components | `components/wedding/` |
| Watercolour florals (generated, replaceable) | `public/images/botanicals/wedding/`, `scripts/generate-wedding-florals.mjs` |
| Session refresh for organiser pages | `proxy.ts` |

### Security model

- **Guests** (anonymous) can read active events and their memories. They cannot
  write to any table or touch storage directly. A submission is two server
  requests: the first checks the event is active and uploads are open, then
  hands out one signed upload URL per photo for a path the server chooses
  (`events/<event id>/memories/<memory id>/…`). The second checks each file
  exists in storage, is at most 10 MB and is JPG/PNG/WebP, then writes the rows
  with the service role. The bucket enforces the same size and type limits.
- **Photos are private.** The `memories` bucket is not public; the album gets
  signed URLs that expire after an hour.
- **Organisers** sign in with Supabase Auth. Every dashboard page and server
  action calls `getOrganiserAccess(slug)`, which verifies the session with
  Supabase and checks `event_organisers` for that exact event. Their changes
  then run through their own session, so RLS checks again in the database: an
  organiser can only read, edit or delete their own event, even with a forged
  request. They can edit presentation fields only (not slug, theme or active).
- **Nobody can create events or organiser links through the API**: do that in
  the SQL editor.
- The service role key is read only in `lib/supabase/server.ts`, which imports
  `server-only`, so bundling it into browser code fails the build.

### One-time setup

1. **Create a Supabase project** at supabase.com (region: Southeast Asia
   (Singapore) is closest to Malaysian guests).
2. **Run the SQL** in Supabase → SQL Editor, in this order:
   `supabase/migrations/20261106000000_events_memories.sql`, then
   `supabase/seed/01_thaqif_aina_event.sql`. This creates the tables, policies,
   the private `memories` bucket (10 MB limit, JPG/PNG/WebP only) and the
   `thaqif-aina` event.
3. **Turn off public sign-ups**: Authentication → Sign In / Providers → keep
   Email enabled, switch off "Allow new users to sign up".
4. **Create the organiser**: Authentication → Users → Add user → Create new
   user, with their email and a strong password, tick "Auto Confirm User".
5. **Link them to the event**: put their email in
   `supabase/seed/02_link_organiser.sql` and run it. It should return one row.
6. **Environment variables**: copy `.env.example` to `.env.local` and fill in
   the values from Project Settings → API (Data API / API Keys). Add the same
   four variables in Vercel → evermory → Settings → Environment Variables
   (Production and Preview), then redeploy.

| Variable | Secret? |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | No |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`; legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` also works) | No |
| `SUPABASE_SECRET_KEY` (`sb_secret_…`; legacy `SUPABASE_SERVICE_ROLE_KEY` also works) | **Yes**: server only |
| `NEXT_PUBLIC_SITE_URL` (`https://evermory.nyoptech.my`) | No |

### Adding another wedding

```sql
insert into public.events (slug, groom_name, bride_name)
values ('daniel-aishah', 'Daniel', 'Aishah');
```

Then create that couple's organiser user and run `02_link_organiser.sql` with
the new slug and email. Their pages are live at `/daniel-aishah` immediately.

### Testing an event

- Guest: open `/thaqif-aina` on a phone, tap **Share Your Memories**, choose or
  take photos, add a name and wish, submit, then open **View the Album**.
- Organiser: `/thaqif-aina/admin/login`. Check totals, delete a photo, select
  several and download a ZIP (photos plus `memories.csv` and `README.txt`),
  change the date/venue in Settings and see the guest page update, upload a
  cover image, pause uploads, and download the QR PNG.
- Access: sign in as an organiser of a different event and open
  `/thaqif-aina/admin`; you should see "This dashboard isn't yours".

### Known limits

- No rate limiting or CAPTCHA on guest uploads yet; a determined visitor could
  upload many photos. Worth adding before large public events.
- If a guest closes the page mid-upload, already-uploaded files can remain in
  storage without a database row (invisible to everyone). A periodic cleanup
  could remove them.
- Photos are stored resized to 2560px on the long edge (plenty for prints up
  to roughly A4), not as the camera's original file.

## Deploying the prototype to Vercel

The sample demo needs no environment variables. Customer events need the four
Supabase variables listed under [One-time setup](#one-time-setup).

1. Push this folder to its GitHub repository.
2. On vercel.com, choose **Add New → Project** and import the repository.
   Vercel detects Next.js automatically; keep the default build settings.
3. Click **Deploy**. Every later push to the main branch redeploys.

Alternatively, from this folder: `npx vercel` for a preview deployment, then
`npx vercel --prod`.

After deploying, the QR code will automatically point at the deployed address.
Each visitor's demo data stays in their own browser.
