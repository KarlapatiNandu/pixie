# 0016. Today screen uses the Mascot first layout

- **Impact:** 🟠 Significant
- **Status:** Accepted
- **Date:** 2026-12-31

## Context
The design lab compared three Today layouts. The user picked Mascot first and would like the layouts to be
switchable one day. Each layout is a separate screen to build, test and make accessible.

## Decision
- The pilot has one Today layout: **Mascot first**. The mascot sits inside a dial of the day, above its line, the totals, a short feed and the log field.
- Capsule timeline and Hour board stay in the design lab as future options (after the pilot, ADR 0017).
- Today reads one `DaySummary` value built in PixieKit (entries, totals, open hours, mood). The view only draws it, so another layout can be added without touching logic.

- **Refined in pilot screens, round 1:** the totals are one line of text and the short feed is a single row, so the screen stays calm. The iOS tab
  bar (Today, Calendar, Stats, Projects) sits below the log field; Settings is a button at the top.

## Consequences
- This layout shows the least history and hides missed hours best, so open hours need explicit treatment:
  dashed arcs on the dial, a visible count ("2 hours open"), and a log field that names the hour it is asking about.
- The full log of a day must be one tap away.

## Alternatives considered
- **Hour board**: makes holes most obvious, less personality.
- **Capsule timeline**: best for reading back, long days scroll.
- **All three in the pilot**: triples the main screen's work without helping the user log an hour.
