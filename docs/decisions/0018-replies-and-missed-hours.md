# 0018. Replying: time chips in the notification, missed hours one by one, no skipping

- **Impact:** 🟠 Significant
- **Status:** Accepted (chips confirmed on the iPhone by spike S-A, no fallback needed; the time travels through a shared Keychain group; alarms during class are decided in 0019)
- **Date:** 2026-12-31

## Context
The user replies by long-pressing the notification and wants to pick a duration in that same place, not in a second
notification. The standard iOS reply field (`UNTextInputNotificationAction`) has no room for extra controls. A notification
content extension can show buttons in the long-press view (iOS 12+), but Apple doesn't document using them together with the reply keyboard.

## Decision
**Duration**
- The long-press view shows chips: **15m · 30m · 45m · Full hour · Custom**. Custom opens a 5-minute stepper.
- A chip applies when the reply is one activity. Times typed in the text always win.
- No chip and no typed time: the activity stays *unspecified*, 0 minutes, and is never guessed.
- The log sheet in the app has the same chips.
- **Fallback if the extension fails S-A:** several reply actions that need no extension ("Log 15m", "Log 30m", "Log full hour", "Log"), each opening the keyboard.

**Ignored reminders**
- Main notification, 5 re-sends, one alarm at about +10 min, then quiet until the next hour (as in ADR 0003). The hour stays *open*.
- The alarm goes quiet as soon as **Answer** is tapped, not only once the hours are logged (user, 2027-01-01). Hours not answered stay open.

**Missed hours**
- Asked one at a time, oldest first. Answering one brings up the next straight away.
- Hours stay open until they're answered. When the day ends, the report lists whatever is still open as *unaccounted*; it can be filled in later.

**No skipping**
- Pixie never offers a way to not answer: no Skip, no "Skip the rest", no "Away 1h" on the notification (removes that action from ADR 0003).
- Swiping a notification away is not an answer: the re-sends continue. iOS doesn't let an app block the swipe itself.
- **Class hours (Mon–Fri 9:00–16:00) are asked like any other hour.** The user wants the check-in there, to notice what they're really doing.
- Recurring blocks, which pre-fill hours and silence reminders, move after the pilot (ADR 0009).
- Away mode stays for sleep and flights only: started in the app, for hours ahead. It can't cover an hour that has already passed.

## Consequences
- Every notification carries its hour slot, so a late reply is saved to the right hour.
- The chosen duration must reach the app without App Groups, for example through the action's identifier. S-A tests this.
- After a long gap, catching up takes several replies, with no way around it. That is the point of the app.
- Reminders will arrive during class. Whether the alarm may also ring there is open (see STATE.md); decide before slice 02.

## Alternatives considered
- **Follow-up notification for the duration**: rejected by the user as a wasted notification.
- **A skip button for missed hours**: rejected by the user; it defeats the purpose of the app.
- **One reply for the whole gap**: quicker, but less accurate.
- **Re-sending all hour long**: about 30 notifications an hour, so the 64 limit leaves about two hours of cover.
