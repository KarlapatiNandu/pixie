# Design lab

HTML prototype of Pixie's screens and the visual source of truth for the app. No build step, no dependencies.

**The pilot uses one combination: Pixie, Deep Water, Mascot first** (ADR 0017). The rest is kept for after the pilot.
The **Pilot** tab is that look as a clickable app (`docs/specs/pilot-screens-1.md`). Slices copy from there.

- **Mac:** open `index.html` with Live Server, or just double-click it.
- **iPhone simulator:** `python3 -m http.server 8000 --directory design-lab`, then `xcrun simctl openurl booted http://localhost:8000`.
- **iPhone (same Wi-Fi, some networks block it):** `python3 -m http.server 8000 --directory design-lab`, then open `http://<your Mac's IP>:8000`.
- **Checks:** `node design-lab/check.mjs`

| File | What |
|---|---|
| `mascots.js` | Four mascots × six moods, plus their lines |
| `palettes.js` | Six palettes and the bucket color ramp |
| `layouts.js` | Three Today layouts and the shared sample day |
| `screens.js` | Pilot tab: log sheet, Day log, notification reply, and what every tap does |
| `lab.css`, `index.html` | Styles and the lab itself |
