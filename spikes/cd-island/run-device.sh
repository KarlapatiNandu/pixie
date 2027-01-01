#!/usr/bin/env bash
# Spike S-C + S-D on the iPhone.
#   spikes/cd-island/run-device.sh           build, install, open
#   spikes/cd-island/run-device.sh results   copy the recorded events off the phone into build/SpikeCD-device/events.jsonl
set -euo pipefail
cd "$(dirname "$0")/../.."

BUNDLE_ID="pixie.SpikeIsland"
DERIVED="build/SpikeCD-device"
APP="$DERIVED/Build/Products/Debug-iphoneos/SpikeIsland.app"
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

build() {
  xcodebuild -project spikes/cd-island/SpikeIsland.xcodeproj -scheme SpikeIsland -destination "id=$UDID" \
    -derivedDataPath "$DERIVED" -allowProvisioningUpdates GROUP_ENTITLEMENTS="$1" build -quiet >"$DERIVED/device-build.log" 2>&1
}
errors() { grep -E "error:" "$DERIVED/device-build.log" | sort -u | sed "s/^/    /" || true; }

echo "▸ Building with App Groups (the first time takes a few minutes)"
if build Config/Group.entitlements; then
  echo "✓ App Groups: signed on this account"
else
  errors
  # Check 13 fails only if the account itself is refused. A taken name or a full App ID list says nothing about App Groups.
  if ! grep -qiE "do(es)? not support the App Groups" "$DERIVED/device-build.log"; then
    echo "✗ The build failed, and not because the account lacks App Groups. Log: $DERIVED/device-build.log"
    exit 1
  fi
  cp "$DERIVED/device-build.log" "$DERIVED/device-build-app-groups.log"
  echo "▸ This account does not support App Groups. Building without them"
  build Config/None.entitlements || { errors; echo "✗ That failed too, so check 13 is still open. Log: $DERIVED/device-build.log"; exit 1; }
  echo "✓ Signed without App Groups: check 13 is a no"
fi

# Without this file the island still shows, but its button never runs our code.
[[ -f "$APP/Metadata.appintents/extract.actionsdata" ]] ||
  { echo "✗ The build has no App Intents metadata, so the island's button would do nothing. Nothing was installed."; exit 1; }

echo "▸ Installing"
xcrun devicectl device install app --device "$CORE_ID" "$APP" >/dev/null
echo "▸ Opening"
if ! OUT=$(xcrun devicectl device process launch --device "$CORE_ID" "$BUNDLE_ID" 2>&1); then
  echo "✗ Installed, but it didn't open:"
  echo "$OUT" | sed 's/^/    /'
  echo "  First install? On the iPhone: Settings → General → VPN & Device Management → your Apple Account → Trust. Then run this again."
  exit 1
fi
echo "✓ Spike S-C + S-D is open on the iPhone"
