# 0012. Workflow: design lab → device spikes → vertical slices

- **Impact:** 🔴 Foundational
- **Status:** Accepted
- **Date:** 2026-12-31

## Context
The developer is new to iOS and works through Claude Code in Antigravity, not Xcode. One-shot generation
gives "cheap AI app" results; endless step-by-step loses context across sessions.

## Decision
- **Phase 0 Foundation**, then **Phase 1 Design lab** (HTML prototype; visual source of truth) in parallel with
  **Phase 2 Device spikes** (prove risky APIs on the real phone), then **Phase 3 Vertical slices**.
- Every slice runs **Spec → Plan → Tests → Build → Claude sim check → You test → CodeRabbit → Merge → Save state**.
- Context lives in files: `docs/STATE.md`, `ROADMAP.md`, specs, ADRs. A Stop hook enforces STATE updates.
- Progress is shown on `docs/workflow/index.html` via `progress.json`.

## Consequences
- Slower first screen, far fewer rewrites.
- Each session starts by reading STATE.md; no reliance on chat memory.

## Alternatives considered
- **Build screen by screen directly in SwiftUI**: design churn happens in Swift, which is slow to iterate.
- **One-shot the whole app**: unreviewable and generic.
