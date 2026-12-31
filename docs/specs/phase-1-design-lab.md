# Phase 1 · Design lab, part 1: mascot, palette, Today layout

- **Status:** Building (picks made, iPhone Safari check pending)
- **Branch:** `phase-1/design-lab`
- **Prototype:** `design-lab/index.html`
- **ADRs touched:** 0002, 0010, 0011; new 0014 (palette), 0015 (mascot), 0016 (Today layout) after the pick

## Goal
The user can compare clearly different mascots, palettes and Today layouts in any combination, on Mac and iPhone,
and pick one of each. Every later screen builds on that pick.

## User stories
- As me, I want mascots that are different *creatures*, not recolors, so the choice is a real one.
- As me, I want one button that cycles colors, so I can judge a palette on the real screen.
- As me, I want to see the mascot at Dynamic Island size, because that's where I'll see it most.

## Acceptance criteria
- [x] Four mascots with their own construction and body acting, each in 6 moods, with gentle / sarcastic / savage lines under 70 characters.
- [x] Every mood is distinguishable at 28 pt, and each mascot has a silhouette row.
- [x] Six dark palettes; text ≥ 4.5:1 on every surface; bucket colors ≥ 4.5:1 on cards.
- [x] Bucket colors belong to ramp slots, never bucket names (ADR 0002). Twelve distinct slots per palette.
- [x] Three Today layouts over one sample day that includes an unaccounted hour and an unspecified duration.
- [x] Mascot, palette, layout, mood and spice switch independently; the combination is in the URL.
- [x] No sideways scrolling at 402 pt, 44-pt targets, keyboard focus kept, Reduce Motion respected.
- [ ] Checked by the user on the Mac and in iPhone Safari.
- [x] Pilot look picked and recorded: Pixie, Deep Water, Mascot first (ADRs 0014–0016).

## Out of scope
Other screens, `tokens.json`, the `Tokens.swift` generator, any Swift code, Phase 2 spikes.

## Design notes
- Each mood is a real moment in the sample day (roasting = 17:00, after two hours of "quick break"), so the line always matches the screen.
- In the Dynamic Island the mascot is still poses: Live Activity animations last 2 s at most and don't run on Always-On. Idle motion is in-app only.
- "Hour due" uses ink, not the accent, because the accent often matches the first bucket color.

## Technical notes
- Classic scripts, no modules, so `index.html` also opens straight from disk.
- Mascots are SVG from code with a mood parameter (ADR 0011), ready to port to SwiftUI shapes.
- Slots 5–12 are picked by furthest OKLab distance from the colors already used. After 12 the ramp repeats, so a bucket always has an icon or label too.

## Test plan
- **Automated:** `node design-lab/check.mjs`.
- **Browser (Claude):** headless Chrome for every control, console errors, phone width, keyboard, Reduce Motion, overlaps in all layout × mood × spice × mascot combinations.
- **Device check (you):** which mascot you'd tolerate every hour; whether you recognise it in the Dynamic Island; which palette still feels right at night.
