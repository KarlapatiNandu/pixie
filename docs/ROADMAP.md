# ROADMAP

**Goal: a working pilot I can use every day** (scope: ADR 0017). Design lab → device spikes → vertical slices
(ADR 0012). Tick boxes as things merge. New wishes go under "After the pilot" unless the user says the pilot needs them.

## Phase 0 · Foundation
- [x] Workflow board (`docs/workflow/`)
- [x] Repo cleanup, iPhone-only / iOS 26 / Swift 6, shared scheme
- [x] `PixieKit` package + first tests
- [x] Agent files, STATE / ROADMAP / PRODUCT, ADRs, hooks, MCP, CodeRabbit config, CI, scripts
- [x] swiftformat / swiftlint / xcode-build-server installed
- [x] Public GitHub repo (KarlapatiNandu/pixie)
- [x] CodeRabbit app installed (reviews triggered manually)
- [x] CodeRabbit CLI signed in
- [x] Test PR: CI green, CodeRabbit review posted ([PR #1](https://github.com/KarlapatiNandu/pixie/pull/1))
- [x] CodeRabbit findings fixed + PR #1 merged

## Phase 1 · Design lab (`design-lab/`)
- [x] Candidates built: 6 palettes, 4 mascots × 6 moods, 3 Today layouts, mix-and-match preview
- [x] Pilot look picked: Pixie, Deep Water, Mascot first → ADRs 0014–0016
- [x] Pilot screens, round 1: Today with open hours, Log sheet, Day log, notification reply ([spec](specs/pilot-screens-1.md))
- [x] Pilot screens, round 2: EOD report and Projects ([spec](specs/pilot-screens-2.md))
- [ ] Pilot screens, later rounds: Dynamic Island, Calendar, Stats, Settings, each following the [design process](design/PROCESS.md)
- [ ] `docs/design/DESIGN_SYSTEM.md` + `tokens.json` → `Tokens.swift` generator
- [ ] Sign-off on the Mac

## Phase 2 · Device spikes (`docs/research/`), alternating with the pilot screens
- [x] S-A Inline reply + 2-min re-sends + time chips beside the reply keyboard: works. Time Sensitive isn't available on a free account ([findings](research/spike-a-reply.md))
- [x] S-B AlarmKit alarm + cancel on log, 3-hour catch-up alarm (ADR 0019), ringing through a Focus: works ([findings](research/spike-b-alarm.md))
- [ ] S-C Scheduled Live Activity start at 06:00 / 14:00
- [ ] S-D App Groups on a free account
- [ ] S-E Foundation Models accuracy on ~60 labeled logs (target ≥ 85% correct bucket)

## Phase 3 · Pilot (vertical slices)
- [ ] 01 Data model + log sheet with time chips + Today (Mascot first) + export logs to a file
- [ ] 02 Reminders: reply from the notification, re-sends, alarm, missed hours one by one, no skip option, Away mode, Class hours switch (ADR 0019) → **daily use starts**
- [ ] 03 Analyzer: Foundation Models + rule engine + dynamic buckets + correction memory (Gemini only if S-E < 85%)
- [ ] 04 End-of-day report + taunt bank + Pixie in all moods + app icon
- [ ] 05 Projects: created by hand, logs sorted in automatically, history, time per project
- [ ] 06 Calendar grid + day / week / month / year stats + history
- [ ] 07 Dynamic Island Live Activity with Pixie's moods
- [ ] **Pilot test: 7 days in a row of real use.** Then choose what's next from what annoyed me

## After the pilot (ideas, not commitments, no order)
- Theme picker: the other five palettes (ADR 0014)
- Mascot picker: Ledger, Audit, Barb (ADR 0015)
- Today layout picker: Hour board, Capsule timeline (ADR 0016)
- Recurring blocks that pre-fill fixed hours (ADR 0009). The user wants class hours asked, so not in the pilot
- Home Screen widget (needs S-D)
- Pixie remembers the previous task and asks "did you continue from there?" in a small speech bubble over its head
- **More character for Projects.** The user signed the pages off for now but finds them too bland, "like a notepad list". A design round of its own
- Dashed columns for unaccounted hours as a second look for the report (already in the lab)
- Share cards, project mind map, light theme
- Supabase sync / backup

## Later / needs a paid account
- Screen-time integration (Family Controls)
- Push-driven Live Activity updates, CloudKit
- Mac app (PixieKit is already shared-ready)
