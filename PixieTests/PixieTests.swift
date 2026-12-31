import PixieKit
import Testing

struct PixieTests {
    @Test func appLinksPixieKit() {
        #expect(!PixieKit.version.isEmpty)
    }
}
