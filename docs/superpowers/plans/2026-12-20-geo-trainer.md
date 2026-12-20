# Geo Trainer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A browser-only location-guessing game on Google Street View with scoring by distance and time, plus clue drills and a sandbox for training.

**Architecture:** Vite + TypeScript single-page app, hash routing, vanilla DOM views. Pure logic (distance, scoring, sampling, spaced repetition, choices, storage, pack validation) lives in small modules tested with Vitest; Google Maps is wrapped behind thin adapters so logic takes injected functions.

**Tech Stack:** Vite 6, TypeScript 5 (strict), Vitest, `@googlemaps/js-api-loader`.

**Spec:** `docs/superpowers/specs/2026-12-20-geo-trainer-design.md`

## Global Constraints

- Google key from `import.meta.env.VITE_GOOGLE_MAPS_API_KEY` (`.env.local`, git-ignored); optional Mapillary token from `VITE_MAPILLARY_TOKEN`.
- Round max 5000; full score when `d ≤ 0.15 km`; base `5000 * exp(-d_km / 2000)`; multiplier `1 + 0.2 * max(0, 1 - t/120)`; score `round(min(5000, base * multiplier))`.
- 5 rounds per game. Timer options: off / 60 / 120 / 300 s.
- Street View: address and road labels hidden (`addressControl:false`, `showRoadLabels:false`); "no move" setting disables `clickToGo`, `linksControl`, keyboard movement.
- Panorama search radius 50 km, `source: OUTDOOR`.
- No backend, no accounts. All persistence in `localStorage` under keys prefixed `geotrainer:`.
- Name/branding: "Geo Trainer"; original look, no imitation of any commercial game.

## Review Focus

1. Missing or rejected API key → home screen shows a clear setup message, never a blank page (Task 6).
2. Sampler can't find coverage → retries other countries; after the overall attempt limit, throws `NoCoverageError` and the UI offers Retry (Task 3).
3. Timer reaches zero with no pin → round scores 0 and shows "No guess" (Task 2 test + Task 7).
4. Corrupt/old `localStorage` JSON → falls back to defaults without throwing (Task 4).
5. Drill choices when the deck spans < 4 countries → filled from the full country list, always 4 distinct, correct included once (Task 5).

---

