title: Braga 3D offline: service worker caches after one visit, then a download pack for the whole city
slug: braga-3d-offline-after-the-first-visit
excerpt: From 1 to 3 December 2026, the braga-3d map gained content-hash data URLs, four service worker caches, a first-visit precache, an offline reload check in map and walk mode, and an offline pack with a 29.9 MB core. Here is the cache layout, the first-visit gap the worker had to close, what the checks require, and what nobody has checked yet.
category: Product engineering
category: Three.js
date: 2026-12-08T09:30:00.000Z

How do you make a 3D city map reload with no network after one visit? This post is for web developers who ship large static data, such as map tiles, models and photos, from a static host. It follows [braga-3d](https://github.com/isatimur/braga-3d), a Three.js map of Braga, from 1 to 3 December 2026.

The short answer has three parts: data URLs that carry a content-hash `?v=` and are marked `immutable`, separate shell, static, data and photo caches so a release keeps the data, and a first-visit precache in which the page posts the URLs it loaded to the worker. You get the cache layout, the gap in the first visit, the offline pack, the checks behind each step, and a list of what is still not checked.

## Content-hash URLs for the data files

The series starts with commit [`97537b5`](https://github.com/isatimur/braga-3d/commit/97537b5) on 1 December. It removes `cache: 'no-cache'` from data fetches. `vite.config.js` hashes `data/` and `cities/` into `__DATA_V__`, and `src/version.js` adds `?v=<hash>` to each data and cities URL.

`vercel.json` marks a `?v=` data URL `immutable` for a year. The spec states the effect: "A repeat visit loads the data from disk, and a data release changes the URL." `scripts/version.test.mjs` covers the query ([`828f33d`](https://github.com/isatimur/braga-3d/commit/828f33d)).

## Four caches, so a release keeps the data

Commit [`1a9982f`](https://github.com/isatimur/braga-3d/commit/1a9982f) splits the worker into separate shell, static and data caches. The worker file, `public/sw.js`, now lists four:

- `braga-shell-v5`: the page, manifest and icons. Network first, with a 4 s fallback to the cached shell.
- `braga-static-v1`: bundles named by content hash. Cache first.
- `braga-data-v1`: `/data`, `/cities`, `/assets`, `/icons`. Cache first for `?v=` URLs. Data without `?v=` is stale-while-revalidate.
- `braga-photos-v1`: photos, cache first, newest 60 kept.

Activation deletes old shell caches and the old single-cache layout (`braga-v3`), and drops old photo copies from the data cache. It keeps the static, data and photo caches. In the words of the spec, "a shell bump never wipes data."

## The gap in the first visit

A comment in `public/sw.js` names the problem: "the worker installs after the page began to load, so it missed those requests."

Commit [`d00317a`](https://github.com/isatimur/braga-3d/commit/d00317a) on 2 December adds a first-visit precache and an offline reload check. When the worker takes control, the page posts the URLs it loaded, read from the performance resource entries, and the worker stores them. The same commit prunes static files of older builds and caps the photo cache.

![Diagram of the first visit: the page loads, the worker installs late, the page posts the URLs it loaded, and the worker stores them in the static, data and photo caches; an offline reload reads from the four caches](/explainers/braga-3d-offline-after-the-first-visit.svg "From the first visit to an offline reload. The cache rules are the ones in public/sw.js.")

Commit [`79e53b9`](https://github.com/isatimur/braga-3d/commit/79e53b9) adds core data first, a tile cap and a second precache pass. The cap in `public/sw-core.js` is 700 tiles, "about 16 KB each: ~11 MB at the cap".

The network adaptation section of the spec has a table, then a "Read this honestly" list. A bullet in that list describes an offline visit. Its steps are a cold load, "then one online reload so the worker fills its caches", then offline.

The bullet gives the first frame at 13.7 s, in class `offline`, with the offline note shown. The spec gives the reason for the extra reload (to fill the caches). It does not say whether the run came before the first-visit precache, or when it happened.

## A check that reloads offline in map and walk mode

`scripts/check-offline.mjs` does a cold load, waits until the page is ready and the worker has finished its passes, goes offline and reloads. It requires the same city: core buildings drawn at the same count as online, the side panel filled in map mode, and no page error. Commit [`79e53b9`](https://github.com/isatimur/braga-3d/commit/79e53b9) runs the check in map and walk mode. Commit [`418fc3c`](https://github.com/isatimur/braga-3d/commit/418fc3c) makes the walk mode check street level and paving, online and offline.

The file header gives the command:

```
PLAYWRIGHT_CORE=.../playwright-core/index.mjs node scripts/check-offline.mjs \
    --base http://localhost:5841/ [--out dir] [--modes map,walk]
```

It needs a production build served over http, because the worker registers only in a production build.

## An offline pack for the whole city

On 3 December, commits [`444954f`](https://github.com/isatimur/braga-3d/commit/444954f) and [`e05ceb5`](https://github.com/isatimur/braga-3d/commit/e05ceb5) add a "Download Braga for offline" pack. `scripts/pack-manifest.mjs` writes `pack-manifest.json` at build time, with the path, size and a SHA-256 prefix for each file. A `.gz` file carries a fourth field, the hash of its unpacked bytes, because some hosts unpack it.

The spec lists four packs: core 29.9 MB (166 files), ring 4.0 MB (620 tiles), photos 3.8 MB (small variants), and an optional photosFull at 58.9 MB.

The panel shows sizes before the start, progress, pause, resume, update of changed files only, and remove. It asks for `navigator.storage.persist()` on the tap. In the spec's words, "nothing downloads without a tap".

The pack mode of the check goes further. It makes one visit, downloads with a pause and a resume, deletes every cache except the pack and the shell cache, reloads offline in map and `#walk`, and walks to a core place and a ring place that the first visit never loaded. The spec records 17,564 buildings, 0 tile errors and no page error. The spec's gates record `npm test` at 664 passes.

## An iOS shell that reads the pack without a service worker

The feat/offline-pack-app branch adds a phone build (`npm run build:phone`, which writes `dist-phone/`). A Capacitor 8.6.3 iOS shell loads that build. The shell started in a separate local repo with no remote. Commit [`8b40be6`](https://github.com/isatimur/braga-3d/commit/8b40be6) then moved it into braga-3d under `app/`, and the CI job `ios-app` builds it for the simulator.

The Cache API takes only http(s) keys, so the shell stores the pack under `https://pack.braga.invalid/`. WKWebView has no service worker for `capacitor://`. So `src/pack-fetch.js` resolves each ring tile and photo itself: the bundle's file, then a `blob:` URL of the downloaded copy, then the public site, then the old URL.

The site sends `Access-Control-Allow-Origin` for the pack manifest, `/data`, `/assets` and `/cities`. Vercel rejects nested capture groups, so commit [`2f5c825`](https://github.com/isatimur/braga-3d/commit/2f5c825) writes one CORS header rule per path. In the simulator, a first launch with the server unreachable shows the city and the walk at the Praça. With the server up, the panel downloads ring and photos (7.8 MB) and shows Done.

The boot-time work from the same days has [its own post](/blog/braga-3d-boot-to-interactive-on-a-phone-profile).

## What is not measured

- An offline launch of the iOS shell after a pack download. The spec says: "Not yet checked in the simulator".
- Android. The spec records no Android SDK at the default path (`~/Library/Android/sdk`).
- A real phone. The spec records checks in a browser (with an iPhone profile) and in the iOS simulator; it records none on a real phone.
- Time to the first frame offline without the extra online reload. The only offline figure, 13.7 s, is a bullet in the spec's network adaptation section, after one extra online reload. The spec does not say how many runs it took or when they ran.
- Whether a browser keeps the pack under storage pressure. The panel asks for persistent storage; none of the files behind this post records the result.
- The pack screenshots are gitignored and local, so a reader of the repo cannot view them.

*How this post was made: an AI agent drafted it from the project files listed in the repo, a second agent reviewed it, and Timur merged it.*
