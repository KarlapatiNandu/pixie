# Design lab

HTML prototype of Pixie's screens and the visual source of truth for the app. No build step, no dependencies.

**The pilot uses one combination: Pixie, Deep Water, Mascot first** (ADR 0017). The rest is kept for after the pilot.

- **Mac:** open `index.html` with Live Server, or just double-click it.
- **iPhone (same Wi-Fi):** `python3 -m http.server 8000 --directory design-lab`, then open `http://<your Mac's IP>:8000`.
- **Checks:** `node design-lab/check.mjs`

| File | What |
|---|---|
| `mascots.js` | Four mascots × six moods, plus their lines |
| `palettes.js` | Six palettes and the bucket color ramp |
| `layouts.js` | Three Today layouts and the shared sample day |
| `lab.css`, `index.html` | Styles and the lab itself |
