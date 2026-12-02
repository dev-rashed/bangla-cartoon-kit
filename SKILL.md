---
name: bangla-golpo-video
description: "Make a vertical animated Bangla cartoon short from a story hint, script or voiceover: Bangla script, ElevenLabs voice, Bengal village 3D world, Bangla captions, music and SFX, finished MP4."
---

# Bangla cartoon short: hint → Bangla script → ElevenLabs voice → finished MP4

The look: flat 2D bean-head cartoon characters (canvas cards, plum outlines) in a toon-shaded 3D Bengal world (rivers, nouka, mud huts, tin roofs, palms, banana trees, paddy fields) with black ink outlines, painted textures, depth of field and gliding cameras. The output is 1080x1920, 30 fps, exactly as long as the voiceover. The voice is never edited. Music and SFX are synthesized and sit at **50 % of the voice level**. Captions are in Bangla, burned in with correct conjunct shaping. Proven on the kit's worked example "মাঝি ও পণ্ডিত" (35 s, 9 shots, about 2 s per frame on CPU).

## Retention rules (from the channel's own Facebook data: most viewers leave in the first 5 s)
- **No slow intro.** The first frame is already the twist, or the funniest or scariest moment, with a big on-screen question. The first 3 s decide the video.
- **Short and fast.** 30-45 s; the twist lands by about 75 % of the video, never in the last second.
- **Proverb stories are the strongest format.** A প্রবাদ (proverb) revealed through a story held viewers 2-3x longer than other formats. Make that the default angle.
- **Engineer shares.** Every video ends with a specific either/or question, both spoken and on screen. Every publishing pack includes a pinned comment and a share checklist.
- **Daily, at one fixed time.** The publishing pack names the posting time, and the skill supports a daily scheduled run.

## Rules
- Write everything the viewer hears or reads in Bangla. Talk to the user in the language they use.
- Stories, characters and shots are always original. Folk tales and pre-1929 literature are fine to retell in your own words. Don't use characters from modern authors (ফেলুদা, হিমু, মিসির আলি, টেনিদা, ব্যোমকেশ and the like), real living people, brand mascots or logos. Never recreate another creator's video.
- Treat religion, the Liberation War of 1971 and politics with respect. Don't mock any faith or community. Keep violence off screen and nothing graphic.
- Present something as history only after a web search confirms it. Label every story as one of: history (ইতিহাস), disputed account, folk tale (লোককথা) or legend (কিংবদন্তি).
- Never edit or re-time the voice. The picture follows the voice, and every visual reaction lands 0-3 frames before its word.
- Audio: music at exactly 50 % of the voice's gated RMS (−6 dB); SFX at 50 % or less, with peaks ≤ 0.7× the voice peak. Mix only with `mix.py`. No ducking, no compression. The only processing on the whole mix is one linear gain plus a limiter, in `finish.sh`.
- Diegetic text (signs, letters) is in Bangla and must read correctly, not mirrored.
- Keep a task list. Send a stills contact sheet before the long render.
- Never invent a number, a result, a date or a source. If a figure would help and you don't have one, ask for it or write the line without it.
- **The gate.** Every hand-off to the user (ideas, script, voice takes, stills, the MP4, the publishing pack) ends with one plain question: **"চূড়ান্ত করি, নাকি কিছু বদলাবো?"** (finalize, or change something?). Nothing is uploaded or posted without the user's yes.

