---
name: bangla-golpo-video
description: "Make a vertical animated Bangla cartoon short from a story hint, script or voiceover: Bangla script, ElevenLabs voice, Bengal village 3D world, Bangla captions, music and SFX, finished MP4."
---

# Bangla cartoon short: hint → Bangla script → ElevenLabs voice → finished MP4

The look: flat 2D bean-head cartoon characters (canvas cards, plum outlines) in a toon-shaded 3D Bengal world (rivers, nouka, mud huts, tin roofs, palms, banana trees, paddy fields) with black ink outlines, painted textures, depth of field and gliding cameras. The output is 1080x1920, 30 fps, exactly as long as the voiceover. The voice is never edited. Music and SFX are synthesized and sit at **50 % of the voice level**. Captions are in Bangla, burned in with correct conjunct shaping. Proven on the kit's worked example "মাঝি ও পণ্ডিত" (35 s, 9 shots, about 2 s per frame on CPU).

## Channel rules (Bangladesh Vibes: its own YouTube analytics + YouTube's monetization policies)
These apply to every video for this channel. They override any older or softer rule further down.
- **Benchmark:** every video aims to beat **74 % average percentage viewed**. That is the channel's best: a 39 s video with 2,519 views and 74 % average retention.
- **Length:** target **40 s**, hard maximum **50 s**, never over **55 s**. The channel's two videos over 70 s got 1 and 4 views. If the measured voice runs past 50 s, cut words from the script and regenerate the voice; never speed up or trim the audio.
- **Structure, every video, no exceptions** (detailed in Stage 3):
  1. **0-3 s, climax first.** Open on the most dramatic frame of the whole story (the boat already sinking, the cow already in danger), with a big character face and bright colours. Then cut to "কিন্তু একটু আগে…" and tell the story from the start. Never open on a calm scene, a title card or a slow introduction.
  2. **3-20 s, fast build.** A new scene or camera angle every 2-3 s. No static shot longer than 3 s in the first half.
  3. **About 20 s, second twist.** A surprise or mini-cliffhanger that resets attention.
  4. **Payoff.** The proverb lands, shown as large on-screen Bangla text.
  5. **Last 3 s, engagement screen** with all three on screen together: (a) an either/or question, e.g. "লালি এবার কাকে বাঁচাবে — হাঁস না মুরগি?"; (b) "Subscribe করুন 🔔"; (c) a share prompt that names a person, e.g. "যে বন্ধু সব কাজ ফেলে রাখে, তাকে পাঠাও 😂".
