# Grasp — project spec

Grasp is a mobile-first web app (installable as a PWA) where foreign exchange students practice
speaking English with friends. Students record a short answer to a daily prompt, and act out
turn-based roleplay scenes with friends (like trading voice messages). Built for TSA Software
Development 2026–27 (theme: improve how people learn, practice, or develop new skills).

Read this whole file before starting any task. Follow it over your own defaults.

## Users

High school exchange students (15–18) with intermediate English who are nervous speaking.
They will mostly use Grasp on their phones. Most users are minors: the privacy and safety rules
below are requirements, not suggestions.

## Stack

- Next.js (App Router) + TypeScript (strict, no `any`)
- Tailwind CSS, with every value coming from the tokens in `DESIGN.md` (set in `tailwind.config` / CSS variables). No UI kit.
- Supabase: Auth (email + password), Postgres, Storage (private buckets), Realtime.
  Use `@supabase/ssr` for the Next.js client/server setup.
- Recording: the browser MediaRecorder API, wrapped in one hook (`/hooks/useRecorder.ts`).
- Local saving: IndexedDB (via `idb-keyval`) for the upload queue.
- Icons: `lucide-react` only.
- PWA: web app manifest + icons so students can add Grasp to their home screen.

### Audio format (test this early)

Chrome and Safari record in different formats. Pick the recording MIME type with
`MediaRecorder.isTypeSupported`, preferring `audio/mp4`, then `audio/webm;codecs=opus`.
Store the MIME type with every recording and turn. A recording made in Safari must play in Chrome
and the other way around. If one can't play the other's format, tell me before working around it.

### Cloud vs local (nationals has no wireless internet)

- All schema lives in `supabase/migrations/`, seed data in `supabase/seed.sql`.
- Develop against the local stack (`supabase start`), deploy the same migrations to the cloud project.
- The app reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`)
  from `.env.local`. Use Supabase's new API keys, not the legacy anon/service_role keys.
  Cloud for real use (deployed on Vercel); local for the conference demo
  (`supabase start` + `npm run build && npm start` on the laptop, opened at `http://localhost:3000`).
- Recordings are saved to IndexedDB first, then uploaded. If upload fails, keep them and retry
  when the connection returns. The app must never lose a recording.

## Features (MVP)

### 1. Accounts and profile
- Sign up with email + password, then choose a unique username and display name, and an English level (A2, B1, B2).
- Profile screen: display name, username, current streak, total recordings, grid of past recordings.

### 2. Daily prompt + recording
- One prompt per day, the same for every user (pick from `prompts` by date). Up to 2 rerolls per day.
- Record up to 90 s. Big record button, live timer, simple level meter.
- Ask for mic permission with a short explanation screen first; handle "denied" with clear steps to fix it.
- After recording: play back, re-record, or save. Save = IndexedDB + upload to Storage + `recordings` row.
- History list of past recordings with date, prompt and playback.

