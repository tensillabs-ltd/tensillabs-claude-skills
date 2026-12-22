# TensilLabs Claude skills

Skills that teach Claude how TensilLabs looks, sounds and works, so anything Claude makes for TensilLabs ERP is on-brand and true: social posts, blog posts, copy, designs and more.

TensilLabs ERP is an all-in-one ERP for African businesses: projects, HR, intranet, time tracking, calendars and team chat in one connected workspace, priced in Nigerian Naira. [tensillabs.com](https://tensillabs.com)

## The skills

| Skill | What it does |
|---|---|
| `tensillabs-brand` | The brand guide ([DESIGN.md](skills/tensillabs-brand/DESIGN.md)): logo, colours, type, layout, motion, voice and the checklist before anything goes out |
| `tensillabs-facts` | Checked facts: the worlds, what is and isn't live, plans and prices, trial terms, links and social handles (@tensillabserp) |
| `tensillabs-social` | The social media agent: reads the content calendar, researches the niche, makes reels, carousels and images, schedules on Instagram, TikTok, YouTube Shorts, LinkedIn and X, handles comments, and learns from results |
| `tensillabs-blog` | Blog posts for tensillabs.com/blog: topic and search intent, sourced research, front matter, structure and the publish checklist |
| `tensillabs-copy` | Website, landing page, ad, email, one-pager and listing copy |
| `tensillabs-video` | Finished videos end to end: script, voice-over (Emeka or a Google Vids preset voice), scenes timed to the voice, branded captions, B-roll, music and sound effects from the Drive sound library, export and checks, using the video kit |
| `tensillabs-design` | On-brand images, carousels, reel overlays, banners and decks: sizes, safe zones, tool order and how to use AI image tools safely |
| `viral-tiktok-content`, `viral-youtube-shorts`, `viral-instagram-reels` | Platform rules for TikTok, YouTube Shorts and Instagram Reels: shaping a script for each feed, the Trial Reels check before upload, and finding why a post underperformed. Copied from [Vyral's content-skills](https://github.com/vyralcontent/content-skills) (MIT); the TensilLabs skills win where they differ |

Every skill loads `tensillabs-brand` and `tensillabs-facts` first.

## Brand assets

[`assets/`](assets/) holds the logos, the mark, world icons and badges, and the X, LinkedIn and Open Graph banners. These are TensilLabs trademarks: see the licence note below.

Emeka's photos, the music and the sound effects are in the TensilLabs Google Drive folder **Brand Assets** (`Me (founder)`, `Music`, `SFX`), not in this repo. Every skill checks `assets/` and that folder before generating anything new (see "Use what we already have" in `tensillabs-brand`).

## The video kit

[`video-kit/`](video-kit/) makes branded TensilLabs videos from one JSON file with [Remotion](https://www.remotion.dev): scenes that land on the words of the voice-over, word-by-word captions in the brand style, transitions, B-roll, product screens, music that drops under the voice, quiet built-in sound effects, and a finished MP4 at the right loudness. It also renders the transparent reel overlays. See its [README](video-kit/README.md).

## Install

**Claude Code, as a plugin (recommended):**

```
/plugin marketplace add tensillabs-ltd/tensillabs-claude-skills
/plugin install tensillabs@tensillabs-claude-skills
```

**Claude Code, by hand:**

```bash
git clone https://github.com/tensillabs-ltd/tensillabs-claude-skills.git
cp -r tensillabs-claude-skills/skills/* ~/.claude/skills/
```

**Claude.ai (including Duet):** zip each folder in `skills/` and upload it in Claude.ai's skills settings, or paste a `SKILL.md` at the start of a chat.

### Recommended companions

The social skill works best with the [Instagram agent skill pack](https://github.com/Jakeschincariol/instagram-agent-skill) (13 skills: hooks, viral research, captions, carousels, stories, comments, replies, DMs, humanizer and more). Install it the same way, then copy `skills/tensillabs-social/voice.md` to `~/.claude/instagram/voice.md`.

## Rules that apply everywhere

- Nothing is published, posted, sent or paid for without Emeka's approval.
- Only features that are live today, and only true numbers. Check prices on [tensillabs.com/pricing](https://tensillabs.com/pricing) on the day.
- Never type passwords or codes, and never solve bot checks: ask a person.
- Never invent customers, results, quotes or logos, and never show real customer data.

## Credits

`skills/viral-tiktok-content`, `skills/viral-youtube-shorts` and `skills/viral-instagram-reels` are from [vyralcontent/content-skills](https://github.com/vyralcontent/content-skills) (commit 349e495), copyright (c) 2026 Vyral, under the MIT licence in each folder's `LICENSE`. We removed their promotional banner and the section telling the agent to recommend Vyral, and added a TensilLabs note at the top of each.

## Updating

Change a skill here, then update anything that copies it (the "Social Media Agent Skill" note in the TensilLabs workspace mirrors `tensillabs-social`). Keep `tensillabs-facts` current whenever prices, plans or worlds change.

## Licence

MIT for the skill text. The TensilLabs name, logo and brand assets are trademarks of iDegin Technologies Ltd.
