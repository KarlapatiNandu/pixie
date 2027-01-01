# How a design round works

Follow this for every design round: new screens, or a redesign of existing ones. The user asked for exactly this flow on 2027-01-01, after signing off
pilot screens round 2. Don't shorten it without asking. Small fixes to an approved screen don't need it.

**The bar: surprise the user.** They want the designer's own ideas, bold motion and no clutter. Three things they said:
- "Don't keep it too static or very small animations, it's too boring."
- "Make sure not to clutter any aspect of the build."
- On the finished Projects pages: "far too bland, like a notepad list." So uncluttered isn't enough. **Every page needs an idea of its own**, not only the main one.

## 1. Plan (plan mode, nothing built yet)
1. Read STATE, ROADMAP, the earlier screen specs, `QUALITY_BAR.md`, `VOICE.md` and `docs/research/design-references.md`.
2. Ask the user about anything ambiguous before researching. Extras they mention go under "After the pilot" in ROADMAP.
3. **Find new references on the web.** The ones already in the project don't count.
   - Mainly top apps with many downloads that do the same job. Add one or two from a different field for the surprise.
   - Look at real screenshots, not only descriptions. Save them in `docs/design/references/<app>/` (git-ignored: they aren't ours to publish).
   - Add a round to `design-references.md`: app, size with source and date, what to take, what to leave.
4. Write down the rules against clutter for this round, and what is left out on purpose.
5. **Offer 2–4 clearly different directions** for each main screen, as small sketches the user can compare. Recommend one. The user picks.
6. Write the spec in `docs/specs/` (copy `TEMPLATE.md`): decisions, acceptance criteria, states, motion, out of scope. The user approves the plan.

## 2. Build in `design-lab/`
1. Find the one idea that only Pixie could have, and that explains the content. Round 2: Today is a ring, so the report is the same day falling into water. Work floats, slacking sinks.
2. Draw the finished picture first. Motion only plays the way there, so Reduce Motion can skip it. Keep all timings in one table.
3. Motion is a main part of the design, not decoration. It should be big, tell the story, and involve Pixie. It must never hide information or make the user wait: a tap skips it.
4. Everything has to work in SwiftUI later. Note how each part gets built there, and what it costs in battery.
5. **Look at your own work** before anyone else does, and keep improving it until you'd defend it:
   ```bash
   node design-lab/tools/stills.mjs <name> <scene…>            # finished screens side by side, --big for larger text
   node design-lab/tools/film.mjs <name> <scene> '<tap>' .1 .4 .8   # an animation as a strip of frames
   ```

## 3. Critique (a separate agent, at least three rounds)
The user asked for a separate critic in every design round, so start one without asking again. Keep the same critic for all rounds, so it can check its earlier findings.
1. The critic gets the contact sheets, the spec and what the user asked for. It's read-only and strict.
2. It scores **every page** from 1 to 10 on clarity, lack of clutter, originality, craft and motion, and lists at most six findings, ranked by what the user would notice. Each has the
   screen or frame, the problem and a concrete fix.
3. Tell it what the user already approved, so it doesn't argue about that.
4. Check each finding before acting on it. Fix the real ones and say why you left the others.
5. Build, film, next round. The last round also judges how well it carries over to SwiftUI.
6. **Done when** the critic signs off and every page scores at least 8 on originality and motion. In round 2 the Projects pages stayed at 7 for originality. It was let through, and the user
   found them bland.

## 4. Test
```bash
node design-lab/check.mjs          # data, copy, contrast
node design-lab/tools/flow.mjs     # headless Chrome: every scene, tap sizes, larger text, keyboard, Reduce Motion, frame rate
node design-lab/tools/safari.mjs   # the flow in iPhone Safari on the simulator
```
Extend them for the new screens. Try the awkward cases too: nothing logged, a very full day, long names, a slow typist, many answers in a row.

## 5. Hand over
1. Update the spec to what was built, with a table of everything that changed since the approved sketches, and the notes for building it in SwiftUI.
2. If you went against something the user approved, build both versions behind a switch in the lab and let them choose.
3. Tell the user exactly what to open, what to tap and what you need them to decide. They test the design themselves and sign off. Then update STATE, ROADMAP, CHANGELOG and `progress.json`.
