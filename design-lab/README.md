# Design lab

HTML prototype of Pixie's screens and the visual source of truth for the app. No build step, no dependencies.

**The pilot uses one combination: Pixie, Deep Water, Mascot first** (ADR 0017). The rest is kept for after the pilot.
The **Pilot** tab is that look as a clickable app (`docs/specs/pilot-screens-1.md` and `pilot-screens-2.md`). Slices copy from there.

- **Mac:** open `index.html` with Live Server, or just double-click it.
- **iPhone simulator:** `python3 -m http.server 8000 --directory design-lab`, then `xcrun simctl openurl booted http://localhost:8000`.
- **iPhone (same Wi-Fi, some networks block it):** `python3 -m http.server 8000 --directory design-lab`, then open `http://<your Mac's IP>:8000`.
- **Checks:** `node design-lab/check.mjs` (data, copy, contrast), `node design-lab/tools/flow.mjs` (headless Chrome), `node design-lab/tools/safari.mjs` (iPhone Safari on the simulator)
- **Pictures for a review:** `tools/stills.mjs` and `tools/film.mjs` write contact sheets to the git-ignored `build/design/`. They need Google Chrome and ffmpeg.
- **How a design round works:** `docs/design/PROCESS.md`

| File | What |
|---|---|
| `mascots.js` | Four mascots × six moods (Pixie also writes and holds an hour), plus their lines |
| `palettes.js` | Six palettes and the bucket color ramp |
| `layouts.js` | Three Today layouts and the shared sample day |
| `pages.js` | End-of-day report and Projects: turns data into the finished picture |
| `motion.js` | How those pages move. All timings are in the table `T`; skipped with Reduce Motion |
| `screens.js` | Pilot tab: log sheet, Day log, notification reply, and what every tap does |
| `lab.css`, `index.html` | Styles and the lab itself |
