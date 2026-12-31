# 0005. Local-first SwiftData; Supabase as optional sync later

- **Impact:** 🔴 Foundational
- **Status:** Accepted (sync moves after the pilot, see 0017)
- **Date:** 2026-12-31

## Context
The app must work offline and instantly. A free account rules out CloudKit. Supabase is available, but the
free tier pauses after about a week of inactivity, and a backend adds setup and secrets.

## Decision
SwiftData on the phone is the source of truth. `PixieKit/Sync` defines a protocol from day one with a no-op
implementation. In slice 9 a Supabase implementation adds backup + Mac sync (last-write-wins on `updatedAt`,
row-level security per user). A Supabase Edge Function may proxy Gemini so the key leaves the phone.
Keys live in a git-ignored `Secrets.xcconfig`.

## Consequences
- Zero setup for the pilot; no network needed.
- Every model gets `id: UUID`, `createdAt`, `updatedAt` and soft-delete now, so sync is additive later.

## Alternatives considered
- **Supabase from day one**: setup cost and an offline-handling burden before it's needed.
- **CloudKit**: needs a paid account.
