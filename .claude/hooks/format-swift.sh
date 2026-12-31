#!/bin/bash
# PostToolUse(Edit|Write): format the edited Swift file with swiftformat, if installed.
# Never blocks: formatting is a convenience, CI + swiftlint are the gate.
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
f=$(jq -r '.tool_input.file_path // .tool_response.filePath // empty')
[[ "$f" == *.swift && -f "$f" ]] || exit 0
command -v swiftformat >/dev/null 2>&1 || exit 0
swiftformat --quiet "$f" >/dev/null 2>&1
exit 0
