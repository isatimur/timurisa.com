# Review: porto-3d-draw-only-the-road-cells-in-view

Re-review after the results table became a three-item bullet list. I checked every figure in the list against perf/BASELINE.md (lines 190 to 206) and the sidecar.

Verified without problems:
- Bullet 1, sea view: 1.50 -> 0.21 M desktop-gpu, 1.43 -> 0.15 M phone-low. Matches the main/branch table.
- Bullet 2, Ribeira street level: 2.72 -> 1.91 M and 2.07 -> 1.01 M. Matches.
- Bullet 3, São Bento stop: 2.12 -> 0.92 M and 1.91 -> 0.71 M. Matches.
- Method line: ANGLE/Metal, headless Chromium, medians of three rounds. Matches BASELINE. The startup rows are "three interleaved runs", not medians. The post's sentence sits above the view list and the startup figures are given as ranges, so it does not mislead.
- Sea p50 6.2 -> 4.0 ms; "every view faster at the median" on phone-low; São Bento 85 -> 87; desktop p50 flat; "pixel-bound at DPR 2" quote. All match.
- "Most close views cost 15 to 25 more draw calls": Luís I +15, Ribeira +18, Clérigos +19, night +25. The post's "most" wording is honest. The overview (+11) is not a close view.
- Route card: 1.25 to 1.30 s vs 4.56 to 4.57 s (desktop); 16.0 to 16.9 s vs 30.63 to 30.80 s (phone-low). Matches. 4476621 is in the evidence file.
- Load cost: 55 to 140 ms / 340 to 650 ms; 2cbd81b "3x faster, same order"; 580d308 after ready; 1.4 to 1.9 s; 1 to 3 long tasks of 52 to 92 ms. All match.
- Before-change figures: 22.7 s, ~1650 units / 6.6 km, 1.19 M primitives, dozen meshes. Match.
- Checks: 64 of 64 pairs, four spots, 45 degree steps, 32/32, 16/16. Match.
- Commit date 2026-11-17, merge fc5545f, f1c589f, 2cbd81b, 580d308, 4476621: all in factory/evidence/porto-3d.txt.
- Open items (tram rails 53 to 67 k, 323 of 330) and "not measured" items match BASELINE and claude-progress.md.
- The sea-view claims in the first section and the 1 km cell claim (src/roads.js line 1236 and claude-progress.md) are backed.
- Writing standard: real question, plain title, answer in paragraph one, numbers and commit links throughout, honest failures and gaps, disclosure line present. No employer or client names. No secrets. No copied text. The closing section lists limits and does not restate the article.

Note, not a problem: the code snippet shows the default `cell = 250`, while the text says 1 km cells. The roads call site sets 1 km (src/roads.js comment, line 1236). A reader may wonder; one clause would fix it. It does not break a source claim.

Checked: 41 sentences
VERDICT: PASS
