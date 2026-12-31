# 0008. Mascot lines from a curated taunt bank with a spice setting

- **Impact:** 🟠 Significant
- **Status:** Accepted
- **Date:** 2026-12-31

## Context
The mascot should be funny, sarcastic and context-aware, not generic. LLM-written lines on a ~3B on-device model
are hit-or-miss, can be off-tone, and cost time.

## Decision
`PixieKit/TauntBank`: a JSON bank of lines tagged by trigger (two wasteful hours, durations missing, earned break,
EOD verdict bands…), mood and spice (gentle / sarcastic / savage), with `{placeholders}` filled from day data.
A selector avoids repeats. Spice is a Settings option. Lines are written by hand (Grok/Claude can help draft;
humans curate). Tone rules are in `docs/design/VOICE.md`.

## Consequences
- Consistent voice, instant, offline, testable.
- Needs enough lines per trigger to avoid feeling repetitive (target ≥ 8 per trigger per spice).

## Alternatives considered
- **Generate every line with an LLM**: inconsistent quality and latency; could be added later as a seasoning layer.
