# 0020. A locked phone can show the question, but nothing can be answered until it's unlocked

- **Impact:** 🟠 Significant
- **Status:** Accepted (S-B: the alarm's Stop can't be locked, see Consequences)
- **Date:** 2026-12-31

## Context
Spike S-A showed that with **Show Previews → Always** the question is readable on a locked iPhone. The user doesn't want anyone,
themselves included, to act on Pixie until the phone is unlocked.

## Decision
- **Reading is fine, acting is not.** On a locked phone a reminder may show its question. Replying needs Face ID or the passcode first.
- Pixie asks for this itself and doesn't rely on the iPhone's settings: every notification action is marked `.authenticationRequired`, and every
  Live Activity or widget intent that logs or changes something uses `authenticationPolicy = .requiresAuthentication`.
- What shows on a locked phone is only the question and its hour. No earlier logs, projects or totals.
- Show Previews → Always is a suggestion on first run, never a requirement.

## Consequences
- In normal use nothing changes: looking at the phone unlocks it, and the reply opens.
- The rest of S-A's locked-phone question (can a reply go through without the passcode?) no longer matters and won't be tested.
- **Exception, confirmed by S-B:** iOS draws the alarm's own Stop control, and it always works on a locked phone. Stopping the sound logs nothing: the hour stays open. Answer does ask for the unlock.
- Slice 02 and slice 07 each need a check on a locked iPhone.

## Alternatives considered
- **Allow replies while locked**: one step quicker, but anyone holding the phone could write in the log.
- **Hide the question too**: safer, but the reminder then says nothing useful at a glance.
