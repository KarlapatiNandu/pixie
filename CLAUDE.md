@AGENTS.md

## Claude Code specifics
- **MCP:** `.mcp.json` registers XcodeBuildMCP (`npx xcodebuildmcp@latest mcp`). Use it to build, boot the
  simulator, install, launch, screenshot and tap. Approve it once when Claude Code asks.
- **Hooks** (`.claude/settings.json`, scripts in `.claude/hooks/`):
  - `format-swift.sh` (PostToolUse on Edit/Write) runs swiftformat on the edited `.swift` file if it's installed.
  - `state-check.sh` (Stop) blocks once if app/package files are newer than `docs/STATE.md`.
- **Commands:** `/next` resumes a session (session protocol); `/wrap` updates state docs and stages everything.
- **Plan mode** for every slice: write the spec in `docs/specs/` first, plan against it, then build.
  Run the review agent before `ExitPlanMode` (see "Every plan is reviewed" in AGENTS.md).
- **The user tests the UI themselves** (they work in Antigravity, not Xcode). Hand over with the exact
  commands to run (`scripts/run-sim.sh` / `scripts/run-device.sh`) and a short list of what to check.
- The workflow board `docs/workflow/index.html` reads `progress.json`. If it changes meaningfully,
  republish the private artifact "Pixie dev cycle" (slug in `docs/STATE.md`).
