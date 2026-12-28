# Sources: ai-usage-meter-plan-limits-from-the-status-line

## Topic and slug

- First unchecked backlog item whose source is in the allowlist. The unchecked item above it reads `~/.claude/projects`, which is outside the allowlist, and the `[research]` items belong to the research lane. The slug is unchanged.
  Source: factory/backlog.md, factory/sources.txt

## Title, excerpt and opening paragraph

- ai-usage-meter is at https://github.com/isatimur/ai-usage-meter.
  Source: factory/evidence/ai-usage-meter.txt
- It is a macOS menu-bar app with a command-line tool, `aium`, and it tracks Claude Code and Codex usage.
  Source: ~/Dev/ai-usage-meter/README.md, ~/Dev/ai-usage-meter/CHANGELOG.md
- Claude Code passes its 5-hour and weekly limits to the status line command; `aium` saves them (0.1.9). The app then makes no Keychain read for Claude while the capture is fresh.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md, ~/Dev/ai-usage-meter/README.md
- 0.1.8 fixed long prompts that "cost too little".
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- First paragraph, answer 1: Claude Code passes its limits to the status line command, and `aium statusline` saves them.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md, ~/Dev/ai-usage-meter/README.md
- First paragraph, answer 2: some models "charge more for the whole request over a size", and the 0.1.8 entry says "The app now uses those prices", so the app did not use them before 0.1.8.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md

## Three commits in three days

- 9cf2fc1, 2026-12-18, "fix(pricing): charge long-context rates when a request's prompt is over a model's threshold (#37)"; release commit 0c56816 for 0.1.8 is dated 2026-12-18.
  Source: factory/evidence/ai-usage-meter.txt
- ac7fb4c, 2026-12-20, "feat: capture Claude Code's official plan limits through the status line (#40)"; 0f44684, 2026-12-20, "feat: show Claude limits from the status line capture, with no Keychain read (#41)"; release commit 62d878f for 0.1.9 is dated 2026-12-20.
  Source: factory/evidence/ai-usage-meter.txt
- "Three days" counts 2026-12-18 to 2026-12-20 inclusive.
  Source: factory/evidence/ai-usage-meter.txt
- The changes are listed under 0.1.8 and 0.1.9.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Before 0.1.9, the app read the Claude login from the Keychain to get the limits (0.1.1, 0.1.7 and 0.1.8 entries), and macOS asked for access or the login password.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Linked post slug `ai-usage-meter-keychain-prompts-and-notarization` exists.
  Source: content/posts/archive.json

## Set up the status line capture

- The `statusLine` setting with `aium statusline` in `~/.claude/settings.json`; it saves the limits and prints one line.
  Source: ~/Dev/ai-usage-meter/README.md
- Test `statusline_saves_the_capture_and_prints_the_limits_line` sends 93.2 and 41.0 and expects `5h 93% · week 41%`.
  Source: ~/Dev/ai-usage-meter/crates/cli/tests/cli/mod.rs
- It reads no logs, makes no network call and needs no token.
  Source: ~/Dev/ai-usage-meter/README.md
- File name `claude-rate-limits.json`, mode 0600.
  Source: ~/Dev/ai-usage-meter/README.md, ~/Dev/ai-usage-meter/crates/core/src/statusline.rs
- The file holds `captured_at_ms`, and `label`, `percent` and `resets_at_ms` for each window.
  Source: ~/Dev/ai-usage-meter/crates/core/src/statusline.rs
- Test `nothing_else_from_the_payload_is_kept` checks that the session id and the working directory are not stored.
  Source: ~/Dev/ai-usage-meter/crates/core/tests/integration/statusline.rs

## What the capture rejects

- Null and string percents, percents below 0 or above 101 are rejected; 100.5 is clamped to 100. Tests: `null_and_string_percent_are_rejected`, `percent_out_of_range_is_rejected`, `percent_just_over_one_hundred_is_clamped`. The bound is `MAX_ROUNDING_PERCENT = 101.0`.
  Source: ~/Dev/ai-usage-meter/crates/core/tests/integration/statusline.rs, ~/Dev/ai-usage-meter/crates/core/src/statusline.rs
- Past reset times, reset times more than eight days ahead, and reset times in milliseconds are rejected. Tests: `window_that_already_reset_is_dropped`, `reset_more_than_eight_days_ahead_is_rejected`, `reset_in_milliseconds_is_rejected`.
  Source: ~/Dev/ai-usage-meter/crates/core/tests/integration/statusline.rs
