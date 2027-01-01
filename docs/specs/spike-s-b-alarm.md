# Spike S-B · Can an alarm back up the reminders, and stop itself once I've answered?

- **Status:** Done, see `docs/research/spike-b-alarm.md`
- **Branch:** `spike/b-alarm` (throwaway, never merged; the findings go in `docs/research/spike-b-alarm.md`)
- **Code:** `spikes/b-alarm/`
- **ADRs touched:** 0003, 0019, 0020

## Goal
Know, on the real iPhone and the free account, whether an AlarmKit alarm rings when reminders are ignored, gets through a Focus, and is
cancelled by a reply without opening Pixie. Slice 02 is planned on the answer.

## Checks
| # | Question | Pass |
|---|---|---|
| 1 | Does AlarmKit work on the free account? | The build signs, iOS asks for permission, an alarm is scheduled |
| 2 | Does it ring on time? | 3 of 3 within 5 s: silent mode, phone locked, app swiped away |
| 3 | Does it ring through a Focus that silences the reminders? | Reminder silent, alarm rings, Do Not Disturb on |
| 4 | Does a reply in the notification cancel the alarm without opening Pixie? | 3 of 3, one of them with the app swiped away |
| 5 | Catch-up alarm over three hours: does it stay after two answers and go after the third? | 1 of 1 each way |
| 6 | Does the alarm's "Answer" button open Pixie on the oldest open hour, after unlocking? | 2 of 2, phone locked and unlocked |
| 7 | What does Stop do on a locked phone, and can Pixie make it ask for an unlock? | Known for both settings. Either way the hour must stay open |
| 8 | How many alarms can be scheduled at once? | A number, or "more than 500" |
| 9 | Can Pixie schedule a new alarm while it's in the background, right after a reply? | 3 of 3 |

**Overall:** ✅ if 1–6 and 9 pass · ⚠️ if 3, 5, 6 or 9 fails, slice 02 needs a workaround · ❌ if 1, 2 or 4 fails: the chain ends at the re-sends (ADR 0003).

## The rule being tested
An alarm covers one or more hours. Answering an hour closes it; when every hour an alarm covers is closed, the alarm is cancelled.
Normal alarms cover one hour, catch-up alarms three (ADR 0019).

## The app
- **Alarm after:** 20 s, 1, 3 or 10 min. With 10 min the reminder is re-sent every 2 minutes, which is the real chain.
- **Buttons:** alarm only · reminder, then alarm · three hours, one alarm · fill up with alarms · stop everything.
- **Switch:** "Stop needs unlock" (check 7).
- It asks about the oldest open hour at the top, like Pixie will.
- Every event goes to `Documents/events.jsonl`, with whether the app was in the background and whether the phone was locked.
  iOS reports "locked" only some seconds after locking, so wait 15 s before each locked check.

## Out of scope
Pixie's look and lines, time chips (S-A showed they work), the class-hours times themselves, countdowns and snooze, alarm sounds.
No code moves from here into the app.

## Test plan
- **Simulator (Claude):** `spikes/b-alarm/test-sim.sh` drives 4–9, with the phone unlocked. Passing there doesn't count as a pass, but failing there finds our bugs first.
- **iPhone (you):** all nine, one at a time, following the steps Claude gives.
