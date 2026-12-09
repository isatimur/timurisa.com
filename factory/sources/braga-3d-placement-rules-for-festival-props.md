# Sources: braga-3d-placement-rules-for-festival-props

Repo URL and commit hashes: factory/evidence/braga-3d.txt (repo: https://github.com/isatimur/braga-3d).

## Intro and excerpt

- braga-3d is a Three.js map of Braga; the work in this post ran from 30 November to 3 December 2026.
  Source: factory/evidence/braga-3d.txt (commits b7c1fd7 on 2026-11-30 to 9efabc5 on 2026-12-03)
  Source: ~/Dev/braga-3d/scripts/dressing-world.mjs (line 17, "three.js comes from node_modules")
- The numbered rules live in `src/dressing-check.js` (first paragraph of the post).
  Source: ~/Dev/braga-3d/src/dressing-check.js (lines 49-58, 113-128, 289-303)
- Title and excerpt: level bases and five rules, 16 to 20 (carriageway, tree trunk, building, two-anchor props, green ground); two waivers (`green_ok`, `over_fountain`). The title and the excerpt say "rules", because the spec titles rule 19 "Rule 19 (schema of two-anchor props)".
  Source: ~/Dev/braga-3d/claude-progress.md (lines 1227-1232)
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (lines 381-385, 500)

## The dressing: procedural props at offsets from a site

- Commit b7c1fd7 on 30 November: "braga-070 phase 1: Natal dressing behind ?play3=dress".
  Source: factory/evidence/braga-3d.txt
- Quote "draws Braga é Natal in walk mode"; the set `natal` in `data/dressing.json`; the props are procedural ("All props are procedural.").
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (line 20)
- A row places a prop with `dx` and `dz` from its site.
  Source: ~/Dev/braga-3d/src/dressing-check.js (lines 64-65, 158)
- A solid prop is one with `solid_r` (a circle) or `solid_wd` (a rectangle).
  Source: ~/Dev/braga-3d/src/dressing-check.js (lines 50-51, 62-69)

## 1 December: a level base under each big prop

- Commit 758675d on 2026-12-01, subject "Dressing: stand big props on a level base over their whole footprint".
  Source: factory/evidence/braga-3d.txt
- The code reads the ground height at the centre of the footprint and at points round its outline.
  Source: ~/Dev/braga-3d/src/dressing-core.js (lines 137-147, 160-167)
  Source: ~/Dev/braga-3d/src/dressing.js (lines 92-100)
- Quote "The base stands at the highest point, so no ground pokes through it, and its skirt reaches the lowest point, so nothing hangs in the air."
  Source: ~/Dev/braga-3d/src/dressing-core.js (lines 160-162)
- Commit 40b6197 added the level-base contract to `check-hud` dress-natal and moved the wheel to flatter ground. Subject: "Dressing gates: level-base contract in check-hud dress-natal, wheel moved to flatter ground".
  Source: factory/evidence/braga-3d.txt
  Source: ~/Dev/braga-3d/claude-progress.md (line 1232)

## Rules 16 to 18: carriageway, tree trunk, building

- Commit 66f6860 on 2026-12-01: "Dressing: hard placement rules 16-18 (carriageway, tree trunk, building) and move the props that broke them".
  Source: factory/evidence/braga-3d.txt
- The text of rules 16, 17 and 18; `TREE_GAP_M` is 0.5.
  Source: ~/Dev/braga-3d/src/dressing-check.js (lines 50-59)
  Source: ~/Dev/braga-3d/claude-progress.md (line 1230)
- `scripts/dressing-world.mjs` loads the world: the road mask, trunks from the landmark models and `data/streetscape.json`, outlines of buildings, monuments and walls.
  Source: ~/Dev/braga-3d/scripts/dressing-world.mjs (lines 1-14)
- Quote "Props that broke a rule moved."
  Source: ~/Dev/braga-3d/claude-progress.md (line 1230)
- The rink moved from the Campo da Vinha carriageway to the Praça do Município; quote "off the avenue road and a lime trunk" for the carousel and the wheel.
  Source: ~/Dev/braga-3d/claude-progress.md (line 1231)
- The old rink spot is a fixture in the test; the test asserts rules 16, 17 and 20 there.
  Source: ~/Dev/braga-3d/scripts/dressing.test.mjs (lines 902-914)

## 2 December: rule 19 and a pavilion in the way

- Commit cd24f11 on 2026-12-02: "Natal v2a engine: two-anchor props (rule 19), palco-arvore and portico-mercado kinds, per-anchor blockers and state". `portico-mercado` is the market gate.
  Source: factory/evidence/braga-3d.txt
  Source: ~/Dev/braga-3d/docs/specs/natal-v2-reference.md (line 39)
- The spec for rule 19: `dx2` and `dz2` on `festao` and `portico-mercado` only; the distance A to B is 4 to 20 m.
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (lines 381-382)
  Source: ~/Dev/braga-3d/src/dressing-check.js (lines 289, 296)
- The `TWO_ANCHOR` list now holds three kinds: `festao`, `portico-mercado` and `tunel-luz`.
  Source: ~/Dev/braga-3d/src/dressing-kit-kinds.js (line 23)
- The rule 19 check reads the `TWO_ANCHOR` list (`TWO_ANCHOR.includes(prop.kind)`).
  Source: ~/Dev/braga-3d/src/dressing-check.js (lines 8, 291)
- The pavilion `osm#7304` and the quote "Chalets and poles between 16 and 36 m east of the gate failed rule 18 on it, so the stalls and strings start after it".
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (line 209)

## Rule 20: large props stand on paving

- Quotes "added after the v2a screenshots" and "The reviewer saw the carousel on a garden bed among trees."
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (lines 384-385)
- Commit 0fad1eb on 2026-12-02: "Natal v2a fixes: rule 20 keeps large props off OSM grass, garden and park; martelinho find moves 3.3 m for a wider stage".
  Source: factory/evidence/braga-3d.txt
- Seven large kinds (the list includes `carrossel`, `roda-gigante`, `pista-gelo`); at most 10 % of the footprint on an OSM grass, garden, park or flowerbed area; a 0.5 m lattice.
  Source: ~/Dev/braga-3d/src/dressing-check.js (lines 113-131)
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (line 385)
- `placementViolations` builds the id (`<site> prop <n> (<kind>)`) and the reason of the rule 20 violation.
  Source: ~/Dev/braga-3d/src/dressing-check.js (lines 160, 171)
- `dressingErrors` prints each violation in the form `[rule] id: reason`.
  Source: ~/Dev/braga-3d/src/dressing-check.js (line 374)
  Source: ~/Dev/braga-3d/scripts/dressing.test.mjs (lines 868, 880, 894-898)
- Quote "Before the fix five rows hit the rule: the carousel, both gate anchors, the house and the wheel."
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (line 385)
- The carousel moved from (14, 39) to (17, 61); the gate from `dz` 49 to `dz` 61.
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (line 387)
- Quote "names a real thing at a real place"; `green_ok` reason on a `claim: true` row; the wheel and the old house spot carry one.
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (line 385)
- Commit 478282e on 2026-12-02 extends the waiver to `claim: false` rows of `casa-pai-natal`, `presepio` and `rena` (nativity scene, Pai Natal house, reindeer).
  Source: factory/evidence/braga-3d.txt
  Source: ~/Dev/braga-3d/src/dressing-check.js (lines 119-124)

## 3 December: a waiver for the tree on the fountain

- The asks are "the owner's asks of 2026-12-02"; quote "The tree stands where the fountain is; the stage covers it".
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (lines 494, 500)
- Rule 18 tests landmark outlines; the Praça landmark outline has a water part.
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (line 500)
  Source: ~/Dev/braga-3d/src/dressing-check.js (lines 165-167)
- Commit 9efabc5 on 2026-12-03: "Natal tree on the fountain: read the paving outside the fountain for the base, waive the basin in the placement gate, move stall banca/6 off a 1.5 m obstacle".
  Source: factory/evidence/braga-3d.txt
- `over_fountain` is a reason string that skips the water part of the outline, for the tree and its stage only.
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (line 500)
  Source: ~/Dev/braga-3d/src/dressing-check.js (lines 125-127)
- The phone memory work is dated 1 December and has a post with the slug `braga-3d-phone-gpu-memory-stages-0-and-1`.
  Source: factory/evidence/braga-3d.txt (commits 29b4e3d, bb0a573, 270a94f on 2026-12-01)
  Source: content/posts/archive.json (slug `braga-3d-phone-gpu-memory-stages-0-and-1`)

## What the rules do not test, and what is not measured

- Quote: scattered trees of parks and woods "are in no file and are not tested here".
  Source: ~/Dev/braga-3d/scripts/dressing-world.mjs (lines 15-16)
- An assertion with the message "no world, no placement rules" shows that `dressingErrors` reports no rule 16 to 18 error when no world is passed. The assertion is in the test "placement: dressingErrors reports each violation as [rule] with the prop id" (line 894).
  Source: ~/Dev/braga-3d/scripts/dressing.test.mjs (line 899)
- The test file asserts 0 violations for the real data.
  Source: ~/Dev/braga-3d/scripts/dressing.test.mjs (lines 902-905)
- New and moved rows are `claim: false`; quote "The owner may overrule at ship-look."
  Source: ~/Dev/braga-3d/docs/specs/natal-v2.md (lines 74, 159)

## Not measured

- No command was run for this post. The pass or fail state of `scripts/dressing.test.mjs` after rule 20 and after the `over_fountain` waiver is unknown to the writer.
- The progress log entries found for this topic stop at rules 16 to 18 (line 1232). Rules 19 and 20 and the fountain waiver come from the spec, the code and the commit subjects.
- Whether each prop place matches the real market. The spec marks new and moved rows `claim: false`.
- Which commit sat on which branch. The progress log names two branches for the 1 December entry (`fix/floating-deck`, `feat/play3-dress`); the post names none.
- Commit 872de8a (the spec edit for the rink move) is dated 2026-12-02 in the evidence file, while the progress log lists it under the 2026-12-01 entry. The post gives no date for the rink move itself.
