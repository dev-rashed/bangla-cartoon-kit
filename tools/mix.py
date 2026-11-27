#!/usr/bin/env python3
"""mix.py voice music.wav sfx.wav [--out work/mix.wav] [--music 0.5] [--sfx 0.5]

Level lock (never touches the voice's timing or tone):
  music gated-RMS = 50 % of the voice gated-RMS (-6.0 dB)
  sfx   gated-RMS <= 50 % of the voice, and every SFX peak <= 0.7 x the voice peak.
No ducking, no compression. Prints measured levels; confirm music shows -6.0 dB.
"""
import argparse, subprocess, wave
import numpy as np
SR = 44100
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def grms(x, gate_db=-40):
    h = int(0.05 * SR); n = len(x) // h
    if n == 0: return 0.0
    r = np.sqrt(np.mean(x[: n * h].reshape(n, h) ** 2, axis=1) + 1e-20); top = r.max()
    keep = r[r > top * 10 ** (gate_db / 20)]
    return float(np.sqrt(np.mean(keep ** 2))) if len(keep) else 0.0
db = lambda a, b: 20 * np.log10(max(a, 1e-12) / max(b, 1e-12))
ap = argparse.ArgumentParser(); ap.add_argument("voice"); ap.add_argument("music"); ap.add_argument("sfx")
ap.add_argument("--out", default="work/mix.wav"); ap.add_argument("--music_k", type=float, default=0.5); ap.add_argument("--sfx_k", type=float, default=0.5)
a = ap.parse_args()
v = load(a.voice); m = load(a.music); s = load(a.sfx); L = len(v)
m = np.pad(m, (0, max(0, L - len(m))))[:L]; s = np.pad(s, (0, max(0, L - len(s))))[:L]
rv, pv = grms(v), np.abs(v).max()
gm = a.music_k * rv / max(grms(m), 1e-9); m *= gm
gs = a.sfx_k * rv / max(grms(s), 1e-9); s *= gs
if np.abs(s).max() > 0.7 * pv: s *= 0.7 * pv / np.abs(s).max()
mix = v + m + s
w = wave.open(a.out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
peak = np.abs(mix).max(); g = 0.98 / peak if peak > 0.98 else 1.0   # one linear gain only to avoid clipping (finish.sh sets loudness)
w.writeframes((np.clip(mix * g, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print(f"voice gated RMS {20*np.log10(rv+1e-12):.1f} dBFS, peak {20*np.log10(pv+1e-12):.1f} dBFS")
print(f"music vs voice: {db(grms(m), rv):+.1f} dB   (target -6.0)")
print(f"sfx   vs voice: {db(grms(s), rv):+.1f} dB   (target <= -6.0), sfx peak/voice peak {np.abs(s).max()/pv:.2f} (<= 0.70)")
print("wrote", a.out)
