# Spike S-B · Can an alarm back up the reminders, and stop itself once I've answered?

- **Result:** ✅ Yes. One limit: the alarm can always be stopped on a locked phone
- **Device:** iPhone 16 Pro, iOS 26.2.1, free Personal Team · iPhone 16 Pro, 17 Pro and 17 simulators, iOS 26.5
- **Date:** 2027-01-01

## Question
If reminders are ignored, does an AlarmKit alarm ring, get through a Focus, and go away after a reply without opening Pixie?

## Setup
`spikes/b-alarm/` (its own Xcode project; branch `spike/b-alarm`, never merged). `run-device.sh` installs it, `test-sim.sh` runs the
simulator tests. The nine checks are in `docs/specs/spike-s-b-alarm.md`.

## Findings on the iPhone
| # | Check | Result |
|---|---|---|
| 1 | AlarmKit on a free account | ✅ Signs without a special entitlement; iOS asks the user once |
| 2 | Rings on time | ✅ In silent mode, locked, and after the app was swiped away. Stopped 2.5 s after its time while locked and swiped away, so it was no later than that; 0.0 s (twice) with the app open |
| 3 | Rings through Do Not Disturb | ✅ The alarm rings. The reminder is silent and only shows in Notification Center |
| 4 | A reply cancels it in the background | ✅ 3 of 3, once with the app swiped away. Replying while it rings also silences it (1 of 1) |
| 5 | Catch-up alarm over three hours | ✅ Rings with one hour still open; stays quiet when all three are answered |
| 6 | Answer opens Pixie on the oldest open hour | ✅ Unlocked and locked; locked asks for the unlock first |
| 7 | Stop on a locked phone | ⚠️ Always works without unlocking, even if our code behind it asks for authentication. The hour stays open |
| 8 | Alarms at once | More than 500, no refusal |
| 9 | Scheduling a new alarm from the background | ✅ Every time, right after a reply |

**Things we didn't know**
- **The alarm keeps ringing after Answer.** iOS opens the app but doesn't silence it. Our code has to call `cancel`. Found on the iPhone; the fix has been seen in the simulator only.
- **The buttons fail silently if the build lacks App Intents metadata.** The alarm rings and Stop silences it, but no code of ours runs. It happened
  once with only `import AppIntents`; Xcode's only hint was "Metadata extraction skipped". Linking the framework explicitly fixed it.
- **The simulator needs a team signature** for those buttons, or iOS reports "Could not find an intent".
- Tapping the alarm itself, not a button, opens the app but runs no code of ours.
- On a locked phone Stop is a "slide to stop" control. iOS 26.1 and later draw it themselves; its text can't be changed.
- Once an alarm is over, `cancel` returns an error. That's harmless.
- `alarmUpdates` only reports while the app is running, so Pixie can't count on knowing when an alarm rang.

## Decision impact
- **0003 is confirmed:** reminder, 5 re-sends, alarm. The alarm is the only part that gets through a Focus.
- **0019 is confirmed:** catch-up alarms work and cancel themselves.
- **0020:** its exception is now a fact. Stop can't be locked, but it logs nothing and closes nothing.
- **Slice 02 should:**
  - link `AppIntents` explicitly, and have the run scripts fail if the app has no `Metadata.appintents`;
  - cancel an alarm when Answer is tapped, or when every hour it covers is answered;
  - give Answer `.requiresAuthentication` and open on the oldest open hour, also when the app is opened by tapping the alarm;
  - treat Stop as "silenced", never as an answer;
  - sign the simulator build with the team before testing the buttons.
- **Decided by the user:** the alarm goes quiet as soon as Answer is tapped (ADR 0018). Slice 02 must check this on the iPhone.