### 3. Streaks
- A day counts if the user saved a daily recording OR sent a roleplay turn that day (user's local date).
- Show the streak on Home and Profile.

### 4. Friends
- Add a friend by username. Friend requests: pending → accepted / declined.
- Home shows a horizontal row of friends (avatar circles with initials). A ring around the circle means
  that friend spoke today.

### 5. Roleplay with friends (core feature)
- Pick a topic (chips: Food, School, Shopping, Travel, Making friends, Health, Free time, Emergencies).
- Pick a scene card in that topic. Each scene has a title, role A + brief, role B + brief, a goal,
  a level, and turns per role (default 4).
- Pick a friend → invite. Friend accepts or declines.
- Turn screen: scene brief and your role at the top; previous turns as audio bubbles (left = partner,
  right = you, like a chat); record your turn (max 45 s), play it back, re-record, send.
- Only the person whose turn it is can record. Use Realtime so the partner's screen updates when a turn arrives.
- Scene ends after all turns, or when either person taps End. Recap screen: all turns in order, playable.
- Roleplay inbox: tabs for Your turn / Waiting / Finished. Badge on the nav when it's your turn.

### 6. Groups, feed and profiles
- Language groups are seeded by us (one for now: Spanish), each with a fixed welcome line. Users can
  join and leave them but can't create groups or write any group text.
- When saving a daily recording, a multi-select visibility picker: Only me (default, every time) /
  Everyone / any group the user has joined. Everyone and groups can be combined; Only me can't.
  The owner can change it later. First time sharing shows a one-time safety note.
- Home: friends row (with requests and See all) at the top, then today's prompt, then the Everyone feed
  (public posts) that loads more as you scroll.
- Groups tab: the group list; each group has its own feed (members only).
- Feed cards: author (avatar, display name, level), prompt, playback. Options: Report (fixed reasons),
  Block. Tapping the author opens their profile.
- Profiles (`/u/{username}`): display name, username, level, streak, and the shared posts the viewer
  may hear, with Add friend and Block. Private recordings are never shown.
- The full Friends screen is `/friends`, opened from Home's friends row.

### Not in MVP (do not build yet)
Transcription, AI feedback / speech analysis, AI roleplay partner, push notifications, reactions,
comments, user-made groups, teacher view, live calls, free-text chat.

## Data model (Postgres)

- `profiles` (id = auth.users.id, username unique, display_name, level, created_at)
- `prompts` (id, text, level, topic)
- `recordings` (id, user_id, prompt_id, storage_path, mime_type, duration_ms, local_date, created_at, is_public, hidden_at)
- `friendships` (id, requester_id, addressee_id, status: pending|accepted|declined, created_at; unique pair)
- `topics` (id, name, icon)
- `scenes` (id, topic_id, title, role_a, role_a_brief, role_b, role_b_brief, goal, level, turns_per_role)
- `roleplays` (id, scene_id, user_a, user_b, status: invited|active|finished|declined, current_turn_user, created_at, finished_at)
- `roleplay_turns` (id, roleplay_id, speaker_id, turn_index, storage_path, mime_type, duration_ms, created_at)
- `groups` (id, slug, name, language, welcome) — seeded, read-only
- `group_members` (group_id, user_id, joined_at)
- `recording_groups` (recording_id, group_id) — which groups a recording is shared with
- `reports` (id, reporter_id, recording_id, reason: inappropriate|bullying|personal_info|spam|other, created_at; unique pair)
- `blocks` (blocker_id, blocked_id, created_at)

Seed: 60+ prompts, all 8 topics, 3+ scenes per topic (from `/data/scenes.json`).

## Privacy and security (required)

- Row Level Security on every table. Users read and write only their own rows, except:
  - `profiles`: any signed-in user can read username + display_name (for friend search).
  - `roleplays` / `roleplay_turns`: only the two participants can read; only `current_turn_user` can insert a turn.
  - `recordings`: other signed-in users can hear a recording only when the owner shared it (Everyone, or
    a group the viewer belongs to), it isn't hidden, the viewer hasn't reported it, and neither person
    has blocked the other. Others read it only through the `feed` RPC, never the table directly.
- Storage buckets `recordings` and `roleplay-turns` are private. Paths:
  `recordings/{user_id}/{recording_id}`, `roleplay-turns/{roleplay_id}/{turn_id}`.
  Policies mirror the table rules. Play audio with short-lived signed URLs.
- Only the publishable key (`sb_publishable_...`) goes in client code. Never put a secret key
  (`sb_secret_...`) or a legacy service_role key in client code, and never commit `.env.local`.
  One server-only exception: `SUPABASE_SECRET_KEY` (no `NEXT_PUBLIC_` prefix), read only in
  `lib/supabase/admin.ts` (`import "server-only"`) and used only by account deletion
  (`app/api/account/route.ts`), with the user id taken from the verified session.
- Sharing is opt-in per recording; the default is Only me. Feeds and profiles are for signed-in users only.
  Roleplay turns are never shared beyond the two participants.
- Profiles show display name, username, level, streak and shared posts. Never expose user ids or private recordings.
- No free text between users, no user-made groups, no user directory, no stranger search beyond exact username.
- Every shared post can be reported (fixed reasons, no free text) and every author blocked. A post hides
  for everyone once 3 different users report it. Blocking hides both people's posts and profiles from each
  other, removes the friendship and ends their roleplays, and stops friend requests and invites.
- Moderation: review `reports` in the Supabase dashboard. To restore a post, set `recordings.hidden_at`
  to null; to remove it, delete the recording.
- Collect no birthday, phone number or real name.

## Design (must not look AI-generated)

The full design system is in `DESIGN.md` at the project root. It is Grasp's own design system,
adapted from a reference DESIGN.md. Follow it for colors, typography, components, spacing and
elevation. Never invent styles that aren't in DESIGN.md.

These rules always apply on top of DESIGN.md:

- Mobile-first: design every screen for a 390 px wide phone first. On desktop, show the app in a
  centered phone-width column (max 430 px), not a stretched website.
- Use app patterns, not website patterns: bottom tab bar, bottom sheets, full-screen record view,
  safe-area padding, 44 px minimum touch targets. No website header, footer or hover-only actions.
- ONE accent color, used only for the record button, the primary action on a screen, active streaks,
  "your turn" and a friend's "spoke today" ring.
- Flat surfaces. No gradients, no glassmorphism, no emoji in the UI, no purple default.
- Icons: lucide, 1.75 stroke, 22–24 px.
- Motion: short and purposeful (record button scale, sheet slide). Respect `prefers-reduced-motion`.
- Every screen has designed loading, empty and error states. Empty states say what to do next.
- Inspiration screenshots in `/design/references/` (Latent, Instagram): use them for layout and feel
  only. Do not copy any brand's logo, icons, wordmark or exact screens.
- Tab bar: Home, Roleplay, Groups, Profile. Recording opens from the big button on Home.

## Screens

Home (friends row, streak, today's prompt, record button, Everyone feed) · Record · Recording history ·
Roleplay inbox · Topic + scene picker · Invite friend · Roleplay turn · Roleplay recap ·
Groups (group list) · Group feed · Someone's profile · Blocked people ·
Friends (requests, add by username) · Profile · Sign up / log in / onboarding.

## How to work

- Before each feature: write a short plan (files, tables, screens) and wait for my OK.
- Build one feature at a time. After each: run `npx tsc --noEmit`, the linter and `npm run build`,
  fix errors, and tell me exactly how to test it (including on a phone and in Safari).
- Database changes go in a new migration file. Never edit an applied migration.
- Ask before adding any dependency not listed in Stack.
- Keep code organized: `/app` (routes), `/components`, `/hooks`, `/lib` (supabase clients, upload queue), `/styles`.
- When you finish a screen, compare it to DESIGN.md and the references and list anything that doesn't match.
- After each step works and I approve it, commit with a clear message and push to origin main. Never force-push.
