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

## Update 2026-12-31
CodeRabbit put the repo on the **Essentials** plan, and repos with **fewer than 10 stars get no automatic reviews**.
The app still runs on every PR and reads `.coderabbit.yaml`. To get a review, tick **Trigger review** in CodeRabbit's
PR comment or comment `@coderabbitai review`. The PR template and the `/wrap` routine include this step. The decision stands;
only the "automatic" part changes.
