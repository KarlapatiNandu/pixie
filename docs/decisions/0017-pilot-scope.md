# 0017. The pilot is a working daily tool first; choice and polish come after

- **Impact:** 🔴 Foundational
- **Status:** Accepted
- **Date:** 2026-12-31

## Context
Many wishes were collected during design (all themes, all mascots, all layouts, share cards, sync). The user was clear:
those are future thoughts. The first goal is a complete end-to-end app that solves their own day.

## Decision
**In the pilot (slices 01–07):** logging, reminders with replies, the analyzer, the end-of-day report, projects, calendar
and stats, and the Dynamic Island. One look: Pixie, Deep Water, Mascot first. A button exports all logs to a file.

**After the pilot:** theme, mascot and layout pickers and the art they need, Home Screen widget, share cards, mind map,
light theme, Supabase sync. **Gemini** is added only if on-device accuracy (spike S-E) is below 85%.

**The pilot passes** when the user has used it for 7 days in a row, most waking hours are logged, and no bug made them stop.
Daily use starts as soon as slice 02 works; the 7 days are counted once slice 07 is in. What comes next is chosen from what annoyed the user.

**Default rule for new ideas:** a wish goes to "After the pilot" unless the user says it is needed for the pilot.

**Allowed now, because it is cheap and avoids a rewrite:** buckets store a color slot (0014), views read colors from the
theme, logic knows moods but not mascots (0015), and Today draws a `DaySummary` (0016). No pickers, no unused art, no settings for things that have one option.

## Consequences
- Supersedes the order in the first roadmap: old slices 08 and 09, and the widget, move out of the pilot.
- The pilot is still seven slices. If it drags, cut from the end (07, then 06): 01–04 already form a usable day.

## Alternatives considered
- **Core only (slices 01–04)**: faster, but the user needs projects, stats and the Dynamic Island for daily use.
- **Everything before daily use**: delays learning whether the core loop works at all.
