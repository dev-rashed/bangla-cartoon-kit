#!/usr/bin/env python3
"""Run this on YOUR computer (not needed inside Claude). Makes voice.mp3 + alignment.json from a Bangla script
with ElevenLabs, so the video timing is exact. Standard library only.

  export ELEVENLABS_API_KEY=...            # never paste the key into the chat
  python3 eleven_tts.py script.txt VOICE_ID [--model eleven_v3] [--speed 1.0] [--stability 0.5]

Then upload voice.mp3, alignment.json and script.txt to Claude.
Bengali is supported by Eleven v3 and v4 (not Multilingual v2 / Flash v2.5). If your account shows a v4 model id
(GET /v1/models), pass it with --model.
"""
import argparse, base64, json, os, sys, urllib.request

ap = argparse.ArgumentParser()
ap.add_argument("script"); ap.add_argument("voice_id")
ap.add_argument("--model", default="eleven_v3"); ap.add_argument("--speed", type=float, default=1.0)
ap.add_argument("--stability", type=float, default=0.5); ap.add_argument("--similarity", type=float, default=0.75)
ap.add_argument("--out", default="voice.mp3")
a = ap.parse_args()
key = os.environ.get("ELEVENLABS_API_KEY") or sys.exit("set ELEVENLABS_API_KEY")
text = open(a.script, encoding="utf-8").read().strip()
body = {"text": text, "model_id": a.model, "language_code": "bn",
        "voice_settings": {"stability": a.stability, "similarity_boost": a.similarity, "speed": a.speed}}
req = urllib.request.Request(
    f"https://api.elevenlabs.io/v1/text-to-speech/{a.voice_id}/with-timestamps?output_format=mp3_44100_128",
    data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
try:
    r = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e:
    msg = e.read().decode(errors="replace")
    if "language_code" in msg:                       # some models reject language_code: retry without it
        body.pop("language_code"); req.data = json.dumps(body).encode()
        r = json.load(urllib.request.urlopen(req, timeout=300))
    else:
        sys.exit(f"HTTP {e.code}: {msg}")
open(a.out, "wb").write(base64.b64decode(r["audio_base64"]))
json.dump({"alignment": r.get("alignment"), "normalized_alignment": r.get("normalized_alignment")},
          open("alignment.json", "w", encoding="utf-8"), ensure_ascii=False)
print(f"wrote {a.out} and alignment.json")
