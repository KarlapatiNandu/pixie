import PixieKit
import SwiftUI

/// Placeholder until slice 1. Proves the app builds and links PixieKit.
struct ContentView: View {
    var body: some View {
        VStack(spacing: Tokens.Space.sm) {
            Text("Pixie")
                .font(.largeTitle.weight(.semibold))
            Text("Phase 0 · PixieKit \(PixieKit.version)")
                .font(.footnote)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Tokens.Palette.background)
    }
}

#Preview {
    ContentView()
}
