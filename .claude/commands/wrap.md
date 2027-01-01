---
description: End a Pixie session. Update STATE, ROADMAP, progress, CHANGELOG and stage everything
---
Wrap up this session:

1. Update `docs/STATE.md`: Updated date, phase/slice/branch, Last done, Next up (numbered, concrete), Blockers, Open questions.
2. Tick finished items in `docs/ROADMAP.md`; update `docs/workflow/progress.json` (`active`, `done`, `slice`, `step`, `inventory`, `note`).
3. Add user-visible changes to `CHANGELOG.md` under [Unreleased]. If a decision was made, add an ADR and index it.
4. If `progress.json` changed meaningfully, republish the private "Pixie dev cycle" artifact (slug in STATE.md).
5. Run `swift test --package-path PixieKit`, `swiftlint` and `swiftformat . --lint`, and report the results honestly.
6. If this session completes a phase, do the end-of-phase CodeRabbit check (AGENTS.md, Git & review) and fix the real findings first.
7. `git add -A`, then give me one final command to commit and push (I make all commits myself).
8. Say whether the phase is complete, what's left, and whether to start a new chat now or stay in this one.
