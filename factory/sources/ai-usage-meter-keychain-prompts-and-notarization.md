# Sources: ai-usage-meter-keychain-prompts-and-notarization

Repo URL and commit hashes: factory/evidence/ai-usage-meter.txt (repo: https://github.com/isatimur/ai-usage-meter).

## Title, excerpt and intro

- ai-usage-meter is a macOS menu-bar app that shows what AI coding tools cost.
  Source: ~/Dev/ai-usage-meter/README.md (line 7)
- The three faults and their fixes fall between 23 and 26 November 2026, in releases 0.1.1 to 0.1.7.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (lines 12-44)
  Source: factory/evidence/ai-usage-meter.txt (commits b435e9f, 8dce911, 18019d3)
- The post says how each of the three faults was fixed. It shows fix code only for fault 2 and for the unreleased follow-up; faults 1 and 3 are described in prose.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (lines 14-16, 29, 42)
- The follow-up fix is not in a release yet.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (lines 5-10, `[Unreleased]`)
  Source: factory/evidence/ai-usage-meter.txt (newest tag v0.1.7)
- The app reads a login that another tool stores in the Keychain, and is distributed as a DMG and through Homebrew.
  Source: ~/Dev/ai-usage-meter/README.md (lines 45-51, 98)

## The release timeline, 23 to 26 November

- b435e9f, 2026-11-23: "fix: find the Claude login when the Keychain holds two items; add Swift tests". 2c3e482, the same day: "chore: release 0.1.1".
  Source: factory/evidence/ai-usage-meter.txt
- 17dfa4e, 2026-11-23: "chore: release 0.1.3". The tag list has no v0.1.3.
  Source: factory/evidence/ai-usage-meter.txt
- 0.1.3 is marked "Not released."
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (line 33)
- 8dce911, 2026-11-24: "fix(build): drop the debug entitlement so Apple can notarize; release 0.1.4".
  Source: factory/evidence/ai-usage-meter.txt
- 18019d3, 2026-11-26: "fix(app): stop repeated Keychain prompts when the Claude login has expired; release 0.1.7".
  Source: factory/evidence/ai-usage-meter.txt

## Fault 1: two Keychain items under one service name

- Claude plan limits are opt-in and read the Keychain item "Claude Code-credentials", where Claude Code keeps its login.
  Source: ~/Dev/ai-usage-meter/README.md (lines 98, 108)
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift (lines 79, 152)
- Quote "disappeared when Claude Code left two items in the Keychain and macOS returned the one with no login".
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (line 42)
- Quote "can hold other logins only (MCP servers, for example)".
  Source: ~/Dev/ai-usage-meter/app/Tests/CredentialsTests.swift (line 12)
- The app lists the items, sorts newest first, and uses the first one that holds a Claude login.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (line 42)
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift (lines 101-122, 184-205)
- Quote: listing attributes "never asks for a password".
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift (line 101)
- Reading an item can raise a macOS prompt.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift (lines 15, 123)

## Fault 2: a debug entitlement blocks notarization

- Quote "Apple rejected the build because of the debug entitlement."
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (line 33)
- The entitlement is `get-task-allow`; the build now drops it and fails if it comes back.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (line 29)
- `CODE_SIGN_INJECT_BASE_ENTITLEMENTS=NO` is passed in the Developer ID branch and in the ad-hoc branch; the entitlement check runs on the built app.
  Source: ~/Dev/ai-usage-meter/scripts/build-app.sh (lines 30-42)
- The script excerpt.
  Source: ~/Dev/ai-usage-meter/scripts/check-entitlements.sh (lines 6-10)
- CI runs `scripts/package.sh` on pull requests; `package.sh` calls `build-app.sh`. Releases start from a tag.
  Source: ~/Dev/ai-usage-meter/.github/workflows/ci.yml (lines 3-6, 46-47)
  Source: ~/Dev/ai-usage-meter/scripts/package.sh (line 19)
  Source: ~/Dev/ai-usage-meter/.github/workflows/release.yml (lines 3, 11-13)
- A release build is submitted with `notarytool` and stapled.
  Source: ~/Dev/ai-usage-meter/scripts/package.sh (lines 6-8, 32-34)

## Fault 3: an expired login repeats the Keychain prompt

- The limits are polled every 5 minutes.
  Source: ~/Dev/ai-usage-meter/README.md (line 104)
  Source: ~/Dev/ai-usage-meter/app/Sources/UsageModel.swift (lines 34-35)
- Quotes "found the same expired token each time" and "macOS asked for Keychain access again and again."; the 30-minute wait; "login expired" shown in between.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (line 14)
- Quote "Claude Code refreshes the item only while it runs" (the comment breaks over two lines).
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift (lines 29-30)
- The app remembers the account that held the login and reads that item first.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (line 15)
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift (lines 24-26, 120, 194-200)
- If that item holds no login, the code tries the others.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift (lines 201-204)
- The trace: Keychain reads go to the macOS log with no token and no account name; the `log show` command.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (line 16)
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift (lines 15-18)
- 6cbd5f3: "docs: use /usr/bin/log in the trace command (zsh shadows log)".
  Source: factory/evidence/ai-usage-meter.txt

## The side effect: a fresh login ignored for 30 minutes

- Quote "kept the old Claude token for 30 minutes, even when Claude Code had already refreshed it".
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (line 9)
- While the token is marked expired, the app lists attributes and looks at the change date, with no prompt. A change after the last read ends the wait.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift (lines 41-62, 85-93, 154-166)
- The `keychainChanged` code excerpt.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift (lines 53-56)
- Test: the same expired token starts a new wait.
  Source: ~/Dev/ai-usage-meter/app/Tests/CredentialsTests.swift (lines 102-112, 145-155)
- Test: a changed item does not drop a good token.
  Source: ~/Dev/ai-usage-meter/app/Tests/CredentialsTests.swift (lines 127-134)
- A 401 means an expired login. A 403 means the server refused the request, and "the login may be fine". Both fixes are under `[Unreleased]`.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md (lines 5-9)
- a92c42b, 2026-12-14: "fix(limits): tell an expired login from a refused request, per tool". It is the newest commit; v0.1.7 is the newest tag.
  Source: factory/evidence/ai-usage-meter.txt
- The telemetry post exists.
  Source: content/posts/archive.json (slug `ai-usage-meter-read-first-then-switch-off-telemetry`)

## Not measured

- The number of Keychain prompts before and after 0.1.7. No file gives a count.
- Sample output of the trace command. No file read for the post shows it.
- Whether "Always Allow" was set when the prompts repeated. The README tells users to choose it.
  Source: ~/Dev/ai-usage-meter/README.md (line 108)
- The ad-hoc signature changes on every build, "so macOS forgets "Always Allow" for the Keychain each time".
  Source: ~/Dev/ai-usage-meter/scripts/build-app.sh (lines 5-6)
- The text of Apple's rejection. The CHANGELOG gives only the cause (line 33).
- No command was run for this post, so it reports no test result.
- Which commit made the change-date fix. The CHANGELOG lists it under `[Unreleased]`; the subject of a92c42b names only the expired and refused split. The post does not assign it to a commit.
- Whether 0.1.0 to 0.1.2 were notarized. The CHANGELOG entry for 0.1.0 mentions a "signed and notarized DMG through the release workflow", while the entry for 0.1.4 says the release build "is now notarized". The post makes no claim about the earlier releases.
