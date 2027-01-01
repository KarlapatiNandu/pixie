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

/// An alarm covers one hour, or three for a catch-up alarm.
struct PlannedAlarm: Codable {
    var id = UUID()
    var due: Date
    var hours: [String]
}

/// The open hours and the alarms that cover them. Kept in UserDefaults, which can be read while the phone is locked.
@MainActor
enum Plan {
    private struct Saved: Codable {
        var hours: [Hour] = []
        var alarms: [PlannedAlarm] = []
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

    /// - Parameter reminders: how many reminders each hour gets; 0 means the alarm is on its own.
    static func start(hours count: Int, reminders: Int, alarmIn delay: TimeInterval, stopNeedsUnlock: Bool) async {
        await stopEverything()
        let now = Date()
        let thisHour = Calendar.current.dateInterval(of: .hour, for: now)?.start ?? now
        let hours = (0 ..< count).reversed().map { Hour(slot: thisHour.addingTimeInterval(Double($0) * -3600)) }
        let alarm = PlannedAlarm(due: now.addingTimeInterval(delay), hours: hours.map(\.id))
        saved = Saved(hours: hours, alarms: [alarm])
        do {
            try await AlarmClock.schedule(alarm.id, at: alarm.due, stopNeedsUnlock: stopNeedsUnlock)
            EventLog.write(
                "start",
                "\(count) h, \(reminders) reminders, alarm in \(Int(delay)) s\(stopNeedsUnlock ? ", stop needs unlock" : "")"
            )
        } catch {
            EventLog.write("error", "schedule: \(error)")
        }
        for (index, hour) in hours.enumerated() {
            await Reminders.schedule(hour, count: reminders, firstIn: 5 + Double(index) * 4)
        }
    }

    /// Closes the hour, then cancels every alarm that has no open hour left.
    static func answer(_ hourID: String, text: String, from source: String) {
        var plan = saved
        guard let index = plan.hours.firstIndex(where: { $0.id == hourID }) else {
            EventLog.write("reply", "\(source), hour no longer known", text: text)
            return
        }
        plan.hours[index].answered = true
        let open = Set(plan.hours.filter { !$0.answered }.map(\.id))
        let finished = plan.alarms.filter { open.isDisjoint(with: $0.hours) }
        plan.alarms.removeAll { open.isDisjoint(with: $0.hours) }
        saved = plan

        Reminders.cancel(hourID)
        finished.forEach { AlarmClock.cancel($0.id) }
        let left = AlarmClock.scheduledCount.map(String.init) ?? "?"
        EventLog.write(
            "reply", "\(source), open hours \(open.count), alarms left \(left)",
            text: text, slot: plan.hours[index].slot
        )
    }

    /// The alarm stopped ringing. No hour is closed by this.
    static func alarmEnded(_ id: String, how: String) {
        let late = UUID(uuidString: id).map(lateness) ?? ""
        EventLog.write("alarm", "\(how), open hours \(openHours.count), \(late)")
        saved.alarms.removeAll { $0.id.uuidString == id }
    }

    static func lateness(of id: UUID) -> String {
        guard let due = saved.alarms.first(where: { $0.id == id })?.due else { return "unknown alarm" }
        return "\(Date().timeIntervalSince(due).formatted(.number.precision(.fractionLength(1)))) s after its time"
    }

    static func stopEverything() async {
        Reminders.cancelAll()
        AlarmClock.cancelAll()
        saved = Saved()
        NotificationCenter.default.post(name: .eventsChanged, object: nil)
    }
}
