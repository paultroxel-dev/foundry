# RULINGS — Foundry (~/projects/emastery-labs)

Append-only ledger of Paul's verdicts. Newest at the bottom. Each entry names
the date and the thread that produced it; the handoff carries a pointer here
rather than duplicating the text.

---

## 2026-12-17 — Brainstorm Thread 2 (from Handoff v15)

1. **License posture: personal use only.** NC material is fine; the register is
   maintained as good practice. Commercial-status decision CLOSED.
2. **IoT course approved** — scope "IoT attack surface", Integrations layer.
3. **Crypto course already exists** (`courses/crypto.js`, 9 lessons) — not a
   new build.
4. **External-sites page approved** — link-only posture; seed list: nand2tetris,
   OCW, OpenStax, Lebl, Kuphaldt, PhET (with license-flip note), ETSI (cite-only),
   OWASP trio.
5. **Opus-via-Kagi hand-off rule:** self-contained + well-specified +
   implementation-bound only; Lumo flags and writes prompts (no secrets,
   repo-structure only).
6. **Research prompts before every handoff** (standing rule) — expanded to emit
   continuously on gap discovery, not batched at handoff time.
7. **Handoff gate:** handoffs draft only on explicit "stream complete" — never
   inferred from phrasing (lesson from the void-draft incident).

### Directives accepted the same thread

- **A. Navigation overhaul** — 93 flat routes → hub structure; URLs preserved via
  redirect/alias; schools-as-nav follows once remedial gating settles.
- **B. Finishing-first** — completing the selected remedial courses outranks nav
  overhaul and everything else.
- **C. KD3005D is the registered PSU** (kit.js line 220 stale at the time; fixed).

---

## 2026-12-18 — post-v15 execution thread (from Handoff v16)

8. **Foundations get checkpoints too** — calculus, diffeq, physics-em each have
   one (assumes quiz sets + comprehensive exams + checkpoint all wanted; the
   "tracked" clause stays progress-layer as you work).
9. **C I/C II split** — `c` checkpoint retitled "C on the Metal I (c-01..c-12)";
   new `c-ii` covers the bridge. `quiz-c` remains single/shared by design.
10. **Every Kagi research writeup gets the preamble on top** (self-contained
    format; established at R5/R6 brief emission).

---

## 2026-12-18 — decision-debt stack cleared (laptop thread, v16 -> v17)

11. **Sacrificial boards: KEEP INTACT — clone-only.** ESP32-C6 and nRF52840 are
    not burnable (no unlock/erase/brick). Destructive work routes to the five
    NOYITO W25Q128 modules. Defensive labs for ESP32-C6/nRF52840 are read-only;
    any flash-writing lab uses a W25Q.
12. **Tang Nano 20K: GOWIN GUI-FIRST.** Lab #0 = Gowin **V1.9.11.03 Education**
    (the only version verified to support GW2AR-LV18QN88C8/I7). V1.9.12.04 is
    Standard, not Education — do not grab it. Apicula CLI = lab #2. The Apicula
    Makefile defaults to `--timing-allow-fail` — a passing blink is not timing
    proof.
13. **Bridge = PERMANENT ON-RAMP.** C II (c-13..c-16) sits before any track
    work, permanently. The C I/C II checkpoint split (50be886) is doctrinal;
    firmware / debug / side-channel / crypto inherit the on-ramp.
14. **Physics EM: SCOPE IN Gauss/Maxwell/waves.** New content pour opened.
    Disk reality (2026-12-18): `em` unit = 5 lessons (field-potential,
    capacitance, inductance, faraday-loops, transmission-lines); `waves` unit =
    3 (waves-basics, reflection-refraction, antennas-probes). No verified PhET
    Gauss/Maxwell sim -> those interactives are bespoke.
15. **Forensics case ordering: BY TECHNIQUE (dump -> bus -> fault injection).**
    Gap exposed: only #4 Voyager (dump) and #5 Plundervolt (fault injection) map
    cleanly; #2/#3/#6/#7/#8 are postmortem-reasoning cases; NO bus case exists
    in the set. Re-bucket or add a bus case when forensics-cases.js is built.
16. **`sdnext/` is not Foundry work — out of the repo.** Moved to `~/sdnext`
    (7.3 G; venv shebangs and pyvenv.cfg repaired). Not tracked, not gitignored.

---

## 2026-12-18 — handoff-gate amendment (Paul, laptop thread)

17. **Amendment to ruling 7 (handoff gate).** From 2026-12-18 onward, a plain
    "continue" from Paul authorises drafting the handoff when the handoff is the
    next logical step of the thread — it no longer requires the explicit
    "stream complete" wording that ruling 7 mandated after the void-draft
    incident. Ruling 7's substance stands: the handoff is still *earned* by the
    thread state (a sweep first, no inferring from phrasing alone); only the
    trigger phrase is widened to include "continue".

---

## 2026-12-19 — checkpoint pass-mark calibration (Paul, laptop thread)

18. **Checkpoint pass-mark calibration: round, not ceil.** Disk fact (2026-12-19,
    `src/content/checkpoints.js`): 12 of 15 checkpoints are 3-question
    (signals, circuits, cfw, logic, surface, firmware, sidechannel, faults,
    ctfcraft, calculus, diffeq, physics-em). With `pass: 0.7` and
    `passMark = Math.ceil(total * pass)`, those 12 are all-or-nothing
    (ceil(2.1) = 3). `c` and `c-ii` are 5-question -> 4 to pass; `bench-exam`
    is 12-question at `pass: 0.8` -> 10. **Verdict: passMark becomes
    `Math.round(total * pass)`** (`src/components/checkpoints/QuizRunner.jsx`).
    Effect: the 12 three-question checkpoints pass at 2/3; 5-question and
    bench-exam marks are unchanged (round(3.5) = 4, round(9.6) = 10). A
    checkpoint is a gate, not a perfection trial; the explanation screen is
    where the teaching happens. Rejected: keeping all-or-nothing on 3-question
    gates (turns 12 of 15 gates into perfect-score-or-retry).
    Handoff correction carried by this ruling: v17 said 10 three-question
    checkpoints and listed c-ii among them; disk says 12, and c-ii is
    5-question (c and c-ii both passMark 4).

---

## 2026-12-19 — lecture video per lesson (Paul, laptop thread)

19. **Every lesson carries at least one verified lecture; never a borrowed default.**
    Disk fact: `src/content/media.js` `LESSON_VIDEO` now maps every lesson id
    in the curriculum to a lecture (114 entries); the 115th (`cw-05`) carries
    its own `lesson.video`. Every URL was checked against YouTube's oEmbed
    endpoint (200, channel + title matched) before being written down — no
    guessed ids, no search-result titles copied blindly.
    - The old `courseVideo()` fallback `|| EDU_VIDEO.benEater` is gone: an
      unmapped course yields `null`, and the lesson page renders no video card
      rather than a wrong one. Precedence is
      `lesson.video -> lessonVideo(lesson.id) -> courseVideo(course)`.
    - CSP `img-src` now allows `https://i.ytimg.com https://i.vimeocdn.com`
      (it was `'self' data:`, which is why every video card showed alt text —
      the "dead Ben Eater embed" was a blocked thumbnail, not a dead link).
    - Standing rule: a lesson without a lecture is incomplete. Adding a lesson
      means adding its lecture (one minimum; more than one when the topic
      earns it), verified via oEmbed first.