- **Proverb stories** (প্রবাদের গল্প) are the default angle. Post daily at one fixed time.
- **Originality (YouTube's inauthentic-content policy, monetization safety):**
  - Every script is completely original. Folk tales and proverbs are inspiration only: always write a new twist, new dialogue and a new ending, never the standard version.
  - No template reuse. Each video changes at least 3 of these from the previous one: setting, supporting characters, story structure, colour palette, music, voiceover style. Two consecutive videos must never feel like the same video with swapped characters. A recurring main character (like লালি) is a series and is fine; each episode's plot must be new.
  - One specific human detail per story: a local reference, a current joke or a village-specific moment.
  - Real sound design: ambience, character effects, and music that changes between scenes; never one flat background track.
  - No copied content from other channels, ever. If a video looks generic or near-identical to an earlier one, regenerate it instead of delivering it.
  - `tools/variety_check.py` enforces the 3-of-6 rule and repeated plots against the video log (Stage 3).
- **Voice:** natural speed, energetic, with emotion and pacing that change with each story; never the same flat read twice.
- **Disclosure:** the channel is stylized cartoon animation of fictional stories, which needs no altered/synthetic-content disclosure. If a video ever contains realistic-looking people, a real identifiable place, or anything that could pass for real footage, remind the user at delivery to tick the AI disclosure box at upload.
- **Every video ships with** a Bangla title in the channel formula, exactly 3 hashtags (`#shorts #banglacartoon #বাংলাগল্প`), and a pinned comment that repeats the ending's either/or question (Stage 5).

## Rules
- Write everything the viewer hears or reads in Bangla. Talk to the user in the language they use.
- Stories, characters and shots are always original. Folk tales, proverbs and pre-1929 literature are inspiration only: always a new twist, new dialogue and a new ending, never the standard version. Don't use characters from modern authors (ফেলুদা, হিমু, মিসির আলি, টেনিদা, ব্যোমকেশ and the like), real living people, brand mascots or logos. Never recreate another creator's video.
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
2. **Length**: don't ask. Every video targets 40 s, hard maximum 50 s, never over 55 s, even if asked for longer (channel rule: videos over 70 s got 1 and 4 views). If the user insists on longer, explain the data once and keep it at 50 s.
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
- **নতুন মোড়** (new twist): one line on how this differs from the standard telling (new twist, new ending).
- **মানুষের ছোঁয়া** (human detail): the one specific local reference, current joke or village moment.

Mix the 10 across these sources: folk tales (ঠাকুরমার ঝুলি, গোপাল ভাঁড়, মোল্লা নাসিরউদ্দিন, বীরবল, ঈশপ), the history of Bengal (Pala and Sultanate eras, বারো ভূঁইয়া, 1757 Plassey, Dhaka muslin, Shah Jalal's Sylhet, the Sundarbans), the origins of proverbs (প্রবাদের পেছনের গল্প), village life, river life, science and invention, animals (রয়েল বেঙ্গল টাইগার, ইলিশ) and lucky accidents. A good idea has one surprising story with a physical cause and effect you can show, an everyman hero, escalating stakes and a twist in the last line. Web-search the key facts of anything presented as true.

## Stage 2B: From the user's hint
Turn the hint into **3 versions** in one reply: a different angle, tone or twist for each, each with শিরোনাম, হুক, টুইস্ট, নীতিকথা / পাঞ্চলাইন and ধরন. Ask which one to write (or "মিশিয়ে দাও", mix them). If the user says "just write it", write the strongest one. At least one of the 3 versions tells the hint as a proverb story (প্রবাদের গল্প) when any proverb fits honestly; mark it as recommended. Every version rewrites its source with a new twist, new dialogue and a new ending, and names its human detail.

## Stage 3: The Bangla script
Write narration only, with no stage directions in the spoken text.
- **Language**: standard colloquial Bangla (চলিত ভাষা). Use regional Bangladeshi forms only when the user asks. Use no সাধু ভাষা unless it is a deliberate joke.
- **Sentences**: short, 5-12 words, ending in দাঁড়ি (।), ? or !. Use commas where the narrator should breathe. Spell all numbers out in words (১৭৫৭ → সতেরোশো সাতান্ন), because the timing tool and the TTS both need words. Avoid abbreviations and English words unless a villager would really say them.
- **Length**: plan about 2.5 Bangla words per second: **40 s ≈ 95-100 words**, counting the proverb and the end-screen question. Never write past about 120 words (50 s). This is a starting estimate; `bn_timing.py` prints the measured syllables per second, so adjust future scripts to it.
- **Structure: climax first, then rewind. Every video, no exceptions.** Times are for a 40 s video.
  0. **On-screen question (0-3 s), always.** A big Bangla question of 4-8 words in two short lines, over the climax from the first frame, e.g. "নৌকা ডুবছে,\Nমন্টু হাসছে কেন?". It's the hook for people watching on mute.
  1. **Climax (0-3 s), sentence 1.** The single most dramatic frame of the whole story: the boat already sinking, the cow already in danger. Big character face, bright colours. The narration states the moment in one short line without explaining it. Never give away how it ends.
  2. **"কিন্তু একটু আগে…" (about 3 s).** The rewind line, then cut to the start of the story. Never open on a calm scene, a title card or an introduction.
  3. **Fast build (3-20 s).** Who, where, what's at stake, the human detail (one local reference, current joke or village moment), one exaggeration joke. Write short sentences so the picture can change scene or camera angle every 2-3 s.
  4. **Second twist (about 20 s).** Something happens that the viewer didn't expect: a surprise or a mini-cliffhanger that resets attention. It must be an event, not just a "but wait" line.
  5. **Setback and payoff (20-33 s).** Pressure peaks, then the twist answers the climax's question. Short and ironic. Where it fits, echo the first line so the loop invites a rewatch.
  6. **The proverb lands (about 33-37 s).** The proverb (or the নীতিকথা / punch line it teaches) is spoken and shown as large on-screen Bangla text. Keep it warm and easy to repeat in the comments; never preachy, never mocking anyone. When you send the script, offer 3 options for this line.
  7. **Engagement screen (the last 3 s), always.** Three things on screen together: (a) the either/or question, which is also spoken; (b) "Subscribe করুন 🔔"; (c) a share prompt that names a kind of person, e.g. "যে বন্ধু সব কাজ ফেলে রাখে, তাকে পাঠাও 😂". The question is a specific choice between two sides of this story, under 10 words, e.g. "লালি এবার কাকে বাঁচাবে — হাঁস না মুরগি?". Never a vague "কেমন লাগলো?". Only the question is spoken; the other two are on screen only. Write all three in the script reply.

  **The proverb or closing line is never optional.** Every script, including ones the user brings, has one. If their script has none, write 3 options and ask which to add. If their script breaks the structure (calm opening, no second twist, no end screen), say which rule it breaks and offer the fix.
- Never describe what the viewer already sees.

**Hook first, scored.** Before writing the body, draft 5 hook pairs from 5 different formulas in `tools/hooks_bn.json`, one per line as `ON-SCREEN QUESTION || FIRST SPOKEN LINE` (beat 0 and beat 1). Run `python3 tools/hookscore_bn.py work/hooks.txt`. Fix the weakest property it names and re-score; build the script on the winner. The on-screen question and the spoken line carry the same promise in different words. Never open with filler (আজকের গল্প, চলুন শুনি, বন্ধুরা, অনেক দিন আগের কথা). A low score is a reason to look again, not a ban: the user can still pick another hook.

**Originality check (before the script goes to the user).** Read the video log, the Project doc `claude/video-log.md` (Projects tool, `project_read`; save it locally as `work/video-log.md`, and create it if it doesn't exist). Write `work/fingerprint.json` for this video: title, main character, proverb, a one-line plot, setting, supporting characters, structure (hook formula + twist type), palette (light presets), music (segment styles), voice (voice + style), human detail. Run `python3 tools/variety_check.py work/fingerprint.json work/video-log.md`. If it fails, change the plan (at least 3 of the 6 dimensions, a new plot, a new local detail) and run it again. Never hand over a script that fails.

Reply with:
- The top 2 hooks with their scores and formula names (one line each), the winner marked.
- The script in a copyable block, with the word count and estimated length.
- The visual plan as a beat list, one line per beat: `beat — what is said — [ON SCREEN: what the viewer sees]`. A beat with nothing new to look at is a beat to cut or re-stage.
- One fingerprint line: setting · supporting cast · structure · palette · music · voice style · human detail, and the variety check result.
- The ask: **"স্ক্রিপ্ট ঠিক আছে? বললে ElevenLabs দিয়ে ভয়েস বানাই।"** (Is the script OK? Say so and I'll make the voice with ElevenLabs.)

Revise until the user approves. The approved text is final: save it as `work/script.txt` and send exactly that text to the TTS, so the timing matches. Then go to Stage 3.5.

## Stage 3.5: The voice through the ElevenLabs connector (default)
1. **Check the connection.** Search your tools with ToolSearch for `+ElevenLabs creative_generate_speech`. If it isn't there, call SearchMcpRegistry with `["elevenlabs"]`, then SuggestConnectors with the ElevenLabs result. Ask the user to connect it and reply when done: "ElevenLabs কানেক্ট করে জানান". If they'd rather not connect it, use the manual route below.
2. **Pick a voice** with `creative_list_voices`: `languages: ["bn"]`, `use_cases: ["narrative_story"]`, plus the gender and age the story needs. Choose one yourself and say which; the user can switch voices in the player. Voice ids come only from this list, never from memory. Bangladeshi storytellers seen there include "Wasif – Natural Bangla Narrator", "VALF – Natural Bengali Story Narrator" and "Nawwab – The Narrator in Bangla".
3. **Generate** with `creative_generate_speech`: `prompt` = the exact text of `work/script.txt` (v4 audio tags like `[laughs]` are allowed), `model_id: "eleven_v4"` (or `eleven_v3`), the chosen `voice_id`, and the default 2 takes. This spends the user's credits, about 1 credit per character per take (the 35 s demo cost 322 per take). Never call it again to retry. Keep the `flow_id`, `node_id` and both generation ids.
   **Performance direction (every video):** natural speed, energetic, with emotion and pacing that follow this story. Put v4 audio tags in the TTS text where the story turns: e.g. `[excited]` on the climax, `[whispers]` on the rewind, `[gasps]` at the second twist, `[laughs]` on the gag, a warm slower read on the proverb. Choose a different delivery style (and tag mix, or voice) from the last video's fingerprint; never send the identical flat read twice. Tags are stripped from captions and timing automatically.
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
- **Length gate:** if the voice is over 50 s, stop: cut words from the script, show the user the shorter script and regenerate the voice (it costs credits, so say so). Never build a video over 55 s.
- Whisper is not a fallback for Bangla. It's poor at it, so don't install it.

### 4.2 Shot plan (`work/PLAN.md`, before any code)
Make one row per shot: frames, words, location, light preset, camera move, characters (preset, pose, expression), FX and SFX cues.
- **Frame 0 is the climax**: the story's most dramatic frame, a big character face (MCU or close-up), bright saturated colours. Never a calm establishing shot or a title card.
- **Pace:** up to about 20 s, a cut or a clear camera-angle change every 2-3 s (60-90 frames); no shot holds longer than 3 s in the first half. Later shots may breathe up to about 4-5 s. Count it in PLAN.md.
- **Second twist (about 20 s)** gets its own visual event: a character entrance, a new place, a light change, a sting and a camera kick.
- **Palette:** pick light presets and set colours that differ from the last video's fingerprint.
- **End screen (last 3 s):** a calm shot with the characters low or small in frame so the three end-screen lines read; the characters keep moving (idle, blinks), never a freeze.
- **Climax shot (sentence 1):** reuse the payoff's set and characters at the peak moment, with a different, tighter camera than the real payoff shot will use, so the ending still feels new. Keep it bright and saturated (`golden` or `day`; `monsoon` only if the faces stay bright). End it with a 6-frame white flash, a `rewind` SFX and a fast camera pull-back, then cut to the calm, normal-light opening of the story. In `scene.js`, write the glimpse as its own branch for the first frames: `frame()` may show any story time at any video frame.
- Illustrate every sentence literally. Props carry the jokes.
- Vary shot sizes: hook MCU → wide reveal → two-shot → insert on the key object → reaction close-up → wide payoff.
- Light marks story beats: `day` normal, `golden` warmth or ending, `dusk`/`night` mystery, `monsoon` trouble, `dawn` new start, `indoor` inside huts. A time jump gets a 6-frame white flash.
- The twist line gets a sting: the music beat stops, the drone holds, a low hit plays and the camera pushes in with a roll. The physical payoff lands on the twist's final word.
- The closing line gets its own shot: a calm wide of the payoff set (golden light) with the characters in their end poses, and the proverb shown as large on-screen Bangla text (`--proverb` in captions). The music returns softly under it to the end.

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
- **Real sound design, never one flat track:** `music` is a list with a new segment at each scene change (e.g. `tense` under the climax, `folk` or `comic` for the build, a stop and `sting` at the second twist, `sad` or soft `folk` under the proverb); ambience changes with each location; every gag or action gets a character SFX (`boing`, `pop`, `splash`, `footstep`, `laugh_hit`, `whoosh`). Use a different music mix from the last video's fingerprint.

Run `python3 tools/audio.py work/cues.json work`, then `python3 tools/mix.py voice.mp3 work/music.wav work/sfx.wav --out work/mix.wav`. Confirm the printed levels: music must show −6.0 dB, and SFX must be at or below −6 dB with a peak ratio ≤ 0.70.
Lock the picture timing before making sound. Any timing change means re-running audio.py and mix.py.

### 4.6 Captions (unless the user said no)
Run `python3 tools/captions.py work/phrases.json out/captions.ass --style pop --overlay "0-3|<opening question with \N>" --proverb "<start>-<end>|<proverb with \N>" --endcard "<T-3>-<T>|<either/or question with \N>|Subscribe করুন 🔔|<share prompt with \N>"`, where T is the video length in seconds. This gives 3-word chunks with the spoken word in yellow, the opening question in the top third, the proverb large in the middle when it is spoken (times from its phrase in `work/phrases.json`), and the three-part end screen held to the last frame (word captions are hidden under it). Emoji burn in as white outline glyphs. Use `--style plain` for calm stories. Fonts: Hind Siliguri (default), `--font "Baloo Da 2"` for a playful look. `finish.sh` burns them in with `ass=…:shaping=complex`. libass must use complex shaping, or conjuncts like ব্যা and জানো break. Don't switch to the `subtitles=` filter.

### 4.7 Render and finish
- Run `node tools/render.mjs frames "0-<TOTAL-1>"` with Bash `run_in_background`, and watch progress. `RESUME=1` continues after an interruption, and `SCALE=0.5` gives a quick draft. Expect about 1.5-3 s per frame on CPU, so a 35 s video takes about 30 min. Don't run heavy Python at the same time on small machines.
- Run `bash tools/finish.sh "<Title>"`. It applies one gain to about −14 LUFS plus a −1 dBFS limiter, encodes H.264 CRF 17 + stereo AAC (`-ac 2`, so a mono voice still plays on both channels), burns captions, runs freeze/black and loudness QA, and writes `out/qa_sheet.jpg`. Look at the sheet. A frozen span ≥ 0.4 s, any black frame, or an empty shot needs a fix; re-render only the affected frames.
- **Check against the channel rules before delivering:** length ≤ 50 s (never deliver over 55 s); frame 0 is the climax with a big face; no shot over 3 s before about 20 s; a second twist at about 20 s; the proverb on screen; the end screen with all three parts in the last 3 s. Put the QA sheet next to the previous video's: if this one looks generic or near-identical, rework the sets, palette and staging and re-render instead of delivering.
- Deliver the MP4 with SendUserFile, with a few lines on what each shot shows. Offer tweaks, a caption style change, or the next idea.
- **Disclosure reminder:** if the video contains realistic-looking people, a real identifiable place, or anything that could pass for real footage, tell the user: "আপলোডের সময় 'Altered or synthetic content' বক্সে টিক দিন" (tick the AI disclosure box at upload). For the usual stylized cartoon of a fictional story, no disclosure is needed, so say nothing.
- **Log it:** run `python3 tools/variety_check.py work/fingerprint.json work/video-log.md --append` and write `work/video-log.md` back to the Project doc `claude/video-log.md`, so the next video is checked against this one.

## Stage 5: Publishing pack (always, right after the MP4)
Write `out/publish.md` and send it together with the two thumbnails (SendUserFile). Also paste its text in the reply so the user can copy it straight away. Use the user's channel or page name wherever it fits. Never present a folk tale as history.

1. **YouTube**
   - **Title** (channel formula): Bangla script only. Question or twist first + the main character's name + exactly one emoji, e.g. "বই পড়ে নৌকা বানাল মন্টু, তবু প্রথম দিনেই ডুবল কেন? 🚣". Keep it under about 60 characters with the character's name inside the first 40. Don't give the twist away. No hashtags in the title.
   - **Description**: 2-3 Bangla lines that set up the story but don't spoil the ending. The first two lines are the search snippet: they must contain the words of the title's search query. Then the নীতিকথা from the closing line. Then one line giving the story type (লোককথা, ইতিহাস or কিংবদন্তি), then "আরও গল্পের জন্য চ্যানেলটি সাবস্ক্রাইব করুন" (subscribe to the channel for more stories). End with exactly these 3 hashtags and no others: `#shorts #banglacartoon #বাংলাগল্প`. Never `#reels` on YouTube.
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
4. **Pinned comment**: the same either/or question from the end screen, in Bangla (a 📌 before it is fine), e.g. "📌 লালি এবার কাকে বাঁচাবে — হাঁস না মুরগি?". The user posts it and pins it right after publishing.
4b. **Lint the pack.** Write the pack fields to `work/pack.json` (`yt_title`, `yt_description`, `yt_tags`, `thumb_text` with `\n` between lines, `fb_caption`, `pinned_comment`, `question`, `proverb`, `character`) and run `python3 tools/pack_lint.py work/pack.json`. It checks the title and thumbnail as one click surface (the thumbnail must not repeat the title's words, at most 4 words, 2 lines), title cuts at 40/60, the description's first lines echo the title, Bangla + banglish tags, the Facebook fold, the either/or question and the pinned comment. Fix every `x` before sending. Also write the 3 search queries this video should win and check the title contains their words; if it doesn't, change the title, not the description.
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
- **Retention** (a YouTube Studio retention CSV, or the Facebook reel's retention points typed as `second,percent`): run `python3 tools/retention_bn.py <file.csv> --phrases work/phrases.json` from that video's project folder. Compare the average percentage viewed with the channel benchmark (74 %), then report the single biggest leak and one change for it: under 70 % at 3 s means the hook (rewrite beat 0/1 and re-score); a cliff names the line being spoken there (cut or re-hook that beat); a steady slide means faster beats. If retention is healthy and views are low, the problem is the title and thumbnail: re-run Stage 5's lint and offer a new pairing.
- **Learnings.** Write what the numbers taught (which hook formula held, which proverb, which posting time) to the channel's strategy notes under a dated line, so the next idea list uses it.
- **A week ahead** (on request): a 7-row table of day, proverb, working title, the hook formula, the either/or question and what already exists for it. Then one honest line on how many credits and hours that costs, and which day to drop first if the week goes wrong.

Credits: hook scoring, pack linting, retention reading, the voice profile and the gate are adapted from github.com/Jakeschincariol/youtube-agent-skill (MIT).

## Engine notes (for editing the kit)
- Passes: colour (MSAA HalfFloat) → normal + linear depth (material swap: world → normals, cards → alpha-tested mask with zero normal, sky/backdrops/blobs/soft FX hidden) → ink + grade (saturation, lift/gain, vignette, flash, fade) → 48-tap lens blur with a per-sample CoC test → screen. Fog is off during the ND pass. Shadows are PCF soft, centred per frame by `shadow.at`.
- Ink goes on the near side of depth jumps and on normal creases. Card neighbours are skipped (cards have their own outlines), and ink fades at 70-240 m.
- Light presets live in `engine.js` `LIGHTS`; add more there. `lerpLight` blends any two.
- `toon.js` is the upstream Pen library with the Bengali wardrobe patched in. Keep new garments in the same flat-fill + gradFill + ink-ring style.