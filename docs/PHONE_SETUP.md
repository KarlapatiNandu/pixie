# Phone setup

How to get a Pixie build onto the iPhone. Agents: walk the user through this **at the moment it's needed**, one step at a
time, and wait for a "done" after each part. Never assume it was done earlier.

## When the phone is needed
| When | Cable | Apple Intelligence |
|---|---|---|
| Spike S-A (notification reply), S-B (alarm), S-C / S-D (Dynamic Island, App Groups) | Yes | No |
| Spike S-E (analyzer accuracy) | Yes | **Yes** |
| "You test" step of every slice | Yes | From slice 03 |
| Weekly re-install (free account: a build stops opening after 7 days) | Yes | No |

Design lab screens need no setup: open the page in iPhone Safari on the same Wi-Fi.

## Part 1 · Once only
1. Unlock the iPhone and plug it into the Mac with a cable that carries data, not only power.
2. If the phone asks **Trust This Computer?**, tap **Trust** and enter the passcode.
3. On the iPhone, open **Settings → Privacy & Security → Developer Mode** (near the bottom) and turn it on.
   Not there? Keep the phone plugged in, open Xcode once, wait a minute, then reopen Settings.
4. Tap **Restart**. After the restart, unlock the phone, tap **Turn On**, and enter the passcode.
5. In Xcode on the Mac: **Settings → Accounts** should list your Apple Account.

## Part 2 · Every install
1. Plug in and **unlock** the phone, turn on its **internet** (iOS checks the app online), and keep it unlocked until the app opens.
2. In the Antigravity terminal, from the project folder, run `scripts/run-device.sh` (a spike gives its own command).
   The first run can take several minutes while Xcode prepares the phone.
3. **First install only:** if it says the launch failed, open **Settings → General → VPN & Device Management → your Apple
   Account → Trust** on the iPhone, then run the command again.
4. When the app asks for notifications (and later alarms), tap **Allow**.
5. You can unplug the phone once the app is open.

## Part 3 · Before spike S-E
Turn on **Settings → Apple Intelligence & Siri → Apple Intelligence**, on Wi-Fi and charging. The model downloads in the
background, so do this a few hours ahead.

## If it doesn't work
| Message | Fix |
|---|---|
| "No paired iPhone found" | Unlock the phone, replug the cable, tap Trust |
| Developer Mode error | Part 1, steps 3 and 4 |
| App opens and closes, or "no longer available" | The 7 days are over: run Part 2 again |
