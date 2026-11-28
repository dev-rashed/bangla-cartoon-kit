#!/usr/bin/env bash
# finish.sh "Title" [frames_dir=frames] [mix=work/mix.wav]
# one linear gain to about -14 LUFS + -1 dBFS limiter, H.264 CRF 17 + AAC, optional Bangla captions (out/captions.ass,
# libass complex shaping), then QA: freeze/black detect, loudness, contact sheet out/qa_sheet.jpg.
set -euo pipefail
TITLE="${1:-short}"; FR="${2:-frames}"; MIX="${3:-work/mix.wav}"; HERE="$(cd "$(dirname "$0")" && pwd)"
FONTS="$(cd "$HERE/.." && pwd)/fonts"; mkdir -p out
SLUG="$(echo "$TITLE" | tr ' /' '__')"
# 1) loudness: measure integrated LUFS, apply one gain, then a true-peak-ish limiter at -1 dBFS
I=$(ffmpeg -hide_banner -nostats -i "$MIX" -af ebur128 -f null - 2>&1 | awk '/I:/{v=$2} END{print v}')
G=$(python3 -c "print(round(-14 - float('$I'), 2))")
ffmpeg -v error -y -i "$MIX" -af "volume=${G}dB,alimiter=limit=0.891:attack=5:release=50:level=disabled" -ar 48000 out/audio_final.wav
echo "mix was ${I} LUFS, gain ${G} dB"
# 2) video
VF="format=yuv420p"
if [ -f out/captions.ass ]; then VF="ass=out/captions.ass:fontsdir=${FONTS}:shaping=complex,format=yuv420p"; fi
ffmpeg -v error -y -framerate 30 -i "$FR/f%04d.jpg" -i out/audio_final.wav -map 0:v -map 1:a -vf "$VF" \
  -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -ac 2 -shortest -movflags +faststart \
  -metadata title="$TITLE" "out/${SLUG}.mp4"
# 3) QA
echo "--- QA ---"
ffmpeg -hide_banner -nostats -i "out/${SLUG}.mp4" -vf "freezedetect=n=0.001:d=0.4,blackdetect=d=0.1:pic_th=0.98" -af ebur128 -f null - 2>&1 \
  | grep -E "freeze_start|freeze_duration|black_start|^ +I:|^ +LRA:" || true
mkdir -p out/qa; rm -f out/qa/*.jpg
ffmpeg -v error -y -i "out/${SLUG}.mp4" -vf "fps=1" -q:v 3 out/qa/f%04d.jpg
python3 "$HERE/sheet.py" out/qa out/qa_sheet.jpg 8
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact "out/${SLUG}.mp4"
echo "done: out/${SLUG}.mp4"
