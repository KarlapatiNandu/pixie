# 0011. Mascot drawn as code (vector), two candidates first

- **Impact:** 🟠 Significant
- **Status:** Accepted (candidate pick pending, Phase 1)
- **Date:** 2026-12-31

## Context
The mascot needs many moods, smooth animation, Dynamic Island sizes, and no illustrator.

## Decision
Draw the mascot as vector shapes: SVG + Web Animations in the design lab, then SwiftUI `Shape`s / `Canvas`
with parameterized features (eyes, brows, mouth, pencil/cloud details) driven by a `MascotMood`. Prototype two
candidates (a notepad creature with a pencil, and a cloud blob) × 6 moods, then pick one and record the pick in a new ADR (accepted ADRs are superseded, not rewritten).

## Consequences
- Moods are parameters, not image sets; easy to tweak and animate.
- Needs care to look hand-made rather than generic; QUALITY_BAR applies.

## Alternatives considered
- **Image or Lottie assets**: need an illustrator and tooling; heavier and harder to animate per mood.
