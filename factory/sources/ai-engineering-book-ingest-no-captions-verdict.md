# Sources: ai-engineering-book-ingest-no-captions-verdict

Primary: the runner's git evidence (`factory/evidence/ai-engineer-book.txt`), the ingest script (`~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py`, lines 100-280 and 876-923), the retry loop (`~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/retry_ingest.py`, lines 1-60), and the scripts README (`~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/README.md`).

Pick note: the first unchecked backlog item reads `~/.claude/projects`, which is outside `factory/sources.txt`. The `[research]` items belong to the research lane. This is the next unchecked build topic. The backlog slug `ai-engineering-book-captions-are-not-proof` reads as a claim the repo does not make (the repo says an absent subtitle file is not proof of no captions). The draft uses the neutral slug `ai-engineering-book-ingest-no-captions-verdict`.

## Intro

- Repo URL https://github.com/isatimur/ai-engineering-book-lab.
  Source: factory/evidence/ai-engineer-book.txt
- The repo holds the corpus behind the book "From Copilot to Colleague"; link /blog/from-copilot-to-colleague-the-book.
  Source: content/posts/archive.json (line 9257, "current": "from-copilot-to-colleague-the-book"); factory/sources/ai-engineering-book-diagram-truth-gate.md (Intro, which cites ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/README.md lines 1-3)
- Five fixes from October 2026 (title count; excerpt lists rate limit, unpaced loop, half-hour grind, absent subtitle file, unknown error).
  Source: factory/evidence/ai-engineer-book.txt (3406ef8 2026-10-10, 3406942 2026-10-13, a4a10f4 / a5a26db / ed4d56a 2026-10-30)
- The answer now: only when `yt-dlp` says so in words; anything else leaves the talk queued; the check "has never fired".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 138-140, 149)

## Why a wrong "no captions" note is permanent

- The ingest fetches captions with `yt-dlp` and writes one note per talk into `01_Videos`.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 189-218, 904); ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/README.md (line 55)
- It finds missing talks by a glob of `01_Videos/*.md`; quote "marks the talk permanently ingested with no transcript and nothing ever retries it."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 111-114)
- `unavailable` is "a permanent verdict".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 262-263)

## 10 October

- The docstring of `TranscriptFetchBlocked` records the loss on 2026-10-10. (The draft no longer calls it "the first" loss; the source does not.)
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 108-117)
- On 2026-10-10, 16 of 18 talks became transcript-less notes "while YouTube returned HTTP 429 — captions existed for every one of them."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 114-116)
- Commit 3406ef8, 2026-10-10, subject "ingest: stop recording a rate-limit as "no captions", and unbreak synthesis".
  Source: factory/evidence/ai-engineer-book.txt
- A blocked fetch raises `TranscriptFetchBlocked` and the script writes no note.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 108-117, 894-903)

## 13 October

- Three talks downloaded by hand on 2026-10-13, then "the same three returned 429 the moment the unpaced loop asked for them."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 197-200)
- Commit 3406942, 2026-10-13, subject "ingest: pace the fetch and skip blocked talks instead of halting the batch".
  Source: factory/evidence/ai-engineer-book.txt
- "exactly one of 206 was returning 429 while the rest downloaded fine"; aborting "would let one unfetchable video block every talk behind it".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 898-900)

## 30 October

- Three ingest commits on 2026-10-30; the evidence lists them newest first as ed4d56a, a5a26db, a4a10f4.
  Source: factory/evidence/ai-engineer-book.txt
- a4a10f4 subject "ingest: fail fast on a blocked video instead of grinding for half an hour".
  Source: factory/evidence/ai-engineer-book.txt
- Retry settings were 5 / 3 / exp=5:120; one video could burn ~30 minutes; a 10-video run wrote nothing in an hour while the same command succeeded by hand in 10 seconds.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 205-211)
- a5a26db subject "ingest: an absent subtitle file is not proof the talk has no captions".
  Source: factory/evidence/ai-engineer-book.txt
- `yt-dlp` can exit 0 and write no file; it cost two talks in a batch where 37 others succeeded; both "downloaded fine by hand minutes later".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 259-269)
- ed4d56a subject "ingest: earn "no captions" with an allow-list, not a deny-list".
  Source: factory/evidence/ai-engineer-book.txt
- The first guard asked whether an error looked transient and gave the permanent verdict to everything else; on 2026-10-30 one talk got `unavailable` from an error outside the transient list, "while the talk has both en and en-orig auto-captions."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 232-237)

## The rule now

- The `_NO_SUBTITLES` tuple and its first comment line, quoted verbatim as code. The next two comment lines are cut with a `# …` marker.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 138-146)
- Every other failure raises `TranscriptFetchBlocked`; "costs one more attempt later and loses nothing."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 241-250); ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/README.md (line 41)
- The pacing flags (`--sleep-requests`, `--sleep-subtitles`, lines 203-204) and retry flags (`--retries`, `--extractor-retries`, `--retry-sleep`, lines 212-214) as quoted; the comment at lines 205-211 is cut and marked `# …`.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 197-214)
- `retry_ingest.py`: sleep 8 and 15, 3 attempts, slower than the ingest defaults on purpose; wait doubles 3h -> 24h when nothing could be ingested.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/retry_ingest.py (lines 2-8, 29-35)
- On 30 and 31 October batches of 78, 79 and 77 talks landed (12ba67f, b7d16bf on 2026-10-30; 03b08e3 on 2026-10-31), listed after the three fixes.
  Source: factory/evidence/ai-engineer-book.txt
- 1d64e87, 2026-10-31, "corpus: ingest the last 17 talks, closing the 343-talk backlog".
  Source: factory/evidence/ai-engineer-book.txt

## The known limit

- "KNOWN LIMIT: this has never fired, and as written it cannot."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (line 149)
- `yt-dlp` prints the no-subtitles line on stdout and exits 0; the check reads stderr only on a non-zero exit; a captionless talk stays retryable forever.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 151-156)
- Verified 2026-11-14: 1455 notes in 01_Videos, zero with transcript_status "unavailable"; "Left alone on purpose"; "Making 'unavailable' easier to earn is how 16 of 18 talks were lost on 2026-10-10."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 156-164)
## 14 November: a new toolchain, the same 429

- cc242bd, 2026-11-14, "ingest: record what the yt-dlp dependency actually needs".
  Source: factory/evidence/ai-engineer-book.txt
- yt-dlp 2026.10.26 with deno 2.9.8; deno 1.41 on PATH "was NOT detected"; the same probe on the upgraded stack still answered HTTP 429 on the caption endpoint.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 174-188)
- Link /blog/ai-engineering-book-diagram-truth-gate.
  Source: content/posts/archive.json (line 39941)

## Not measured

- None of the files this post draws on shows a test that runs the allow-list against real `yt-dlp` output. (Scope: the files listed under "Primary" above; no wider search of the repo.)
- Whether the old stack made the rate limiting worse: the code calls it "untested".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (line 188)
- None of these files gives a total of talks lost before the fixes beyond 16 (2026-10-10) and three (2026-10-30: two from the absent file, one from the deny-list). (Scope: the files listed under "Primary" above.)
  Source for the counts: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/99_Meta/scripts/ingest_ai_engineer_videos.py (lines 114-116, 232-237, 259-269)
- The pacing values are choices in code; no file shows a measurement of the rate limit they avoid.
