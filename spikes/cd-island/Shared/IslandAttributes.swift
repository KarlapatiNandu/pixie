import ActivityKit
import Foundation

/// Everything the island shows travels inside the activity, so it works without App Groups.
struct IslandAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        var mood: String
        var openHour: String
        var task: String
        var lastLog: Date
        /// Goes up with every update. The App Group holds the same number (check 13).
        var number: Int
    }

    /// Who started it: "now", "scheduled", "reply", "button", "06:00", "14:00".
    var label: String
    var start: Date
}
