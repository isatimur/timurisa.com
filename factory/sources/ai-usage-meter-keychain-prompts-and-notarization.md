# Sources: ai-usage-meter-keychain-prompts-and-notarization

## Topic and slug

- Backlog item `ai-usage-meter-keychain-prompts-and-notarization` was the first unchecked item whose source is in the allowlist. The item above it reads `~/.claude/projects`, which is outside the allowlist, and the `[research]` items belong to the research lane. The slug makes no order or "first" claim, so it stays as written.
  Source: factory/backlog.md, factory/sources.txt

## Excerpt and opening paragraph

- ai-usage-meter is at https://github.com/isatimur/ai-usage-meter.
  Source: factory/evidence/ai-usage-meter.txt
- It is a macOS menu-bar app that shows what AI coding tools cost and how much of a plan limit you have used.
  Source: ~/Dev/ai-usage-meter/README.md
- The app reads the "Claude Code-credentials" Keychain item, which Claude Code writes ("Apple's `/usr/bin/security` tool, which Claude Code itself uses to write it").
  Source: ~/Dev/ai-usage-meter/README.md
- macOS asked for Keychain access or the login password "again and again" (0.1.7 and 0.1.8 entries). The subject of "asked" is macOS, as in the CHANGELOG.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- One build (0.1.3) failed Apple notarization because of the debug entitlement.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- The link to the earlier post uses slug `ai-usage-meter-read-first-then-switch-off-telemetry`, present in content/posts/archive.json.
  Source: content/posts/archive.json
- "The current code that carries each fix" (excerpt and first paragraph): the code paragraphs read `Credentials.swift`, the tests and the scripts as they are in the repo now, not at the fix commits b435e9f, 8dce911, 18019d3 or 0571dc9.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift, ~/Dev/ai-usage-meter/app/Tests/CredentialsTests.swift, ~/Dev/ai-usage-meter/scripts/build-app.sh

## The release timeline from the commits

- 35 commits, first 2026-11-22, last 2026-12-20; 25 in 2026-11 and 10 in 2026-12.
  Source: factory/evidence/ai-usage-meter.txt
- Tags v0.1.0 to v0.1.9 with no v0.1.3 (tag list: v0.1.9 v0.1.8 v0.1.7 v0.1.6 v0.1.5 v0.1.4 v0.1.2 v0.1.1 v0.1.0).
  Source: factory/evidence/ai-usage-meter.txt
- Release commit dates: 0.1.1 2c3e482, 0.1.2 2078020, 0.1.3 17dfa4e (all 2026-11-23); 0.1.4 8dce911, 0.1.5 47774bd, 0.1.6 830ef50 (all 2026-11-24); 0.1.7 18019d3 (2026-11-26); 0.1.8 0c56816 (2026-12-18); 0.1.9 62d878f (2026-12-20). The post gives these as commit dates, not as publish dates.
  Source: factory/evidence/ai-usage-meter.txt
- 0.1.3 is marked "Not released".
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md

## Two Keychain items, and macOS returned the wrong one

- The plan-limits feature reads the Keychain item "Claude Code-credentials".
  Source: ~/Dev/ai-usage-meter/README.md, ~/Dev/ai-usage-meter/app/Sources/Credentials.swift
- Quote: "Claude plan limits disappeared when Claude Code left two items in the Keychain and macOS returned the one with no login. The app now tries every item, newest first."
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Fix commit b435e9f, "fix: find the Claude login when the Keychain holds two items; add Swift tests".
  Source: factory/evidence/ai-usage-meter.txt
- Current code lists items with `kSecMatchLimitAll` and reads `kSecAttrModificationDate` for each item.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift
- Quote: "Added Swift unit tests (Keychain item choice, JSON contract with the Rust core), run in CI." (0.1.1 entry)
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Test `testTheFirstItemWithATokenWinsAndNewestComesFirst` asserts `newestFirst(items)` returns the accounts in newest-first order.
  Source: ~/Dev/ai-usage-meter/app/Tests/CredentialsTests.swift

## A debug entitlement that blocked notarization

- Quote 0.1.3: "Not released. Apple rejected the build because of the debug entitlement. Use 0.1.4."
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- 0.1.4: earlier builds signed with `get-task-allow`; "Apple refuses to notarize that"; quote "The release build is now notarized by Apple and the ticket is stapled, so macOS opens it without a warning." (CHANGELOG.md line 41).
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Fix commit 8dce911, "fix(build): drop the debug entitlement so Apple can notarize; release 0.1.4".
  Source: factory/evidence/ai-usage-meter.txt
