# 0002. Dynamic buckets with a fixed score role

- **Impact:** 🔴 Foundational
- **Status:** Accepted (`color` field replaced by `colorSlot`, see 0014)
- **Date:** 2026-12-31

## Context
Productive / Relaxation / Slacking were examples, not a fixed list. The analyzer must be able to create buckets
(Fitness, Social, Learning…), but stats, the calendar and the mascot need stable maths.

## Decision
`Bucket { name, color, scoreRole, isSystemSeeded }` where `ScoreRole` ∈ {productive, restorative, neutral, wasteful}
(`PixieKit/Sources/PixieKit/Models/ScoreRole.swift`). Seeds: Productive (productive), Relaxation (restorative),
Essentials (neutral), Slacking (wasteful). When the analyzer creates a bucket it must assign a score role.
**Scoring code reads only `scoreRole`, never bucket names.** Users can rename, merge or re-role buckets; history re-scores.
*Unaccounted* and *Unspecified duration* are system states, not buckets. Categories sit under buckets with
canonical names + aliases for merging.

## Consequences
- New buckets never break scoring.
- `ScoreRole` raw values are persisted: renaming a case is a migration (a test guards this).
- Re-roling a bucket changes past scores; that's intended, and computed on read.

## Alternatives considered
- **Fixed enum of buckets**: simple, but contradicts the product.
- **Free-form buckets with per-bucket weights**: too fiddly; four roles cover the real cases.
