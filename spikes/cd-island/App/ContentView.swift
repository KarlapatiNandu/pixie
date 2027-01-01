import ActivityKit
import SwiftUI
import UserNotifications

/// Test bench, not a Pixie screen: plain on purpose.
struct ContentView: View {
    @Environment(\.scenePhase) private var phase
    @State private var events: [Event] = []
    @State private var openHours: [Hour] = []
    @State private var status = "Checking…"
    @State private var islands = ""
    @State private var answer = ""
    @State private var fromBackground = Plan.scheduleFromBackground
    @State private var replace = Plan.replaceScheduled
    @State private var busy = false
    @FocusState private var typing: Bool

    var body: some View {
        NavigationStack {
            List {
                if let hour = openHours.first { question(hour) }
                Section("Now") {
                    Text(status).accessibilityIdentifier("status")
                    Text("Islands: \(islands)").accessibilityIdentifier("islands")
                    Text("App Group: \(SharedNumber.isAvailable ? "works" : "NOT available")")
                        .accessibilityIdentifier("group")
                }
                Section("Start a test") {
                    Button("Start now") { run { fresh(); Island.start("now") } }
                    Button("Start in 2 min, silent") { run { fresh(); soon(silent: true) } }
                    Button("Start in 2 min, sound") { run { fresh(); soon(silent: false) } }
                    Button("Remind me in 10 s") { run { await remind() } }
                    Toggle("Check 5: replace scheduled islands", isOn: $replace)
                        .onChange(of: replace) { Plan.replaceScheduled = replace }
                    Toggle("Check 6: schedule from the background", isOn: $fromBackground)
                        .onChange(of: fromBackground) { Plan.scheduleFromBackground = fromBackground }
                    Button(busy ? "Working…" : "Find the limits") { run { await Island.findLimits() } }
                    Button("Real day (06:00 and 14:00)") { run { await Plan.realDay() } }
                }
                .disabled(busy)
                Section {
                    Button("Stop everything", role: .destructive) { run { await Plan.stopEverything() } }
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
            .navigationTitle("Spike S-C + S-D")
            .navigationBarTitleDisplayMode(.inline)
        }
        .task {
            _ = try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])
            await refresh()
        }
        .onOpenURL { _ in
            EventLog.write("opened", "from the island, asking \(Plan.openHours.first?.title ?? "nothing")")
            Task {
                await refresh()
                // The field has to be on screen before it can take the keyboard.
                try? await Task.sleep(for: .milliseconds(300))
                typing = true
            }
        }
        .onChange(of: phase) { Task { await refresh() } }
        .onReceive(NotificationCenter.default.publisher(for: .eventsChanged)) { _ in Task { await refresh() } }
    }

    private func question(_ hour: Hour) -> some View {
        Section("Oldest open hour (\(openHours.count) open)") {
            Text(hour.title).font(.title2.bold()).accessibilityIdentifier("question")
            TextField("What did you do?", text: $answer).focused($typing).accessibilityIdentifier("answer")
            Button("Log") {
                let text = answer
                answer = ""
                run { await Plan.answer(hour.id, text: text, from: "app") }
            }
            .disabled(answer.isEmpty)
        }
    }

    /// Keeps the open hours if a test is already running, so islands can be combined.
    private func fresh() {
        if Plan.openHours.isEmpty { Plan.reset(lateAfter: 180) }
    }

    private func soon(silent: Bool) {
        Island.start("scheduled", at: .now.addingTimeInterval(120), silent: silent)
    }

    private func remind() async {
        fresh()
        guard let hour = Plan.openHours.first else { return }
        await Reminders.schedule(hour, in: 10)
    }

    private func run(_ work: @escaping @MainActor () async -> Void) {
        busy = true
        Task {
            await work()
            busy = false
            await refresh()
        }
    }

    private func refresh() async {
        events = EventLog.read()
        openHours = Plan.openHours
        islands = Island.summary
        let allowed = await UNUserNotificationCenter.current().notificationSettings().authorizationStatus == .authorized
        let live = ActivityAuthorizationInfo().areActivitiesEnabled
        status = "Notifications \(allowed ? "allowed" : "NOT allowed") · Live Activities \(live ? "allowed" : "NOT allowed")"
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
