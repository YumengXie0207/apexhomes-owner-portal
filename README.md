# ApexHomes — Owner Portal

A faithful reconstruction of the ApexHomes ADU owner-portal prototype, rebuilt from the
deployed site at `apexhomes-portal-v11.vercel.app` after the original v0/Vercel project
became inaccessible.

**Live demo:** <https://apexhomes-owner-portal.vercel.app>
**Source:** <https://github.com/YumengXie0207/apexhomes-owner-portal>

This is a **frontend-only demo**: no database, no real authentication, no external API
calls. Every page renders from an in-memory mock dataset, and roles are switched by
signing in as one of three seeded demo users.

---

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. You'll be redirected to `/login`.

Build and run a production bundle:

```bash
npm run build && npm start
```

Requires Node 18.17+ (Next.js 14).

---

## Demo accounts

All three use the password **`password123`** — this is a mock prototype, and the login
page displays the credentials itself, exactly as the original did.

| Role | Email | Lands on |
| --- | --- | --- |
| Customer | `jordan@apexhomes.test` | `/dashboard` |
| Project Manager | `marcus@apexhomesadu.com` | `/admin` |
| Admin | `admin@apexhomes.test` | `/admin` |

Sign out from the sidebar footer, then sign in as another user to switch roles.

---

## Routes

### Customer (route group `app/(portal)`)

| Route | Page |
| --- | --- |
| `/dashboard` | Overview — progress rail, scope of work, base plan, recent updates |
| `/timeline` | Milestones — 16-step build timeline, completed steps collapsed |
| `/payments` | Billing — draw schedules across the main contract and change orders |
| `/documents` | Documents grouped by category (agreements, design, permits, owner, consultant) |
| `/pending` | Pending Actions — documents to upload and the next payment due |
| `/messages` | Threaded chat with the project manager |
| `/floorplans` | Saved floorplans |
| `/referral` | Refer & Earn — referral link, reward tiers, referral list |
| `/account` | Account Settings — profile, property & mailing info |

### Staff (PM and Admin)

| Route | Page |
| --- | --- |
| `/admin` | Project list with summary tiles |
| `/admin/projects/[id]` | Full project detail with milestone / payment / document controls |

### Auth

`/login` · `/` redirects to the signed-in user's home route.

---

## Architecture

```
app/
  layout.tsx            fonts, <html> shell
  globals.css           design tokens, background grain, .card/.badge/.eyebrow
  login/page.tsx        credential form
  auth-actions.ts       signIn / signOut server actions
  actions.ts            all demo mutations (messages, statuses, docs, profile…)
  (portal)/             customer route group + its sidebar layout
  admin/                staff routes + their layout
components/             shell (sidebar/mobile nav), chat, icons, logo, forms
lib/
  types.ts              domain types
  mock-data.ts          the seed dataset
  store.ts              in-memory store + derived queries
  auth.ts               cookie session encode/decode
  format.ts             date & money formatting
  chat.ts               message thread builder
middleware.ts           route guards by role
tailwind.config.ts      recovered design tokens
```

**Rendering.** Pages are React Server Components; every mutation is a server action that
writes to the in-memory store and calls `revalidatePath`. There is no client-side data
fetching.

**Auth.** `lib/auth.ts` stores a base64url-encoded `{ id, role }` JSON blob in the
`apex_demo_session` cookie. `middleware.ts` decodes it at the edge to enforce the same
redirects the original had: signed-out users go to `/login?callbackUrl=…`, staff hitting a
customer route go to `/admin`, and customers hitting `/admin` go to `/dashboard`.

> The cookie is **unsigned and trivially forgeable**. That is deliberate for a mock
> prototype with no real data behind it. If this ever grows a real backend, replace
> `lib/auth.ts` with a real session library before anything else.

**Data.** `lib/store.ts` keeps a `structuredClone` of the seed on `globalThis.__apexStore`
so it survives hot reloads in dev. Mutations are in-memory only:

- Nothing persists across a server restart.
- On Vercel's serverless runtime each lambda instance gets its own copy, so a change you
  make may not appear on the next request. This matches a demo prototype's behaviour and
  is expected — swap `lib/store.ts` for a real database if you need persistence.

**Fonts.** Hanken Grotesk (`--font-body`) and Schibsted Grotesk (`--font-display`),
self-hosted from `app/fonts` via `next/font/local`. The original used
`next/font/google`, which resolves the families against fonts.googleapis.com during
the build; that call failed on Vercel and broke the deploy, so the latin-subset
variable WOFF2 for each family is vendored instead. Same typefaces, same CSS
variables, same rendering — and the build no longer needs the network.

---

## Design tokens

Recovered from the deployed stylesheet and declared in `tailwind.config.ts`:

| Token | Value | Use |
| --- | --- | --- |
| `bg` | `#F3F5EC` | page background |
| `surface` / `surface2` / `surface3` | `#FFFFFF` / `#EDF2E3` / `#CFDCB2` | cards, tiles, rails |
| `sidebar` / `cream` | `#DFE9C9` / `#E6EFD4` | nav, soft panels |
| `gold` / `gold.bright` / `gold.deep` | `#4C6A2A` / `#6C8B3D` / `#37521E` | primary green |
| `ink` / `ink.2` / `ink.3` | `#1D2515` / `#515944` / `#7E8770` | text |
| `line` / `lineStrong` | `rgba(36,46,26,.12)` / `.2` | borders |

Plus the `lux` / `luxsm` / `goldglow` shadows and the `rise` / `beat` / `pulsering` /
`pop` / `fade` keyframes.

---

## Fidelity notes

The rebuild was verified against the original page by page: visible text and the full
sequence of `class` attributes are **identical on all 11 pages across all three roles**,
and every checked CSS rule matches declaration-for-declaration. The only per-page
difference is the `__variable_<hash>` class `next/font` generates on `<html>`, which is
derived from the build and cannot be matched.

Two quirks were reproduced rather than fixed, so the rebuild matches the original exactly:

1. **Frozen "today".** The original permanently shows `~96 days` to completion even though
   the estimated date has passed. That number is `estCompletionAt − updatedAt`, so
   `project.updatedAt` is stored as `2025-08-11` and the countdown is computed from it
   rather than from the current date.
2. **Dead utility classes.** `bg-gold/12`, `bg-good/12`, `duration-[1.3s]` and
   `duration-[1.4s]` emit no CSS in the original build (`12` isn't on Tailwind 3's default
   opacity scale, and those durations trip the ambiguous-utility warning). They are kept
   verbatim. If you'd rather have the effect they were meant to produce, change them to
   `/10` or `/20` and `duration-[1300ms]` / `duration-[1400ms]`.

Two stray records left over from testing on the original deployment are kept in
`lib/mock-data.ts` with comments marking them — a `[PRD test] hello` message and its
counterpart. Deleting them is safe; the admin "Messages" tile then reads 6 instead of 7.

---

## Importing to v0 / deploying to Vercel

The project is self-contained — no environment variables, no external services.

- **v0:** import the folder directly. `components.json` and `lib/utils.ts` are set up for
  shadcn/ui, so `npx shadcn@latest add …` works out of the box. Markup is hand-written
  rather than composed from shadcn primitives, which is what keeps it pixel-faithful to
  the original.
- **Vercel:** push to a Git repo and import it, or run `vercel` from this directory.
  Framework preset: Next.js. No build configuration needed.

Remote images come from `picsum.photos`, already allowed in `next.config.mjs`.

---

## Stack

Next.js 14.2 (App Router) · React 18.3 · TypeScript · Tailwind CSS 3.4 ·
shadcn/ui setup · lucide-react
