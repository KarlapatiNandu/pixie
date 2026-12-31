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
