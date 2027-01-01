#!/usr/bin/env bash
# Spike S-B on the simulator: builds once, then runs the UI tests on three simulators at the same time.
# The app is re-signed with the development certificate. Without a team in the signature iOS won't run the
# code behind the alarm's buttons ("Could not find an intent"), and simulator builds have none by default.
set -euo pipefail
cd "$(dirname "$0")/../.."
OUT="build/SpikeB"
PRODUCTS="$OUT/Build/Products"
APP="$PRODUCTS/Debug-iphonesimulator/SpikeAlarm.app"
mkdir -p "$OUT"

xcodebuild build-for-testing -project spikes/b-alarm/SpikeAlarm.xcodeproj -scheme SpikeAlarm \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath "$OUT" ARCHS=arm64 -quiet >"$OUT/build.log" 2>&1 ||
  { grep "error:" "$OUT/build.log" | sort -u; exit 1; }
ID=$(security find-identity -v -p codesigning | awk '/Apple Development/ {print $2; exit}')
[[ -n "$ID" ]] || { echo "✗ No Apple Development certificate on this Mac"; exit 1; }
codesign -f --timestamp=none -s "$ID" --preserve-metadata=identifier,entitlements "$APP"/*.dylib "$APP" 2>/dev/null

RUNFILE=$(ls "$PRODUCTS"/*.xctestrun)
run() {
  local sim=$1 log="$OUT/test-${1// /-}.log" only=()
  shift
  for t in "$@"; do only+=("-only-testing:UITests/AlarmTests/$t"); done
  rm -rf "${log%.log}.xcresult"
  local status=0
  xcodebuild test-without-building -xctestrun "$RUNFILE" -destination "platform=iOS Simulator,name=$sim" \
    -resultBundlePath "${log%.log}.xcresult" "${only[@]}" >"$log" 2>&1 || status=$?
  grep -E "error:|Test Case.*(passed|failed)|LIMIT:" "$log" | cut -c1-300
  return $status
}
run "iPhone 16 Pro" testStopLeavesHourOpen testReplyCancelsAlarm & a=$!
run "iPhone 17" testAnswerOpensOldestHour testUnlockToStopLeavesHourOpen & b=$!
run "iPhone 17 Pro" testCatchUpWaitsForTheLastHour testLimit & c=$!
failed=0
for job in $a $b $c; do wait "$job" || failed=1; done
exit $failed