## Stage 0: Get the kit
Always work from the latest kit on GitHub. The copy bundled in this skill folder can be out of date (it may lack `tools/thumbnail.mjs`, `tools/notify_telegram.py`, `tools/share_media.sh` and `web/thumb.html`), so use it only as a last resort. Find the kit in this order:
1. **Fresh from GitHub (default):** if `~/bangla-cartoon-kit/.git` exists, run `git -C ~/bangla-cartoon-kit pull --ff-only`; otherwise run `git clone --depth 1 https://github.com/dev-rashed/bangla-cartoon-kit ~/bangla-cartoon-kit`. Git over GitHub usually works even when other sites are blocked. The kit root is `~/bangla-cartoon-kit`. Print `git -C ~/bangla-cartoon-kit log -1 --format='%h %ci %s'` so the version is visible.
2. If GitHub is unreachable, use a kit already on disk (an earlier clone or this skill folder): `for d in $(find / -name toon.js -path '*/web/*' -not -path '*/node_modules/*' 2>/dev/null); do k=$(dirname $(dirname $d)); [ -f $k/tools/setup.sh ] && [ -f $k/web/engine.js ] && echo $k; done | head -1`. Prefer one that has `tools/thumbnail.mjs`. If the chosen kit lacks `tools/thumbnail.mjs` or `tools/notify_telegram.py`, tell the user that the thumbnail or Telegram steps may not work with this copy.
3. Otherwise, ask the user to attach `bangla-cartoon-kit.zip` and unzip it into its own empty folder.

If the user asks to "update the plugin/skill from GitHub": pull the latest kit as in step 1, diff its `tools/`, `web/` and `README.md` against what this SKILL.md describes, and propose SKILL.md edits only for real changes. This file is the public, cleaned copy: the owner's private copy holds their Telegram and WhatsApp details. Never copy this file over a private copy wholesale.

Treat the kit as read-only. Start each project with `bash <kit>/tools/setup.sh ~/shorts/<slug>`, then `cd` into the project. Before rendering, run `export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` if that folder exists.
Requirements: Node 20+, Python 3 with numpy + Pillow, ffmpeg with libass, Playwright Chromium (`npm i -g playwright && npx playwright install chromium` if missing). The kit ships three.js, fonts and everything else, so no other network access is needed. Never disable TLS or route around the proxy.

## Stage 1: Intake (always first)
If a voiceover is attached, go to Stage 4. Use the script for timing if it came too, and ask for it if not: you can't hear audio.
Otherwise ask one AskUserQuestion with up to three questions (or plain text if that tool is missing):
1. **Starting point**: "আমি গল্পের আইডিয়া দেব" (hint) / "স্ক্রিপ্ট আছে" (script) / "ভয়েস রেডি" (voice ready) / "আইডিয়া দাও" (give me ideas).
2. **Length**: 30 s (default) or 45 s. Facebook viewers drop off at 4-7 s, so offer nothing longer; make 60 s only if the user insists.
3. **Captions**: Bangla captions on (default, recommended for Shorts/Reels) or off.
If the user already gave a hint, skip question 1 and go straight to Stage 2B.

**Channel voice profile.** Before writing ideas, scripts, titles or replies, read the channel's voice profile: the Project doc `claude/channel-voice.md` (Projects tool, `project_read`) when a Project is attached, otherwise `~/.config/bangla-golpo/voice.md`. It says who we talk to, how the narrator sounds, words we never use and what we never claim. If neither exists, fill `templates/voice_bn.md` from what you already know about the channel, ask the user once for 2-3 of their best past scripts or video links to sharpen it, and save it. A script in the wrong voice is worse than none.

## Stage 2A: 10 ideas (only when the user has no hint)
Give exactly 10 numbered ideas in Bangla and ask the user to reply with a number (or "আরও"). At least 6 of the 10 are প্রবাদের গল্প (proverb stories): a well-known Bangla proverb whose meaning a short story reveals, with the proverb as the closing line. List them first. Each idea has:
- **শিরোনাম**: 4-8 words, curiosity-driven.
- **হুক**: the first spoken line, a paradox stated as fact.
- **টুইস্ট**: the ironic payoff, in one line.
- **নীতিকথা / পাঞ্চলাইন** (moral or punch line): the closing line the video will end on.
- **কেন অ্যানিমেশনে জমবে**: 2-3 big visual moments.
- **ধরন**: history / disputed / folk tale / legend.

