#!/usr/bin/env python3
"""hookscore_bn.py - score Bangla story-short hooks before spending voice credits on them.

    python3 hookscore_bn.py hooks.txt                 # one hook per line, ranked
    python3 hookscore_bn.py --hook "নৌকা ডুবছে, আর মাঝি হাসছে। কেন?"
    python3 hookscore_bn.py --json hooks.txt

A line may carry the on-screen question too:  ON-SCREEN || SPOKEN
    মাঝি হাসছে কেন? || নৌকা ডুবছে, আর মাঝি হাসছে।

Five properties, 0-100 each. The verdict is 60% the mean and 40% the weakest one, so one dead
property drags the hook down instead of hiding in an average. Idea and weighting adapted from
hookscore.py in youtube-agent-skill by Jake Schincariol (MIT). The Bangla word lists and the
CONTRAST property (story hooks are third person, so contrast replaces "you") are new.

A low score is a reason to look again. A high score is not a promise.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FORMULAS = json.load(open(os.path.join(HERE, "hooks_bn.json"), encoding="utf-8"))["hooks"]

W = re.compile(r"[ঀ-৿A-Za-z0-9']+")
def words(t): return W.findall(t)

FILLER = {"আজকে", "আজকের", "চলুন", "বন্ধুরা", "ভিডিও", "সাবস্ক্রাইব", "আসলে", "একদম", "খুব", "অনেক",
          "একদা", "গল্পটা", "গল্প", "শুনুন", "দেখুন", "হ্যালো"}
VAGUE = {"অসাধারণ", "দারুণ", "অবিশ্বাস্য", "ভয়ংকর", "চমৎকার", "সেরা", "বিশাল", "অদ্ভুত", "মজার",
         "সুন্দর", "আশ্চর্য", "অবাক"}
ROLES = re.compile(r"(মাঝি|জমিদার|কৃষক|চাষি|বুড়ো|বুড়ি|দাদি|নানি|দাদু|পণ্ডিত|মাস্টার|জেলে|বণিক|রাজা|"
                   r"চোর|ভিখারি|ছেলে|মেয়ে|ভাই|বউ|কলস|নৌকা|চাল|ধান|গরু|ছাগল|মাছ|লাঠি|থলে|হাঁড়ি|সোনা|টাকা)")
NUM = re.compile(r"[০-৯0-9]+")
STAKE = re.compile(r"(হারাল|হারায়|হারাবে|মরল|মরবে|ডুব|পুড়|কাঁদ|শেষ|বিপদ|সর্বনাশ|ঠক|চুরি|লোভ|"
                   r"ভিখারি|খাজনা|জেল|শাস্তি|ভাঙ|যাবে|না দিলে)")
CURIO = re.compile(r"(কেন|কীভাবে|কী|কে\b|কোথায়|কিন্তু|অথচ|তবু|শুধু|কেউ|ভাবেনি|জানত না|যা ছিল|আসল)")
CLOSED = re.compile(r"(কারণ|তাই|যেহেতু|সেজন্য|ফলে)")
TURN = re.compile(r"(কিন্তু|অথচ|উল্টো|তবুও|তবু|আর\s)")
OPP = [("হাস", "কাঁদ"), ("রাজা", "ভিখারি"), ("ধনী", "গরিব"), ("বোকা", "চালাক"), ("ডুব", "হাস"),
       ("সকাল", "সন্ধ্যা"), ("জিত", "হার"), ("সোনা", "মাটি"), ("ছোট", "বড়"), ("সত্য", "মিথ্যা"), ("ছোট", "সব"), ("এক মুঠো", "পুরো")]

def clamp(x): return max(0, min(100, round(x)))

def specificity(t):
    w = words(t)
    if not w: return 0
    s = 36 + 20 * len(NUM.findall(t)) + 12 * min(3, len(ROLES.findall(t)))
    s -= 16 * sum(x in VAGUE for x in w) + 8 * sum(x in FILLER for x in w)
    return clamp(s)

def stakes(t):
    return clamp(24 + 26 * len(STAKE.findall(t)) + (12 if NUM.search(t) else 0))

def curiosity(t):
    s = 24 + 16 * len(CURIO.findall(t)) + (20 if "?" in t else 0)
    if re.search(r"(সব|পুরো|সারা)\s*\S*\s*(হারাল|খেল|জিতল|বাঁচাল)", t): s += 18
    if CLOSED.search(t): s -= 22
    return clamp(s)

def contrast(t):
    s = 30 + 24 * len(TURN.findall(t))
    s += 26 * sum(1 for a, b in OPP if a in t and b in t)
    if re.search(r"(তুমি|আপনি|তোমার|আপনার)", t): s += 18
    return clamp(s)

def brevity(t, lo=4, hi=12):
    n = len(words(t))
    if n == 0: return 0
    if lo <= n <= hi: return 100
    if n < lo: return max(40, 100 - (lo - n) * 15)
    return max(10, 100 - (n - hi) * 9)

PROPS = [("SPECIFICITY", specificity), ("STAKES", stakes), ("CURIOSITY", curiosity),
         ("CONTRAST", contrast), ("BREVITY", brevity)]
FIX = {"SPECIFICITY": "একটা বিশেষণ বাদ দিয়ে সংখ্যা, চরিত্র বা জিনিসের নাম দাও (মাঝি, ৩ দিন, এক মুঠো চাল)",
       "STAKES": "কী হারাবে সেটা বলো: জমি, নৌকা, সম্মান, জীবন",
       "CURIOSITY": "যে অংশটা নিজেই উত্তর দিয়ে দেয় (কারণ/তাই...) কেটে দাও, প্রশ্ন খোলা রাখো",
       "CONTRAST": "একটা উল্টো জোড়া রাখো: ডুবছে/হাসছে, রাজা/ভিখারি, অথবা 'কিন্তু' দিয়ে মোড় ঘোরাও",
       "BREVITY": "৪-১২ শব্দ। জোরে পড়ো, যেখানে দম ফুরায় সেখানে থামো"}

def classify(t):
    best, hits = None, 0
    for f in FORMULAS:
        n = sum(1 for p in f["match"] if re.search(p, t))
        if n >= min(2, len(f["match"])) and n > hits: best, hits = f, n
    return (best["name"] if best else "Unclassified"), hits

def screen_check(screen, spoken):
    notes = []
    n = len(words(screen))
    if not screen.strip().endswith("?"): notes.append("on-screen text should end with ?")
    if n > 6: notes.append(f"on-screen question has {n} words - 6 is the ceiling at 2 seconds")
    a = {x for x in words(screen) if len(x) > 2}; b = {x for x in words(spoken) if len(x) > 2}
    a -= {"কেন", "কী", "কে", "কীভাবে", "কোথায়"}
    if len(a) >= 2 and a <= b:
        notes.append("on-screen text repeats the spoken line - same promise, different words")
    return notes

def score(line):
    screen, spoken = (line.split("||", 1) + [""])[:2] if "||" in line else ("", line)
    screen, spoken = screen.strip(), spoken.strip()
    t = (screen + " " + spoken).strip()
    parts = {k: fn(t) for k, fn in PROPS}
    parts["BREVITY"] = brevity(spoken)
    vals = list(parts.values())
    verdict = round(0.6 * sum(vals) / len(vals) + 0.4 * min(vals))
    if re.search(r"^(আজকের|চলুন|বন্ধুরা|অনেক দিন আগের|একদা)", spoken): verdict -= 15
    name, hits = classify(t)
    notes = screen_check(screen, spoken) if screen else []
    return {"screen": screen, "spoken": spoken, "properties": parts, "verdict": max(0, verdict),
            "band": "STRONG" if verdict >= 66 else "WORKABLE" if verdict >= 50 else "WEAK",
            "formula": name, "matched": hits, "weakest": min(parts, key=parts.get), "notes": notes}

def show(r):
    head = (f"[{r['screen']}]  " if r["screen"] else "") + r["spoken"]
    print(f"\n  {head}\n  {'-' * min(72, max(20, len(head)))}")
    for k, v in r["properties"].items(): print(f"    {k:<12} {v:3d}  {'#' * (v // 5)}")
    print(f"    {'VERDICT':<12} {r['verdict']:3d}  {r['band']}")
    print(f"    formula      {r['formula']}" + ("" if r["matched"] else "  (no formula matched - usually a summary, not a hook)"))
    print(f"    weakest      {r['weakest']} - {FIX[r['weakest']]}")
    for n in r["notes"]: print(f"    !            {n}")

def main():
    a = sys.argv[1:]; as_json = "--json" in a; a = [x for x in a if x != "--json"]
    if "--hook" in a: lines = [a[a.index("--hook") + 1]]
    elif a and os.path.exists(a[0]): lines = [l for l in open(a[0], encoding="utf-8").read().splitlines() if l.strip()]
    else: print(__doc__); sys.exit(1 if not a else 0)
    out = sorted((score(l) for l in lines), key=lambda r: -r["verdict"])
    if as_json: print(json.dumps(out, ensure_ascii=False, indent=1)); return
    for r in out: show(r)
    if len(out) > 1: print(f"\n  winner: {out[0]['spoken']}  ({out[0]['verdict']}, {out[0]['band']})\n")

if __name__ == "__main__":
    main()
