# bangla-cartoon-kit

Kit for the `bangla-cartoon-short` skill: vertical (1080x1920, 30 fps) Bangla cartoon shorts.
Flat 2D bean-head characters (canvas cards) in a toon-shaded 3D Bengal village, ink outlines, lens blur, Bangla captions,
synthesized folk music + SFX, rendered headless with three.js r160 + Playwright Chromium (CPU WebGL, ~1.5-3 s/frame).

| Path | What |
|---|---|
| `tools/setup.sh <dir>` | copy the kit into a project, link Playwright, install fonts |
| `tools/bn_timing.py` | Bangla-aware voice timing (aksharas, conjuncts, schwa deletion, pause DP) or exact ElevenLabs alignment |
| `tools/eleven_tts.py` | run on your own PC: ElevenLabs v3/v4 Bangla voice + character timestamps |
| `tools/captions.py` | Bangla captions (.ass, word pop), opening question `--overlay`, big proverb `--proverb`, 3-part engagement end screen `--endcard` |
| `tools/render.mjs`, `serve.mjs`, `shoot.mjs`, `sheet.py` | frames, test pages, contact sheets |
| `tools/notify_telegram.py` | free owner notification via a Telegram bot: ordered messages (video, YouTube text + thumbnail, Facebook text + cover) |
| `tools/share_media.sh` | public links for the finished video and thumbnails (kit repo `media` branch, newest 12) |
| `tools/thumbnail.mjs` + `web/thumb.html` | YouTube 1280x720 thumbnail / 1080x1920 cover: scene still, big sticker-outlined characters, outlined Bangla title |
| `tools/hookscore_bn.py` + `hooks_bn.json` | score 5 Bangla hook drafts (on-screen question ‖ spoken line) against 12 story-hook formulas; pick the top 2 |
| `tools/pack_lint.py` | lint the publishing pack as one unit: title ↔ thumbnail duplication, length cuts, tags, Facebook fold, either/or question, pinned comment |
| `tools/retention_bn.py` | read a YouTube/Facebook retention curve: hold at 2 s / 3 s, cliffs with the line being spoken, end hold, rewatches |
| `tools/variety_check.py` | template guard for YouTube's inauthentic-content policy: a new video must differ from the last in 3 of 6 dimensions, never repeat a plot or local detail |
| `templates/voice_bn.md` | channel voice profile template (who we talk to, words we never use, what we never claim) |
| `tools/audio.py`, `mix.py`, `finish.sh` | music (one segment per scene) /SFX stems from cues.json, 50 % level lock, loudness + encode + QA |
| `web/engine.js` | renderer, toon materials, cards, ink, grade, DOF, light presets |
| `web/toon.js` | 2D cast (Pen API) + Bengali wardrobe & presets `BN.*` |
| `web/props.js`, `paint.js` | Bengal set pieces and painted textures |
| `web/motion.js` | easing, camera keys, idle, blinks, walks |
| `web/scene.js` | worked example "মাঝি ও পণ্ডিত" (replace per video) |
| `fonts/` | Hind Siliguri, Baloo Da 2, Noto Sans Bengali, Galada (SIL OFL) |

Credits: hook scoring, pack linting, retention reading and the voice profile are adapted from
github.com/Jakeschincariol/youtube-agent-skill (MIT, see LICENSE-upstream-youtube-agent).
`web/toon.js` is based on `templates/bridge/toon.ts` from github.com/mromidev/claude-animated-shorts (MIT,
see LICENSE-upstream-toon). three.js r160 (MIT). Fonts SIL OFL 1.1 (licence files in fonts/).
