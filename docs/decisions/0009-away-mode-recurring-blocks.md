# 0009. Away mode and recurring blocks for hours that can't be logged

- **Impact:** 🟠 Significant
- **Status:** Accepted (0018 moves recurring blocks after the pilot and limits Away mode to hours ahead; 0019 adds a Class hours switch that pre-fills nothing)
- **Date:** 2026-12-31

## Context
Reminders every 2 minutes are unbearable during sleep, exams, meetings or flights, and those hours shouldn't
count as unaccounted or wasted.

## Decision
- **Away mode:** pause for a duration (or until a time); suppresses chains; slots become *Away*.
- **Recurring blocks:** weekly rules ("Mon–Fri 09:00–13:00 = College, Productive") that pre-fill slots and
  silence reminders. The pre-fill can be edited afterwards.
- Away slots are excluded from the day score's denominator.

## Consequences
- The scheduler needs to read both when building chains.
- Calendar scoring must treat Away as neutral, not missing.

## Alternatives considered
- **Snooze only**: doesn't cover predictable blocks; still nags.
