#!/usr/bin/env python3
"""audio.py work/cues.json -> work/music.wav + work/sfx.wav (stems only; mix.py sets the levels).

cues.json:
{ "frames": 1060, "fps": 30,
  "music": {"style": "folk", "bpm": 96, "start": 0, "stop": 868, "key": "D", "drone_to_end": true},
  "sfx": [[262, "flash"], [598, "thunder"], [1000, "splash"], [575, "sting"]],
  "ambience": [["river", 0, 1060], ["rain", 600, 868], ["birds", 0, 590]] }

"music" may also be a LIST of segments, one per scene, so the score changes with the story:
  [{"style": "tense", "from": 0, "to": 90, "bpm": 110}, {"style": "folk", "from": 90, "to": 640},
   {"style": "comic", "from": 640, "to": 900, "key": "G"}, {"style": "sad", "from": 900, "to": 1140}]
  Each segment gets its own drone that fades in and out; only the last one carries on to the end.
music styles: folk (dotara pluck + tabla-ish dhol + tanpura drone, Bengali folk/baul feel),
              comic (bouncy pizzicato + woodblock), tense (low drone + heartbeat), sad (slow flute-like + drone).
sfx kinds: whoosh, thunk, pop, ting, sting, flash, splash, thunder, creak, snap, crash, footstep, boing, laugh_hit, swish, rewind.
ambience kinds: river, rain, birds, village (distant cocks/dogs-like chirps), wind, night (crickets), market (murmur).
Everything is synthesized here: no samples, no licences to worry about.
"""
import json, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)

def env(n, a=0.005, d=0.2, s=0.0, r=0.05):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4)))
    tail = int(r * SR)
    if tail and n > tail: e[-tail:] *= np.linspace(1, 0, tail)
    return e

def pluck(freq, dur, bright=0.5):
    """Karplus-Strong string (dotara / ektara colour)"""
    n = int(dur * SR); p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p) * (0.6 + 0.4 * bright); out = np.zeros(n)
    k = 0.5 * (0.994 + 0.005 * bright)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = k * (buf[i % p] + buf[(i + 1) % p])
    return out * env(n, 0.002, dur * 0.6, 0, 0.03)

def tone(freq, dur, kind="sine", vib=0.0):
    n = int(dur * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * freq * t + (vib * np.sin(2 * np.pi * 5.2 * t) if vib else 0)
    if kind == "sine": return np.sin(ph)
    if kind == "saw": return sum(np.sin(ph * h) / h for h in range(1, 8))
    if kind == "flute": return np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.02 * rng.standard_normal(n)
    return np.sin(ph)

def drum(kind, dur=0.4):
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == "dha":   # low dhol/bayan with pitch bend
        f = 85 + 70 * np.exp(-t * 18); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) + 0.15 * rng.standard_normal(n) * np.exp(-t * 60)
    if kind == "ta":    # dayan ring
        return (np.sin(2 * np.pi * 520 * t) + 0.5 * np.sin(2 * np.pi * 780 * t)) * np.exp(-t * 22) * 0.6 + 0.3 * rng.standard_normal(n) * np.exp(-t * 90)
    if kind == "khol":  # mid slap
        f = 220 + 60 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * 0.7
    if kind == "wood":  # woodblock / kartal tick
        return np.sin(2 * np.pi * 1400 * t) * np.exp(-t * 60) * 0.5
    if kind == "kartal":
        return rng.standard_normal(n) * np.exp(-t * 35) * 0.25 * np.sin(2 * np.pi * 6000 * t)
    return np.zeros(n)

NOTES = {"C": 261.63, "C#": 277.18, "D": 293.66, "D#": 311.13, "E": 329.63, "F": 349.23, "F#": 369.99, "G": 392.0, "G#": 415.3, "A": 440.0, "A#": 466.16, "B": 493.88}
# Bengali folk feel: Sa Re Ga Pa Dha (pentatonic) with a komal Ni passing tone
SCALE = [0, 2, 4, 7, 9, 10, 12, 14, 16]

def put(buf, x, at):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += x

