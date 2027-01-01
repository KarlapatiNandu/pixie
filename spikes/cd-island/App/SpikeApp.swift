import SwiftUI
import UserNotifications

@main
struct SpikeApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) private var delegate

    var body: some Scene {
        WindowGroup {
            ContentView().preferredColorScheme(.dark)
        }
    }
}

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        // Both must be set before launch ends, or the reply or tap that starts the app is lost.
        UNUserNotificationCenter.current().delegate = self
        StillOnItIntent.handler = { await Plan.stillOnIt() }
        Reminders.registerCategory()
        EventLog.write("launch", "islands: \(Island.summary)")
        Island.watchAll()
        Task { await Island.cleanUp() }
        return true
    }

    nonisolated func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification,
        withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
    ) {
        completionHandler([.banner, .list, .sound])
    }

    /// Completion-handler version: iOS calls it on the main thread and wants the handler called there too.
    nonisolated func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse,
        withCompletionHandler completionHandler: @escaping () -> Void
    ) {
        let hour = response.notification.request.content.userInfo["hour"] as? String ?? ""
        let text = (response as? UNTextInputNotificationResponse)?.userText
        nonisolated(unsafe) let done = completionHandler
        MainActor.assumeIsolated {
            guard let text else {
                EventLog.write("opened", "from a reminder")
                done()
                return
            }
            Task {
                // iOS may suspend the app as soon as `done` is called, so the island goes first.
                await Plan.answer(hour, text: text, from: "notification")
                done()
            }
        }
    }
}
