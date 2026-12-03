#!/usr/bin/env python3
"""pack_lint.py - lint the publishing pack (YouTube + Facebook) as one unit before it goes out.

    python3 pack_lint.py work/pack.json
    python3 pack_lint.py work/pack.json --json

work/pack.json:
{
  "yt_title": "...", "yt_description": "...", "yt_tags": ["...", ...],
  "thumb_text": "line one\\nline two",
  "fb_caption": "...", "pinned_comment": "...",
  "question": "the either/or question spoken at the end",
  "proverb": "the proverb, if this is a proverb story (optional)",
  "character": "the main character's name, e.g. মন্টু (required: it goes in the title)"
}

Channel rules (Bangladesh Vibes, from its own YouTube analytics):
  title = Bangla script only; question or twist first + character name + exactly one emoji
  description hashtags = exactly #shorts #banglacartoon #বাংলাগল্প, never #reels on YouTube
  pinned comment = the same either/or question as the ending

The title and the thumbnail are ONE click surface: the thumbnail must say what the title does not.
Pairing rules and the "ship it, or change it?" gate are adapted from title.py in
youtube-agent-skill by Jake Schincariol (MIT). Bangla word handling and the Facebook / pinned
comment checks are new.
"""
import json, re, sys

W = re.compile(r"[ঀ-৿A-Za-z0-9']+")
STOP = {"এক", "একটা", "একটি", "আর", "ও", "এবং", "কি", "কী", "যে", "এই", "সেই", "তার", "এর", "না",
        "হয়", "হলো", "করে", "থেকে", "জন্য", "দিয়ে", "কিন্তু", "কেন", "গল্প", "the", "a", "of", "and"}
VAGUE = {"অসাধারণ", "দারুণ", "অবিশ্বাস্য", "ভয়ংকর", "চমৎকার", "সেরা", "বিশাল", "অদ্ভুত", "সুন্দর"}
EITHER = re.compile(r"(নাকি|না কি|অথবা|কোনটা|কোনটি|কে ঠিক|কার দোষ|তুমি হলে|আপনি হলে)")
EMOJI = re.compile("[\U0001F300-\U0001FAFF☀-➿]")

def words(t): return [w for w in W.findall(t or "") if w not in STOP]
def same(a, b):
    """Bangla adds case endings (গ্রাম/গ্রামের), so a shared stem of 3+ letters counts as shared."""
    return a == b or (min(len(a), len(b)) >= 3 and (a.startswith(b) or b.startswith(a)))

