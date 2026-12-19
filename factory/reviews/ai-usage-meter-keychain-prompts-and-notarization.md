# Review: ai-usage-meter-keychain-prompts-and-notarization

Sources opened: CHANGELOG.md, README.md, app/Sources/Credentials.swift, app/Sources/UsageModel.swift (grep), app/Tests/CredentialsTests.swift, scripts/build-app.sh, scripts/check-entitlements.sh, scripts/package.sh, .github/workflows/release.yml, factory/evidence/ai-usage-meter.txt, content/posts/archive.json (slug grep).

Notes (checked, not problems):
- Commit count (26), date range (2026-11-22 to 2026-12-02), 25 in November, tag list with no v0.1.3, and the hashes, dates and order of b435e9f, 17dfa4e, 8dce911, 18019d3, ee39506 and 6cbd5f3 all match the evidence file.
- Every quote matches its source word for word: the 0.1.1, 0.1.3, 0.1.4, 0.1.0 and 0.1.7 changelog lines; "Listing attributes never asks for a password."; "Claude Code refreshes the item only while it runs."; "one macOS prompt, not one per item."; "switch toggled, Refresh pressed"; the ad-hoc signature comment in build-app.sh; the check-entitlements.sh block; and the `/usr/bin/log show` command.
- "The next read tries that item first" is more exact than the changelog's "reads only that one". `pickClaudeLogin` moves the preferred account to the front and falls back to the others. The post follows the code, which is correct.
- The 60-minute wait is `backoff = 60 * 60`, set on a denial. `resetBackoff()` is called on a forced refresh (UsageModel.swift:46). The post presents it as current code and does not date it.
- `holdOff = 30 * 60`. The tests check 5 and 31 minutes and the new wait after the same token. Both build checks match their sources.
- "One day earlier" is correct: ee39506 is dated 2026-11-23 and 0.1.4 (8dce911) is dated 2026-11-24.
- Writing standard: the post opens with a real question, says who it is for and what the reader gets, uses headings that carry the story and a plain title, gives a "What is not measured" section that adds facts and does not restate the article, and ends with the disclosure line. It claims no run that did not happen. It names no client or employer, quotes no external text, and shows no secret.

Checked: 66 sentences
VERDICT: PASS
