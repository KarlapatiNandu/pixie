# Pixie

A tiny, persistent, slightly rude hourly logger for iPhone.

Every hour Pixie asks *"what did you do?"*, and it keeps asking every 2 minutes until you answer, right from
the notification. An on-device analyzer sorts what you wrote into buckets (productive, relaxation,
essentials, slacking, plus any new ones it learns), reads the whole day for context, and a mascot reacts.
Roasts are optional. At 10 PM you get the verdict.

> Personal pilot. iPhone 16 Pro, iOS 26, free Apple developer account.

## Status
See [`docs/STATE.md`](docs/STATE.md) for where things stand and [`docs/ROADMAP.md`](docs/ROADMAP.md) for
the plan. The animated workflow board is [`docs/workflow/index.html`](docs/workflow/index.html)
(open it with Live Server).

## Run it

**Requirements:** Xcode 26+, an iPhone 16 Pro simulator (`xcrun simctl list devices | grep "iPhone 16 Pro"`).

```bash
# Simulator: build, install, launch
scripts/run-sim.sh

# Your iPhone (USB or same Wi-Fi, Developer Mode on). Free accounts: re-run at least every 7 days.
scripts/run-device.sh

# Logic tests
swift test --package-path PixieKit
```

In Antigravity/VS Code you can also use the SweetPad sidebar → **Build & Run**.

Notifications, alarms, Live Activities and the on-device model only behave properly **on a real device**.

## Project layout
```
Pixie/          SwiftUI app (thin views)
PixieKit/       Swift package with all logic and its tests
design-lab/     HTML prototype of every screen (Phase 1)
docs/           state, roadmap, product spec, decisions (ADRs), specs, design system
scripts/        run / tooling scripts
```

## How it's built
Design lab → device spikes → vertical slices, each one *spec → plan → tests → build → simulator check →
human test → CodeRabbit review → merge*. Details in [`AGENTS.md`](AGENTS.md) and
[`docs/decisions/0012-development-workflow.md`](docs/decisions/0012-development-workflow.md).

## Privacy
Logs stay on the phone. The optional Gemini fallback and optional Supabase sync are the only
network paths, and both are off unless you turn them on. No analytics.
