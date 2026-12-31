# STATE

> Read this first. Update it last. Keep it short: it's a handover note, not a diary.
> New chat? Type `/next`. Ending a session? Type `/wrap`.

**Updated:** 2026-12-31
**Phase:** 0 · Foundation (PR open, CI green; only CodeRabbit fixes + merge left)
**Slice:** none yet
**Branch:** `phase-0/foundation` → [PR #1](https://github.com/KarlapatiNandu/pixie/pull/1) into `main`
**Repo:** github.com/KarlapatiNandu/pixie (public) · gh must be on the **KarlapatiNandu** account

## Last done
- Xcode project: iPhone-only, iOS 26.0, Swift 6, portrait, shared `Pixie` scheme, local package `PixieKit`.
- `PixieKit` + `ScoreRole` with 3 tests; app builds; `PixieTests` pass; `scripts/run-sim.sh` works (~40 s).
- Agent files, PRODUCT/ROADMAP, ADRs 0001–0013, `.claude` hooks (format hook verified live), `/next` + `/wrap`, `.mcp.json`, CodeRabbit config, CI, PR template.
- swiftformat / swiftlint / xcode-build-server installed; repo format- and lint-clean; `buildServer.json` → `build/DerivedData`.
- Repo on KarlapatiNandu (history re-signed with the noreply email); old `24f3003857/pixie` deleted. **The user makes all commits.**
- **PR #1:** CI green (SwiftLint ✅, PixieKit tests ✅, app build + unit test ✅ on Xcode 26.6 / iPhone 17 Pro sim).
- **CodeRabbit reviewed PR #1** (triggered manually; Essentials plan): 15 findings, all Minor. Not fixed yet.

## Next up
1. **Fix CodeRabbit's 15 findings on PR #1** (verify each against current code; skip invalid ones with a reason):
   - `.claude/hooks/state-check.sh`: parse quoted git paths properly; include deleted code files.
   - `scripts/run-sim.sh`: accept lowercase UUIDs in `SIM` and normalize them. `scripts/run-device.sh`: don't swallow real launch failures.
   - `docs/workflow/index.html`: closed card still keyboard-focusable; each tour run needs its own cancel token; include completed slices in progress.
   - `.gitignore`: private-key files (e.g. `*.pem`, `*.key`) not ignored (ADR 0007).
   - Docs: ADR 0002 `ScoreRole` path is wrong; ADR 0011 candidate note; PRODUCT.md Away vs recurring-block wording and Away excluded from unaccounted; VOICE.md error example needs a recovery action; an enforcement claim to scope down.
   - `Pixie/ContentView.swift`: placeholder uses literal styling (low value; fine to skip until tokens exist in Phase 1).
2. **User:** commit + push the fixes, re-trigger `@coderabbitai review`, then `gh pr merge 1 --squash --delete-branch` → **Phase 0 done**.
3. **User:** `coderabbit auth login` (CLI installed, signed out); install the **Swift** extension (swiftlang) in Antigravity; approve XcodeBuildMCP when asked.
4. Start Phase 1 (design lab: palette wall + mascot studio first) and Phase 2 spikes in parallel. Spec first, plan mode.

## Blockers
- None.

## Open questions
- Day-score thresholds for the calendar (slice 6, own ADR).
- Mascot pick: notepad creature vs cloud blob (Phase 1 mascot studio).

## Parked (out of current scope)
- Screen-time features: need Family Controls, so a paid account.
- Light theme: slice 8.

## Known quirks
- CodeRabbit (Essentials plan) skips auto-review on repos with < 10 stars. Trigger each PR manually: tick "Trigger review" in its comment or comment `@coderabbitai review`.
- `coderabbit config validate --agent` fails with `schema_invalid` ("unknown keyword x-existing-only"). That's a CLI/schema-loading issue, not our YAML; recheck after a CLI update.
- `scripts/run-device.sh` is untested (no iPhone connected yet).

## Tooling
| Tool | Status | Note |
|---|---|---|
| Xcode 26.6 + iPhone 16 Pro sim (iOS 26.5) | ✅ | sim UDID `82BE4837-E480-4248-8D35-02F122478D3F` |
| XcodeBuildMCP | configured | `.mcp.json`; approve on first use |
| swiftformat / swiftlint / xcode-build-server | ✅ | 0.64.8 / 0.65.1 / HEAD |
| CodeRabbit CLI | installed, signed out | `~/.local/bin/coderabbit` 1.20261221.1 · review: `coderabbit review --agent --base main` |
| CodeRabbit extension / SweetPad / Live Server | ✅ | in Antigravity |
| Swift extension (swiftlang) | ⏳ | user installs |
| Workflow artifact | ✅ | "Pixie dev cycle", slug `037a60c4-fae3-414d-9ea7-512a6c72fd98` (private) |
