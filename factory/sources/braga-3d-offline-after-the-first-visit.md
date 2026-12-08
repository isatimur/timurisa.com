# Sources: braga-3d-offline-after-the-first-visit

Repo URL and commit hashes: factory/evidence/braga-3d.txt (repo: https://github.com/isatimur/braga-3d).

## Intro

- braga-3d is a Three.js map of Braga; the work ran from 1 to 3 December 2026.
  Source: ~/Dev/braga-3d/claude-progress.md (lines 1214-1219, "2026-12-01 — Offline after the first visit")
  Source: factory/evidence/braga-3d.txt (commits 97537b5 on 2026-12-01 to 1a4af86 and e05ceb5 on 2026-12-03)
- Short answer: content-hash `?v=` data URLs marked `immutable`; separate shell, static, data and photo caches so a release keeps the data; a first-visit precache in which the page posts the URLs it loaded to the worker.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 41, 45)
  Source: ~/Dev/braga-3d/public/sw.js (lines 1-36; lines 18-22 for the first-visit precache)

## Content-hash URLs for the data files

- Commit 97537b5 on 1 December, "Data fetches use normal caching with a content-hash ?v= query instead of no-cache". It is the oldest commit of this set in the evidence list (listed newest first).
  Source: factory/evidence/braga-3d.txt
- `cache: 'no-cache'` is gone from data fetches; `vite.config.js` hashes `data/` and `cities/` into `__DATA_V__`; `src/version.js` adds `?v=<hash>` to data and cities URLs; `vercel.json` gives a `?v=` data URL `immutable` for a year; quote "A repeat visit loads the data from disk, and a data release changes the URL."; `scripts/version.test.mjs` covers the query.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 41)
- Commit 828f33d "Test the data version query".
  Source: factory/evidence/braga-3d.txt

## Four caches, so a release keeps the data

- Heading: the section lists four caches; activation keeps the data caches on a shell bump ("a shell bump never wipes data").
  Source: ~/Dev/braga-3d/public/sw.js (lines 1-36)
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 45)
- Commit 1a9982f: "Service worker: separate shell, static and data caches".
  Source: factory/evidence/braga-3d.txt
- The four caches, their contents and rules (shell network first with 4 s fallback; static cache first; data cache first for `?v=`, unversioned stale-while-revalidate; photos cache first, newest 60 kept).
  Source: ~/Dev/braga-3d/public/sw.js (lines 1-36)
  Source: ~/Dev/braga-3d/claude-progress.md (line 1216)
  Source: ~/Dev/braga-3d/public/sw-core.js (line 4, PHOTO_MAX = 60)
- Activation deletes old shell caches and the old single-cache layout (`braga-v3`; the filter matches `^braga-(v\d+|shell-)`), drops old `/assets/img/` photo copies from the data cache ("photos left the data cache in v5: drop the old copies"), and keeps the static, data and photo caches.
  Source: ~/Dev/braga-3d/public/sw.js (lines 48-60)
- Quote "a shell bump never wipes data."
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 45)

## The gap in the first visit

- Quote: "the worker installs after the page began to load, so it missed those requests."
  Source: ~/Dev/braga-3d/public/sw.js (lines 18-22)
- Commit d00317a on 2 December: first-visit precache, prune old static files, cap photo cache, "offline reload check". (The post drops the "?v= immutable rule moved last" part of the subject, because the files read do not say what list the rule moves within.)
  Source: factory/evidence/braga-3d.txt (line 96)
- The page posts the URLs it loaded (performance resource entries) and the worker stores them.
  Source: ~/Dev/braga-3d/public/sw.js (lines 18-22)
- Commit 79e53b9: "Offline reload: core data first, tile cap, second precache pass, check-offline in map and walk".
  Source: factory/evidence/braga-3d.txt
- Tile cap 700, quote "about 16 KB each: ~11 MB at the cap".
  Source: ~/Dev/braga-3d/public/sw-core.js (lines 53-55)
- The table (lines 146 to 159) has eight rows, all `3g`, `fast4g` or `wifi`, `base` or `after`. The offline visit is a bullet at line 167, in the "Read this honestly" list below the table. The post does not call it a table row and does not apply the table heading's "medians of two runs" or "auto class S" to it.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 146; no other heading between lines 146 and 169)
- Offline visit bullet (line 167): cold load, "then one online reload so the worker fills its caches", then offline; first frame 13.7 s, class `offline`, the note shows. The spec gives the reason for the reload (to fill the caches). It does not say whether the run came before the first-visit precache, and gives no date for it.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 167, network adaptation section)

