# 0010. Dark-first design

- **Impact:** 🟢 Minor
- **Status:** Accepted
- **Date:** 2026-12-31

## Context
References and taste lean dark; the app is checked often, including at night.

## Decision
Design and ship dark first (`.preferredColorScheme(.dark)` for now). All colors come from tokens with light
variants stubbed, so the light theme in slice 8 is a token pass, not a rewrite.

## Consequences
- Contrast is checked against dark surfaces first.

## Alternatives considered
- **Both themes from day one**: doubles the design review before the palette is even picked.
