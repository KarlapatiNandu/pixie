## What & why
<!-- Slice NN · one or two sentences. Link the spec: docs/specs/NN-name.md -->

## Acceptance criteria
<!-- Copy from the spec and tick what's done -->
- [ ]

## How to check
```bash
scripts/run-sim.sh
```
<!-- What to tap / look at. Screenshots of new screens next to the prototype. -->

## Checklist
- [ ] `swift test --package-path PixieKit` passes
- [ ] App builds; `PixieTests` pass
- [ ] `swiftlint` clean
- [ ] CodeRabbit CLI run locally, findings addressed
- [ ] CodeRabbit PR review triggered (tick "Trigger review" or comment `@coderabbitai review`) and resolved
- [ ] Screens match `design-lab/` and `docs/design/QUALITY_BAR.md`
- [ ] Tested on device (if it touches notifications, alarms, Live Activities or the analyzer)
- [ ] `docs/STATE.md`, `CHANGELOG.md` and `docs/workflow/progress.json` updated; ADR added if a decision was made
- [ ] No secrets, no real personal logs in fixtures
