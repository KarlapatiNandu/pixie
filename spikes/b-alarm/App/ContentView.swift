import SwiftUI
import UserNotifications

/// Test bench, not a Pixie screen: plain on purpose.
struct ContentView: View {
    @Environment(\.scenePhase) private var phase
    @State private var events: [Event] = []
    @State private var openHours: [Hour] = []
    @State private var status = "Checking…"
    @State private var counts = ""
    @State private var delay = 60
    @State private var stopNeedsUnlock = false
    @State private var answer = ""
    @State private var filling = false

    var body: some View {
        NavigationStack {
            List {
                if let hour = openHours.first { question(hour) }
                Section("Now") {
                    Text(status).accessibilityIdentifier("status")
                    Text(counts).accessibilityIdentifier("counts")
                }
                Section("Start a test") {
                    Picker("Alarm after", selection: $delay) {
                        Text("20 s").tag(20)
                        Text("1 min").tag(60)
                        Text("3 min").tag(180)
                        Text("10 min").tag(600)
                    }
                    .pickerStyle(.segmented)
                    Toggle("Stop needs unlock", isOn: $stopNeedsUnlock)
                    Button("Alarm only") { start(hours: 1, reminders: 0) }
                    Button("Reminder, then alarm") { start(hours: 1, reminders: delay == 600 ? 6 : 1) }
                    Button("Three hours, one alarm") { start(hours: 3, reminders: 1) }
                    Button(filling ? "Filling up…" : "Fill up with alarms") { fillUp() }.disabled(filling)
                }
                Section {
                    Button("Stop everything", role: .destructive) { Task { await Plan.stopEverything() } }
                    Button("Clear the list", role: .destructive) {
                        EventLog.clear()
                        events = []
                    }
                }
                Section("What happened") {
                    if events.isEmpty { Text("Nothing yet").foregroundStyle(.secondary) }
                    ForEach(events) { EventRow(event: $0) }
                }
            }
            .navigationTitle("Spike S-B")
            .navigationBarTitleDisplayMode(.inline)
        }
        .task {
            _ = try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])
            await AlarmClock.askPermission()
            await refresh()
        }
        .onChange(of: phase) { Task { await refresh() } }
        .onReceive(NotificationCenter.default.publisher(for: .eventsChanged)) { _ in Task { await refresh() } }
    }

    private func question(_ hour: Hour) -> some View {
        Section("Oldest open hour (\(openHours.count) open)") {
            Text(hour.title).font(.title2.bold()).accessibilityIdentifier("question")
            TextField("What did you do?", text: $answer).accessibilityIdentifier("answer")
            Button("Log") {
                Plan.answer(hour.id, text: answer, from: "app")
                answer = ""
            }
            .disabled(answer.isEmpty)
        }
    }

    private func start(hours: Int, reminders: Int) {
        Task {
            await Plan.start(
                hours: hours, reminders: reminders,
                alarmIn: TimeInterval(delay), stopNeedsUnlock: stopNeedsUnlock
            )
            await refresh()
        }
    }

    private func fillUp() {
        filling = true
        Task {
            await AlarmClock.fillUp()
            filling = false
        }
    }

    private func refresh() async {
        events = EventLog.read()
        openHours = Plan.openHours
        let center = UNUserNotificationCenter.current()
        let pending = await center.pendingNotificationRequests().count
        counts = "Alarms \(AlarmClock.scheduledCount.map(String.init) ?? "?") · reminders to come \(pending)"
        let allowed = await center.notificationSettings().authorizationStatus == .authorized
        status = "Notifications \(allowed ? "allowed" : "NOT allowed") · Alarms \(AlarmClock.permission)"
    }
}

private struct EventRow: View {
    let event: Event

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text([event.kind, event.text].compactMap(\.self).joined(separator: " · ")).font(.headline)
            Text(details).font(.footnote).foregroundStyle(.secondary)
        }
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("event.\(event.kind)")
    }

    private var details: String {
        [
            event.at.formatted(date: .omitted, time: .standard),
            event.slot.map { "slot \($0.formatted(date: .omitted, time: .shortened))" },
            event.detail,
            event.appState,
            event.locked == true ? "locked" : nil,
        ]
        .compactMap(\.self).filter { !$0.isEmpty }.joined(separator: " · ")
    }
}