### Task 1: Scaffold + geo distance

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`, `.env.example`, `src/main.ts` (placeholder), `src/geo/distance.ts`
- Test: `src/geo/distance.test.ts`

**Interfaces:**
- Produces: `type LatLng = { lat: number; lng: number }`; `haversineKm(a: LatLng, b: LatLng): number`

- [ ] Step 1: scaffold Vite TS app (`npm create vite` equivalent by hand), add vitest, scripts `dev`, `build` (`tsc --noEmit && vite build`), `test` (`vitest run`). `.gitignore` includes `node_modules`, `dist`, `.env.local`.
- [ ] Step 2: failing tests: London(51.5074,-0.1278)→Paris(48.8566,2.3522) ≈ 343.5 km ±1; same point = 0; across antimeridian (0,179)→(0,-179) ≈ 222.4 km ±1.
- [ ] Step 3: implement with Earth radius 6371 km.
- [ ] Step 4: `npm test` passes; `npm run build` passes. Commit.

### Task 2: Scoring

**Files:** Create `src/game/scoring.ts`; Test `src/game/scoring.test.ts`

**Interfaces:**
- Produces: `scoreRound(distanceKm: number | null, seconds: number): number` (`null` = no guess → 0)

- [ ] Step 1: tests: `scoreRound(0.1, 500) === 5000`; `scoreRound(2000, 999) === round(5000*e^-1) === 1839`; `scoreRound(2000, 0) === round(1839.397*1.2) === 2207`; `scoreRound(2000, 60) === 2023`; `scoreRound(10, 0) === 5000` (capped); `scoreRound(null, 5) === 0`; `scoreRound(20000, 0) < 10`.
- [ ] Step 2: run, fail. Step 3: implement. Step 4: pass. Commit.

### Task 3: Countries table + location sampler

**Files:** Create `src/game/countries.ts`, `src/game/sampler.ts`, `src/game/rng.ts`; Test `src/game/sampler.test.ts`

**Interfaces:**
- Produces:
  - `type Rng = () => number` and `mulberry32(seed: number): Rng`
  - `type Continent = 'Europe'|'Asia'|'Africa'|'North America'|'South America'|'Oceania'`
  - `type Country = { code: string; name: string; continent: Continent; weight: number; bbox: [south: number, west: number, north: number, east: number] }`; `COUNTRIES: Country[]` (~50 countries with official coverage)
  - `type RegionFilter = { kind: 'world' } | { kind: 'continent'; continent: Continent } | { kind: 'country'; code: string }`
  - `countriesFor(filter: RegionFilter): Country[]`
  - `pickWeighted(countries: Country[], rng: Rng): Country`
  - `randomPointIn(bbox: Country['bbox'], rng: Rng): LatLng`
  - `type PanoLookup = (p: LatLng, radiusM: number) => Promise<{ panoId: string; location: LatLng } | null>`
  - `type Location = { panoId: string; location: LatLng; countryCode: string }`
  - `findLocation(filter: RegionFilter, lookup: PanoLookup, rng: Rng, maxAttempts = 30): Promise<Location>`; `class NoCoverageError extends Error`

- [ ] Step 1: tests: `randomPointIn` stays inside bbox for 1000 samples; `pickWeighted` with weights 1 and 3 picks the heavier ~75% (±5%) over 10k draws with a seeded rng; `countriesFor({kind:'country',code:'JP'})` returns only Japan; `findLocation` returns first non-null lookup result with `countryCode` of the picked country and passes radius 50000; lookup always null → rejects `NoCoverageError` after exactly `maxAttempts` calls; lookup that throws on one call is treated as null.
- [ ] Step 2: fail. Step 3: implement. Step 4: pass. Commit.

### Task 4: Storage + settings + history

**Files:** Create `src/storage.ts`; Test `src/storage.test.ts`

**Interfaces:**
- Produces:
  - `load<T>(key: string, fallback: T): T`, `save<T>(key: string, value: T): void` (prefix `geotrainer:`)
  - `type Settings = { region: RegionFilter; allowMove: boolean; timerSec: 0|60|120|300 }`; `DEFAULT_SETTINGS = { region:{kind:'world'}, allowMove:true, timerSec:0 }`
  - `type RoundResult = { truth: LatLng; guess: LatLng | null; countryCode: string; distanceKm: number | null; seconds: number; score: number; panoId: string }`
  - `type GameRecord = { at: number; rounds: RoundResult[]; total: number }`; `addGame(g: GameRecord): void`, `getGames(): GameRecord[]` (keep last 200)

- [ ] Step 1: tests (jsdom env): round-trip save/load; corrupt JSON under key → returns fallback; `load` when `localStorage.getItem` throws → fallback; `addGame` 201 times keeps 200 newest.
- [ ] Step 2–4: fail, implement, pass. Commit.

### Task 5: Training logic — packs, choices, Leitner

**Files:** Create `src/training/packs.ts`, `src/training/choices.ts`, `src/training/leitner.ts`, `src/training/tips.ts`; Tests alongside as `*.test.ts`

**Interfaces:**
- Produces:
  - `type ClueSource = { type:'pano'; panoId: string; heading: number; pitch: number; zoom: number } | { type:'image'; url: string; attribution: string }`
  - `type ClueItem = { id: string; country: string; source: ClueSource; note: string }`
  - `type CluePack = { id: string; category: string; items: ClueItem[] }`
  - `CATEGORIES = ['Road signs','Motorway signs','Bollards','Lampposts','Utility poles','Road markings','Licence plates','Scenery','Other']`
  - `validatePack(x: unknown): CluePack` (throws `Error` with item index on bad data)
  - `makeChoices(correct: string, deckCountries: string[], rng: Rng): string[]` — 4 distinct codes, shuffled
  - `type LeitnerState = Record<string /*itemId*/, { box: 1|2|3|4|5; due: number /*session counter*/ }>`
  - `nextItem(items: ClueItem[], state: LeitnerState, session: number, rng: Rng): ClueItem`
  - `recordAnswer(state: LeitnerState, itemId: string, correct: boolean, session: number): LeitnerState` — correct → box+1 (max 5), due = session + [1,2,4,8,16][box-1]; wrong → box 1, due = session+1
  - `myCluesPack(): CluePack` / `saveMyClue(item: Omit<ClueItem,'id'> & { category: string }): void` — personal clues stored per category in storage key `myclues`

- [ ] Step 1: tests: `validatePack` accepts a valid two-item pack and rejects an item with missing `country` (message contains `items[0]`); `makeChoices('FR', ['FR'], rng)` → 4 distinct, includes FR once; with 10 deck countries draws distractors from the deck; `recordAnswer` box progression and reset as above; `nextItem` prefers unseen/due items over not-due ones.
- [ ] Step 2–4: fail, implement, pass. Commit.
- Starter content decision: no hand-typed pano IDs (they can't be verified without a key and go stale). Instead `src/training/tips.ts` exports `TIPS: Record<category, { country: string; tip: string }[]>`, short well-established clue facts, shown as a study sheet per category. Drill items come from My Clues and Mapillary; the always-available drill is **Country quiz** (Task 8): a random coverage-checked pano, pick the country from 4.

### Task 6: Maps adapter, app shell, home + settings

**Files:** Create `src/maps/google.ts`, `src/ui/router.ts`, `src/ui/home.ts`, `src/ui/dom.ts`, `src/style.css`; Modify `src/main.ts`, `index.html`

**Interfaces:**
- Consumes: `Settings`, `load/save`, `COUNTRIES`, `countriesFor`
- Produces:
  - `loadMaps(): Promise<typeof google.maps>` (rejects `MissingKeyError` if key is empty)
  - `googlePanoLookup(maps): PanoLookup` (wraps `StreetViewService.getPanorama`, `preference: NEAREST`, `source: OUTDOOR`; ZERO_RESULTS → null)
  - `createPanorama(el, maps, opts: { panoId: string; allowMove: boolean; pov?: {heading:number;pitch:number;zoom:number} }): google.maps.StreetViewPanorama`
  - `route(hash: string)`: `#/` home, `#/play`, `#/train`, `#/drill/:packId`, `#/sandbox`, `#/stats`
  - `el(tag, attrs, ...children)` DOM helper

