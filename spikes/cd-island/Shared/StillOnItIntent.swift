import AppIntents

/// The island's button. iOS runs it in the app's process, but the extension needs the type to draw the button,
/// so the work itself is a handler that the app sets at launch.
struct StillOnItIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Still on it"
    static let isDiscoverable = false
    static let authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    @MainActor static var handler: (@MainActor () async -> Void)?

    @MainActor func perform() async throws -> some IntentResult {
        await Self.handler?()
        return .result()
    }
}
