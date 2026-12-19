title: Keychain prompts and a blocked notarization in ai-usage-meter releases 0.1.1 to 0.1.7
slug: ai-usage-meter-keychain-prompts-and-notarization
excerpt: Between 2026-11-23 and 2026-11-26, ai-usage-meter went from release 0.1.1 to 0.1.7. The changelog records several fixes in that window. This post follows three of them: a login hidden in a second Keychain item, a debug entitlement that made Apple refuse notarization, and repeated Keychain prompts after the Claude login expired. Here is what each fix changed and what the tests cover.
category: Developer workflow
category: AI engineering
date: 2026-12-13T09:30:00.000Z

Why did a macOS menu-bar app ask for Keychain access again and again, and why did Apple refuse to notarize one of its builds? This post is for developers who ship a signed macOS app that reads a Keychain item another tool owns. It follows [ai-usage-meter](https://github.com/isatimur/ai-usage-meter) from release 0.1.1 to 0.1.7. You get three faults that the changelog records, the code and build checks that fixed them, and the parts that no test covers.

To show Claude plan limits, the app reads the "Claude Code-credentials" Keychain item. An earlier post covers its [privacy switches](/blog/ai-usage-meter-read-first-then-switch-off-telemetry).

## The release timeline from the commits

The public repo has 26 commits, from 2026-11-22 to 2026-12-02. 25 of them are from November.

The release tags are `v0.1.0`, `v0.1.1`, `v0.1.2`, and `v0.1.4` to `v0.1.7`. There is no `v0.1.3` tag. The changelog says 0.1.3 was "Not released. Apple rejected the build because of the debug entitlement."

The commits for this story, oldest first:

- [b435e9f](https://github.com/isatimur/ai-usage-meter/commit/b435e9f), 2026-11-23: find the Claude login when the Keychain holds two items; add Swift tests.
- [17dfa4e](https://github.com/isatimur/ai-usage-meter/commit/17dfa4e), 2026-11-23: release 0.1.3.
- [8dce911](https://github.com/isatimur/ai-usage-meter/commit/8dce911), 2026-11-24: drop the debug entitlement so Apple can notarize; release 0.1.4.
- [18019d3](https://github.com/isatimur/ai-usage-meter/commit/18019d3), 2026-11-26: stop repeated Keychain prompts when the Claude login has expired; release 0.1.7.

## Fault 1: two Keychain items, and macOS returned the one with no login

The 0.1.1 entry says Claude plan limits disappeared "when Claude Code left two items in the Keychain and macOS returned the one with no login." The fix: "The app now tries every item, newest first."

In `app/Sources/Credentials.swift`, the app first lists the attributes of every item under the service name. A code comment says: "Listing attributes never asks for a password." It sorts the items by modification date, newest first. Then it reads each item until one holds `claudeAiOauth.accessToken`.

The same commit added Swift unit tests for this choice.

## Fault 2: a debug entitlement that blocked notarization

The 0.1.4 entry says earlier builds "were signed with a debug entitlement (`get-task-allow`). Apple refuses to notarize that." The 0.1.0 entry had listed a "signed and notarized DMG through the release workflow".

The fix sits in `scripts/build-app.sh`. Both signing paths pass `CODE_SIGN_INJECT_BASE_ENTITLEMENTS=NO` to `xcodebuild`. After the build, the script calls `scripts/check-entitlements.sh`, which runs this check:

```sh
ENT="$(codesign -d --entitlements - "$APP" 2>&1)"
if echo "$ENT" | grep -q "com.apple.security.get-task-allow"; then
  echo "error: $APP is signed with com.apple.security.get-task-allow (a debug entitlement)." >&2
  exit 1
fi
```

From 0.1.4, the changelog says, "the release build is now notarized by Apple and the ticket is stapled." With a signing identity and a notary profile set, `scripts/package.sh` runs `xcrun notarytool submit --wait`, then `xcrun stapler staple`. One day earlier, commit [ee39506](https://github.com/isatimur/ai-usage-meter/commit/ee39506) changed the release workflow. Without notary credentials, it now ships a DMG that is signed but not notarized, and the release note says so.

The build script also explains a related prompt. "An ad-hoc signature changes on every build, so macOS forgets 'Always Allow' for the Keychain each time."

## Fault 3: repeated prompts after the Claude login expired

The 0.1.7 entry says: "When the Claude login had expired, the app read the Keychain on every 5-minute poll and found the same expired token each time." A code comment gives the reason: "Claude Code refreshes the item only while it runs."

The fix is a small `TokenCache` in memory. When the API reports an expired login, the app keeps the old token and shows "login expired". It reads the Keychain again only after `holdOff`, which is `30 * 60` seconds. If that read returns the same expired token, a new wait starts.

0.1.7 also stores the account name of the item that held the login. The next read tries that item first. The code comment says this means "one macOS prompt, not one per item."

The current code also waits 60 minutes after the user denies the prompt, before it asks again. A code comment says the wait ends when the user asks again: "switch toggled, Refresh pressed".

0.1.7 added a trace of each Keychain read to the macOS log, with no token and no account name. Read it with:

```sh
/usr/bin/log show --last 1h --predicate 'subsystem == "app.aiusagemeter.AIUsageMeter"'
```

The full path matters. Commit [6cbd5f3](https://github.com/isatimur/ai-usage-meter/commit/6cbd5f3) changed the docs because zsh shadows `log`.

## What the tests cover

`app/Tests/CredentialsTests.swift` tests the item choice and the token cache with fake reads. One test stores a token, marks it expired, and checks that the cache still serves it at 5 minutes and returns nothing at 31 minutes. Another checks that the same expired token starts a new wait.

Two build checks sit next to these tests. Since 0.1.2, CI also runs the Swift tests as x86_64. `build-app.sh` runs `check-entitlements.sh` on the built app after each build.

## What is not measured

- The repo gives no count of Keychain prompts before or after 0.1.7.
- The test file contains no test that calls the real Keychain or shows the macOS prompt.
- The repo holds no Apple rejection log for 0.1.3. The only record is the changelog line.
- Nobody ran the tests or the build for this post. The facts come from the repo files and the commit list.

*How this post was made: an AI agent drafted it from the listed sources (the project files and the git history), a second agent reviewed it, and Timur merged it.*
