import SwiftUI

/// Design tokens. Views reference these, never literal colors or numbers (AGENTS.md → UI rules).
///
/// Placeholder set for Phase 0. Phase 1 replaces this file with one generated from
/// `docs/design/tokens.json` by `scripts/gen-tokens.mjs`; keep names stable when that happens.
enum Tokens {
    /// 4/8-pt spacing grid.
    enum Space {
        static let xs: CGFloat = 4
        static let sm: CGFloat = 8
        static let md: CGFloat = 16
        static let lg: CGFloat = 24
    }

    /// Dark-first surfaces (ADR 0010).
    enum Palette {
        static let background = Color.black
    }
}
