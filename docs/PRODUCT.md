# PRODUCT

The cleaned-up spec, built from `pixie_initial.md` and the planning Q&A. When the two disagree, this file
wins; update it rather than letting them drift.

## One line
An hourly logger that's persistent enough that you actually log, smart enough that you don't have to
explain yourself, and rude enough to be fun.

## Who
Me (the developer), on an iPhone 16 Pro. Other users come later, if ever.

## Core loop
1. On the hour (default 06:00–22:00, configurable) Pixie asks *"What did you do in the past hour?"*
2. I reply **inline from the notification** (long-press → type), a short phrase, not a journal.
   One reply can hold several activities with or without durations ("maths ch2 40m, youtube, lunch").
3. If I don't answer, it **re-sends every 2 minutes**, and at about +10 min it escalates to an alarm.
4. I can also log at any time (app, Dynamic Island tap, widget) when I switch tasks.
5. The analyzer sorts each activity into a bucket and category, links projects, and re-reads the day.
6. The mascot reacts; at 22:00 (configurable) the EOD report shows the verdict.

## Features by slice
| Slice | Feature | Key rules |
|---|---|---|
| 01 | Log & Today timeline | Many activities per hour; durations optional; logs editable |
| 02 | Reminders | 2-min re-sends; alarm escalation; **Away mode** (pause for N hours, e.g. sleep or a flight); **Recurring blocks** (e.g. "Mon–Fri 9–5 = work"), which pre-fill hours and silence reminders |
| 03 | Analyzer | See below |
| 04 | EOD report + mascot | Worked / relaxed / slacked / unspecified / unaccounted; full scrollable log; mascot verdict |
| 05 | Projects | Analyzer matches project names; auto-suggests the last project at the next reminder; one-line work description; per-project history + time |
| 06 | Calendar & stats | GitHub-style grid (worked / semi / wasted); day/week/month/year per category, bucket and project; history browser |
| 07 | Dynamic Island & widget | Mascot "supervising" with mood; tap → log sheet with keyboard up; one-tap intents ("still on X") |
| 08 | Polish | Share cards (WhatsApp/AirDrop), project mind map, app icon, light theme |
| 09 | Sync | Supabase backup + future Mac app |

## Analyzer
- **Understands meaning:** "studying maths ch 2" = productive; "watched something fun" = relaxation (or slacking, depending on the day).
- **Reads the whole day:** a break after real work is relaxation; the same break with no work before it is slacking.
- **Fast:** on-device first (Apple Foundation Models), with a deterministic rule engine for the day-level judgement.
- **Learns from corrections:** fixing a result teaches it, and the same text gets the corrected answer next time.
- **Doesn't nag:** never asks follow-up questions per log.
- **Dynamic categories:** reuses a fitting existing category, creates a new one if none fits, and merges similar ones for consistent long-term stats. You can also predefine categories; the analyzer still decides the fit.
- Free Gemini fallback when on-device confidence is low (toggle in Settings).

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

## Mascot (ADRs 0008, 0011)
- A coach with mood swings that supervises all day. Candidates: a notepad creature with a pencil, or a cloud blob. Pick in Phase 1.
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
| **Unaccounted** | A slot with no entry that is not Away |
| **Away** | Slots covered by Away mode; not unaccounted, not judged, excluded from the day score |
| **Recurring block** | A weekly rule that pre-fills slots with an activity and bucket (e.g. College → Productive) and silences reminders; those slots are scored by their bucket's score role like any logged entry |
| **Reminder chain** | One hour's main notification + re-sends + alarm |
| **Spice** | Taunt intensity: gentle / sarcastic / savage |

## Non-goals (pilot)
Journaling, social features, accounts and sign-in, screen-time monitoring (needs a paid account), iPad.
