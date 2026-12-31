# STATE

> Read this first. Update it last. Keep it short: it's a handover note, not a diary.
> New chat? Type `/next`. Ending a session? Type `/wrap`.

**Updated:** 2026-12-31
**Phase:** 0 · Foundation ✅ complete (once PR #1 is squash-merged by the user's command) → **Phase 1 + Phase 2 next**
**Slice:** none yet
**Branch:** `main` after the merge. Start Phase 1 on a new branch `phase-1/design-lab`
**Repo:** github.com/KarlapatiNandu/pixie (public) · gh must be on the **KarlapatiNandu** account

## Last done
- Phase 0 foundation: iPhone-only / iOS 26 / Swift 6 project, `PixieKit` + tests, agent files, ADRs 0001–0013, hooks, `/next` + `/wrap`, CodeRabbit, CI, run scripts, workflow board.
- PR #1: CI green on Xcode 26.6; CodeRabbit review (15 Minor findings), **all addressed**:
  - Stop hook reads `git status -z` (non-ASCII paths, renames) and counts deletions unless STATE.md changed: tested in a throwaway repo.
  - `run-sim.sh` accepts lowercase UUIDs; `run-device.sh` shows launch errors and exits 1 (stub-tested).
  - Board: closed bottom sheet hidden from keyboard, focus returns to the node, Esc closes; tour has a generation token (old version ran two tours after stop/restart; fixed); finished slices unlock Phase 1/2 inventory. Verified in headless Chrome, old vs new.
  - `.gitignore` adds `*.pem *.key *.cer *.der`; ADR 0002 path, ADR 0011 wording, PRODUCT glossary (Away vs recurring block), VOICE error example, QUALITY_BAR scope fixed.
  - Placeholder `Pixie/DesignSystem/Tokens.swift` (Space xs–lg, Palette.background); ContentView uses it. Phase 1's generator replaces this file, so keep the names stable.
- Old repo `24f3003857/pixie` deleted. **The user makes all commits.**

## Next up
1. **Phase 1 · Design lab:** write `docs/specs/phase-1-design-lab.md` (scope, review checklist), then build `design-lab/` starting with the **palette wall** (5–6 dark palettes + extensible bucket color ramp) and the **mascot studio** (notepad creature vs cloud blob × 6 moods). User picks one of each → ADRs.
2. **Phase 2 · Spikes** (in parallel, need the iPhone): S-A inline-reply notification + 2-min re-sends first. Needs Developer Mode on + Apple Intelligence on, and `scripts/run-device.sh` tried for real.
3. **User, whenever:** `coderabbit auth login`; install the Swift (swiftlang) extension; approve XcodeBuildMCP.

## Blockers
- None.

## Open questions
- Day-score thresholds for the calendar (slice 6, own ADR).
- Mascot pick: notepad creature vs cloud blob (Phase 1 mascot studio).

## Parked (out of current scope)
- Screen-time features: need Family Controls, so a paid account.
- Light theme: slice 8.

## Known quirks
- CodeRabbit (Essentials plan) skips auto-review on repos with < 10 stars, and allows **1 review per hour**. Trigger each PR manually: tick "Trigger review" in its comment or comment `@coderabbitai review`.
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
