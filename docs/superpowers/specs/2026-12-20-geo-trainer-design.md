# Geo Trainer — Design

## Intent
A personal location-guessing game: drop into Street View somewhere in the world, explore, pin a guess on a world map, score on distance and time. Plus a training area for learning country clues (road signs, bollards, lampposts, motorway signs…) one category at a time. Single user (the owner), runs in their browser on their own Google key.

## Goals
- Play mode: 5 rounds, explore freely, guess on a map, see result line, distance, time, score.
- Training: clue drills (spaced-repetition style "which country?") and a sandbox (country-limited, untimed play with notes).
- Progress and stats persist locally.

## Non-goals
- Accounts, multiplayer, leaderboards, a backend.
- Mobile-first layout (desktop browser first; should not break on tablets).

## Anti-goals
- Burning through Google's free quota (no wasted pano loads; metadata checks only).
- Copying any existing commercial game's name, look, or branding.

## Constraints
- Google Maps JavaScript API key (owner-provided, `VITE_GOOGLE_MAPS_API_KEY` in `.env.local`), Street View + Maps.
- Most random points lack coverage: locations come from coverage-checked sampling (`StreetViewService.getPanorama` with a search radius) inside weighted country/region boxes.
- Clue imagery licensing: the drill content uses Street View panoramas (shown through the official viewer) and Mapillary imagery (CC-BY-SA, attributed), never scraped photos.

## Approaches considered
1. **Google Street View + Google map, all client-side (chosen).** Best imagery and coverage; free allowance is ample for one player; no server.
2. Mapillary-only imagery + Leaflet/OSM map. Free and open, but patchy, uneven coverage and a poorer explore experience.
3. Backend with a pre-built location database. Better location quality, but needs a server — unnecessary for one player.
Mapillary is still used as an optional source for road-sign drills (its traffic-sign detections), with the owner's own token.

## Design

### Play mode
- 5 rounds. Each round: Street View at a coverage-checked random location. Movement, pan, zoom on (setting: "no move" toggle). Road labels and address off.
- Guess map in a corner, expands on hover; click to place pin, Guess button.
- Score per round, max 5000:
  - distance score `5000 * exp(-d_km / 2000)`, full 5000 when `d ≤ 0.15 km`.
  - time bonus multiplier `1 + 0.2 * max(0, 1 - t/120s)`; round score `round(min(5000, base * multiplier))` (my call: the cap keeps 5000 the max).
- Results screen per round: line between guess and truth, distance, time, score; end-of-game summary with all rounds on one map.
- Settings: region (World / continent / single country), movement allowed, timer limit (off / 60 / 120 / 300 s; at zero, guess auto-submits; no guess = 0).

### Location generation
- A hand-made table of country bounding boxes with weights (roughly by coverage/road density), restricted to countries with official Street View coverage.
- Sample random point in a box, request panorama within 50 km radius, `source: OUTDOOR`, prefer official (Google) imagery; retry up to N times; verify returned location's country via the pano's description is not required — the box choice defines the "country" for drills, but scoring uses true coordinates.
- Pre-fetch next round's location while current round plays.

### Training
1. **Clue drills.** Pick a category deck. Card shows a clue (Street View pano at a fixed heading/zoom, or a Mapillary image) → choose country from 4 → feedback with an explanatory note. Leitner-box spaced repetition stored locally; wrong answers return sooner. Per-category accuracy stats.
   - Decks are JSON "clue packs": `{ id, category, items: [{ id, country, source: {type:'pano', panoId, heading, pitch, zoom} | {type:'image', url, attribution}, note }] }`.
   - Ships with a small starter pack (a handful of hand-picked items per category, to prove the format) — the owner grows it.
   - **My Clues:** from sandbox or any result screen, "Save clue" captures the current pano view + category + note into the owner's personal deck. This is how decks grow.
   - **Road-sign deck from Mapillary (optional):** with a Mapillary token, fetch traffic-sign detections in a country box, show the detected image crop, ask for the country.
2. **Sandbox.** Play mode restricted to one country/region, no timer, no score pressure; reveal button; notes panel per country (saved locally) and the "Save clue" action.

### Stats
Local history of games (scores, average distance by country), drill accuracy by category and country.

### Tech
- Vite + TypeScript, no UI framework (vanilla modules), `@googlemaps/js-api-loader`.
- Pure logic (scoring, geo distance, spaced repetition, sampling) in testable modules with Vitest.
- Storage: `localStorage` behind a small typed wrapper.

## Left to the builder
- Exact visual style, layout details, starter-pack contents, country weight table values.
