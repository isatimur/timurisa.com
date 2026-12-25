# Sources: braga-3d-missing-houses-from-an-open-laser-survey

Repo: https://github.com/isatimur/braga-3d. "PR text" is the description of the pull request "Fill the missing rows of houses from the open laser survey", merged on 2026-12-25.

## Intro and excerpt

- braga-3d is a walkable 3D map of Braga; whole blocks of the centre were empty ground because neither open source has their houses.
  Source: ~/Dev/braga-3d/claude-progress.md (lines 20-21)
- An open 2024 survey had the rows as merged shapes; a script cuts them along the streets; widths and heights are estimates.
  Source: ~/Dev/braga-3d/claude-progress.md (lines 21-24)
- The slider page: before and after pictures.
  Source: public/a/braga-3d-week/index.html
- The clip: 39.8 s of the game (chestnut run, skatepark, penalties, climbing tower, fireworks). A script plays. The climb is slowed 1.5 times. The sound is the project's generated market loop, added afterwards.
  Source: public/a/braga-3d-week/fun.mp4
  Source: ~/Dev/braga-3d/data/CREDITS.md (section "Street sounds")

## Two open maps had the same hole

- OpenStreetMap comes first, Microsoft's footprints fill gaps.
  Source: ~/Dev/braga-3d/src/buildings-ms.js (lines 1-3)
- Microsoft's footprints come from a model that reads aerial and satellite images.
  Source: https://github.com/microsoft/GlobalMLBuildingFootprints (README)
  Source: ~/Dev/braga-3d/data/CREDITS.md (line 275)
- The aerial photo and the open map of the same block. The pictures are centred on 41.55435, -8.42305, beside Rua de São Vicente.
  Source: https://www.openstreetmap.org/#map=18/41.55435/-8.42305
  Source: public/a/braga-3d-week/step-photo.jpg
  Source: public/a/braga-3d-week/step-map.jpg
- "Mapa de Construções LiDAR 2024" of the Direção-Geral do Território, CC BY 4.0.
  Source: ~/Dev/braga-3d/data/CREDITS.md (line 287)
- 136 cells of 100 m where the 3D map draws too little.
  Source: ~/Dev/braga-3d/claude-progress.md (line 48)

## The survey merges neighbours

- Neighbours are merged and there are no heights.
  Source: ~/Dev/braga-3d/claude-progress.md (line 21)
- One shape near Rua de São Vicente covers more than a hectare.
  Source: PR text
- The diagram is drawn from `data/buildings.json`, the survey outlines and `data/traced/street-rows.json`.
  Source: public/explainers/braga-3d-missing-houses-from-an-open-laser-survey.svg

## The street does the cutting

- Half-metre steps (`stepM` 0.5), lots of 5.5 to 9 m (`lotMinM`, `lotMaxM`, scaled to fit the row), depth at most 19 m (`wholeDepthM`).
  Source: ~/Dev/braga-3d/scripts/street-rows-core.mjs (lines 3, 95-160)
- Mapped buildings, landmarks, streets, open ground and footpaths block the cut.
  Source: ~/Dev/braga-3d/scripts/street-rows.mjs (lines 46-80, 110-115)
- The widths come from a seeded random number.
  Source: ~/Dev/braga-3d/scripts/street-rows-core.mjs (function `seeded`, function `lotEdges`)
- 1,373 street houses are drawn (`data/traced/street-rows.json` holds 1,374; `scripts/fetch-ms-buildings.mjs` drops one that overlaps mapped buildings), 706 back buildings; 1,077 mostly on ground that was empty; 16 ha; the others replace rough outlines.
  Source: ~/Dev/braga-3d/claude-progress.md (line 23)

## What went wrong first

- The first cut filled courtyards, tree crowns and what looks like a parked bus; rows of three or more; the photo test for leaves or shade (more than half).
  Source: PR text
  Source: ~/Dev/braga-3d/claude-progress.md (line 22)
  Source: ~/Dev/braga-3d/scripts/street-rows.mjs (`MOSTLY_SHADE` 0.5, function `inShade`)
- Four shapes on a list by hand: a car park, a forecourt, a path, a paved garden.
  Source: ~/Dev/braga-3d/claude-progress.md (line 26)
- The uncovered part of an old outline stays when it is 40 m² or larger.
  Source: ~/Dev/braga-3d/scripts/fetch-ms-buildings.mjs (`ROW_REST`)
  Source: ~/Dev/braga-3d/claude-progress.md (line 23)
- The rule: each resident animal must stand clear of walls; the unit test on the real data failed for Tigre.
  Source: ~/Dev/braga-3d/scripts/pets.test.mjs
  Source: ~/Dev/braga-3d/scripts/place-pets.mjs
  Source: PR text
- Tigre the cat was 1.35 m inside a new house on Campo da Vinha and moved 15 m.
  Source: PR text
  Source: ~/Dev/braga-3d/claude-progress.md (line 29)
- The new houses and the older Microsoft ones were not solid; they are now. A rider froze when a house appeared on them: 62 of 62 stuck, then 0 of 62.
  Source: PR text
  Source: ~/Dev/braga-3d/claude-progress.md (line 27)
- The test rider reaches four of five stops; triangles at 91 % of the limit on the desktop profile.
  Source: ~/Dev/braga-3d/feature_list.json (entry `street-rows`, evidence)
  Source: PR text

## What is still a guess

- Heights come from mapped neighbours within 90 m; with fewer than three of them the start is 8 m (688 of 1,374 street houses); both get a small random change. Back buildings: `hallHeight`, `yardHeight`. Halls in blocks without a new row keep the survey outline (`backBuildings`); back plots are 11 by 12 m (`plotW`, `plotD`).
  Source: ~/Dev/braga-3d/scripts/street-rows.mjs (function `localHeight`, `HEIGHT_NEAR_M`)
  Source: ~/Dev/braga-3d/scripts/street-rows-core.mjs (line 3)
- The laser height files of the same agency are CC BY 4.0 and need an account.
  Source: ~/Dev/braga-3d/data/CREDITS.md (line 293)
- The earlier post and its rule for landmarks.
  Source: content/drafts/stories/building-braga-in-3d-at-real-scale.md
- The speed check runs on profiles in a desktop browser, not on real phones.
  Source: PR text
