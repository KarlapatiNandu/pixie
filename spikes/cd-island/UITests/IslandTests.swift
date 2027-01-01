import XCTest

/// Drives the simulator's own Dynamic Island and notifications. Finds our bugs early; only the iPhone decides the
/// spike.
final class IslandTests: XCTestCase {
    private let app = XCUIApplication()
    private let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() {
        continueAfterFailure = false
        app.launch()
        let allow = springboard.buttons["Allow"].firstMatch
        if allow.waitForExistence(timeout: 3) { allow.tap() }
        let ready = NSPredicate(format: "label == 'Notifications allowed · Live Activities allowed'")
        wait(for: [expectation(for: ready, evaluatedWith: app.staticTexts["status"])], timeout: 10)
        XCTAssertEqual(app.staticTexts["group"].label, "App Group: works")
        setSwitch("Check 5", false)
        setSwitch("Check 6", false)
        tap("Stop everything")
        tap("Clear the list")
    }

    override func tearDown() {
        app.activate()
        tap("Stop everything")
    }

    /// Checks 1 and 11.
    func testScheduledStartsByItself() {
        tap("Start in 2 min, silent")
        expectIslands("scheduled pending")
        XCUIDevice.shared.press(.home)
        XCTAssertFalse(island("scheduled").waitForExistence(timeout: 60), "started too early")
        XCTAssertTrue(
            island("scheduled").waitForExistence(timeout: 120),
            "never started\n\(springboard.debugDescription)"
        )
        shot("scheduled")
        app.activate()
        sleep(3)
        shot("app-open")
        print("NOTE: island in the tree while the app is open: \(island("scheduled").exists)")
        expectIslands("scheduled active")
    }

    /// Checks 3, 5, 6 (reply) and the data half of 13.
    func testReplyUpdatesRunningAndScheduled() {
        setSwitch("Check 5", true)
        setSwitch("Check 6", true)
        tap("Start now")
        tap("Start in 2 min, silent")
        tap("Remind me in 10 s")
        reply("wrote the spec")
        sleep(3)
        XCTAssertNotEqual(app.state, .runningForeground, "the reply opened the app")
        XCTAssertTrue(
            island("scheduled 5 OPEN").waitForExistence(timeout: 160), "started with the old content, or not at all"
        )
        XCTAssertTrue(island("reply").waitForExistence(timeout: 160), "the one scheduled by the reply never appeared")
        shot("after-reply")
        app.activate()
        expect("reply", "notification, open hours 5", "background")
        expect("updated", "number is")
        expectIslands("now active", "scheduled active", "reply active")
        XCTAssertFalse(event("error").exists)
    }

    /// Check 5 without replacing. Only notes what iOS does.
    func testUpdateBeforeStart() {
        tap("Start in 2 min, silent")
        tap("Remind me in 10 s")
        reply("wrote the spec")
        XCTAssertTrue(island("scheduled").waitForExistence(timeout: 160), "never started")
        print("NOTE: updated before its start, it shows: \(island("scheduled").label) (5 OPEN = new, 6 OPEN = old)")
        app.activate()
        expect("updated", "scheduled (pending)")
        print("NOTE: \(event("updated").label)")
    }

    /// Check 9 unlocked, 6 (button) and the group number in the extension.
    func testButtonWorksInBackground() {
        setSwitch("Check 6", true)
        tap("Start now")
        XCUIDevice.shared.press(.home)
        expand("now")
        shot("expanded")
        springboard.buttons["Still on it"].firstMatch.tap()
        sleep(3)
        shot("expanded-after-button")
        XCTAssertNotEqual(app.state, .runningForeground, "the button opened the app")
        XCTAssertTrue(island("button").waitForExistence(timeout: 160), "the one scheduled by the button never appeared")
        app.activate()
        expect("button", "still on it, open hours 5", "background")
        XCTAssertFalse(event("error").exists)
    }

    /// Check 4: nothing updates it, and the app is suspended.
    func testTurnsLateByItself() {
        tap("Start now")
        XCUIDevice.shared.press(.home)
        XCTAssertTrue(island("now 6 OPEN").waitForExistence(timeout: 10), springboard.debugDescription)
        XCTAssertTrue(island("now LATE").waitForExistence(timeout: 300), "still not late after 5 minutes")
        expand("now")
        shot("late")
    }

