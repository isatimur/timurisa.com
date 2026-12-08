# Review: braga-3d-offline-after-the-first-visit

Sources read: the post, its sidecar, `factory/evidence/braga-3d.txt`, `docs/specs/mobile-app-v1.md` (lines 41, 45, 144-167, 317-327), `public/sw.js`, `public/sw-core.js`, `scripts/check-offline.mjs`, `factory/WRITING-STANDARD.md`.

## Verification of the two earlier failures

- 13.7 s figure: FIXED. Spec line 167 is a bullet in the "Read this honestly" list. The table (lines 146-159) has eight rows, none offline. The post says "a bullet in that list" and "a bullet in the spec's network adaptation section". It does not apply "medians of two runs" or "auto class S" to the figure. Its statement that the spec gives no run count and no date, and does not say whether the run preceded the first-visit precache, is true.
- Android: FIXED. The spec says "Android: no SDK at `~/Library/Android/sdk`". The post says "The spec records no Android SDK at the default path" and claims nothing about Android support or builds.

## Other checks (all match)

- Commit hashes, dates and subjects match the evidence file (97537b5, 828f33d, 1a9982f on 1 Dec; d00317a, 79e53b9, 418fc3c on 2 Dec; 444954f, e05ceb5, 8b40be6, 2f5c825 on 3 Dec).
- Four caches, 4 s fallback, newest 60 photos, `braga-v3` cleanup, activation keeping static/data/photo caches, the "worker installs after the page began to load" comment: match `public/sw.js` and `sw-core.js`.
- 700-tile cap and "about 16 KB each: ~11 MB at the cap": `sw-core.js` lines 53-55.
- Pack sizes (29.9 MB / 166 files, 4.0 MB / 620 tiles, 3.8 MB, 58.9 MB), 17,564 buildings, 0 tile errors, `npm test` 664 pass, "nothing downloads without a tap", 7.8 MB: spec lines 319-325.
- Pack check deletes every cache except `braga-pack-v1` and `braga-shell-*`: `check-offline.mjs` lines 132-135.
- Capacitor 8.6.3, `https://pack.braga.invalid/`, `pack-fetch.js` order, CORS paths, "Not yet checked in the simulator", `ios-app` CI job: spec lines 323-327.
- Link `/blog/braga-3d-boot-to-interactive-on-a-phone-profile` exists in `content/posts/archive.json`.
- Writing standard: real question, descriptive title, answer in paragraph one, informative headings, files and numbers behind claims, honest "What is not measured" list, closing disclosure line present. No employer names, no secrets, no copied text. The closing section is a list of gaps, not a restatement.

No false, unsupported or misleading claims found.

## Wording nits (do not affect the verdict)

- The spec's own line 45 says "three caches"; the code and the post say four (photos moved out in v5). The post is right. A reader of the spec may see a mismatch, and one clause could say so.
- "default path" for the Android SDK is the writer's description of `~/Library/Android/sdk`. The spec only gives the path.
- "Commit 79e53b9 runs the check in map and walk mode" follows the commit subject. The post does not show that the commit made the first walk-mode run.

Checked: 78 sentences
VERDICT: PASS
