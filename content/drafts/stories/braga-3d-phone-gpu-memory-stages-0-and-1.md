title: Braga 3D on a phone profile: GPU memory from 359 MB to about 210 MB
slug: braga-3d-phone-gpu-memory-stages-0-and-1
excerpt: The braga-3d map used 359 MB of GPU memory on an iPhone profile, and its JS heap sat at 450 to 650 MB. Two stages of work on 1 December 2026 brought the GPU to 203 to 212 MB. Here is what the probe measured, which Stage 0 step bought what, and what the probe cannot prove for a real phone.
category: Product engineering
category: Three.js
date: 2026-12-06T09:30:00.000Z

Where does the memory go when a 3D city map loads on a phone, and what brings it down? On the braga-3d probe, GPU memory fell from 359 MB to 203 to 212 MB across two stages, and the 250 MB target was met only after the second. This post is for developers who ship large 3D scenes to phones. It follows two stages of mobile work on [braga-3d](https://github.com/isatimur/braga-3d), a 3D map of Braga. You get the first measurement, the changes in order, the before and after numbers, and the limits of the method.

## What the first measurement showed

The brief for the work guessed that bytes and decode time were the cause. The spec (`docs/specs/mobile-app-v1.md` in the braga-3d repository) says: "The numbers say otherwise." Before the first full frame the page loads 2.0 MB in 36 requests. The cost was main-thread CPU and memory.

GPU memory was 350 to 360 MB, and 260 MB of it was geometry buffers. The JS heap sat at 450 to 650 MB. The spec names the heap as "the iOS risk".

The spec also lists geometry by scene group at class S: roads 130 MB, walls 95 MB, landmarks 77 MB, buildings 37 MB, schools 36 MB, mission characters 30 MB. These group figures add up to 405 MB, which is more than the 260 MB geometry total in the same spec line. The spec does not explain the gap.

The probe also found that the automatic quality class on a phone profile was M. The CI gate pinned class S. So the path a real phone takes was untested.

## How the probe measures a phone, and where it stops

The probe is `scripts/perf-phone.mjs`. It runs through a throttle server that models Fast 4G (9 Mbps, 165 ms RTT). Playwright uses an iPhone 15 Pro profile at DPR 3, with CPU throttled 4x and 6x.

The GPU is the host Mac's Metal GPU. The spec calls frame times "a floor for a phone". It says bytes, GPU MB, JS heap and draw calls carry over to a phone.

The Mac was busy: the spec records a load average of 11 to 60, with a simulator and Chrome running beside the probe. It says times move by about 10 percent between runs of the same build, and it calls bytes, GPU MB, calls and class exact.

The probe had its own bug. The throttle server cut gzip responses short, so a page could hang. It now streams in order.

## Stage 0: class S on phones, lazy models, longer wall pieces

A phone now starts in class S "whatever the chip says". The spec defines a phone as a coarse pointer and a short side under 820 px. Class S has no sun shadow pass, and its anisotropy is 2. Phones also lose MSAA. The governor can still promote the class after 60 s of calm frames.

The eight mission characters carried 30 MB of geometry and 32 MB of textures. On phone budgets a character's model now loads when the walker is within 80 m. Walls were 95 MB of geometry, one vertex set per 8 m. On phone budgets a wall piece is 16 m.

What each step bought, in GPU MB at 4x CPU:

- Baseline, auto class M: 359 MB.
- Class S, no MSAA, no shadow, anisotropy 2: 325 to 337 MB.
- Lazy mission models and 16 m walls: 276 to 289 MB.

The target was 250 MB. Stage 0 ended at 289 MB: not met. The after screenshots show no sun shadows and hard edges. The scene, HUD and walker are intact.

## Stage 1: five changes, three described here

Stage 1 went after the rest. The spec lists five changes. This post describes three of them. The other two are lighter school fences with wider yard cells on phones, and a bucket table for the terrain grid lookup, which the spec says gives the same result in fewer steps.

The [commit bb0a573](https://github.com/isatimur/braga-3d/commit/bb0a573) moved phones to compact vertex formats: Int8 normals, Uint8 colours and Int16 ids. It also frees the CPU copy of buildings, walls and schools after upload to the GPU. A later commit, [c8444cb](https://github.com/isatimur/braga-3d/commit/c8444cb), adds a debug counter, `debug.releasedArrays`. The spec reports 176 freed arrays.

The [commit 64bbdd4](https://github.com/isatimur/braga-3d/commit/64bbdd4) frees the build arrays that closures kept alive in roads, walls, buildings and calçada. Heap after garbage collection went from 347 to 166 MB.

![Stage 0 and Stage 1 changes that cut phone GPU memory from 359 MB to 203 to 212 MB. Stage 0 shows the GPU figure for each step, and Stage 1 shows three of its five changes under one result.](/explainers/braga-3d-phone-gpu-memory-stages-0-and-1.svg "Two stages of phone GPU memory work on the braga-3d probe. One GPU result covers all five Stage 1 changes.")

The Stage 1 base is a fresh run of the Stage 0 build, logged in `base1.log`. Its numbers differ from the Stage 0 run: GPU low end 282 against 276 MB, heap max 510 against 466 MB, interactive 16.9 against 16.7 s.

Stage 0 code (the Stage 1 base run, `base1.log`) against the code after Stage 1:

- GPU MB at the 4 poses: 282 to 289 before, 203 to 212 after.
- JS heap MB at the 4 poses: 510, 429, 358, 416 before; 304, 252, 171, 226 after.
- Draw calls at the 4 poses: 135, 78, 85, 80 before; 129, 78, 85, 80 after.
- Interactive: 16.9 s before, 16.9 s after.

The GPU target of 250 MB is met. The gates for the Stage 1 commits passed: `npm test` with 525 tests, and the phone draw-call budget at 133 calls against a limit of 191.

## What memory work did not change

Boot time did not move. Interactive stayed at 16.9 s. The spec says boot is CPU-bound in landmark fits, roads, buildings and landmarks. Later stages attacked that.

Stage 2 reached a median of 8.2 s at 4x CPU, against 10.1 to 10.2 s on main. It missed the 8 s target by about 0.2 s.

## What is not measured

- No real phone. Every number comes from a Playwright iPhone profile on a Mac. The spec says 30 fps at 4x CPU is "not proven for a phone".
- The JS heap on Safari. Safari has no `performance.memory`, so the overlay shows "-".
- The per-change split inside Stage 1. The spec lists five changes but gives one GPU result for all of them. The commit subject of bb0a573 says "GPU 289 to 217 MB". The spec table says 203 to 212 MB.
- The run file for the class S step was not kept.

*How this post was made: an AI agent drafted it from the project files listed in the repo, a second agent reviewed it, and Timur merged it.*
