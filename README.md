# Evermory

**Every moment, remembered forever.**

Evermory is a digital wedding guestbook. Guests scan a QR code, add a photo and
a few words, and everything gathers in one album the couple can keep. It also
adapts to corporate annual dinners, birthdays and other special events.

> **This is a demo.** There is no backend, database, real authentication or
> file storage. Everything runs in the browser with sample data.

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

`lib/demo-store.ts` is the single integration point: replace the bodies of
`demoActions` with API calls and the initial `load()` with a fetch, and the
components can stay as they are. Supabase is intentionally **not** installed yet.

## Deploying the prototype to Vercel

No environment variables are needed.

1. Push this folder to its GitHub repository.
2. On vercel.com, choose **Add New → Project** and import the repository.
   Vercel detects Next.js automatically; keep the default build settings.
3. Click **Deploy**. Every later push to the main branch redeploys.

Alternatively, from this folder: `npx vercel` for a preview deployment, then
`npx vercel --prod`.

After deploying, the QR code will automatically point at the deployed address.
Each visitor's demo data stays in their own browser.
