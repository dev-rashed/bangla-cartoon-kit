#!/usr/bin/env bash
# share_media.sh <slug> <file>... : publish finished files to the `media` branch of the kit repo and print
# one public raw link per file (https://raw.githubusercontent.com/<repo>/media/<slug>/<file>).
# The links are public to anyone who has them (unlisted, not indexed). Use them for WhatsApp messages and posting tools.
# Needs push access to the repo in this session. Env: KIT_REPO (default dev-rashed/bangla-cartoon-kit), KEEP (default 12 videos).
set -euo pipefail
SLUG="${1:?usage: share_media.sh <slug> <file>...}"; shift
REPO="${KIT_REPO:-dev-rashed/bangla-cartoon-kit}"; KEEP="${KEEP:-12}"
W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT
if git clone -q --depth 1 --branch media "https://github.com/$REPO" "$W/m" 2>/dev/null; then :; else
  git init -q -b media "$W/m"; git -C "$W/m" remote add origin "https://github.com/$REPO"; fi
cd "$W/m"; mkdir -p "$SLUG"
for f in "$@"; do
  sz=$(stat -c %s "$f"); [ "$sz" -lt 95000000 ] || { echo "skip $f: over 95 MB (GitHub limit 100 MB)" >&2; continue; }
  cp "$f" "$SLUG/"
done
# keep only the newest $KEEP video folders
ls -1dt */ 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r git rm -rq
git add -A
git -c user.name="bangla-golpo-video" -c user.email="noreply@users.noreply.github.com" commit -q -m "media: $SLUG" || true
# squash to one commit so the branch never grows with old binaries
TREE=$(git write-tree)
C=$(git -c user.name="bangla-golpo-video" -c user.email="noreply@users.noreply.github.com" commit-tree "$TREE" -m "media (latest $KEEP videos)")
git push -q -f origin "$C:refs/heads/media" 2>&1 | grep -v -e "push negotiation" -e "expected .acknowledgments" || true
for f in "$@"; do b=$(basename "$f"); [ -f "$SLUG/$b" ] && echo "https://raw.githubusercontent.com/$REPO/media/$SLUG/$b"; done
