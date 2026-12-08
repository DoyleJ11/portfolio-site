# LoveCapsule case study — first written draft

December 7, 2026. Structure: TL;DR, Problem, Solution, Engineering, Results, Learnings. Page: `app/routes/lovecapsule.tsx`. Shared navigation and section layout: `app/case-study.tsx` and `app/pulse-case-study.css`. LoveCapsule illustrations and styling: `app/lovecapsule-case-study.css`.

This is working copy for Jackson’s review. His inspiration, current private use with his girlfriend, planned public release, and favorite features come from his account in this chat. Technical descriptions were checked against LoveCapsule’s `main` branch at `0a0ff609cafcdb886d6294c92e10d0384b12cb05`. Tradeoff explanations and learnings are an editorial synthesis for review, rather than quotations of his original reasoning.

Cover: a warm anniversary envelope illustration, used on Workbench and at the top of the case study. It is placeholder artwork, not an app screenshot.

## 1. TL;DR

### A hidden journal. A shared anniversary.

I built LoveCapsule for my girlfriend and me to write about our dates, keep our thoughts hidden from each other, and open them together on our anniversary.

The mobile app brings text, photos, and voice memos into a shared diary. Special-date reveals offer a small surprise along the way, and a Spotify Wrapped–inspired anniversary recap turns the saved memories into a year-in-review experience.

- Focus: Mobile + backend engineering
- Status: Private use · Public release planned
- App: Expo · React Native · TypeScript
- Backend: Supabase · PostgreSQL · Storage

## 2. Problem

### The same date. Two stories worth saving.

A date gives us a shared memory, but we each remember different details. I wanted a place to save those thoughts while they were fresh, then discover what the other person had written much later.

The wait is part of the idea. Entries need to remain readable to their author while staying sealed for their partner. When an anniversary, birthday, or milestone arrives, the app has to know exactly what can open.

**The challenge**

Make the everyday easy to save, and the eventual reveal worth waiting for.

That turns a personal diary into an engineering problem involving ownership, dates, media access, and recovery. A sealed screen only means something if the underlying data follows the same rule.

## 3. Solution

### Write separately. Rediscover together.

The experience follows a simple rhythm: capture the moment, let it wait, and open it when the time is right.

Visual: Anniversary capsule + year in review · Illustrative screens for future app captures.

#### Give the moment a home.

Link two accounts with an invite code and set the anniversary. Write a note, add a photo or voice memo, and include details such as mood or location. Drafts let an entry stay unfinished until it is ready to publish.

#### Leave something for a special date.

Configure a one-time or recurring checkpoint, such as a birthday or milestone. When it becomes due, each partner can open one randomly chosen eligible note from the other person. The saved schedule includes a time and timezone.

#### Open a year of little things.

The anniversary brings an eligible collection of published notes and a recap of the cycle’s words, moods, photos, and places. The recap can be skipped or replayed, and the saved library remains available to revisit.

## 4. Engineering

### A meaningful surprise needs predictable rules.

The app handles writing and reading, while authenticated database functions decide what can be saved or revealed. Supabase provides account identity, PostgreSQL persistence, and protected media storage.

Visual: Simplified reveal model. A checkpoint with no eligible note also saves that outcome.

**Decision 01 / Reveal events**

#### Choose the surprise once. Remember the result.

Checkpoint openings use a saved occurrence ID and a receipt for each recipient. The server checks the due time, selects an eligible partner note, and stores the result. A retry returns that receipt, so another tap cannot draw a different note.

Annual opening saves its entry IDs, scheduled boundary, opening time, and recap statistics together. A note published after the boundary cannot enter that event just by receiving an earlier diary date. The saved collection is stable; its notes still show current text and attachments when edited.

Schedules also preserve their named timezone. Recurring dates resolve on the server, including daylight-saving changes and short months. Keeping that logic in the database adds implementation complexity, but gives both phones the same eligibility rules.

