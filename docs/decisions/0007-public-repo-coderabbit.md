# 0007. Public GitHub repo, CodeRabbit reviews, CI on GitHub Actions

- **Impact:** 🟠 Significant
- **Status:** Accepted
- **Date:** 2026-12-31

## Context
We want a second reviewer on every change and CI on a macOS runner, both free.

## Decision
Public repo `pixie`. CodeRabbit GitHub app (free Pro on public repos) reviews every PR, configured by
`.coderabbit.yaml` (path instructions for views, analyzer, secrets). The CodeRabbit CLI runs locally before each PR.
GitHub Actions (`.github/workflows/ci.yml`, free macOS minutes for public repos) runs PixieKit tests + the app build + unit tests.

## Consequences
- **No secrets in the repo, ever**; `.gitignore` covers `Secrets.xcconfig`, `.env*`, certificates.
- Personal logs are never committed (fixtures are synthetic).
- The code is visible to anyone; acceptable for a personal app.

## Alternatives considered
- **Private repo**: CodeRabbit Pro and macOS CI minutes would cost money.
