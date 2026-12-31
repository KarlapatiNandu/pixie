# Pilot screens, round 1: Today, Log sheet, Day log, notification reply

- **Status:** Building (built and checked by Claude, waiting for the user's check)
- **Branch:** `phase-1/design-lab`
- **Prototype:** `design-lab/index.html`, tab **Pilot**
- **ADRs touched:** 0016 (Today), 0018 (replies), 0020 (unlock before acting)

## Goal
The whole "answer an hour" loop can be clicked through in the design lab, in the pilot look. Slices 01 and 02 copy these screens.

## The clutter rule
**One question, one hero, one button per screen.** Anything not needed to answer an hour moves one tap away. If two messages compete for a
spot, only the more important one shows.

## User stories
- As me, I want to see at a glance which hours are still open, so none goes missing.
- As me, I want to answer several missed hours in a row without reopening anything.
- As me, I want the notification and the app to work the same way, so there's one habit to learn.
- As me, I want nothing to be answerable while my phone is locked.

## Acceptance criteria
**Today**
- [x] At most 7 blocks: date and Settings, dial with Pixie, Pixie's line, totals, one row, log field, tab bar.
- [x] The dial is a ring of blocks, each with the icon of what was logged (blocks under 30 minutes have only their color). Hours to come are faint. The Day log uses the same icons.
- [x] Open hours are dashed blocks with a "?", in the text color, never the accent. The one being asked about is brighter.
- [x] The log field names the exact hour, oldest first. With several open it also shows how many.
- [x] Totals are one line; zeros are hidden.
- [x] The row shows only the most important of: reminders are off, "Slacking? Tap to fix" (only for the latest log), the latest log.
- [x] Tapping the dial always opens the Day log, whatever the row shows. Tapping a block scrolls to that log and highlights it.
- [x] After sending, Pixie writes it down for one 2.4 s loop (longer if sorting takes longer), then reacts. It never blocks the next answer.
- [x] States: opening, couldn't open, morning, one open, several open, all answered, sorting, reminders off, day over.
- [x] "Open" during the day, "unaccounted" only after it ends.

**Log sheet**
- [x] Order from top: the hour, chips, text field, keyboard. Same order as the notification.
- [x] Nothing is preselected. Tapping a chosen chip clears it. Custom adds one row with −5 and +5, from 5 to 60 minutes.
- [x] Sending moves straight on to the next open hour. After the last one the sheet closes.
- [x] Closing keeps the hour open and the typed text. No Skip, no "Later".
- [x] A typed time is highlighted and dims the chips, because typed times win.
- [x] If saving fails, the text stays and the button tries again.

**Day log**
- [x] One plain list, newest first, with the bucket's name as well as its color. Open hours can be answered from it, logs can be edited.
- [x] Tapping an icon shows a small popup with its category ("Lunch") for about 2 seconds.
- [x] "Now" at the top logs the current hour, even when older ones are open.

**Notification**
- [x] Locked: only the question, its hour, and a Pixie line that says nothing about the day.
- [x] Locked: tapping asks for Face ID first (ADR 0020).
- [x] Unlocked: chips, reply field, keyboard. No other buttons.
- [x] Re-sends sit in one stack.

**All of it**
- [x] 402 pt wide without sideways scrolling, 44-pt targets, text ≥ 4.5:1, dashed arcs ≥ 3:1, keyboard and VoiceOver labels, Reduce Motion, larger text.
- [x] Works in iPhone Safari (simulator, iOS 26.5; the user's iPhone couldn't open the page over Wi-Fi).
- [ ] Signed off by the user on the Mac.

## Out of scope
Calendar, Stats, Projects, Settings, EOD report, Dynamic Island; the screen for fixing a bucket (slice 03); deleting a log (slice 01); tokens; Swift.

## Design notes
- **Pixie writing:** pad held up, eyes down, tongue out, body still, only the hand moves. Drawn in code like the rest of Pixie; timing studied from
  Google's animated writing hand emoji. Live Activities can't loop, so the Dynamic Island shows it as a still pose. Slice 04 ports it to SwiftUI.
- **Motion, three moments besides that:** the log field opens into the sheet, the next hour slides in, the answered block pops into the dial. Reduce Motion: a fade.
- **Copy:** Pixie's lines sit in `mascots.js` (later the taunt bank). Lock Screen lines are a separate set, see `VOICE.md`.
- **References:** `docs/research/design-references.md`.

## Technical notes for the slices
- **Tab bar:** SwiftUI's standard `TabView`, so iOS draws it. The log field is a bottom inset on Today only.
- **Reply button:** `.authenticationRequired`, button "Log", placeholder "What did you do?" (S-A used the same words).
- **Stack:** all notifications of one hour share a `threadIdentifier`.
- The prototype sorts logs by a few keywords, for show only. The real analyzer is slice 03.
- **To settle in slice 02:** if I log at 12:20 through "Now", is 12:00–13:00 still asked about at 13:00?

## Test plan
- **Automated:** `node design-lab/check.mjs`.
- **Browser (Claude):** headless Chrome through the whole flow, every state, phone width, target sizes, keyboard, larger text, Reduce Motion.
- **Device check (you):** can you spot the open hours in one second; does answering two in a row feel quick; what would you still remove?
