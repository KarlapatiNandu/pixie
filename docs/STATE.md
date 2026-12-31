# STATE

> Read this first. Update it last. Keep it short: it's a handover note, not a diary.
> New chat? Type `/next`. Ending a session? Type `/wrap`.

**Updated:** 2026-12-31
**Phase:** 0 · Foundation (finishing: only the checks that need you are left)
**Slice:** none yet
**Branch:** `phase-0/foundation` (pushed; PR into `main` not opened yet)
**Repo:** github.com/KarlapatiNandu/pixie (public) · gh must be on the **KarlapatiNandu** account

## Last done
- Xcode project: iPhone-only, iOS 26.0, Swift 6, portrait, shared `Pixie` scheme, local package `PixieKit`.
- `PixieKit` + `ScoreRole` with 3 tests (pass); app builds and `PixieTests` pass on the iPhone 16 Pro sim; `scripts/run-sim.sh` works (~40 s).
- Agent files, PRODUCT/ROADMAP, ADRs 0001–0013, `.claude` hooks (format hook verified live), `/next` + `/wrap` commands, `.mcp.json`, CodeRabbit config, CI, PR template.
- swiftformat 0.64.8 / swiftlint 0.65.1 / xcode-build-server installed; repo format- and lint-clean.
- `buildServer.json` generated (git-ignored) pointing at `build/DerivedData` for editor autocomplete.
- CI pinned to Xcode 26 on `macos-26`, with a simulator picker that falls back to any iPhone.
- Repo moved to KarlapatiNandu; history re-signed with the noreply email. **The user makes all commits.**

## Next up
1. **User:** commit + push the follow-up changes (command given in chat), then open the PR (`gh pr create --base main --head phase-0/foundation --fill`).
2. **User:** install the CodeRabbit GitHub app on `KarlapatiNandu/pixie` if not done yet; if the PR has no review, comment `@coderabbitai review`.
3. **User:** `coderabbit auth login` (local CLI is installed but signed out).
4. **User:** install the **Swift** extension (swiftlang) in Antigravity (it shows as a recommendation); approve XcodeBuildMCP when Claude Code asks.
5. **User:** delete the old repo `24f3003857/pixie` (still exists).
6. Check that the PR's CI is green and CodeRabbit posted its review, fix findings, squash-merge → **Phase 0 done**.
7. Start Phase 1 (design lab: palette wall + mascot studio first) and Phase 2 spikes in parallel.

## Blockers
- None. (Steps 1–5 are user actions, not blockers.)

## Open questions
- Day-score thresholds for the calendar (slice 6, own ADR).
- Mascot pick: notepad creature vs cloud blob (Phase 1 mascot studio).

## Parked (out of current scope)
- Screen-time features: need Family Controls, so a paid account.
- Light theme: slice 8.

## Known quirks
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