[Explore reveal occurrences](https://github.com/DoyleJ11/LoveCapsule/blob/main/supabase/migrations/015_exact_reveal_occurrences.sql)

**Decision 02 / Access boundaries**

#### The seal applies to the data and the attachments.

A hidden card is only the visible part of a sealed entry. PostgreSQL row-level policies check whether the requesting partner has an annual or checkpoint entitlement. The same check controls the entry, its media metadata, and access to its stored files.

Visual: Entry rows, media metadata, and Storage access share the partner-entry entitlement check.

This keeps the reader and media access tied to one rule. Authors can work on their own entries; their partner gains access through a saved reveal grant.

[Read the access policies](https://github.com/DoyleJ11/LoveCapsule/blob/main/supabase/migrations/012_reveal_guardrails.sql)

**Decision 03 / The writing experience**

#### Keep the words safe while the interface gets out of the way.

The custom entry editor combines a native text field with photo, location, and voice controls. Keyboard-aware scrolling and a measured sticky toolbar keep the caret and actions reachable during long entries, while account- and entry-scoped drafts preserve unfinished work.

Visual: Files upload before the database transaction. Failed saves retain their local recovery plan.

Each save keeps stable entry, attachment, and operation IDs. Files upload first; a SQL transaction then checks the entry version and commits text, attachment metadata, and publication together. If confirmation is lost, the client can recover the saved receipt before uploading again.

That recovery path requires more state than a single “Save” request. It also lets a failed save retain its draft and attachments, and makes a conflicting edit explicit instead of silently overwriting another device’s changes.

[Follow an entry save](https://github.com/DoyleJ11/LoveCapsule/blob/main/src/features/entries/save-workflow.ts)

## 5. Results

### Made for two. Still growing with us.

LoveCapsule is currently used by me and my girlfriend. It has not been released publicly; a wider release is planned. The private app already brings our writing, special-date reveals, anniversary recap, and memory library into one experience.

The repository’s October 27, 2026 verification record documents automated checks alongside simulator testing of long-entry writing, keyboard controls, reveal history, and private image and audio playback.

- app tests recorded: 183
- database tests recorded: 53
- worker tests recorded: 5

#### Checking the rules beneath the reveal.

The database regressions exercise repeat and parallel opens, reveal eligibility, access policies, timezone boundaries, and month-end schedules. Editor tests cover draft recovery, partial uploads, and a lost save response. The recorded simulator checks complement those tests; physical-device and release checks remain part of the rollout plan.

[Read the dated verification record](https://github.com/DoyleJ11/LoveCapsule/blob/main/docs/ui-ux-verification.md)

## 6. Learnings

### The small details carry the promise.

#### A date is a product rule.

A birthday or anniversary feels straightforward until clocks, timezones, missed openings, and edits enter the picture. Saving a concrete occurrence gives the interface a precise event to explain.

#### Privacy has to follow the whole memory.

Sealing a note also means controlling its photo and audio access. Sharing one entitlement check across those boundaries makes the rule easier to reason about and test.

#### A writing experience includes what happens after Save.

Comfortable typing, reachable controls, durable drafts, and safe retries all support the same goal: letting someone keep a memory without losing their work.

Small moments, kept for later.

[Explore LoveCapsule](https://github.com/DoyleJ11/LoveCapsule)

[Back to Workbench](/workbench)

## Evidence and editorial follow-ups

- Repository reviewed: [LoveCapsule](https://github.com/DoyleJ11/LoveCapsule/tree/0a0ff609cafcdb886d6294c92e10d0384b12cb05). The separate local checkout has additional changes; the portfolio describes the pinned main-branch source.
- [Dependencies](https://github.com/DoyleJ11/LoveCapsule/blob/0a0ff609cafcdb886d6294c92e10d0384b12cb05/package.json): Expo, React Native, TypeScript, Expo Router, keyboard controller, Supabase client.
- [Annual events](https://github.com/DoyleJ11/LoveCapsule/blob/0a0ff609cafcdb886d6294c92e10d0384b12cb05/supabase/migrations/014_reveal_events.sql): authenticated opening, couple locking, server-time eligibility, stable entry IDs and recap statistics. The event preserves a selection and statistics; it does not freeze edited entry content. Draft and deleted entries continue to respect access checks.
- [Checkpoint occurrences](https://github.com/DoyleJ11/LoveCapsule/blob/0a0ff609cafcdb886d6294c92e10d0384b12cb05/supabase/migrations/015_exact_reveal_occurrences.sql) and [month-end handling](https://github.com/DoyleJ11/LoveCapsule/blob/0a0ff609cafcdb886d6294c92e10d0384b12cb05/supabase/migrations/018_checkpoint_month_end.sql): per-schedule occurrence IDs, per-recipient receipts, due checks, named timezones, one-time/recurring schedules, daylight-saving and short-month rules. Each distinct due occurrence can reveal one eligible partner note; an empty result is also saved. This replaces the earlier unverified recollection of a fixed monthly draw.
- [Access guardrails](https://github.com/DoyleJ11/LoveCapsule/blob/0a0ff609cafcdb886d6294c92e10d0384b12cb05/supabase/migrations/012_reveal_guardrails.sql): shared partner-entry entitlement helper across entry rows, media metadata and Storage object policies. Server-enforced permissions are not described as end-to-end encryption.
- [Save workflow](https://github.com/DoyleJ11/LoveCapsule/blob/0a0ff609cafcdb886d6294c92e10d0384b12cb05/src/features/entries/save-workflow.ts), [entry API](https://github.com/DoyleJ11/LoveCapsule/blob/0a0ff609cafcdb886d6294c92e10d0384b12cb05/src/features/entries/api.ts), and [transaction migration](https://github.com/DoyleJ11/LoveCapsule/blob/0a0ff609cafcdb886d6294c92e10d0384b12cb05/supabase/migrations/013_atomic_entry_saves.sql): durable local operation plan, stable identifiers, upload before transaction, optimistic version check, operation receipt recovery. File uploads and the database transaction are separate steps; this is not a claim of a globally atomic save or a fully offline app.
- [Custom editor](https://github.com/DoyleJ11/LoveCapsule/blob/0a0ff609cafcdb886d6294c92e10d0384b12cb05/app/%28tabs%29/entries/new.tsx): native text field, keyboard-aware scrolling, measured toolbar, photo/audio/location controls, scoped draft recovery.
- [Annual recap](https://github.com/DoyleJ11/LoveCapsule/blob/0a0ff609cafcdb886d6294c92e10d0384b12cb05/src/features/reveals/AnnualRecap.tsx): swipable year-in-review statistics and a skip/replay path. The portfolio’s bars and phone layouts are illustrative, not actual user data or app captures.
- [October 27 verification record](https://github.com/DoyleJ11/LoveCapsule/blob/0a0ff609cafcdb886d6294c92e10d0384b12cb05/docs/ui-ux-verification.md): records 183 app tests, 53 PostgreSQL tests and 5 maintenance-worker tests, with staging iPhone simulator review. These are historical repository-reported results, not tests rerun during the portfolio edit. Physical-device and real push/release checks are listed separately in that record.
- Jackson confirmed this is currently used only by him and his girlfriend and is not publicly released. A public launch is a future plan. There are no invented adoption, engagement, performance, satisfaction or security-audit metrics.
- Next editorial pass: confirm the first-person technical lessons and personal/team ownership, add timeframe if useful, and choose an example of how the editor or reveal experience improved through iteration.
- Replace the envelope and illustrative capsule/recap screens with real product captures when available. Keep personal diary content out of those captures; synthetic demo entries can show the experience. The three engineering diagrams can remain as explanations of reveal timing, access and saving.
