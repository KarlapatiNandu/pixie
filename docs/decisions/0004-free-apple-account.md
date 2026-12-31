# 0004. Free Apple developer account (Personal Team)

- **Impact:** 🔴 Foundational
- **Status:** Accepted
- **Date:** 2026-12-31

## Context
The pilot is personal and free tools only.

## Decision
Sign with the free Personal Team. Live with: re-installing every 7 days (`scripts/run-device.sh`), no push,
no CloudKit, no Family Controls / Screen Time API, limited App IDs. App Groups support is checked in spike S-D.

## Consequences
- Screen-time features are parked. Sync uses Supabase instead of CloudKit (ADR 0005).
- Widgets may need a fallback if App Groups fail (pass state via the Live Activity's own content).
- Upgrading later ($99/yr) unlocks these without code rewrites, as long as we don't build around the limits.

## Alternatives considered
- **Paid Apple Developer Program**: $99/yr; not justified before the core loop proves useful.
