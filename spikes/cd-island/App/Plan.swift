import Foundation

struct Hour: Codable, Identifiable {
    var id = UUID().uuidString
    var slot: Date
    var answered = false

    var title: String {
        let end = slot.addingTimeInterval(3600)
        return "\(slot.formatted(date: .omitted, time: .shortened)) to \(end.formatted(date: .omitted, time: .shortened))"
    }
}

/// What the island shows. Kept in UserDefaults, which can be read while the phone is locked.
@MainActor
enum Plan {
    private struct Saved: Codable {
        var hours: [Hour] = []
        var task = "nothing yet"
        var lastLog = Date.now
        var number = 0
        var lateAfter: TimeInterval = 180
        var scheduleFromBackground = false
        var replaceScheduled = false
    }

    private static var saved: Saved {
        get {
            guard let data = UserDefaults.standard.data(forKey: "plan") else { return Saved() }
            return (try? JSONDecoder().decode(Saved.self, from: data)) ?? Saved()
        }
        set { UserDefaults.standard.set(try? JSONEncoder().encode(newValue), forKey: "plan") }
    }

    /// Oldest first.
    static var openHours: [Hour] {
        saved.hours.filter { !$0.answered }.sorted { $0.slot < $1.slot }
    }

    static var lateAfter: TimeInterval {
        saved.lateAfter
    }

    /// The "check 6" switch.
    static var scheduleFromBackground: Bool {
        get { saved.scheduleFromBackground }
        set { saved.scheduleFromBackground = newValue }
    }

    /// The "check 5" switch. In the simulator iOS ignores updates to an island that hasn't started.
    static var replaceScheduled: Bool {
        get { saved.replaceScheduled }
        set { saved.replaceScheduled = newValue }
    }

    static var state: IslandAttributes.ContentState {
        let open = openHours
        return .init(
            mood: open.isEmpty ? "HAPPY" : "\(open.count) OPEN", openHour: open.first?.title ?? "none",
            task: saved.task, lastLog: saved.lastLog, number: saved.number
        )
    }

    static func nextNumber() -> Int {
        saved.number += 1
        return saved.number
    }

    /// Six open hours, so a round of checks doesn't run out of questions.
    static func reset(lateAfter: TimeInterval) {
        let now = Date()
        let thisHour = Calendar.current.dateInterval(of: .hour, for: now)?.start ?? now
        var fresh = Saved()
        fresh.hours = (1 ... 6).map { Hour(slot: thisHour.addingTimeInterval(Double($0) * -3600)) }
        fresh.number = saved.number
        fresh.lateAfter = lateAfter
        fresh.scheduleFromBackground = saved.scheduleFromBackground
        fresh.replaceScheduled = saved.replaceScheduled
        saved = fresh
        SharedNumber.value = fresh.number
    }

    static func answer(_ hourID: String, text: String, from source: String) async {
        guard let index = saved.hours.firstIndex(where: { $0.id == hourID }) else {
            EventLog.write("reply", "\(source), hour no longer known", text: text)
            return
        }
        saved.hours[index].answered = true
        saved.task = text
        saved.lastLog = .now
        Reminders.cancel(hourID)
        EventLog.write("reply", "\(source), open hours \(openHours.count)", text: text, slot: saved.hours[index].slot)
        await changed(by: source == "notification" ? "reply" : "app")
    }

    /// The island's button: carries on with the same task and closes the oldest hour.
    static func stillOnIt() async {
        if let oldest = openHours.first, let index = saved.hours.firstIndex(where: { $0.id == oldest.id }) {
            saved.hours[index].answered = true
        }
        saved.lastLog = .now
        EventLog.write("button", "still on it, open hours \(openHours.count)")
        await changed(by: "button")
    }

    private static func changed(by route: String) async {
        await Island.updateAll()
        if scheduleFromBackground, route != "app" {
            Island.start(route, at: .now.addingTimeInterval(120), silent: false)
        }
    }

    /// Check 12: the next 06:00, and the 14:00 that follows it.
    static func realDay() async {
        await stopEverything()
        reset(lateAfter: 3600)
        let calendar = Calendar.current
        guard let morning = calendar.nextDate(
                  after: .now,
                  matching: DateComponents(hour: 6),
                  matchingPolicy: .nextTime
              ),
              let afternoon = calendar.nextDate(
                  after: morning,
                  matching: DateComponents(hour: 14),
                  matchingPolicy: .nextTime
              )
        else { return }
        Island.start("06:00", at: morning)
        Island.start("14:00", at: afternoon)
    }

    static func stopEverything() async {
        Reminders.cancelAll()
        await Island.stopEverything()
        saved.hours = []
        NotificationCenter.default.post(name: .eventsChanged, object: nil)
    }
}
