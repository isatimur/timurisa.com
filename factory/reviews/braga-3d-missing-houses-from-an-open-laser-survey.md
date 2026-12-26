# Review: braga-3d-missing-houses-from-an-open-laser-survey

Sources read: the post, its sidecar, the pull request text, `factory/WRITING-STANDARD.md`, the Braga 3D week page with its photo and map pictures, the earlier post, and the cited files on the `missing-houses` branch. I also counted the houses in `data/traced/street-rows.json` and `data/buildings-ms.json`.

No problem found that makes the post wrong.

## Sidecar only (these do not fail the post)

SIDECAR: The header says the pull request was "merged on 2026-12-25". It is not merged yet. Correct the date if the merge falls on another day.
SIDECAR: "The speed check runs on profiles in a desktop browser" has no entry. The PR text backs it ("Not covered: Real phones", and "desktop and phone profile"). Add an entry.

## Optional wording (these do not fail the post)

- "The first run filled the empty blocks well." The PR text says that the first cut "also filled" the wrong places, so the filling is backed. "Well" is a judgement that no source makes. Safer: "The first run filled the empty blocks."
- "136 cells where the survey had many more buildings than the 3D map." The log says "136 cells of 100 m where we draw too little". The survey merges neighbours, so a count of buildings is not the natural reading. Safer: "136 cells where the 3D map drew too little."
- "About half of them stand on ground that was empty." The sources say "mostly on ground that was empty". Safer: "About half of them stand mostly on ground that was empty."

## Checked, no change needed

- 1,373 is right. The traced file holds 1,374 street houses, and exactly one of them is not in the drawn data. All 706 back buildings are there.
- 1,077 of 2,079 is 52 %, so "about half" holds. The 16 hectares match the log and the PR text.
- The cutting rules match the code: half-metre steps, lots of about 5.5 to 9 m, 19 m depth, rows of three, more than half leaves or shade, 40 m² for a leftover piece.
- The height paragraph matches `localHeight`: the 8 m start applies when fewer than three mapped buildings with a known height are within 90 m.
- Tigre (1.35 m, 15 m), the stuck riders (62 of 62, then 0), four of five stops and 91 % of the triangles all match the PR text.
- Publish only after the merge and the deploy. Until then the invitation to walk there and the credits link show the old state.
- No secrets, client names or copied text found. The question, the early answer and the closing disclosure line are present.

Checked: 78 sentences
VERDICT: PASS
