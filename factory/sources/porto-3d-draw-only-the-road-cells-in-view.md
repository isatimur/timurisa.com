# Sources: porto-3d-draw-only-the-road-cells-in-view

Primary: `~/Dev/porto-3d/perf/BASELINE.md` (section "Round 3", lines 131 to 227), `~/Dev/porto-3d/claude-progress.md` (session "2026-11-17 — perf round 3", lines 193 to 202), `~/Dev/porto-3d/src/cell-runs.js`, and the runner's git evidence `factory/evidence/porto-3d.txt`.

Pick note: the first unchecked backlog item (`what-claude-code-hooks-stopped-in-my-sessions`) reads `~/.claude/projects`, which is outside `factory/sources.txt`. The next unchecked items are `[research]` topics for the research lane. This post takes the first unchecked build story. The backlog slug describes the topic and the repo supports it, so the slug is kept.

## Intro

- porto-3d is a 3D map of Porto; repo URL https://github.com/isatimur/porto-3d.
  Source: factory/evidence/porto-3d.txt
  Source: ~/Dev/porto-3d/perf/ARCHITECTURE.md (line 3)

## What the measurements showed before the change

- Goal (the owner): "do not draw the whole map, only the visible part". Symptom: a `#quest` deep link took 22.7 s on the live site before the route card showed.
  Source: ~/Dev/porto-3d/claude-progress.md (line 195)
- Part 1 measured seven views (overview, Ribeira at roof height, sea, Clérigos, Luís I, São Bento stop, Ribeira at night).
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 133)
- The road layer is a dozen meshes and fat-line sets, each spanning the city, bounding radius about 1650 units (6.6 km); "The road layer is drawn whole in every view."
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 160)
- three.js culls whole objects, so the roads were drawn in full in every view.
  Source: ~/Dev/porto-3d/src/cell-runs.js (lines 3 to 7)
- Sea view with the city behind: roads drew 1.19 M primitives, none on screen. Ribeira: 1.5 M road primitives drawn, about a fifth of their triangles in view.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 160)

## How cell-runs.js draws only the visible cells

- Round 3 commits (83691fb, f1c589f, 7e90a91, 2cbd81b, 580d308, 86844b3, 229fe40, 7a6bc08) are dated 2026-11-17; merge fc5545f "Merge branch 'perf/visible-only': draw only what is in view (perf round 3)".
  Source: factory/evidence/porto-3d.txt
- f1c589f: roads draw only their 1 km cells in view, `src/cell-runs.js`.
  Source: ~/Dev/porto-3d/claude-progress.md (line 196)
  Source: factory/evidence/porto-3d.txt
- Sort by grid cell along a Morton curve, once, in place; buffers keep their size; "no triangle is split or copied, so no seam can open between cells".
  Source: ~/Dev/porto-3d/src/cell-runs.js (lines 9 to 11)
- Per frame: cells whose boxes touch the view (for a shadow caster, also the shadow camera's view); consecutive visible cells form runs; closest runs merged until at most `maxRuns` remain; each run is one draw of a child slot sharing the object's buffers (drawRange for meshes, instance window for fat lines). "Over the whole city every cell is visible: one run, one draw, as before."
  Source: ~/Dev/porto-3d/src/cell-runs.js (lines 11 to 17)
- The `cellRuns` signature line with its defaults.
  Source: ~/Dev/porto-3d/src/cell-runs.js (line 238)

## What the cell sort cost at load

- First version inside the roads build step: +55 to +140 ms to the first full frame on desktop, +340 to +650 ms on phone-low. The counting sort (2cbd81b) halved it.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 213)
- 2cbd81b: counting sort for the cells, "3x faster, same order".
  Source: ~/Dev/porto-3d/claude-progress.md (line 197)
- 580d308: sort after `ready`, one road object per idle slot; roads step back to main's (565 to 600 ms desktop, 3.1 to 3.2 s phone-low); until sorted an object draws whole, as on main.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 213)
- Price: the sort ends 1.4 to 1.9 s after `ready` on phone-low and adds 1 to 3 long tasks of 52 to 92 ms there.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 213)

## Results

