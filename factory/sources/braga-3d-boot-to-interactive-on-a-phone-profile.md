# Sources: braga-3d-boot-to-interactive-on-a-phone-profile

Primary: `~/Dev/braga-3d/docs/specs/mobile-app-v1.md` (lines 1 to 40 for method; lines 177 to 315 for Stage 1, Stage 1 part 2, Stage 2 and Stage 3), `~/Dev/braga-3d/claude-progress.md` (entry "2026-12-01 — Mobile app v1, stages 0-3", lines 1197 to 1205), and the runner's git evidence `factory/evidence/braga-3d.txt`.

Pick note: the first unchecked backlog item (`what-claude-code-hooks-stopped-in-my-sessions`) reads `~/.claude/projects`, which is outside `factory/sources.txt`; the backlog note of 2026-11-26 says so. The `[research]` items belong to the research lane. The first eligible build story is `braga-3d-boot-to-interactive-on-a-phone-profile`. The backlog slug makes no claim the repo contradicts, so the post keeps it.

## Excerpt

- 15.3 to 16.0 s to interactive before Stage 1 part 2, at 4x CPU, iPhone profile.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 203, 225)
- Two stages (Stage 1 part 2 and Stage 2) brought the median to 8.2 s; work dated 1 and 2 December 2026.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 247)
  Source: factory/evidence/braga-3d.txt
- A third stage bought about 0.5 s against main: median 8.3 s against 8.85 s, on a Mac at load average 360 to 430 (busier than the Stage 2 runs at 15 to 200).
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 257, 284)
- "Read the difference between main and branch, not the absolute numbers" (the excerpt says "read the gap between main and branch, not the absolute numbers"; this is the Stage 3 rule; the Stage 2 caption "read the order, not the decimals" is named in the body).
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 284)
- What each change bought: Stage 1 part 2 from line 235, Stage 2 from line 276, Stage 3 from line 309. Costs: lines 240 and 311.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 235, 240, 276, 309, 311)

## Intro

- The question "when the cost is main-thread CPU, not bytes": the spec says "Bytes are small" (2.0 MB in 36 requests before the first full frame) and "The cost is main-thread CPU".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 9 to 10)
- Answer in paragraph 1: precomputed landmark fits (Stage 1 part 2), stone textures in a worker, the `planCuts` approach-box reject ("a cheaper `planCuts` scan"), and far pieces after the first full frame (near-first models and houses, ground AO near first, far road detail) took interactive from 15.3 to 16.0 s to a median of 8.2 s, short of the 8 s target. Line 276 credits ground AO near first plus the stone-texture worker with about 0.8 s, and far road detail plus the first planCuts reject with about 0.6 s.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 208 to 209, 225, 247, 251 to 254, 276)
- braga-3d repo URL https://github.com/isatimur/braga-3d.
  Source: factory/evidence/braga-3d.txt

## The target and what "interactive" means here

- Target "interactive at most 8 s at 4x CPU".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 203, 247)
- Probe: Playwright iPhone 15 Pro profile at DPR 3 on a Mac; a throttle server models Fast 4G (the post says "with Fast 4G throttling"); CPU 4x and 6x.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 16)
- "Interactive": the first full frame, `__braga.frames > 0`; controls go live there.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 19)
- The boot-time section measures a walk start: the heading reads "Stage 1, part 2: boot time (walk start)", and near first applies to "a `#walk` start".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 201, 209)
- Stages 0 and 1 worked on GPU memory (the linked post covers them). Stage 1 did not move boot: interactive 16.9 s before and after. The post limits the "did not move boot time" claim to Stage 1, because Stage 0 moved interactive from 16.2 to 16.7 s at 4x and from 22.8 to 23.9 s at 6x.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 57, 187, 199)
- The linked post slug `braga-3d-phone-gpu-memory-stages-0-and-1` exists in content/posts/archive.json.
  Source: content/posts/archive.json (line 42607)

## Stage 1, part 2

- Precomputed fits: commit fbf4178, 2026-12-01.
  Source: factory/evidence/braga-3d.txt
