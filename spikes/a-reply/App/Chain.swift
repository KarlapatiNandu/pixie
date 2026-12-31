import Foundation
import UserNotifications

/// One hour's reminder chain: the first notification plus five re-sends.
enum Chain {
    enum Category: String {
        case chips = "hour.chips"
        case fallback = "hour.fallback"
    }

    static let resends = 5

    static func registerCategories() {
        let chips = UNNotificationCategory(
            identifier: Category.chips.rawValue,
            actions: [logAction("log", "Log")],
            intentIdentifiers: []
        )
        let fallback = UNNotificationCategory(
            identifier: Category.fallback.rawValue,
            actions: [
                logAction("log", "Log"),
                logAction("log.15", "Log 15m"),
                logAction("log.30", "Log 30m"),
                logAction("log.60", "Log full hour"),
            ],
            intentIdentifiers: []
        )
        UNUserNotificationCenter.current().setNotificationCategories([chips, fallback])
    }

    static func start(_ category: Category, interval: TimeInterval, firstIn delay: TimeInterval = 5) async {
        let center = UNUserNotificationCenter.current()
        let chainID = UUID().uuidString
        let now = Date()
        let slot = Calendar.current.dateInterval(of: .hour, for: now)?.start ?? now
        EventLog.write(.init(kind: "chain", detail: "\(category.rawValue) every \(Int(interval)) s", chain: chainID))

        for index in 0 ... resends {
            let due = delay + Double(index) * interval
            let content = UNMutableNotificationContent()
            content.title = index == 0 ? "What did you do this hour?" : "Still waiting (\(index) of \(resends))"
            content.body = "Hold to reply."
            content.sound = .default
            content.interruptionLevel = .timeSensitive
            content.categoryIdentifier = category.rawValue
            content.threadIdentifier = chainID
            content.userInfo = [
                "chain": chainID,
                "slot": slot.timeIntervalSince1970,
                "due": now.addingTimeInterval(due).timeIntervalSince1970,
            ]
            let request = UNNotificationRequest(
                identifier: "\(chainID).\(index)",
                content: content,
                trigger: UNTimeIntervalNotificationTrigger(timeInterval: due, repeats: false)
            )
            do {
                try await center.add(request)
            } catch {
                EventLog.write(.init(kind: "error", detail: "schedule: \(error.localizedDescription)", chain: chainID))
            }
        }
    }

    /// Removes what is still coming and what is already sitting in Notification Center.
    static func cancel(_ chainID: String) {
        let ids = (0 ... resends).map { "\(chainID).\($0)" }
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers: ids)
        center.removeDeliveredNotifications(withIdentifiers: ids)
    }

    /// Notes how late each reminder that is still in Notification Center arrived. Returns "waiting / shown" counts.
    static func recordDeliveries() async -> (pending: Int, delivered: Int) {
        let center = UNUserNotificationCenter.current()
        let delivered = await center.deliveredNotifications()
        let known = Set(EventLog.read().filter { $0.kind == "delivered" }.map(\.chain))
        for item in delivered where !known.contains(item.request.identifier) {
            guard let due = item.request.content.userInfo["due"] as? Double else { continue }
            let late = item.date.timeIntervalSince1970 - due
            let number = item.request.identifier.split(separator: ".").last ?? "?"
            EventLog.write(.init(
                kind: "delivered",
                detail: "#\(number), \(late.formatted(.number.precision(.fractionLength(1)))) s late",
                chain: item.request.identifier
            ))
        }
        return await (center.pendingNotificationRequests().count, delivered.count)
    }

    static func cancelAll() {
        let center = UNUserNotificationCenter.current()
        center.removeAllPendingNotificationRequests()
        center.removeAllDeliveredNotifications()
    }

    private static func logAction(_ id: String, _ title: String) -> UNNotificationAction {
        UNTextInputNotificationAction(
            identifier: id,
            title: title,
            options: [],
            textInputButtonTitle: "Log",
            textInputPlaceholder: "What did you do?"
        )
    }
}
