import SwiftUI
import UserNotifications

/// Test bench, not a Pixie screen: plain on purpose.
struct ContentView: View {
    @Environment(\.scenePhase) private var phase
    @State private var events: [Event] = []
    @State private var fast = false
    @State private var status = "Checking…"
    @State private var counts = ""

    var body: some View {
        NavigationStack {
            List {
                Section("Now") {
                    Text(status).accessibilityIdentifier("status")
                    Text(counts).accessibilityIdentifier("counts")
                }
                Section("Start a chain (first one in 5 s)") {
                    Toggle("Fast: re-send every 20 s", isOn: $fast)
                    Button("Start with chips") { start(.chips) }
                    Button("Start with fallback actions") { start(.fallback) }
                    Button("Stop everything", role: .destructive) { Chain.cancelAll() }
                    Button("Clear the list", role: .destructive) {
                        EventLog.clear()
                        events = []
                    }
                }
                Section("What arrived") {
                    if events.isEmpty { Text("Nothing yet").foregroundStyle(.secondary) }
                    ForEach(events) { EventRow(event: $0) }
                }
            }
            .navigationTitle("Spike S-A")
        }
        .task {
            _ = try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge])
            await refresh()
        }
        .onChange(of: phase) { Task { await refresh() } }
        .onReceive(NotificationCenter.default.publisher(for: .eventsChanged)) { _ in Task { await refresh() } }
    }

    private func start(_ category: Chain.Category) {
        Task {
            await Chain.start(category, interval: fast ? 20 : 120)
            await refresh()
        }
    }

    private func refresh() async {
        let count = await Chain.recordDeliveries()
        counts = "Still to come \(count.pending) · in Notification Center \(count.delivered)"
        events = EventLog.read()
        let settings = await UNUserNotificationCenter.current().notificationSettings()
        let allowed = settings.authorizationStatus == .authorized
        let sensitive = switch settings.timeSensitiveSetting {
        case .enabled: "on"
        case .disabled: "off"
        default: "not supported"
        }
        status = "Notifications \(allowed ? "allowed" : "NOT allowed") · Time Sensitive \(sensitive)"
    }
}

private struct EventRow: View {
    let event: Event

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(headline).font(.headline)
            Text(details).font(.footnote).foregroundStyle(.secondary)
        }
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("event.\(event.kind)")
    }

    private var headline: String {
        guard let text = event.text else { return event.kind }
        return "\(text) · \(event.minutes.map { "\($0) min" } ?? "no time")"
    }

    private var details: String {
        [
            event.at.formatted(date: .omitted, time: .standard),
            event.slot.map { "slot \($0.formatted(date: .omitted, time: .shortened))" },
            event.detail,
            event.appState,
        ]
        .compactMap(\.self).filter { !$0.isEmpty }.joined(separator: " · ")
    }
}
