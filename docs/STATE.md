# STATE

> Read this first. Update it last. Keep it short: it's a handover note, not a diary.
> New chat? Type `/next`. Ending a session? Type `/wrap`.

**Updated:** 2027-01-01
**Goal:** a working pilot for the user's own day, slices 01–07 in one look (ADR 0017). Extras come after
**Phase:** 1 and 2, **alternating**. Pilot screens rounds 1 and 2 and spikes S-A and S-B are done
**Slice:** none yet · **Spec:** none active. Last finished: `docs/specs/pilot-screens-2.md`
**Branch:** `phase-1/design-lab`. Spike code stays on `spike/a-reply` and `spike/b-alarm`, never merged
**Repo:** github.com/KarlapatiNandu/pixie (public) · gh must be on the **KarlapatiNandu** account

## Last done
- **Pilot screens round 2 signed off** by the user on 2027-01-01: the End-of-day report and Projects are clickable in the Pilot tab. New files: `design-lab/pages.js` (the finished
  picture) and `design-lab/motion.js` (the way there, timings in table `T`). Today's ring unrolls and the day falls into water, where work floats and slacking sinks, while Pixie watches
  and only then gives the verdict. An answered hour is grabbed, lifted and slammed in by Pixie. A project's name flies up to become its page title. What changed since the approved
  sketches, and how to build it in SwiftUI, is in the spec.
  Checked: `node design-lab/check.mjs` (1222), headless Chrome (93: flow, tap sizes, larger text, keyboard, Reduce Motion, 61 fps) and the flow in the simulator's iPhone Safari (23, 60 fps).
  A separate design critic reviewed it in three rounds and signed it off; its last four small findings were fixed after that and checked, but not reviewed again.
  Decided: unaccounted hours hover above the water (default); the dashed columns stay in the lab behind a switch. Projects is fine for now but "far too bland", so more character is in ROADMAP.
  CodeRabbit: not run yet. It's due at the end of phase 1, because `design-lab/` JS changed.
- **Design rounds now have a fixed process** (`docs/design/PROCESS.md`), at the user's request: new references, a plan with directions to pick from, a build that surprises, a separate critic for
  at least three rounds, tests, sign-off. The scripts for it are in `design-lab/tools/` (stills, film, flow, Safari).
- **Decided with the user (2027-01-01):** projects are created by hand and the analyzer only sorts logs into them; the log sheet's project line is information only;
  the report opens from the 22:00 notification and from Today once the day is over, and from the Calendar later.
- **Spike S-B passed on the iPhone:** the alarm works on the free account, rings in silent mode, locked, swiped away and through Do Not Disturb, and a reply cancels it
  from the background. Catch-up alarms work. Answer asks for the unlock and opens the oldest open hour. Limit: Stop always works on a locked phone, but the hour stays open.
  Details and what slice 02 must do: `docs/research/spike-b-alarm.md`. Code: branch `spike/b-alarm`, never merged.
