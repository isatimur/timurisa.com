title: How I let an AI agent place real phone calls: Twilio, GPT-Live and a retry queue
slug: ai-phone-agent-twilio-gpt-live-bridge-and-campaign-queue
excerpt: The call path from laptop to phone, the goodbye-word hang-up, a scenario file, a campaign queue with retries and a probably-blocked rule, consent rules, what is tested, and three steps to turn it on.
category: AI agents
category: Voice
category: Python
date: 2026-12-19T12:00:00.000Z

How do you let an AI agent place a real phone call, and keep it from calling the wrong people? This post is for developers who want to build the same thing. It shows the call path, one trick for hanging up, the scenario file, the retry queue, the consent rules, and what the tests cover. It describes my own project, `call-agent`. There is also an [interactive explainer](/explainers/ai-phone-agent/) of the call.

## How one call flows

The path has five parts: my laptop, Twilio, a tunnel, a Python bridge, and the GPT-Live model. Then the audio comes back the same way.

`call.py` asks Twilio to dial the target. It sends inline TwiML with a `<Connect><Stream>` element. The stream URL points at the tunnel and carries two parameters: the scenario name and a secret token. Twilio streams the call audio as G.711 μ-law at 8 kHz over a WebSocket to `realtime_server.py`. The server listens on 127.0.0.1:8765 and refuses a stream without the token. A `cloudflared` tunnel makes it reachable from Twilio.

`gpt-live-1.1` does not run on the Realtime API. The API answers "not supported in realtime mode". The model has its own Live API at `wss://api.openai.com/v1/live/sessions`. It accepts Twilio's 8 kHz μ-law audio directly (`audio/pcmu`, 8000 Hz), so the bridge converts nothing. The server picks the bridge by model name: `gpt-live-*` uses `LiveCall`, any other model uses the Realtime `Call`. The model handles interruptions itself, so the server sends no `clear` to Twilio.

The server ends a call after 300 seconds. After the call it writes a result file with the transcript and a summary. The summary is written in Russian by `gpt-5.4-mini`.

## The hang-up trick

GPT-Live has no hang-up tool. The Realtime bridge has one, `end_call`.

For GPT-Live, the prompt tells the agent to end the call with one goodbye word: "Adeus", "Goodbye" or "До свидания". The server reads the agent's transcript. When it sees the goodbye word and then 1.5 seconds of quiet, it sends Twilio a mark and waits for the audio to play. Then it hangs up through the Twilio REST API. A fallback timer, 10 seconds by default, hangs up if the mark never comes back.

## The scenario file

A scenario is one JSON file in `voice-caller/scenarios/`. The fields are `name`, `language` (`pt-PT`, `en` or `ru`), `first_message`, `system_prompt`, `summary_fields` and `targets`.

`lord_chitchat.json` is a friendly chat scenario in which the agent calls me. `casino_feedback.json` is a customer feedback call. Its prompt says:

- The agent says at the start that it is an AI.
- It offers no bonus, free play, credit or other incentive to gamble.
- If the person mentions a gambling problem, it names the SICAD Linha Vida (1414), says it will mark the person for no more calls, and ends the call.
- It asks for no card, bank or ID data.

## The campaign queue

A campaign is one scenario, a list of people to call, and a retry policy. `campaigns.py` keeps the state in SQLite, and its `decide()` function holds the retry rules. `campaign_worker.py` places the calls through Twilio. `campaign_server.py` gives an HTTP API with an admin page and a read-only portal page. The portal shows no phone numbers and no transcripts.

The default policy is three attempts, waits of 30, 240 and 1440 minutes, Monday to Friday from 10:00 to 19:00 in Europe/Lisbon, and one call at a time. A retry that falls outside the window moves to the next window start.

These rules set the task status:

- `no-answer`, `failed`, and a `completed` call under 10 seconds wait for the next retry.
- Some Twilio error codes (21211, 21214, 21217, 13223, 13224) give `invalid_number` at once.
- When the attempts run out, the task is `unreachable`.
- A summary or transcript that says "do not call" gives `opted_out`.

## The probably-blocked rule

One family phone returned `busy` five times, from two countries. The cause looked like a block or Do Not Disturb. So the queue has a rule. By default, `busy` three times in a row (the `busy_streak_limit` setting), across at least two distinct hours, ends in `probably_blocked`. The task gets no more retries, and a person checks the number.

## Consent rules

A scenario with `"consent_required": true` calls only the targets marked `"consent": true`. The others become `skipped_no_consent`. In Portugal, automated marketing calls need the person's prior consent (Lei 41/2004). For a casino feedback campaign, the README says to remove self-excluded players, using the SRIJ list, before any call.

The README lists two items as not checked: the rules on AI disclosure and call recording in Portugal and the EU.

## What worked, and what did not

On 18 and 19 December I called family phones, in Russian and in English. The agent talked and hung up by itself.

Three limits came up. Calls to +1 numbers (US and Canada) fail with Twilio error 21216, because this account needs a Business profile. A US Twilio number cannot call US numbers from this account either. And a phone with Do Not Disturb answers `busy` at once.

## What is tested and what is not

The campaign code has 59 tests. The bridge has 3. All of them use fakes for Twilio and OpenAI, and they place no calls. On 19 December I also ran the real `gpt-live-1.1` against a fake Twilio stream. The greeting came word for word, the agent understood a pt-PT answer, said "Adeus", and the bridge hung up.

The campaign queue has not run a real customer campaign. I have not measured call cost per minute.

## Turn it on in three steps

Load your secrets first: `set -a; source ~/.config/call-agent.env; set +a`. The file needs `OPENAI_API_KEY`, `REALTIME_STREAM_TOKEN` and the Twilio credentials.

1. Start the bridge: `python3 realtime_server.py`
2. Start the tunnel: `cloudflared tunnel --url http://127.0.0.1:8765`. Copy the `https://….trycloudflare.com` address.
3. Place a test call to your own phone: `REALTIME_PUBLIC_URL=wss://<that host> python3 -I call.py ../voice-caller/scenarios/dishwasher.json --engine openai --to <your number> --anytime`

For a campaign, keep the bridge and the tunnel running. Add `CAMPAIGN_ADMIN_TOKEN` to the env file, and set `CALLER_ID`, the number the worker dials from. Then run `python3 -I campaign_server.py` with the same `REALTIME_PUBLIC_URL`. It listens on port 8766.

*How this post was made: an AI agent drafted it from the project files listed in the repo, a second agent reviewed it, and Timur merged it.*