    /// Check 8.
    func testTapOpens() {
        tap("Start now")
        let oldest = scrollTo(app.staticTexts["question"]).label
        XCUIDevice.shared.press(.home)
        XCTAssertTrue(island("now").waitForExistence(timeout: 10), springboard.debugDescription)
        island("now").tap()
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 10), "the tap did not open the app")
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5), "no keyboard")
        XCTAssertEqual(app.staticTexts["question"].label, oldest)
        shot("keyboard")
    }

    /// Check 7.
    func testLimits() {
        tap("Find the limits")
        let row = event("limit")
        for _ in 0 ..< 30 where !row.exists {
            sleep(1)
            app.swipeUp()
        }
        XCTAssertTrue(row.exists)
        print("NOTE: \(row.label)")
    }

    /// Check 10, as far as the simulator shows it: Notification Center draws the same card.
    func testLockScreenCard() {
        tap("Start now")
        XCUIDevice.shared.press(.home)
        springboard.coordinate(withNormalizedOffset: .init(dx: 0.1, dy: 0))
            .press(forDuration: 0.1, thenDragTo: springboard.coordinate(withNormalizedOffset: .init(dx: 0.1, dy: 0.8)))
        sleep(2)
        shot("card")
        XCTAssertTrue(springboard.buttons["Still on it"].firstMatch.exists, springboard.debugDescription)
        let task = springboard.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'Task:'"))
        XCTAssertEqual(task.count, 0, "the card names the task")
        XCUIDevice.shared.press(.home)
    }

    // MARK: - Steps

    private func island(_ label: String) -> XCUIElement {
        springboard.descendants(matching: .any)
            .matching(NSPredicate(format: "label CONTAINS %@", "island \(label)")).firstMatch
    }

    private func expand(_ label: String) {
        XCTAssertTrue(island(label).waitForExistence(timeout: 10), springboard.debugDescription)
        let button = springboard.buttons["Still on it"].firstMatch
        for _ in 0 ..< 3 where !button.exists {
            // The middle of the island. Its elements are only a few points wide.
            springboard.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0))
                .withOffset(.init(dx: 0, dy: 32)).press(forDuration: 1.2)
            _ = button.waitForExistence(timeout: 3)
        }
        XCTAssertTrue(button.exists, "did not expand\n\(springboard.debugDescription)")
    }

    private func setSwitch(_ check: String, _ on: Bool) {
        let row = app.switches.matching(NSPredicate(format: "label BEGINSWITH %@", check)).firstMatch
        let toggle = scrollTo(row).switches.firstMatch
        if (toggle.value as? String == "1") != on { toggle.tap() }
        XCTAssertEqual(toggle.value as? String, on ? "1" : "0")
    }

    private func tap(_ title: String) {
        let button = app.buttons[title]
        scrollTo(button)
        XCTAssertTrue(button.wait(for: \.isEnabled, toEqual: true, timeout: 10), "\(title) stays disabled")
        button.tap()
    }

    @discardableResult
    private func scrollTo(_ element: XCUIElement) -> XCUIElement {
        for _ in 0 ..< 3 where !element.isHittable { app.swipeUp() }
        for _ in 0 ..< 6 where !element.isHittable { app.swipeDown() }
        return element
    }

    private func reply(_ text: String) {
        XCUIDevice.shared.press(.home)
        let banner = springboard.descendants(matching: .any)["NotificationShortLookView"].firstMatch
        XCTAssertTrue(banner.waitForExistence(timeout: 20), "no reminder\n\(springboard.debugDescription)")
        let field = springboard.textViews.matching(NSPredicate(format: "placeholderValue == 'What did you do?'"))
            .firstMatch
        // A press during an animation is lost, so try again.
        for _ in 0 ..< 3 where !field.exists {
            sleep(1)
            banner.press(forDuration: 1.2)
            let tip = springboard.buttons["Continue"].firstMatch
            if tip.waitForExistence(timeout: 1) { tip.tap() }
            _ = field.waitForExistence(timeout: 3)
        }
        XCTAssertTrue(field.exists, "no reply field\n\(springboard.debugDescription)")
        field.typeText(text)
        springboard.buttons.matching(NSPredicate(format: "label == 'Log'")).firstMatch.tap()
    }

    private func event(_ kind: String) -> XCUIElement {
        app.descendants(matching: .any)["event.\(kind)"].firstMatch
    }

    private func expect(_ kind: String, _ parts: String...) {
        let row = event(kind)
        for _ in 0 ..< 5 where !row.waitForExistence(timeout: 1) { app.swipeUp() }
        XCTAssertTrue(row.exists, "no \(kind) event")
        for part in parts {
            XCTAssertTrue(row.label.contains(part), "expected '\(part)', got: \(row.label)")
        }
    }

    private func expectIslands(_ parts: String...) {
        let row = scrollTo(app.staticTexts["islands"])
        for part in parts {
            XCTAssertTrue(row.label.contains(part), "expected '\(part)', got: \(row.label)")
        }
    }

    private func shot(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
}
