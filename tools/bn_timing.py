#!/usr/bin/env python3
"""Bangla-aware voiceover timing -> work/phrases.json + work/words.json.

Usage:
  python3 bn_timing.py voice.mp3 script.txt --out work [--align alignment.json] [--fps 30]

Sources, best first:
  1. --align: ElevenLabs /with-timestamps JSON (character times). Exact, no guessing.
  2. Script + silence alignment: phrases split at । ? ! , ; : — and line breaks, durations
     estimated from Bangla syllables (aksharas, conjuncts, final schwa deletion), boundaries
     snapped to detected pauses with a monotonic DP.
Never touches the audio. Prints a table to check: pauses should fall at sentence ends.
"""
import argparse, json, re, subprocess, sys, unicodedata
import numpy as np

SR = 16000
# ---------- Bangla syllable estimate ----------
IND_VOWELS = set(range(0x0985, 0x0995))           # অ .. ঔ
CONS = set(range(0x0995, 0x09BA)) | {0x09CE, 0x09DC, 0x09DD, 0x09DF}
MATRA = set(range(0x09BE, 0x09CD)) | {0x09D7}     # া ি ী ু ূ ৃ ে ৈ ো ৌ
HASANTA, NUKTA = 0x09CD, 0x09BC
MODS = {0x0981: 0.15, 0x0982: 0.25, 0x0983: 0.2}  # ঁ ং ঃ
BN_DIGITS = "০১২৩৪৫৬৭৮৯"

def syl_word(w: str) -> float:
    w = unicodedata.normalize("NFC", w)
    cps = [ord(c) for c in w]
    if not any(0x0980 <= c <= 0x09FF for c in cps):            # Latin fallback (English words in the script)
        n = len(re.findall(r"[aeiouyAEIOUY]+", w))
        return float(max(1, n)) if re.search(r"[A-Za-z0-9]", w) else 0.0
    s, i, n = 0.0, 0, len(cps)
    last_bare = False
    while i < n:
        c = cps[i]
        if c in IND_VOWELS:
            s += 1; last_bare = False
        elif c in CONS:
            j = i + 1
            while j < n and cps[j] == NUKTA: j += 1
            if j < n and cps[j] == HASANTA:                    # conjunct: no vowel of its own
                last_bare = False; i = j + 1; continue
            s += 1
            last_bare = not (j < n and cps[j] in MATRA)
            i = j; continue
        elif c in MODS:
            s += MODS[c]
        i += 1
    if last_bare and s > 1:                                    # Bangla drops most word-final inherent vowels
        s -= 0.5
    return max(s, 0.5)

STRONG = "।?!॥"
SPLIT_RE = re.compile(r"([।॥?!,;:—–]|\.\.\.|…|\n)")

TAG_RE = re.compile(r"\[[^\]]*\]")   # ElevenLabs v3 audio tags like [laughs] [whispers] are not spoken words

def phrases_from_script(text: str):
    text = TAG_RE.sub(" ", unicodedata.normalize("NFC", text).replace("\r", ""))
    if any(d in text for d in BN_DIGITS) or re.search(r"\d", text):
        print("WARNING: digits in the script. Spell numbers out in Bangla words (e.g. ১৯৭১ -> উনিশশো একাত্তর).", file=sys.stderr)
    parts = SPLIT_RE.split(text)
    out, buf = [], ""
    for p in parts:
        if p is None: continue
        if SPLIT_RE.fullmatch(p or ""):
            buf += p if p != "\n" else ""
            strength = 2 if (p in STRONG or p == "\n") else 1
            if buf.strip():
                out.append({"text": buf.strip(), "strength": strength})
            buf = ""
        else:
            buf += p
    if buf.strip(): out.append({"text": buf.strip(), "strength": 2})
    # merge very short phrases (1 word) into the next one
    merged = []
    for ph in out:
        if merged and len(merged[-1]["text"].split()) == 1 and merged[-1]["strength"] == 1:
            prev = merged.pop(); ph = {"text": prev["text"] + " " + ph["text"], "strength": ph["strength"]}
        merged.append(ph)
    for ph in merged:
        ph["words"] = [w for w in ph["text"].split() if w.strip()]
        ph["syl"] = sum(syl_word(w) for w in ph["words"])
    return merged

# ---------- audio ----------
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)

