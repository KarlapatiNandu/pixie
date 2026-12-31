import Foundation
import Security

/// Hands the chosen minutes from the extension to the app through a shared Keychain group.
/// Both targets list the same group first in their entitlements, so it is the default for new items.
enum ChipStore {
    static func save(_ minutes: Int?, chain: String) -> OSStatus {
        SecItemDelete(query(chain) as CFDictionary)
        guard let minutes else { return errSecSuccess }
        var item = query(chain)
        item[kSecValueData] = Data(String(minutes).utf8)
        // Readable while the phone is locked, as long as it was unlocked once since the last restart.
        item[kSecAttrAccessible] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        return SecItemAdd(item as CFDictionary, nil)
    }

    static func take(chain: String) -> Int? {
        var item = query(chain)
        item[kSecReturnData] = true
        var result: CFTypeRef?
        guard SecItemCopyMatching(item as CFDictionary, &result) == errSecSuccess,
              let data = result as? Data else { return nil }
        SecItemDelete(query(chain) as CFDictionary)
        return Int(String(bytes: data, encoding: .utf8) ?? "")
    }

    private static func query(_ chain: String) -> [CFString: Any] {
        [kSecClass: kSecClassGenericPassword, kSecAttrService: "spike.chip", kSecAttrAccount: chain]
    }
}
