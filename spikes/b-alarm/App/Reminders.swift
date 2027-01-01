import UserNotifications

/// The notification half of the chain, as S-A left it: one reply action, one stack per hour.
@MainActor
enum Reminders {
    private static let category = "hour"
    private static let most = 6

    static func registerCategory() {
        let log = UNTextInputNotificationAction(
            identifier: "log", title: "Log", options: [.authenticationRequired],
            textInputButtonTitle: "Log", textInputPlaceholder: "What did you do?"
        )
        UNUserNotificationCenter.current().setNotificationCategories([
            UNNotificationCategory(identifier: category, actions: [log], intentIdentifiers: []),
        ])
    }

    static func schedule(_ hour: Hour, count: Int, firstIn delay: TimeInterval) async {
        for index in 0 ..< count {
            let content = UNMutableNotificationContent()
            content.title = "What did you do from \(hour.title)?"
            content.body = index == 0 ? "Hold to reply." : "Still waiting (\(index) of \(count - 1))."
            content.sound = .default
            content.categoryIdentifier = category
            content.threadIdentifier = hour.id
            content.userInfo = ["hour": hour.id]
            let trigger = UNTimeIntervalNotificationTrigger(timeInterval: delay + Double(index) * 120, repeats: false)
            let request = UNNotificationRequest(identifier: "\(hour.id).\(index)", content: content, trigger: trigger)
            do {
                try await UNUserNotificationCenter.current().add(request)
            } catch {
                EventLog.write("error", "reminder: \(error)")
            }
        }
    }

    static func cancel(_ hourID: String) {
        let ids = (0 ..< most).map { "\(hourID).\($0)" }
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ids)
        UNUserNotificationCenter.current().removeDeliveredNotifications(withIdentifiers: ids)
    }

    static func cancelAll() {
        UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
        UNUserNotificationCenter.current().removeAllDeliveredNotifications()
    }
}