def music(spec, total_s):
    out = np.zeros(int(total_s * SR) + SR)
    bpm = spec.get("bpm", 96); beat = 60 / bpm; root = NOTES.get(spec.get("key", "D"), 293.66) / 2
    style = spec.get("style", "folk"); fps = spec.get("fps", 30)
    t0 = spec.get("start", 0) / fps; t1 = spec.get("stop", total_s * fps) / fps
    mel_rng = np.random.default_rng(spec.get("seed", 3))
    # a 2-bar phrase repeated with variations (call and answer)
    motif = [0, 2, 4, 3, 2, 1, 2, 0]
    t, i = t0, 0
    while t < t1 - 0.05:
        bar_pos = i % 8
        if style in ("folk", "comic"):
            put(out, drum("dha") * 0.9, t) if bar_pos in (0, 3, 6) else None
            put(out, drum("ta") * 0.6, t + beat / 2) if bar_pos % 2 == 0 else put(out, drum("khol") * 0.5, t)
            if style == "comic": put(out, drum("wood") * 0.5, t + beat / 2)
            else: put(out, drum("kartal") * 0.6, t + beat / 2)
            deg = motif[(i + (i // 16) * 2) % 8] + (2 if (i // 8) % 2 else 0)
            f = root * 2 * 2 ** (SCALE[deg % len(SCALE)] / 12)
            put(out, pluck(f, beat * 0.95, 0.7 if style == "folk" else 0.9) * 0.55, t)
            if bar_pos in (1, 5) and mel_rng.random() < 0.7: put(out, pluck(f * 2 ** (SCALE[(deg + 2) % len(SCALE)] / 12 - SCALE[deg % len(SCALE)] / 12), beat * 0.45, 0.7) * 0.35, t + beat / 2)
            if bar_pos % 4 == 0: put(out, pluck(root, beat * 1.9, 0.3) * 0.6, t)          # bass string
        elif style == "tense":
            if bar_pos % 2 == 0: put(out, drum("dha") * 0.8, t); put(out, drum("dha") * 0.5, t + 0.22)
        elif style == "sad":
            if bar_pos % 4 == 0:
                deg = [0, 3, 4, 2][(i // 4) % 4]; put(out, tone(root * 2 * 2 ** (SCALE[deg] / 12), beat * 3.8, "flute", vib=0.6) * env(int(beat * 3.8 * SR), 0.25, 3, 0.6, 0.6) * 0.35, t)
        t += beat; i += 1
    # cut the beat cleanly at stop with a short release
    st = int(t1 * SR); r = int(0.08 * SR)
    out[st + r:] = 0
    if st < len(out): out[st:st + r] *= np.linspace(1, 0, len(out[st:st + r]))
    # tanpura-like drone Sa-Pa under everything; keeps going after the stop (the twist) if drone_to_end
    dend = total_s if spec.get("drone_to_end", True) else t1
    n = int((dend - t0) * SR); tt = np.arange(n) / SR
    drone = (tone(root, dend - t0, "saw") * 0.12 + tone(root * 1.5, dend - t0, "saw") * 0.08) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.25 * tt))
    drone = np.convolve(drone, np.ones(24) / 24, "same")
    fade = np.ones(n); fi = min(n, int(0.8 * SR)); fade[:fi] = np.linspace(0, 1, fi); fade[-fi:] *= np.linspace(1, 0, fi)
    put(out, drone * fade * 0.6, t0)
    return out

def noise(n, lp=None):
    x = rng.standard_normal(n)
    if lp: k = max(1, int(SR / lp)); x = np.convolve(x, np.ones(k) / k, "same")
    return x

def sfx(kind):
    if kind == "whoosh":
        n = int(0.6 * SR); t = np.arange(n) / SR; x = noise(n, 1800) * np.sin(np.pi * t / 0.6) ** 2; return x * 1.6
    if kind == "swish":
        n = int(0.25 * SR); t = np.arange(n) / SR; return noise(n, 4000) * np.sin(np.pi * t / 0.25) ** 2
    if kind == "thunk": return drum("dha", 0.35) * 1.2
    if kind == "pop":
        n = int(0.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (300 + 900 * t / 0.12) * t) * np.exp(-t * 30)
    if kind == "ting":
        n = int(1.2 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 1760 * t) + 0.4 * np.sin(2 * np.pi * 2640 * t)) * np.exp(-t * 4) * 0.6
    if kind == "sting":
        n = int(2.0 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 55 * t) * 1.0 + tone(110, 2.0, "saw") * 0.3) * np.exp(-t * 1.5) + noise(n, 300) * np.exp(-t * 8) * 0.6
    if kind == "flash":
        n = int(0.7 * SR); t = np.arange(n) / SR; return noise(n, 6000) * np.exp(-t * 6) * 0.5 + np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 10) * 0.3
    if kind == "splash":
        n = int(1.2 * SR); t = np.arange(n) / SR; return noise(n, 2500) * (np.exp(-t * 5) + 0.4 * np.exp(-((t - 0.25) * 9) ** 2)) * 1.4 + drum("dha", 1.2) * 0.5
    if kind == "thunder":
        n = int(3.0 * SR); t = np.arange(n) / SR; x = noise(n, 120) * 3 * (np.exp(-t * 1.2) * (1 + 0.6 * np.sin(2 * np.pi * 3 * t)))
        x[: int(0.08 * SR)] += noise(int(0.08 * SR), 3000) * 1.2; return x
    if kind == "creak":
        n = int(0.8 * SR); t = np.arange(n) / SR; f = 180 + 60 * np.sin(2 * np.pi * 1.3 * t)
        return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.15 * np.sin(np.pi * t / 0.8)
    if kind == "snap": n = int(0.15 * SR); t = np.arange(n) / SR; return noise(n) * np.exp(-t * 60) * 1.5
    if kind == "crash":
        n = int(1.2 * SR); t = np.arange(n) / SR; x = noise(n, 2000) * np.exp(-t * 3) * 1.2; x[: int(0.35 * SR)] += drum("dha", 0.35) * 1.2; return x
    if kind == "footstep": return drum("khol", 0.2) * 0.6
    if kind == "boing":
        n = int(0.6 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(200 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4)) / SR) * np.exp(-t * 5)
    if kind == "rewind":   # tape-rewind for the jump back after the opening glimpse
        n = int(0.7 * SR); t = np.arange(n) / SR
        f = 900 - 700 * (t / 0.7) ** 0.5
        chirp = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * t))
        return (chirp * 0.5 + noise(n, 3000) * 0.4) * np.sin(np.pi * t / 0.7) ** 0.7
    if kind == "laugh_hit": return np.concatenate([drum("ta", 0.12), drum("ta", 0.12), drum("khol", 0.3)])
    raise SystemExit(f"unknown sfx {kind}")

