# Minhaj web (Phase 0)

Marketing + subscription site and admin dashboard for the video-learning platform. Lectures play in the
mobile app only; this repo has no player and serves no video.

Stack: Next.js 16 (App Router) + TypeScript + Tailwind 4, Supabase for data and auth.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

With no Supabase env vars the app runs in **local demo mode**: data comes from `lib/data/seed.ts` and is kept in
`.data/store.json`, auth is a signed cookie, and `/login` lists the demo accounts.

```bash
npm run build && npm start   # production build
npm run typecheck            # tsc --noEmit
```

## Connect Supabase

1. Create a project, then run `supabase/migrations/0001_init.sql`, `supabase/migrations/0002_team_roles.sql` and
   `supabase/seed.sql` in the SQL editor. 0002 adds the email column the team page lists, and the
   owner-only `set_profile_role` function the role picker calls.
2. Copy `.env.example` to `.env.local` and fill `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   and `SESSION_SECRET` (`openssl rand -hex 32`).
3. Sign up once through `/signup`, then set your row's role to `owner` in `public.profiles` (the first owner has
   to be set in SQL; after that, `/dashboard/team` changes roles). Staff roles are `owner`, `assistant`,
   `support`; students are `student`.
4. Regenerate the seed SQL after editing `lib/data/seed.ts` or `lib/site-texts.ts`:
   `npx tsx scripts/gen-seed-sql.ts > supabase/seed.sql`.

The Supabase data path (`lib/data/supabase.ts`) and the SQL have **not been run against a live project** yet.

## What is in Phase 0

Public: home, courses catalogue (search, year filter, sort, grouped by subject), course page (content, about,
instructor), plans, about, contact form, sign in / sign up, Arabic RTL with an English toggle.

Dashboard (`/dashboard`, role gated): overview, **site text editor** (every public string, both languages,
with reset to default), courses, plans, students, subscriptions, messages, team permissions.

Not in Phase 0: payments, course/lecture editing, media upload, student area on the web, email notifications,
team invitations.

## Layout

```
app/                 routes (public site, /dashboard, auth)
components/          site and dashboard components
lib/data/            types, seed, local store, Supabase provider
lib/site-texts.ts    every public string with its dashboard label
lib/auth.ts          session, roles, section access map
supabase/            schema migration and generated seed
scripts/             seed SQL generator, screenshot script
```

## Notes

- Every public string is a key in `lib/site-texts.ts` and editable at `/dashboard/texts`.
- Brand name, contact phone/email and all course/instructor content in the seed are placeholders for the
  doctor to replace.
- Prices are EGP and are display-only until payments land.
