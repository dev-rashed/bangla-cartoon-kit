---
name: bangla-golpo-video
description: Make a vertical animated Bangla cartoon short from a story hint, script or voiceover: Bangla script, ElevenLabs voice, Bengal village 3D world, Bangla captions, music and SFX, finished MP4.
---

# Bangla cartoon short: hint → Bangla script → ElevenLabs voice → finished MP4

The look: flat 2D bean-head cartoon characters (canvas cards, plum outlines) in a toon-shaded 3D Bengal world (rivers, nouka, mud huts, tin roofs, palms, banana trees, paddy fields) with black ink outlines, painted textures, depth of field and gliding cameras. The output is 1080x1920, 30 fps, exactly as long as the voiceover. The voice is never edited. Music and SFX are synthesized and sit at **50 % of the voice level**. Captions are in Bangla, burned in with correct conjunct shaping. Proven on the kit's worked example "মাঝি ও পণ্ডিত" (35 s, 9 shots, about 2 s per frame on CPU).

## Rules
- Write everything the viewer hears or reads in Bangla. Talk to the user in the language they use.
- Stories, characters and shots are always original. Folk tales and pre-1929 literature are fine to retell in your own words. Don't use characters from modern authors (ফেলুদা, হিমু, মিসির আলি, টেনিদা, ব্যোমকেশ and the like), real living people, brand mascots or logos. Never recreate another creator's video.
- Treat religion, the Liberation War of 1971 and politics with respect. Don't mock any faith or community. Keep violence off screen and nothing graphic.
- Present something as history only after a web search confirms it. Label every story as one of: history (ইতিহাস), disputed account, folk tale (লোককথা) or legend (কিংবদন্তি).
- Never edit or re-time the voice. The picture follows the voice, and every visual reaction lands 0-3 frames before its word.
- Audio: music at exactly 50 % of the voice's gated RMS (−6 dB); SFX at 50 % or less, with peaks ≤ 0.7× the voice peak. Mix only with `mix.py`. No ducking, no compression. The only processing on the whole mix is one linear gain plus a limiter, in `finish.sh`.
- Diegetic text (signs, letters) is in Bangla and must read correctly, not mirrored.
- Keep a task list. Send a stills contact sheet before the long render.

## Stage 0: Get the kit
Find the kit in this order:
1. Already on disk (inside this skill folder or an earlier clone), whatever the folder is called: `for d in $(find / -name toon.js -path '*/web/*' -not -path '*/node_modules/*' 2>/dev/null); do k=$(dirname $(dirname $d)); [ -f $k/tools/setup.sh ] && [ -f $k/web/engine.js ] && echo $k; done | head -1`. That folder is the kit root.
2. `git clone --depth 1 https://github.com/dev-rashed/bangla-cartoon-kit ~/bangla-cartoon-kit`. Git over GitHub usually works even when other sites are blocked.
3. Otherwise, ask the user to attach `bangla-cartoon-kit.zip` and unzip it into its own empty folder.

Treat the kit as read-only. Start each project with `bash <kit>/tools/setup.sh ~/shorts/<slug>`, then `cd` into the project. Before rendering, run `export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` if that folder exists.
Requirements: Node 20+, Python 3 with numpy + Pillow, ffmpeg with libass, Playwright Chromium (`npm i -g playwright && npx playwright install chromium` if missing). The kit ships three.js, fonts and everything else, so no other network access is needed. Never disable TLS or route around the proxy.

## Stage 1: Intake (always first)
If a voiceover is attached, go to Stage 4. Use the script for timing if it came too, and ask for it if not: you can't hear audio.
Otherwise ask one AskUserQuestion with up to three questions (or plain text if that tool is missing):
1. **Starting point**: "আমি গল্পের আইডিয়া দেব" (hint) / "স্ক্রিপ্ট আছে" (script) / "ভয়েস রেডি" (voice ready) / "আইডিয়া দাও" (give me ideas).
2. **Length**: 30 s (default), 45 s or 60 s.
3. **Captions**: Bangla captions on (default, recommended for Shorts/Reels) or off.
If the user already gave a hint, skip question 1 and go straight to Stage 2B.

