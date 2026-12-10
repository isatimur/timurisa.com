title: Braga 3D festival props: rules 16 to 20, and the props that moved when a rule failed
slug: braga-3d-placement-rules-for-festival-props
excerpt: From 30 November to 3 December 2026, the Christmas dressing of the braga-3d map gained level bases and five rules: carriageway, tree trunk, building, two-anchor props, and green ground. Here is what each rule tests, which props moved because a rule failed, the two waivers, and what the rules do not test.
category: Product engineering
category: Three.js
date: 2026-12-09T09:30:00.000Z

How do you stop a hand-placed prop from standing on a road, in a tree, or inside a building in a 3D city? This post is for developers who place authored objects on top of map data. It follows [braga-3d](https://github.com/isatimur/braga-3d), a Three.js map of Braga, from 30 November to 3 December 2026. The answer in this repo is a list of numbered rules in `src/dressing-check.js`. You get each rule, the props that moved because a rule failed, the two waivers, and what the rules do not test.

## The dressing: procedural props at offsets from a site

Commit [`b7c1fd7`](https://github.com/isatimur/braga-3d/commit/b7c1fd7) on 30 November put the Natal dressing behind `?play3=dress`. The spec says the set `natal` in `data/dressing.json` "draws Braga é Natal in walk mode", and that the props are procedural.

A row in the data places a prop with `dx` and `dz` from its site. A solid prop is one with `solid_r` (a circle) or `solid_wd` (a rectangle).

## 1 December: a level base under each big prop

The subject of commit [`758675d`](https://github.com/isatimur/braga-3d/commit/758675d) is "Dressing: stand big props on a level base over their whole footprint". The code reads the ground height at the centre of the footprint and at points round its outline.

A comment in `src/dressing-core.js` gives the rule: "The base stands at the highest point, so no ground pokes through it, and its skirt reaches the lowest point, so nothing hangs in the air." Commit [`40b6197`](https://github.com/isatimur/braga-3d/commit/40b6197) added the level-base contract to `check-hud` dress-natal and moved the wheel to flatter ground.

## Rules 16 to 18: carriageway, tree trunk, building

Commit [`66f6860`](https://github.com/isatimur/braga-3d/commit/66f6860), also on 1 December, added three rules for a solid prop:

- 16: no part of the footprint lies on a carriageway.
- 17: no street tree trunk within the footprint plus `TREE_GAP_M` (0.5 m).
- 18: the footprint overlaps no building or landmark outline.

`scripts/dressing-world.mjs` loads the world the rules test against: the road mask, the trunks that the landmark models and `data/streetscape.json` hold, and the outlines of buildings, monuments and walls.

The progress log records the result: "Props that broke a rule moved." The rink moved from the Campo da Vinha carriageway to the Praça do Município. The carousel and the wheel stepped "off the avenue road and a lime trunk".

The old rink spot stays in `scripts/dressing.test.mjs` as a fixture. The test puts the rink back there and asserts violations of rules 16, 17 and 20.

## 2 December: rule 19 and a pavilion in the way

Commit [`cd24f11`](https://github.com/isatimur/braga-3d/commit/cd24f11) added two-anchor props, such as the market gate. The spec for rule 19 allows the second anchor (`dx2`, `dz2`) on the kinds `festao` and `portico-mercado` only, at 4 to 20 m from the first. The `TWO_ANCHOR` list in `src/dressing-kit-kinds.js` now also holds `tunel-luz`, and the rule 19 check reads that list.

The spec records a rule 18 failure for the new rows. It names a pavilion (OSM building `osm#7304`) on the promenade: "Chalets and poles between 16 and 36 m east of the gate failed rule 18 on it, so the stalls and strings start after it".

## Rule 20: large props stand on paving

The spec says rule 20 was "added after the v2a screenshots", and gives the cause: "The reviewer saw the carousel on a garden bed among trees." Commit [`0fad1eb`](https://github.com/isatimur/braga-3d/commit/0fad1eb) added the rule.

Seven large kinds, among them the carousel, the wheel and the rink, keep at most 10 % of the footprint on an OSM grass, garden, park or flowerbed area. The code samples the footprint on a 0.5 m lattice. `placementViolations` builds the id and the reason, and `dressingErrors` prints them in this form:

```
[20] <site> prop <n> (<kind>): <p> % of the footprint on an OSM grass, garden or park area (limit 10 %)
```

The spec counts the hits: "Before the fix five rows hit the rule: the carousel, both gate anchors, the house and the wheel." The carousel moved from (14, 39) to (17, 61). The gate moved from `dz` 49 to `dz` 61.

A `claim: true` row "names a real thing at a real place", so it may stay on green ground with a non-empty `green_ok` reason. The spec says the wheel and the old house spot carry one. Commit [`478282e`](https://github.com/isatimur/braga-3d/commit/478282e) extended the waiver to `claim: false` rows of three kinds: the nativity scene, the Pai Natal house and the reindeer.

## 3 December: a waiver for the tree on the fountain

The spec lists an ask of the owner from 2 December: "The tree stands where the fountain is; the stage covers it". Rule 18 tests landmark outlines, and the Praça outline has a water part.

Commit [`9efabc5`](https://github.com/isatimur/braga-3d/commit/9efabc5) waives the basin. The spec names the field: `over_fountain`, a reason string that skips the water part of the outline, for the tree and its stage only.

The phone memory work from 1 December has [its own post](/blog/braga-3d-phone-gpu-memory-stages-0-and-1).

## What the rules do not test, and what is not measured

- Scattered trees of parks and woods. The header of `scripts/dressing-world.mjs` says they "are in no file and are not tested here".
- A run without the world. An assertion with the message "no world, no placement rules" in `scripts/dressing.test.mjs` shows that `dressingErrors` reports no rule 16 to 18 error when no world is passed.
- Test results. `scripts/dressing.test.mjs` asserts 0 violations for the real data. The writer of this post ran no command, so this post reports no pass count.
- The real places. The spec makes new and moved rows `claim: false`, and adds: "The owner may overrule at ship-look."

*How this post was made: an AI agent drafted it from the project files listed in the repo, a second agent reviewed it, and Timur merged it.*
