#!/usr/bin/env bash
# Spike S-A on the iPhone.
#   spikes/a-reply/run-device.sh           build, install, open. Tries Time Sensitive first (check 8), then without.
#   spikes/a-reply/run-device.sh results   copy the recorded events off the phone into build/SpikeA/events.jsonl
set -euo pipefail
cd "$(dirname "$0")/../.."

BUNDLE_ID="pixie.SpikeReply"
DERIVED="build/SpikeA"
APP="$DERIVED/Build/Products/Debug-iphoneos/SpikeReply.app"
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
  xcodebuild -project spikes/a-reply/SpikeReply.xcodeproj -scheme SpikeReply -destination "id=$UDID" \
    -derivedDataPath "$DERIVED" -allowProvisioningUpdates APP_ENTITLEMENTS="$1" build -quiet >"$DERIVED/device-build.log" 2>&1
}

echo "▸ Building with Time Sensitive"
if build Config/TimeSensitive.entitlements; then
  echo "✓ Time Sensitive: signed on this account"
else
  cp "$DERIVED/device-build.log" "$DERIVED/device-build-time-sensitive.log"
  # Only a signing problem answers check 8. Anything else is a real failure.
  if ! grep -qiE "provisioning|entitlement|capabilit|signing" "$DERIVED/device-build.log"; then
    grep -E "error:" "$DERIVED/device-build.log" | sort -u
    echo "✗ The build failed, and not because of signing. Log: $DERIVED/device-build.log"
    exit 1
  fi
  grep -E "error:" "$DERIVED/device-build.log" | sort -u | sed 's/^/    /' || true
  echo "▸ Not signed with Time Sensitive. Building without it"
  build Config/Shared.entitlements || { grep -E "error:" "$DERIVED/device-build.log" | sort -u; exit 1; }
fi

echo "▸ Installing"
xcrun devicectl device install app --device "$CORE_ID" "$APP" >/dev/null
echo "▸ Opening"
if ! OUT=$(xcrun devicectl device process launch --device "$CORE_ID" "$BUNDLE_ID" 2>&1); then
  echo "✗ Installed, but it didn't open:"
  echo "$OUT" | sed 's/^/    /'
  echo "  First install? On the iPhone: Settings → General → VPN & Device Management → your Apple Account → Trust. Then run this again."
  exit 1
fi
echo "✓ Spike S-A is open on the iPhone"
