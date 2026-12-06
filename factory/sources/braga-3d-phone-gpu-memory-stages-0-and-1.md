# Sources: braga-3d-phone-gpu-memory-stages-0-and-1

Primary: `~/Dev/braga-3d/docs/specs/mobile-app-v1.md` (lines 1 to 100 for Stage 0; lines 177 to 199 for Stage 1; lines 245 to 247 for Stage 2), `~/Dev/braga-3d/claude-progress.md` (entry "2026-12-01 — Mobile app v1, stages 0-3", lines 1197 to 1205), `~/Dev/braga-3d/README.md` (line 3), and the runner's git evidence `factory/evidence/braga-3d.txt`.

Pick note: the first unchecked backlog item (`what-claude-code-hooks-stopped-in-my-sessions`) reads `~/.claude/projects`, which is outside `factory/sources.txt`. The other unchecked items are `[research]` topics for the research lane. So the backlog held no build story to pick. The writer scanned the allowlist for changes since `lastSourceScan` (2026-11-26T18:00:00Z), using the runner's evidence files, added 5 topics, and picked this one.

## Excerpt

- 359 MB of GPU memory at baseline (auto class M, max over 4 poses; the same 359 at 4x and at 6x CPU).
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 61)
- JS heap "sits at 450 to 650 MB".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 11)
- GPU 203 to 212 MB after Stage 1; both stages dated 2026-12-01.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 183)
  Source: factory/evidence/braga-3d.txt

## Intro

- braga-3d is a 3D map of Braga in the browser.
  Source: ~/Dev/braga-3d/README.md (line 3)
- Repo URL https://github.com/isatimur/braga-3d.
  Source: factory/evidence/braga-3d.txt

## What the first measurement showed

- The brief guessed bytes and decode time; "The numbers say otherwise." 2.0 MB in 36 requests before the first full frame. The cost is main-thread CPU; memory is "the other cost".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 7 to 11)
- GPU memory 350 to 360 MB before the work, 260 MB geometry buffers; JS heap 450 to 650 MB.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 11)
- "Geometry by scene group at S": roads 130, walls 95, landmarks 77, buildings 37, schools 36, mission characters 30 MB.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 11)
- The group figures sum to 405 MB (130 + 95 + 77 + 37 + 36 + 30), more than the 260 MB geometry total on the same line. The spec gives no reason for the gap. The post states the gap and does not resolve it.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 11)
- "JS heap 450 to 650 MB is the iOS risk".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 102)
- Auto class on a phone profile is M; the CI gate pins S, "so the path a real phone takes was untested". The post says "class S" only. It makes no claim that S is the lowest class (line 28 lists class P below S).
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 12)

## How the probe measures a phone, and where it stops

- Probe `scripts/perf-phone.mjs` through `scripts/throttle-server.mjs` (Fast 4G: 9 Mbps, 165 ms RTT); Playwright iPhone 15 Pro profile, DPR 3, CPU 4x and 6x.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 16)
- Host Metal GPU; frame times "a floor for a phone"; bytes, GPU MB, JS heap, calls carry over.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 17)
- Mac busy; times move about 10 percent between runs of the same build; bytes, GPU MB, calls and class exact.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 18)
- Throttle server cut gzip responses short, a page could hang; now streams in order.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 21)

## Stage 0

- Phone (coarse pointer, short side under 820 px) starts in S "whatever the chip says"; governor promotes only after 60 s of calm frames; S has no sun shadow pass (`shadow: 0`); anisotropy at S is 2. No MSAA is a phone flag, not a class S property: "`createRenderer` takes `phone`: no MSAA".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 28)
- Commit 29b4e3d, 2026-12-01: "Phones start in class S, no MSAA, no shadows at S, anisotropy by class, lazy mission models and 16 m walls on phone budgets".
  Source: factory/evidence/braga-3d.txt
- Eight mission characters, 30 MB geometry and 32 MB textures; model loads within 80 m on phone budgets.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 34)
- Walls 95 MB, one vertex set per 8 m; 16 m pieces on phone budgets.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 35)
- Step table: 359; 325 to 337; 276 to 289.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 76 to 80)
- Target 250 MB not met: 289 MB.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 90)
- After screenshots: no sun shadows, hard edges; scene, HUD and walker intact.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 98)

## Stage 1

- Compact vertex formats (Int8 normals, Uint8 colours, Int16 ids); free the CPU copy of buildings, walls and schools after upload; 176 arrays freed, `debug.releasedArrays`.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 191 to 192)
- Commit bb0a573 (2026-12-01) holds the compact formats and the freed CPU copies.
  Source: factory/evidence/braga-3d.txt
- A later commit, c8444cb (2026-12-01), adds the debug counter `debug.releasedArrays`: "Debug: count the CPU copies that upload freed (debug.releasedArrays)".
  Source: factory/evidence/braga-3d.txt (line 135)
- Build arrays kept alive by closures (roads, walls, buildings, calcada) freed: heap after GC 347 to 166 MB.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 193)
  Source: factory/evidence/braga-3d.txt (commit 64bbdd4)
- The Stage 1 base is a fresh run of the Stage 0 build, logged in `docs/evidence/mobile/base1.log`.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 179)
- Its numbers differ from the Stage 0 run: GPU low end 282 (Stage 1 base, line 183) against 276 MB (Stage 0, line 80); heap max 510 (line 184) against 466 MB (Stage 0 after 4x, line 63); interactive 16.9 s (line 187) against 16.7 s (Stage 0 after 4x, line 57).
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 57, 63, 80, 183, 184, 187)
- Table column label "Stage 0 code, Stage 1 base run (base1.log)": the spec labels it "base (Stage 0)".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 179, 181)
- Table: GPU 282 to 289 → 203 to 212 (target 250 met); heap 510, 429, 358, 416 → 304, 252, 171, 226; calls 135, 78, 85, 80 → 129, 78, 85, 80; interactive 16.9 s → 16.9 s.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 181 to 187)
- Gates: `npm test` 525 pass; phone 133 calls (limit 191).
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 197)

## What memory work did not change

- Boot did not move; CPU-bound in landmark fits, roads, buildings and landmarks.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 199)
- Stage 2: target "interactive at most 8 s at 4x CPU"; median 8.2 s against 10.1 to 10.2 s on main; missed by about 0.2 s.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 247)
  Source: ~/Dev/braga-3d/claude-progress.md (line 1201)

## Related work on the road side

- Link to /blog/porto-3d-draw-only-the-road-cells-in-view; slug exists.
  Source: content/posts/archive.json

## Not measured

- No real phone: every number is from a Playwright iPhone profile on a Mac. "not proven for a phone" refers to the 30 fps target.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 89)
- Safari has no `performance.memory`; the heap reads "-".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 49)
- No per-change GPU split inside Stage 1. The commit subject of bb0a573 says "GPU 289 to 217 MB"; the spec table says 203 to 212 MB. The post reports both and does not resolve the gap.
  Source: factory/evidence/braga-3d.txt
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 183)
- The run file for the class S step was not kept.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 79)
