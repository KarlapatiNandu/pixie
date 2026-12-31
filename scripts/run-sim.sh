#!/usr/bin/env bash
# Build Pixie, install it on the iPhone simulator, and launch it.
# Usage: scripts/run-sim.sh            (defaults to "iPhone 16 Pro")
#        SIM="iPhone 17 Pro" scripts/run-sim.sh   or   SIM=<udid> scripts/run-sim.sh
set -euo pipefail
cd "$(dirname "$0")/.."

SIM="${SIM:-iPhone 16 Pro}"
BUNDLE_ID="pixie.Pixie"
DERIVED="build/DerivedData"
APP="$DERIVED/Build/Products/Debug-iphonesimulator/Pixie.app"

# Resolve a name to a UDID (newest runtime wins) so duplicate names don't confuse simctl.
if [[ "$SIM" =~ ^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}$ ]]; then
  UDID=$(tr '[:lower:]' '[:upper:]' <<<"$SIM")
else
  UDID=$(xcrun simctl list devices available -j | jq -r --arg n "$SIM" \
    '[.devices | to_entries | sort_by(.key) | reverse[] | .value[] | select(.name == $n)][0].udid // empty')
  [[ -n "$UDID" ]] || { echo "✗ No available simulator named '$SIM'. See: xcrun simctl list devices"; exit 1; }
fi

echo "▸ Booting $SIM ($UDID)"
xcrun simctl bootstatus "$UDID" -b >/dev/null
open -a Simulator --args -CurrentDeviceUDID "$UDID"

echo "▸ Building"
xcodebuild -project Pixie.xcodeproj -scheme Pixie -configuration Debug \
  -destination "id=$UDID" -derivedDataPath "$DERIVED" build -quiet

echo "▸ Installing + launching"
xcrun simctl install "$UDID" "$APP"
xcrun simctl launch --terminate-running-process "$UDID" "$BUNDLE_ID" >/dev/null
echo "✓ Pixie is running on $SIM"
