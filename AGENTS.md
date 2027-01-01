# AGENTS.md

Rules for any coding agent working on Pixie. Keep this file under 300 lines; detail lives in `docs/`.

## What this is
Pixie is a personal hourly activity logger for iPhone (iOS 26+). Every hour it asks "what did you do?",
an on-device analyzer sorts the answer into buckets, and a sarcastic mascot reacts. Product spec:
`docs/PRODUCT.md`. Original notes: `docs/pixie_initial.md`.

## Pilot first (ADR 0017)
The goal is a complete app that works end to end for the user's own day. The pilot is slices 01–07 in **one** look:
Pixie, Deep Water, Mascot first. Theme, mascot and layout pickers and other extras are future wishes. When the user
mentions an idea, put it under "After the pilot" in `docs/ROADMAP.md`; don't build it or widen a slice unless they say
the pilot needs it. If it's unclear whether something is pilot work, ask.

## Session protocol (do this every time)
1. **Start:** read `docs/STATE.md` → `docs/ROADMAP.md` → the current spec in `docs/specs/`.
2. **Work** inside the current slice only. Anything out of scope goes in STATE.md under "Parked".
3. **End:** update `docs/STATE.md` (last done / next up / blockers / open questions) and
   `docs/workflow/progress.json`. A Stop hook blocks once if code changed and STATE.md didn't.
4. A decision that is hard to reverse, or changes architecture, data, or a dependency, gets an
   ADR in `docs/decisions/` (copy `TEMPLATE.md`, next number, add it to the index).

## Tell the user (they shouldn't have to ask)
- **Phone:** they're new to iOS. Say when the iPhone has to be connected and why, just before it's needed, then walk them
  through `docs/PHONE_SETUP.md` step by step. When it can be unplugged, say so.
- **New chat:** end every handover with one line: **"Start a new chat now"** or **"Stay in this chat"**, and why. Suggest a
  new one after a finished spike, screen round or slice, or when the topic changes. First update STATE.md, stage, and give
  the commit command; then they run it and type `/next` in the new chat. Don't suggest it halfway through a task.
- **Phase:** say plainly whether the phase is complete, and what's left if it isn't. The CodeRabbit check (Git & review) is part of completing it.

## Design rounds follow a fixed process
Before designing or redesigning a screen, read `docs/design/PROCESS.md` and follow all of it: a plan with new references from the web, directions the user picks
from, a build that surprises them, a separate critique agent for at least three rounds, tests, sign-off. The user has asked for the critique agent in every
design round, so start it without asking.

## Every plan is reviewed before the user sees it
Before presenting any plan or spec for approval, start a separate review agent without asking. Give it the plan, the docs it rests on and the user's request, and
have it check for wrong facts, missing cases, needless complexity and conflicts with the ADRs. It only reads. Check its findings, fix the real ones, and tell the user
in a few lines what it found, what changed and what you rejected and why. If you can't start agents, say so and do the review yourself as a separate pass.

## Never offer a skip (ADR 0018)
Pixie exists so that hours don't go unanswered. No screen or notification offers Skip, "Later" or anything that works like one.

## Unlock before acting (ADR 0020)
A locked phone may show the question, but no notification action, Live Activity button or widget may log or change anything until the
phone is unlocked. Mark every such action as requiring authentication.

## Layout
| Path | What |
|---|---|
| `Pixie/` | App target (SwiftUI). Synchronized folder: **everything in here ships in the app bundle**, so no docs or images that aren't app assets |
| `PixieKit/` | Local Swift package with all logic: models, analyzer, rule engine, scheduling, taunts, sync. Platforms iOS 26 + macOS 26 |
| `PixieTests/`, `PixieUITests/` | App-level tests |
| `PixieWidgets/` | Widget + Live Activity extension (slice 7, not yet created) |
| `design-lab/` | HTML/CSS/JS prototype; the visual source of truth for screens. `tools/` photographs, films and tests it |
| `docs/` | STATE, ROADMAP, PRODUCT, ADRs, specs, design system, research, workflow board |
| `scripts/` | `run-sim.sh`, `run-device.sh`, later token generation and analyzer eval |

