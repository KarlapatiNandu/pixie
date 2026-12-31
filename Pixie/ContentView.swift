import PixieKit
import SwiftUI

/// Placeholder until slice 1. Proves the app builds and links PixieKit.
struct ContentView: View {
    var body: some View {
        VStack(spacing: 8) {
            Text("Pixie")
                .font(.largeTitle.weight(.semibold))
            Text("Phase 0 · PixieKit \(PixieKit.version)")
                .font(.footnote)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.black)
    }
}

#Preview {
    ContentView()
}
