# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow slices until 1.0.

## [Unreleased]

### Added
- Phase 0 foundation: `PixieKit` local package (with `ScoreRole` + tests), shared `Pixie` scheme,
  agent files (`AGENTS.md`, `CLAUDE.md`), state/roadmap/product docs, ADRs 0001–0013,
  Claude Code hooks, XcodeBuildMCP config, CodeRabbit config, CI, run scripts.
- Placeholder design tokens (`Pixie/DesignSystem/Tokens.swift`).
- `/next` and `/wrap` Claude Code commands; `.vscode/extensions.json` recommendations.
- Animated workflow board at `docs/workflow/index.html`, driven by `progress.json`.

### Changed
- CodeRabbit review fixes: Stop hook handles non-ASCII paths, renames and deletions; run scripts handle lowercase UUIDs and report launch failures; workflow board keyboard/tour/unlock fixes; doc corrections.
- PR template + ADR 0007: CodeRabbit reviews are triggered manually (Essentials plan, < 10 stars).
- CI pinned to Xcode 26 with a resilient simulator picker.
- App target is now iPhone-only, iOS 26.0, Swift 6, portrait, dark-first.
- Original notes moved to `docs/pixie_initial.md`; design references to `docs/design/references/`.

### Removed
- Xcode template `Item.swift` and the template SwiftData container.
