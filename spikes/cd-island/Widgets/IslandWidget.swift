import ActivityKit
import AppIntents
import SwiftUI
import WidgetKit

@main
struct SpikeWidgets: WidgetBundle {
    var body: some Widget {
        IslandWidget()
    }
}

/// Plain on purpose: this tests what iOS allows, not Pixie's look.
struct IslandWidget: Widget {
    private let link = URL(string: "spikeisland://log")

    var body: some WidgetConfiguration {
        ActivityConfiguration(for: IslandAttributes.self) { context in
            LockCard(context: context)
                .padding()
                .activityBackgroundTint(.black)
                .activitySystemActionForegroundColor(.white)
                .widgetURL(link)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) { Mood(context: context).padding([.leading, .top], 8) }
                DynamicIslandExpandedRegion(.trailing) {
                    SinceLastLog(date: context.state.lastLog).padding([.trailing, .top], 8)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Open: \(context.state.openHour)").font(.headline)
                        Text("Task: \(context.state.task)")
                        HStack {
                            Button("Still on it", intent: StillOnItIntent())
                            Spacer()
                            Numbers(context: context)
                        }
                    }
                    .padding(.horizontal, 8)
                }
            } compactLeading: {
                Mood(context: context)
            } compactTrailing: {
                SinceLastLog(date: context.state.lastLog)
            } minimal: {
                Mood(context: context)
            }
            .widgetURL(link)
        }
    }
}

/// Shown on a locked phone, so it never names the task (ADR 0020).
private struct LockCard: View {
    let context: ActivityViewContext<IslandAttributes>

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Mood(context: context)
                Spacer()
                SinceLastLog(date: context.state.lastLog)
            }
            Text("Open: \(context.state.openHour)").font(.headline)
            Text("PRIVATE TEST TEXT").font(.footnote).privacySensitive()
            HStack {
                Button("Still on it", intent: StillOnItIntent())
                Spacer()
                Numbers(context: context)
            }
        }
        .foregroundStyle(.white)
    }
}

/// The word switches to LATE once, at the activity's stale date, without the app running (check 4).
private struct Mood: View {
    let context: ActivityViewContext<IslandAttributes>

    var body: some View {
        HStack(spacing: 4) {
            Circle().fill(context.isStale ? .red : .teal).frame(width: 12, height: 12)
            Text(context.isStale ? "LATE" : context.state.mood).font(.caption.bold())
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("island \(context.attributes.label) \(context.isStale ? "LATE" : context.state.mood)")
    }
}

private struct SinceLastLog: View {
    let date: Date

    var body: some View {
        Text(date, style: .timer)
            .font(.caption.monospacedDigit())
            .multilineTextAlignment(.trailing)
            .frame(width: 56)
    }
}

/// "sent" travels in the activity, "group" is read from the App Group. They should match.
private struct Numbers: View {
    let context: ActivityViewContext<IslandAttributes>

    var body: some View {
        Text(
            "\(context.attributes.label) · sent \(context.state.number) · group \(SharedNumber.value.map(String.init) ?? "none")"
        )
        .font(.caption2)
    }
}