- A payload with no limits does not replace a good capture; garbage input and an unwritable data folder still give exit 0. Tests: `statusline_payload_without_rate_limits_keeps_the_good_capture`, `statusline_exits_0_on_garbage_stdin`, `statusline_exits_0_when_the_data_dir_is_unwritable`.
  Source: ~/Dev/ai-usage-meter/crates/cli/tests/cli/mod.rs

## When the app skips the Keychain

- Quote: "While a capture is under 10 minutes old, the app makes no Keychain read and no network call for Claude."
  Source: ~/Dev/ai-usage-meter/README.md
- With no fresh capture (`capture == nil`), the code calls `Credentials.claudeAccess()`, the Keychain path.
  Source: ~/Dev/ai-usage-meter/app/Sources/UsageModel.swift, ~/Dev/ai-usage-meter/crates/core/src/ffi.rs
- The plan-limits switch is off by default; `refreshLimitsIfDue` sets `limits = nil` and returns when `showLimits` is false.
  Source: ~/Dev/ai-usage-meter/README.md, ~/Dev/ai-usage-meter/app/Sources/UsageModel.swift
- The capture replaces only the Claude limits; the Codex limits come from the fetch (`merge`).
  Source: ~/Dev/ai-usage-meter/app/Sources/UsageModel.swift

## Exit codes for a script

- `aium limits`, `--json`, `--warn 80`, default 90, the exit code list, and "The output is still printed for codes 10, 11 and 20."
  Source: ~/Dev/ai-usage-meter/README.md
- `aium limits` prints the saved windows that have not reset yet: "Only windows that have not reset yet are listed." Test: `limits_lists_only_live_windows_and_exits_by_them`.
  Source: ~/Dev/ai-usage-meter/README.md, ~/Dev/ai-usage-meter/crates/cli/tests/cli/mod.rs
- A stale capture exits 20 and still prints its windows. Test: `limits_stale_capture_prints_the_note_and_json_flag`.
  Source: ~/Dev/ai-usage-meter/crates/cli/tests/cli/mod.rs

## Why long prompts cost too little

- Quote: "long prompts cost too little. Some models charge more for the whole request over a size", with Claude Haiku 5.5 over 100K tokens and GPT-5.5, GPT-5.4 and GPT-5.6 over 272K.
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Prompt size is `input + cache_read + cache_write_5m + cache_write_1h`; a tier applies when `prompt > above`, to input, output and cache rates.
  Source: ~/Dev/ai-usage-meter/crates/core/src/pricing.rs
- 100,000 tokens pays base rates; 100,001 pays long rates on input and output. Tests: `prompt_at_or_below_threshold_pays_base_rates`, `prompt_over_threshold_pays_long_rates_on_every_token` (a test model with a 100k threshold).
  Source: ~/Dev/ai-usage-meter/crates/core/tests/integration/pricing.rs
- The Haiku 5.5 test uses 60,000 input tokens and 50,000 cache reads, with long rates 0.5e-6 and 0.05e-6 per token. The test under the threshold uses base rates 0.1e-6 and 0.01e-6.
  Source: ~/Dev/ai-usage-meter/crates/core/tests/integration/claude.rs
- Arithmetic by the writer from those rates: base 60,000 x 0.1e-6 + 50,000 x 0.01e-6 = $0.0065; long 60,000 x 0.5e-6 + 50,000 x 0.05e-6 = $0.0325; the ratio is 5.
  Source: ~/Dev/ai-usage-meter/crates/core/tests/integration/claude.rs

## Two cases to know about long-prompt prices

- Quote: a price override file for such a model "must list the long-prompt keys too, or they are dropped."
  Source: ~/Dev/ai-usage-meter/CHANGELOG.md
- Codex thread totals are used for sessions with no other Codex events, and are priced with `price_flat`, which uses base rates.
  Source: ~/Dev/ai-usage-meter/crates/core/src/cache.rs, ~/Dev/ai-usage-meter/crates/core/src/pricing.rs
- Test `codex_fallback_thread_total_never_gets_long_context_rate`: 5,000,000 GPT-5.5 tokens at 5e-6 each.
  Source: ~/Dev/ai-usage-meter/crates/core/tests/integration/aggregate.rs

## Not measured

- The effect of the 0.1.8 fix on a real user's total: no file read gives a number.
- Keychain prompt counts before and after the capture: no file read gives a number.
- The first Claude Code version that passes the limits to the status line: not stated in the files read.
- The bundled prices come from the LiteLLM table. They were not checked against the providers' price pages.
  Source: ~/Dev/ai-usage-meter/README.md
- The writer ran no commands and no tests. The post describes the current code, not the code at each commit.
