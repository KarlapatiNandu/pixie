import XCTest

/// Drives the simulator's own alarm and notification screens. Finds our bugs early; only the iPhone decides the spike.
final class AlarmTests: XCTestCase {
    private let app = XCUIApplication()
    private let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() {
        continueAfterFailure = false
        app.launch()
        for _ in 0 ..< 2 {
            let allow = springboard.buttons["Allow"].firstMatch
            if allow.waitForExistence(timeout: 2) { allow.tap() }
        }
        let status = app.staticTexts["status"]
        XCTAssertTrue(status.waitForExistence(timeout: 5))
        let ready = NSPredicate(format: "label == 'Notifications allowed · Alarms allowed'")
        wait(for: [expectation(for: ready, evaluatedWith: status)], timeout: 10)
        tap("Stop everything")
        tap("Clear the list")
    }

    override func tearDown() {
        app.activate()
        tap("Stop everything")
    }

    func testReplyCancelsAlarm() {
        start("Reminder, then alarm", after: "20 s")
        reply("done")
        sleep(20)
        shot("after-alarm-time")
        XCTAssertFalse(alarmButton("Answer").exists, "the alarm rang although the hour was answered")
        app.activate()
        expect("reply", "notification, open hours 0, alarms left 0", "background")
        expect("probe", "scheduled a new alarm", "background")
    }

    /// Later hours are answered in the app: iOS reads the test's long press in Notification Center as a swipe.
    func testCatchUpWaitsForTheLastHour() {
        start("Three hours, one alarm", after: "3 min")
        reply("first")
        sleep(2)
        app.activate()
        expect("reply", "open hours 2, alarms left 1", "background")
        logInApp("second")
        expect("reply", "open hours 1, alarms left 1")
        logInApp("third")
        expect("reply", "open hours 0, alarms left 0")
    }

    func testAnswerOpensOldestHour() {
        start("Three hours, one alarm", after: "20 s")
        let oldest = app.staticTexts["question"].label
        XCUIDevice.shared.press(.home)
        let answer = alarmButton("Answer")
        XCTAssertTrue(answer.waitForExistence(timeout: 40), "no alarm\n\(springboard.debugDescription)")
        shot("alarm")
        answer.tap()
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 10), "Answer did not open the app")
        XCTAssertEqual(app.staticTexts["question"].label, oldest)
        expect("alarm", "answer tapped, open hours 3")
        XCTAssertFalse(alarmButton("Answer").exists, "still ringing after Answer")
        XCTAssertFalse(app.descendants(matching: .any)["event.error"].exists, "silencing failed")
    }

    func testStopLeavesHourOpen() {
        stopAlarm()
        expect("alarm", "stopped, open hours 1")
        XCTAssertTrue(scrollTo(app.staticTexts["question"]).exists)
    }

    func testUnlockToStopLeavesHourOpen() {
        scrollTo(app.switches.firstMatch).switches.firstMatch.tap()
        stopAlarm()
        expect("alarm", "stopped (unlock asked), open hours 1")
        XCTAssertTrue(scrollTo(app.staticTexts["question"]).exists)
    }

    func testLimit() {
        scrollTo(app.buttons["Fill up with alarms"]).tap()
        let row = app.descendants(matching: .any)["event.limit"].firstMatch
        for _ in 0 ..< 60 where !row.exists {
            sleep(2)
            app.swipeUp()
        }
        XCTAssertTrue(row.exists)
        print("LIMIT: \(row.label)")
    }

    // MARK: - Steps

    private func stopAlarm() {
        start("Alarm only", after: "20 s")
        XCUIDevice.shared.press(.home)
        XCTAssertTrue(alarmButton("Answer").waitForExistence(timeout: 40), "no alarm\n\(springboard.debugDescription)")
        stopButton().tap()
        sleep(2)
        app.activate()
    }

    private func logInApp(_ text: String) {
        let field = scrollTo(app.textFields["answer"])
        field.tap()
        field.typeText(text)
        app.buttons["Log"].firstMatch.tap()
        sleep(1)
    }

    private func start(_ button: String, after delay: String) {
        scrollTo(app.buttons[delay]).tap()
        tap(button)
        XCTAssertTrue(app.staticTexts["question"].waitForExistence(timeout: 5), "nothing started")
    }

    private func tap(_ title: String) {
        scrollTo(app.buttons[title]).tap()
    }

    private func scrollTo(_ element: XCUIElement) -> XCUIElement {
        for _ in 0 ..< 3 where !element.isHittable { app.swipeUp() }
        for _ in 0 ..< 6 where !element.isHittable { app.swipeDown() }
        return element
    }

    private func alarmButton(_ title: String) -> XCUIElement {
        springboard.buttons.matching(NSPredicate(format: "label CONTAINS[c] %@", title)).firstMatch
    }

    private func stopButton() -> XCUIElement {
        let stop = springboard.buttons.matching(
            NSPredicate(format: "label IN {'Stop', 'stop', 'Close', 'Dismiss', 'xmark'}")
        ).firstMatch
        XCTAssertTrue(stop.waitForExistence(timeout: 3), "no stop button\n\(springboard.debugDescription)")
        return stop
    }

    private func reply(_ text: String) {
        XCUIDevice.shared.press(.home)
        let banner = springboard.descendants(matching: .any)["NotificationShortLookView"].firstMatch
        if !banner.waitForExistence(timeout: 12) {
            // Missed the banner: open Notification Center.
            springboard.coordinate(withNormalizedOffset: .init(dx: 0.2, dy: 0))
                .press(
                    forDuration: 0.1,
                    thenDragTo: springboard.coordinate(withNormalizedOffset: .init(dx: 0.2, dy: 0.8))
                )
        }
        XCTAssertTrue(banner.waitForExistence(timeout: 5), "no reminder\n\(springboard.debugDescription)")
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

    private func expect(_ kind: String, _ parts: String...) {
        let row = app.descendants(matching: .any)["event.\(kind)"].firstMatch
        for _ in 0 ..< 5 where !row.waitForExistence(timeout: 1) { app.swipeUp() }
        XCTAssertTrue(row.exists, "no \(kind) event")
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
