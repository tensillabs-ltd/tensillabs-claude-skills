---
name: tensillabs-video
description: >-
  Make finished TensilLabs videos (Reels, TikToks, Shorts, LinkedIn and X
  video) end to end: script, voice-over, word timings, branded animated scenes
  in code, captions, B-roll, product screens, transitions, music and quiet
  sound effects, export and checks. Also decides which tool and which browser
  to use for each part. Use for any TensilLabs video, reel, short, animation,
  motion graphic or explainer.
---

# TensilLabs video

Load `tensillabs-brand` and `tensillabs-facts` first. For the script, use `ig-reel` if it is installed. Videos only come from the content calendar (see `tensillabs-social`), never as a batch of extra posts.

The engine is the **video kit** in this repo (`video-kit/`, Remotion). Read its README for the full `video.json` format. Find it at the local clone of `github.com/tensillabs-ltd/tensillabs-claude-skills` if there is one (on Emeka's computer: `~/web/projects/tensillabs-claude-skills`). Otherwise clone it, then run `npm install` in `video-kit/`. Music and sound effects come only from the Drive sound library (section 6a); the kit has no code-made sounds.

If the `tensillabs` plugin isn't installed where you're running, read the skills straight from the GitHub repo; that's expected in cloud sessions.

**Emeka's standing rules for every video** (his words, Dec 2026; these beat anything else in this skill):

- He approves the script before any video is made.
- Voices: ElevenLabs, only Bill (`TyAD2ntJFdDReoa55SLn`, the default) or the female voice `wcxHjmDxxWpJJnP7rNHh` (section 3).
- Never Google Flow for a clip with a voice; Flow only for muted B-roll.
- Centre on the true middle of the frame (x = 540), never shifted left.
- Logo once on the end card (never the logo and the separate icon together), and a new end card design each reel.
- Music and effects only from the Drive sound library; change the background music from reel to reel rather than reusing one track.
- Infographics are detailed, never plain, with the real product icons and logos (the TensilLabs world icons, WhatsApp, the competitor's logo), and always designed with the UI UX Pro Max skill (section 4a). Keep the brand fonts.
- "Just killed" reels show the competitor's logo or icon and plain name on screen ("Zoho", not "Zoho People") and how TensilLabs replaces it.
- TensilLabs is for teams of any size, big companies included; never frame it as only for small teams.
- Vary the source photos of Emeka from the Brand Assets folder; don't keep reusing the white-shirt photo.
- X is out for now (account suspended, Dec 2026): no X versions or X steps until Emeka says otherwise.
- Review every cut yourself and improve it before handing it over.

**Check the kit is complete.** If `video-kit/scripts` or `video-kit/src` is missing in your copy, pull the repo again; if they are still missing, use the fallback renderer in section 5 and tell Emeka.

## 1. Pick the route

| Situation | Route |
|---|---|
| Claude Code with a terminal (normal) | **Kit route**: everything below |
| Claude Duet, or no terminal | **Browser route**: ElevenLabs for the voice (section 3b, website route), Google Vids for scenes and captions, using the brand fonts and colours, plus the ready-made overlays from `video-kit/out` if Emeka has rendered them. Same script, same checks |
| Cloud session (Claude Duet threads and other hosted sessions) | **Fallback renderer** (section 5): an SVG per frame drawn with Python, composited over the clips with ffmpeg. Same scenes, same checks. Go straight to it: Remotion can't download its browser there, so don't spend time trying the kit |
| Talking-head founder video | Emeka records, or Google Vids makes AI talking clips from one of his photos (section 3a); the kit adds captions, overlays, B-roll cut-ins and the end card around his footage (a `video` scene per cut, or overlays in an editor) |

## 2. Script (before anything is made)

- 20 to 40 seconds, one idea (format D teaching reels may run 35 to 55 seconds; Emeka is fine with longer teaching videos). The hook is said **and** shown in the first 1.5 seconds; no logo intro.
- **Build the hook in layers.** Pick the `ig-reel` formula first, then stack layers on it until it has at least three of these five. Each layer gives the scroller one more reason to stop:
  1. **The viewer's problem or topic**, in their words ("Who's off on Friday?"), never our name. The first spoken word and the first on-screen word are about the viewer. Don't open on "TensilLabs".
  2. **A bold claim** ("the one fix", "the cheapest way").
  3. **The payoff for them**: what they get or stop losing ("so nobody double-books a client again").
  4. **A number**: staff, naira, days, tabs ("five apps", "₦45,000 for ten staff").
  5. **Proof**: why they should believe it. Only real proof: a price checked today in `tensillabs-facts`, a test Emeka actually ran, a screen from the live app. Never invent a test, a customer or a result.
  Add **immediacy** ("in two minutes", "before Monday") where it is true. Example: "How to approve leave" (one layer) becomes "Five leave requests buried in the group chat? Approve them all from one calendar, for ₦4,500 a person" (problem, number, payoff, checked price as proof).
- **Something moves in the first frame.** A face talking, a hand, a card sliding in, a screen changing. No still photo, empty background or slow fade in the first second.
- **Faceless is fine; static is not.** A reel needs no face, but it needs motion and proof on screen from the first frame to the last: a new element (word, chip, card, cursor, screen change) at least every 1.5 seconds, and the picture showing the claim happening (the live app doing it, a diagram building, a number counting). Never a still photo under a voice. Pick one of the three faceless formats in section 2a before writing.
- **A headline bar stays on screen the whole reel**: two short lines at the top, inside the safe zone (y 230 to about 420), naming the topic or the payoff, with one word highlighted (orange) or set in italic. Late joiners on mute must know what the reel is about from any frame.
- **Product reels are tricks, not announcements.** Frame the product as something the viewer can do ("Here's how to see who's off on Friday without asking anyone"), then show the live app doing it. Never open on "TensilLabs" or "introducing".
- **Competitor reels ("just killed")** open on the viewer's pain with the competitor named and shown ("Paying for Zoho People and Zoho Projects separately?"); "TensilLabs just killed …" comes after it, not as the first words.
- Write it as spoken British English, short sentences, numbers as words ("fourteen days"), because the voice reads it.
- Mark scene changes in the script with `[scene: …]` notes and the voice with `[voice: male]` or `[voice: female]` (section 3); the voice tools ignore anything in square brackets.
- **Open loops on every beat.** Each line answers the question the last one raised, or opens a new one ("wait, what?"). Close the last loop before the ask, so the ending pays off and never feels like clickbait. Read the script beat by beat and fix any line that does neither.
- One ask at the end (section 7). Only live features and checked prices (`tensillabs-facts`).
- Check the script against the platform skills it's going to: `viral-tiktok-content`, `viral-youtube-shorts` and `viral-instagram-reels` (first 3 seconds, on-screen hook for sound-off viewers, a last beat that loops back). Where they differ from this skill, this skill wins.
- Save it as `projects/<slug>/script.txt`. **Emeka approves the script before any video is made**, every time; send him the script with the format, the headline bar text and the hook layers marked, and make nothing until he says yes.

### 2a. Faceless formats (from the 25 Dec creator study)

Full recipes, timings and checklists: `faceless-formats.md` next to this skill; the evidence is in `content-system/research/faceless-creators-2026-12-25.md`. Use one format per reel and keep its template the same from reel to reel, so we test hooks, not designs.

| Format | Built like | Best for | Visuals |
|---|---|---|---|
| **A. Kinetic-type opinion** | 20 to 30 s voice (Bill) over animated type on white or near-black: words land on the beat, pill chips stack, a hand-drawn orange circle snaps round the key word | Opinions and one-line truths about work ("A busy team isn't a productive team") | Video kit text scenes only; brand fonts; one orange accent; product icons where a world is named |
| **B. Screen on a desk** | The live TensilLabs app (demo workspace, made-up names) composited onto a monitor or laptop in a desk scene, with the headline bar on top | Product tricks and "just killed" reels: show the app doing the job | Real screen recording + an AI or stock desk B-roll plate (no text in the plate); cursor and clicks visible |
| **C. Motion-diagram framework** | A named framework in three or four numbered steps; the top two-thirds builds the diagram step by step, the bottom third is B-roll, Emeka's own clip or an AI clip of him | Teaching (leave, onboarding, Monday meetings) | Kit diagrams with real product icons; step numbers; one example per step |
| **D. Story-study teaching reel** | 35 to 55 s voice (Bill) over detailed TensilLabs-style infographics (glass cards, real product icons, UI UX Pro Max), with one stock clip in the hook: scene hook, the usual fix failing, a turn, one reframe picture, a real named study, a mirror on the viewer, one to three steps, TensilLabs in the last line only | Education reels (the 70%): quitting, meetings, credit, leave, onboarding | TensilLabs glass style only, never the studied account's look (Emeka, 27 Dec 2026): eyebrow pill, headline with one orange word, detailed app-style cards with avatars and numbers, a study card with source, a short app moment at the end, a new end card that echoes the hook with the logo once. Never use the calm-ambient-space track (it has a voice in it). Full recipe: `teaching-recipe.md`

Name the framework when you can ("the Friday Rule", "the three-board week"); a name gives viewers something to repeat and comment.

**Hook templates (Emeka's list, 25 Dec).** Start from one, then add layers until it has three. Use one only when it is true, and never invent a test, result or customer to fit it:
"I tested this for 30 days so you don't have to" · "Most people quit right before X starts working" · "This is the mistake I see in every X" · "Watch this before you spend another naira on X" · "The fastest way to X isn't what you think" · "This is what X looks like when it's done properly" · "I wish someone showed me this before I started X" · "If you ever wondered why X, this is for you" · "The three words that change how I X" · "The difference between X and Y is one small thing". TensilLabs versions of each are in the study file.

### 2b. Story-study teaching reels (from the 27 Dec study)

An event company's 1.5-day-old Instagram account got 176K views and 1,030 shares on one reel with 466 followers; its niche reels got 1-2K. The hit was a pain every boss and every staff member knows (the best person quitting), taught with a reframe and a real study, with the brand only in the last five words and a tag ask in the caption. For education reels, use format D and follow `teaching-recipe.md` next to this skill (evidence and transcripts: `content-system/research/corpevents-theomnifirm-2026-12-27.md`).

- Pick a pain bosses and staff both recognise, in any country, over a software topic; topics where the two sides disagree travel furthest.
- In a teaching reel, no app screen and no TensilLabs before the last line.
- Use only studies you have found and read; keep the claim as narrow as the study and put a small source line on screen.
- When one reel beats the account's median by 5x or more, make the next two or three on the same pain.

## 3. Voice-over

In order of preference:

1. **Emeka's own voice**, recorded on his phone in a quiet room. Best for trust; always for founder content.
2. **ElevenLabs, with the two brand voices** (3b). The default for every voice-over that isn't Emeka's own.
3. **Google Vids voice-over**, a preset voice (3c). Last fallback only, when ElevenLabs can't be reached at all.
4. **Draft voice** (`npm run draft-voice -- projects/<slug>/script.txt`) only to time scenes and show a draft. **Never publish it.**

**Never use Google Flow (Veo) for a clip that speaks.** Its voice is poor. Every voice in a TensilLabs video comes from Emeka's own recording, the two ElevenLabs brand voices, or (last fallback) Google Vids.

**The two brand voices.** Use only these two, every time, so the brand always sounds the same. Never pick another ElevenLabs voice, clone a voice or design a new one without Emeka's say-so.

| Voice | ElevenLabs name | Voice ID | When |
|---|---|---|---|
| **Male (default)** | Bill (Nigerian English) | `TyAD2ntJFdDReoa55SLn` | Every script unless a line below applies. Emeka uses the male voice most |
| **Female** | Lauren, Immersive Gripping Narrator (American English) | `wcxHjmDxxWpJJnP7rNHh` | The speaker in the script is a woman (an HR manager, a customer, a staff member telling her side), or a two-person sketch needs a second voice |

Write the choice at the top of `script.txt` as a `[voice: male]` or `[voice: female]` note (the voice tools ignore square brackets). For a sketch with two speakers, make one file per voice and join them in the edit. Don't alternate voices just for variety.

### 3b. Voice-over with ElevenLabs

**Plan first.** The TensilLabs ElevenLabs account (signed in with Google as the TensilLabs company account) is on the **Free plan**, which has **no commercial licence**: a Free-plan voice-over may be used for tests and drafts, never in a published or scheduled post. Before the first ElevenLabs voice goes out, Emeka needs Starter or above (Starter includes the commercial licence for speech). Never buy or upgrade the plan yourself; ask him. On Free, the API also may refuse library voices like these two; Starter fixes that too.

**API route (cloud and terminal, preferred):**

```bash
cd video-kit
node scripts/elevenlabs-voice.mjs projects/<slug>/script.txt                 # male (Bill), the default
node scripts/elevenlabs-voice.mjs projects/<slug>/script.txt --voice female  # Lauren
```

It reads the key **only** from the `ELEVENLABS_API_KEY` environment variable. Never write the key into the repo, a file, memory, a brief or a message, and never create or copy a key yourself: Emeka makes it (ElevenLabs > Developers > API keys) and sets it in the environment. If the key isn't set, say so and use the website route.

It writes, next to the script: `voice.mp3` and `voice.wav` (the voice), `words.json` (the exact time of every word, straight from ElevenLabs, which the kit uses as is, with no Whisper) and `captions.srt` (lines of up to six words). **`captions.srt` is the timing guide** for scene changes, transitions and sound effects, as the Vids captions were before.

Settings: model `eleven_multilingual_v2`, stability 0.5, similarity 0.75. Keep them the same for every video so the voice stays consistent; change them only if Emeka asks.

**Website route (fallback):** elevenlabs.io > Text to Speech. Pick the voice by its ID (search the voice picker for the ID; both are in My Voices), paste the script without the `[ ]` notes, generate, and download the MP3 from History. Claude's own cloud browser can generate but its downloads don't reach the workspace, so in the cloud do this in Emeka's Chrome, or ask him to download the clip. Then make the timing file: ElevenLabs > Speech to Text on the same MP3, export **SRT**, save it as `captions.srt` and put `"subtitles": "captions.srt"` in `video.json` (or let the kit's Whisper time it).

**Checks (both routes):**

- Read `captions.srt` or `words.json`: every word of the script must be there, in order. A missing or doubled word means the voice skipped or repeated it: generate that take again.
- **Spell for the voice, not the eye.** If the voice says a name wrongly ("Tensi Labs"), respell it only in the text the voice reads (for example "Tensil Labs"), then fix the spelling back in `captions.srt` and `words.json`. Burned-in captions and `caption.md` always keep the right spelling.
- Write numbers as words in the script ("fourteen days").
- Ask Emeka to listen once before the final mix, because Claude can't hear audio.

### 3a. AI talking clips in Google Vids

1. In Vids, open **AI video** (the "AI video clip" panel), choose **Create**, and add **one** photo of Emeka from the Brand Assets Drive folder as `@Image1`. Use the same photo for every clip of one video so his clothes match, and a different photo from one video to the next. Don't keep reusing the white-shirt photo.
2. Write one prompt per scene: vertical 9:16, camera still, medium close-up, the exact line in quotes, a warm Nigerian English accent, only his voice, no music, and no on-screen text, captions or logos. Clips are 10 seconds, and the panel shows how many seconds of generation are left.
3. Insert each clip into its own scene, in order. Make muted B-roll in the same panel with no photo attached.
4. **File > Export to Drive.** The exported MP4 carries Vids' captions as a subtitle track: `ffmpeg -i export.mp4 -map 0:s:0 captions.srt`. Check that every scene has lines. Vids only captions clips it has transcribed, so time any gaps from the pauses in the audio (`ffmpeg -af silencedetect=noise=-35dB:d=0.3`).
5. The Drive connector downloads files up to 10 MB, so export a long video in parts of about 30 seconds (delete the other scenes, export, then undo).

### 3c. Voice-over with a Vids preset voice (last fallback)

1. New portrait vid, **Voiceover** panel. Type the whole script into one scene and pick the voice. Feron and Zemi (English, Cape Town, low pitch) suit TensilLabs; to compare two voices, put the same script in a second scene with the other voice.
2. Turn on captions (any style), then **File > Export to Drive**.
3. Take **only the audio and the captions** from the export: `ffmpeg -i export.mp4 -vn -ac 1 voice.wav` and `ffmpeg -i export.mp4 -map 0:s:0 captions.srt`. The Vids picture is a blank white page: never use it in the video. The graphics, B-roll and captions are ours, laid over this voice.
4. Read the captions: if Vids heard "Tensi Labs" or a wrong name, the voice probably said it unclearly, so pick the other voice or respell the word in the script. Ask Emeka to listen once before the final mix, because Claude can't hear audio.
   - **Spell for the voice, not the eye.** Short words get misread: Vids said "Ma" as "My" and needed "Mah". Respell the word only in the text the voice reads. The burned-in captions, the `.srt` you display and `caption.md` keep the right spelling, so fix the word in the `.srt` after timing from it.
   - **No subtitle track in the export** (often after changing the voice; `ffprobe export.mp4` shows no subtitle stream): pick a different caption style in Vids, then export again.
5. Time every scene from these captions and the pauses in the voice (section "Timing").

Do not use voice-cloning or text-to-speech sites whose model licence is non-commercial (for example F5-TTS or E2-TTS demo spaces). Never clone anyone's voice without their written permission.

### Timing: why picture and voice never drift

Every scene, caption and sound effect is placed on the moment a word is **actually said in the final voice file**, not on the script. With an ElevenLabs voice-over from `scripts/elevenlabs-voice.mjs`, the timings come with the audio (`words.json` and `captions.srt`), word by word, so nothing else is needed. Otherwise the kit times the words with Whisper, or takes a caption file from ElevenLabs Speech to Text, Google Vids, CapCut or YouTube (`"subtitles": "captions.srt"` in `video.json`). Rules:

- Time from the **final** voice-over. If it is re-recorded, trimmed or sped up, delete `words.json` and build again.
- Never stretch or trim the voice inside the kit after timing.
- If a caption file and Whisper disagree, trust Whisper for timing and the checked script for spelling. ElevenLabs' own `words.json` beats both.
- The voice-over's caption file (`captions.srt` from `scripts/elevenlabs-voice.mjs`, ElevenLabs Speech to Text, or Vids' own captions when the video is put together in Vids) is the timing guide for scene changes, transitions and sound effects. Never time captions, effects or cuts from the script text or by script, or the voice and picture drift.

## 4. Visuals: which tool for which part

Cheapest and most on-brand first. Move down only when the one above can't do it.

| Need | Tool |
|---|---|
| Text, lists, numbers, prices, captions, transitions, end card, logo | **Video kit scenes** (code). Always; never ask an AI tool to draw text or the logo |
| Icons and simple diagrams | **SVG** in an `svg` scene (world icons and simple line art drawn in code) |
| The product | **Real screenshots or screen recordings** of a demo workspace with made-up names, in `image` (`frame: "phone"` or `"card"`) or `video` scenes. Never real customer data |
| People, offices, Lagos streets, hands on phones | **AI B-roll**: Google Vids or Gemini first, then other tools. Google Flow only for **muted** B-roll, if nothing else works: strip its audio. No text, captions, logos or app screens in the prompt. 4 to 8 second clips, saved as MP4 in the project folder. In Vids (Emeka's Chrome), make each clip in its own scene with the AI video panel, then export just those scenes (delete the others, export, undo). **Check every clip is portrait** with `ffprobe` (height greater than width) before you use it: Vids can return a landscape clip even when the vid is Portrait. Make it again, or crop the centre to 9:16 only if nothing important is lost |
| A hero still (3D, illustration) | ChatGPT image, then Gemini. Picture only; add any words in the kit |
| Music and sound effects | Only from the Drive sound library (section 6a), or a sound added from Instagram or TikTok's own library when posting. Never generated in code, never a track that isn't licensed for business use |

**Which browser:** Emeka's Chrome (Claude in Chrome) for anything signed in: Google Vids, Gemini, Veo, ChatGPT, Meta Business Suite, TikTok Studio, LinkedIn, X. Claude's own browser for public research and free tools. If a site shows a bot check or sign-in, stop and ask Emeka (as in `tensillabs-social`). ElevenLabs works in Claude's own browser (sign in with Google as the TensilLabs account), but files downloaded there don't reach the workspace: use the API route, or Emeka's Chrome for a download.

### 4a. Infographics with UI UX Pro Max (Emeka's rule, 26 Dec 2026)

Every infographic in a reel (app screens, boards, calendars, charts, chat mock-ups) is designed with the UI UX Pro Max skill: github.com/nextlevelbuilder/ui-ux-pro-max-skill, folder `.claude/skills/ui-ux-pro-max`. Emeka's words: "Always use that skill for the info graphics".

1. Get it: clone the repo (or use an installed copy) and run its search tool from that folder: `python3 -I scripts/search.py "B2B SaaS ERP team productivity HR" --design-system -p "TensilLabs" --density 7`. Add `--domain chart`, `--domain ux` or `--domain icons` searches for the scene in hand.
2. What it gave TensilLabs (26 Dec): app-shell layout (left rail with the world icons, breadcrumb and search bar, a stats strip, then the board or table), flat style with one soft shadow on the window only, slate neutrals (background #F8FAFC, text #1E293B, muted #E9EFF8, borders #E2E8F0), orange as the accent, status shown by colour plus words ("Late 2d", "Sick"), a gauge or bullet chart for a result against a target.
3. Keep the brand: Schibsted Grotesk and Geist stay (the skill suggests Plus Jakarta Sans; don't switch). One orange highlight per scene still holds.
4. Phone legibility: nothing inside an app screen smaller than about 16px on the 1080 frame; labels 18 to 22px. Fewer, larger elements beat a crowded screen.
5. Callouts: an orange pill with a short line to the thing it explains; never draw a line across cards or text.
6. Before handing over, run its pre-delivery checks that apply to video: contrast 4.5:1 for text, no emoji as icons, no colour-only meaning, items stagger in 30 to 50 ms apart, exits faster than entrances.

## 5. Build

1. Put the voice-over, screenshots, B-roll, and the music and effects picked from the Drive sound library (section 6a) in `projects/<slug>/`.
2. Write `video.json`. Start from `projects/example/video.json`. Give each scene a `cue` phrase from the script so it lands on the word. Change scene every 2 to 5 seconds; a scene longer than 6 seconds needs movement (list items on cues, a screen recording, B-roll).
3. `npm run video -- projects/<slug> --draft` and read what it prints. Fix every "Check these" line: usually a cue that was not heard.
4. Open `projects/<slug>/words.json` and check names and numbers. Fix with `npm run timings -- … --fix "wrong=Right"`, then build again.
5. Look at every still in `out/frames/` (use the Read tool on the PNGs), then the full render: `npm run video -- projects/<slug>`.

**Fallback renderer.** Where the kit can't run, render the same scenes with Python: an SVG per frame (CairoSVG, with the brand fonts from `public/fonts` converted to TTF), composited over the talking clips and B-roll and piped to ffmpeg at 1080x1920, 30 fps. Mix the voice, the library music ducked under it (`sidechaincompress`) and the library effects with ffmpeg, then normalise to -14 LUFS with peaks under -1.5 dBTP.

**Layout: centre on the true middle.**
- Anything centred (a headline, a card, an icon, the end card) is centred on **x = 540**, the middle of the frame, with the same margin on both sides. Never centre in the middle of the safe zone (x = 445 or 455): that pushes every scene left, and people notice.
- The like, comment and share buttons cover only the **lower right**: x past 850, from y = 800 down. Above y = 800 the right side is as free as the left. In that lower band a centred block stays up to 572 px wide so it clears the buttons; if it must be wider, slide it left only as far as it needs. The kit's `centeredX` and `placementStyle` in `src/brand/position.ts` do this; the fallback renderer uses `CX = 540` and the same rule.
- Left-aligned scenes (the kit's default, starting at x = 72) stay left-aligned; this rule is only about things that are centred.

**End card: the logo once, and a new design each time.**
- Use the full logo (mark and wordmark together) once. Don't put the mark on its own next to it or above it; that is the logo twice.
- Before building the end card, look at the end cards of the last two reels (their stills in the Drive post folders, or `content-system/video/`) and change the design: layout, background (dark or light), how the ask is shown and how it animates. Keep one ask, the logo and tensillabs.com.

## 6. Captions and sound

- **Captions stay on** in the finished video: most people watch muted. The kit's captions use the brand fonts, highlight the word being said in orange and sit inside the safe zone, above the app buttons. They are also the timing map the scenes follow. Turn them off only for a video with no speech.
- **The orange caption word doesn't count as the frame's one orange highlight.** It moves with the voice and sits in the caption bar, apart from the scene. Only the word being said is orange; every other caption word is white. The scene above keeps its own one orange highlight. The fallback renderer follows the same rule.
- **Sound effects are quiet accents** from the Drive library: soft whoosh on transitions, tick or pop on list items, riser into the end card, all at volume 0.16 or lower (the kit caps them at 0.4). Place them on the times in the voice-over's `captions.srt` (section 3b). Not on every cut; never louder than the voice.
- **Never make music or effects in code.** Synthesised sound is not good enough. If the library has nothing that fits, leave that sound out and tell Emeka what to add.
- **Music is quiet.** The library tracks are mastered loud (some at -5 LUFS, louder than a voice), so never use a track at its own level. The kit measures the track and the voice and sets the music 12 dB under the voice in pauses and 20 dB under while someone speaks, ramping smoothly. Don't raise it. In Google Vids, CapCut or any other editor, set the music track to about 10 to 15% volume and lower it further under speech. If the music is noticeable while someone talks, it is too loud.
- The kit sets the final loudness to -14 LUFS with peaks under -1.5 dBFS. If `check-audio` complains, fix the levels, don't post.

### 6a. The Drive sound library

All music and sound effects come from Emeka's own library in the TensilLabs **Brand Assets** Drive folder, so the same good sounds are reused across videos. `video-kit/sound-library.json` lists every file with its folder, length and, for effects, `hitMs` (when its loudest moment comes). Pick from that list first.

- **Ready to use:** effects are trimmed (no silence at either end) and peak at -3 dBFS; music is levelled to -20 LUFS with peaks under -2 dBTP, and long tracks are cut to 3 minutes with a fade.
- **Getting the files:** download the `Music` and `SFX` folders into `~/tensillabs-sound-library/` keeping the folder names (Drive connector, or Emeka's Chrome), then give file names in `video.json`. The kit copies what it uses into the render.
- **Adding sounds:** Emeka drops new files in Drive; before using them, trim and level them the same way and add them to `sound-library.json`.
- **Never in the public repo.** Pixabay's licence lets us use the sounds in our videos but not share the files themselves, so the files stay in Drive and only their names go on GitHub.

- **Music/** subfolders by use: `Ads`, `Explainer`, `Teaching`, `Product-demo`, `Promo-upbeat`, `Calm`, `Festive`.
- **SFX/** subfolders by kind: `Whoosh`, `Pop-click`, `Ding-notification`, `Riser`, `Impact`, `UI-typing`, `Swipe`.
- File names say what the sound is: `kind-or-use-mood-source-id`, for example `explainer-inspiring-corporate-strings-loop-pixabay-590933.mp3` or `whoosh-soft-short-pixabay-230554.wav`. The number is the Pixabay ID, so the original can always be found again.
- Each file under 10 MB, the most the Drive connector downloads (MP3 for music, short WAV or MP3 for effects).
- Only sounds licensed for business use on social media and ads (for example Pixabay, Mixkit, YouTube Audio Library where its terms allow, or bought tracks). Note the source and licence link in `Music/LICENSES` or the file's Drive description.
- Find files with the Drive connector (search the folder by title), download them into `projects/<slug>/`, and name the files used in the hand-over. Never pick a sound Emeka hasn't added to the library.

## 7. The ask at the end (one per video)

| Video | Ask |
|---|---|
| Teaching, format D | "Tag the manager who needs this" or "Send this to your HR". No "link in bio". Tags and sends carried the studied reel past its followers |
| Useful tips (most videos) | "Save this" or "Send this to your HR lead". Saves and shares grow reach |
| Product or offer | "Start your free trial: link in bio" |
| A free guide or template | "Comment LEAVE and we'll send it". **Only once automatic replies are set up** (Instagram's own auto-reply or ManyChat, set up by Emeka). Until then, use "link in bio" |
| Opinion (format A) | No spoken ask; the quotable last line is the ending. One soft line in the caption ("Send this to the person who needs it") |

Put the ask on the end card (`ask`) and in the caption. The comment-keyword ask is what made the studied creators' comments match or beat their likes (Kallaway 31.8K comments on 33.1K likes; Edita 9.2K on 5.2K), so remind Emeka in the hand-over that it is waiting on an automatic reply. Never more than one ask, never "like, comment, share and follow".

## 8. Checks before handing over

- [ ] Hook shown and said in the first 1.5 seconds; on-screen text matches the voice; at least three hook layers (section 2); opens on the viewer, not our name; something moves in the first frame.
- [ ] One faceless format from section 2a, kept to its template; the headline bar is on screen from first frame to last; no frame holds still for more than 1.5 seconds; the picture shows the claim happening.
- [ ] Format D reels pass the checks in `teaching-recipe.md`: a pain bosses and staff share, all eight beats, TensilLabs only in the last line, a real study with its source on screen, a tag or send ask.
- [ ] Script approved by Emeka before anything was made.
- [ ] Every claim and price true today (`tensillabs-facts`); no payment-pain angle; only live features.
- [ ] Brand: right fonts, one orange highlight per scene (the orange word in the captions doesn't count), original logo once on the end card (no separate mark beside it), no AI-drawn text, no real customer data.
- [ ] Centred things sit on x = 540, not left of it; the end card's design differs from the last two reels'.
- [ ] Infographics designed with UI UX Pro Max (section 4a): real world icons, app-shell detail, nothing under about 16px, status in words as well as colour, callout lines clear of cards.
- [ ] Every line passes the open-loops check (section 2); every B-roll clip is portrait.
- [ ] Everything readable inside the safe zone (no text above y=230 or below y=1440, and the right 230px clear from y=800 down, where the app buttons sit).
- [ ] Captions spell TensilLabs and numbers correctly.
- [ ] `check-audio` says OK; the voice is clearly louder than music and effects.
- [ ] Music and effects come from the Drive sound library; nothing generated in code; no Vids white frames in the picture.
- [ ] One ask; the post caption is written with `ig-caption` and checked with `ig-human` (or by hand if it isn't installed; say so).
- [ ] Draft voice not used in the final version. The voice is Emeka's own or an ElevenLabs brand voice (Bill by default, Lauren where the script says female), made on a plan with a commercial licence.

Hand Emeka the MP4, two or three stills, the caption and the planned post time, and wait for approval before scheduling (`tensillabs-social` section 8).

**Getting the MP4 to Drive.** The Drive connector uploads files up to about 7.5 MB, which is too small for most finished reels. Upload the cover, stills and `caption.md` with the connector, and ask Emeka to drag the full MP4 into the post's Drive folder (give him the file and the folder). Don't shrink the reel to fit. If the month folder ("TensilLabs social posts / January 2027") isn't there yet, create it. Save the project folder (without `out/`) so the video can be remade.
