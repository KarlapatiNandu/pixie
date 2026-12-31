import UIKit
import UserNotifications
import UserNotificationsUI

/// The long-press view: time chips above the system's reply field.
/// Swapping `notificationActions` doesn't work here: iOS opens the keyboard at once and keeps the action it opened
/// with.
final class NotificationViewController: UIViewController, UNNotificationContentExtension {
    private enum Choice: Equatable {
        case minutes(Int)
        case custom
    }

    private let choices: [(title: String, choice: Choice)] = [
        ("15m", .minutes(15)), ("30m", .minutes(30)), ("45m", .minutes(45)),
        ("Full hour", .minutes(60)), ("Custom", .custom),
    ]
    private var selected: Choice?
    private var chain = ""
    private var customMinutes = 20
    private var chips: [UIButton] = []
    private let stepperRow = UIStackView()
    private let customLabel = UILabel()

    override func viewDidLoad() {
        super.viewDidLoad()

        let chipRow = UIStackView()
        chipRow.spacing = 6
        chipRow.distribution = .fillProportionally
        for (index, item) in choices.enumerated() {
            let chip = UIButton(configuration: .gray(), primaryAction: UIAction { [weak self] _ in self?.tap(index) })
            chip.setTitle(item.title, for: .normal)
            chip.accessibilityIdentifier = "chip.\(item.title)"
            chip.heightAnchor.constraint(equalToConstant: 44).isActive = true
            chips.append(chip)
            chipRow.addArrangedSubview(chip)
        }

        stepperRow.spacing = 12
        stepperRow.distribution = .fillEqually
        stepperRow.isHidden = true
        customLabel.textAlignment = .center
        customLabel.font = .preferredFont(forTextStyle: .headline)
        customLabel.accessibilityIdentifier = "custom.value"
        stepperRow.addArrangedSubview(stepButton("−5", by: -5))
        stepperRow.addArrangedSubview(customLabel)
        stepperRow.addArrangedSubview(stepButton("+5", by: 5))

        let stack = UIStackView(arrangedSubviews: [chipRow, stepperRow])
        stack.axis = .vertical
        stack.spacing = 8
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)
        NSLayoutConstraint.activate([
            stack.topAnchor.constraint(equalTo: view.topAnchor, constant: 12),
            stack.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 12),
            stack.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -12),
        ])
        render()
    }

    func didReceive(_ notification: UNNotification) {
        // Runs again when a re-send arrives while this is open: keep the chosen time.
        // A freshly opened view has none, which clears a chip left over from an earlier re-send.
        chain = notification.request.content.userInfo["chain"] as? String ?? ""
        saveChoice()
    }

    private func stepButton(_ title: String, by delta: Int) -> UIButton {
        let button = UIButton(configuration: .gray(), primaryAction: UIAction { [weak self] _ in
            guard let self else { return }
            customMinutes = min(60, max(5, customMinutes + delta))
            render()
            saveChoice()
        })
        button.setTitle(title, for: .normal)
        button.accessibilityIdentifier = "step.\(delta)"
        button.heightAnchor.constraint(equalToConstant: 44).isActive = true
        return button
    }

    private func tap(_ index: Int) {
        let choice = choices[index].choice
        selected = selected == choice ? nil : choice
        render()
        saveChoice()
    }

    private func render() {
        for (chip, item) in zip(chips, choices) {
            let isOn = selected == item.choice
            var config: UIButton.Configuration = isOn ? .filled() : .gray()
            config.title = item.title
            config.contentInsets = .init(top: 0, leading: 6, bottom: 0, trailing: 6)
            config.titleLineBreakMode = .byClipping
            config.titleTextAttributesTransformer = .init { attributes in
                var attributes = attributes
                attributes.font = .systemFont(ofSize: 14, weight: .semibold)
                return attributes
            }
            chip.configuration = config
            chip.isSelected = isOn
        }
        stepperRow.isHidden = selected != .custom
        customLabel.text = "\(customMinutes) min"
        preferredContentSize = CGSize(width: view.bounds.width, height: selected == .custom ? 120 : 68)
    }

    private func saveChoice() {
        let minutes: Int? = switch selected {
        case let .minutes(value): value
        case .custom: customMinutes
        case nil: nil
        }
        let status = ChipStore.save(minutes, chain: chain)
        if status != errSecSuccess { customLabel.text = "Keychain error \(status)"; stepperRow.isHidden = false }
    }
}
