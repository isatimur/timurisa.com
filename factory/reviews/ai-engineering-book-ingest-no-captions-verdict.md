# Review: ai-engineering-book-ingest-no-captions-verdict

Sources opened: the post, the sidecar, `factory/WRITING-STANDARD.md`, `factory/evidence/ai-engineer-book.txt`, `ingest_ai_engineer_videos.py` (lines 100-280, 890-905), `retry_ingest.py` (lines 1-40), `99_Meta/scripts/README.md` (Invariants), and `content/posts/archive.json` (both internal links).

Re-check after the edit to the first code block:
- Block 1 now shows source line 138, then `# …`, then the `_NO_SUBTITLES` tuple. The line and the tuple (source lines 141-146) match the source verbatim: four strings, same order. The `# …` marks the cut of source lines 139-140.
- Block 2 shows source lines 203, 204, then `# …`, then 212, 213, 214. It matches verbatim, minus indentation. The `# …` stands for the comment at lines 205-211.
- The sidecar (line 66) still says "full three-line comment, quoted verbatim". That note is stale. It is a sidecar issue, not a post problem.

Quotes that match the source word for word: "marks the talk permanently ingested with no transcript and nothing ever retries it"; "a permanent verdict"; "while YouTube returned HTTP 429 — captions existed for every one of them"; "the same three returned 429 the moment the unpaced loop asked for them"; "exactly one of 206 was returning 429 while the rest downloaded fine"; "while the same command succeeded by hand in 10 seconds"; "downloaded fine by hand minutes later"; "while the talk has both en and en-orig auto-captions"; "one more attempt later and loses nothing"; "KNOWN LIMIT: this has never fired, and as written it cannot."; "was NOT detected"; "untested".

Numbers that match: 16 of 18; three talks; 1 of 206; 5 / 3 / exp=5:120; about 30 minutes; 10-video run, an hour, 10 seconds; two talks, 37 others; 1455 notes, zero `unavailable`; 78 / 79 / 77; 17 and 343; yt-dlp 2026.10.26; deno 2.9.8 and 1.41; sleeps 2 / 3 and 8 / 15; 3 attempts; 3 h to 24 h.

Evidence file: hashes, dates and subjects match for 3406ef8, 3406942, a4a10f4, a5a26db, ed4d56a, 12ba67f, b7d16bf, 03b08e3, 1d64e87 and cc242bd. The post's "oldest first" order is right (the evidence lists newest first). Both `/blog/` links exist in `archive.json`.

Writing standard: real question, plain title, answer and audience in the first two paragraphs, descriptive headings, numbers and commit links, a "What is not measured" section, and the "How this post was made" line. No run is claimed. No client or employer names, no secrets, no copied external text. The closing section adds limits and does not restate the article.

Nits (not problems):
- "left alone on purpose" and "making 'unavailable' easier to earn…" change the case of the first letter and the nested quote marks. The words are unchanged.
- The toolchain comment is tied to cc242bd by subject and date only. That is a fair reading.
- "three ingest commits on 2026-10-30" excludes the two `corpus: ingest` batch commits of that day. The post names the batches later, so the meaning is clear.

Checked: 59 sentences
VERDICT: PASS