- **Decided:** the alarm goes quiet as soon as Answer is tapped (ADR 0018). Every completed phase gets a CodeRabbit review if it would help (AGENTS.md).
- **Pilot screens round 1 signed off** by the user on 2027-01-01.
- **Pilot screens, round 1:** new **Pilot** tab in `design-lab/`, clickable. Today went from about 14 things to 7; the dial shows an icon per logged block and a dashed "?" for open hours (user's idea, after Simple Time Tracker);
  tapping a block highlights it in the Day log, tapping an icon there names it, and Pixie writes on its clipboard after each log; the log field asks
  about the oldest one; answering moves straight to the next. Log sheet, Day log and notification reply share the same order: chips, text, keyboard.
  The user chose a bottom **tab bar**, and a harmless Pixie line in the reminder. References: ten top apps in `docs/research/design-references.md`.
  Checked with `node design-lab/check.mjs` and in headless Chrome (flow, target sizes, larger text, phone width, Reduce Motion), and the flow in the simulator's iPhone Safari. All pass.
  The user tried it on the Mac. Their iPhone couldn't open the page over Wi-Fi, so use the simulator for design lab checks.
- **Unlock before acting (ADR 0020):** Show Previews → Always makes the question readable on a locked phone, but nothing may be answered until
  it's unlocked. Pixie enforces this itself. The locked-phone retest is closed.
- **Class hours decided (ADR 0019):** a switch in Settings, off by default (the user is on holiday now), needed in the pilot. On: Mon–Fri
  9:00–16:00 keeps its reminders but only has catch-up alarms at 12:10 and 15:10, if an hour in the last three is still open. 9:00 is only
  the start of class; the day still starts at 06:00.
- **Spike S-A passed on the iPhone:** replies with time chips, also with the app swiped away; re-sends within 0.1 s, and they stop after a reply.
  Limits: no Time Sensitive on a free account (a Focus silences reminders unless Pixie is allowed in it), and a truly locked phone asks for the
  passcode first. Details and what slice 02 must do: `docs/research/spike-a-reply.md`. Code: branch `spike/a-reply`, never merged.
- **Pilot look:** Pixie, Deep Water, Mascot first. Pickers and the other themes, mascots and layouts are after the pilot.
- **Decided with the user:** projects, calendar/stats and Dynamic Island are in the pilot; time chips inside the notification reply;
  missed hours asked one by one; one alarm, then quiet until the next hour; no duration = unspecified; export button; Gemini only if
  S-E < 85%; pilot passes after 7 days of real use (ADRs 0016–0018). The user logs in full English sentences.
- **No skip option anywhere** (ADR 0018). Class hours, Mon–Fri 9:00–16:00, are asked like any other hour; recurring blocks that pre-fill are after the pilot.
- Agents now tell the user when to connect the phone (`docs/PHONE_SETUP.md`) and when to start a new chat (AGENTS.md).
- PR #1 (Phase 0) is squash-merged as `205a7a3`.
- `design-lab/` built, plain HTML/CSS/JS, no dependencies. Tabs: Preview (mix and match), Mascots, Palettes, Wall. State lives in the URL hash.
  - **Mascots × 6 moods:** Ledger (notepad), Pixie (gremlin), Audit (cat), Barb (cactus). Each has a separate 28-pt Dynamic Island cut.
  - **Palettes:** Mint Terminal, Ember, Ultraviolet, Night Paper, Deep Water, Acid OLED. Four hand-picked seed bucket colors each; slots 5–12 are generated by furthest color distance.
  - **Today layouts:** Capsule timeline, Hour board, Mascot first, all over one shared sample day.
- `node design-lab/check.mjs` passes (944 checks). Headless Chrome run passes (258: controls, keyboard, 402-pt width, reduced motion, overlaps). Not yet seen in Safari.
- References sorted per app in `docs/design/references/` (git-ignored); findings in `docs/research/design-references.md`.

## Next up
1. **Pick the next step with the user:** spike S-E (analyzer accuracy), spikes S-C / S-D (Live Activity, App Groups; the iPhone is needed), or the next design round
   (Dynamic Island, Calendar, Stats, Settings). Recommended: S-C / S-D, since the Dynamic Island screens depend on what they find.
2. Every design round follows `docs/design/PROCESS.md`.
3. Keep alternating spikes and design rounds until both lists are done.
4. `DESIGN_SYSTEM.md`, `tokens.json` → `Tokens.swift` generator (keep the existing names stable), then slice 01.
5. **User, whenever:** install the Swift (swiftlang) extension; approve XcodeBuildMCP.

## Blockers
- None.

## Open questions
- If I log at 12:20 through "Now", is 12:00–13:00 still asked about at 13:00? Decide before slice 02.
- Slice 07 lists a one-tap "still on X" in the Dynamic Island, but the log sheet's project line does nothing when tapped. Keep it? Decide with the Dynamic Island screens.
- Day-score thresholds for the calendar (slice 6, own ADR).
- Does iOS hide Pixie's own Live Activity while the app is open? The lab draws the Dynamic Island on in-app screens. Check in spike S-C; if it's hidden, remove it there.

## Parked (out of current scope)
- Screen-time features: need Family Controls, so a paid account.
- Everything under "After the pilot" in ROADMAP.md.

## Known quirks
- **Link `AppIntents` explicitly** (`-needed_framework`). With only an `import`, Xcode once skipped the intent metadata without an error, and the alarm's buttons did nothing.
  Check that the built app contains `Metadata.appintents`.
- A free-account app needs internet on the iPhone the first time it opens after an install, so iOS can verify it.
- **Alarm and Live Activity buttons do nothing in a normal simulator build:** iOS runs their code only if the app's signature has a team ("Could not find an intent").
  `spikes/b-alarm/test-sim.sh` re-signs the build; slices 02 and 07 need the same.
- Live Activity animations last 2 s at most and don't run on Always-On, so the Dynamic Island mascot is still poses with short transitions, never a loop.
- CodeRabbit (Essentials plan) skips auto-review on repos with < 10 stars, and allows **1 review per hour**. Trigger each PR manually: tick "Trigger review" in its comment or comment `@coderabbitai review`.
- `coderabbit config validate --agent` fails with `schema_invalid` ("unknown keyword x-existing-only"). That's a CLI/schema-loading issue, not our YAML; recheck after a CLI update.
- `scripts/run-device.sh` is untested, and treats a paired phone as connected; the S-A script waits for a reachable one, so copy that over in slice 01.
  The iPhone 16 Pro (iOS 26.2.1) is paired, trusted and has Developer Mode on. If it can't be found, the cable or the lock is the usual cause.

## Tooling
| Tool | Status | Note |
|---|---|---|
| Xcode 26.6 + iPhone 16 Pro sim (iOS 26.5) | ✅ | sim UDID `82BE4837-E480-4248-8D35-02F122478D3F` |
| XcodeBuildMCP | configured | `.mcp.json`; approve on first use |
| swiftformat / swiftlint / xcode-build-server | ✅ | 0.64.8 / 0.65.1 / HEAD |
| CodeRabbit CLI | ✅ signed in | `~/.local/bin/coderabbit` 1.20261221.1 · review: `coderabbit review --agent --base main` |
| CodeRabbit extension / SweetPad / Live Server | ✅ | in Antigravity |
| Swift extension (swiftlang) | ⏳ | user installs |
| Workflow artifact | ✅ | "Pixie dev cycle", slug `037a60c4-fae3-414d-9ea7-512a6c72fd98` (private) |
