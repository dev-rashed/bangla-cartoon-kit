#!/usr/bin/env python3
"""Bangla captions as an .ass file (libass shapes Bangla conjuncts correctly through HarfBuzz).

  python3 captions.py work/phrases.json out/captions.ass [--style pop|plain] [--font "Hind Siliguri"] [--words 3]

pop   : chunks of up to N words, the word being spoken turns yellow and pops 8 %.
--overlay "START-END|TEXT" (repeatable, seconds): big on-screen text in the top third, e.g. the opening question
          (0-2.5) and the closing either/or question. Use \\N in TEXT for a line break.
plain : one phrase at a time, white.
finish.sh burns it in when out/captions.ass exists (fontsdir = kit fonts, so no system install is needed).
"""
import argparse, json

HEAD = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{font},{size},&H00FFFFFF,&H00FFFFFF,&H00261724,&H64000000,-1,0,0,0,100,100,0,0,1,{outline},4,2,70,70,{marginv},1
Style: Hook,Baloo Da 2,138,&H003CE6FF,&H00FFFFFF,&H00261724,&H78000000,-1,0,0,0,100,100,0,0,1,11,6,8,50,50,280,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("phrases"); ap.add_argument("out")
    ap.add_argument("--style", default="pop"); ap.add_argument("--font", default="Hind Siliguri")
    ap.add_argument("--size", type=int, default=86); ap.add_argument("--words", type=int, default=3)
    ap.add_argument("--marginv", type=int, default=430)
    ap.add_argument("--overlay", action="append", default=[], help='"START-END|TEXT" in seconds, repeatable')
    a = ap.parse_args()
    P = json.load(open(a.phrases, encoding="utf-8"))["phrases"]
    lines = [HEAD.format(font=a.font, size=a.size, outline=7, marginv=a.marginv)]
    YEL = r"{\c&H3CE6FF&\fscx108\fscy108}"; RST = r"{\c&HFFFFFF&\fscx100\fscy100}"
    for p in P:
        ws = p["words"]
        if a.style == "plain":
            lines.append(f"Dialogue: 0,{ts(p['start'])},{ts(p['end'] + 0.15)},Cap,,0,0,0,,{p['text']}")
            continue
        chunks = [ws[i:i + a.words] for i in range(0, len(ws), a.words)]
        if len(chunks) > 1 and len(chunks[-1]) == 1:          # never leave one word alone
            last = chunks.pop(); chunks[-1] = chunks[-1] + last
        for ci, ch in enumerate(chunks):
            for k, w in enumerate(ch):
                t0 = w["start"] if k else ch[0]["start"]
                nxt = ch[k + 1]["start"] if k + 1 < len(ch) else (chunks[ci + 1][0]["start"] if ci + 1 < len(chunks) else p["end"] + 0.2)
                txt = " ".join((YEL + x["word"] + RST) if j == k else x["word"] for j, x in enumerate(ch))
                lines.append(f"Dialogue: 0,{ts(t0)},{ts(nxt)},Cap,,0,0,0,,{txt}")
    for ov in a.overlay:
        span, txt = ov.split("|", 1); t0, t1 = (float(x) for x in span.split("-"))
        pop = r"{\fad(120,150)\t(0,180,\fscx112\fscy112)\t(180,320,\fscx100\fscy100)}"
        lines.append(f"Dialogue: 1,{ts(t0)},{ts(t1)},Hook,,0,0,0,,{pop}{txt}")
    open(a.out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    print("wrote", a.out)

if __name__ == "__main__":
    main()
