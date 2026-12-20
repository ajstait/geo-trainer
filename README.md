# Geo Trainer

A personal location-guessing game on Google Street View. You're dropped on a road somewhere, you look around, then you pin where you think you are. Closer and quicker scores more. There's also a training ground for learning country clues: a country quiz, notebook decks you build yourself, real road-sign photos and a free-roam sandbox.

Everything runs in your browser. No server, no accounts. Progress is saved in the browser's local storage.

## Set up

1. **Get a Google Maps API key**
   - Go to the Google Cloud console, create a project and turn on billing. Street View has a monthly free allowance, which is plenty for one player.
   - Enable the **Maps JavaScript API**.
   - Create an API key. Under *Application restrictions*, choose *Websites* and add `http://localhost:5173/*`. Under *API restrictions*, limit it to the Maps JavaScript API.
2. **Add the key**: copy `.env.example` to `.env.local` and fill in `VITE_GOOGLE_MAPS_API_KEY`.
3. **Run it**
   ```bash
   npm install
   npm run dev
   ```
   Then open http://localhost:5173.

### Optional: real road-sign drills

Get a free client token from Mapillary (mapillary.com, Developers → Register an application) and put it in `.env.local` as `VITE_MAPILLARY_TOKEN`. The Training ground then shows **Real road signs**, which quizzes you on photos of actual signs.

## On your iPhone

The app is designed for iPhone first: a Map button opens a pull-up map so Street View keeps the screen, lessons swipe between cards, and it respects the notch and home bar.

Your phone needs a web address, so publish it with GitHub Pages (free):

1. Push this project to a GitHub repository on the `main` branch.
2. In the repository: **Settings → Pages → Source: GitHub Actions**.
3. **Settings → Secrets and variables → Actions**: add `VITE_GOOGLE_MAPS_API_KEY` (and optionally `VITE_MAPILLARY_TOKEN`).
4. In Google Cloud, add `https://<your-github-name>.github.io/*` to the key's allowed websites. The key is visible in the published page, as with any Maps website, so this restriction is what protects it.
5. Each push to `main` publishes to `https://<your-github-name>.github.io/<repo-name>/`.
6. Open that address in Safari, tap **Share → Add to Home Screen**. It opens full screen like an app, with its own icon.

Progress is saved on the phone, separately from any computer. Use **Export clues** / **Import clues** to move your notebook between them.

Quick test without publishing: run `npm run dev -- --host` and open the "Network" address it prints on your phone (same Wi-Fi). Add that address to the key's allowed websites too.

## How it plays

- **Play**: 5 rounds, up to 5,000 points each. You get the full 5,000 within 150 m, falling away with distance (about 1,840 at 2,000 km). Guess fast for up to a 20% bonus, which fades out over 2 minutes. A round still can't score more than 5,000.
- **Settings** (under the big sign): region (world, a continent or a country), a clock per round, and whether you can walk around.
- **Lessons**: a drawn field guide in the Training ground with seven lessons: bollards, warning signs, soil colour, zebra crossings, crash barriers, utility poles and road lines. Each one explains what to look for, shows a card per country variant, puts the look-alikes side by side, then gives an 8-question test. Drawings you miss go into your notebook for drilling. Each fact is marked *Solid clue* or *Worth double-checking*.
  - **Editing lessons**: everything is in `src/lessons/content.ts`. Add a country variant by adding data; its drawing is generated from the description (`body`, `band`, `reflector`, `stripes` and so on). `npm test` checks that country codes, pairs and drawings are valid.
- **Save clue**: on any round result, or in the sandbox, point the camera at something telling (a bollard, a pole, a sign) and save it with a note. It goes into that category's page in **Your notebook**, and you can drill it later with spaced repetition. Saved clues you keep getting right come up less often.
- **Export / Import clues**: back up your notebook as JSON or move it to another browser.
- **Logbook**: your trips, best score, the countries that trip you up and drill accuracy.

## Development

```bash
npm test         # unit tests (Vitest)
npm run build    # type-check and production build
```

Code map: `src/game` (scoring, sampling, countries), `src/geo` (distance, borders), `src/training` (decks, spaced repetition, Mapillary), `src/maps` (Google adapter), `src/ui` (screens).

Country borders come from Natural Earth via `world-atlas`, so a found location is checked to be in the country that was picked.