- `build-app.sh` passes `CODE_SIGN_INJECT_BASE_ENTITLEMENTS=NO` to `xcodebuild`, then runs `check-entitlements.sh` on the built app.
  Source: ~/Dev/ai-usage-meter/scripts/build-app.sh
- `check-entitlements.sh` runs `codesign -d --entitlements -`; when the output holds `com.apple.security.get-task-allow` it prints the error line and exits 1; else it prints `ok: no debug entitlement in <app>`.
  Source: ~/Dev/ai-usage-meter/scripts/check-entitlements.sh
- `package.sh` runs `xcrun notarytool submit ... --wait` and `xcrun stapler staple`.
  Source: ~/Dev/ai-usage-meter/scripts/package.sh
- Commit ee39506 (2026-11-23), "ci(release): ship a signed build when notary credentials are missing"; the workflow builds "a signed, not notarized DMG" when credentials are missing.
  Source: factory/evidence/ai-usage-meter.txt, ~/Dev/ai-usage-meter/.github/workflows/release.yml

## Repeated prompts after the login expired

- Quotes 0.1.7: "macOS asked for Keychain access again and again." and "When the Claude login had expired, the app read the Keychain on every 5-minute poll and found the same expired token each time. It now waits 30 minutes before it reads again, and keeps showing "login expired" in between."
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- `TokenCache` with `holdOff: TimeInterval = 30 * 60`.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift
- Test `testAnExpiredTokenIsNotReadFromTheKeychainAgainForAWhile`: `usable` returns "old" at 5 minutes and nil at 31 minutes.
  Source: ~/Dev/ai-usage-meter/app/Tests/CredentialsTests.swift
- The app "remembers which Keychain item held the login and reads only that one, so one prompt, not one per item"; quote "a trace of every Keychain read to the macOS log (no token, no account name)"; the `/usr/bin/log show` command.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Release commit 18019d3, "fix(app): stop repeated Keychain prompts when the Claude login has expired; release 0.1.7".
  Source: factory/evidence/ai-usage-meter.txt

## Reading the login through /usr/bin/security in 0.1.8

- Quote: "macOS asked for the login password again and again." and the `/usr/bin/security` sentence, "the tool Claude Code itself uses, so no password is normally needed"; "The direct read stays as a fallback."
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Fix commit 0571dc9.
  Source: factory/evidence/ai-usage-meter.txt
- Command `find-generic-password -s <service> -a <account> -w` with service "Claude Code-credentials"; exit 44 is `.notFound`; 128, 51, 36 are `.refused`; other codes are `.failed`, and on `.failed` the code goes on to the direct `SecItemCopyMatching` read.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift
- Quote: "If you click "Deny", or the Keychain is locked, the app does not ask again for an hour."
  Source: ~/Dev/ai-usage-meter/README.md
- `backoff: TimeInterval = 60 * 60`.
  Source: ~/Dev/ai-usage-meter/app/Sources/Credentials.swift
- Quote: after a "login expired" answer the app "kept the old Claude token for 30 minutes, even when Claude Code had already refreshed it. The app now notices that the Keychain item changed (without a prompt) and reads the new login at once."
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md

## No Keychain read while a status line capture is fresh

- 0.1.9 added `aium statusline`; quote "Claude Code passes its official 5-hour and weekly limits to the status line command. `aium` saves them, so the app and the CLI show real limits with no network call and no token." (CHANGELOG.md line 12).
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Quote: "While a capture is under 10 minutes old, the app makes no Keychain read and no network call for Claude."
  Source: ~/Dev/ai-usage-meter/README.md
- Commits ac7fb4c "feat: capture Claude Code's official plan limits through the status line" and 0f44684 "feat: show Claude limits from the status line capture, with no Keychain read".
  Source: factory/evidence/ai-usage-meter.txt

## Not measured

- No count of prompts before or after each fix appears in the repo.
- Apple's rejection message for 0.1.3 is not in the repo.
- The 0.1.0 entry lists a "signed and notarized DMG through the release workflow", and 0.1.4 says the release build is "now notarized". The repo does not say which builds before 0.1.4 Apple notarized.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Which Macs or macOS versions the `/usr/bin/security` read was checked on: no file says.
- The meaning of exit codes 128, 51 and 36 is taken from the app's code only, not checked against Apple documentation.
- The post describes the current code in Credentials.swift and the tests. It does not compare them with the code at each fix commit.
- No test run or test output was read for this post. The writer ran no commands on the repo.
