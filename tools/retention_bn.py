#!/usr/bin/env python3
"""retention_bn.py - find where viewers leave a 30-45 s short, and what was being said there.

    python3 retention_bn.py retention.csv --duration 38
    python3 retention_bn.py retention.csv --phrases work/phrases.json   # names the line at each drop
    python3 retention_bn.py retention.csv --json

The CSV needs two numeric columns: position (seconds, or % of the video) and % still watching.
  YouTube: Studio -> the Short -> Analytics -> Engagement -> audience retention -> download.
  Facebook: Meta Business Suite -> the reel -> Insights -> retention graph. Facebook has no
  download, so type the points into a CSV (second,percent): 0,100 / 2,.. / 3,.. / 5,.. and so on.

Short-form version of retention.py from youtube-agent-skill by Jake Schincariol (MIT):
  HOOK     % still watching at 2 s and 3 s (the flash-forward's whole job; Facebook counts a
           view at 3 s). Healthy for a story short: 70%+ at 3 s.
  CLIFFS   single steep drops, with the phrase being spoken at that second.
  END      % at the closing line and the question. Over 100% anywhere means rewatches (loop works).
"""
import csv, json, sys

def load(path):
    rows = []
    with open(path, newline="", encoding="utf-8-sig", errors="replace") as fh:
        for r in csv.reader(fh):
            v = []
            for c in r:
                c = c.strip().replace("%", "").replace(",", "")
                try: v.append(float(c))
                except ValueError: pass
            if len(v) >= 2: rows.append((v[0], v[1]))
    return sorted(rows)

def interp(rows, x):
    for (x0, y0), (x1, y1) in zip(rows, rows[1:]):
        if x0 <= x <= x1: return y0 + (y1 - y0) * ((x - x0) / (x1 - x0) if x1 > x0 else 0)
    return rows[-1][1] if x > rows[-1][0] else rows[0][1]

def main():
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(1)
    rows = load(a[0])
    if len(rows) < 4: sys.exit("need at least 4 points (second,percent)")
    dur = float(a[a.index("--duration") + 1]) if "--duration" in a else None
    ph = []
    if "--phrases" in a:
        meta = json.load(open(a[a.index("--phrases") + 1], encoding="utf-8"))
        ph = meta["phrases"]; dur = dur or meta["duration"]
    if rows[-1][0] <= 100.5 and dur and rows[-1][0] > dur * 1.05:   # percent axis
        rows = [(x / 100 * dur, y) for x, y in rows]
    dur = dur or rows[-1][0]
    said = lambda s: next((p["text"] for p in ph if p["start"] <= s <= p["end"] + 0.4), "")
    h2, h3 = interp(rows, 2), interp(rows, 3)
    cliffs = []
    for (x0, y0), (x1, y1) in zip(rows, rows[1:]):
        if x0 < 3: continue
        rate = (y0 - y1) / max(x1 - x0, 1e-6)
        if rate > 3 and y0 - y1 >= 5: cliffs.append({"at": round(x0, 1), "drop": round(y0 - y1, 1), "said": said((x0 + x1) / 2)})
    cliffs.sort(key=lambda c: -c["drop"])
    mid = [y for x, y in rows if 3 <= x <= dur * 0.8]
    slide = (mid[0] - mid[-1]) / max(dur * 0.8 - 3, 1) if len(mid) > 1 else 0
    end = interp(rows, dur * 0.92)
    rewatch = max(y for _, y in rows) > 100.5
    rep = {"duration": round(dur, 1), "hold_2s": round(h2), "hold_3s": round(h3),
           "cliffs": cliffs[:3], "slide_per_s": round(slide, 2), "end_hold": round(end), "rewatches": rewatch}
    if h3 < 70: rep["fix"] = "HOOK: beat 0/1 is leaking. Rewrite the on-screen question and glimpse (run hookscore_bn.py); do not touch the middle yet."
    elif cliffs: rep["fix"] = f"CLIFF at {cliffs[0]['at']} s ({cliffs[0]['said'] or 'see the video'}): cut or re-hook that beat."
    elif slide > 1.2: rep["fix"] = "SLIDE: steady bleed. Shorter beats, faster cuts, move the setback earlier."
    else: rep["fix"] = "Retention is healthy. If views are low, the problem is packaging: title + thumbnail (pack_lint.py)."
    if "--json" in a: print(json.dumps(rep, ensure_ascii=False, indent=1)); return
    print(f"\n  {dur:.0f} s short")
    print(f"  HOOK    {rep['hold_2s']}% at 2 s, {rep['hold_3s']}% at 3 s" + ("   (leaking)" if h3 < 70 else ""))
    for c in rep["cliffs"]: print(f"  CLIFF   {c['at']:>5} s  -{c['drop']}%  {c['said']}")
    print(f"  SLIDE   {rep['slide_per_s']}% per second through the middle")
    print(f"  END     {rep['end_hold']}% at the closing line" + ("   (rewatches: the loop works)" if rewatch else ""))
    print(f"\n  fix first: {rep['fix']}\n")

if __name__ == "__main__":
    main()
