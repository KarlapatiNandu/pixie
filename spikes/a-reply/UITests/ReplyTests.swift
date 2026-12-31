import XCTest

/// Drives the simulator's own notification screen. Finds our bugs early; only the iPhone decides the spike.
final class ReplyTests: XCTestCase {
    private let app = XCUIApplication()
    private let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() {
        continueAfterFailure = false
        app.launch()
        let allowed = app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'Notifications allowed'"))
            .firstMatch
        if !allowed.waitForExistence(timeout: 1) { springboard.buttons["Allow"].tap() }
    }

    override func tearDown() {
        app.activate()
        app.buttons["Stop everything"].tap()
    }

    func testNoTime() {
        openReminder("Start with chips")
        send("plain reply")
        expectReply("plain reply · no time", action: "log")
    }

    func testChipThenLog() {
        openReminder("Start with chips")
        tapChip("30m")
        shot("chip-selected")
        send("chip first")
        expectReply("chip first · 30 min", action: "log")
    }

    func testLogThenChip() {
        openReminder("Start with chips")
        type("log first")
        shot("keyboard-before-chip")
        tapChip("45m")
        shot("keyboard-after-chip")
        submit()
        expectReply("log first · 45 min", action: "log")
    }

    func testCustom() {
        openReminder("Start with chips")
        tapChip("Custom")
        let plus = springboard.descendants(matching: .any)["step.5"].firstMatch
        XCTAssertTrue(plus.waitForExistence(timeout: 5))
        plus.tap()
        shot("custom")
        send("custom time")
        expectReply("custom time · 25 min", action: "log")
    }

    func testFallback() {
        openReminder("Start with fallback actions")
        shot("fallback")
        springboard.buttons["Log 15m"].firstMatch.tap()
        shot("fallback-keyboard")
        send("fallback")
        expectReply("fallback · 15 min", action: "log.15")
    }

    func testReplyStopsResends() {
        openReminder("Start with chips", fast: true, onResend: true)
        send("second one")
        expectReply("second one · no time", action: "log")
        let counts = app.staticTexts["counts"]
        XCTAssertEqual(counts.label, "Still to come 0 · in Notification Center 0")
        sleep(22)
        XCTAssertEqual(counts.label, "Still to come 0 · in Notification Center 0")
        XCTAssertFalse(springboard.descendants(matching: .any)["NotificationShortLookView"].exists)
    }

    // MARK: - Steps

    private func openReminder(_ button: String, fast: Bool = false, onResend: Bool = false) {
        app.buttons["Clear the list"].tap()
        if fast { app.switches.firstMatch.switches.firstMatch.tap() }
        app.buttons[button].tap()
        XCUIDevice.shared.press(.home)
        let banners = springboard.descendants(matching: .any).matching(identifier: "NotificationShortLookView")
        let banner = onResend
            ? banners.containing(NSPredicate(format: "label CONTAINS 'Still waiting'")).firstMatch
            : banners.firstMatch
        XCTAssertTrue(banner.waitForExistence(timeout: 35), "no banner")
        banner.press(forDuration: 1.2)
        shot("long-press")
    }

    private func tapChip(_ title: String) {
        let tip = springboard.buttons["Continue"].firstMatch
        if tip.waitForExistence(timeout: 1) { tip.tap() }
        let chip = springboard.descendants(matching: .any)["chip.\(title)"].firstMatch
        XCTAssertTrue(chip.waitForExistence(timeout: 5), "chip \(title) not reachable\n\(springboard.debugDescription)")
        chip.tap()
    }

    private func type(_ text: String) {
        // A new simulator covers the keyboard with a first-run tip.
        let tip = springboard.buttons["Continue"].firstMatch
        if tip.waitForExistence(timeout: 1) { tip.tap() }
        // The notification body is a text view too, so match on the reply field's placeholder.
        let field = springboard.textViews.matching(
            NSPredicate(format: "placeholderValue == 'What did you do?'")
        ).firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 5), "no text field\n\(springboard.debugDescription)")
        field.typeText(text)
    }

    private func submit() {
        let log = springboard.buttons.matching(NSPredicate(format: "label == 'Log'")).firstMatch
        XCTAssertTrue(log.waitForExistence(timeout: 5), "no send button\n\(springboard.debugDescription)")
        log.tap()
    }

    private func send(_ text: String) {
        type(text)
        shot("typed")
        submit()
    }

    private func expectReply(_ headline: String, action: String) {
        sleep(2)
        app.activate()
        let row = app.descendants(matching: .any)["event.reply"].firstMatch
        XCTAssertTrue(row.waitForExistence(timeout: 8), "no reply arrived")
        shot("result")
        XCTAssertTrue(row.label.contains(headline), "got: \(row.label)")
        XCTAssertTrue(row.label.contains(action), "got: \(row.label)")
        XCTAssertTrue(row.label.contains("background"), "app was not in the background: \(row.label)")
    }

    private func shot(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
}
