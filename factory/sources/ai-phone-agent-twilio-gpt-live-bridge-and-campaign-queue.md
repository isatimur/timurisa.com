# Sources for ai-phone-agent-twilio-gpt-live-bridge-and-campaign-queue

Note: `~/Dev/miraia-birthday/call-agent` is not in `factory/sources.txt`. The owner asked for this post and named the paths.

## Call flow

- Claim: `call.py` asks Twilio to dial the target with inline TwiML holding `<Connect><Stream>`, with the scenario name and a token as parameters.
  Source: ~/Dev/miraia-birthday/call-agent/call.py (function `realtime_twiml`, `call_one_openai`)
- Claim: Twilio streams G.711 mu-law 8 kHz over a WebSocket to `realtime_server.py`; the server listens on 127.0.0.1:8765; `cloudflared tunnel --url http://127.0.0.1:8765` makes it reachable; the server refuses a stream without the token.
  Source: ~/Dev/miraia-birthday/call-agent/README.md (Engine 2)
- Claim: `gpt-live-1.1` does not run on the Realtime API ("not supported in realtime mode").
  Source: owner session 2026-12-19
- Claim: GPT-Live has its own API at `wss://api.openai.com/v1/live/sessions`; audio is `audio/pcmu` at 8000 Hz both ways, so no conversion; the server picks the bridge by model name (`gpt-live-*` uses `LiveCall`, else Realtime `Call`); the model handles interruptions, so the server sends no `clear`.
  Source: ~/Dev/miraia-birthday/call-agent/README.md (GPT-Live); ~/Dev/miraia-birthday/call-agent/realtime_server.py (`MODEL`, audio formats, `LiveCall` selection)
- Claim: accepts Twilio 8 kHz mu-law audio directly.
  Source: owner session 2026-12-19
- Claim: the server ends a call after 300 s; it writes a result file with transcript and a Russian summary made by `gpt-5.4-mini`.
  Source: ~/Dev/miraia-birthday/call-agent/README.md (Engine 2); ~/Dev/miraia-birthday/call-agent/realtime_server.py (`MAX_CALL_SECONDS`, `summarize`)

## Hang-up

- Claim: the Realtime bridge has an `end_call` tool; GPT-Live has no hang-up tool.
  Source: ~/Dev/miraia-birthday/call-agent/README.md; ~/Dev/miraia-birthday/call-agent/realtime_server.py (tool `end_call`); owner session 2026-12-19
- Claim: the prompt makes the agent end with one goodbye word ("Adeus", "Goodbye", "До свидания"); the server watches the transcript; after the word and 1.5 s of quiet it waits for Twilio to play the audio, then hangs up through the Twilio REST API; a fallback timer defaults to 10 s.
  Source: ~/Dev/miraia-birthday/call-agent/README.md (GPT-Live); ~/Dev/miraia-birthday/call-agent/realtime_server.py (`GOODBYE_QUIET_SECONDS`, `watch_goodbye`, `hang_up_after_playback`, `HANGUP_FALLBACK_SECONDS`, `twilio_hangup`)

## Scenario

- Claim: fields `name`, `language`, `first_message`, `system_prompt`, `summary_fields`, `targets`; languages `pt-PT`, `en`, `ru`.
  Source: ~/Dev/miraia-birthday/voice-caller/scenarios/casino_feedback.json; ~/Dev/miraia-birthday/call-agent/README.md (Languages)
- Claim: `lord_chitchat.json` is a friendly chat scenario in which the agent calls the owner.
  Source: ~/Dev/miraia-birthday/voice-caller/scenarios/lord_chitchat.json
- Claim: casino prompt rules (says it is an AI; no bonus, free play, credit or incentive; SICAD Linha Vida 1414; marks the person for no more calls; no card, bank or ID data).
  Source: ~/Dev/miraia-birthday/voice-caller/scenarios/casino_feedback.json

## Campaign queue

- Claim: a campaign is one scenario, a list of people and a retry policy; SQLite store; `decide()` holds the rules; worker places calls through Twilio; server has HTTP API, admin page and portal; portal shows no numbers or transcripts.
  Source: ~/Dev/miraia-birthday/call-agent/README.md (Campaigns); ~/Dev/miraia-birthday/call-agent/docs/campaign-api.md