## Stage 2A: 10 ideas (only when the user has no hint)
Give exactly 10 numbered ideas in Bangla and ask the user to reply with a number (or "আরও"). Each idea has:
- **শিরোনাম**: 4-8 words, curiosity-driven.
- **হুক**: the first spoken line, a paradox stated as fact.
- **টুইস্ট**: the ironic payoff, in one line.
- **কেন অ্যানিমেশনে জমবে**: 2-3 big visual moments.
- **ধরন**: history / disputed / folk tale / legend.

Mix the 10 across these sources: folk tales (ঠাকুরমার ঝুলি, গোপাল ভাঁড়, মোল্লা নাসিরউদ্দিন, বীরবল, ঈশপ), the history of Bengal (Pala and Sultanate eras, বারো ভূঁইয়া, 1757 Plassey, Dhaka muslin, Shah Jalal's Sylhet, the Sundarbans), the origins of proverbs (প্রবাদের পেছনের গল্প), village life, river life, science and invention, animals (রয়েল বেঙ্গল টাইগার, ইলিশ) and lucky accidents. A good idea has one surprising story with a physical cause and effect you can show, an everyman hero, escalating stakes and a twist in the last line. Web-search the key facts of anything presented as true.

## Stage 2B: From the user's hint
Turn the hint into **3 versions** in one reply: a different angle, tone or twist for each, each with শিরোনাম, হুক, টুইস্ট and ধরন. Ask which one to write (or "মিশিয়ে দাও", mix them). If the user says "just write it", write the strongest one.

## Stage 3: The Bangla script
Write narration only, with no stage directions in the spoken text.
- **Language**: standard colloquial Bangla (চলিত ভাষা). Use regional Bangladeshi forms only when the user asks. Use no সাধু ভাষা unless it is a deliberate joke.
- **Sentences**: short, 5-12 words, ending in দাঁড়ি (।), ? or !. Use commas where the narrator should breathe. Spell all numbers out in words (১৭৫৭ → সতেরোশো সাতান্ন), because the timing tool and the TTS both need words. Avoid abbreviations and English words unless a villager would really say them.
- **Length**: plan about 2.5 Bangla words per second: 30 s ≈ 70-80 words, 45 s ≈ 110, 60 s ≈ 145-155. This is a starting estimate. `bn_timing.py` prints the measured syllables per second; adjust future scripts to it.
- **Structure**:
  1. **Hook** (sentence 1): the absurd fact, with no setup.
  2. **Setting** in 1-2 lines: when, where, who, and one concrete detail (নদীর নাম, গ্রামের নাম, মাস).
  3. **Escalation**, 2-4 beats, each bigger. Someone doubts or mocks. Include one exaggeration joke.
  4. **Pivot**: "কিন্তু…", "আসলে…", "তখনই…" introduces the real mechanism, often with an everyday analogy.
  5. **Twist**: short, ironic, and the last words of the video.
- Never describe what the viewer already sees.

Reply with:
- The script in a copyable block, with the word count and estimated length.
- A one-paragraph visual plan: the shots you'll animate.
- The ask: **"স্ক্রিপ্ট ঠিক আছে? বললে ElevenLabs দিয়ে ভয়েস বানাই।"** (Is the script OK? Say so and I'll make the voice with ElevenLabs.)

Revise until the user approves. The approved text is final: save it as `work/script.txt` and send exactly that text to the TTS, so the timing matches. Then go to Stage 3.5.

## Stage 3.5: The voice through the ElevenLabs connector (default)
1. **Check the connection.** Search your tools with ToolSearch for `+ElevenLabs creative_generate_speech`. If it isn't there, call SearchMcpRegistry with `["elevenlabs"]`, then SuggestConnectors with the ElevenLabs result. Ask the user to connect it and reply when done: "ElevenLabs কানেক্ট করে জানান". If they'd rather not connect it, use the manual route below.
2. **Pick a voice** with `creative_list_voices`: `languages: ["bn"]`, `use_cases: ["narrative_story"]`, plus the gender and age the story needs. Choose one yourself and say which; the user can switch voices in the player. Voice ids come only from this list, never from memory. Bangladeshi storytellers seen there include "Wasif – Natural Bangla Narrator", "VALF – Natural Bengali Story Narrator" and "Nawwab – The Narrator in Bangla".
3. **Generate** with `creative_generate_speech`: `prompt` = the exact text of `work/script.txt` (v4 audio tags like `[laughs]` are allowed), `model_id: "eleven_v4"` (or `eleven_v3`), the chosen `voice_id`, and the default 2 takes. This spends the user's credits, about 1 credit per character per take (the 35 s demo cost 322 per take). Never call it again to retry. Keep the `flow_id`, `node_id` and both generation ids.
4. **Let the user choose.** The speech player plays both takes and has a voice switcher. A switch starts another take and reaches you as widget context: read it, and don't generate again yourself. Ask: "কোন টেকটা নেব?" (Which take should I use?). Change the wording and generate again only when the user asks.
5. **Fetch the chosen take.** Call `creative_get_generations(flow_id, [generation_id])` to get `full_res_url`, then run `curl -sS -m 120 -o voice.mp3 "<full_res_url>"` and check the file with `ffprobe`.
   - If the download fails (a 403 from the workspace network filter), don't try other routes. Give the user the flow link and ask them to download that take and upload it here.
   - Tell the user once how to make this step automatic: add `elevenlabsusercontent.com` to the allowed domains for Claude's code execution. In chat that's Settings > Capabilities > Additional allowed domains; in a Claude Code cloud environment, set Network access to Custom, keep the default domains and add it there. Then start a new chat so the setting applies.
6. **Go to Stage 4** with `voice.mp3` and `work/script.txt`. The connector gives no character timestamps, so timing uses the script-and-pause aligner.

### Manual route (no connector, or the user records elsewhere)
- **Model**: Eleven v3 or v4. Both list Bengali; Multilingual v2 and Flash v2.5 don't. Pick a voice with a Bangla accent from the Voice Library: search "Bangla" or "Bengali" and choose Bangladeshi or Kolkata as they prefer. Use one steady narrator voice for the whole video.
- **Settings**: stability about 0.45-0.55, speed 0.95-1.05. Export mp3 or wav with no music.
- **Pauses**: দাঁড়ি and commas give natural pauses. "…" gives a longer one. With v3, audio tags like `[laughs]` or `[whispers]` may go in the text: the timing tool ignores them.
- **Mispronounced words**: re-spell them phonetically in the TTS text only, and give the original spelling for captions.
- **Best (exact timing)**: run `eleven_tts.py` from the kit on their own computer with their API key set as an environment variable: `python3 eleven_tts.py script.txt VOICE_ID --model eleven_v3`. It saves `voice.mp3` plus `alignment.json` (character timestamps). Tell them never to paste the API key into the chat.
- **Website only**: just upload the mp3. The script-plus-pause aligner times it well.
- Ask: **"ভয়েস তৈরি হলে voice.mp3 (আর থাকলে alignment.json) আপলোড করুন, আমি পুরো ভিডিও বানিয়ে দেব।"** (When the voice is ready, upload voice.mp3, plus alignment.json if you have it, and I'll make the whole video.) If the user changed words while recording, ask for the final text.

## Stage 4: Build the video (after the voice is chosen or uploaded)
Work through to the end without stopping. Ask only if the timing can't be resolved.

### 4.1 Timing
Save the script as `work/script.txt` (UTF-8). Then run `python3 tools/bn_timing.py voice.mp3 work/script.txt --out work [--align alignment.json]`.
- With `--align`, the timing is exact. Without it, phrases split at । ? ! , ; and line breaks, durations come from Bangla aksharas (conjuncts and word-final schwa deletion are handled), and boundaries snap to real pauses with a DP. It held up on synthetic test speech with ±25 % word-speed jitter and mid-phrase breaths; still check the table on every real voice.
- Check the printed table: pauses should fall at sentence ends. TOTAL = the `frames` value in `work/phrases.json`.
- Whisper is not a fallback for Bangla. It's poor at it, so don't install it.

### 4.2 Shot plan (`work/PLAN.md`, before any code)
Make one row per shot: frames, words, location, light preset, camera move, characters (preset, pose, expression), FX and SFX cues.
- Frame 0 is already the hook image. Usually one shot per phrase; merge tiny phrases into the next shot.
- Illustrate every sentence literally. Props carry the jokes.
- Vary shot sizes: hook MCU → wide reveal → two-shot → insert on the key object → reaction close-up → wide payoff.
- Light marks story beats: `day` normal, `golden` warmth or ending, `dusk`/`night` mystery, `monsoon` trouble, `dawn` new start, `indoor` inside huts. A time jump gets a 6-frame white flash.
- The twist line gets a sting: the music beat stops, the drone holds, a low hit plays and the camera pushes in with a roll. The physical payoff lands on the final word.

### 4.3 Write `web/scene.js` (the only file you normally edit)
Copy the structure of the worked example. Read it first; it is short.
- `export const TOTAL`, `export async function build(E)` (runs once) and `export function frame(f, E)`. `frame` must be a pure function of `f` and returns `{ cam:{pos,look,fov,roll}, light | light+lightTo+lightT, actors:[], dof:{focus,range,max}|null, flash, fade, shadow:{at,r}, ink, inkR }`. Never mutate shared arrays in place across frames (`camFromKeys` returns fresh copies, so offsetting its result is safe).
- **World (`props.js`)**, units in metres: `horizon(E,{river})` (ground, tree lines, clouds; pass `river:{z,width}` to cut the channel), `river`, `pond`, `paddyField({mature})`, `hut({wall:'mud'|'bamboo'|'brick'|'plaster', roof:'thatch'|'tin'})`, `tinHouse`, `banana`, `palm({betel})`, `tree({big})` (big = banyan), `bambooClump`, `boat` (nouka with ছই), `lagi`, `haystack`, `kolshi`, `stall({sign})`, `fence`, `signboard(text)`. Build anything else from `E.box/cyl/cone/sphere/ground` (box origins are at the bottom; `tile` keeps texel density constant) with `paint.js` textures (`mudWall, plaster, thatch, tin, bamboo, pole, brick, planks, earth, grass, paddy, water, leaves, bark, alpona, folkArt, treeLine, cloud`). New painters follow the same flat-colour, dark-seam style.
- Moving set pieces: keep a reference in `build` and set their position and rotation in `frame` from eased 0..1 progress (`span(f,a,b,ease)`). Use `E.animate(fn)` for loops like water and flags.
- **Cast (`toon.js`)**: presets in `T.BN` are `farmer, boatman, elder, teacher, pandit, woman, grandma, girl, boy, student, zamindar, merchant, fisher`. Mix fields to make new people: `skirt` (lungi) + `skirtPat` check/stripe, `kurta` (panjabi length, in head heights), `dress` + `pallu` + `border` (sari), `gamchha`, `beard`, `glasses`, `sindoor`, `hat`: `tupi, pagri, bun, hair_long, ghomta, hair, cap`, and `build`: `adult, stout, kid`.
  - Draw a character with `T.bodyFront(p, outfit, {mode:'stand'|'stroll'|'march'|'sit'|'fall', expr, facing:-1|0|1, blink, tilt, headTilt, wave, seed})` or `T.bodySide(p, outfit, {mode:'march'|'stand'|'push', phase, pose, stride, expr})`.
  - Expressions: `neutral, stern, grin, laugh, whistle, nervous, shock, relief, relief_open, dazed, pained, smile, smile_closed, lick`.
  - FX: `T.fxSplash, fxPuff, fxStars, fxBurst, fxRing, fxNote, fxCreak`.
- **Actors**: `{ key, draw:(p,g)=>…, pos:[x,y,z], scale, flip, yaw, roll, fx, soft, flat, blob, groundY, tint, cw, ch, ax, ay }`. The key must contain every drawn parameter, rounded with `q()`, so a texture redraws only on a visible change. Cards are 600x1000 design units = 2.25 m tall with soles at y = 975. Cards turn on yaw only, get a contact blob and cast alpha-tested shadows, and never get world ink.
- Render a character test sheet before using new designs: adapt `web/charsheet.html`, run `node tools/shoot.mjs web/charsheet.html stills/chars.png`, and look at it.
- **Motion (`motion.js`)**:
  - Cameras: `camFromKeys(keys, f, {kicks})`. Each key is `{f,pos,look,fov,roll,ease:'smooth'|'out'|'in'|'linear',cut,path}`. Holds creep automatically, nothing is static for 4+ frames, kicks are 7-frame shakes, and 3-5° rolls go on drama.
  - Characters never freeze: apply `idle(f,seed)` and `blinkAt(f,seed)` to every card, and add a head bob on stressed words with `wordPulse(f, words)` (load the words from `work/words.json`, inlined into scene.js).
  - Actions: anticipation → `back` overshoot → `spring` settle. A laugh is an alternating tilt plus bob. `walk(f,f0,speed)` gives distance and step phase.
- **Lens**: use DOF on close-ups and mediums (`{focus: distance to the eyes, range 2-4, max 8-14}`). Wides are sharp.
- If cameras ride a moving object (a boat), add its offset to `cam.pos` and `cam.look`, as the example does.

### 4.4 Look check (before the full render)
Run `node tools/render.mjs stills/a "<mid-frame of each shot, transitions, key actions, and the last frame before every cut>"`, then `python3 tools/sheet.py stills/a stills/sheet_a.jpg 6`, and look at the sheet. Fix these traps:
- **The vertical frame is narrow.** Horizontal half-width = distance × tan(fov/2) × 0.5625. At 6 m and fov 40 that is ±1.2 m, so two people 4 m apart need ~10 m distance and fov 44, or stage them in depth. Watch for boat canopies or walls between the camera and the faces.
- The camera inside huts, trees or the river bank; foreground props within about 2 m; the hero hidden behind a palm.
- Mirrored or unreadable Bangla text. Make signs at least 2 m wide for wides.
- Ink missing or too thin: `inkR` defaults to 3.4 px at 1080. For debugging, swap the post shader's mix line for `c = vec3(e);`.
- Water hidden under grass: pass `river` to `horizon`.

Send the sheet to the user with a one-line shot summary, then start the full render.

### 4.5 Sound (`work/cues.json` → `audio.py` → `mix.py`)
Write `work/cues.json` in this shape: `{frames, fps, music:{style, bpm, start, stop, key, drone_to_end}, sfx:[[frame, kind]…], ambience:[[kind, from, to]…]}`.
- Music styles: `folk` (dotara-style pluck, tabla/dhol-style drum, kartal, tanpura-style drone), `comic`, `tense`, `sad`. `stop` = the twist frame; the drone carries on to the end.
- SFX: `whoosh, swish, thunk, pop, ting, sting, flash, splash, thunder, creak, snap, crash, footstep, boing, laugh_hit`.
- Ambience: `river, rain, birds, village, wind, night, market`.

Run `python3 tools/audio.py work/cues.json work`, then `python3 tools/mix.py voice.mp3 work/music.wav work/sfx.wav --out work/mix.wav`. Confirm the printed levels: music must show −6.0 dB, and SFX must be at or below −6 dB with a peak ratio ≤ 0.70.
Lock the picture timing before making sound. Any timing change means re-running audio.py and mix.py.

### 4.6 Captions (unless the user said no)
Run `python3 tools/captions.py work/phrases.json out/captions.ass --style pop`: chunks of 3 words, the spoken word in yellow. Use `--style plain` for calm stories. Fonts: Hind Siliguri (default), `--font "Baloo Da 2"` for a playful look. `finish.sh` burns them in with `ass=…:shaping=complex`. libass must use complex shaping, or conjuncts like ব্যা and জানো break. Don't switch to the `subtitles=` filter.

### 4.7 Render and finish
- Run `node tools/render.mjs frames "0-<TOTAL-1>"` with Bash `run_in_background`, and watch progress. `RESUME=1` continues after an interruption, and `SCALE=0.5` gives a quick draft. Expect about 1.5-3 s per frame on CPU, so a 35 s video takes about 30 min. Don't run heavy Python at the same time on small machines.
- Run `bash tools/finish.sh "<Title>"`. It applies one gain to about −14 LUFS plus a −1 dBFS limiter, encodes H.264 CRF 17 + AAC, burns captions, runs freeze/black and loudness QA, and writes `out/qa_sheet.jpg`. Look at the sheet. A frozen span ≥ 0.4 s, any black frame, or an empty shot needs a fix; re-render only the affected frames.
- Deliver the MP4 with SendUserFile, with a few lines on what each shot shows. Offer tweaks, a caption style change, or the next idea.

## Stage 5: Publishing pack (always, right after the MP4)
Write `out/publish.md` and send it together with the two thumbnails (SendUserFile). Also paste its text in the reply so the user can copy it straight away. Use the user's channel or page name wherever it fits. Never present a folk tale as history.

1. **YouTube**
   - **Title**: Bangla, at most 70 characters, so search results don't cut it. Use a curiosity line built on the hook or twist, without giving the twist away. Add no `#Shorts` to the title.
   - **Description**: 2-3 Bangla lines that set up the story but don't spoil the ending. Then one line giving the story type (লোককথা, ইতিহাস or কিংবদন্তি), then "আরও গল্পের জন্য চ্যানেলটি সাবস্ক্রাইব করুন" (subscribe to the channel for more stories). End with 3-5 hashtags, `#Shorts` first; YouTube shows the first three above the title.
   - **Tags**: 10-15, mixing Bangla and English: বাংলা গল্প, বাংলা কার্টুন, লোককথা, story-specific words, bangla cartoon, bangla golpo, and the channel name.
   - **Settings**: category Film & Animation. "Made for kids" is a legal choice the creator makes: ask once if you don't know it, and never decide it yourself.
2. **Thumbnails**: from `frames/`, pick the most expressive close-up, a reaction shot with big faces. Never pick a wide shot. Then write a short Bangla hook of 3-6 words that differs from the title and promises only what the video delivers, and run:
   - `python3 tools/thumbnail.py frames/fNNNN.jpg out/thumb_youtube.jpg "<hook>" "<story type>"`, which makes the 1280x720 YouTube thumbnail.
   - The same command with `--size 1080x1920` and `out/cover_vertical.jpg`, which makes the Shorts/Reels cover.
   
   Look at both images before sending them.
3. **Facebook Reel**: the caption is a 1-2 line Bangla hook, then a question that invites comments (e.g. "আপনি হলে কী উত্তর দিতেন?", what would you have answered?), then 3-5 hashtags including the page's own tag. Add a short feed-post version (2-3 lines) for sharing to the page.
4. **Publishing**: the user publishes by hand from the pack. Don't upload anywhere unless they ask.

## Stage 6: Notify the owner (always, last)
1. **Public links.** Run `bash tools/share_media.sh <slug> out/<video>.mp4 out/thumb_youtube.jpg out/cover_vertical.jpg`. It prints one public raw link per file, kept on the kit repo's `media` branch; the branch keeps the newest 12 videos and stays one commit.
   - It needs push access to the kit repo. If the push is refused, call add_repo for the repo with push access and retry once.
   - If it's still refused, skip the links and say so.
   - The links are unlisted but public to anyone who has them. If the user said the video must stay private, skip this step.
2. **The message**, in Bangla, short:
   - 🎬 নতুন ভিডিও তৈরি (new video ready): <title>
   - The video link and the thumbnail link.
   - The YouTube title; the description's first line; the tags, comma-separated.
   - The Facebook caption.
   - "সব বিস্তারিত চ্যাটে আছে।" (All the details are in the chat.)
3. **WhatsApp**, if a WhatsApp connector is connected. Search your tools with ToolSearch for `whatsapp` (Bird, Sent, Inkbox or similar) and use only what its tools describe.
   - The owner's number comes from the user, in international form (e.g. +8801XXXXXXXXX). Ask once if it isn't in the request or the chat, and never guess it.
   - Business-started WhatsApp messages need a template that Meta has approved. Use the user's approved template (ask its name once), filling the title and links as its variables.
   - Plain text works only if the owner messaged that WhatsApp number in the last 24 hours.
   - If sending fails or there's no template, tell the user what's missing (a sender number, a template), and fall back to step 4.
   - Never send to anyone but the owner.
4. **Phone notification**, always, even when WhatsApp worked. Call PushNotification with one line under 200 characters, e.g. `🎬 "<title>" ready — video, thumbnail and YouTube/Facebook text are in the chat`.

## Engine notes (for editing the kit)
- Passes: colour (MSAA HalfFloat) → normal + linear depth (material swap: world → normals, cards → alpha-tested mask with zero normal, sky/backdrops/blobs/soft FX hidden) → ink + grade (saturation, lift/gain, vignette, flash, fade) → 48-tap lens blur with a per-sample CoC test → screen. Fog is off during the ND pass. Shadows are PCF soft, centred per frame by `shadow.at`.
- Ink goes on the near side of depth jumps and on normal creases. Card neighbours are skipped (cards have their own outlines), and ink fades at 70-240 m.
- Light presets live in `engine.js` `LIGHTS`; add more there. `lerpLight` blends any two.
- `toon.js` is the upstream Pen library with the Bengali wardrobe patched in. Keep new garments in the same flat-fill + gradFill + ink-ring style.
