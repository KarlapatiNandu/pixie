import AlarmKit
import AppIntents
import SwiftUI

nonisolated struct AlarmInfo: AlarmMetadata {}

/// Everything that touches AlarmKit.
@MainActor
enum AlarmClock {
    static var scheduledCount: Int? {
        try? AlarmManager.shared.alarms.count
    }

    static var permission: String {
        switch AlarmManager.shared.authorizationState {
        case .authorized: "allowed"
        case .denied: "NOT allowed"
        case .notDetermined: "not asked yet"
        @unknown default: "unknown"
        }
    }

    static func askPermission() async {
        guard AlarmManager.shared.authorizationState == .notDetermined else { return }
        do {
            _ = try await AlarmManager.shared.requestAuthorization()
            EventLog.write("permission", "alarms \(permission)")
        } catch {
            EventLog.write("error", "alarm permission: \(error)")
        }
    }

    static func schedule(_ id: UUID, at date: Date, stopNeedsUnlock: Bool) async throws {
        let alert = AlarmPresentation.Alert(
            title: "An hour is still open",
            secondaryButton: AlarmButton(text: "Answer", textColor: .white, systemImageName: "pencil"),
            secondaryButtonBehavior: .custom
        )
        let stop: any LiveActivityIntent = stopNeedsUnlock
            ? UnlockToStopIntent(alarmID: id.uuidString)
            : StopIntent(alarmID: id.uuidString)
        _ = try await AlarmManager.shared.schedule(id: id, configuration: .alarm(
            schedule: .fixed(date),
            attributes: AlarmAttributes<AlarmInfo>(presentation: .init(alert: alert), tintColor: .teal),
            stopIntent: stop,
            secondaryIntent: AnswerIntent(alarmID: id.uuidString)
        ))
    }

    static func cancel(_ id: UUID) {
        do {
            try AlarmManager.shared.cancel(id: id)
        } catch {
            // Seen on the iPhone once the alarm's time has passed. It may still be ringing.
            do {
                try AlarmManager.shared.stop(id: id)
                EventLog.write("stopped", "cancel refused, stop worked")
            } catch {
                EventLog.write("error", "cancel and stop refused: \(error)")
            }
        }
    }

    static func cancelAll() {
        for alarm in (try? AlarmManager.shared.alarms) ?? [] {
            cancel(alarm.id)
        }
    }

    /// Check 9: slice 02 plans the coming hours after every reply, usually from the background.
    static func probe() async {
        let id = UUID()
        do {
            try await schedule(id, at: .now.addingTimeInterval(86400), stopNeedsUnlock: false)
            EventLog.write("probe", "scheduled a new alarm")
            cancel(id)
        } catch {
            EventLog.write("probe", "FAILED: \(error)")
        }
    }

    /// Check 8: adds far-away alarms until iOS refuses, then removes them.
    static func fillUp(limit: Int = 500) async {
        let before = scheduledCount ?? 0
        let start = Date()
        var ids: [UUID] = []
        var outcome = "no refusal"
        while ids.count < limit {
            let id = UUID()
            do {
                let date = start.addingTimeInterval(30 * 86400 + Double(ids.count) * 3600)
                try await schedule(id, at: date, stopNeedsUnlock: false)
                ids.append(id)
            } catch {
                outcome = "refused: \(error)"
                break
            }
        }
        let seconds = Date().timeIntervalSince(start).formatted(.number.precision(.fractionLength(1)))
        EventLog.write("limit", "\(ids.count) added to \(before), \(outcome), \(seconds) s")
        ids.forEach(cancel)
    }

    /// Only runs while the app is alive, so it times the alarm when Pixie happens to be running.
    static func watch() async {
        var ringing: Set<UUID> = []
        for await alarms in AlarmManager.shared.alarmUpdates {
            let now = Set(alarms.filter { $0.state == .alerting }.map(\.id))
            for id in now.subtracting(ringing) {
                EventLog.write("ringing", Plan.lateness(of: id))
            }
            ringing = now
        }
    }
}

/// Runs when the alarm's own Stop button is tapped. Stopping is not an answer: the hour stays open.
struct StopIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Stop"
    static let isDiscoverable = false
    static let authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed

    @Parameter(title: "Alarm") var alarmID: String

    init() {}
    init(alarmID: String) {
        self.alarmID = alarmID
    }

    @MainActor func perform() async throws -> some IntentResult {
        Plan.alarmEnded(alarmID, how: "stopped")
        return .result()
    }
}

/// The same, but asks iOS to unlock first (check 7).
struct UnlockToStopIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Stop after unlocking"
    static let isDiscoverable = false
    static let authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    @Parameter(title: "Alarm") var alarmID: String

    init() {}
    init(alarmID: String) {
        self.alarmID = alarmID
    }

    @MainActor func perform() async throws -> some IntentResult {
        Plan.alarmEnded(alarmID, how: "stopped (unlock asked)")
        return .result()
    }
}

/// The alarm's second button. Opens the app, which asks the oldest open hour.
struct AnswerIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Answer"
    static let isDiscoverable = false
    static let supportedModes: IntentModes = .foreground(.immediate)
    static let authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    @Parameter(title: "Alarm") var alarmID: String

    init() {}
    init(alarmID: String) {
        self.alarmID = alarmID
    }

    @MainActor func perform() async throws -> some IntentResult {
        Plan.alarmEnded(alarmID, how: "answer tapped")
        // iOS keeps ringing after a custom button, so silence it here.
        if let id = UUID(uuidString: alarmID) { AlarmClock.cancel(id) }
        return .result()
    }
}
