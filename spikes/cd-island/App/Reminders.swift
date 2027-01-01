import UserNotifications

/// One reminder with one reply action, as S-A and S-B left it.
@MainActor
enum Reminders {
    private static let category = "hour"

    static func registerCategory() {
        let log = UNTextInputNotificationAction(
            identifier: "log", title: "Log", options: [.authenticationRequired],
            textInputButtonTitle: "Log", textInputPlaceholder: "What did you do?"
        )
        UNUserNotificationCenter.current().setNotificationCategories([
            UNNotificationCategory(identifier: category, actions: [log], intentIdentifiers: []),
        ])
    }

    static func schedule(_ hour: Hour, in delay: TimeInterval) async {
        let content = UNMutableNotificationContent()
        content.title = "What did you do from \(hour.title)?"
        content.body = "Hold to reply."
        content.sound = .default
        content.categoryIdentifier = category
        content.userInfo = ["hour": hour.id]
        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: delay, repeats: false)
        do {
            try await UNUserNotificationCenter.current()
                .add(UNNotificationRequest(identifier: hour.id, content: content, trigger: trigger))
        } catch {
            EventLog.write("error", "reminder: \(error)")
        }
    }

    static func cancel(_ hourID: String) {
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: [hourID])
        UNUserNotificationCenter.current().removeDeliveredNotifications(withIdentifiers: [hourID])
    }

    static func cancelAll() {
        UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
        UNUserNotificationCenter.current().removeAllDeliveredNotifications()
    }
}
