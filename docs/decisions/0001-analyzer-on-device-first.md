# 0001. Analyzer: on-device Foundation Models + rule engine, Gemini fallback

- **Impact:** 🔴 Foundational
- **Status:** Accepted (Gemini step only if S-E misses 85%, see 0017)
- **Date:** 2026-12-31

## Context
Every log must be sorted quickly, privately and for free. The pilot uses free tools only. iOS 26 ships Apple's
on-device Foundation Models (~3B, guided generation via `@Generable`, about a 4k-token context), available when
Apple Intelligence is on. Judging a whole day ("a break after 4 h of work is fine") is arithmetic, not language.

## Decision
A pipeline in `PixieKit/Analyzer`:
1. **Correction memory:** an exact or near-exact past text reuses the user's corrected result.
2. **Foundation Models** guided generation into a `ParsedLog` schema (activities with title, minutes?, bucket,
   isNewBucket, category, isNewCategory, project?, confidence). The prompt carries the current buckets, categories,
   projects and the last ~8 corrections.
3. **Gemini Flash-Lite fallback** (free tier, same schema) only when confidence is low or the model is unavailable,
   the device is online, and the Settings toggle is on. The key is stored in the Keychain.
4. **Rule engine** (pure Swift, no AI): day-context re-scoring, the 2-hour slacking detector, coverage, day score.

Every prompt change must keep or beat the score of `scripts/eval-analyzer.sh` on the labeled set (spike S-E).

## Consequences
- Works offline, costs nothing, keeps logs private by default.
- Needs Apple Intelligence on the device; without it, results are degraded (fallback or rules only).
- The small context means the prompt must stay compact; history can't be dumped in.

## Alternatives considered
- **Cloud LLM only** (Gemini/Grok/Claude): slower, needs network, costs or rate limits, and personal logs leave the phone.
- **Bundled open SLM (e.g. via MLX)**: hundreds of MB in the app and slower to run; Apple's model is already on the device.
- **Pure keyword rules**: can't handle open phrasing like "fixed the thing for Ravi".
