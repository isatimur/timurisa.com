# Sources: ai-usage-meter-keychain-prompts-and-notarization

Repo: https://github.com/isatimur/ai-usage-meter

## Intro

- The app is a macOS menu-bar app.
  Source: ~/Dev/ai-usage-meter/README.md
- ai-usage-meter goes from release 0.1.1 to 0.1.7 in this post's window.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- The app shows AI tool usage and cost, and plan limits.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- The changelog records several fixes from 0.1.1 to 0.1.7 (for example the `.sha256` path and repricing of past events in 0.1.1, the popover that grew taller than the screen in 0.1.2, the version that read 1.0 in 0.1.6). The post follows three of them.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- For Claude plan limits it reads the "Claude Code-credentials" Keychain item.
  Source: ~/Dev/ai-usage-meter/README.md
- An earlier post covers the privacy switches.
  Source: content/posts/archive.json (slug ai-usage-meter-read-first-then-switch-off-telemetry)

## Release timeline

- 26 commits, first 2026-11-22, last 2026-12-02; 25 commits in 2026-11.
  Source: factory/evidence/ai-usage-meter.txt
- Release tags v0.1.0, v0.1.1, v0.1.2, v0.1.4 to v0.1.7; no v0.1.3 tag. The evidence file also lists one non-release tag, `private-history-2026-11-22`, which the post does not name.
  Source: factory/evidence/ai-usage-meter.txt
- 0.1.3: "Not released. Apple rejected the build because of the debug entitlement."
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Commits b435e9f (2026-11-23), 17dfa4e (2026-11-23), 8dce911 (2026-11-24), 18019d3 (2026-11-26), 6cbd5f3 (2026-11-26), ee39506 (2026-11-23), with their subjects.
  Source: factory/evidence/ai-usage-meter.txt

## Fault 1: two Keychain items

- Plan limits disappeared when Claude Code left two items and macOS returned the one with no login; the app now tries every item, newest first.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- The app lists attributes first; comment "Listing attributes never asks for a password."; sorts by modification date, newest first; reads until one holds `claudeAiOauth.accessToken`.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift
- The same commit added Swift unit tests for the item choice.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
  Source: factory/evidence/ai-usage-meter.txt

## Fault 2: debug entitlement and notarization

- Earlier builds were signed with `get-task-allow`; Apple refuses to notarize that.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- The 0.1.0 entry lists a "signed and notarized DMG through the release workflow".
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Both signing paths pass `CODE_SIGN_INJECT_BASE_ENTITLEMENTS=NO`; the script then runs check-entitlements.sh.
  Source: ~/Dev/ai-usage-meter/scripts/build-app.sh
- The quoted check code.
  Source: ~/Dev/ai-usage-meter/scripts/check-entitlements.sh
- From 0.1.4 the release build is notarized and the ticket stapled.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- With a signing identity and a notary profile, package.sh runs `xcrun notarytool submit --wait` then `xcrun stapler staple`.
  Source: ~/Dev/ai-usage-meter/scripts/package.sh
- Without notary credentials the workflow ships a signed, not notarized DMG, and the release note says so.
  Source: ~/Dev/ai-usage-meter/.github/workflows/release.yml
  Source: factory/evidence/ai-usage-meter.txt
- Ad-hoc signature changes on every build, so macOS forgets "Always Allow".
  Source: ~/Dev/ai-usage-meter/scripts/build-app.sh

## Fault 3: repeated prompts after expiry

- Quote of the 0.1.7 entry about the 5-minute poll and the same expired token.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- "Claude Code refreshes the item only while it runs."
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift
- `TokenCache`, `holdOff` of `30 * 60`, same expired token starts a new wait.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift
- On a "login expired" error the app marks the token expired; it keeps showing "login expired".
  Source: ~/Dev/ai-usage-meter/app/Sources/UsageModel.swift
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- The app stores the account name and tries that item first; "one macOS prompt, not one per item."
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- In the current code, after a denial the app waits 60 minutes (`backoff = 60 * 60`); comment "switch toggled, Refresh pressed". The post does not date this wait; the 0.1.7 changelog entry does not mention it.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift
- Keychain read trace in the macOS log, no token and no account name; the `/usr/bin/log show` command.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Commit 6cbd5f3 changed the docs because zsh shadows `log`.
  Source: factory/evidence/ai-usage-meter.txt

## Tests

- Tests for item choice and token cache with fake reads; served at 5 minutes, nil at 31 minutes; same expired token starts a new wait.
  Source: ~/Dev/ai-usage-meter/app/Tests/CredentialsTests.swift

## Build checks

- Since 0.1.2, CI runs the Swift tests as x86_64.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- build-app.sh runs check-entitlements.sh on the built app after each build (line 42). This is a build check, not a Swift test.
  Source: ~/Dev/ai-usage-meter/scripts/build-app.sh

## Footer

- The post was drafted from the listed sources: the project files and the runner's git evidence file.
  Source: factory/evidence/ai-usage-meter.txt

## Not measured

- No count of Keychain prompts before or after 0.1.7 exists in the repo.
- CredentialsTests.swift has no test that calls the real Keychain or shows the macOS prompt.
- No Apple rejection log for 0.1.3 exists in the repo; only the changelog line.
- The writer could not run commands. Nobody ran the tests or the build for this post.
- The CHANGELOG does not say whether a 0.1.0 DMG was notarized in practice; the post reports the two entries side by side and draws no conclusion.
