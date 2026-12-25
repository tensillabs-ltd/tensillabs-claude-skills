# Overlays (transparent layers for any editor)

Reusable, transparent overlay videos for any TensilLabs reel or TikTok, built with [Remotion](https://www.remotion.dev). Nothing is tied to one video: every text, colour, position and duration is a prop you pass when rendering.

All compositions are vertical **1080 × 1920 at 30 fps**. Every one except OutroCTA has a transparent background. OutroCTA is a full-screen end card, so its background is part of the design, and you can change it with props.

## Quick start

```bash
cd video-kit
npm install
npm run render:all
```

`render:all` makes the four ready-made overlays below in `out/`, each as a `.webm` and a `.mov`.

| File | What it is | Length |
|---|---|---|
| `OutroCTA.webm` / `.mov` | End card: logo, headline, tensillabs.com, "14-day free trial", @tensillabserp | 4 s |
| `CtaSticker-link-in-bio.webm` / `.mov` | "Link in bio" pill with a bobbing arrow, seamless loop | 3 s loop |
| `FollowBug.webm` / `.mov` | Small "@tensillabserp" bug, top-left, seamless loop | 6 s loop |
| `PricePill-from-4500.webm` / `.mov` | "From ₦4,500 / user / mo" pops in, holds, pops out | ~3.1 s |

To preview and adjust props visually, run `npm run studio`.

## Which file to import

Use the **`.mov` (ProRes 4444)** in CapCut mobile and on phones, because CapCut mobile often drops webm transparency. Use the **`.webm` (VP9 with alpha)** in desktop editors and browsers; the `.mov` also works in Premiere, Final Cut, DaVinci Resolve and CapCut desktop.

If ProRes ever fails on a machine, the render script automatically writes a PNG sequence with alpha (`out/<name>-png/`) instead.

## Safe zone

Every text element stays inside the area the Instagram and TikTok interface never covers:

- nothing above **y = 230**
- nothing below **y = 1440**
- the right **230 px** stays clear from **y = 800** down (the like, comment and share buttons sit only in the lower right)

Centred overlays (captions, chips, centred stickers) sit on **x = 540**, the true middle of the frame. Below y = 800 a centred overlay stays centred up to 572 px wide and slides left only as far as it must to clear the buttons (`centeredX` in `src/brand/position.ts`).

Positions are measured inside that zone, with 24 px extra so the soft shadows stay inside too. `offsetX` / `offsetY` nudge an element from its anchor; keep nudges small so it stays in the zone.

## Rendering your own versions

```bash
npm run render -- <Composition> --props '<json>' --name <label>
```

- `--props` takes JSON, `--props-file my-props.json` reads it from a file, and both can be combined.
- `--name` is added to the file name (`out/<Composition>-<label>.webm`), so variants don't overwrite each other.
- `--formats webm`, `--formats mov` or `--formats png` limits the outputs (default `webm,mov`).

Per-composition shortcuts take the same flags: `npm run render:outro`, `render:sticker`, `render:price`, `render:bug`, `render:caption`, `render:chips`.

Examples:

```bash
npm run render:sticker -- --props '{"text":"Follow @tensillabserp","surface":"orange"}' --name follow
npm run render:price -- --props '{"text":"*14-day free trial*, no card","surface":"dark","position":"top-left"}' --name trial
npm run render:outro -- --props '{"headline":"Leave requests, *sorted*.","theme":"paper"}' --name leave
npm run render:caption -- --props-file captions/my-reel.json --name my-reel
npm run render:extras
```

`render:extras` renders the examples in `scripts/extras.json`: the light end card, the orange follow sticker, the free-trial pill, a light bug, a sample caption and the module chips. Edit `scripts/variants.json` to change what `render:all` makes.

In any text prop, wrap words in `*asterisks*` to highlight them in the accent colour (one highlight per line works best).

## Colours

Colours come from the live site's tokens in the website's design tokens and the brand guide (`skills/tensillabs-brand/DESIGN.md`), so no placeholder palette is used:

- Ink 950 `#0A0F1C`
- Night `#16130F`
- Paper `#FBFAF7`
- Brand 400/500/600/700 `#FB923C` / `#F97316` / `#EA580C` / `#C2410C`
- Ink 300 `#B0B7C4`
- the mark gradient (teal `#159DC5` → violet `#B836CC` → magenta `#D830AA` → orange `#FA6127`)

Every overlay has a `surface` preset (`dark`, `light`, and `orange` where it fits) and an optional `colors` object to override any single colour with a hex value. Text always sits on a rounded backing with a soft shadow, so it reads over light and dark footage.

## Compositions and props

### OutroCTA, full-screen end card (default 4 s)

| Prop | Default | Notes |
|---|---|---|
| `headline` | `Your whole team, in *one workspace*.` | `*…*` is highlighted |
| `url` | `tensillabs.com` | |
| `offer` | `14-day free trial` | Shown in the orange pill |
| `handle` | `@tensillabserp` | |
| `theme` | `night` | `night`, `ink` or `paper` |
| `durationSeconds` | `4` | 2 to 15 |
| `colors` | `{}` | `background`, `text`, `muted`, `accent`, `offerBackground`, `offerText` |
| `logoFile` / `logoFileOnLight` | `assets/logo-light.png` / `assets/logo-dark.png` | Paths inside `public/` |

The motion follows DESIGN.md: the logo sweeps in from the left, then each line rises about 24 px and fades in, and the gradient rule draws along the bottom.

### CtaSticker, seamless loop (default 3 s)

| Prop | Default | Notes |
|---|---|---|
| `text` | `Link in bio` | e.g. `Follow @tensillabserp` |
| `surface` | `dark` | `dark`, `light`, `orange` |
| `position` | `bottom-center` | `top-left`, `top-center`, `top-right`, `middle-left`, `center`, `middle-right`, `bottom-left`, `bottom-center`, `bottom-right` |
| `offsetX` / `offsetY` | `0` | px nudge |
| `size` | `46` | Font size in px |
| `loopSeconds` | `3` | |
| `colors` | `{}` | `backing`, `text`, `accent`, `badge`, `badgeText` |

### PricePill, pop in, hold, pop out (default about 3.1 s)

| Prop | Default | Notes |
|---|---|---|
| `text` | `From *₦4,500* / user / mo` | Also shipped in extras: `*14-day free trial*, no card` |
| `surface` | `light` | `dark`, `light`, `orange` |
| `position`, `offsetX`, `offsetY` | `middle-left`, `0`, `0` | As CtaSticker |
| `size` | `48` | |
| `holdSeconds` | `2.4` | Total length = 0.4 s in + hold + 0.33 s out |
| `showDot` | `true` | Small orange dot before the text |
| `colors` | `{}` | As CtaSticker |

### FollowBug, persistent corner bug, seamless loop (default 6 s)

| Prop | Default | Notes |
|---|---|---|
| `handle` | `@tensillabserp` | |
| `corner` | `top-left` | `top-left`, `top-right`, `bottom-left`, `bottom-right` (right corners still keep the right 230 px clear) |
| `opacity` | `0.9` | 0.1 to 1 |
| `surface` | `dark` | `dark`, `light` |
| `size` | `32` | |
| `loopSeconds` | `6` | Loop it for the length of your reel |
| `showMark` | `true` | Shows the TensilLabs mark before the handle |
| `colors` | `{}` | As CtaSticker |

### CaptionBar, kinetic captions for any script (length follows the script)

| Prop | Default | Notes |
|---|---|---|
| `lines` | four sample lines | Any mix of plain strings or `{ "text", "startFrame", "endFrame" }` objects at 30 fps |
| `secondsPerLine` | `2.2` | Used for plain strings, back to back |
| `highlight` | `word` | `word` (the spoken word gets an orange backing), `line` or `none` |
| `surface` | `dark` | `dark`, `light` |
| `fontSize` | `58` | Long lines shrink a little; at most two lines show at once |
| `raise` | `0` | px to lift the caption above the bottom of the safe zone |
| `colors` | `{}` | As CtaSticker; `badge` is the active-word backing |

Example props file for your own script:

```json
{
  "lines": [
    { "text": "We tracked leave in a *spreadsheet*", "startFrame": 0, "endFrame": 75 },
    { "text": "Now it's one tap", "startFrame": 80, "endFrame": 130 }
  ]
}
```

### ModuleChips, chips that animate in one by one (length follows the list)

| Prop | Default | Notes |
|---|---|---|
| `modules` | `["Projects","Leave","HR","Time tracking","Chat","Intranet","Calendar"]` | 1 to 12 names |
| `eyebrow` | `All in one workspace` | Empty string hides it |
| `surface` | `dark` | `dark`, `light` |
| `size` | `36` | |
| `staggerFrames` | `6` | Frames between chips |
| `holdSeconds` | `2.5` | |
| `raise` | `0` | px lift above the bottom of the safe zone |
| `dotColors` | brand orange, grape, sea, green | |
| `colors` | `{}` | As CtaSticker |

## Logo

The overlays use the real TensilLabs artwork copied to `public/assets/` (`logo-light.png`, `logo-dark.png`, `mark.png`). No wordmark is retyped, as DESIGN.md requires. That PNG logo is only 291 px wide, so it looks slightly soft on the end card. **For a sharper logo, drop `logo.svg` (light lettering) and optionally `logo-dark.svg` (dark lettering) into `video-kit/assets/`.** The render script picks them up automatically for OutroCTA.

## Checks

- `npm run typecheck`: TypeScript.
- Loops: the first and last frames of CtaSticker and FollowBug are pixel-identical when rendered losslessly. In the webm/mov there may be tiny compression differences.
- `out/` is git-ignored; rerun `npm run render:all` to regenerate the files.
- Fonts: Schibsted Grotesk and Geist are bundled in `public/fonts` under the SIL Open Font License.