Mix the 10 across these sources: folk tales (ঠাকুরমার ঝুলি, গোপাল ভাঁড়, মোল্লা নাসিরউদ্দিন, বীরবল, ঈশপ), the history of Bengal (Pala and Sultanate eras, বারো ভূঁইয়া, 1757 Plassey, Dhaka muslin, Shah Jalal's Sylhet, the Sundarbans), the origins of proverbs (প্রবাদের পেছনের গল্প), village life, river life, science and invention, animals (রয়েল বেঙ্গল টাইগার, ইলিশ) and lucky accidents. A good idea has one surprising story with a physical cause and effect you can show, an everyman hero, escalating stakes and a twist in the last line. Web-search the key facts of anything presented as true.

## Stage 2B: From the user's hint
Turn the hint into **3 versions** in one reply: a different angle, tone or twist for each, each with শিরোনাম, হুক, টুইস্ট, নীতিকথা / পাঞ্চলাইন and ধরন. Ask which one to write (or "মিশিয়ে দাও", mix them). If the user says "just write it", write the strongest one. At least one of the 3 versions tells the hint as a proverb story (প্রবাদের গল্প) when any proverb fits honestly; mark it as recommended.

## Stage 3: The Bangla script
Write narration only, with no stage directions in the spoken text.
- **Language**: standard colloquial Bangla (চলিত ভাষা). Use regional Bangladeshi forms only when the user asks. Use no সাধু ভাষা unless it is a deliberate joke.
- **Sentences**: short, 5-12 words, ending in দাঁড়ি (।), ? or !. Use commas where the narrator should breathe. Spell all numbers out in words (১৭৫৭ → সতেরোশো সাতান্ন), because the timing tool and the TTS both need words. Avoid abbreviations and English words unless a villager would really say them.
- **Length**: plan about 2.5 Bangla words per second: 30 s ≈ 70-80 words, 45 s ≈ 110 (60 s ≈ 145-155 only on request), counting the closing line and the either/or question. This is a starting estimate. `bn_timing.py` prints the measured syllables per second; adjust future scripts to it.
- **Structure: flash-forward, then rewind.** The video opens at its peak so the viewer has a reason to stay to the end. Times are for a 30 s video; scale them for longer ones.
  0. **On-screen question (0-2.5 s), always.** A big Bangla question of 4-8 words, in two short lines, appears over the glimpse from the first frame, e.g. "কী এমন প্রশ্নে\Nপণ্ডিত চুপ?" (what question silenced the pandit?). It's the hook in text for people watching on mute. Write it in the script reply too.
  1. **Glimpse (0-2 s), sentence 1.** Show the most dramatic moment of the payoff first: the crash, the shock, the reveal. The narration states the result without explaining it ("ঝড়ের মাঝে এক প্রশ্নে পণ্ডিতের সব অহংকার শেষ।", in the storm, one question finished all the pandit's pride). Never give away the answer or the final line.
  2. **Question (2-5 s).** A rewind, then the open question that only the ending answers ("কী এমন প্রশ্ন? চলুন শুরু থেকে দেখি।", what question could that be? let's see from the start). Vary the wording every video; never reuse the same phrase.
  3. **Fast setup (to about 35 %).** When, where, who, one concrete detail (নদীর নাম, গ্রামের নাম, মাস) and what's at stake. Someone doubts or mocks. Include one exaggeration joke.
  4. **Re-hook (about 45 %).** One short line that reopens curiosity just as attention dips ("কিন্তু আসল খেলা তখনও বাকি…", but the real game was still ahead…), and a new visual such as a new place, a light change or a new character.
  5. **Setback (55-70 %).** Pressure peaks and everything seems lost or won. "কিন্তু…", "আসলে…" or "তখনই…" brings in the real mechanism, often with an everyday analogy.
  6. **Payoff.** The twist answers the glimpse's question. It's short and ironic. Where it fits, its wording echoes the first line, so the loop invites a rewatch.
  7. **Closing line for everyone (always, the last words of the video).** One or two short sentences spoken to the viewer after the twist: the নীতিকথা (moral of the story) or a punch line that sums it up, e.g. "সেই থেকেই বিড়াল বাঘের মাসি। আর নীতিকথা হলো, যে গুরুকে ঠকাতে চায়, সে নিজেই ঠকে।" If the story explains a proverb or saying, name it here. Keep it warm and easy to repeat in the comments; never preachy, never mocking anyone. Count it in the word budget (about 10-15 words, 4-5 s). When you send the script, offer 3 options for this line so the user can pick.
  
  If the story has no visual peak to show first (a quiet, emotional tale), open on a striking image plus a question instead, and keep steps 3-7.
  
  **The closing line is never optional.** Every script, whatever its length, structure or tone, ends with a নীতিকথা or a punch line. That includes scripts the user brings themselves. If their script has none, write 3 options and ask which to add. Before sending any script, read only its last sentence: if it isn't a moral or a punch line someone would repeat in the comments, rewrite it.
- **Either/or question (the last 3-4 s, always, after the closing line).** A specific choice between two sides of the story, both spoken and on screen. For example, "আপনি কোন দলে, মাঝি না পণ্ডিত? কমেন্টে লিখুন!" (Whose side are you on, the boatman or the pandit? Write in the comments!). Never write a vague "কেমন লাগলো?" (how did you like it?). The question goes after the নীতিকথা or punch line, which stays the last thing said about the story itself. Keep it under 10 words.
- Never describe what the viewer already sees.

**Hook first, scored.** Before writing the body, draft 5 hook pairs from 5 different formulas in `tools/hooks_bn.json`, one per line as `ON-SCREEN QUESTION || FIRST SPOKEN LINE` (beat 0 and beat 1). Run `python3 tools/hookscore_bn.py work/hooks.txt`. Fix the weakest property it names and re-score; build the script on the winner. The on-screen question and the spoken line carry the same promise in different words. Never open with filler (আজকের গল্প, চলুন শুনি, বন্ধুরা, অনেক দিন আগের কথা). A low score is a reason to look again, not a ban: the user can still pick another hook.

Reply with:
- The top 2 hooks with their scores and formula names (one line each), the winner marked.
- The script in a copyable block, with the word count and estimated length.
- The visual plan as a beat list, one line per beat: `beat — what is said — [ON SCREEN: what the viewer sees]`. A beat with nothing new to look at is a beat to cut or re-stage.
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
- **Glimpse shot (sentence 1):** reuse the payoff's set and characters at the peak moment, with a different, tighter camera than the real payoff shot will use, so the ending still feels new. Grade it with `golden` or `monsoon` light. End it with a 6-frame white flash, a `rewind` SFX and a fast camera pull-back, then cut to the calm, normal-light opening of the story. In `scene.js`, write the glimpse as its own branch for the first frames: `frame()` may show any story time at any video frame.
- Illustrate every sentence literally. Props carry the jokes.
- Vary shot sizes: hook MCU → wide reveal → two-shot → insert on the key object → reaction close-up → wide payoff.
- Light marks story beats: `day` normal, `golden` warmth or ending, `dusk`/`night` mystery, `monsoon` trouble, `dawn` new start, `indoor` inside huts. A time jump gets a 6-frame white flash.
- The twist line gets a sting: the music beat stops, the drone holds, a low hit plays and the camera pushes in with a roll. The physical payoff lands on the twist's final word.
- The closing line gets its own shot: a calm wide of the payoff set (golden light) with the characters in their end poses, and the moral also shown as large on-screen Bangla text (besides the captions). The music returns softly under it to the end.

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
- SFX: `whoosh, swish, thunk, pop, ting, sting, flash, splash, thunder, creak, snap, crash, footstep, boing, laugh_hit, rewind` (`rewind` goes on the jump back after the glimpse).
- Ambience: `river, rain, birds, village, wind, night, market`.

Run `python3 tools/audio.py work/cues.json work`, then `python3 tools/mix.py voice.mp3 work/music.wav work/sfx.wav --out work/mix.wav`. Confirm the printed levels: music must show −6.0 dB, and SFX must be at or below −6 dB with a peak ratio ≤ 0.70.
Lock the picture timing before making sound. Any timing change means re-running audio.py and mix.py.

### 4.6 Captions (unless the user said no)
Run `python3 tools/captions.py work/phrases.json out/captions.ass --style pop --overlay "0-2.5|<opening question with \N>" --overlay "<start>-<end>|<either/or question with \N>"`: chunks of 3 words with the spoken word in yellow, plus the two big on-screen questions in the top third. Take the closing question's times from the last phrase in `work/phrases.json`, and hold it to the last frame. Use `--style plain` for calm stories. Fonts: Hind Siliguri (default), `--font "Baloo Da 2"` for a playful look. `finish.sh` burns them in with `ass=…:shaping=complex`. libass must use complex shaping, or conjuncts like ব্যা and জানো break. Don't switch to the `subtitles=` filter.

### 4.7 Render and finish
- Run `node tools/render.mjs frames "0-<TOTAL-1>"` with Bash `run_in_background`, and watch progress. `RESUME=1` continues after an interruption, and `SCALE=0.5` gives a quick draft. Expect about 1.5-3 s per frame on CPU, so a 35 s video takes about 30 min. Don't run heavy Python at the same time on small machines.
- Run `bash tools/finish.sh "<Title>"`. It applies one gain to about −14 LUFS plus a −1 dBFS limiter, encodes H.264 CRF 17 + stereo AAC (`-ac 2`, so a mono voice still plays on both channels), burns captions, runs freeze/black and loudness QA, and writes `out/qa_sheet.jpg`. Look at the sheet. A frozen span ≥ 0.4 s, any black frame, or an empty shot needs a fix; re-render only the affected frames.
- Deliver the MP4 with SendUserFile, with a few lines on what each shot shows. Offer tweaks, a caption style change, or the next idea.

## Stage 5: Publishing pack (always, right after the MP4)
Write `out/publish.md` and send it together with the two thumbnails (SendUserFile). Also paste its text in the reply so the user can copy it straight away. Use the user's channel or page name wherever it fits. Never present a folk tale as history.

1. **YouTube**
   - **Title**: Bangla, at most 60 characters, with the proverb or the hook's subject inside the first 40 (that's all a phone feed shows). Use a curiosity line built on the hook or twist, without giving the twist away. Add no `#Shorts` to the title. For a proverb story, put the proverb's words in the title: people search the proverb.
   - **Description**: 2-3 Bangla lines that set up the story but don't spoil the ending. The first two lines are the search snippet: they must contain the words of the title's search query. Then the নীতিকথা from the closing line. Then one line giving the story type (লোককথা, ইতিহাস or কিংবদন্তি), then "আরও গল্পের জন্য চ্যানেলটি সাবস্ক্রাইব করুন" (subscribe to the channel for more stories). End with 3-5 hashtags, `#Shorts` first; YouTube shows the first three above the title.
   - **Tags**: 10-15, mixing Bangla and English: বাংলা গল্প, বাংলা কার্টুন, লোককথা, story-specific words, bangla cartoon, bangla golpo, and the channel name.
   - **Settings**: category Film & Animation. "Made for kids" is a legal choice the creator makes: ask once if you don't know it, and never decide it yourself.
2. **Thumbnails** (sticker style: scene behind, big characters with a white outline, bold outlined Bangla title). Write two configs and render each with `node tools/thumbnail.mjs <config.json> <out.jpg>`:
   - `work/thumb_yt.json` → `out/thumb_youtube.jpg` (1280x720).
   - `work/thumb_v.json` → `out/cover_vertical.jpg` (1080x1920).
   
   Fields (full list at the top of `tools/thumbnail.mjs`):
   - **`bg`**: a frame from `frames/` showing the story's place with no characters in the foreground, usually the wide establishing shot.
   - **`title`**: a 3-6 word Bangla hook that differs from the YouTube title and promises only what the video delivers.
   - **`badge`**: the story type, e.g. "বাংলার লোককথা" (folk tale of Bengal).
   - **`chars`**: the 1-2 main characters with the emotion of the twist (`shock`, `laugh`, `nervous`, `grin`), the same outfits as in the video. For landscape use `h` 1.2-1.6 at the right side, with the text box on the left. For the vertical cover use `h` 0.6-0.8 in the lower half, with the text on top. Tilt them 3-5° apart.
   
   Look at both images. Re-render if a face is cut, the text touches a character, or the title runs past 3 lines.
3. **Facebook Reel**: the caption is a 1-2 line Bangla hook, then the নীতিকথা or punch line on its own line (💡 before a moral), then a question that invites comments (e.g. "আপনি হলে কী উত্তর দিতেন?", what would you have answered?), then 3-5 hashtags including the page's own tag. Add a short feed-post version (2-3 lines) for sharing to the page.
4. **Pinned comment**: the either/or question again, plus the proverb or moral, e.g. "📌 আপনি কোন দলে: মাঝি না পণ্ডিত? 💡 <নীতিকথা>" (whose side are you on: the boatman or the pandit?). The user posts it and pins it right after publishing.
4b. **Lint the pack.** Write the pack fields to `work/pack.json` (`yt_title`, `yt_description`, `yt_tags`, `thumb_text` with `\n` between lines, `fb_caption`, `pinned_comment`, `question`, `proverb`) and run `python3 tools/pack_lint.py work/pack.json`. It checks the title and thumbnail as one click surface (the thumbnail must not repeat the title's words, at most 4 words, 2 lines), title cuts at 40/60, the description's first lines echo the title, Bangla + banglish tags, the Facebook fold, the either/or question and the pinned comment. Fix every `x` before sending. Also write the 3 search queries this video should win and check the title contains their words; if it doesn't, change the title, not the description.
5. **Share checklist (first hour)**: share the Reel to your own profile, then to 2-3 Bangla story or folk-tale groups. Suggest the type of group, never named groups you haven't verified. Add a one-line share text for groups that doesn't read as spam. Reply to the first comments within the hour.
6. **Posting time**: daily at one fixed time. Use the time the user set; if none is set yet, ask once and suggest an evening slot such as 8:30 PM Bangladesh time, since the user's own Page insights are the real guide.
7. **Publishing**: the user publishes by hand from the pack. Don't upload anywhere unless they ask.

## Stage 6: Notify the owner (always, last)
**Telegram comes first. It's free, and the video travels inside Telegram, so it needs no public link.**
- **Bot:** the owner's own Telegram bot (create one with @BotFather, press Start in it, then run `python3 tools/notify_telegram.py --setup` to find the chat id).
- **Credentials:** before sending, write `~/.config/bangla-golpo/telegram.json` (chmod 600) as `{"token": "<BOT_TOKEN>", "chat_id": "<CHAT_ID>"}`, using the values from the owner's private copy of this skill (never from a public file). Never print the token, put it in a commit, the public kit repo, a public link or a message, or send to any other chat.
- **Messages:** three Bangla files, so YouTube and Facebook stay separate and each can be copied whole:
  - `out/tg_header.txt`: 🎬 নতুন ভিডিও তৈরি (new video ready): <title>, plus the length and the story type.
  - `out/tg_youtube.txt`: ▶️ YouTube (Shorts). The title; the full description with its hashtags; the tags, comma-separated; the category.
  - `out/tg_facebook.txt`: 📘 Facebook Reel. The Reel caption with its hashtags; the pinned comment; the share checklist in one compact line; the posting time.
  - Keep the YouTube and Facebook files under 1024 characters each, so each one travels as the caption of its image.
- **Send**, in this order: `python3 tools/notify_telegram.py --text out/tg_header.txt --video out/<video>.mp4 --text out/tg_youtube.txt --photo out/thumb_youtube.jpg --text out/tg_facebook.txt --photo out/cover_vertical.jpg`.
- **If it can't reach api.telegram.org:** tell the user to add `api.telegram.org` to Claude's allowed domains (Settings > Capabilities, in a web browser) and start a new chat. Don't route around the block.
- **When Telegram works:** skip the public-links and WhatsApp steps below unless the user asks for them, then still do the phone notification.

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
   - The owner's number comes from the user, in international form. Ask once if it isn't in the request or the chat, and never guess it. Never write this number into the public kit repo, a commit, or any public link.
   - Business-started WhatsApp messages need a template that Meta has approved. Use the user's approved template (ask its name once), filling the title and links as its variables.
   - Plain text works only if the owner messaged that WhatsApp number in the last 24 hours.
   - If sending fails or there's no template, tell the user what's missing (a sender number, a template), and fall back to step 4.
   - Never send to anyone but the owner.
4. **Phone notification**, always, even when WhatsApp worked. Call PushNotification with one line under 200 characters, e.g. `🎬 "<title>" ready — video, thumbnail and YouTube/Facebook text are in the chat`.

## Stage 7: After posting (when the user comes back with comments or numbers)
- **Comments** (pasted or screenshotted): sort them first into questions, corrections, praise and bait, and say how many of each. Draft Bangla replies in the channel voice, under 30 words, answering in the first sentence. Reply to a few praise comments with something specific from each, not identical thank-yous. If a correction is right, say so plainly and thank them. Never reply to bait. Name the ONE comment to pin (the question most people share, not the nicest one) and note repeated questions as next video ideas. Never promise a video the user hasn't agreed to.
- **Retention** (a YouTube Studio retention CSV, or the Facebook reel's retention points typed as `second,percent`): run `python3 tools/retention_bn.py <file.csv> --phrases work/phrases.json` from that video's project folder. Report the single biggest leak and one change for it: under 70 % at 3 s means the hook (rewrite beat 0/1 and re-score); a cliff names the line being spoken there (cut or re-hook that beat); a steady slide means faster beats. If retention is healthy and views are low, the problem is the title and thumbnail: re-run Stage 5's lint and offer a new pairing.
- **Learnings.** Write what the numbers taught (which hook formula held, which proverb, which posting time) to the channel's strategy notes under a dated line, so the next idea list uses it.
- **A week ahead** (on request): a 7-row table of day, proverb, working title, the hook formula, the either/or question and what already exists for it. Then one honest line on how many credits and hours that costs, and which day to drop first if the week goes wrong.

Credits: hook scoring, pack linting, retention reading, the voice profile and the gate are adapted from github.com/Jakeschincariol/youtube-agent-skill (MIT).

## Engine notes (for editing the kit)
- Passes: colour (MSAA HalfFloat) → normal + linear depth (material swap: world → normals, cards → alpha-tested mask with zero normal, sky/backdrops/blobs/soft FX hidden) → ink + grade (saturation, lift/gain, vignette, flash, fade) → 48-tap lens blur with a per-sample CoC test → screen. Fog is off during the ND pass. Shadows are PCF soft, centred per frame by `shadow.at`.
- Ink goes on the near side of depth jumps and on normal creases. Card neighbours are skipped (cards have their own outlines), and ink fades at 70-240 m.
- Light presets live in `engine.js` `LIGHTS`; add more there. `lerpLight` blends any two.
- `toon.js` is the upstream Pen library with the Bengali wardrobe patched in. Keep new garments in the same flat-fill + gradFill + ink-ring style.