def lint(p):
    out = {"YouTube title": [], "Thumbnail": [], "YouTube description": [], "Tags": [],
           "Facebook caption": [], "Pinned comment": [], "Ending question": []}
    bad = lambda k, m: out[k].append(("x", m))
    ok = lambda k, m: out[k].append(("ok", m))

    t = (p.get("yt_title") or "").strip()
    n = len(t)
    if not t: bad("YouTube title", "missing")
    else:
        if n > 100: bad("YouTube title", f"{n} chars - YouTube's hard limit is 100")
        elif n > 60: bad("YouTube title", f"{n} chars - search cuts near 60; keep the proverb/hook in the first 40")
        else: ok("YouTube title", f"{n} chars")
        head = t[:40]
        if n > 40: ok("YouTube title", f'phone feed shows about "{head.rsplit(" ", 1)[0]}..." - the subject must survive in that')
        if any(w in VAGUE for w in W.findall(t)): bad("YouTube title", "vague adjective - use a role, an object or a number")
        ne = len(EMOJI.findall(t))
        if ne != 1: bad("YouTube title", f"{ne} emoji - the channel formula uses exactly one")
        if re.search(r"[A-Za-z]", t): bad("YouTube title", "Latin letters - the title is Bangla script only")
        if "#" in t: bad("YouTube title", "hashtag in the title - hashtags go in the description")
        if not re.search(r"(\?|কেন|কীভাবে|কী |কিন্তু|তবু|অথচ|উল্টো)", t[:int(len(t) * 0.75) + 2]):
            bad("YouTube title", "no question or twist up front (formula: question/twist + name + emoji)")
        ch = (p.get("character") or "").strip()
        if not ch: bad("YouTube title", "pack has no 'character' - the main character's name must be in the title")
        elif ch not in t: bad("YouTube title", f"character name '{ch}' is not in the title")
        else: ok("YouTube title", f"names {ch}")
        if p.get("proverb") and not any(same(a, b) for a in words(p["proverb"]) for b in words(t)):
            ok("YouTube title", "note: no proverb word in the title; fine, but the description should carry it")

    th = (p.get("thumb_text") or "").strip()
    if not th: bad("Thumbnail", "missing thumbnail text")
    else:
        tw = words(th)
        if len(tw) > 5: bad("Thumbnail", f"{len(tw)} words - 4 is the ceiling at feed size (Bangla words are long)")
        else: ok("Thumbnail", f"{len(tw)} words")
        if th.count("\n") > 1: bad("Thumbnail", "more than 2 lines")
        shared = sorted({a for a in tw for b in words(t) if same(a, b)})
        if shared: bad("Thumbnail", "repeats the title on " + ", ".join(shared) + " - say what the title does not")
        else: ok("Thumbnail", "different words from the title")

    d = (p.get("yt_description") or "").strip()
    if not d: bad("YouTube description", "missing")
    else:
        first = [l for l in d.splitlines() if l.strip()][:2]
        if first and len(first[0]) > 120: bad("YouTube description", "first line runs past the '...more' fold - lead with what the story gives")
        tags_in = [x.lower() for x in re.findall(r"#\S+", d)]
        want = ["#shorts", "#banglacartoon", "#বাংলাগল্প"]
        if sorted(tags_in) != sorted(want):
            bad("YouTube description", f"hashtags must be exactly {' '.join(want)} (found: {' '.join(tags_in) or 'none'})")
        else: ok("YouTube description", "the 3 channel hashtags")
        if "#reels" in tags_in: bad("YouTube description", "#reels on YouTube - never")
        if not any(same(a, b) for a in words(" ".join(first)) for b in words(t)):
            bad("YouTube description", "first two lines share no words with the title - the search snippet will not match")
        else: ok("YouTube description", "first lines echo the title's search words")

    tags = p.get("yt_tags") or []
    if not tags: bad("Tags", "none - add spellings people type (Bangla and banglish)")
    else:
        total = sum(len(x) for x in tags) + 2 * len(tags)
        if total > 500: bad("Tags", f"{total} chars - YouTube's limit is 500")
        if len(tags) > 20: bad("Tags", f"{len(tags)} tags - 15 is plenty; tags only disambiguate")
        if not any(re.search(r"[A-Za-z]", x) for x in tags): bad("Tags", "no banglish spelling (e.g. 'bangla golpo')")
        if not any(re.search(r"[ঀ-৿]", x) for x in tags): bad("Tags", "no Bangla-script tag")
        ok("Tags", f"{len(tags)} tags, {total} chars")

    fb = (p.get("fb_caption") or "").strip()
    if not fb: bad("Facebook caption", "missing")
    else:
        line1 = fb.splitlines()[0]
        if len(line1) > 90: bad("Facebook caption", f"first line {len(line1)} chars - Facebook folds near 125 total; hook must land before 'See more'")
        if fb[:120] == d[:120] and d: bad("Facebook caption", "same opening as the YouTube description - Facebook gets its own words")
        if not EITHER.search(fb): bad("Facebook caption", "no either/or question - that is what earns comments")
        h = re.findall(r"#\S+", fb)
        if len(h) > 5: bad("Facebook caption", f"{len(h)} hashtags - 3 to 5 on Facebook")
        if re.search(r"(শেয়ার|share)", fb, re.I): ok("Facebook caption", "asks for a share")
        else: bad("Facebook caption", "no share ask (one line: who should see this?)")

    pc = (p.get("pinned_comment") or "").strip()
    if not pc: bad("Pinned comment", "missing")
    else:
        if not EITHER.search(pc) and "?" not in pc: bad("Pinned comment", "pin a question people answer, not a thank-you")
        q0 = re.sub(r"[^\u0980-\u09FF]", "", p.get("question") or "")
        if q0 and q0 not in re.sub(r"[^\u0980-\u09FF]", "", pc):
            bad("Pinned comment", "must be the same either/or question as the ending")
        if len(words(pc)) > 30: bad("Pinned comment", "over 30 words")
        ok("Pinned comment", "present")

    q = (p.get("question") or "").strip()
    if not q: bad("Ending question", "missing - the either/or question is required (beat 8)")
    elif not EITHER.search(q): bad("Ending question", "not an either/or - give two sides to pick")
    else: ok("Ending question", "either/or")

    issues = sum(1 for v in out.values() for s, _ in v if s == "x")
    return out, max(0, 100 - 12 * issues)

def main():
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(1)
    p = json.load(open(a[0], encoding="utf-8"))
    out, score = lint(p)
    if "--json" in a:
        print(json.dumps({"score": score, "checks": out}, ensure_ascii=False, indent=1)); return
    for k, v in out.items():
        print(f"\n  {k}")
        for s, m in v: print(f"    {'x ' if s == 'x' else 'ok'}  {m}")
    print(f"\n  pack score {score}/100\n")

if __name__ == "__main__":
    main()