## Commands
```bash
# Logic tests (fast, run these constantly)
swift test --package-path PixieKit

# Build + run on the simulator
scripts/run-sim.sh

# App unit tests on the simulator
xcodebuild test -project Pixie.xcodeproj -scheme Pixie \
  -destination 'platform=iOS Simulator,name=iPhone 16 Pro' \
  -derivedDataPath build/DerivedData -only-testing:PixieTests

# Install on the connected iPhone (free account: re-run at least every 7 days)
scripts/run-device.sh

# Style
swiftformat . && swiftlint
```
Always pass `-derivedDataPath build/DerivedData` to xcodebuild so build output stays in the git-ignored `build/` folder.

## Platform baseline (ADR 0013)
- iPhone only, iOS 26.0+, Swift 6 language mode with strict concurrency. Portrait only. Dark-first.
- **Free Apple account (ADR 0004):** no push, no CloudKit, no Family Controls, no Time Sensitive notifications. Don't add
  entitlements that need a paid account. App Groups are unverified until spike S-D.
- Target device: iPhone 16 Pro. Simulator: `iPhone 16 Pro`.

## Code conventions
- **Logic goes in PixieKit, views stay thin.** A SwiftUI view reads state and sends intents; it doesn't
  compute scores, parse text or schedule notifications.
- Mark PixieKit types `public` deliberately; default to `Sendable` value types.
- `@Observable` models for UI state. SwiftData models live in PixieKit; views never build `ModelContainer`s.
- Tests: Swift Testing (`import Testing`, `@Test`, `#expect`). Write the tests before the logic for
  everything in PixieKit. A bug fix starts with a failing test.
- Buckets are **dynamic**. Code must never switch on bucket names. Scoring reads `ScoreRole` only (ADR 0002).
- Times: store `Date` in UTC; compute "hour slots" with the user's `Calendar` (time-zone and DST safe).
- No force-unwraps outside tests. No `print`; use `Logger` (os) with privacy annotations. Log text
  the user wrote with `.private`.
- Strings the mascot says come from the taunt bank (`PixieKit/TauntBank`), never inline in views.

## UI rules (see `docs/design/QUALITY_BAR.md`)
- Design tokens only (colors, spacing, type, radii, motion). No literal colors or magic numbers in views.
- 4/8-pt spacing grid; one type scale; one shared set of spring animation curves.
- Every screen needs an empty state, a loading state and an error state. No default-styled `List`.
- Dynamic Type, VoiceOver labels, 44-pt tap targets, WCAG AA contrast.
- Port screens from `design-lab/` faithfully; if the prototype is wrong, fix the prototype first.

## Security & privacy (public repo)
- **No secrets in the repo, ever.** Supabase URL/keys go in git-ignored `Secrets.xcconfig`. The Gemini key
  is pasted into the app's Settings and stored in the Keychain.
- Activity logs are personal. Never send them anywhere except the Gemini fallback (when enabled) and
  Supabase sync (when enabled). No analytics SDKs.

## Git & review
- Branch per slice: `slice/NN-name`. Small commits, imperative messages.
- Before a PR: `swift test`, the app build and swiftlint all pass, then `coderabbit review --agent --base main` is run and its findings fixed.
- **End of every phase:** decide whether a CodeRabbit review would help, and if so run it before calling the phase complete.
  It helps when code changed since the last review (Swift, scripts, CI, `design-lab/` JS). It doesn't for docs-only changes or spike code that
  never merges. Run `coderabbit review --agent --base main` (1 review per hour), check each finding, fix the real ones, and tell the user
  what was found. If you skip it, say why.
- PRs use `.github/pull_request_template.md`. Squash-merge after CodeRabbit + human sign-off.
- Never commit to `main` directly. Repo: `KarlapatiNandu/pixie`; gh must be on the KarlapatiNandu account.
- **The user makes every commit and push.** Agents stage changes (`git add -A`) and hand over one final
  command; never run `git commit`, `--amend`, history rewrites, or `git push`.

## Do / don't
- **Do** ask when a requirement is ambiguous; the user prefers to be asked over having things assumed.
- **Do** verify UI in the simulator (XcodeBuildMCP screenshot) before handing over for testing.
- **Don't** add dependencies without an ADR. Prefer Apple frameworks.
- **Don't** put non-asset files in `Pixie/`; they ship in the app.
- **Don't** start the next slice before the current one is merged and STATE.md is updated.
