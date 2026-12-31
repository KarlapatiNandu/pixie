# Design references

Researched 2026-12-31. Screenshots stay local in `docs/design/references/` (git-ignored, not ours to publish).
Chart positions are the US App Store free charts per category on that day; rating counts are from the App Store API.

| App | Why it's here | Take | Leave |
|---|---|---|---|
| [HabitTick](https://apps.apple.com/us/app/-/id6756515760) | User's screenshots. About 50K+ Android installs ([AppBrain](https://www.appbrain.com/app/habittick-habit-tracker-todo/com.executionhelper.habittick)) | Near-black cards, one color per category, capsule timeline with visible gaps, heat grid | Glow on everything, crowded card controls |
| [YPT](https://apps.apple.com/us/app/ypt-yeolpumta/id1441909643) | User's screenshots; the 50L+ (5M+) app in the original notes, figure not independently confirmed | One orange accent, big tabular time, "now" line, dial, heatmap with totals | Rankings, social grid |
| [Finch](https://apps.apple.com/us/app/finch-self-care-pet/id1528595748) | #31 Health & Fitness, 790K ratings | Mascot reacts to everything, speech bubble above content | Sweetness, confetti, bright pastels |
| [Habit Tracker](https://apps.apple.com/us/app/habit-tracker/id1438388363) | #61 Productivity, 150K ratings | Year strip, weekly matrix | Pastel overload, tiny labels |
| [Structured](https://apps.apple.com/us/app/structured-daily-planner-todo/id1499198946) | #82 Productivity, 171K ratings | Capsules sized by duration, week strip with a summary under each day | Fixed plan-first model |
| [Focus Friend](https://apps.apple.com/us/app/focus-friend-by-hank-green/id6742278016) | Closest in "character with a mood" | The character is annoyed when interrupted | Outlined cartoon style; it already has a calico cat |
| [Tiimo](https://apps.apple.com/us/app/tiimo-to-do-list-planner/id1480220328) | iPhone App of the Year 2025 | Calm dark chat view, ring timer | Serif and gradient look |

## Conclusions
1. **The gap:** the mascot apps here are bright and encouraging. None of these screenshots pair a dark interface with a dry, sarcastic character.
2. **Mascot craft:** Duolingo rebuilt Duo from very few simple shapes so it's easy to pose and animate ([Apple Developer](https://developer.apple.com/news/?id=e2e1faj4), [Duolingo](https://blog.duolingo.com/reshaping-duo/)). Silhouette and eyes carry it.
3. **Dynamic Island:** Live Activity animations last at most 2 s and don't run on Always-On displays ([Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)). Design still poses, not loops.
4. **Dark surfaces:** lighter surfaces show elevation better than shadows ([Material](https://m2.material.io/design/color/dark-theme)). True black is a deliberate choice, so only Acid OLED uses it.

## Round 2: pilot screens (2026-12-31)
Screenshots of 20 App Store and 7 Google Play listings were compared for one job: ask about an hour without clutter. These ten shaped the result.

| App | Why it's here | Take | Leave |
|---|---|---|---|
| [Moonlitt](https://apps.apple.com/us/app/id6444718902) | Apple Design Award 2026, Interaction | Dark navy, one object as hero, controls pushed to the edges | Small icons without labels |
| [Tide Guide](https://apps.apple.com/us/app/id1406371071) | Apple Design Award 2026, Visuals; 11K ratings | One big shape for the day, a dot for now, past and future drawn differently | Dense number tables |
| [grug](https://apps.apple.com/us/app/id6751649802) | Apple Design Award 2026, Delight | One drawing, one line of text, empty space | Baby talk |
| [Gentler Streak](https://apps.apple.com/us/app/id1576857102) | App of the Year and Apple Design Award | Character, short verdict, then data | Long paragraphs |
| [Things 3](https://apps.apple.com/us/app/id904237743) | 28K ratings | Entry card right above the keyboard, few controls | Extra icons in the card |
| [Todoist](https://apps.apple.com/us/app/id572688855) | 132K ratings | Recognized words are highlighted while you type | Chips for every property |
| [Due](https://apps.apple.com/us/app/id390017969) | Closest to Pixie's re-sends | Repeats until done, one-tap time presets | A 12-button grid, snoozing |
| [Duolingo](https://apps.apple.com/us/app/id570060128) | 5.7M ratings | One question at a time, you always know how many are left | Rewards, energy bar |
| [Simple Time Tracker](https://play.google.com/store/apps/details?id=com.razeeman.util.simpletimetracker) | Android, 500K+ installs | Untracked time is a real row | A full-color block per row |
| [Sectograph](https://play.google.com/store/apps/details?id=prox.lab.calclock) | Android, 5M+ installs | A day on a dial is understood at once | Labels crammed into the dial |

Award list: [Apple, June 2026](https://www.apple.com/newsroom/2026/06/apple-reveals-winners-of-the-2026-apple-design-awards/).

**Apple's guidelines**
- [Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets): always give a visible way to close, and let people swipe down too. One sheet at a time.
- [Notifications](https://developer.apple.com/design/human-interface-guidelines/notifications): nothing private in the text; no button that only opens the app. It also advises
  against repeating a notification. Pixie does that on purpose (ADR 0003), so all of an hour's reminders share one stack.

**Writing animation, studied frame by frame:** Google's [animated emoji](https://googlefonts.github.io/noto-emoji-animation/) (writing hand and pencil, with keyframes) and five character clips on Giphy.
Take: pad up at the chest, eyes on it, still body, short quick strokes, a lift back to the left, a pause; about 2 s. Pixie's version is drawn from scratch.
