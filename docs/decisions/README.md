# Architecture decisions

One file per decision, copied from [`TEMPLATE.md`](TEMPLATE.md). Never edit an accepted decision's substance:
supersede it with a new ADR and update both statuses.

**Impact:** 🔴 Foundational (hard to reverse) · 🟠 Significant · 🟢 Minor

## 🔴 Foundational
| # | Decision | Status |
|---|---|---|
| [0001](0001-analyzer-on-device-first.md) | Analyzer: on-device Foundation Models + rule engine, Gemini fallback | Accepted |
| [0002](0002-dynamic-buckets-score-role.md) | Dynamic buckets with a fixed score role | Accepted |
| [0003](0003-reminders-and-dynamic-island.md) | Reminder chain + Dynamic Island via Live Activities | Accepted (S-A and S-B done, S-C pending) |
| [0004](0004-free-apple-account.md) | Free Apple developer account | Accepted |
| [0005](0005-local-first-supabase-later.md) | Local-first SwiftData; Supabase sync later | Accepted |
| [0006](0006-pixiekit-package.md) | Core logic in PixieKit | Accepted |
| [0012](0012-development-workflow.md) | Design lab → spikes → vertical slices | Accepted |
| [0013](0013-platform-baseline.md) | iPhone only, iOS 26.0, Swift 6 | Accepted |
| [0017](0017-pilot-scope.md) | **Pilot scope: a working daily tool first** | Accepted |

## 🟠 Significant
| # | Decision | Status |
|---|---|---|
| [0007](0007-public-repo-coderabbit.md) | Public repo, CodeRabbit, GitHub Actions | Accepted |
| [0008](0008-curated-taunt-bank.md) | Curated taunt bank with spice levels | Accepted |
| [0009](0009-away-mode-recurring-blocks.md) | Away mode and recurring blocks | Accepted (recurring blocks after the pilot, see 0018) |
| [0011](0011-vector-mascot.md) | Vector mascot, two candidates first | Accepted ("pick one" superseded by 0015) |
| [0014](0014-user-selectable-themes.md) | Buckets store a color slot; six selectable themes after the pilot | Accepted |
| [0015](0015-user-selectable-mascots.md) | Pixie in the pilot; four selectable mascots after it | Accepted |
| [0016](0016-mascot-first-today.md) | Today uses the Mascot first layout | Accepted |
| [0018](0018-replies-and-missed-hours.md) | Time chips in the reply; missed hours one by one; no skipping | Accepted (confirmed by S-A) |
| [0019](0019-class-hours-switch.md) | Class hours switch: one alarm every 3 hours instead of hourly | Accepted (confirmed by S-B) |
| [0020](0020-unlock-before-acting.md) | Locked phone: the question may show, but nothing can be answered until it's unlocked | Accepted |

## 🟢 Minor
| # | Decision | Status |
|---|---|---|
| [0010](0010-dark-first-theme.md) | Dark-first design | Accepted |
