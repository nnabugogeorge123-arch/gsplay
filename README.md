# G'splay — For Product Designers & Developers

A desktop-first, Disney+-inspired showcase shell for one operator working across design and delivery:
a hero stage for the featured build, a filterable project grid, a services/enquiry desk, a
certification vault and an editable profile. Projects live in Supabase Postgres — public to read,
owner-only to change — with a device-storage fallback when no project is connected.

## Stack

| Concern | Choice |
| --- | --- |
| Build | Vite 5 + React 18.3 + TypeScript 5.6 (`strict`) |
| Styling | Tailwind CSS 3.4, tokens ported from the design mock |
| Icons | lucide-react |
| Motion | framer-motion 11 (hover scale, layout animations, shared rail indicator) |
| Routing | react-router-dom 6 — `/`, `/services`, `/certifications`, `/profile` |
| Persistence | Supabase Postgres (`projects`) + Supabase Auth; device storage when unconnected |

## Run it

```bash
npm install
npm run dev        # http://localhost:5178
npm run build      # tsc -b && vite build -> dist/
npm run preview    # serve the production build on :4178
```

Connect Supabase either at build time (copy `.env.example` to `.env`, set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY`, restart `npm run dev`) or at runtime from **Settings → Connect Supabase**.
Run `supabase/schema.sql` in the SQL editor first. With no connection the app runs on device
storage and the top bar reads `Saved on this device`.

## What's in the shell

- **Navigation** — a slim fixed left rail on desktop (80 px, tooltips, a `layoutId` bar slides to
  the active item); below `md` it becomes a slide-out drawer behind a top-left menu button, with a
  blurred backdrop, Escape/backdrop close and auto-close on navigation.
- **Hero stage** — the featured project renders full-bleed with a category pill, description,
  `Open live site`, `Preview live` (sandboxed `<iframe>`, with a "this host may block framing"
  hint for Figma/Drive) and `Feature / Unfeature`. Clicking any card in the grid re-targets the
  hero.
- **Category tiles** — All / Services / Webs / APP / Figma Prototypes / Certifications, glowing
  border on hover and active state.
- **Project grid** — edit and remove inline for rows you own (remove needs a second click to
  confirm). Thumbnail accepts an image URL or falls back to a generated monogram.
- **Services & enquiries** — capability cards plus an enquiry form (name, email, enquiry type,
  project details) that validates inline and switches to a confirmation state on submit.
- **Certifications** — track chips (filter), a preview modal, and download of the stored
  attachment. Sample rows are labelled as samples.
- **Profile** — inline edit for name, role, location, availability, bio and quick links.
- **Settings / Admin** — availability badge toggle, ambient glow toggle, hero project picker,
  Supabase connection panel, session status, JSON export, and a guarded device-data reset.

## Data model

Projects live in Postgres; the rest of the workspace stays on the device:

| Store | Contents |
| --- | --- |
| Supabase `projects` | showcase builds (title, category, url, thumbnail, tags, `user_id`, `created_at`) |
| `gsplay.v1.certifications` | credential metadata + inline `attachment` data URL |
| `gsplay.v1.enquiries` | captured form submissions |
| `gsplay.v1.profile` | identity, bio, quick links |
| `gsplay.v1.settings` | availability badge, ambient glow, featured project id |
| `gsplay.v1.connection` | runtime Supabase URL + anon key (never exported or reset) |
| `gsplay.v1.projects` | device-mode fallback, used only when Supabase is not connected |

`src/lib/repository.ts` defines the `ShowcaseRepository` seam. `localRepository` implements it
against `localStorage`; `supabaseRepository` reads `projects` publicly with
`.select('*').order('created_at', { ascending: false })`, inserts with `user_id: session.user.id`,
and targets `.eq('id', project.id)` for updates and deletes. Both the repository and RLS enforce
ownership, and the UI hides Edit / Delete unless `session?.user?.id === project.user_id`. The
Supabase SDK is pulled in with a dynamic import, so it stays out of the main bundle (~233 kB chunk).

Mutations are optimistic: the grid updates immediately and rolls back with an error toast if
Supabase rejects the write.

```sql
-- supabase/schema.sql creates public.projects with user_id -> auth.users
-- RLS: public select; insert/update/delete gated on auth.uid() = user_id.
```

## Auth

`Sign in` in the top bar (and the gate inside the upload modal) uses Supabase email + password
auth. Sessions persist and refresh automatically; signing out leaves the showcase fully readable.
Creating an account from the UI works when email confirmations are disabled, otherwise the panel
asks you to confirm the email before signing in.

## Certificate uploads

Drag-and-drop or pick a PNG / JPG / WebP / GIF / PDF. Images are downscaled to a 1600 px longest
edge and re-encoded as JPEG (q 0.86) before storage; the attachment is kept as a data URL so the
row stays self-contained and a Supabase Storage bucket can replace it later without touching the
form.

Browsers cap `localStorage` near 5 MB, so: **8 MB** raw file limit, **2 MB** PDF limit. Both reject
with an actionable message ("host the PDF and paste a link instead"). `StorageFullError` surfaces
when the quota is already exhausted.

## Safety notes

- Every outbound link goes through `safeUrl`, which only accepts `http:` / `https:` — so a
  `javascript:` value typed into a form can never become an `href`.
- Live previews render in a sandboxed iframe with `referrerpolicy="no-referrer"`; external links
  get `rel="noreferrer noopener"`.
- Enquiry and profile values are stored as plain text and React-escaped on render.

## Deploy to Vercel

`vercel.json` declares the Vite framework, `dist` as the output and an SPA rewrite that skips
`/api/*`.

```bash
vercel --prod
```

Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the project's environment variables only
when you want Postgres persistence; remember that env vars are baked in at build time.

## Design tokens

GritCo Blue, straight from the mock: `#040714` / `#090E23` surfaces, `#121A33` cards,
`#2563EB` → `#3B82F6` accents (glowing borders on hover/active), `#FFFFFF` primary text on
`#94A3B8` secondary. Type splits into display / headline / title / body / label scales; motion uses
two durations (`--state-change` for colour, `--surface-enter` for geometry) and collapses under
`prefers-reduced-motion`.

## Layout invariants

- `html { overflow-x: hidden }` with `overflow-x: clip` on `body` / `#root` — the pair kills
  horizontal scroll without breaking `position: sticky`, which a `hidden` body would.
- Shell is capped at `1440 px` and offset by the 76 px rail.
- Breakpoint ladder: tiles 2 → 3 (sm) → 6 (lg); project grid 1 → 2 (md) → 4 (xl); certifications
  1 → 2 (md) → 3 (xl); hero `min-height` 440 → 500 px at lg.
- Touch targets are real `<button>` elements with `cursor-pointer`, `touch-manipulation` and
  `select-none`.

## Structure

```
src/
  App.tsx                 shell: rail, ambient glow, routes, settings + upload hosts
  views/                  one thin component per route
  components/             Sidebar, TopBar, HeroBanner, CategoryTiles, ProjectGrid,
                          ServicesSection, CertificationsSection, ProfileSection,
                          EnquiryForm, SettingsDialog, ViewBanner
    ui/                   Button, Chip, Field, Icon, Modal, Thumbnail, ToastHost, Toggle
    upload/               UploadModal (Website/Figma + Certification tabs)
  lib/                    cn, format, sanitize, certificateFile, localStore, repository,
                          supabaseRepository
  store/ShowcaseContext   optimistic state + write-through + toasts
  data/                   nav items, sample projects/certifications, defaults
```
