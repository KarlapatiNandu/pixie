/// How a bucket's time counts toward the day. See ADR 0002.
///
/// Buckets are dynamic (the analyzer may create new ones), but every bucket
/// carries exactly one score role. The rule engine reads only the role, never
/// the bucket's name, so adding buckets never breaks the stats.
public enum ScoreRole: String, Codable, CaseIterable, Sendable {
    /// Useful work. Counts toward worked time.
    case productive
    /// Breaks. Fine after enough productive time, slacking when excessive.
    case restorative
    /// Meals, commute, hygiene, sleep. Never judged.
    case neutral
    /// Time wasted. Counts against the day.
    case wasteful

    /// Whether time in this role counts as work on the calendar and in reports.
    public var countsAsWork: Bool { self == .productive }

    /// Whether the rule engine may judge this time (re-score it, comment on it).
    public var isJudged: Bool { self != .neutral }
}
