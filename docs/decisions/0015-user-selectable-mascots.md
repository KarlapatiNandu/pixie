# 0015. Four user-selectable mascots, Pixie by default

- **Impact:** 🟠 Significant
- **Status:** Accepted
- **Date:** 2026-12-31

## Context
ADR 0011 planned two candidates and one winner. The design lab produced four that all work, and the user wants to
keep them all and choose in the app. Unlike a theme, each mascot is real work: drawings, animation and its own lines.

## Decision
- **Pilot: Pixie only, no picker** (ADR 0017).
- After the pilot, the user can choose between Pixie (default), Ledger (notepad), Audit (cat) and Barb (cactus). This replaces the
  "pick one" part of ADR 0011; drawing them as code stands.
- All mascots share the same six `MascotMood`s. App logic decides the mood and never knows which mascot is showing.
- Taunt bank: lines are tagged by situation, mood and spice, and work for any mascot. A line may also be tagged for one
  mascot. Selection prefers that mascot's own lines and falls back to the shared ones.
- After the pilot the others are added one at a time. The picker shows only finished ones.
- The Live Activity gets the mascot and theme in its own data, so the Dynamic Island doesn't depend on App Groups (spike S-D).

## Consequences
- Four sets of 6 full poses and 6 small faces to port and maintain; a new mood costs four drawings.
- The daily-use app isn't held up by three extra mascots.
- The Home Screen widget still needs App Groups to follow the choice; without them it shows the default.

## Alternatives considered
- **One mascot**: less work and a stronger single identity, but the user wants the choice.
- **All four in the pilot**: delays a working app for drawings that don't change how it works.