## A check that reloads offline in map and walk mode

- What `scripts/check-offline.mjs` does and requires; the command line; needs a production build over http because the worker registers only in a PROD build.
  Source: ~/Dev/braga-3d/scripts/check-offline.mjs (lines 1-11)
- Commit 79e53b9 runs the check in map and walk mode: subject ends "check-offline in map and walk".
  Source: factory/evidence/braga-3d.txt (line 86)
- Commit 418fc3c makes the walk mode check street level and paving: "check-offline: walk mode checks street level and paving online and offline". Walk mode existed before this commit.
  Source: factory/evidence/braga-3d.txt (line 84)

## An offline pack for the whole city

- Commits 444954f (manifest at build time, content-addressed pack cache engine, worker serves the pack) and e05ceb5 (download panel, pack client, offline check; .gz files verify when a host unpacks them), both 2026-12-03.
  Source: factory/evidence/braga-3d.txt
- "Download Braga for offline" name.
  Source: ~/Dev/braga-3d/scripts/check-offline.mjs (line 68)
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 144)
- Manifest contents (path, size, SHA-256 prefix; `.gz` fourth field); four packs and sizes (core 29.9 MB / 166 files, ring 4.0 MB / 620 tiles, photos 3.8 MB, photosFull 58.9 MB optional); panel features; `navigator.storage.persist()` on the tap; quote "nothing downloads without a tap".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 319)
- Pack check steps; result 17,564 buildings, 0 tile errors, no page error.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 319)
- "The spec's gates record `npm test` at 664 passes." The writer ran no tests; the figure is the spec's Gates line.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 321)
  Source: ~/Dev/braga-3d/scripts/check-offline.mjs (lines 68-184)
- The check deletes every cache except `braga-pack-v1` and caches whose names start with `braga-shell-`. The spec and the code comment say "every other cache"; the post follows the code.
  Source: ~/Dev/braga-3d/scripts/check-offline.mjs (lines 132-135)

## An iOS shell that reads the pack without a service worker

- Heading: the shell is new in this branch (spec line 323); the section shows how it stores and resolves the pack without a service worker (spec line 325).
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 323, 325)

- Branch name: "Offline pack and iOS app (branch feat/offline-pack-app)".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 317)
- The feat/offline-pack-app branch adds `npm run build:phone`, which writes `dist-phone/`. A Capacitor 8.6.3 iOS shell loads that build.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 323)
- The shell started in a separate local repo ("local git, no remote"); the post does not name its path.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 323)
- Commit 8b40be6 (2026-12-03) moved the shell into braga-3d under `app/`: "app/ joins the repo and CI builds it for the simulator". The spec says "The app lives in this repo under `app/`" and CI job `ios-app` builds it for the simulator.
  Source: factory/evidence/braga-3d.txt (line 40)
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 327)
- Cache API takes only http(s) keys, so the pack sits under `https://pack.braga.invalid/`; simulator results (city and walk at the Praça with server unreachable; ring and photos 7.8 MB, Done).
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 323)
- WKWebView has no service worker for `capacitor://`; `src/pack-fetch.js` resolution order; `Access-Control-Allow-Origin` for `/pack-manifest.json`, `/data`, `/assets`, `/cities`.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 325)
- Commit 2f5c825: "vercel.json: one CORS header rule per path (Vercel rejects nested capture groups)".
  Source: factory/evidence/braga-3d.txt
- Link to /blog/braga-3d-boot-to-interactive-on-a-phone-profile: slug present.
  Source: content/posts/archive.json

## Not measured

- Offline launch of the iOS shell after a pack download: "Not yet checked in the simulator".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 325)
- Android: "no SDK at" the Android SDK path on the Mac.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 325)
- A real phone: the spec records checks in a browser with an iPhone profile (lines 51, 146) and in the iOS simulator (line 323); it records none on a real phone.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 16, 51, 146, 323)
- Time to first frame offline without the extra online reload: no figure in the files read. The only offline figure (13.7 s) is the bullet at spec line 167, after one extra online reload. The spec does not say how many runs it took or when they ran.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (lines 146, 167)
- Whether a browser keeps the pack under storage pressure: the panel calls `navigator.storage.persist()`; none of the files cited in this sidecar records the result.
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 319, the `persist()` call)
- Pack screenshots are "gitignored, local".
  Source: ~/Dev/braga-3d/docs/specs/mobile-app-v1.md (line 319)
- Word count of the draft is an estimate; the writer could not run a counter.
