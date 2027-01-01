# 0019. Class hours: a switch that turns hourly alarms into one alarm every 3 hours

- **Impact:** 🟠 Significant
- **Status:** Accepted (confirmed on the iPhone by spike S-B)
- **Date:** 2026-12-31

## Context
0018 asks class hours (Mon–Fri 9:00–16:00) like any other hour, but left open whether the alarm may ring there. An
AlarmKit alarm sounds even in silent mode, so one per missed hour is too much in class. No alarm at all lets a whole
morning slip by. The user is on holiday now, and college starts again while the pilot is being built.

## Decision
**The switch**
- Settings has one switch, **Class hours**, **off by default**. It is in the pilot (slice 02).
- Off: every hour follows the normal chain (0003, 0018), whatever the day or time.
- On: the rules below apply Mon–Fri 9:00–16:00. Changing it reschedules everything still ahead, at once.
- The days and times are stored as data, not written into the scheduling logic. The pilot has no editor for them.

**While it is on, Mon–Fri**
- Each hour is still asked on the hour, with the 2-minute re-sends.
- The only alarms that ring between 9:00 and 16:00 are the **catch-up alarms**, 10 minutes after every third hour counted from the start of class:

| Alarm | Rings if any of these is still open |
|---|---|
| 12:10 | 9–10, 10–11, 11–12 (and 8–9, see below) |
| 15:10 | 12–13, 13–14, 14–15 |

- Nothing open in the span: no alarm.
- Tapping the alarm opens Pixie, which asks every open hour one at a time, oldest first (0018).
- **Edges go by when the alarm would ring, not by which hour it is about.** 8–9 would ring at 9:10, during class, so it waits for 12:10.
  15–16 rings at 16:10, after class, as normal.

**It does not fill anything in.** Class hours are still answered by the user. Recurring blocks that pre-fill hours (0009) stay after the pilot.

## Consequences
- The scheduler takes the class-hours rule as an input. Tests must cover switch on/off, weekends, both edges and a change in the middle of the day.
- S-B must also show that a catch-up alarm can be cancelled from the background once the last open hour in its span is answered.
- The alarm can still be heard in class twice a day. The user accepts that.
- Holidays are handled by hand, by turning the switch off.

## Alternatives considered
- **No alarm in class**: suggested first; the user wants missed hours caught within 3 hours.
- **Alarm at 12:00 and 15:00 sharp**: would ring every time, because the last hour has only just ended.
- **Switch on by default**: wrong during the holidays.
