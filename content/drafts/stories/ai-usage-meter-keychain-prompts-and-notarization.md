title: Keychain prompts and a notarization rejection in a macOS menu-bar app: ai-usage-meter 0.1.1 to 0.1.7
slug: ai-usage-meter-keychain-prompts-and-notarization
excerpt: Between 23 and 26 November 2026, ai-usage-meter fixed a Keychain lookup that returned the wrong item, a debug entitlement that Apple refused to notarize, and repeated Keychain prompts after an expired login. Here is each fault, how it was fixed, and the follow-up fix that is not in a release yet.
category: Product engineering
category: Developer workflow
date: 2026-12-16T09:30:00.000Z

Why does a macOS app ask for Keychain access again and again, and why does Apple refuse to notarize a signed build? This post is for developers who ship a Mac app outside the App Store or read a login that another tool stores in the Keychain. It follows [ai-usage-meter](https://github.com/isatimur/ai-usage-meter), a menu-bar app that shows what AI coding tools cost, through releases 0.1.1 to 0.1.7. You get three faults, how each one was fixed, and a side effect of the last fix.

## The release timeline, 23 to 26 November

- 23 November: [`b435e9f`](https://github.com/isatimur/ai-usage-meter/commit/b435e9f) finds the Claude login "when the Keychain holds two items". Release 0.1.1 follows the same day.
- 23 November: [`17dfa4e`](https://github.com/isatimur/ai-usage-meter/commit/17dfa4e) is "chore: release 0.1.3". The CHANGELOG marks 0.1.3 "Not released", and the repo has no `v0.1.3` tag.
- 24 November: [`8dce911`](https://github.com/isatimur/ai-usage-meter/commit/8dce911) drops the debug entitlement and releases 0.1.4.
- 26 November: [`18019d3`](https://github.com/isatimur/ai-usage-meter/commit/18019d3) stops the repeated prompts and releases 0.1.7.

## Fault 1: two Keychain items under one service name

The app shows Claude plan limits as an opt-in feature. For that, it reads the login that Claude Code keeps in the Keychain item `Claude Code-credentials`.

The CHANGELOG describes the fault: the limits "disappeared when Claude Code left two items in the Keychain and macOS returned the one with no login". A test comment says a second item "can hold other logins only (MCP servers, for example)".

The fix lists the items, sorts them newest first, and uses the first one that holds a Claude login. A code comment says that listing attributes "never asks for a password". Reading an item's data can raise a macOS prompt.

## Fault 2: a debug entitlement blocks notarization

The CHANGELOG entry for 0.1.3 reads: "Apple rejected the build because of the debug entitlement." The entitlement is `get-task-allow`.

`scripts/build-app.sh` now passes this setting to `xcodebuild`, for ad-hoc builds and for Developer ID builds:

```sh
CODE_SIGN_INJECT_BASE_ENTITLEMENTS=NO
```

Then it runs `scripts/check-entitlements.sh` on the built app. This is the core of that script:

```sh
ENT="$(codesign -d --entitlements - "$APP" 2>&1)"
if echo "$ENT" | grep -q "com.apple.security.get-task-allow"; then
  echo "error: $APP is signed with com.apple.security.get-task-allow (a debug entitlement)." >&2
  exit 1
fi
```

The CI workflow runs `scripts/package.sh` on pull requests, and that script calls `build-app.sh`. So the check runs before a release tag exists. For a release build, `package.sh` then submits the DMG with `notarytool` and staples the ticket.

## Fault 3: an expired login repeats the Keychain prompt

The app polls the limits every 5 minutes. When the Claude login had expired, it read the Keychain on each poll and "found the same expired token each time". The CHANGELOG gives the symptom: "macOS asked for Keychain access again and again."

A comment in `Credentials.swift` explains why an early re-read does not help: "Claude Code refreshes the item only while it runs".

Release 0.1.7 made three changes:

- **A wait.** After an "expired" answer, the app waits 30 minutes before it reads the Keychain again. It shows "login expired" in between.
- **One item.** The app remembers which account held the login and reads that item first. If the item holds no login, the code tries the others.
- **A trace.** Keychain reads leave a line in the macOS log, with no token and no account name.

The CHANGELOG gives this command for the trace:

```sh
/usr/bin/log show --last 1h --predicate 'subsystem == "app.aiusagemeter.AIUsageMeter"'
```

The full path matters in zsh. Commit [`6cbd5f3`](https://github.com/isatimur/ai-usage-meter/commit/6cbd5f3) has the reason in its subject: "zsh shadows log".

## The side effect: a fresh login ignored for 30 minutes

The wait had a cost. The CHANGELOG says the app "kept the old Claude token for 30 minutes, even when Claude Code had already refreshed it".

The fix uses the attribute listing from fault 1. While the token is marked expired, the app looks at the item's change date, which raises no prompt. If the item changed after the app last read it, the wait ends:

```swift
func keychainChanged(_ keychainModified: Date?) -> Bool {
    guard expiredAt != nil, let keychainModified, let storedAt else { return false }
    return keychainModified > storedAt
}
```

The unit tests cover the cases around it. If the re-read gives the same expired token, a new wait starts. If the token is still good, a changed item does not drop it.

A related fix separates two server answers. A 401 now means an expired login. A 403 means the server refused the request, and "the login may be fine". Both fixes are under `[Unreleased]` in the CHANGELOG. The newest commit, [`a92c42b`](https://github.com/isatimur/ai-usage-meter/commit/a92c42b) of 14 December, covers the 401 and 403 split. The newest tag is still `v0.1.7`.

The app's check of telemetry switches has [its own post](/blog/ai-usage-meter-read-first-then-switch-off-telemetry).

## What is not measured

- The number of prompts before and after 0.1.7. The repo gives no count.
- The trace output. No file read for this post shows sample log lines.
- The effect of "Always Allow" on the repeated prompts. The README tells users to choose it, but the CHANGELOG does not say whether it was set when the prompts repeated. The build script does warn that an ad-hoc signature changes on every build, so macOS "forgets" the choice each time.
- The text of Apple's rejection. The repo records the cause, not the notary log.
- Test results. The writer of this post ran no command, so it reports no pass count.

*How this post was made: an AI agent drafted it from the project files listed in the repo, a second agent reviewed it, and Timur merged it.*
