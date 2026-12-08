# Sources: ai-engineering-book-diagram-truth-gate

Primary: the runner's git evidence (`factory/evidence/ai-engineer-book.txt`), the gate script (`~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py`), its tests (`~/Dev/LifeOS/knowledge-bases/ai-engineer-book/scripts/test_update_corpus_counts.py`), the diagrams README, and the CI workflow.

Pick note: the first unchecked backlog item reads `~/.claude/projects`, which is outside `factory/sources.txt`. The `[research]` items belong to the research lane. This is the next unchecked build topic. The backlog slug makes no claim the repo contradicts, so the draft keeps it.

## Intro

- Repo URL https://github.com/isatimur/ai-engineering-book-lab.
  Source: factory/evidence/ai-engineer-book.txt
- The repo is behind the book "From Copilot to Colleague".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/README.md (lines 1-3; `_update_corpus_counts.py` line 180-181 subtitle "From Copilot to Colleague")
- A pass proves only that the PNG is newer than its source; three diagrams passed two checks while they printed 794 videos for a corpus of 1,468.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 4-13); factory/evidence/ai-engineer-book.txt (ac32f1b subject)
- Link to /blog/from-copilot-to-colleague-the-book.
  Source: content/posts/archive.json (line 9257, "current": "from-copilot-to-colleague-the-book")

## The defect

- Three diagrams quote the corpus size; quote "All three were drawn when the corpus held 794 notes and were never revisited."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 4-10)
- ac32f1b, 2026-11-18, subject "diagrams: three diagrams said 794 videos; the corpus holds 1,468 (#109)".
  Source: factory/evidence/ai-engineer-book.txt
- The three files: `04-theme-corpus-map` (bar chart per theme), `02-autoresearch-machine` (pipeline), `maps/02-methodology-deep-dive`.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 6-8)
- The test file says the printed size was "46% wrong".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/scripts/test_update_corpus_counts.py (lines 4-6)
- "the chart's biggest bar named a theme that had fallen to fourth."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/.github/workflows/diagrams-check.yml (lines 67-71)

## Why two checks passed

- `scripts/check_diagram_sync.py` and `scripts/sync-diagrams.sh --check` reported the diagrams clean; both "ask only whether the PNG is newer than its `.excalidraw` source."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 11-13)
- "Freshness is not truth."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/.github/workflows/diagrams-check.yml (line 67)
- Old step used `stat -f %m`, BSD syntax that GNU coreutils reads as file system; every call errored on ubuntu-latest; the error was swallowed by the `elif`; step printed "0 stale, 0 missing-source" every day; the workflow ("It") did not enforce this until 2026-11-15; "The logic now lives in scripts/check_diagram_sync.py".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/.github/workflows/diagrams-check.yml (lines 13-19)
- 3d3935d, 2026-11-15, subject "diagrams: make the gate able to fail, and re-render the figure it found (#85)".
  Source: factory/evidence/ai-engineer-book.txt

## How the script derives the counts

- Reads `99_Meta/Corpus Stats.md`; parses `- Total notes: N` and `- Name: N` under `## Theme counts`.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/README.md (lines 172-179)
- Rewrites counts, bar widths and colours in the theme map (`04-theme-corpus-map`) by element id (`update_theme_map`).
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 195-209)
- Rewrites only the corpus-size text in the other two diagrams by element id (`update_corpus_mentions`).
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 216-228); ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/README.md (lines 230-234)
- It does not render PNGs; the two commands.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 18-21); README.md (lines 259-260)
- A second run against an unchanged stats file writes nothing.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/README.md (lines 244-245)
- The theme parser did not stop at the next heading; "Frequent speakers" "parsed as twelve extra themes"; it now splits at the next `## ` heading.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/scripts/test_update_corpus_counts.py (lines 16-17); _update_corpus_counts.py (lines 118-120)

## The verdict

- Heading: labels and colours (and missing or extra themes) fail at once; a rank swap and count lag fail only past the 5% tolerance.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 263-265, 270-305, 318-343, 353-363)

