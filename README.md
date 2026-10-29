# MemoryLane

**Every guest. Every moment. One beautiful collection.**

An interactive frontend prototype of a digital guestbook: guests scan a QR code,
add a photo and a caption, and everything gathers in one shared album the hosts
can manage and download.

> **This is a demo.** There is no backend, database, real authentication or
> file storage. Everything runs in the browser with sample data.

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Other scripts: `npm run lint`, `npm run build`, `npm start` (serves the production build).

**Demo organiser sign-in** (also shown on the sign-in page):
`host@memorylane.demo` / `memories2026`

## Routes

| Route | What it is |
| --- | --- |
| `/` | Marketing homepage: hero, how it works, occasions, sample album, for hosts, CTA |
| `/event/demo` | Guest invitation for Aisyah & Daniel's wedding (themed by event category) |
| `/event/demo/upload` | Guest upload: camera or library, preview, caption, name, confirmation |
| `/event/demo/album` | Shared album: masonry grid, moment filters, sorting, detail modal, hearts |
| `/admin/login` | Simulated organiser sign-in |
| `/admin` | Dashboard overview: stats, recent uploads, event status, download all |
| `/admin/memories` | Manage memories: search, filter, preview, hide, delete, single or ZIP download |
| `/admin/event` | Edit event name, welcome message, date, venue, category; open/close submissions |
| `/admin/qr` | QR code preview, colour and size options, PNG download, copy link |
| `/admin/settings` | Gallery visibility, access code, participation toggles, reset demo data |
| `/themes` and `/themes/[wedding, annual-dinner, birthday, special-event]` | Theme previews |

## Project structure

```
app/                     Routes (App Router)
  admin/login/           Sign-in page
  admin/(dashboard)/     Dashboard pages, wrapped by the demo session guard
  event/demo/            Invitation, upload and album
  themes/                Theme previews
components/
  layout/                Header, footer, logo, demo strip
  marketing/             Homepage sections
  event/                 Invitation (shared by all themes), upload form, preview card
  gallery/               Album, masonry grid, memory card and modal, like button
  admin/                 Dashboard shell and panels
  ui/                    Button, modal (native <dialog>), switch, demo badge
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

All images are local placeholders in `public/images/`, grouped as `branding/`,
`wedding/`, `annual-dinner/`, `birthday/`, `special-events/` and `gallery/`.
Each file name says what the final photo should show, and the label baked into
each placeholder gives its aspect ratio.

To replace one, save your photo **at the same path with the same aspect ratio**
(4:5 portrait, 3:2 landscape, 1:1 square or 16:9 cover). If the ratio changes,
update its `width`/`height` in `lib/image-assets.ts` so the layout reserves the
right space. Alt text lives in the same file.

`node scripts/generate-placeholders.mjs` recreates any missing placeholder. It
never overwrites existing files unless you pass `--force`.

## What is simulated

| Feature | In this prototype | Needs a real backend later |
| --- | --- | --- |
| Guest uploads | Resized in the browser, stored as data URLs in `localStorage`; may vanish on refresh or when storage fills | Upload to object storage, server-side validation, virus/NSFW checks |
| Album and likes | Shared React state mirrored to `localStorage`, per browser only | Database tables, real-time updates across guests, one heart per guest |
| Organiser sign-in | Compares against the demo credentials in the browser; sets a `sessionStorage` flag (no password stored). **Not security.** | Real auth (e.g. Supabase Auth), server-side session checks, row-level security |
| Dashboard protection | Client-side redirect only | Server-verified access to every admin route and API |
| Event editing, submissions open/closed | Saved in `localStorage` | Persisted per event, enforced on upload |
| Gallery visibility, access code, approval | Visual settings only, not enforced | Enforcement in the API and storage policies |
| Hide / delete | Changes local demo state | Soft delete, audit trail, storage cleanup |
| Downloads and ZIP | Built in the browser with JSZip from the images on this site | Server-side ZIP of original files for large events |
| QR code | Generated in the browser, links to `/event/demo` on the current host | Per-event short links |
| Multiple events | One sample event | Event creation, ownership, billing |

`lib/demo-store.ts` is the single integration point: replace the bodies of
`demoActions` with API calls and the initial `load()` with a fetch, and the
components can stay as they are. Supabase is intentionally **not** installed yet.

## Deploying the prototype to Vercel

No environment variables are needed.

1. Push this folder to its own GitHub repository.
2. On vercel.com, choose **Add New → Project** and import the repository.
   Vercel detects Next.js automatically; keep the default build settings.
3. Click **Deploy**. Every later push to the main branch redeploys.

Alternatively, from this folder: `npx vercel` for a preview deployment, then
`npx vercel --prod`.

After deploying, the QR code will automatically point at the deployed address.
Each visitor's demo data stays in their own browser.
