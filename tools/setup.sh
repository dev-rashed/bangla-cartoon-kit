#!/usr/bin/env bash
# setup.sh <project_dir>: copy the kit into a new project (web/, vendor/, fonts/, tools/), link Playwright, check deps.
# The project's web/scene.js starts as the worked example; replace it per video. No network needed.
set -euo pipefail
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?usage: setup.sh <project_dir>}"
mkdir -p "$P"/{work,out,stills,frames}
cp -r "$KIT/web" "$KIT/vendor" "$KIT/fonts" "$KIT/tools" "$P/"
rm -f "$P/tools/_"*.mjs
# Playwright for ESM imports: link a global install into the project
PW=""
for d in "$(npm root -g 2>/dev/null)" /opt/node-tools/node_modules /opt/npm-tools/node_modules /usr/lib/node_modules /usr/local/lib/node_modules; do
  [ -d "$d/playwright" ] && PW="$d" && break
done
if [ -z "$PW" ]; then echo "installing playwright..."; (cd "$P" && npm i playwright >/dev/null && npx playwright install chromium); else
  mkdir -p "$P/node_modules"; ln -sfn "$PW/playwright" "$P/node_modules/playwright"; [ -d "$PW/playwright-core" ] && ln -sfn "$PW/playwright-core" "$P/node_modules/playwright-core"; fi
# fonts for libass/fontconfig too (captions + any system text)
mkdir -p ~/.fonts && cp "$KIT"/fonts/*.ttf ~/.fonts/ && fc-cache -f >/dev/null 2>&1 || true
# checks
node -e 'process.exit(+process.versions.node.split(".")[0] >= 20 ? 0 : 1)' || echo "WARN: Node 20+ recommended"
python3 -c "import numpy, PIL" 2>/dev/null || pip install --break-system-packages numpy pillow >/dev/null
command -v ffmpeg >/dev/null || echo "WARN: ffmpeg missing"
FLT="$(ffmpeg -hide_banner -filters 2>/dev/null || true)"; [[ "$FLT" == *" ass "* ]] || echo "WARN: ffmpeg has no libass: captions cannot be burned in"
[ -n "${PLAYWRIGHT_BROWSERS_PATH:-}" ] || { [ -d /opt/pw-browsers ] && echo "export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers  # run this before render"; }
echo "project ready: $P"
