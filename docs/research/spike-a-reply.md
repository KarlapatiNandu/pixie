# Spike S-A · Can the whole reply happen inside the notification?

- **Result:** ✅ Yes, with two limits: no Time Sensitive, and a locked phone asks for the passcode first (which the user wants, ADR 0020)
- **Device:** iPhone 16 Pro, iOS 26.2.1, free Personal Team · iPhone 16 Pro, 17 Pro and 17 simulators, iOS 26.5
- **Date:** 2026-12-31

## Question
Can the user long-press a reminder, pick a time, type and send without opening Pixie, and do the reminders then stop?

## Setup
`spikes/a-reply/` (its own Xcode project; branch `spike/a-reply`, never merged). `spikes/a-reply/run-device.sh` installs it on the iPhone.
Entitlements: a shared Keychain group, plus Time Sensitive if the free account allows it. The eight checks are in `docs/specs/spike-s-a-reply.md`.

## Findings
| # | Check | Simulator | iPhone |
|---|---|---|---|
| 1 | Typed reply reaches the app in the background | ✅ text and hour slot correct | ✅ 7 of 7 sent, including one from the Lock Screen after Face ID. ⚠️ Truly locked: passcode asked, no reply recorded |
| 2 | Same after the app was swiped away | not tested | ✅ 3 of 3; iOS starts the app in the background and the reply is there within 1 s |
| 3 | Re-sends arrive on time and stop after a reply | ✅ stop, at 20 s spacing; 2-min timing not tested | ✅ all 6 within 0.1 s of their time over 10 minutes, phone locked; 0 left after the reply |
| 4 | Chips and Custom stepper respond | ✅ 30m, 45m and Custom tapped | ✅ 30m, 45m, Full hour and Custom used. 15m not tapped |
| 5 | Chip first, then type | ✅ | ✅ 2 of 2 (planned 5) |
| 6 | Type first, then chip | ✅ typed text stays | ✅ 3 of 3 (planned 5) |
| 7 | Fallback actions | ✅ "Log 15m" | not tested, not needed |
| 8 | Time Sensitive on a free account | can't be tested here | ❌ Xcode refuses to sign it |

**Things we didn't know**
- **With a single reply action, long-press opens the keyboard at once.** There is no menu step, and the chips sit above the keyboard.
- **Changing the notification's actions from the chips does not work.** The reply is sent with the action the keyboard opened with, so
  the chosen time was lost. The spec's first idea is out.
- **A shared Keychain group does work.** The chip saves its minutes under the chain's ID; the app reads and deletes them when the reply arrives.
- **No Time Sensitive on the free account:** "Personal development teams … do not support the Time Sensitive Notifications capability."
  Reminders are normal notifications, so a Focus silences them unless Pixie is on that Focus's allowed apps.
- **A locked phone hides the question and asks for the passcode before a reply.** Looking at the phone normally unlocks it with Face ID, so this
  matters only when it can't see you. With **Show Previews → Always** the question
  is readable while locked. Whether a reply would then go through was not checked: ADR 0020 requires unlocking anyway.
- The extension crashes at launch unless `UserNotificationsUI` is linked explicitly. `import` alone is not enough.

## Decision impact
- **0018 is confirmed:** chips in the reply. The fallback actions are not needed.
- **0003 changes in one point:** reminders are normal notifications, not time-sensitive. The alarm is now the only thing that could get through a
  Focus, so S-B must test exactly that.
- **Slice 02 should:**
  - give Pixie and its notification extension a shared Keychain group for the chosen time;
  - offer one reply action only, because that is what opens the keyboard at once;
  - link `UserNotificationsUI` explicitly;
  - mark the reply action `.authenticationRequired`, so a locked phone can't answer (ADR 0020);
  - on first run, show how to allow Pixie in each Focus, and suggest Show Previews → Always.
