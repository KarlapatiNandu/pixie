# Pilot screens, round 2: End-of-day report and Projects

- **Status:** Done, signed off by the user on 2027-01-01
- **Branch:** `phase-1/design-lab`
- **Prototype:** `design-lab/index.html`, tab **Pilot** (new scene groups: Report, Projects)
- **ADRs touched:** 0002 (score roles), 0008 (verdict lines), 0018 (missed hours), 0020 (locked phone)

## Goal
The day can be closed in the design lab: Pixie's verdict, where the time went, and what was done on each project. Slices 04 and 05 copy these screens.
The clutter rule from round 1 still holds: one question, one hero, one button per screen.

## Decided by the user (2027-01-01)
- **Projects are created by hand.** The analyzer sorts logs into them by name and never creates one. A log that fits no project is only sorted into its bucket.
- **The project line on the log sheet is information only:** it shows how much time went into that project. It can't be tapped and changes nothing.
- **The report's picture is four lanes** and a project page is a **diary with a month strip**, both picked from sketches.
- **The report opens from the 22:00 notification and from Today once the day is over.** Opening it from the Calendar comes later.
- **Motion should impress.** Small or static animations were too boring, so the motion is a main part of this round (see Motion).

## Changed since the approved sketches
Each of these came from the user's wish for bolder motion or from a design critique.
| Approved | Built | Why |
|---|---|---|
| Unaccounted hours as dashed columns across all lanes | They hover above the water. **The user chose this as the default** and likes both, so the columns stay in the lab behind a switch. The app only builds the default | Columns boxed in the blocks beside them and looked like data |
| A log without a time is a small dot | A hollow block in its lane | Dots and bubbles looked alike |
| Lanes and strip can't be tapped | Touching them names what's under the finger and ripples the water. It still changes nothing | The picture raises the question "what was that?" |
| Blocks drop in once, 0.7 s | The day unrolls, falls into water and floats | "Don't keep it too static" |
| Project names in one size | Bigger with more hours: 4 h and 10 h are the steps | Shows where the time goes without a chart |

## User stories
- As me, I want one honest verdict on my day, then the numbers behind it.
- As me, I want time I wasted kept apart from time I never logged.
- As me, I want to add a project once and have my logs land in it.
- As me, I want to see how long I've spent on a project and what I did, even for logs without a time.

## Rules against clutter
1. Every number appears once per section of a page. No legend, no percentages, no chart that repeats a list.
2. One picture per page: the lanes on the report, the strip on a project. The Projects list has none.
3. One filled button per page. No boxes inside boxes, no dividers. Space does the grouping: 8 inside a group, 32 between groups.
4. Color means bucket. Projects have no color and no icon.
5. Left out on purpose: share, filters, goals, streaks, scores, comparison with yesterday, search, a "…" menu.

## Acceptance criteria
**End-of-day report** (a full page without the tab bar)
- [x] Order from top: Close and date, Pixie, verdict, four lanes, one row if needed, projects, the whole day. The first five fit on one screen.
- [x] **Four lanes:** worked, rested, neutral, slacked, from 06:00 to 22:00. Each lane's name and total sit at its left. The lane comes from the score role, the block color from the bucket.
- [x] Unaccounted hours hover above the water as dashed blocks with a "?", in the text color. Neighboring hours are one raft with one "?". They belong to no lane.
- [x] A log without a time is a hollow block in its lane. An empty lane keeps its place, with a dimmed name and no total.
- [x] Touching the lanes names the log under the finger and changes nothing. VoiceOver reads the lanes as one summary.
- [x] The row says how many hours are unaccounted and how many logs have no time. **Answer** opens the normal log sheet, oldest hour first. Lanes, row and verdict update.
- [x] Answers are only delivered where you can see it: after the sheet closes, and not if you've scrolled past the lanes. Eleven answers take under 3 seconds.
- [x] Pixie's face doesn't give the verdict away before the last block has landed.
- [x] Each project worked on that day shows its time and its tasks. A task without a time says "no time". No projects that day: the section is hidden.
- [x] The whole day runs from morning to night with the Day log's rows. Tapping one edits it.
- [x] The verdict fits the day, has no digits, and never counts unaccounted hours as wasted.
- [x] States: mixed, good, slacked, mostly unaccounted, nothing logged (no lanes), opening, couldn't open.

**Getting to the report**
- [x] Once the day is over, Today's single row becomes "Today's report". Only "Reminders are off" ranks above it. The log field still asks about unaccounted hours.
- [x] Before the day is over there is no way in, and no half-finished report.
- [x] The notification says only that the report is ready: no totals, projects or verdict. On a locked phone, tapping it asks for Face ID first.

**Projects tab**
- [x] One plain list, last worked on first: name (larger with more hours), the last task and its day, total time. Pixie stands on the first name. "New project" sits where Today has its log field.
- [x] New project asks for a name and nothing else. An empty name can't be saved, and a name already in use says so.
- [x] A project page shows its name, total time and start date, then a **month strip** (28 thin bars in a neutral color, two dates, no scale), then a diary: the day on the left, tasks and times beside it, newest first.
- [x] A day with only untimed logs is an outlined dot on the strip. Touching the strip names the day and its time, and changes nothing.
- [x] A project can be renamed or deleted from its page. Deleting asks first and says that the logs stay.
- [x] States: no projects yet, a project without logs (no strip), opening, couldn't open, couldn't save.

**Log sheet**
- [x] The line under the title shows the first that applies: couldn't save, editing, "1 more after this", or today's latest project with its time ("Maths · 1h 40m today"). It isn't a button, and nothing else is added.
- [x] The line doesn't appear in the notification, so the reply there stays as it is.

