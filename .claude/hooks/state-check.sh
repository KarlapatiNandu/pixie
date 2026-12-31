#!/bin/bash
# Stop: if app/package code changed after docs/STATE.md was last touched,
# ask Claude (once) to update STATE.md + docs/workflow/progress.json before stopping.
input=$(cat)
[[ "$(jq -r '.stop_hook_active // false' <<<"$input")" == "true" ]] && exit 0
cd "${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}" || exit 0
state="docs/STATE.md"
stale=()
while IFS= read -r line; do
  path="${line:3}"; path="${path##* -> }"; path="${path%\"}"; path="${path#\"}"
  case "$path" in
    Pixie/*|PixieKit/*|PixieTests/*|PixieUITests/*|PixieWidgets/*|design-lab/*|*.swift) ;;
    *) continue ;;
  esac
  [[ -e "$path" ]] || continue
  if [[ ! -e "$state" || "$path" -nt "$state" ]]; then stale+=("$path"); fi
done < <(git status --porcelain -uall 2>/dev/null)
(( ${#stale[@]} == 0 )) && exit 0
list=$(printf '%s, ' "${stale[@]:0:5}"); list="${list%, }"
(( ${#stale[@]} > 5 )) && list+=" (+$(( ${#stale[@]} - 5 )) more)"
jq -n --arg r "Code changed since docs/STATE.md was last updated ($list). Update docs/STATE.md (last done / next up / blockers) and docs/workflow/progress.json before finishing. If nothing state-worthy changed, touch STATE.md's 'Updated' line." \
  '{decision:"block", reason:$r}'
exit 0
