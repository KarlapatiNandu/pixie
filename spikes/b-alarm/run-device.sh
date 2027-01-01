#!/usr/bin/env bash
# Spike S-B on the iPhone.
#   spikes/b-alarm/run-device.sh           build, install, open
#   spikes/b-alarm/run-device.sh results   copy the recorded events off the phone into build/SpikeB-device/events.jsonl
set -euo pipefail
cd "$(dirname "$0")/../.."

BUNDLE_ID="pixie.SpikeAlarm"
DERIVED="build/SpikeB-device"
APP="$DERIVED/Build/Products/Debug-iphoneos/SpikeAlarm.app"
mkdir -p "$DERIVED"
TMP=$(mktemp)
trap 'rm -f "$TMP"' EXIT

xcrun devicectl list devices --json-output "$TMP" >/dev/null
ROW=$(jq -r '[.result.devices[] | select(.hardwareProperties.platform == "iOS" and .connectionProperties.pairingState == "paired")]
  | first | select(. != null) | [.identifier, .hardwareProperties.udid] | @tsv' "$TMP")
[[ -n "$ROW" ]] || { echo "✗ No paired iPhone found. Connect it by USB, unlock it and tap Trust."; exit 1; }
IFS=$'\t' read -r CORE_ID UDID <<<"$ROW"

# Paired is not the same as connected: wait until the phone can really be reached.
connected() {
  xcrun devicectl list devices --json-output "$TMP" >/dev/null
  [[ $(jq -r --arg id "$CORE_ID" '.result.devices[] | select(.identifier == $id) | .connectionProperties.tunnelState' "$TMP") != "unavailable" ]]
}
if ! connected; then
  echo "▸ The Mac knows this iPhone but can't reach it. Unlock it and replug the cable. Waiting up to 60 s…"
  for _ in {1..20}; do sleep 3; connected && break; done
  connected || { echo "✗ Still not reachable. Try another cable or USB port. Nothing was built."; exit 1; }
fi
echo "✓ iPhone connected"

if [[ "${1:-}" == "results" ]]; then
  xcrun devicectl device copy from --device "$CORE_ID" --domain-type appDataContainer --domain-identifier "$BUNDLE_ID" \
    --source Documents/events.jsonl --destination "$DERIVED/events.jsonl" >/dev/null
  echo "✓ Results saved to $DERIVED/events.jsonl"
  exit 0
fi

echo "▸ Building (the first time takes a few minutes)"
# Check 1: a signing error here means the free account can't use alarms.
xcodebuild -project spikes/b-alarm/SpikeAlarm.xcodeproj -scheme SpikeAlarm -destination "id=$UDID" \
  -derivedDataPath "$DERIVED" -allowProvisioningUpdates build -quiet >"$DERIVED/device-build.log" 2>&1 ||
  { grep -E "error:" "$DERIVED/device-build.log" | sort -u; echo "✗ The build failed. Log: $DERIVED/device-build.log"; exit 1; }

# Without this file the alarm still rings, but its buttons never run our code.
[[ -f "$APP/Metadata.appintents/extract.actionsdata" ]] ||
  { echo "✗ The build has no App Intents metadata, so the alarm's buttons would do nothing. Nothing was installed."; exit 1; }

echo "▸ Installing"
xcrun devicectl device install app --device "$CORE_ID" "$APP" >/dev/null
echo "▸ Opening"
if ! OUT=$(xcrun devicectl device process launch --device "$CORE_ID" "$BUNDLE_ID" 2>&1); then
  echo "✗ Installed, but it didn't open:"
  echo "$OUT" | sed 's/^/    /'
  echo "  First install? On the iPhone: Settings → General → VPN & Device Management → your Apple Account → Trust. Then run this again."
  exit 1
fi
echo "✓ Spike S-B is open on the iPhone"
