import Testing
@testable import PixieKit

struct ScoreRoleTests {
    @Test func onlyProductiveCountsAsWork() {
        let working = ScoreRole.allCases.filter(\.countsAsWork)
        #expect(working == [.productive])
    }

    @Test func neutralIsNeverJudged() {
        #expect(!ScoreRole.neutral.isJudged)
        #expect(ScoreRole.allCases.filter { !$0.isJudged } == [.neutral])
    }

    @Test func rawValuesAreStableForStorage() {
        // Raw values are persisted; renaming a case must be a deliberate migration.
        #expect(ScoreRole.allCases.map(\.rawValue) == ["productive", "restorative", "neutral", "wasteful"])
    }
}
