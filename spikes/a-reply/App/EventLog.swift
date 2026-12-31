import Foundation

struct Event: Codable, Identifiable {
    var id = UUID()
    var at = Date()
    var kind: String
    var detail = ""
    var chain = ""
    var text: String?
    var minutes: Int?
    var slot: Date?
    var appState: String?
}

/// Append-only log in Documents, so it survives a relaunch and can be copied off the phone.
enum EventLog {
    static var url: URL {
        URL.documentsDirectory.appending(path: "events.jsonl")
    }

    static func write(_ event: Event) {
        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        guard var line = try? encoder.encode(event) else { return }
        line.append(0x0A)
        if let handle = try? FileHandle(forWritingTo: url) {
            defer { try? handle.close() }
            _ = try? handle.seekToEnd()
            try? handle.write(contentsOf: line)
        } else {
            // A reply can arrive while the phone is locked, so the file must stay writable then.
            try? line.write(to: url, options: .noFileProtection)
        }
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
}
