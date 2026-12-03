#!/usr/bin/env python3
"""variety_check.py - make sure a new video is not the last one with swapped characters.

    python3 variety_check.py work/fingerprint.json video-log.md            # check
    python3 variety_check.py work/fingerprint.json video-log.md --append   # check, then add it to the log

YouTube's inauthentic-content policy (monetization) punishes mass-produced, templated videos. The
channel rule: every video differs from the PREVIOUS one in at least 3 of these 6 dimensions:
    setting, supporting, structure, palette, music, voice
A recurring main character (a series) is fine; a repeated plot is not.

work/fingerprint.json:
{ "date": "2026-12-03", "title": "...", "main": "লালি", "proverb": "...",
  "plot": "one line: what happens and how it ends",
  "setting": "river ghat at dusk", "supporting": ["হাঁস", "মুরগি"],
  "structure": "hook formula + twist type, e.g. flash-forward / underdog / trick reversed",
  "palette": ["monsoon", "golden"], "music": ["tense", "comic"], "voice": "Wasif, energetic, whispers + laughs",
  "human_detail": "the specific local moment, e.g. হাটবারের দিন বিদ্যুৎ চলে যাওয়া" }

The log is any text file (e.g. the Project doc claude/video-log.md): every line that starts with "{"
is one past video's fingerprint. Exit code 1 means regenerate or change the plan.
"""
import json, re, sys
from datetime import date

DIMS = ["setting", "supporting", "structure", "palette", "music", "voice"]
W = re.compile(r"[ঀ-৿A-Za-z0-9]+")

def norm(v):
    if isinstance(v, list): return frozenset(str(x).strip().lower() for x in v)
    return frozenset(w.lower() for w in W.findall(str(v or "")))

def similar(a, b):
    a, b = norm(a), norm(b)
    if not a or not b: return False
    return len(a & b) / len(a | b) >= 0.5

def main():
    a = sys.argv[1:]
    if len(a) < 2: print(__doc__); sys.exit(2)
    new = json.load(open(a[0], encoding="utf-8"))
    try: past = [json.loads(l) for l in open(a[1], encoding="utf-8") if l.strip().startswith("{")]
    except FileNotFoundError: past = []
    problems, notes = [], []
    missing = [k for k in DIMS + ["plot", "human_detail"] if not new.get(k)]
    if missing: problems.append("fingerprint is missing: " + ", ".join(missing))
    if past:
        last = past[-1]
        same = [k for k in DIMS if similar(new.get(k), last.get(k))]
        changed = len(DIMS) - len(same)
        msg = f"differs from the last video in {changed}/6 dimensions" + (f" (same: {', '.join(same)})" if same else "")
        (problems if changed < 3 else notes).append(msg + ("" if changed >= 3 else " - change at least 3"))
    for p in past[-30:]:
        if similar(new.get("plot"), p.get("plot")):
            problems.append(f"plot is close to \"{p.get('title', '?')}\" ({p.get('date', '?')}) - write a new plot")
        if new.get("proverb") and new.get("proverb") == p.get("proverb"):
            notes.append(f"same proverb as \"{p.get('title', '?')}\" - fine only with a new twist and ending")
        if similar(new.get("human_detail"), p.get("human_detail")):
            problems.append(f"human detail repeats \"{p.get('title', '?')}\" - find a new local moment")
        if similar(new.get("title"), p.get("title")):
            problems.append(f"title is close to \"{p.get('title', '?')}\"")
    for n in notes: print("  ok ", n)
    for p in problems: print("  x  ", p)
    if not problems and "--append" in a:
        new.setdefault("date", date.today().isoformat())
        with open(a[1], "a", encoding="utf-8") as fh: fh.write(json.dumps(new, ensure_ascii=False) + "\n")
        print("  appended to", a[1])
    print("  VARIETY " + ("FAIL" if problems else "PASS"))
    sys.exit(1 if problems else 0)

if __name__ == "__main__":
    main()
