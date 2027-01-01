# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow slices until 1.0.

## [Unreleased]

### Added
- A fixed process for design rounds (`docs/design/PROCESS.md`) and the tools for it in `design-lab/tools/`: contact sheets, film strips, a flow test in headless Chrome and one in iPhone Safari.
- Design lab: clickable End-of-day report and Projects (`docs/specs/pilot-screens-2.md`). The day falls into water, Pixie delivers answered hours, and project names fly to their page.
- End-of-phase rule: run a CodeRabbit review before a phase is called complete, if code changed (`AGENTS.md`, `/wrap`).
- ADR 0018: the alarm goes quiet as soon as Answer is tapped.
- Spike S-B: an alarm backs up ignored reminders, rings through a Focus and is cancelled by a reply; spec and findings.
- Design lab: clickable Pilot tab with Today, Log sheet, Day log and notification reply (`docs/specs/pilot-screens-1.md`),
  an icon dial, and Pixie writing down each log.
- ADR 0020: a locked phone can show the question, but nothing can be answered until it's unlocked.
- ADR 0019: Class hours switch with 3-hour catch-up alarms.
- Spike S-A: replying with time chips inside the notification works on the iPhone; spec and findings.
- Design lab (`design-lab/`): four mascots in six moods, six dark palettes with their own bucket colors, three Today
  layouts, a mix-and-match preview and `check.mjs` (contrast, color distinctness, completeness).
- Phase 1 spec and design reference research.
- ADRs 0014–0018: pilot scope and look (Pixie, Deep Water, Mascot first), color slots, time chips in replies, missed hours.
- `docs/PHONE_SETUP.md`: getting a build onto the iPhone, step by step.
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