- Method: both builds served and measured in turn, headless Chromium, ANGLE on Metal, medians of three rounds.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 183)
- Table rows: sea 1.50 -> 0.21 M desktop, 1.43 -> 0.15 M phone-low; Ribeira street level 2.72 -> 1.91 M, 2.07 -> 1.01 M; São Bento 2.12 -> 0.92 M, 1.91 -> 0.71 M.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (lines 190, 191, 194)
- Phone-low: every view faster at the median; sea view p50 6.2 -> 4.0 ms; most close views cost 15 to 25 more draw calls on phone-low (Luís I 86 -> 101, Ribeira 88 -> 106, Clérigos 91 -> 110, Ribeira at night 112 -> 137); the São Bento route stop costs 2 more (phone-low 85 -> 87, desktop 150 -> 152); desktop p50 does not move, "pixel-bound at DPR 2"; sea view road submission CPU 11.2 -> 1.8 ms a frame.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (lines 190 to 195, 212)
  Note: BASELINE line 212 says "close views now cost 15 to 25 more draw calls"; the table at line 194 shows 2 more for the São Bento stop, so the post narrows the line 212 wording to "most close views".
- Route card on `#quest=from-the-tower-to-the-river`: desktop main 4.56 to 4.57 s, branch 1.25 to 1.30 s; phone-low main 30.63 to 30.80 s, branch 16.0 to 16.9 s.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (lines 203 to 206)
- 4476621 opens the route card as soon as the landmarks exist (inherited in the same branch).
  Source: ~/Dev/porto-3d/claude-progress.md (line 196)
  Source: factory/evidence/porto-3d.txt
- BASELINE expected that gain from opening the card with the landmarks: ranked finding 1, "card with the landmarks: about 1.3 s desktop, about 17 s phone-low". The startup rows compare main with build 580d308, which holds both 4476621 and the cell work.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (lines 172, 183)

## Checks

- `scripts/cell-runs.test.mjs`: no triangle or segment whose box meets the view or the shadow camera is left out, for random cameras.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 214)
- Four street-level spots, 45° steps, drawn culled and with every road object whole: 64 of 64 pairs pixel-identical.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 214)
- `node --test scripts/*.test.mjs` 32/32; `npm run verify` 16/16.
  Source: ~/Dev/porto-3d/claude-progress.md (line 200)

## Measurement fault

- The 120 Hz frame limiter read the fast rAF as a 120 Hz panel on some runs and drew every other frame; one round of phone-low numbers was dropped; the limiter "was switched off in the views" for the published view numbers; `scripts/perf-bench.mjs --analysis` does not switch the limiter off and "may carry the same halving".
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 183)

## What is still open

- Tram rails: one static InstancedMesh of 53 to 67 k triangles, drawn whole when any of it is in view; "three.js cannot draw a window of an InstancedMesh"; cells would add draw calls at the overview, where the desktop is at 323 of its 330 budget.
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 222)

## Not measured

- Real phones, other GPUs, Safari or Firefox, and the live site were not checked.
  Source: ~/Dev/porto-3d/claude-progress.md (line 202)
- The live site's 22.7 s "cannot be reproduced here".
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 208)
- Numbers come from one Apple M1 Max with CPU, network and GPU load emulated per device profile; the machine was shared with other work.
  Source: ~/Dev/porto-3d/perf/ARCHITECTURE.md (line 3)
  Source: ~/Dev/porto-3d/perf/BASELINE.md (lines 133, 183)
- The gain on GPUs where vertices cost: "this machine cannot show it".
  Source: ~/Dev/porto-3d/perf/BASELINE.md (line 212)
- The factory writer ran no commands. Every figure comes from the repo files above.

## Merge rule beyond maxRuns (used in the diagram only)

- The merge loop in `cellRuns` joins the two runs with the smallest gap while there are more than `maxRuns` runs, or while that gap is at most `gapShare` (default 0.06) of the object's primitives: "a draw call costs more than a small gap of primitives". The post shows the `gapShare = 0.06` default in the signature but does not explain the rule.
  Source: ~/Dev/porto-3d/src/cell-runs.js (lines 306 to 321)

## Source mismatch noted, not used in the post

- The comment above `sortByCell` in `src/cell-runs.js` (lines 38 to 39) says the sort runs "while the road layer is built (on the critical path)". BASELINE line 213 and commit 580d308 say the sort runs after `ready`. The post follows BASELINE and the commit.