def ambience(kind, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == "river": return noise(n, 900) * 0.25 * (1 + 0.3 * np.sin(2 * np.pi * 0.2 * t))
    if kind == "rain": return noise(n, 5000) * 0.35 + noise(n, 400) * 0.15
    if kind == "wind": return noise(n, 300) * 0.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t))
    if kind in ("birds", "village", "night", "market"):
        o = np.zeros(n)
        if kind == "market": o += noise(n, 700) * 0.2 * (1 + 0.3 * np.sin(2 * np.pi * 0.5 * t))
        k = 0.0
        while k < dur - 0.5:
            if kind == "night":
                m = int(0.35 * SR); tt = np.arange(m) / SR; put(o, np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 28 * tt) > 0) * 0.08, k); k += 0.6
            else:
                m = int(0.18 * SR); tt = np.arange(m) / SR; f0 = 2200 + rng.uniform(-500, 900)
                put(o, np.sin(2 * np.pi * (f0 + 900 * np.sin(2 * np.pi * 14 * tt)) * tt) * np.sin(np.pi * tt / 0.18) * 0.12, k)
                if rng.random() < 0.5: put(o, np.sin(2 * np.pi * (f0 * 1.2) * tt) * np.sin(np.pi * tt / 0.18) * 0.08, k + 0.22)
                k += rng.uniform(0.7, 2.5)
        return o
    raise SystemExit(f"unknown ambience {kind}")

def write(path, x):
    x = np.clip(x, -1, 1); w = wave.open(path, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()

def main():
    cues = json.load(open(sys.argv[1], encoding="utf-8")); out = sys.argv[2] if len(sys.argv) > 2 else "work"
    fps = cues.get("fps", 30); total = cues["frames"] / fps
    m = cues.get("music", {"style": "folk"})
    if isinstance(m, dict): m = [m]
    mus = np.zeros(int(total * SR) + SR)
    for k, seg in enumerate(m):                      # one segment per scene: music changes between scenes
        seg = dict(seg, fps=fps)
        if "from" in seg: seg["start"] = seg["from"]
        if "to" in seg: seg["stop"] = seg["to"]
        seg.setdefault("seed", 3 + k)
        if k < len(m) - 1: seg.setdefault("drone_to_end", False)
        mus += music(seg, total)[: len(mus)]
    mus = mus[: int(total * SR)]
    fx = np.zeros(int(total * SR) + SR * 3)
    for f, kind in cues.get("sfx", []): put(fx, sfx(kind), f / fps)
    for kind, a, b in cues.get("ambience", []):
        put(fx, ambience(kind, (b - a) / fps) * np.concatenate([np.linspace(0, 1, int(0.5 * SR)), np.ones(max(0, int((b - a) / fps * SR) - SR)), np.linspace(1, 0, int(0.5 * SR))])[: int((b - a) / fps * SR)] * 0.6, a / fps)
    fx = fx[: int(total * SR)]
    write(f"{out}/music.wav", mus / (np.abs(mus).max() + 1e-9) * 0.8)
    write(f"{out}/sfx.wav", fx / (np.abs(fx).max() + 1e-9) * 0.8)
    print(f"wrote {out}/music.wav, {out}/sfx.wav ({total:.2f}s)")

if __name__ == "__main__":
    main()