- Build step fits every landmark in node, writes `data/landmark-fits.json` with a hash of the inputs; app uses the file only when hashes match, fits at boot otherwise.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 208)
- Model builders are 3.4 s of the 3.7 s of fits at 4x, so the file cannot hold the models.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 208)
- Before the first full frame: models whose box reaches within 300 m of the walk start, houses within 300 m. After: other models nearest first, houses in two rings, schools (the post says "The rest follows after it, nearest models first").
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 209)
- Near first applies to "a `#walk` start with a matching file". "A map start (no `#walk`) and a stale file take the old path." The post says "fresh fits file" for "matching file".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 208, 209)
- Interactive 16.0 and 15.3 s before; 10.2 s (after run 1) and 12.6 s (after run 2, column header "quiet") after; result "Not met". Note: the caption at line 212 says "the Mac was busy from the third run on, so read the quiet runs", which conflicts with the header; the post keeps "the run the spec labels quiet" and does not resolve the conflict.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 203, 212, 214, 225)
- From the marks of the first run: precomputed fits with near-first models 2.9 s; near-first houses 1.1 s.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 235)
- About 6 s at 4x after the first frame the far models and houses pop in; walker collides with far houses only as they arrive.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 240)

## Stage 2

- Results commit b09578b "Stage 2: boot to 8 s, marks table, gates, evidence", 2026-12-02.
  Source: factory/evidence/braga-3d.txt
- Change commits, all 2026-12-02: 795d997 (planCuts approach-box reject), aaeba12 (stone textures in a worker), b0875ca (ground AO near the start first, rest in slices), 4009e94 (markings, sidewalks and islands beyond 300 m after the first full frame).
  Source: factory/evidence/braga-3d.txt
- The four changes: planCuts approach-box reject; stone textures pure pixel function in a worker (the post says "Stone textures build in a worker"); ground AO within 1 km before first frame, rest in 20 ms slices; lane markings, sidewalks, roundabout islands beyond 300 m after the first full frame.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 251 to 254)
- 7.9 to 8.4 s, median 8.2 s, against 10.1 to 10.2 s on main ad3030f; missed by about 0.2 s.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 247)
- From the marks: ground AO near first and the stone textures in a worker about 0.8 s (ground 4.7 to 3.9 s); roads beyond 300 m after the first frame and the first planCuts reject about 0.6 s (near fits to roads 2.4 s down to 1.5 s). The post says "far road detail" for "roads beyond 300 m after the first frame"; line 254 names that detail as lane markings, sidewalks and roundabout islands.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 254, 276)

## Stage 3

- The Stage 2 notes name two options: precompute `buildNetwork` at build time (with a content hash, a fallback and an equality test), "or a cheaper ground grid before the first frame (1.0 s)".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 280)
- Stage 3 tried both: change 1 is precomputed tunnel cuttings (the part of the network build that fits in a file), change 2 is the coarse far ground.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 288 to 289)
- A whole-network file "is not possible": `buildNetwork` returns 14,000 ways that point into the roads object, closures and the traffic graph. planCuts is 40 to 45 percent of the build; 23.4 KB, 8.6 KB gzip.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 288)
- Commit 432448e "Boot: precomputed tunnel cuttings (network-pre.json) and a coarse far ground", 2026-12-02.
  Source: factory/evidence/braga-3d.txt
- Coarse far ground on a phone walk start: exact within 2.5 km and on every 4th grid line, rest bilinear fill, refined in slices after the first full frame.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 289)
- Median 8.3 s against 8.85 s on main 2af7737; "Not met".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 284)
- Tunnel cuttings about 0.3 s, coarse ground about 0.2 s.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 309)
- The cost: for the first seconds after interactive the ground beyond 2.5 km of the start is a smoothed stand-in; the walk surface reads the mesh, so a teleport beyond 2.5 km before `groundAo` stands on the stand-in; the three probe targets are inside 2.5 km.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 311)

## Why the numbers move between stages

- Main was 8.2 s in Stage 2 runs, 8.4 to 9.3 s in Stage 3 runs; load average 360 to 430 in Stage 3; "Read the difference between main and branch, not the absolute numbers."
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 284)
- Load average 15 to 200 in Stage 2; "read the order, not the decimals"; two runs each.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 257)
- Note: the spec's Stage 3 line says "main was 8.2 s there". In the Stage 2 table, 8.2 s is the branch median; main before the merge was 10.1 and 10.2 s. The post says "the Stage 2 branch measured a median of 8.2 s" to avoid the mix-up.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 270, 284)

## Not measured

- No real phone: every number comes from a Playwright iPhone profile on a Mac.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 16 to 17)
- No quiet-machine numbers for Stages 2 and 3; those runs ran under load averages of 15 to 200 (Stage 2) and 360 to 430 (Stage 3); two runs per build. The spec gives no load figure for the Stage 1 part 2 runs and labels one of them "quiet", so the post scopes this line to Stages 2 and 3.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 214, 257, 284)
- Stage 4 commit b98cdbd (2026-12-02) exists; the spec holds no Stage 4 results section.
  Source: factory/evidence/braga-3d.txt
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md
