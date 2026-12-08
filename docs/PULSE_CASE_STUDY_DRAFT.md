# Pulse case study — first written draft

December 7, 2026. Accepted structure: TL;DR, Problem, Solution, Engineering, Results, Learnings. The page implementation is in `app/routes/pulse.tsx`; route-specific styles are in `app/pulse-case-study.css`.

This is working copy for Jackson's review. Motivation and playtesting come from his account in this chat. Technical claims below are grounded in Pulse's `main` branch at `716d9f0cabf865eec60284da5cd6774eef202daa`. Explanations of tradeoffs and learnings are an editorial synthesis for review, rather than quotations of Jackson's original reasoning.

## 1. TL;DR

### A music night, turned into a tournament.

Pulse turns a music-taste tournament I played with friends into a real-time party game. Two players bring eight songs each, a judge listens to short previews, and the room follows every pick until one song wins.

The full-stack application connects song discovery, room sessions, and a live tournament in the browser. React presents the game; a Node.js server validates actions, saves the bracket, and shares updates over Socket.IO.

- Focus: Full-stack engineering
- Experience: Browser-based multiplayer
- Frontend: React, TypeScript, Zustand
- Backend: Node.js, Socket.IO, PostgreSQL
- [Play Pulse](https://pulse-liart-zeta.vercel.app/)
- [Repository](https://github.com/DoyleJ11/Pulse)

Visual: large existing Pulse artwork with an illustrative matchup. Replace the matchup illustration with a short gameplay capture or trailer.

## 2. Problem

### The music was fun. Building the bracket wasn’t.

I used to ask friends to make playlists of their top 16 songs of all time. I would listen to both playlists, manually build a bracket, and run a mini tournament to decide who had the best music taste.

The activity was a lot of fun. Assembling the bracket was tedious. Pulse grew out of wanting to spend more time on the music and the rivalry, with the setup handled by the app.

**The challenge: Keep the friendly rivalry. Let the app handle the bracket.**

The current app adapts that activity into a focused format: two competing players, eight picks each, and a single judge. Visitors join a room without creating a permanent account, while a shared bracket keeps everyone following the same tournament.

Visual: a typographic challenge statement. An original handwritten bracket or playlist could support this section later, if available.

## 3. Solution

### From “join my room” to “play that one again.”

One complete game moves through three clear moments. The interface changes with the room’s phase, giving players the next action without asking them to manage the tournament themselves.

**Get everyone in the room.** Create or join with a room code, then take a player, judge, or spectator role. The lobby shows who is connected before the game begins.

**Build your side of the bracket.** Search Deezer, listen to previews, and choose eight tracks. Once both players submit, the server seeds their songs into a 16-song bracket.

**Listen, judge, and advance.** The judge compares each pair using 30-second previews and picks a winner. The bracket updates across the room, and the view pans to the next matchup. The final pick crowns the champion.

Visual: an illustrative song-selection screen in the first draft. Later, pair the three moments with real lobby, picking, and bracket captures.

## 4. Engineering

### The shared experience starts on the server.

Pulse separates the interface, game rules, and persistent state. The browser handles interaction and audio; the server decides whether an action is allowed; PostgreSQL stores the room and bracket.

Visual: simplified browser → validating server → database flow, followed by a room broadcast. Deezer supplies search and audio previews. This is an explanatory diagram, not a claim of a new architecture.

### Decision 01: Ask the server. Then update the room.

A browser requests a winning song; it doesn’t announce a new bracket. The socket handler checks the room session and judge role. The bracket service checks that the submitted song belongs to the active matchup before saving and broadcasting the result.

This gives every client the same source of truth, at the cost of a server round trip for each decision. Socket payloads are validated with Zod, and identity comes from the verified session rather than a player ID supplied with each action.

### Decision 02: A whole tournament in 31 slots.

The bracket is stored as one JSON array: 16 starting songs, 14 intermediate winners, and a champion. For a matchup at index `i`, its two contenders live at `2i + 1` and `2i + 2`.

The fixed structure makes the bracket straightforward to store and send as a snapshot. The tradeoff is flexibility: a different tournament size or format would need a change to the model and progression logic.

Visual: 16 → 8 → 4 → 2 → 1 progression. A future annotated tree/array diagram could show the actual indices and parent-child relationship.

### Decision 03: A refresh should find the game, not reset it.

Saved browser state helps remember a room, but it can be out of date. On app load, Pulse uses the room session token to request the current state from the server and routes the visitor back to the lobby, picking, bracket, or postgame screen.

The extra recovery request keeps navigation tied to persisted game state. Invalid or expired sessions are cleared so visitors can join again, rather than staying on a screen for a room they can no longer access.

## 5. Results

### One complete path from lobby to champion.

The current version brings room creation, song selection, live judging, and a champion screen into one game flow. It also includes presence indicators, server-backed refresh recovery, and user-facing errors for failed requests or audio previews.

Friends and family have played Pulse through repeated rounds of feedback and iteration. That has taken the project beyond an initial implementation and into an ongoing process of playing, reviewing, and refining the experience.

Game format: **16 songs · 15 head-to-head decisions · 1 winning track.** These are format counts, not usage or impact metrics.

**Checking the progression.** Five focused unit tests on the main branch cover the next-matchup selector: the opening matchup, order within a round, the move into round two, the final, and completion. This gives the bracket’s progression explicit cases to check as the game evolves.

Visual: editorial game-format figures. A specific feedback-driven before/after would make stronger results evidence once Jackson supplies an example.

## 6. Learnings

### A live interface needs a recovery story, too.

**Live updates and persistence do different jobs.** Socket events keep an open room responsive. Persisted state gives a returning browser a place to start. A multiplayer flow needs both, with a clear rule for which one is authoritative.

**A small data model can carry a complete experience.** The fixed bracket makes a tree-shaped problem manageable as one array. Its value comes from fitting this game’s constraints, with the limits kept explicit.

**Playing the game is part of building it.** Pulse started with an activity people already enjoyed. Repeated feedback from friends and family has kept the project connected to that experience as the implementation has changed.

Next to explore: multiple judges and synchronized playback. Both would introduce new decisions about voting and timing beyond the single-judge flow described here.

## Evidence and editorial follow-ups

- [README](https://github.com/DoyleJ11/Pulse/blob/716d9f0cabf865eec60284da5cd6774eef202daa/README.md): game format, stack, server ownership, setup and deployment plan. Recommended topology is not independently verified as the current hosted topology.
- [Socket handlers](https://github.com/DoyleJ11/Pulse/blob/716d9f0cabf865eec60284da5cd6774eef202daa/server/src/sockets/roomEvents.ts): JWT/session checks, Zod payload validation, judge authorization, persisted bracket updates and broadcasts.
- [Bracket service](https://github.com/DoyleJ11/Pulse/blob/716d9f0cabf865eec60284da5cd6774eef202daa/server/src/services/bracketService.ts) and [schema](https://github.com/DoyleJ11/Pulse/blob/716d9f0cabf865eec60284da5cd6774eef202daa/server/prisma/schema.prisma): seeding, 31-slot JSON state, progression and completion.
- [Client recovery](https://github.com/DoyleJ11/Pulse/blob/716d9f0cabf865eec60284da5cd6774eef202daa/client/src/App.tsx) and [decision journal](https://github.com/DoyleJ11/Pulse/blob/716d9f0cabf865eec60284da5cd6774eef202daa/docs/DECISIONS.md): authenticated state recovery and phase routing.
- [Camera hook](https://github.com/DoyleJ11/Pulse/blob/716d9f0cabf865eec60284da5cd6774eef202daa/client/src/hooks/useBracketCamera.tsx): pans and recentering on the current matchup.
- [Main-branch tests](https://github.com/DoyleJ11/Pulse/blob/716d9f0cabf865eec60284da5cd6774eef202daa/server/src/services/bracketService.test.ts): five selector cases. These tests were inspected, not executed during the portfolio edit.
- The local Pulse checkout and GitHub `dev` both point to `d4dfddcebbc545cbbeef9dc6bd366e605555a968`. It has further reliability work and broader tests, including atomic state transitions. The first draft deliberately describes the main-branch version and does not imply those development changes are deployed.
- Jackson confirmed the original top-16 playlists and manual bracket process, plus playtesting by friends/family and repeated feedback rounds. The app currently takes eight songs from each player; the distinction is explicit in the prose.
- Next editorial pass: confirm personal/team ownership and timeframe; add one concrete example of feedback and the resulting change; check which technical lessons best reflect Jackson's experience. No invented adoption, latency, performance, or satisfaction figures are included.
- Multi-judge voting and synchronized playback are not described as implemented features. Confirm status before any later claim.
