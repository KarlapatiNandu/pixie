# 0006. Core logic in a local Swift package, PixieKit

- **Impact:** 🔴 Foundational
- **Status:** Accepted
- **Date:** 2026-12-31

## Context
A Mac app may come later. Logic must be fast to test (no simulator) and kept out of views.

## Decision
`PixieKit/` is a local SwiftPM package (tools 6.2, iOS 26 + macOS 26) linked into the app target. Modules
grow as folders: Models, Analyzer, RuleEngine, Scheduling, TauntBank, Sync. Tests use Swift Testing and run
with `swift test --package-path PixieKit` on the Mac.

## Consequences
- Logic tests run in seconds without a simulator.
- Anything UIKit/ActivityKit-specific stays in the app or widget target behind protocols.
- `public` API surface must be deliberate.

## Alternatives considered
- **Everything in the app target**: slower tests, harder to share with a Mac app.
- **Multiple packages now**: premature; split later if build times demand it.
