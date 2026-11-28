# Review: ai-engineering-book-diagram-truth-gate

Method: I read the draft, the sidecar, `factory/evidence/ai-engineer-book.txt`, and the cited sources in `~/Dev/LifeOS/knowledge-bases/ai-engineer-book` (`diagrams/_update_corpus_counts.py`, `diagrams/README.md`, `scripts/test_update_corpus_counts.py`, `.github/workflows/diagrams-check.yml`, `99_Meta/Corpus Stats.md`). I checked each factual sentence against them. This review replaces an older one that judged an earlier draft.

Verified:
- Commits ac32f1b (2026-11-18, #109), 1846b5b (2026-11-18, #111) and 3d3935d (2026-11-15, #85) match the evidence file, including subjects. The link to the book post exists in `content/posts/archive.json`.
- The quotes match the source text. These are "All three were drawn when the corpus held 794 notes and were never revisited", "ask only whether the PNG is newer...", "Freshness is not truth.", "a gate that failed on every new note would be routed around within a week", "compared change labels, and so called any row swap structural", "failed the gate on an unrelated corpus PR, and opened an issue a night", "46% wrong", "parsed as twelve extra themes", "Negative controls", and "are not linted and have no tests".
- The `stat -f %m` story, the "0 stale, 0 missing-source" output and the 2026-11-15 date all come from the workflow comment.
- The `verdict` code block and the `below > above * (1 + tolerance)` line match the script. The default tolerance is 0.05.
- 838 and 834 are in the test comment. The worked arithmetic is correct (838 x 1.05 = 879.9). The draft now says plainly that the live file has moved on (live stats: Evals 909, Agent Architecture 894).
- In the fixture, Coding Agents is the top row (600). Org Design is set to 3x that, so "three times the top row's count" is correct. The near-tie test sets Agent Architecture to Evals + 3, as the draft says.
- The eleventh-theme test expects "10 rows". `MIN_BAR_W = 4.0` and the test for the smallest bar's real count are in the source. `--check` uses a `TemporaryDirectory`. The scheduled run opens an issue on failure.
- The draft no longer says "the gate's tests cover this script only". It now says the tests are for the gate script and quotes the README only about the `_gen_*.py` scripts, which is accurate. The two problems in the old review no longer apply.
- Paragraph length: I counted every paragraph. All have 2 to 4 sentences. The longest are the "How the script derives the counts" opener, the worked-example paragraph and the "What the tests hold" opener, at 4 each.
- Writing standard: it has a real question, an answer in the first paragraph, and descriptive headings. A numbers-and-files section ("What is not measured") says what was not run. It claims no run that did not happen. It has original value (the near-tie failure and the lag-versus-structure rule, drawn from the repo's own account). Its closing line is the required "How this post was made". It has no client names or secrets and no copied external text.

Notes, not problems:
- "The comment says the workflow did not enforce this until 2026-11-15, when the logic moved to `scripts/check_diagram_sync.py`": the comment gives the date and says the logic "now lives" in that script. Tying the move to that date is a small inference. The commit subject for 3d3935d ("make the gate able to fail") supports it.
- The worked example mixes a test-comment count (838) with the live repo state. The draft states this openly, so I did not count it as a problem.

Checked: 71 sentences

VERDICT: PASS