- CI runs `python3 diagrams/_update_corpus_counts.py --check`.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/.github/workflows/diagrams-check.yml (lines 78-79)
- `--check` edits copies in a temporary directory and writes nothing.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/README.md (lines 261-262); _update_corpus_counts.py (lines 388-397)
- The `verdict` code block and its three rules.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 318-343)
- The function has two pass paths, used by the diagram: it returns `True, "in sync"` when the temp copies would not change (line 337), and it ends with `True, "<N>% behind, within tolerance <T>%"` when the lag is within tolerance (line 343). The post's excerpt stops before that last line.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 337, 343)
- Structural problems: wrong chapter label, wrong act colour, theme missing from or extra on the chart, ranking out of order.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 270-307); README.md (lines 239-243)
- A wrong chapter label, a wrong colour, or a missing or extra theme fails at any tolerance. The docstring says "a mislabelled or miscoloured row counts at any tolerance".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 263-265, 270-298)
- A ranking swap fails only when the lower row's count is more than the tolerance above the upper row's (`if below > above * (1 + tolerance):`).
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 299-305)
- Default tolerance `0.05`; help text quote "a gate that failed on every new note would be routed around within a week."
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 353-363)

## The near-tie

- 1846b5b, 2026-11-18, subject "diagrams: the truth gate would have cried wolf on a near-tie (#111)". It sits above ac32f1b in the newest-first list, both dated 2026-11-18.
  Source: factory/evidence/ai-engineer-book.txt
- The first version "compared change labels, and so called any row swap structural"; Evals & Reliability and Agent Architecture sit four notes apart; four more talks would have reordered the chart, "failed the gate on an unrelated corpus PR, and opened an issue a night".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 252-262)
- Counts 838 and 834.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/scripts/test_update_corpus_counts.py (lines 134-136)
- The scheduled run opens an issue on failure.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/.github/workflows/diagrams-check.yml (lines 48-49, 91-111)
- The rule `if below > above * (1 + tolerance):`.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 299-305)
- The rule reads both counts from the stats file, not from the chart: `above, below = themes[upper["theme"]], themes[lower["theme"]]`.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (line 300)
- With Evals & Reliability at 838 (the live count, per the test comment "The live corpus has Evals & Reliability at 838"), Agent Architecture must pass 879.9 before the swap counts as structural. Arithmetic: 838 × 1.05 = 879.9. The limit holds only while that theme stays at 838; it moves as the upper theme's count changes.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/_update_corpus_counts.py (lines 300-301); ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/scripts/test_update_corpus_counts.py (line 134)
- `test_a_near_tie_swap_is_lag_not_structure` sets Agent Architecture to Evals & Reliability + 3 and expects no problems; `test_a_real_rank_change_is_structural` sets Org Design & Leadership to three times Coding Agents and expects a failure.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/scripts/test_update_corpus_counts.py (lines 133-147)

## The tests

- The test file calls itself "Negative controls".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/scripts/test_update_corpus_counts.py (line 2)
- Mislabelled row, miscoloured bar and unknown theme each fail.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/scripts/test_update_corpus_counts.py (lines 149-169)
- An eleventh theme stops the run with a "10 rows" error.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/scripts/test_update_corpus_counts.py (lines 217-224)
- The smallest bar keeps a 4 px floor (`MIN_BAR_W = 4.0`) but prints its real count.
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/scripts/test_update_corpus_counts.py (lines 203-207); _update_corpus_counts.py (lines 100-103)
- The `_gen_*.py` scripts "are not linted and have no tests".
  Source: ~/Dev/LifeOS/knowledge-bases/ai-engineer-book/diagrams/README.md (lines 279-281)

## Not measured

- No file shows real output of a `--check` run before or after the fix. The post quotes message templates from the code only.
- No file counts how many corpus PRs the first ranking rule would have failed. "An issue a night" is the docstring's forecast.
- The 5% tolerance is a chosen default, not a measured value.
- The script checks three diagrams. Other figures in the repo are out of scope for this post.
- The writer ran no commands. No test run is claimed.

## Process line

- The closing line names the sources for this post: the ai-engineering-book-lab script, tests, workflow, README and git log. This sidecar is the list.
  Source: factory/sources/ai-engineering-book-diagram-truth-gate.md