- [ ] Step 1: home shows title, Play / Training / Stats buttons, settings form (region select: World, continents, countries; move toggle; timer select) persisted via `save('settings')`.
- [ ] Step 2: with no key, home shows setup panel: "Add your Google Maps API key to `.env.local` as `VITE_GOOGLE_MAPS_API_KEY=…` and restart" and play/train buttons disabled. Also handle `gm_authFailure` global callback by showing "Google rejected the API key" banner.
- [ ] Step 3: `npm run build` passes; smoke-check in headless browser that home renders and missing-key panel shows. Commit.

### Task 7: Play mode

**Files:** Create `src/ui/play.ts`, `src/ui/guessmap.ts`, `src/ui/results.ts`

**Interfaces:**
- Consumes: `findLocation`, `googlePanoLookup`, `createPanorama`, `scoreRound`, `haversineKm`, `addGame`, `Settings`
- Produces: `startGame(root: HTMLElement, settings: Settings): void`; `createGuessMap(el, maps, onPin: (p: LatLng) => void)`; `showRoundResult(root, maps, r: RoundResult, onNext)`; `showSummary(root, maps, g: GameRecord)`

- [ ] Step 1: game loop: header shows round n/5, running total, timer (counts up if off, counts down otherwise). Pre-fetch next location while round plays. While loading show spinner; on `NoCoverageError` show message + Retry.
- [ ] Step 2: guess map: bottom-right, small (240×170), grows (560×400) on hover, world zoom 1, click places/moves single marker, Guess button disabled until pinned; Space/Enter submits.
- [ ] Step 3: timeout auto-submits; no pin → `guess:null`, score 0, "No guess".
- [ ] Step 4: result view: map with both markers + geodesic polyline, fit bounds, distance (km, or m under 1 km), time, score, country name, "Save clue" button (Task 8), Next. After round 5 → summary with all lines, total /25000, saved via `addGame`.
- [ ] Step 5: build passes; headless smoke test with key absent shows setup message rather than crash. Commit.

### Task 8: Training — drills, My Clues, sandbox, Mapillary signs

**Files:** Create `src/ui/train.ts`, `src/ui/drill.ts`, `src/ui/sandbox.ts`, `src/ui/saveclue.ts`, `src/training/mapillary.ts`; Test `src/training/mapillary.test.ts`

**Interfaces:**
- Consumes: packs, `makeChoices`, `nextItem`, `recordAnswer`, `saveMyClue`, `createPanorama`, `findLocation`
- Produces:
  - `openSaveClue(ctx: { panoId: string; pov: {heading:number;pitch:number;zoom:number}; country: string }): void` — modal: category select, country (prefilled), note
  - `mapillarySignItems(country: Country, token: string, fetchFn = fetch, limit = 20): Promise<ClueItem[]>` — GET `https://graph.mapillary.com/map_features?access_token=…&fields=id,object_value,geometry,images&bbox=w,s,e,n&object_values=…` restricted to traffic-sign layer, then per feature image `thumb_1024_url`; items `type:'image'` with attribution "© Mapillary contributors, CC-BY-SA"
  - drill stats in storage key `drillstats`: `{ [category]: { [country]: { right: number; wrong: number } } }`

- [ ] Step 1: mapillary test with fake `fetchFn`: builds bbox as `w,s,e,n`; maps response to items with `country` = the country code; HTTP 401 → throws "Mapillary token rejected".
- [ ] Step 2: training hub: "Country quiz" (region picker → random pano via `findLocation`, movement allowed, choose from 4 countries in that region via `makeChoices`); per category: study sheet (TIPS), My Clues count, drill button (enabled when ≥1 item), accuracy; "Road signs from Mapillary" when token present (pick a continent → items for random countries of it).
- [ ] Step 3: drill screen: clue (pano locked to given POV with movement off, or image with attribution) + 4 country buttons; after answer show correct, note; Leitner state persisted per pack under `leitner:<packId>`; 10 cards per session.
- [ ] Step 4: sandbox: region picker (country), untimed, free movement, Reveal shows country & map spot, notes textarea per country (key `notes:<code>`), Save clue button, New location.
- [ ] Step 5: stats page: games played, average score, best game, worst 5 countries by average distance, drill accuracy table.
- [ ] Step 6: tests + build pass; commit.

### Task 9: README + final verification

- [ ] Step 1: README: getting a Google key (enable Maps JavaScript API, restrict to `http://localhost:5173/*`), `.env.local`, `npm install && npm run dev`, optional Mapillary token, how My Clues grow decks, free-allowance note.
- [ ] Step 2: `npm test` and `npm run build` pass; commit.
