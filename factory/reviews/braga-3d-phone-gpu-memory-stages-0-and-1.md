# Review: braga-3d-phone-gpu-memory-stages-0-and-1

Sources opened: the draft, the sidecar, `~/Dev/braga-3d/docs/specs/mobile-app-v1.md` (lines 1 to 104 and 177 to 247), `claude-progress.md` (2026-12-01 entry), `README.md` line 3, `factory/evidence/braga-3d.txt`, and `factory/WRITING-STANDARD.md`. This review replaces an older one that judged an earlier draft.

Verified against the spec, with no mismatch found:
- Excerpt and intro: 359 MB baseline, 203 to 212 MB after Stage 1, 250 MB target met only after Stage 1, JS heap 450 to 650 MB, both stages dated 2026-12-01 (commits in the evidence file).
- First measurement: 2.0 MB in 36 requests, 350 to 360 MB GPU, 260 MB geometry, the six group figures (they sum to 405 MB, so the post's gap statement is correct), auto class M, CI gate pinned to S.
- Probe: throttle server, Fast 4G (9 Mbps, 165 ms RTT), iPhone 15 Pro at DPR 3, 4x and 6x CPU, host Metal GPU, load average 11 to 60, 10 percent run variance, gzip bug fix.
- Stage 0: phone definition, 60 s promotion, no shadow at S, anisotropy 2, no MSAA as a phone flag, 8 characters with 30 MB geometry and 32 MB textures, 80 m load radius, 95 MB walls, 8 m to 16 m pieces, step table 359 / 325 to 337 / 276 to 289, 289 MB not met, after-look sentence.
- Stage 1: the five-change list (three described, the other two named correctly), commit subjects for bb0a573, c8444cb (newer in log order) and 64bbdd4, 176 freed arrays attributed to the spec, heap after GC 347 to 166 MB, base1 comparison (282 vs 276, 510 vs 466, 16.9 vs 16.7), all four table rows, gates (525 tests, phone 133 of 191).
- Aftermath: boot not moved, Stage 2 median 8.2 s against 10.1 to 10.2 s on main, missed by about 0.2 s.
- Not measured: no real phone, Safari has no `performance.memory`, bb0a573 subject "GPU 289 to 217 MB" against spec 203 to 212 MB (both reported, not resolved), class S run file not kept.
- Writing standard: real question in the first sentence, answer and audience in the first paragraph, descriptive title, specific headings, numbers and commit links throughout, honest failures, no claim of a fresh run, disclosure line present. It is more than a changelog: it adds the 405 vs 260 MB inconsistency, the base-run drift and the commit-subject vs spec gap. No external copied text, no client or employer names, no secrets. The "Related work" section and Three.js claim that the old review flagged are not in this draft.

Problems that make a claim false, unsupported or misleading: none.

Wording nits (not counted toward the verdict):
- NIT: "The Stage 1 base is a fresh run of the Stage 0 build" | the spec labels the column "base (Stage 0)" and names `base1.log`; "fresh run" is an inference from the log name and the differing numbers | write "a separate run of the Stage 0 build".
- NIT: the Stage 1 table shows 129 draw calls at the first pose while the gate line says 133 phone calls | two different measures (probe pose vs `check-walk`); a clause would stop a reader from seeing a contradiction | add a short note, only if the spec supports it.
- NIT: "Later stages attacked that." | the first boot work is Stage 1 part 2 (to about 10 s), not only Stage 2 | say "Stage 1 part 2 and Stage 2 attacked that".
- NIT: the sidecar has a "Related work on the road side" section for a link the post does not contain | sidecar drift | drop that section from the sidecar.

Checked: 62 sentences

VERDICT: PASS
