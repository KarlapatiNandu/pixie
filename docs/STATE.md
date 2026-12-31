# STATE

> Read this first. Update it last. Keep it short: it's a handover note, not a diary.

**Updated:** 2026-12-31
**Phase:** 0 · Foundation (in progress)
**Slice:** none yet
**Branch:** `phase-0/foundation` · repo moving to github.com/KarlapatiNandu/pixie (public)

## Last done
- Repo cleanup: notes → `docs/pixie_initial.md`, screenshots → `docs/design/references/` (git-ignored), template `Item.swift` removed.
- Xcode project: iPhone-only, iOS 26.0, Swift 6, portrait, shared `Pixie` scheme, linked local package `PixieKit`.
- `PixieKit` with `ScoreRole` and 3 tests: `swift test` passes. App builds and `PixieTests` pass on the iPhone 16 Pro simulator.
- Agent files, docs, ADRs 0001–0013, hooks, `.mcp.json`, CodeRabbit config, CI workflow, run scripts.
- Workflow board (`docs/workflow/index.html`) + private artifact "Pixie dev cycle".
- swiftformat 0.64.8, swiftlint 0.65.1, xcode-build-server installed; repo formatted + lint-clean; format hook verified live.
- Repo identity set to KarlapatiNandu (noreply email, repo-local). Owner makes and pushes the Phase 0 commit.

## Next up
0. **User:** commit Phase 0, create `KarlapatiNandu/pixie`, push; then delete the old `24f3003857/pixie`.
1. **User:** install the CodeRabbit GitHub app on the repo; install the Swift (swiftlang) extension in Antigravity; run "SweetPad: Generate Build Server Config".
2. Open the `phase-0/foundation` PR: confirms CI + CodeRabbit both run. Merge it, and Phase 0 is done.
3. Start Phase 1 (design lab) and Phase 2 (spikes) in parallel.

## Blockers
- None.

## Open questions
- Day-score thresholds for the calendar (deferred to slice 6, gets its own ADR).
- Mascot pick: notepad creature vs cloud blob (Phase 1 mascot studio).

## Parked (out of current scope)
- Screen-time features: need Family Controls, so a paid account.
- Light theme: slice 8.

## Tooling
| Tool | Status | Note |
|---|---|---|
| Xcode 26.6 + iPhone 16 Pro sim (iOS 26.5) | ✅ | sim UDID `82BE4837-E480-4248-8D35-02F122478D3F` |
| XcodeBuildMCP | configured | `.mcp.json`; approve on first use |
| swiftformat / swiftlint / xcode-build-server | ✅ | 0.64.8 / 0.65.1 / HEAD |
| CodeRabbit CLI | ⏳ | record the exact review command here once installed |
| Workflow artifact | ✅ | "Pixie dev cycle", slug `037a60c4-fae3-414d-9ea7-512a6c72fd98` (private) |
