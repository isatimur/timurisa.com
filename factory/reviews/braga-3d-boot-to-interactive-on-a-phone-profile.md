# Review: braga-3d-boot-to-interactive-on-a-phone-profile

Sources opened: `~/Dev/braga-3d/docs/specs/mobile-app-v1.md` (lines 1 to 60, 180 to 319), `factory/evidence/braga-3d.txt`, `content/posts/archive.json` (link target), `factory/WRITING-STANDARD.md`.

Notes (checked, not problems):
- Every number matches the spec: 15.3/16.0 s (line 225), 10.2/12.6 s with run 2 labelled "quiet" (line 214), 2.9 s and 1.1 s (line 235), 3.4 of 3.7 s (line 208), about 6 s pop-in (line 240), 7.9 to 8.4 s, median 8.2 s, 10.1 to 10.2 s on ad3030f (line 247), 0.8 s and 0.6 s with 4.7 to 3.9 s and 2.4 to 1.5 s (line 276), 14,000 ways, 40 to 45 percent, 23.4 KB / 8.6 KB gzip (line 288), 2.5 km and every 4th grid line (line 289), 8.3 s against 8.85 s on 2af7737 (line 284), 0.3 s and 0.2 s (line 309), load averages 15 to 200 and 360 to 430 (lines 257, 284), 16.9 s before and after Stage 1 (line 187).
- Quotes are exact: "is missed by about 0.2 s", "is not possible", "read the order, not the decimals", "Read the difference between main and branch, not the absolute numbers.", "Not met", "interactive at most 8 s at 4x CPU".
- All nine commit hashes and their dates match the evidence file. The spec has no Stage 4 section (grep for "Stage 4" finds nothing). The linked earlier post exists in archive.json.
- "Stage 2 made four changes": the spec lists five items, but item 5 is a teleport probe script, not a boot change. Accepted.
- "The Stage 2 branch measured a median of 8.2 s": this rewords the spec's "main was 8.2 s there" correctly, because Stage 2 (b09578b) landed on main before 2af7737.
- Writing standard: there is a real question with the answer in paragraph 1, a plain title, headings that tell the story, numbers and commits behind each claim, a "What is not measured" section, and the disclosure line. It claims no new run. The post adds a cross-stage timeline and the load-noise caveat; it is not a changelog restatement. No external text, client names or secrets. The post ends on limits, not a recap.

Checked: 59 sentences
VERDICT: PASS
