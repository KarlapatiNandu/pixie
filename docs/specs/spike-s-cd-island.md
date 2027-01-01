# Spike S-C + S-D · Can Pixie live in the Dynamic Island all day by itself?

- **Status:** Approved, not built
- **Branch:** `spike/cd-island` (throwaway, never merged; the findings go in `docs/research/spike-cd-island.md`)
- **Code:** `spikes/cd-island/`
- **ADRs touched:** 0003, 0004, 0020

## Goal
Know, on the real iPhone and the free account, whether the island starts on schedule, follows my replies and lasts from 06:00 to 22:00 without
opening Pixie, and whether the app and its widget extension can share data. The Dynamic Island screens and slice 07 are planned on the answer.

## Checks
| # | Question | Pass |
|---|---|---|
| 1 | Does a scheduled activity start by itself? | 3 of 3 within a minute: phone in use, locked, and locked with the app swiped away |
| 2 | Can it start without a sound? | Silent with our silent sound file, ringer on. Also note whether the screen lights up |
| 3 | Does a notification reply update it without opening the app? | 3 of 3, one of them with the app swiped away |
| 4 | What changes when nobody replies and the app isn't running? | The "time since last log" timer keeps counting, and the look switches once at its set time |
| 5 | Can a reply update an activity that is scheduled but hasn't started? | It starts with the new content, not the old. If it doesn't: does replacing it with a fresh one from the background work? (Added after the simulator ignored the update) |
| 6 | Can the app schedule a new activity in the background, after a reply and after a tap on the island's button? | Known for both routes. Counts only if the activity really appears 2 minutes later |
| 7 | How many can be scheduled at once, and how many days ahead? | A number for each |
| 8 | Does a tap open the app on the oldest open hour with the keyboard up? | 2 of 2, phone unlocked and locked. Locked asks for the unlock first |
| 9 | Does a button in it work without opening the app, and ask for an unlock on a locked phone? | 3 of 3: unlocked, unlocked with the app swiped away, and locked. Nothing is logged before the unlock |
| 10 | Does the current task stay off a locked phone? | No task text on the Lock Screen card. Also note whether iOS hides a test text marked private |
| 11 | Does iOS hide the island while the app itself is open? | Known |
| 12 | A real day: does 06:00 hand over to 14:00 and end at 22:00? | There at your first look after 06:00 and still at 13:55; the new one is there by 14:01 and still at 21:55; gone by 22:05. Note any leftover card |
| 13 | S-D: do App Groups work on the free account? | The build signs, and the extension shows a value the app wrote, also after a reply in the background |

**Overall, S-C:** ✅ if 1–5, 8–10 and 12 pass, and 6 or 7 gives a way to have tomorrow's island without opening Pixie daily ·
⚠️ if 1 and 3 pass but anything else on that list doesn't: slice 07 needs a workaround · ❌ if 1 fails: the island starts on app open or log (ADR 0003's fallback) · ❌ if 3
fails: the island can't show the latest log until Pixie runs, so its content needs a rethink before the design round. Check 11 only records a fact.
**Overall, S-D:** ✅ or ❌ on 13 alone. ❌ doesn't block the pilot if 3 passes, because the activity carries its own data.

## The app
- **Island and card:** plain shapes and text. A mood word, the oldest open hour, the current task, a timer since the last log, a "Still on it" button, and
  two numbers that should match: one sent inside the activity, one read from the App Group. The task shows only in the expanded island, never on the Lock Screen card.
- **Buttons:** start now · start in 2 min (sound or silent) · remind me in 10 s · fill up with scheduled activities · **real day** (next 06:00 and 14:00) · stop everything.
- A reply or a button tap updates the running and the scheduled activities. With the "check 5" switch on, it replaces the scheduled ones instead of updating them. With the "check 6" switch on, it also schedules one for 2 minutes later, labelled with its route.
- When the app runs and finds an activity that is over, it removes its card. iOS may wake the app at that moment; the log will show it.
- Every event goes to `Documents/events.jsonl`, with app state and whether the phone was locked.

## Out of scope
- Pixie's look, moods and lines; what the button finally does ("still on X" is an open question for the design round).
- Home Screen widget (after the pilot), and push updates (paid account).
- An AlarmKit alarm ringing while the island is showing, and a phone restart between scheduling and start. Slice 07 checks both with the real app.
- No code moves from here into the app.

## Test plan
- **Simulator (Claude):** 1, 3, 5–9 and 11 with the phone unlocked, plus the data half of 13. Passing there doesn't count as a pass; failing there finds our bugs first.
- **iPhone (you), part 1:** checks 1–11 and 13, one at a time with the steps Claude gives. About 30 minutes, some of it waiting for starts.
- **iPhone (you), part 2:** check 12. Press "real day" in the evening, leave your usual Focus on and use the phone normally. Look at the phone when you wake up, at 13:55, from
  13:59 to 14:01, at 21:55 and at 22:05, and note what you see. No cable needed until Claude copies the results afterwards.
