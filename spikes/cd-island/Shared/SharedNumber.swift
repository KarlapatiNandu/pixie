import Foundation

/// One number in the App Group: written by the app, read by the extension (check 13).
enum SharedNumber {
    private static let group = "group.pixie.SpikeIsland"
    private static var store: UserDefaults? {
        // Without the entitlement iOS gives no container. UserDefaults alone would seem to work, but share nothing.
        guard FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group) != nil else { return nil }
        return UserDefaults(suiteName: group)
    }

    static var isAvailable: Bool {
        store != nil
    }

    static var value: Int? {
        get { store?.object(forKey: "number") as? Int }
        set { store?.set(newValue, forKey: "number") }
    }
}
