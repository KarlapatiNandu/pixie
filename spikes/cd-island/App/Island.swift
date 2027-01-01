import ActivityKit
import Foundation

/// Everything that touches ActivityKit.
@MainActor
enum Island {
    typealias Live = Activity<IslandAttributes>

    static var summary: String {
        let states = Live.activities.map { "\($0.attributes.label) \(name($0.activityState))" }
        return states.isEmpty ? "none" : states.sorted().joined(separator: ", ")
    }

    /// Starts right away when `date` is nil.
    @discardableResult
    static func start(_ label: String, at date: Date? = nil, silent: Bool = true, quiet: Bool = false) -> Live? {
        let attributes = IslandAttributes(label: label, start: date ?? .now)
        do {
            let live: Live = if let date {
                try Live.request(
                    attributes: attributes, content: content(from: date), pushType: nil, style: .standard,
                    alertConfiguration: AlertConfiguration(
                        title: "Pixie is watching", body: "The island has started.",
                        sound: silent ? .named("silence.caf") : .default
                    ),
                    start: date
                )
            } else {
                try Live.request(attributes: attributes, content: content(from: .now), pushType: nil)
            }
            if !quiet {
                let when = date.map { "for \($0.formatted(date: .abbreviated, time: .standard))" } ?? "now"
                EventLog.write("island", "\(label) requested \(when), \(silent ? "silent" : "with sound")")
                watch(live)
            }
            return live
        } catch {
            if !quiet { EventLog.write("error", "island \(label): \(error)") }
            return nil
        }
    }

    /// Sends the current plan to every activity, also those that haven't started yet (check 5).
    static func updateAll() async {
        let count = Plan.nextNumber()
        SharedNumber.value = count
        for live in Live.activities where isOpen(live) {
            let before = name(live.activityState)
            let label = live.attributes.label
            if before == "pending", Plan.replaceScheduled {
                let date = live.attributes.start
                await end(live.id)
                start(label, at: date)
                EventLog.write("replaced", "\(label), number is \(count)")
                continue
            }
            let now = await update(live.id, to: content(from: max(.now, live.attributes.start)))
            EventLog.write("updated", "\(label) (\(before)), number is \(now.map(String.init) ?? "gone")")
        }
    }

    /// Removes the cards iOS leaves on the Lock Screen after eight hours.
    static func cleanUp() async {
        for live in Live.activities where live.activityState == .ended {
            EventLog.write("cleanup", "\(live.attributes.label) was over, card removed")
            await end(live.id)
        }
    }

    static func stopEverything() async {
        for live in Live.activities {
            await end(live.id)
        }
    }

    static func watchAll() {
        Live.activities.forEach(watch)
    }

    /// Check 7: one a day until iOS refuses, then single ones further and further away. All are removed again.
    static func findLimits() async {
        let before = Live.activities.count
        var made: [Live] = []
        while made.count < 60, let live = start("limit", at: day(made.count + 1), quiet: true) {
            made.append(live)
        }
        // Accepting the request is not enough: count what iOS still lists afterwards.
        try? await Task.sleep(for: .seconds(1))
        let listed = Live.activities.count { $0.attributes.label == "limit" && $0.activityState == .pending }
        for live in made { await end(live.id) }
        try? await Task.sleep(for: .seconds(1))

        var farthest = 0
        for days in [1, 7, 14, 30, 60, 365] {
            guard let live = start("limit", at: day(days), quiet: true) else { break }
            farthest = days
            await end(live.id)
        }
        EventLog.write(
            "limit",
            "\(made.count) accepted on top of \(before), \(listed) listed as pending, farthest accepted \(farthest) days"
        )
    }

    // MARK: - Helpers

    /// Off the main actor and by ID, because an `Activity` can't be passed between actors.
    private nonisolated static func update(
        _ id: String, to content: ActivityContent<IslandAttributes.ContentState>
    ) async -> Int? {
        guard let live = Live.activities.first(where: { $0.id == id }) else { return nil }
        await live.update(content)
        return live.content.state.number
    }

    private nonisolated static func end(_ id: String) async {
        await Live.activities.first { $0.id == id }?.end(nil, dismissalPolicy: .immediate)
    }

    private static func content(from date: Date) -> ActivityContent<IslandAttributes.ContentState> {
        ActivityContent(state: Plan.state, staleDate: date.addingTimeInterval(Plan.lateAfter))
    }

    private static func day(_ count: Int) -> Date {
        .now.addingTimeInterval(Double(count) * 86400)
    }

    private static func isOpen(_ live: Live) -> Bool {
        live.activityState != .ended && live.activityState != .dismissed
    }

    /// Only reports while the app is alive. iOS may also wake the app for it; the event then says "background".
    private static func watch(_ live: Live) {
        let label = live.attributes.label
        Task {
            for await state in live.activityStateUpdates {
                EventLog.write("state", "\(label) is \(name(state))")
                if state == .ended { await cleanUp() }
            }
        }
    }

    private static func name(_ state: ActivityState) -> String {
        switch state {
        case .pending: "pending"
        case .active: "active"
        case .stale: "stale"
        case .ended: "ended"
        case .dismissed: "dismissed"
        @unknown default: "unknown"
        }
    }
}