**All of it**
- [x] Same checks as round 1: 402 pt wide without sideways scrolling, 44-pt targets, text ≥ 4.5:1, keyboard and VoiceOver labels, Reduce Motion, larger text.
- [x] Round 1 scenes still work, and the flow works in iPhone Safari (simulator).
- [x] Signed off by the user. Their one reservation: the Projects pages are too bland, "like a notepad list". They get more character later (ROADMAP).

## Out of scope
- Calendar, Stats, Settings and Dynamic Island screens; past reports.
- Pixie asking "did you continue from there?" in a speech bubble (ROADMAP, after the pilot).
- Goals, deadlines, colors or icons per project, archiving, mind map.
- Moving a log to another project by hand: drawn with the bucket fix in slice 03.
- Swift, tokens, the real analyzer.

## Design notes
- **Sample day:** worked 5h 10m, rested 1h 40m, neutral 2h 15m, slacked 2h 55m, one log without a time, 2 hours unaccounted. Project: Pixie app, 2h, two tasks.
  Round 2 adds a second project with older history, and a task without a time.
- **The idea:** Today is a ring; the report is the same day laid flat, with slacking at the bottom. A project page is text, like notes Pixie kept.
- **Verdicts in the prototype:** nothing logged · 6 or more hours unaccounted · good (worked 5h or more, slacked 1h or less) · slacked more than worked · mixed. The real limits get their own ADR.
- **References:** round 3 in `docs/research/design-references.md`.
- **Copy:** verdict lines go in `mascots.js` in all three spice levels, following `VOICE.md`.

## Motion
The finished picture is always drawn by `pages.js`; `motion.js` only plays the way there. With Reduce Motion the picture is simply there. A tap during the show skips to its end.
| Moment | What happens | Time |
|---|---|---|
| Opening the report | The ring from Today stays while its text drops away. The water rises, the ring unrolls, and the day falls in from morning to night. Totals count up as blocks land, then the verdict, then the rows | 2.2 s to the verdict |
| Water | Work floats lightly on top, slacking sinks and barely moves | always |
| Pixie watches | Wakes up with the everyday face. The eyes follow each block, the ears rise for work and drop for slacking. The verdict's mood comes with the verdict | during the fall |
| Answering | Pixie flies to the hour, grabs it, lifts it, and slams it in. Further hours are hops that push each one under. Pixie is only glad about work, and flinches at slacking | 1.5 s for one, 2 s for two, 2.8 s for eleven |
| Nothing logged | Pixie sleeps on open water and rides the waves | always |
| Opening a project | The name flies up and becomes the title, Pixie jumps along and lands on it, the strip rises like a wave, the total counts up | 0.8 s, strip 1.6 s |

## Building it in the app
For slices 04 and 05. The lab is the reference for look and timing, not code to translate line by line.
| Part | In the lab | In SwiftUI |
|---|---|---|
| Timing | table `T` in `motion.js` | The same table as motion tokens |
| Block geometry | `shape()` in `pages.js`, one function for ring, strip and lanes | One pure function in PixieKit, with tests. Today's dial uses it too |
| Lanes, verdict, totals | `marks`, `lane`, `kind` | PixieKit, tests first. Views only draw |
| Water and blocks | 68 springs, step per frame | `TimelineView(.animation)` + one `Canvas`. The simulation is a plain struct with `step(dt)`, stepped once per tick and never inside the drawing code, so it can be tested. Pixie moves from the same tick, or the held hour lags behind the hands. `Canvas` probably clips to its frame (check first), so make it tall enough for the ring, the lifted hour and the spray |
| Pixie | SVG parts: pupils, ears, arms and shadow move separately | One pose struct of numbers (ears, lids, pupils, tilt, squash) that blends between moods; only mouth, arms and tuft are swapped. Blinking, wings and hovering come from the timeline's clock, because `repeatForever` loops restart on every mood change. Convert the SVG paths with a script. Poses: six moods, writing, holding |
| Names and Pixie between pages | measured and animated by hand | One shared container for list and project page, and one for Today and report. `matchedGeometryEffect` matches frames, not letter size, so draw the title once at its final size and animate scale and offset from the row; crossfade if the name wraps. Add back the edge swipe and the VoiceOver escape gesture |
| Touching the water and the strip | `touch-action: pan-y` | A zero-distance `DragGesture` would fight scrolling. Use a `UIGestureRecognizerRepresentable` pan that only starts sideways, plus a tap |
| Verdict word by word | CSS per word | `TextRenderer` or one `Text` per word; VoiceOver gets the whole sentence |
| Haptics | nothing | One tap per delivered hour and one for the verdict. None while the day falls in: fifteen landings would be one long buzz |

Battery: pause the `TimelineView` when the water is off screen, a sheet covers it or the app isn't active, and use 30 fps once nothing but the idle waves moves.

## Technical notes for the slices
- Totals read the score role only, never bucket names (ADR 0002).
- A project's time is the sum of its timed activities. It's calculated when shown, not stored.
- One log can hold several activities, and each can belong to a different project.

## Defaults (approved with the plan)
1. **The report waits for the last hour.** At 22:00 Pixie also asks about 21:00–22:00. The report notification comes once that is answered, or when its reminders go quiet (about 22:10).
2. **The report stays on Today until the next day starts** (06:00). After that it's out of reach until the Calendar exists (slice 06).
3. **A new project only collects logs from then on.** Older logs aren't searched for its name.

## Test plan
- **Automated:** extend `node design-lab/check.mjs`: every new scene draws, lane totals equal their blocks, unaccounted is in no lane, verdicts fit their day, project times match their tasks.
- **Browser (Claude):** headless Chrome through the whole flow and every state, as in round 1; then iPhone Safari in the simulator.
- **Device check (you):** does the verdict feel fair; can you tell wasted from unaccounted in one second; is adding a project quick enough; what would you remove?
