# PRODUCT

The cleaned-up spec, built from `pixie_initial.md` and the planning Q&A. When the two disagree, this file
wins; update it rather than letting them drift.

## One line
An hourly logger that's persistent enough that you actually log, smart enough that you don't have to
explain yourself, and rude enough to be fun.

## Who
Me (the developer), on an iPhone 16 Pro. Other users come later, if ever.

## Pilot first (ADR 0017)
The first goal is a complete app that works end to end for my own day. Being able to switch themes, mascots and layouts
is a **future wish, not pilot work**.

- **Pilot:** everything in slices 01–07 below, in one look: Pixie, Deep Water, Mascot first.
- **Done when:** I've used it 7 days in a row, most waking hours are logged, and no bug made me stop.
- **New ideas** go to "After the pilot" in `ROADMAP.md` unless I say the pilot needs them.

## Core loop
1. On the hour (default 06:00–22:00, configurable) Pixie asks *"What did you do in the past hour?"*
2. I reply **inline from the notification**: long-press, type, and optionally tap a time (15m · 30m · 45m · Full hour · Custom)
   in the same place (ADR 0018). Usually plain English sentences, not a journal. One reply can hold several activities
   with or without durations ("studied maths for 40 minutes, then YouTube and lunch"). No time given = unspecified.
3. If I don't answer, it **re-sends every 2 minutes**, and at about +10 min it escalates to one alarm.
   Still nothing? It goes quiet until the next hour. Missed hours are then asked one at a time, oldest first.
   **There is no skip option anywhere** (ADR 0018). Class hours are asked like any other hour.
   With the **Class hours** switch on (Settings, off by default), Mon–Fri 9:00–16:00 keeps its reminders, but the alarm rings
   only at 12:10 and 15:10, and only if an hour in the last three is still open (ADR 0019).
4. I can also log at any time (app, Dynamic Island tap) when I switch tasks.
5. The analyzer sorts each activity into a bucket and category, links projects, and re-reads the day.
6. The mascot reacts; at 22:00 (configurable) the EOD report shows the verdict.

## Pilot features by slice
| Slice | Feature | Key rules |
|---|---|---|
| 01 | Log & Today | Mascot first layout; many activities per hour; durations optional, with time chips; logs editable; export to a file |
| 02 | Reminders | 2-min re-sends; alarm escalation; missed hours one by one, no skip; **Away mode** (sleep or a flight: started in the app, only for hours ahead); **Class hours** switch, off by default (ADR 0019) |
| 03 | Analyzer | See below |
| 04 | EOD report + mascot | Worked / relaxed / slacked / unspecified / unaccounted; full scrollable log; mascot verdict |
| 05 | Projects | I create projects by hand; the analyzer sorts logs into them by name and never creates one; the log sheet shows today's time on the latest project, as information only; one-line work description; per-project history + time |
| 06 | Calendar & stats | GitHub-style grid (worked / semi / wasted); day/week/month/year per category, bucket and project; history browser |
| 07 | Dynamic Island | Mascot "supervising" with mood; tap → log sheet with keyboard up; one-tap intents ("still on X") |

## Analyzer
- **Understands meaning:** "studying maths ch 2" = productive; "watched something fun" = relaxation (or slacking, depending on the day).
- **Reads the whole day:** a break after real work is relaxation; the same break with no work before it is slacking.
- **Fast:** on-device first (Apple Foundation Models), with a deterministic rule engine for the day-level judgement.
- **Learns from corrections:** fixing a result teaches it, and the same text gets the corrected answer next time.
- **Doesn't nag:** never asks follow-up questions per log. Time chips sit in the reply itself and can be ignored.
- **Dynamic categories:** reuses a fitting existing category, creates a new one if none fits, and merges similar ones for consistent long-term stats. You can also predefine categories; the analyzer still decides the fit.
- Free Gemini fallback only if on-device accuracy misses 85% in spike S-E (ADR 0017). When unsure, it shows "tap to fix".

## Buckets (dynamic, ADR 0002)
Buckets are not fixed. Seeds: **Productive**, **Relaxation**, **Essentials**, **Slacking**. The analyzer
may create more (Fitness, Social, Learning, …). Each bucket has a **score role**, which is the only thing
scoring reads:

| Score role | Meaning | Example seeds |
|---|---|---|
| `productive` | Counts as useful work | Productive, Learning, Fitness |
| `restorative` | Fine in moderation, especially after work; slacking if excessive | Relaxation, Social |
| `neutral` | Never judged | Essentials (meals, commute, chores, hygiene) |
| `wasteful` | Counts against the day | Slacking |

Note: house chores are **neutral** (Essentials), not a judged relaxation, though they do count as a break from work.

## Look
**Pilot:** Deep Water theme, Pixie, Mascot first Today screen. No pickers.
**After the pilot:** five more themes (ADR 0014), three more mascots (ADR 0015), two more Today layouts (ADR 0016), all
already drawn in `design-lab/`.

## Mascot (ADRs 0008, 0011, 0015)
- A coach with mood swings that supervises all day. The pilot has **Pixie**, a gremlin sprite.
- Moods: supervising, pleased, suspicious, disappointed, roasting, sleepy.
- Lines come from a curated, tagged taunt bank; spice level is set in Settings: gentle / sarcastic / savage.
- Context-aware: 2 straight wasteful hours → comment + face; durations missing → "you did *something* in these hours, not sure how much 👀"; earned breaks → no roast.

## EOD report
Totals for worked / relaxed / neutral / slacked, plus **unspecified duration** (tasks without time) and
**unaccounted** (hours never logged); the two are kept clearly separate from wasted time. Includes
projects with time + tasks, the full log, and the mascot's verdict.

## Glossary
| Term | Meaning |
|---|---|
| **Entry** | One raw reply (text + timestamp + hour slot) |
| **Activity** | One parsed thing from an entry: title, minutes?, bucket, category, project? |
| **Bucket** | Top-level group with a score role. Dynamic |
| **Category** | Finer group inside a bucket ("Maths", "YouTube"). Dynamic, with aliases |
| **Score role** | productive / restorative / neutral / wasteful, which drives all scoring |
| **Hour slot** | A tracked hour (e.g. 14:00–15:00) |
| **Unspecified duration** | An activity logged with no time; tracked but adds no minutes |
| **Open hour** | A tracked hour that was asked about and not answered yet. Becomes unaccounted if the day ends without an answer |
| **Unaccounted** | A slot with no entry that is not Away |
| **Away** | Slots covered by Away mode; not unaccounted, not judged, excluded from the day score |
| **Recurring block** (after the pilot) | A weekly rule that pre-fills slots with an activity and bucket (e.g. College → Productive) and silences reminders; those slots are scored by their bucket's score role like any logged entry |
| **Reminder chain** | One hour's main notification + re-sends + alarm |
| **Class hours** | A switch in Settings. On: Mon–Fri 9:00–16:00 has no hourly alarms, only catch-up alarms |
| **Catch-up alarm** | The alarm at 12:10 or 15:10 during class hours; rings if any hour in the last three is open |
| **Spice** | Taunt intensity: gentle / sarcastic / savage |

## Non-goals (pilot)
Theme, mascot and layout pickers, recurring blocks, widget, share cards, mind map, light theme, sync, journaling, social features, accounts and sign-in, screen-time monitoring (needs a paid account), iPad.
