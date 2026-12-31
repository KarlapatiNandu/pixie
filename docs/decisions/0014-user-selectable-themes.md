# 0014. Six user-selectable themes; buckets store a color slot

- **Impact:** 🟠 Significant
- **Status:** Accepted
- **Date:** 2026-12-31

## Context
The design lab produced six dark palettes that all pass the contrast checks. The user likes all of them and wants
to choose in the app. ADR 0002 gives `Bucket` a `color`, which would freeze one theme's color into saved data.

## Decision
- **Pilot: Deep Water only, no picker** (ADR 0017).
- After the pilot, all six become a Settings choice: Mint Terminal, Ember, Ultraviolet, Night Paper, Deep Water (default), Acid OLED.
- `Bucket` stores `colorSlot: Int`, not a color. This replaces the `color` field in ADR 0002; the rest of 0002 stands.
  The theme turns a slot into a color when drawing. Slots 0–3 are the seeded buckets; new buckets take the next slot; after 12 they repeat.
- A theme is data (`tokens.json` → generated Swift). Views read the current theme from the environment. No view checks which theme is active.
- Every theme must pass `node design-lab/check.mjs`.

## Consequences
- Switching themes recolors all history at once, with no migration.
- Adding a theme means adding data, not touching screens.
- Pilot screens are designed and tested in Deep Water only.
- Widgets and Live Activities run outside the app and need to be told the theme (see 0015).

## Alternatives considered
- **One fixed palette**: simplest, but gives up choice that costs little once colors are tokens.
- **Free color picker**: can't guarantee contrast or distinguishable buckets.
