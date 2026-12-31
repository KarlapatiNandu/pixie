#!/bin/bash
# Stop: if app/package code changed after docs/STATE.md was last touched,
# ask Claude (once) to update STATE.md + docs/workflow/progress.json before stopping.
# - Paths come from `git status --porcelain -z` (NUL-delimited, never quoted/escaped).
# - Modified/added files count when they are newer than STATE.md.
# - Deleted files have no mtime: they count unless STATE.md itself is part of the change set.
input=$(cat)
[[ "$(jq -r '.stop_hook_active // false' <<<"$input")" == "true" ]] && exit 0
cd "${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}" || exit 0
state="docs/STATE.md"

is_code() {
  case "$1" in
    Pixie/*|PixieKit/*|PixieTests/*|PixieUITests/*|PixieWidgets/*|design-lab/*|*.swift) return 0 ;;
  esac
  return 1
}

state_changed=false
stale=()
deleted=()
while IFS= read -r -d '' rec; do
  xy="${rec:0:2}"; path="${rec:3}"
  # Renames/copies carry a second record (the original path); consume it.
  [[ "$xy" == *R* || "$xy" == *C* ]] && IFS= read -r -d '' _orig
  [[ "$path" == "$state" ]] && state_changed=true
  is_code "$path" || continue
  if [[ "$xy" == *D* ]]; then
    deleted+=("$path")
  elif [[ -e "$path" ]] && [[ ! -e "$state" || "$path" -nt "$state" ]]; then
    stale+=("$path")
  fi
done < <(git status --porcelain -z -uall 2>/dev/null)

if ! $state_changed && (( ${#deleted[@]} > 0 )); then stale+=("${deleted[@]/%/ (deleted)}"); fi
(( ${#stale[@]} == 0 )) && exit 0
list=$(printf '%s, ' "${stale[@]:0:5}"); list="${list%, }"
(( ${#stale[@]} > 5 )) && list+=" (+$(( ${#stale[@]} - 5 )) more)"
jq -n --arg r "Code changed since docs/STATE.md was last updated ($list). Update docs/STATE.md (last done / next up / blockers) and docs/workflow/progress.json before finishing. If nothing state-worthy changed, touch STATE.md's 'Updated' line." \
  '{decision:"block", reason:$r}'
exit 0
