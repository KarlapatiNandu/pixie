# ROADMAP

Design lab → device spikes → vertical slices (ADR 0012). Tick boxes as things merge.

## Phase 0 · Foundation
- [x] Workflow board (`docs/workflow/`)
- [x] Repo cleanup, iPhone-only / iOS 26 / Swift 6, shared scheme
- [x] `PixieKit` package + first tests
- [x] Agent files, STATE / ROADMAP / PRODUCT, ADRs, hooks, MCP, CodeRabbit config, CI, scripts
- [x] swiftformat / swiftlint / xcode-build-server installed
- [x] Public GitHub repo (KarlapatiNandu/pixie)
- [x] CodeRabbit app installed (reviews triggered manually)
- [ ] CodeRabbit CLI signed in
- [x] Test PR: CI green, CodeRabbit review posted ([PR #1](https://github.com/KarlapatiNandu/pixie/pull/1))
- [ ] CodeRabbit findings fixed + PR #1 merged

## Phase 1 · Design lab (`design-lab/`)
- [ ] Palette wall (5–6 dark candidates + extensible bucket color ramp) → pick one
- [ ] Mascot studio: notepad creature vs cloud blob × 6 moods → pick one
- [ ] Screens: Today, Log sheet, notification reply, Dynamic Island, EOD report, Calendar, Stats, Projects, Settings
- [ ] `docs/design/DESIGN_SYSTEM.md` + `tokens.json` → `Tokens.swift` generator
- [ ] Sign-off on Mac + iPhone Safari

## Phase 2 · Device spikes (`docs/research/`)
- [ ] S-A Inline-reply notification + 2-min re-sends + Time Sensitive (free account)
- [ ] S-B AlarmKit escalation + cancel on log
- [ ] S-C Scheduled Live Activity start at 06:00 / 14:00
- [ ] S-D App Groups on a free account
- [ ] S-E Foundation Models accuracy on ~60 labeled logs (target ≥ 85% correct bucket)

## Phase 3 · Vertical slices
- [ ] 01 Data model + manual log sheet + Today timeline
- [ ] 02 Reminder engine (notifications, re-sends, alarm, Away mode, Recurring blocks)
- [ ] 03 Analyzer (Foundation Models + rule engine + dynamic buckets + correction memory + Gemini fallback)
- [ ] 04 EOD report + taunt bank + mascot moods
- [ ] 05 Projects (auto-suggest, history, time per project)
- [ ] 06 Calendar grid + day/week/month/year stats + history
- [ ] 07 Dynamic Island Live Activity + animated mascot + widget
- [ ] 08 Polish: share cards, project mind map, app icon, light theme
- [ ] 09 Supabase sync / backup

## Later / needs a paid account
- Screen-time integration (Family Controls)
- Push-driven Live Activity updates, CloudKit
- Mac app (PixieKit is already shared-ready)
