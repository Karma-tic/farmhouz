# Farmhouze

[![CI](https://github.com/Karma-tic/farmhouz/actions/workflows/ci.yml/badge.svg)](https://github.com/Karma-tic/farmhouz/actions/workflows/ci.yml)

A group planning a stay near Bhopal needs to know whether a property is available, what it will cost and when the booking is confirmed. Farmhouze gives guests one link to track the request from the initial enquiry to the booking pass.

[Visit Farmhouze](https://farmhouze.in/) · [Booking workflow](#how-a-booking-works) · [Local setup](#run-locally)

**Enquiries** · The live site collects guest enquiries (availability and price requests) and owner applications. The workflow below describes the booking system for listed properties.

![Farmhouze website for farmhouse stays and celebrations near Bhopal](docs/previews/farmhouze.webp)

## How it works

The guest and the operator have different views of the same request. The operator checks dates with the owner, quotes the stay and verifies the UPI advance. The guest follows each status change on the tracking page.

Next.js and React power both views. PostgreSQL stores the booking state, Zod validates requests and Resend handles email notifications. The visual layer uses Tailwind CSS, GSAP, Lenis, Motion and React Three Fiber.

## How a booking works

```mermaid
flowchart LR
    A["Guest (/booking/code)"] -->|1. Request stay| B["Next.js App + Zod"]
    B --> C[("Neon PostgreSQL")]
    C --> D["Admin (/admin)"]
    D -->|2. Check dates| E["Owner (WhatsApp)"]
    D -->|3a. Send quote & 24h hold| A
    A -->|4. Pay 30% UPI & submit UTR| D
    D -->|5. Verify & confirm| F["Booking Pass + Locked Dates"]
```

| Step | Guest sees (`/booking/<code>`) | You do (`/admin`) |
|---|---|---|
| 1 · **Request** | Picks farmhouse + dates + guests → "We're checking with the owner" (page updates by itself) | Get an email (if Resend is set up) and see it under **Needs you** |
| 2 · **Check** | — | Tap **Ask owner if free** (prefilled WhatsApp to the owner) |
| 3a · **Available** | Quote, 30% advance, 24-hour hold countdown, UPI QR / app link, "I've paid" form | Enter the quote → **Send quote & hold dates**; tap **WhatsApp guest** to nudge them |
| 3b · **Not available** | Nearest free dates + similar free farmhouses; switch with one tap (goes back to step 1) | **Not available** → pick dates/farms to suggest (auto-suggestions pre-selected) |
| 4 · **Paid** | "Verifying your payment" | Check the UTR in your bank app → **Received — confirm booking** (or **Can't find it**) |
| 5 · **Booked** | Booking pass: exact address, caretaker, times, balance, add-to-calendar | **Send booking to owner** (prefilled WhatsApp); dates are blocked automatically |

A lapsed hold shows as **expired**; the guest can tap "Check again". Exact addresses and owner numbers never reach the browser until a booking is confirmed (they live in `src/content/owners.server.ts`).

## Booking-calendar switch

The public site reads as open for guests: every button says "Check availability" and the enquiry form asks guests what they're planning. While `NEXT_PUBLIC_LAUNCHED` is unset, the farmhouse pages built from the `farms` table stay hidden (they redirect home), the homepage walk-through pitches to farmhouse owners, and the enquiry form saves to the same table as before, shown under **Enquiries** in `/admin/waitlist`. The 19 real places guests browse are the directory listings at `/farmhouses`. Owner applications land in `/admin/leads`.

**To switch on the booking calendar and `/bhopal` farmhouse pages:** add the real farmhouses to `/admin/farms` (and unpublish any test farmhouse first), then set `NEXT_PUBLIC_LAUNCHED=true` in Vercel → Settings → Environment Variables and redeploy. Check the homepage afterwards: this switch also changes the hero buttons, navigation, numbers and the booking section.

## Setup (one time)

1. **Database (required for bookings).** In Vercel → your project → **Storage** → create a **Neon** Postgres database and connect it to the project. That adds `DATABASE_URL` automatically. Tables are created on first use.
   *Without a database the site still works; the request form shows a "Send on WhatsApp" fallback.*
2. **Admin password.** Vercel → Settings → Environment Variables:
   - `ADMIN_PASSWORD` — your admin password (choose a long one)
   - `ADMIN_SECRET` — any long random string (signs your login cookie)
3. **Payments.** `NEXT_PUBLIC_UPI_ID` (e.g. `yourname@okhdfcbank`) and `NEXT_PUBLIC_UPI_NAME` (the name guests see).
4. **Emails.** Resend (free plan) sends from alerts@farmhouze.in (domain verified via DNS on GoDaddy). Set `RESEND_API_KEY` in Vercel. Alerts go to `site.contact.email` unless `ADMIN_EMAIL` is set. For instant phone alerts, also set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` (see `.env.example`).
5. **Domain.** The site lives at https://farmhouze.in (GoDaddy DNS → Vercel). Set `NEXT_PUBLIC_SITE_URL` only to override it.
6. Redeploy. Open `/admin` and sign in.

See `.env.example` for the full list.

## Editing content

| What | File |
|---|---|
| Farmhouses (name, area, capacity, prices, photos, spaces, amenities, rules) | `src/content/farmhouses.ts` |
| **Private** owner/caretaker contacts and exact addresses | `src/content/owners.server.ts` |
| Cities and areas (add Indore later by setting `live: true` and adding areas) | `src/content/cities.ts` |
| Brand, WhatsApp/phone, advance %, hold hours, FAQ, cancellation policy | `src/content/site.ts` |

**Add a farmhouse:** copy one object in `farmhouses.ts`, give it a new `slug`, set `sample: false`, add its photos to `public/media/farms/<slug>/`, and add the owner in `owners.server.ts` with the same slug. It appears on `/bhopal`, the map and the sitemap.

**Before launch:** all 8 listings are **samples** (marked "Sample"). Replace them with real, visited properties, then set `previewMode: false` in `site.ts`. Replace every `OWNER TO FILL`.

**Block dates** (owner's own bookings, maintenance): `/admin/calendar`.

**Reviews:** only real ones, in `site.reviews`. The section stays hidden until there's at least one.

## Run locally

```bash
npm install
cp .env.example .env.local      # set DATABASE_URL to any Postgres, plus ADMIN_PASSWORD
npm run dev                     # http://localhost:3000  ·  admin at /admin
```

`npm run build`, `npm run lint`. Regenerate placeholder media: `node scripts/generate-placeholders.mjs` (needs ffmpeg).

## Project structure

```
src/app/
  page.tsx                       home: drone hero, pinned farmhouse walk-through, packages, zoom gallery, celebrations, booking calendar, route map, FAQ, bonfire
  [city]/page.tsx                /bhopal — filters, results, map
  [city]/[slug]/page.tsx         a farmhouse: spaces walk-through, packages, gallery, calendar + request form
  booking/[code]/page.tsx        guest's live tracker
  admin/…                        inbox, booking detail, calendar, owner leads
  list-your-farmhouse/           owner applications
  api/bookings …                 create / status / guest actions (payment, switch, withdraw)
  api/admin/…                    login, bookings, actions, blocks, leads
src/lib/booking/                 schema (zod), repo (SQL), dates, WhatsApp/email messages
src/lib/db.ts                    Postgres client + schema
src/components/{booking,farm,search,admin,sections,…}
```

Status machine: `checking → available → payment_review → confirmed`, with `unavailable`, `expired` and `cancelled` branches (see `src/lib/booking/types.ts`).

## Deploy

Pushing to `main` deploys on Vercel automatically.
