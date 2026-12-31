#!/usr/bin/env bash
# Build Pixie for your iPhone, install it, and launch it.
# Free Apple account: the install expires after 7 days, so re-run this at least weekly.
# Needs: iPhone paired (connect by USB once, tap "Trust"), Developer Mode on, Apple ID added in Xcode → Settings → Accounts.
# Usage: scripts/run-device.sh   or   DEVICE=<devicectl identifier> scripts/run-device.sh
set -euo pipefail
cd "$(dirname "$0")/.."

BUNDLE_ID="pixie.Pixie"
DERIVED="build/DerivedData"
APP="$DERIVED/Build/Products/Debug-iphoneos/Pixie.app"
TMP=$(mktemp)
trap 'rm -f "$TMP"' EXIT

xcrun devicectl list devices --json-output "$TMP" >/dev/null
SEL='.result.devices[] | select(.hardwareProperties.platform == "iOS" and .connectionProperties.pairingState == "paired")'
if [[ -n "${DEVICE:-}" ]]; then
  SEL="$SEL | select(.identifier == \"$DEVICE\")"
fi
ROW=$(jq -r "[ $SEL ] | first | select(. != null) | [.identifier, .hardwareProperties.udid, .deviceProperties.name] | @tsv" "$TMP")
[[ -n "$ROW" ]] || { echo "✗ No paired iPhone found. Connect it by USB, unlock it, tap Trust, and enable Developer Mode."; exit 1; }
IFS=$'\t' read -r CORE_ID UDID NAME <<<"$ROW"

echo "▸ Building for $NAME"
xcodebuild -project Pixie.xcodeproj -scheme Pixie -configuration Debug \
  -destination "id=$UDID" -derivedDataPath "$DERIVED" \
  -allowProvisioningUpdates build -quiet

echo "▸ Installing"
xcrun devicectl device install app --device "$CORE_ID" "$APP" >/dev/null

echo "▸ Launching"
if ! LAUNCH_OUT=$(xcrun devicectl device process launch --device "$CORE_ID" "$BUNDLE_ID" 2>&1); then
  echo "✗ Installed, but launch failed:"
  echo "$LAUNCH_OUT" | sed 's/^/    /'
  echo "  If this is the first install from this Apple ID, trust it on the iPhone:"
  echo "  Settings → General → VPN & Device Management → your Apple ID → Trust, then re-run."
  exit 1
fi
echo "✓ Pixie is running on $NAME (expires in 7 days on a free account)"
