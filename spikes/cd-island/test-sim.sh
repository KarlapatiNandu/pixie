#!/usr/bin/env bash
# Spike S-C + S-D on the simulator: builds once, then runs the UI tests on three simulators at the same time.
#   spikes/cd-island/test-sim.sh                 all tests
#   spikes/cd-island/test-sim.sh testTapOpens    only these, on the iPhone 16 Pro
# The app is re-signed with the development certificate. Without a team in the signature iOS won't run the
# code behind the island's button, and simulator builds have none by default.
set -euo pipefail
cd "$(dirname "$0")/../.."
OUT="build/SpikeCD"
PRODUCTS="$OUT/Build/Products"
APP="$PRODUCTS/Debug-iphonesimulator/SpikeIsland.app"
mkdir -p "$OUT"

xcodebuild build-for-testing -project spikes/cd-island/SpikeIsland.xcodeproj -scheme SpikeIsland \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath "$OUT" ARCHS=arm64 -quiet >"$OUT/build.log" 2>&1 ||
  { grep "error:" "$OUT/build.log" | sort -u; exit 1; }
ID=$(security find-identity -v -p codesigning | awk '/Apple Development/ {print $2; exit}')
[[ -n "$ID" ]] || { echo "✗ No Apple Development certificate on this Mac"; exit 1; }
# Inside out: signing the app seals the extension.
sign() { codesign -f --timestamp=none -s "$ID" --preserve-metadata=identifier,entitlements "$@" 2>/dev/null; }
sign "$APP"/PlugIns/Widgets.appex/*.dylib "$APP/PlugIns/Widgets.appex"
sign "$APP"/*.dylib "$APP"

RUNFILE=$(ls "$PRODUCTS"/*.xctestrun)
run() {
  local sim=$1 log="$OUT/test-${1// /-}.log" only=()
  shift
  for t in "$@"; do only+=("-only-testing:UITests/IslandTests/$t"); done
  rm -rf "${log%.log}.xcresult"
  local status=0
  xcodebuild test-without-building -xctestrun "$RUNFILE" -destination "platform=iOS Simulator,name=$sim" \
    -resultBundlePath "${log%.log}.xcresult" "${only[@]}" >"$log" 2>&1 || status=$?
  grep -E "error:|Test Case.*(passed|failed)|NOTE:" "$log" | cut -c1-400
  return $status
}
if [[ $# -gt 0 ]]; then run "iPhone 16 Pro" "$@"; exit; fi
run "iPhone 16 Pro" testReplyUpdatesRunningAndScheduled testTapOpens & a=$!
run "iPhone 17" testScheduledStartsByItself testTurnsLateByItself testLimits & b=$!
run "iPhone 17 Pro" testButtonWorksInBackground testUpdateBeforeStart testLockScreenCard & c=$!
failed=0
for job in $a $b $c; do wait "$job" || failed=1; done
exit $failed
