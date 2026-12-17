#!/usr/bin/env python3
"""
Foundry pour-validation script (content-QA lane).

Validates course lesson files against the rendering pipeline's ACTUAL
contracts (verified against consumers, not assumptions — v10 doctrine):

  1. DUPLICATE IDS      lesson ids unique across courses; exercise ids
                        unique across the judge pool.
  2. DIRECTIVE RESOLVE  every ::widget drill-<id>:: resolves to a real
                        exercise id; every ::widget ladder-<track>:<ids>::
                        resolves per-id.
  3. FLUSH-COLUMN LINT  directives sit flush at column zero on their own
                        line, nothing after the closing colons.
  4. WIDGET NAME LINT   non-drill/ladder names exist in the WIDGETS registry.
  5. GRAMMAR CHECK      every directive used actually matches the live
                        LessonBody DIRECTIVE regex (parses it from source).
  6. CITATION RESOLVE   every [[N]] indexes into the lesson's own sources.

Exits nonzero on FAIL so &&-chains after it stay honest.

Usage (repo root):
    python3 scripts/pour-validate.py                    # all courses
    python3 scripts/pour-validate.py src/content/courses/c.js
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
COURSES_DIR = os.path.join(ROOT, "src", "content", "courses")
JUDGE_DIR = os.path.join(ROOT, "src", "content", "judge")
WIDGETS_FILE = os.path.join(ROOT, "src", "components", "lesson", "widgets", "index.jsx")
LESSONBODY_FILE = os.path.join(ROOT, "src", "components", "lesson", "LessonBody.jsx")

FAILS = []
WARNS = []

def fail(where, msg):
    FAILS.append(f"[FAIL] {where} :: {msg}")

def warn(where, msg):
    WARNS.append(f"[warn] {where} :: {msg}")

# ---------- template-literal-aware scanning ----------

def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()

def find_template_literal(src, start_idx):
    """src[start_idx] is the opening backtick. Return (content, end_idx)."""
    i = start_idx + 1
    out = []
    while i < len(src):
        c = src[i]
        if c == "\\":
            out.append(c)
            if i + 1 < len(src):
                out.append(src[i + 1])
            i += 2
            continue
        if c == "`":
            return "".join(out), i
        out.append(c)
        i += 1
    return None, -1  # unterminated

def after_key(src, key):
    m = re.search(key + r":\s*`", src)
    if not m:
        return -1
    return m.end()  # index of opening backtick

# ---------- judge pool census ----------

def judge_census():
    exercises = {}   # id -> file
    dup_ex = []
    tracks = set()
    for fname in sorted(os.listdir(JUDGE_DIR)):
        if not fname.endswith(".js"):
            continue
        src = read(os.path.join(JUDGE_DIR, fname))
        # track ids: 2-space `id: "..."` directly inside export const X_TRACK = {
        for m in re.finditer(r'^export const [A-Z_]+_TRACK = \{\n  id: "([a-z0-9-]+)",$', src, re.M):
            tracks.add(m.group(1))
        # exercise ids: 10-space indent `id: "..."` (inside exercises arrays)
        for m in re.finditer(r'^          id: "([a-z0-9-]+)",$', src, re.M):
            exid = m.group(1)
            if exid in exercises:
                dup_ex.append((exid, exercises[exid], fname))
            else:
                exercises[exid] = fname
    return exercises, dup_ex, tracks

# ---------- widgets registry ----------

def widgets_registry():
    src = read(WIDGETS_FILE)
    m = re.search(r"export const WIDGETS = \{(.*?)\n\};", src, re.S)
    if not m:
        return None
    keys = set()
    for km in re.finditer(r'(?:^|\s)(?:([a-z][a-z0-9-]*)|"([a-z][a-z0-9-]*)"):\s*[A-Za-z]', m.group(1)):
        keys.add(km.group(1) or km.group(2))
    return keys

# ---------- LessonBody grammar ----------

def lessonbody_regex():
    src = read(LESSONBODY_FILE)
    m = re.search(r"const DIRECTIVE = /(.+?)/[gmsu]*;", src)
    if not m:
        return None
    return re.compile(m.group(1) + r"\Z(?!\n)")  # emulate full-line $ match
# NOTE: LessonBody uses the regex with /gm on the whole body, so '^' and '$'
# are line anchors. We replicate by testing line-by-line with fullmatch.

def lessonbody_pattern():
    src = read(LESSONBODY_FILE)
    m = re.search(r"const DIRECTIVE = /(.+?)/[gmsu]*;", src)
    return m.group(1) if m else None

# ---------- course file parsing ----------

LESSON_HEAD_RE = re.compile(r'\n    \{\n      id: "([a-z0-9-]+)",')

def parse_course(path):
    rel = os.path.relpath(path, ROOT)
    src = read(path)
    lessons = []
    heads = list(LESSON_HEAD_RE.finditer(src))
    for idx, h in enumerate(heads):
        end = heads[idx + 1].start() if idx + 1 < len(heads) else len(src)
        chunk = src[h.start():end]
        lid = h.group(1)
        tm = re.search(r'^      title: "([^"]*)"', chunk, re.M)
        sm = re.search(r"sources: \[([^\]]*)\]", chunk)
        sources = []
        if sm:
            sources = re.findall(r'"([^"]+)"', sm.group(1))
        body = None
        bi = after_key(chunk, r"\s*body")
        if bi >= 0:
            body, _ = find_template_literal(chunk, bi - 1)
        lessons.append({
            "id": lid,
            "title": tm.group(1) if tm else "?",
            "sources": sources,
            "body": body,
            "rel": rel,
        })
    return lessons, src, rel

# ---------- per-lesson validation ----------

DIRECTIVE_LINE_OK = re.compile(r"^::widget ([a-z0-9-:,]+)::$")
DIRECTIVE_ANY = re.compile(r"::widget\b")

def validate_lesson(les, src, exercises, tracks, widgets, lb_pattern):
    where = f"{les['rel']}#{les['id']}"
    body = les["body"] or ""
    lines = body.split("\n")
    for ln, text in enumerate(lines, 1):
        if DIRECTIVE_ANY.search(text):
            if not DIRECTIVE_LINE_OK.match(text):
                fail(where, f"line {ln}: directive not flush-left own-line "
                            f"(renders as plain text): {text.strip()[:60]!r}")
    # names via the same line-wise grammar
    names = [m.group(1) for m in (DIRECTIVE_LINE_OK.match(t) for t in lines) if m]
    for name in names:
        if lb_pattern and not re.fullmatch(lb_pattern.replace("^", "").replace("$", ""), "::widget " + name + "::"):
            fail(where, f"directive {name!r} fails the LIVE LessonBody grammar "
                        f"(will silently render as text)")
        if name.startswith("drill-"):
            exid = name[len("drill-"):]
            if exid not in exercises:
                fail(where, f"drill references unknown exercise id: {exid}")
        elif name.startswith("ladder-"):
            spec = name[len("ladder-"):]
            if ":" not in spec:
                fail(where, f"ladder spec missing track separator: {spec}")
                continue
            track, ids_str = spec.split(":", 1)
            if track not in tracks:
                fail(where, f"ladder references unknown track: {track}")
            for x in [s.strip() for s in ids_str.split(",")]:
                if x and x not in exercises:
                    fail(where, f"ladder entry unresolved: {track}:{x}")
        elif widgets is not None and name not in widgets:
            fail(where, f"unknown widget name: {name}")
    # citations [[N]]
    for cm in re.finditer(r"\[\[(\d+)\]\]", body):
        n = int(cm.group(1))
        if not les["sources"]:
            warn(where, "citations present but lesson has no sources array")
        elif n < 1 or n > len(les["sources"]):
            fail(where, f"citation [[{n}]] out of range (lesson has {len(les['sources'])} sources)")
    if les["body"] is None:
        fail(where, "no body template literal found")

# ---------- main ----------

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if args:
        targets = [a if os.path.isabs(a) else os.path.join(ROOT, a) for a in args]
    else:
        targets = [os.path.join(COURSES_DIR, f)
                   for f in sorted(os.listdir(COURSES_DIR))
                   if f.endswith(".js") and f != "index.js"]

    exercises, dup_ex, tracks = judge_census()
    for exid, f1, f2 in dup_ex:
        fail("judge-pool", f"duplicate exercise id: {exid} ({f1}, {f2})")
    widgets = widgets_registry()
    if widgets is None:
        warn("widgets", "WIDGETS map not parsed; widget-name checks skipped")
    lb_pattern = lessonbody_pattern()
    if lb_pattern is None:
        warn("LessonBody.jsx", "DIRECTIVE regex not parsed; grammar checks skipped")

    seen_lesson = {}
    n_lessons = 0
    for p in targets:
        lessons, src, rel = parse_course(p)
        if not lessons and "lessons: [" not in src:
            warn(rel, "no lessons array; skipping")
            continue
        for les in lessons:
            n_lessons += 1
            if les["id"] in seen_lesson:
                fail("lessons", f"duplicate lesson id {les['id']} "
                                f"({seen_lesson[les['id']]}, {rel})")
            seen_lesson[les["id"]] = rel
            validate_lesson(les, src, exercises, tracks, widgets, lb_pattern)

    print(f"pour-validate: scanned {len(targets)} file(s), {n_lessons} lesson(s)")
    print(f"  exercises in pool : {len(exercises)}")
    print(f"  tracks in pool     : {sorted(tracks)}")
    if widgets is not None:
        print(f"  widgets registered : {len(widgets)}")
    for w in WARNS:
        print(f"  {w}")
    if FAILS:
        print()
        for f in FAILS:
            print(f"  {f}")
        print(f"\npour-validate: FAILED ({len(FAILS)} error(s))")
        return 1
    print("\npour-validate: PASS")
    return 0

if __name__ == "__main__":
    sys.exit(main())
