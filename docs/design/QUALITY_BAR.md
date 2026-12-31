# Quality bar

The checklist that separates "made with care" from "another AI app". Every screen is checked against it
before it's handed over for testing, and CodeRabbit checks a selected subset of the code-level rules (tokens, thin views, accessibility, taunt-bank copy)
via the path instructions in `.coderabbit.yaml`. Everything else here is checked by hand.

## Visual system
- [ ] Only design tokens: colors, spacing, radii, type, motion. No literal `Color(...)`, no magic numbers.
- [ ] 4/8-pt spacing grid; consistent safe-area handling.
- [ ] One type scale (SF Pro / SF Rounded where chosen); maximum 3 weights on a screen.
- [ ] One accent per screen; buckets use the bucket color ramp, never random colors.
- [ ] No default-styled `List`/`Form` look; custom rows that match the prototype.
- [ ] SF Symbols with matching weight to adjacent text.

## Motion & feel
- [ ] Shared spring presets (`Motion.snappy`, `Motion.gentle`, …); no ad-hoc durations.
- [ ] Every state change animates intentionally or not at all, with no jank or layout jumps.
- [ ] Haptics: light on log saved, success on goal hit, a distinct one for a roast. Never spam.
- [ ] Respects Reduce Motion (cross-fade instead of movement).

## States
- [ ] Empty state with the mascot and one clear action.
- [ ] Loading via skeletons or the mascot "thinking", never a lone spinner on a blank screen.
- [ ] Errors in plain language, with a recovery action.
- [ ] Analyzer uncertainty shown calmly (a small "tap to fix" chip), not as an alert.

## Accessibility
- [ ] Dynamic Type up to XXL without truncating key info.
- [ ] VoiceOver labels and hints on every control; charts have text summaries.
- [ ] WCAG AA contrast (4.5:1 text, 3:1 large text and UI) on dark surfaces.
- [ ] 44×44 pt minimum tap targets.

## Voice
- [ ] Copy follows `VOICE.md`; mascot lines come from the taunt bank.
- [ ] No "Oops!", no exclamation-mark spam, no generic motivation.

## Polish details
- [ ] A real app icon (Icon Composer), launch looks seamless with no white flash.
- [ ] Numbers use tabular figures where they update; durations formatted consistently ("1h 20m").
- [ ] Keyboard opens where you'd expect (log sheet), and Return submits.
- [ ] Notification, Dynamic Island and widget look like the same product as the app.