- Claim: default policy: 3 attempts, waits 30/240/1440 minutes, Monday to Friday 10:00-19:00 Europe/Lisbon, one concurrent call; a retry outside the window moves to the next window start.
  Source: ~/Dev/miraia-birthday/call-agent/campaigns.py (`DEFAULT_POLICY`); ~/Dev/miraia-birthday/call-agent/docs/campaign-api.md
- Claim: `no-answer`, `failed` and a `completed` call under 10 s wait for retry; error codes 21211, 21214, 21217, 13223, 13224 give `invalid_number`; attempts used up give `unreachable`; "do not call" gives `opted_out`.
  Source: ~/Dev/miraia-birthday/call-agent/campaigns.py (`decide`, `INVALID_NUMBER_CODES`, `MIN_TALK_SECONDS`, `OPT_OUT_MARKERS`)
- Claim: `busy` on 3 attempts in a row across at least 2 distinct hours gives `probably_blocked`, no more retries, a person checks.
  Source: ~/Dev/miraia-birthday/call-agent/campaigns.py (`busy_streak`, `streak_spans_different_hours`, `decide`); owner session 2026-12-19
- Claim: one number returned busy 5 times from two countries (a block or Do Not Disturb), which led to the rule.
  Source: owner session 2026-12-19

## Consent

- Claim: `"consent_required": true` calls only targets with `"consent": true`; others become `skipped_no_consent`.
  Source: ~/Dev/miraia-birthday/call-agent/campaign_worker.py (`tick`); ~/Dev/miraia-birthday/call-agent/campaigns.py (`needs_consent`)
- Claim: in Portugal, automated marketing calls need prior consent (Lei 41/2004); for a casino, remove self-excluded players (SRIJ list) before any call.
  Source: ~/Dev/miraia-birthday/call-agent/README.md (Calls to customers need consent)
- Claim: AI disclosure and call recording rules in Portugal and the EU are listed as not checked.
  Source: ~/Dev/miraia-birthday/call-agent/README.md (Honest status)

## Real calls and limits

- Claim: real calls on 18 and 19 December to family phones, in Russian and English, worked and the agent hung up by itself.
  Source: owner session 2026-12-19
- Claim: a US Twilio number cannot call US numbers from this account (error 21216, needs a Business profile).
  Source: owner session 2026-12-19; ~/Dev/miraia-birthday/call-agent/README.md (Limits found on 2026-12-18)
- Claim: a phone with Do Not Disturb answers `busy` at once.
  Source: ~/Dev/miraia-birthday/call-agent/README.md (Limits found on 2026-12-18)

## Tests

- Claim: 59 campaign tests and 3 bridge tests pass, all with fakes, no calls placed.
  Source: owner session 2026-12-19; ~/Dev/miraia-birthday/call-agent/test_campaigns.py; ~/Dev/miraia-birthday/call-agent/test_realtime.py
- Claim: on 2026-12-19 the real `gpt-live-1.1` was checked with a fake Twilio stream: greeting word for word, pt-PT answer understood, "Adeus", hang-up.
  Source: ~/Dev/miraia-birthday/call-agent/README.md (GPT-Live)
- Claim: the campaign queue has not run a real customer campaign.
  Source: owner session 2026-12-19

## Turn it on

- Claim: env file needs `OPENAI_API_KEY`, `REALTIME_STREAM_TOKEN`; Twilio credentials are checked at start; commands for the three terminals; `CAMPAIGN_ADMIN_TOKEN` for campaigns; campaign server on port 8766.
  Source: ~/Dev/miraia-birthday/call-agent/README.md; ~/Dev/miraia-birthday/call-agent/realtime_server.py (env check)

## Explainer and setup additions

- Claim: an interactive explainer of the call is published at /explainers/ai-phone-agent/ by this PR (file public/explainers/ai-phone-agent/index.html, copied from the project's explainer/index.html).
  Source: owner session 2026-12-19; ~/Dev/miraia-birthday/call-agent/explainer/index.html
- Claim: for a campaign, the bridge and tunnel must be up; the worker reads `CALLER_ID`.
  Source: ~/Dev/miraia-birthday/call-agent/README.md (Campaigns and retries); ~/Dev/miraia-birthday/call-agent/campaign_worker.py (`place_and_wait`)
- Claim: calls to +1 (US, Canada) fail with Twilio error 21216.
  Source: ~/Dev/miraia-birthday/call-agent/README.md (Limits found on 2026-12-18)

## Not measured

- Twilio cost per minute to Portugal and the model cost per call (README: not checked).
- Latency of the bridge.
- Any real customer campaign.
