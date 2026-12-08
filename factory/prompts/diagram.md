# Diagram brief

You add ONE plain SVG diagram to an existing post. The diagram explains the post's main mechanism in simple terms. It says nothing the post does not already say.

## Inputs
- The draft: `content/drafts/stories/<slug>.md`.
- The sources sidecar, if it exists: `factory/sources/<slug>.md`.
- The reference diagram: `public/explainers/braga-3d-offline-after-the-first-visit.svg` (copy its style, colours and CSS).

## Choose the shape
Pick the one that fits the post. If none fits, make no diagram and say why in one line.
- Flow: steps in order, with arrows (up to 6 steps).
- Layers or parts: boxes inside or beside each other, each with its job.
- Before and after: two columns with the same rows.
- Timeline: dated steps on one line.
- States: boxes with the transitions between them.

## Facts
- Every word, name and number in the diagram appears in the post or its sidecar. Do not add a label, a number, an arrow or an order that the post does not support.
- If the post does not say two things happen in order, do not draw an arrow between them.
- Use the post's own terms. Keep the post's code names exact.
- Lessons from the first review round (four of five diagrams failed on these):
  - Branches: for every yes/no arrow, read the real code or rule and check which answer leads where. A question like "Would X change?" with a "yes" that passes is a typical inversion.
  - Complete the branches: if a decision box has two exits in the source, draw both. If the post shows only one, do not invent the other; leave the box without it and say so in your report.
  - Scope: a rule the post states for one stage, case or part stays on that part. Do not turn it into a general rule in the footer or the desc.
  - Partial lists: if you show three of five items, say so on the diagram, and do not credit a combined result to the shown items alone.
  - Paraphrase only when the meaning is exact. "Exits non-zero" is not "fails". "For the first seconds" is not "for a while".
  - A code path with a different exit (for example exit 0 with no file) is a different path. Do not merge it into a neighbour.

## Format
- `viewBox="0 0 760 H"`, `width="760" height="H"`, H between 300 and 700.
- Text is never smaller than 14 px. Titles 22 px, headings 16 px, body 14 px, code names 15 px monospace. The article column is about 700 px wide, so these sizes show at about 13 px or more.
- At most 7 boxes. At most 28 characters per line in a 220 px box. Check that no text leaves its box.
- Colours: background `#111111`, boxes `#1b1b1b` with a `#3a3a3a` border, accent `#ff7a45`, text `#f1efe8` and `#c4c2b9`.
- Add `role="img"`, a `<title>` and a `<desc>` that tells the whole story in two or three sentences.
- One gentle CSS animation at most (a dot that travels along the arrows). Add `@media (prefers-reduced-motion: reduce)` that stops it.
- No `<script>`, no `on...=` attribute, no `<foreignObject>`, no `<image>`, no `href`, no `@import`, no `url(` except `url(#id)`, no external fonts. Use only `<rect>`, `<path>`, `<circle>`, `<text>`, `<marker>`, `<style>`.
- No em-dashes.

## Check your work
1. `xmllint --noout public/explainers/<slug>.svg`
2. Render it: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --window-size=760,H --screenshot=/tmp/<slug>.png file:///<absolute path of the svg>` and look at the PNG. Fix any text that overflows its box and any arrow that crosses text.

## Output
1. Write `public/explainers/<slug>.svg`.
2. In the draft, add one line on its own, with a blank line before and after, right after the paragraph that explains the mechanism:
   `![Alt text that tells the diagram's story in one sentence, at least 20 characters](/explainers/<slug>.svg "One-sentence caption.")`
   The alt text must not use a double quote or a closing bracket.
3. Change nothing else in the draft.
