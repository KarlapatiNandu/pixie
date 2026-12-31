import SwiftUI
import UIKit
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
        // The delegate must be set before launch ends, or a reply that starts the app is lost.
        UNUserNotificationCenter.current().delegate = self
        Chain.registerCategories()
        EventLog.write(.init(kind: "launch", appState: Self.name(application.applicationState)))
        return true
    }

    /// Completion-handler versions: iOS calls these on the main thread and wants the handler called there too.
    nonisolated func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification,
        withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
    ) {
        completionHandler([.banner, .list, .sound])
    }

    nonisolated func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse,
        withCompletionHandler completionHandler: @escaping () -> Void
    ) {
        let info = response.notification.request.content.userInfo
        let chain = info["chain"] as? String ?? ""
        let slot = (info["slot"] as? Double).map(Date.init(timeIntervalSince1970:))
        let action = response.actionIdentifier
        let text = (response as? UNTextInputNotificationResponse)?.userText
        MainActor.assumeIsolated {
            EventLog.write(.init(
                kind: text == nil ? "opened" : "reply",
                detail: action,
                chain: chain,
                text: text,
                minutes: ChipStore.take(chain: chain) ?? Self.minutes(from: action),
                slot: slot,
                appState: Self.name(UIApplication.shared.applicationState)
            ))
            if text != nil { Chain.cancel(chain) }
            NotificationCenter.default.post(name: .eventsChanged, object: nil)
        }
        completionHandler()
    }

    /// "log.30" → 30, "log" → nil (unspecified).
    static func minutes(from action: String) -> Int? {
        guard action.hasPrefix("log.") else { return nil }
        return Int(action.dropFirst(4))
    }

    private static func name(_ state: UIApplication.State) -> String {
        switch state {
        case .active: "active"
        case .inactive: "inactive"
        case .background: "background"
        @unknown default: "unknown"
        }
    }
}

extension Notification.Name {
    static let eventsChanged = Notification.Name("eventsChanged")
}
