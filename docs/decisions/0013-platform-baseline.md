# 0013. Platform baseline: iPhone only, iOS 26.0, Swift 6

- **Impact:** 🔴 Foundational
- **Status:** Accepted
- **Date:** 2026-12-31

## Context
The Xcode template targeted iPhone, iPad and Vision Pro, with Swift 5 mode and iOS 26.5. The features rely on
iOS 26 APIs (Foundation Models, AlarmKit, scheduled Live Activities).

## Decision
`TARGETED_DEVICE_FAMILY = 1`, `SUPPORTED_PLATFORMS = iphoneos iphonesimulator`, `IPHONEOS_DEPLOYMENT_TARGET = 26.0`,
`SWIFT_VERSION = 6.0`, portrait only, light-content status bar. A shared `Pixie` scheme is committed.

## Consequences
- Strict concurrency from the start: fewer data races, but more `Sendable` work.
- 26.0 rather than 26.5 so any iOS 26 device can run it.

## Alternatives considered
- **Keep the universal target**: iPad/visionOS layouts are untested work nobody needs yet.
