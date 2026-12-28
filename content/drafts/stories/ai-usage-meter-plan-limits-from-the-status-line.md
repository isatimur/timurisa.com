title: Claude plan limits from the status line, and long-prompt prices, in ai-usage-meter 0.1.8 and 0.1.9
slug: ai-usage-meter-plan-limits-from-the-status-line
excerpt: Claude Code passes its 5-hour and weekly limits to the status line command. ai-usage-meter 0.1.9 saves them, so it can show the limits with no Keychain read. Release 0.1.8 fixed long prompts that cost too little. This post shows the setup, the checks, the exit codes and the price rule.
category: Developer workflow
category: AI engineering
date: 2026-12-28T09:30:00.000Z

How can a tool show your Claude plan limits without reading your Claude login? Claude Code passes its limits to the status line command, and `aium statusline` saves them. Why did long prompts show a cost that was too low? Some models charge a higher rate for the whole request over a size, and [ai-usage-meter](https://github.com/isatimur/ai-usage-meter) did not use that rate before 0.1.8. This post is for developers who track Claude Code or Codex usage, or who write a script that must react to a plan limit. You get the status line setup, the exit codes for scripts, and the rule for long-prompt prices.

ai-usage-meter is a macOS menu-bar app with a command-line tool, `aium`. The post covers two of its releases, 0.1.8 and 0.1.9.

## Three commits in three days

- 2026-12-18, [`9cf2fc1`](https://github.com/isatimur/ai-usage-meter/commit/9cf2fc1): charge long-context rates (0.1.8).
- 2026-12-20, [`ac7fb4c`](https://github.com/isatimur/ai-usage-meter/commit/ac7fb4c): capture the plan limits through the status line (0.1.9).
- 2026-12-20, [`0f44684`](https://github.com/isatimur/ai-usage-meter/commit/0f44684): show the captured limits in the app (0.1.9).

Before 0.1.9, the app read the Claude login from the Keychain to get the limits. The [Keychain post](/blog/ai-usage-meter-keychain-prompts-and-notarization) covers the password prompts tied to that read.

## Set up the status line capture

Claude Code hands its 5-hour and weekly limits to the status line command. The README gives this setting for `~/.claude/settings.json`:

```json
{ "statusLine": { "type": "command", "command": "aium statusline" } }
```

`aium statusline` saves the limits and prints one line. A test in the repo sends it 93.2 and 41.0 percent and expects this output:

```text
5h 93% · week 41%
```

The command reads no logs, makes no network call and needs no token. The saved file, `claude-rate-limits.json`, has mode 0600 and holds the capture time, plus a label, a percent and a reset time for each window. A test checks that the session id and the working directory from the payload are not kept.

## What the capture rejects

The parser drops a window when a value looks wrong. The tests cover these cases:

- The percent is null, a string, below 0 or above 101. A value such as 100.5 becomes 100.
- The reset time is in the past, or more than eight days ahead. A reset time in milliseconds fails this check.

A payload with no limits does not replace a good capture. If the input is not JSON, or the save fails, the command still exits 0.

## When the app skips the Keychain

The README says: "While a capture is under 10 minutes old, the app makes no Keychain read and no network call for Claude." When there is no fresh capture, the current code goes back to the Keychain path.

Two limits apply. The plan-limits switch in Settings is off by default, and the app shows no limits until you turn it on. The capture covers Claude only, so Codex limits still come from the network.

## Exit codes for a script

`aium limits` prints the saved windows that have not reset yet, and `--json` prints them as JSON. The README lists the exit codes:

- `0`: all windows are under the warn percent.
- `10`: at least one window is at or over the warn percent.
- `11`: at least one window is at 100 percent.
- `20`: the capture is older than 10 minutes, or all windows have reset.
- `30`: no capture yet.
- `2`: usage error or other failure.

The warn percent is 90 by default. `aium limits --warn 80` changes it. The output is still printed for code 20, so a script must check the code before it uses the numbers.

## Why long prompts cost too little

The 0.1.8 CHANGELOG says: "long prompts cost too little. Some models charge more for the whole request over a size". It names Claude Haiku 5.5 over 100K tokens, and GPT-5.5, GPT-5.4 and GPT-5.6 over 272K.

In the current code, the prompt size is input tokens plus cache reads plus cache writes. With a 100K threshold, a prompt of exactly 100,000 tokens pays the base rate. At 100,001, each token in the request pays the long rate, output included.

One test uses Claude Haiku 5.5 with 60,000 input tokens and 50,000 cache reads. Neither number passes 100,000 alone, but the sum does. These totals are calculated from the rates in the tests:

- Base rates, $0.10 per million input tokens and $0.01 per million cache reads: $0.0065.
- Long-prompt rates, $0.50 and $0.05: $0.0325, five times as much.

## Two cases to know about long-prompt prices

**Price overrides.** The CHANGELOG says an override file for such a model "must list the long-prompt keys too, or they are dropped."

**Codex thread totals.** When the app has only a token total for a Codex thread, the code prices it at base rates.

## What is not measured

- The files read for this post do not say how much the 0.1.8 fix changed a real user's total.
- The files read for this post give no count of Keychain prompts before and after the status line capture.
- The files read for this post do not say which Claude Code version first passes the limits to the status line.
- The prices come from the LiteLLM table bundled in the repo. This post did not check them against the providers' price pages.
- No test run was made for this post.

*How this post was made: an AI agent drafted it from the project files listed in the repo, a second agent reviewed it, and Timur merged it.*
