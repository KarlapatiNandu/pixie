# Spike S-A · Can the whole reply happen inside the notification?

- **Status:** Done, see `docs/research/spike-a-reply.md`
- **Branch:** `spike/a-reply` (throwaway, never merged; the findings go in `docs/research/spike-a-reply.md`)
- **Code:** `spikes/a-reply/`
- **ADRs touched:** 0003, 0004, 0018

## Goal
Know, on the real iPhone and the free account, whether the user can long-press a reminder, pick a time, type and send
without opening Pixie, and whether the reminders then stop. Slice 02 is planned on the answer.

## Checks
| # | Question | Pass |
|---|---|---|
| 1 | Does a typed reply reach the app without opening it? | 5 of 5 replies saved with the right text and hour slot, phone locked and unlocked |
| 2 | The same after the app was swiped away in the app switcher? | 3 of 3 |
| 3 | Do re-sends arrive every 2 minutes, and stop after a reply? | 5 re-sends, each within 10 s of its time; none after the reply; old ones gone from Notification Center |
| 4 | Do the time chips respond to taps in the long-press view? | Every chip and the Custom stepper |
| 5 | **Chip first, then Log:** does the chosen time arrive? | 5 of 5 |
| 6 | **Log first, then chip while the keyboard is up:** does the chosen time arrive, with the typed text intact? | 5 of 5. If not, chips still pass, but only as "pick the time first" |
| 7 | Fallback: do the four "Log 15m / 30m / full hour / Log" actions work? | 1 of 1 each |
| 8 | Does Time Sensitive work on a free account? | The build signs, and a reminder breaks through a Focus. If it doesn't sign, reminders are normal notifications |

**Overall:** ✅ if 1–6 pass · ⚠️ if 6 fails but 5 passes · ❌ if 4 or 5 fails, and slice 02 uses the fallback.

## How the time reaches the app
No App Groups needed. The chip saves its minutes in a Keychain group that the app and the extension share, under the chain's ID. The app
reads and deletes them when the reply arrives. (First idea, dropped: putting the minutes in the action's identifier. iOS keeps the action
the keyboard opened with, so a chip tapped later is lost.)

## The app
- Buttons: start a chain with chips, start one with the fallback actions, stop everything. A switch makes re-sends 20 s apart for quick tries.
- A list of what arrived: text, minutes, hour slot, action, and whether the app was in the background.
- Every event is also written to `Documents/events.jsonl`, so Claude can read the results off the phone.

## Out of scope
Pixie's look and lines, SwiftData, the analyzer, alarms (S-B), App Groups (S-D). No code moves from here into the app.

## Test plan
- **Simulator (Claude):** a UI test drives checks 1 and 4–7 and the "stop" half of 3 through the simulator's own notification screen. Passing there doesn't count as a pass, but failing there finds our bugs first.
- **iPhone (you):** all eight, following the steps Claude gives at the time. About 25 minutes, of which 12 are waiting for re-sends.
