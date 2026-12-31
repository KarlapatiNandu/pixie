// swift-tools-version: 6.2
import PackageDescription

/// PixieKit holds everything that is not UI: models, analyzer, rule engine,
/// scheduling, taunt bank, sync. The iPhone app (and a future Mac app) import it.
let package = Package(
    name: "PixieKit",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [
        .library(name: "PixieKit", targets: ["PixieKit"]),
    ],
    targets: [
        .target(name: "PixieKit"),
        .testTarget(name: "PixieKitTests", dependencies: ["PixieKit"]),
    ]
)
