# TensilLabs video kit

Branded TensilLabs videos from one JSON file, built with [Remotion](https://www.remotion.dev): scenes timed to the voice-over, word-by-word captions in the brand style, transitions, B-roll, product screenshots, music and quiet sound effects, exported as a ready-to-post 1080×1920 MP4 at the right loudness.

It also holds the transparent reel overlays (end card, price pill, "link in bio" sticker, follow badge, caption bar, world chips): see [docs/OVERLAYS.md](docs/OVERLAYS.md).

Remotion licence: free for individuals and companies of up to 3 people; larger companies need a [company licence](https://www.remotion.pro).

## Set up (once)

```bash
cd video-kit
npm install
npm run sfx
```

Needs Node 20+ and ffmpeg. The first video downloads a headless Chrome (about 100 MB), and the first timing run builds Whisper (a few minutes, cached in `~/.cache/tensillabs-whisper`).

## Make a video

1. Make a folder in `projects/`, for example `projects/leave-requests/`.
2. Put the voice-over in it (`voice.wav` or `voice.mp3`), plus any images, screenshots, B-roll clips and music.
3. Write `video.json` (below). Copy `projects/example/video.json` to start.
4. Build:

```bash
npm run video -- projects/leave-requests
```

This times every word of the voice-over with Whisper (saved as `words.json`), places each scene on its cue, adds the sounds, renders, sets the loudness to -14 LUFS with peaks under -1.5 dBFS, and writes:

- `out/<name>.mp4`, the finished video
- `out/frames/`, one still per scene, to review the look before posting
- `out/props.json`, exactly what was rendered

`--draft` renders at half size, fast, for checking timing.

No real voice yet? `npm run draft-voice -- projects/leave-requests/script.txt` makes a robotic draft `voice.wav` to time everything. **Never publish the draft voice.**

## video.json

```json
{
  "theme": "night",
  "voiceover": "voice.wav",
  "captions": { "show": true, "position": "bottom" },
  "music": { "src": "music.mp3", "volume": 0.1, "duckTo": 0.05 },
  "sfx": { "volume": 0.16 },
  "followBug": true,
  "scenes": [
    { "type": "headline", "kicker": "HR, sorted", "text": "Leave requests on *WhatsApp* at 11pm?" },
    { "type": "headline", "cue": "here's the fix", "text": "Here's the *fix*.", "transition": "zoom", "theme": "orange" },
    { "type": "list", "cue": "step one", "title": "Three steps", "items": [
      { "text": "Staff *request* leave", "cue": "step one" },
      { "text": "Manager *approves* in one tap", "cue": "step two" }
    ] },
    { "type": "image", "cue": "calendar", "src": "calendar.png", "frame": "phone", "caption": "On the *shared calendar*" },
    { "type": "video", "cue": "office", "src": "broll-office.mp4", "text": "Run it like a *system*." },
    { "type": "stat", "cue": "fourteen days", "value": "14 days", "label": "free on the *full plan*" },
    { "type": "endcard", "headline": "Leave requests, *sorted*.", "ask": "Save this for your HR lead" }
  ]
}
```

- `*words*` are highlighted in orange. Use one highlight per scene.
- **Timing:** `cue` is a phrase from the voice-over; the scene starts as it is said. Numbers match either way ("fourteen" finds "14"). `start` (seconds) fixes a time instead; with no voice-over, use `seconds` for each scene's length. List items can have their own `cue`.
- **Themes:** `night`, `ink`, `paper`, `orange`, for the whole video or one scene.
- **Transitions:** `slide` (default), `fade`, `zoom`, `wipe`, `cut`.
- **Scene types:** `headline`, `list`, `stat`, `image` (`frame`: `card`, `phone`, `full`), `video` (B-roll, muted, `dim` 0 to 0.9, `trimStart`), `chips`, `quote`, `svg`, `endcard`.
- **Sound:** slide, zoom and wipe get a soft whoosh, list items a tick, the end card a riser. Set `"sound": "none"` on a scene to skip it, `"sfx": { "transitions": false }` to turn them all off, or add your own with `"sounds": [{ "src": "pop", "cue": "one tap" }]`. Built-in sounds are made by `npm run sfx`, so there is nothing to license. **For TensilLabs videos, don't use them:** pass sound files from the Drive sound library instead (see the `tensillabs-video` skill, section 6a).
- **Music:** stays at `volume` (max 0.25) in pauses and drops to `duckTo` while someone speaks, with fades at both ends. Use only music you have the right to use. For TensilLabs videos that means a track from the Drive sound library (`tensillabs-video` section 6a).
- **Captions:** `show: false` turns them off. They break at sentences and pauses and highlight the word being said.

## Where the timings come from (and why it stays in sync)

Scenes, captions and sounds are placed on the times words are **actually said in the final voice file**, never on the script. Two sources:

1. **Whisper (default):** listens to the voice-over and times every word. Most accurate.
2. **A caption file** from Google Vids, CapCut or YouTube (`.srt` or `.vtt`): add `"subtitles": "captions.srt"` to `video.json`. Each caption line's time is spread across its words, so cues land within a fraction of a second. Use it when the editor's captions are already checked.

If the voice-over changes in any way (re-recorded, trimmed, sped up), delete `words.json` and build again, so the timings are taken from the new audio.

## Word timings on their own

```bash
npm run timings -- projects/leave-requests/voice.wav
npm run timings -- voice.wav --fix "tense labs=TensilLabs" --model small.en
```

"TensilLabs" and "Tensil AI" are corrected automatically. Check `words.json` before a final render: names and numbers are where Whisper slips.

## Check loudness of any file

```bash
npm run check-audio -- some-video.mp4
```

## Preview and tweak

`npm run studio` opens Remotion Studio. Paste an `out/props.json` into the Video composition's props to scrub through a video frame by frame.
