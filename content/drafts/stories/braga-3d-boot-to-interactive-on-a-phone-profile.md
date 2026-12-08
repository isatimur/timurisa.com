title: Braga 3D on a phone profile: three stages of boot work and the 8 s target they missed
slug: braga-3d-boot-to-interactive-on-a-phone-profile
excerpt: On an iPhone profile with 4x CPU throttle, the braga-3d map took 15.3 to 16.0 s to become interactive. Two stages of work on 1 and 2 December 2026 brought the median to 8.2 s. A third bought about 0.5 s more against main (8.3 s against 8.85 s) on a busier Mac. Here is what each change bought, what it cost, and why the spec says to read the gap between main and branch, not the absolute numbers.
category: Product engineering
category: Three.js
date: 2026-12-07T09:30:00.000Z

How do you cut the boot time of a 3D city map on a phone when the cost is main-thread CPU, not bytes? This post is for developers who ship large Three.js scenes to phones. It follows three stages of boot work on [braga-3d](https://github.com/isatimur/braga-3d), a 3D map of Braga. Precomputing landmark fits, moving stone textures to a worker, a cheaper `planCuts` scan, and deferring far pieces until after the first full frame took interactive from 15.3 to 16.0 s down to a median of 8.2 s, still short of the 8 s target.

## The target and what "interactive" means here

The target in the spec (`docs/specs/mobile-app-v1.md`) is "interactive at most 8 s at 4x CPU". The probe is a Playwright iPhone 15 Pro profile at DPR 3 on a Mac, with Fast 4G throttling. The spec defines "interactive" as the first full frame, `__braga.frames > 0`, where controls go live. The spec's boot-time section measures a walk start, a URL with `#walk`.

Stages 0 and 1, in an [earlier post](/blog/braga-3d-phone-gpu-memory-stages-0-and-1), worked on GPU memory. Stage 1 did not move boot time: interactive was 16.9 s before and after.

![Three stages of boot work took the phone map from 15.3 to 16.0 s to a median of 8.2 s, short of the 8 s target.](/explainers/braga-3d-boot-to-interactive-on-a-phone-profile.svg "Time to interactive at 4x CPU after each stage of boot work.")

## Stage 1, part 2: fit the landmarks at build time, build the near city first

The main change is precomputed fits ([fbf4178](https://github.com/isatimur/braga-3d/commit/fbf4178), 2026-12-01). A build step fits every landmark in Node and writes `data/landmark-fits.json` with a hash of its inputs. The app uses the file only when the hashes match. Otherwise it fits at boot.

The file does not hold the models: the model builders are 3.4 s of the 3.7 s of fits at 4x.

Before the first full frame, the boot builds the models and houses within 300 m of the walk start. The rest follows after it, nearest models first. This applies to a `#walk` start with a fresh fits file. A map start or a stale file takes the old path.

Result: interactive at 10.2 s and 12.6 s (the run the spec labels quiet), against 16.0 and 15.3 s before. The spec marks it "Not met".
From the marks of the first run, precomputed fits with near-first models bought 2.9 s and near-first houses 1.1 s.

The cost: for about 6 s at 4x after the first frame, the far models and houses pop in. The walker collides with the far houses only as they arrive.

## Stage 2: move ground, textures and road detail off the first frame

Stage 2 made four changes on 2026-12-02:

- `planCuts` rejects samples outside the approach box before its nearest-point scan ([795d997](https://github.com/isatimur/braga-3d/commit/795d997)).
- Stone textures build in a worker ([aaeba12](https://github.com/isatimur/braga-3d/commit/aaeba12)).
- Ground AO within 1 km of a phone walk start runs before the first frame, the rest in 20 ms slices after it ([b0875ca](https://github.com/isatimur/braga-3d/commit/b0875ca)).
- Lane markings, sidewalks and roundabout islands beyond 300 m of the start wait for the first full frame ([4009e94](https://github.com/isatimur/braga-3d/commit/4009e94)).

Results in [b09578b](https://github.com/isatimur/braga-3d/commit/b09578b): 7.9 to 8.4 s, median 8.2 s, against 10.1 to 10.2 s on main `ad3030f`. The target "is missed by about 0.2 s".

From the marks, ground AO near first and the stone textures in a worker bought about 0.8 s (ground mark 4.7 to 3.9 s). Far road detail and the first `planCuts` reject bought about 0.6 s (near fits to roads 2.4 s down to 1.5 s).

## Stage 3: precompute the tunnel cuttings and coarsen the far ground

Stage 3 tried both options from the Stage 2 notes: precompute `buildNetwork`, or a cheaper ground grid before the first frame. A whole-network file "is not possible": `buildNetwork` returns 14,000 ways that point into the roads object, closures and the traffic graph.

The part that fits in a file is `planCuts`, 40 to 45 percent of the build. The file is 23.4 KB, 8.6 KB gzip ([432448e](https://github.com/isatimur/braga-3d/commit/432448e)).

The second change gives a phone walk start a coarse far ground. Heights are exact within 2.5 km of the start and on every 4th grid line. The rest is a bilinear fill, refined in slices after the first frame.

Result: median 8.3 s against 8.85 s on main `2af7737`. The tunnel cuttings bought about 0.3 s and the coarse ground about 0.2 s. The target is "Not met".

The cost: for the first seconds after interactive, the ground beyond 2.5 km of the start is a smoothed stand-in. The walk surface reads the mesh, so a teleport beyond 2.5 km before `groundAo` stands on the stand-in. The three probe targets are inside 2.5 km.

## Why the numbers move between stages

The Stage 2 branch measured a median of 8.2 s. In the Stage 3 runs, main measured 8.4 to 9.3 s. The Mac was busy: the load average was 15 to 200 for Stage 2 and 360 to 430 for Stage 3.

For Stage 2 the spec says "read the order, not the decimals". For Stage 3 it says: "Read the difference between main and branch, not the absolute numbers."

## What is not measured

- No real phone. Every number comes from a Playwright iPhone profile on a Mac.
- No quiet-machine numbers for Stages 2 and 3, and two runs per build.
- Stage 4 ([b98cdbd](https://github.com/isatimur/braga-3d/commit/b98cdbd), 2026-12-02) has no results in the spec.

*How this post was made: an AI agent drafted it from the project files listed in the repo, a second agent reviewed it, and Timur merged it.*
