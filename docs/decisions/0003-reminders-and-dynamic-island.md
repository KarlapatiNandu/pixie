# 0003. Reminder chain (notification → re-sends → alarm) and Dynamic Island via Live Activities

- **Impact:** 🔴 Foundational
- **Status:** Accepted (S-A done: replies work, but a free account can't send time-sensitive notifications, so reminders are normal ones; S-B done: the alarm works, gets through a Focus and is cancelled by a reply; S-C pending; replies and missed hours detailed in 0018, which removes "Away 1h"; class-hour alarms in 0019)
- **Date:** 2026-12-31

## Context
Logging must be persistent ("keeps ringing every 2 min") and low-friction (reply from the notification).
iOS caps pending local notifications at 64. A free account has no push. Live Activities last ≤ 8 h, and the
Dynamic Island can't take text input.

## Decision
- **Per hour:** a time-sensitive notification with `UNTextInputNotificationAction` ("Log") + "Same as last hour" +
  "Away 1h", then 5 re-sends 2 min apart, then an **AlarmKit** alarm at about +10 min. Logging cancels the chain.
- **Rolling scheduler** (`PixieKit/Scheduling`) keeps the next few hours' chains under the 64 cap, and recomputes on
  every log, launch and background refresh. Away mode / recurring blocks suppress chains.
- Inline replies save the raw entry immediately; analysis runs in the background or at the next launch.
- **Dynamic Island:** Live Activities started on a schedule (iOS 26 scheduled start) at 06:00 and 14:00, showing
  mascot mood + current task + time since the last log. A tap deep-links to the log sheet with the keyboard up;
  Live Activity intents handle one-tap actions.

## Consequences
- Needs on-device validation; behaviour differs from the simulator.
- If scheduled starts fail (S-C), the fallback is starting the activity on app open / log.
- If AlarmKit is too aggressive or unavailable, the chain ends at re-sends.

## Alternatives considered
- **Repeating notification trigger**: can't stop per hour cleanly and hits the 64 cap.
- **Push-driven updates**: need a paid account + server.
