import UIKit

struct Event: Codable, Identifiable {
    var id = UUID()
    var at = Date()
    var kind: String
    var detail = ""
    var text: String?
    var slot: Date?
    var appState: String?
    var locked: Bool?
}

/// Append-only log in Documents, so it survives a relaunch and can be copied off the phone.
@MainActor
enum EventLog {
    private static var url: URL {
        URL.documentsDirectory.appending(path: "events.jsonl")
    }

    static func write(_ kind: String, _ detail: String = "", text: String? = nil, slot: Date? = nil) {
        let app = UIApplication.shared
        let event = Event(
            kind: kind, detail: detail, text: text, slot: slot,
            appState: name(app.applicationState), locked: !app.isProtectedDataAvailable
        )
        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        guard var line = try? encoder.encode(event) else { return }
        line.append(0x0A)
        if let handle = try? FileHandle(forWritingTo: url) {
            defer { try? handle.close() }
            _ = try? handle.seekToEnd()
            try? handle.write(contentsOf: line)
        } else {
            // Stop can be tapped while the phone is locked, so the file must stay writable then.
            try? line.write(to: url, options: .noFileProtection)
        }
        NotificationCenter.default.post(name: .eventsChanged, object: nil)
    }

    static func read() -> [Event] {
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        guard let data = try? Data(contentsOf: url) else { return [] }
        return data.split(separator: 0x0A).compactMap { try? decoder.decode(Event.self, from: $0) }.reversed()
    }

    static func clear() {
        try? FileManager.default.removeItem(at: url)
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