def speech_segments(x, hop=0.01, min_gap=0.12, min_seg=0.06):
    h = int(SR * hop); n = len(x) // h
    e = np.sqrt(np.mean(x[: n * h].reshape(n, h) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(e)
    loud = np.percentile(db, 95)
    floor = np.percentile(db, 10)
    thr = max(floor + 0.35 * (loud - floor), loud - 38)
    on = db > thr
    # hangover so word tails are not cut
    k = int(0.04 / hop)
    on = np.convolve(on.astype(int), np.ones(2 * k + 1, int), "same") > 0
    segs, i = [], 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]: j += 1
            segs.append([i * hop, j * hop]); i = j
        else: i += 1
    merged = []
    for s in segs:
        if merged and s[0] - merged[-1][1] < min_gap: merged[-1][1] = s[1]
        else: merged.append(s)
    return [s for s in merged if s[1] - s[0] >= min_seg], n * hop

# ---------- DP: phrase boundaries -> pauses ----------
def align(phrases, segs):
    gaps = [(segs[k][1], segs[k + 1][0]) for k in range(len(segs) - 1)]
    speech_before = np.cumsum([0] + [s[1] - s[0] for s in segs])   # speech time before gap k = speech_before[k+1]
    total_speech, total_syl = speech_before[-1], sum(p["syl"] for p in phrases)
    rate = total_speech / max(total_syl, 1e-6)                       # seconds of speech per syllable
    cum = np.cumsum([p["syl"] for p in phrases])[:-1] * rate         # expected speech time at each boundary
    N, K = len(cum), len(gaps)
    sig = max(0.35, 0.12 * total_speech / max(N, 1) ** 0.5)
    INF = 1e18
    # state: boundary i assigned to gap j (or None) ; last used gap index
    best = {(-1): (0.0, [])}
    for i in range(N):
        nb = {}
        st = phrases[i]["strength"]
        for last, (c0, path) in best.items():
            # option: no gap (boundary inside continuous speech)
            cn = c0 + (2.5 if st == 2 else 0.6)
            if last not in nb or cn < nb[last][0]: nb[last] = (cn, path + [None])
            for j in range(last + 1, K):
                d = (speech_before[j + 1] - cum[i]) / sig
                if d > 4: break
                if d < -4: continue
                gl = gaps[j][1] - gaps[j][0]
                skipped = sum(max(0, (gaps[m][1] - gaps[m][0]) - 0.3) for m in range(last + 1, j))
                c = c0 + d * d - (1.2 if st == 2 else 0.5) * min(gl, 0.8) + 3.0 * skipped
                if j not in nb or c < nb[j][0]: nb[j] = (c, path + [j])
        best = nb
    # end cost: long gaps left unused after the last boundary
    fin = min(best.items(), key=lambda kv: kv[1][0] + 3.0 * sum(max(0, (gaps[m][1] - gaps[m][0]) - 0.3) for m in range(kv[0] + 1, K)))
    assign = fin[1][1]
    # convert to times
    def speech_to_time(st_):
        acc = 0.0
        for s in segs:
            d = s[1] - s[0]
            if acc + d >= st_: return s[0] + (st_ - acc)
            acc += d
        return segs[-1][1]
    bounds = []  # (end of phrase i, start of phrase i+1)
    for i, j in enumerate(assign):
        if j is None:
            t = speech_to_time(cum[i]); bounds.append((t, t))
        else:
            bounds.append(gaps[j])
    starts = [segs[0][0]] + [b[1] for b in bounds]
    ends = [b[0] for b in bounds] + [segs[-1][1]]
    # interpolate unsnapped boundaries between snapped neighbours by syllables (more robust than global rate)
    return starts, ends, assign

def words_in(ph, t0, t1):
    ws = ph["words"]; sy = [syl_word(w) for w in ws]; tot = sum(sy) or 1
    out, t = [], t0
    for w, s in zip(ws, sy):
        d = (t1 - t0) * s / tot
        out.append({"word": w, "start": round(t, 3), "end": round(t + d, 3)}); t += d
    return out

# ---------- ElevenLabs alignment ----------
def from_eleven(path, phrases):
    j = json.load(open(path, encoding="utf-8"))
    a = j.get("alignment") or j.get("normalized_alignment") or j
    chars, st, en = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
    words, cur, cs, ce, tag = [], "", None, None, False
    for c, s, e in zip(chars, st, en):
        if c == "[": tag = True
        if tag:
            if c == "]": tag = False
            c = " "
        if c.isspace():
            if cur: words.append({"word": cur, "start": cs, "end": ce}); cur = ""
            continue
        if not cur: cs = s
        cur += c; ce = e
    if cur: words.append({"word": cur, "start": cs, "end": ce})
    # map words onto script phrases in order
    k, out = 0, []
    for ph in phrases:
        n = len(ph["words"]); ws = words[k:k + n]; k += n
        if not ws: break
        out.append((ws[0]["start"], ws[-1]["end"], [{"word": w["word"], "start": round(w["start"], 3), "end": round(w["end"], 3)} for w in ws]))
    if k != len(words):
        print(f"NOTE: alignment has {len(words)} words, script has {k}. Check the script matches the audio.", file=sys.stderr)
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio"); ap.add_argument("script")
    ap.add_argument("--out", default="work"); ap.add_argument("--align"); ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()
    import os; os.makedirs(a.out, exist_ok=True)
    text = open(a.script, encoding="utf-8").read()
    phrases = phrases_from_script(text)
    x = load(a.audio); dur = len(x) / SR
    if a.align:
        res = from_eleven(a.align, phrases); src = "elevenlabs-alignment"
    else:
        segs, _ = speech_segments(x)
        if not segs: sys.exit("no speech found")
        starts, ends, assign = align(phrases, segs)
        res = [(s, e, words_in(p, s, e)) for p, s, e in zip(phrases, starts, ends)]
        src = "script+pauses"
    F = a.fps; out = []
    for i, (p, (s, e, ws)) in enumerate(zip(phrases, res)):
        out.append({"i": i, "text": p["text"], "start": round(s, 3), "end": round(e, 3),
                    "f0": int(round(s * F)), "f1": int(round(e * F)), "syl": round(p["syl"], 1), "words": ws})
    meta = {"source": src, "duration": round(dur, 3), "fps": F, "frames": int(round(dur * F)),
            "syl_per_sec": round(sum(p["syl"] for p in phrases) / max(dur, 1e-6), 2), "phrases": out}
    json.dump(meta, open(f"{a.out}/phrases.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump([w for p in out for w in p["words"]], open(f"{a.out}/words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"source={src} duration={dur:.2f}s frames={meta['frames']} speed={meta['syl_per_sec']} syl/s")
    for p in out:
        print(f"{p['i']:2d} {p['start']:6.2f}-{p['end']:6.2f}  f{p['f0']:4d}-{p['f1']:4d}  {p['text']}")

if __name__ == "__main__":
    main()
