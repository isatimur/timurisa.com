title: ai-usage-meter 0.1.1 to 0.1.9: Keychain prompts, a debug entitlement, and the fix for each
slug: ai-usage-meter-keychain-prompts-and-notarization
excerpt: A macOS menu-bar app reads a Keychain item that Claude Code writes, and macOS asked for the password again and again. One build also failed Apple notarization because of a debug entitlement. This post follows the releases from 0.1.1 to 0.1.9 and shows what the CHANGELOG says broke and the current code that carries each fix.
category: Developer workflow
category: AI engineering
date: 2026-12-20T09:30:00.000Z

Why did macOS ask for a Keychain password again and again, and why did Apple refuse to notarize one build? This post is for developers who ship a macOS app that reads a Keychain item another tool wrote, or who notarize builds in CI. It follows [ai-usage-meter](https://github.com/isatimur/ai-usage-meter), a macOS menu-bar app that shows what AI coding tools cost and how much of a plan limit you have used. You get the release timeline from the commits, each fault in the CHANGELOG's own words, and the current code that carries each fix.

## The release timeline from the commits

The repo has 35 commits from 2026-11-22 to 2026-12-20: 25 in November and 10 in December. The tags run from `v0.1.0` to `v0.1.9`, with no `v0.1.3`.

The release commits for 0.1.1, 0.1.2 and 0.1.3 are dated 2026-11-23. The CHANGELOG marks 0.1.3 "Not released". The release commits for 0.1.4 to 0.1.6 are dated 2026-11-24, and 0.1.7 is dated 2026-11-26.

The release commit for 0.1.8 is dated 2026-12-18, and 0.1.9 is dated 2026-12-20. An earlier post covered the app's [telemetry switches](/blog/ai-usage-meter-read-first-then-switch-off-telemetry).

## Two Keychain items, and macOS returned the wrong one

The plan-limits feature reads the Keychain item "Claude Code-credentials". The 0.1.1 CHANGELOG says: "Claude plan limits disappeared when Claude Code left two items in the Keychain and macOS returned the one with no login. The app now tries every item, newest first."

The fix is commit [`b435e9f`](https://github.com/isatimur/ai-usage-meter/commit/b435e9f). In the current `app/Sources/Credentials.swift`, the app lists the matching items with `kSecMatchLimitAll` and reads each item's modification date. The 0.1.1 release also "Added Swift unit tests (Keychain item choice, JSON contract with the Rust core), run in CI." The test `testTheFirstItemWithATokenWinsAndNewestComesFirst` checks that the newest item comes first.

## A debug entitlement that blocked notarization

The CHANGELOG for 0.1.3 says: "Not released. Apple rejected the build because of the debug entitlement. Use 0.1.4." The 0.1.4 entry names the cause: earlier builds were signed with `get-task-allow`, and "Apple refuses to notarize that." The fix commit is [`8dce911`](https://github.com/isatimur/ai-usage-meter/commit/8dce911).

`scripts/build-app.sh` passes `CODE_SIGN_INJECT_BASE_ENTITLEMENTS=NO` to `xcodebuild`, then runs `scripts/check-entitlements.sh` on the built app. That script reads the entitlements with `codesign -d --entitlements -`. When it finds `com.apple.security.get-task-allow`, it prints this line and exits 1:

```text
error: <app> is signed with com.apple.security.get-task-allow (a debug entitlement).
```

Otherwise it prints `ok: no debug entitlement in <app>`. The 0.1.4 entry says: "The release build is now notarized by Apple and the ticket is stapled, so macOS opens it without a warning." `scripts/package.sh` runs `xcrun notarytool submit ... --wait` and then `xcrun stapler staple`. Commit [`ee39506`](https://github.com/isatimur/ai-usage-meter/commit/ee39506), dated 2026-11-23, lets the release workflow ship a signed DMG that is not notarized when the notary credentials are missing.

## Repeated prompts after the login expired

The 0.1.7 CHANGELOG says: "macOS asked for Keychain access again and again." It gives the cause: "When the Claude login had expired, the app read the Keychain on every 5-minute poll and found the same expired token each time." The fix waits 30 minutes before the next read and keeps showing "login expired" in between.

In `app/Sources/Credentials.swift`, a `TokenCache` holds the token and the time it expired, with `holdOff` set to `30 * 60` seconds. A test pins the wait: five minutes after expiry the cache still serves the old token, and at 31 minutes it serves no token.

The same release made the app remember which Keychain item held the login and read only that one, "so one prompt, not one per item". It also added "a trace of every Keychain read to the macOS log (no token, no account name)":

```sh
/usr/bin/log show --last 1h --predicate 'subsystem == "app.aiusagemeter.AIUsageMeter"'
```

The release commit is [`18019d3`](https://github.com/isatimur/ai-usage-meter/commit/18019d3).

## Reading the login through /usr/bin/security in 0.1.8

The 0.1.8 CHANGELOG says: "macOS asked for the login password again and again." The fix, commit [`0571dc9`](https://github.com/isatimur/ai-usage-meter/commit/0571dc9), reads the login through `/usr/bin/security`, "the tool Claude Code itself uses, so no password is normally needed." The direct read stays as a fallback.

The app runs `security find-generic-password -s "Claude Code-credentials" -a <account> -w`. In the code, exit code 44 means not found. Codes 128, 51 and 36 mean refused. Other codes go on to the direct read.

The README says that if you click "Deny", or the Keychain is locked, "the app does not ask again for an hour." In the code, that is a `backoff` of `60 * 60` seconds.

0.1.8 also fixed a side effect of the 30-minute wait. After a "login expired" answer, the app "kept the old Claude token for 30 minutes, even when Claude Code had already refreshed it." The app now notices that the Keychain item changed, without a prompt, and reads the new login at once.

## No Keychain read while a status line capture is fresh

0.1.9 added `aium statusline`. The CHANGELOG says: "Claude Code passes its official 5-hour and weekly limits to the status line command. `aium` saves them, so the app and the CLI show real limits with no network call and no token." The README says: "While a capture is under 10 minutes old, the app makes no Keychain read and no network call for Claude." The commits are [`ac7fb4c`](https://github.com/isatimur/ai-usage-meter/commit/ac7fb4c) and [`0f44684`](https://github.com/isatimur/ai-usage-meter/commit/0f44684).

## What is not measured

- The repo gives no count of prompts before or after each fix.
- Apple's rejection message for 0.1.3 is not in the repo. Only the CHANGELOG line is.
- The 0.1.0 entry already lists a "signed and notarized DMG through the release workflow". The repo does not say which builds before 0.1.4 Apple notarized.
- The README says macOS "normally" asks for no password with `/usr/bin/security`. No file shows on which Macs or macOS versions that was checked.
- The meaning of exit codes 128, 51 and 36 comes from the app's code. This post did not check it against Apple's documentation.
- This post describes the current code. It does not compare it line by line with the code at each fix commit.
- No file read for this post shows test results.

*How this post was made: an AI agent drafted it from the project files listed in the repo, a second agent reviewed it, and Timur merged it.*
