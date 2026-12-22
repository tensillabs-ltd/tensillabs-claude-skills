import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { subtitlesToWords } from "./subtitles.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FPS = 30;
const LEAD_IN_SECONDS = 0.12;
const TAIL_SECONDS = 0.5;
const ENDCARD_SECONDS = 3.5;
const DEFAULT_SCENE_SECONDS = 3;
const SOUND_FOR_TRANSITION = { slide: "whoosh", wipe: "whoosh", zoom: "whoosh", fade: "none", cut: "none" };
const DEFAULT_ROLES = {
  whoosh: "whoosh-soft-short-pixabay-230554.wav",
  tick: "pop-soft-pixabay-433612.wav",
  pop: "pop-ui-game-pixabay-433611.wav",
  riser: "riser-power-up-pixabay-230548.wav",
};
const MUSIC_UNDER_VOICE_DB = 20;
const MUSIC_IN_PAUSES_DB = 12;
const MUSIC_WITHOUT_VOICE_LUFS = -20;

const usage = `Usage: npm run video -- <project folder> [--draft] [--no-stills]
  The folder holds video.json plus its media (voice, music, images, B-roll).
  --draft     render at half size, fast, for checking timing
  --no-stills skip the review frames`;

const args = process.argv.slice(2);
const projectDir = args.find((value) => !value.startsWith("--"));
if (!projectDir || !existsSync(path.join(projectDir, "video.json"))) {
  console.error(usage);
  process.exit(1);
}
const draft = args.includes("--draft");
const stills = !args.includes("--no-stills");

const slug = path.basename(path.resolve(projectDir)).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
const spec = JSON.parse(readFileSync(path.join(projectDir, "video.json"), "utf8"));
const served = path.join(root, "public", "projects", slug);
rmSync(served, { recursive: true, force: true });
mkdirSync(served, { recursive: true });
cpSync(projectDir, served, { recursive: true, filter: (source) => !source.includes(`${path.sep}out`) });
const asset = (file) => (file ? `projects/${slug}/${file}` : null);

const seconds = (value) => Math.round(value * FPS);
const probeSeconds = (file) =>
  Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file])
      .toString()
      .trim(),
  );

let words = [];
let voiceSeconds = 0;
if (spec.voiceover) {
  const voicePath = path.join(projectDir, spec.voiceover);
  if (!existsSync(voicePath)) throw new Error(`Voice-over not found: ${voicePath}`);
  voiceSeconds = probeSeconds(voicePath);
  const wordsPath = path.join(projectDir, spec.words ?? "words.json");
  const subtitlesPath = spec.subtitles ? path.join(projectDir, spec.subtitles) : null;
  if (subtitlesPath && !existsSync(wordsPath)) {
    if (!existsSync(subtitlesPath)) throw new Error(`Subtitles not found: ${subtitlesPath}`);
    const fromSubtitles = subtitlesToWords(readFileSync(subtitlesPath, "utf8"));
    if (!fromSubtitles.length) throw new Error(`No timed lines found in ${spec.subtitles}`);
    writeFileSync(wordsPath, `${JSON.stringify(fromSubtitles, null, 2)}\n`);
    console.log(`Timings from ${spec.subtitles}: ${fromSubtitles.length} words (spread across each caption line)`);
  }
  if (!existsSync(wordsPath)) {
    console.log("No word timings yet, running Whisper…");
    execFileSync("node", [path.join(root, "scripts", "timings.mjs"), voicePath, "--out", wordsPath], { stdio: "inherit" });
  }
  words = JSON.parse(readFileSync(wordsPath, "utf8"));
}

const NUMBER_WORDS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
  nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
};
const normalise = (text) =>
  text
    .toLowerCase()
    .replace(/\b[a-z]+\b/g, (word) => (word in NUMBER_WORDS ? String(NUMBER_WORDS[word]) : word))
    .replace(/[^a-z0-9₦]+/g, "");
const stream = [];
words.forEach((word) => {
  for (const char of normalise(word.text)) stream.push({ char, startMs: word.startMs });
});
const streamText = stream.map((entry) => entry.char).join("");

const findCue = (cue, afterMs) => {
  const needle = normalise(cue);
  if (!needle) return null;
  let from = stream.findIndex((entry) => entry.startMs >= afterMs);
  if (from < 0) from = 0;
  const index = streamText.indexOf(needle, from);
  if (index < 0) return null;
  return stream[index].startMs / 1000;
};

const problems = [];
const placed = [];
let cursor = 0;
spec.scenes.forEach((scene, index) => {
  let start;
  if (typeof scene.start === "number") start = scene.start;
  else if (scene.cue) {
    const found = findCue(scene.cue, cursor * 1000);
    if (found === null) {
      problems.push(`Scene ${index + 1}: cue "${scene.cue}" was not heard in the voice-over`);
      start = cursor + (placed.length ? DEFAULT_SCENE_SECONDS : 0);
    } else start = Math.max(0, found - LEAD_IN_SECONDS);
  } else if (scene.type === "endcard" && voiceSeconds) start = Math.max(cursor + 0.5, voiceSeconds + 0.2);
  else start = index === 0 ? 0 : cursor + (placed[placed.length - 1]?.seconds ?? DEFAULT_SCENE_SECONDS);
  if (index === 0) start = 0;
  if (start < cursor) {
    problems.push(`Scene ${index + 1} starts before scene ${index}; check its cue`);
    start = cursor + 0.5;
  }
  const itemFrames = (scene.items ?? []).map((item, itemIndex) => {
    const at = typeof item.at === "number" ? item.at : item.cue ? findCue(item.cue, start * 1000) : null;
    if (item.cue && at === null) problems.push(`Scene ${index + 1}, item ${itemIndex + 1}: cue "${item.cue}" not heard`);
    return at === null ? 8 + itemIndex * 10 : Math.max(0, seconds(at - start - LEAD_IN_SECONDS));
  });
  placed.push({ scene, start, seconds: scene.seconds, itemFrames });
  cursor = start;
});

const last = placed[placed.length - 1];
const contentEnd = Math.max(voiceSeconds + TAIL_SECONDS, last.start + (last.seconds ?? (last.scene.type === "endcard" ? ENDCARD_SECONDS : DEFAULT_SCENE_SECONDS)));
const totalSeconds = last.scene.type === "endcard" ? Math.max(contentEnd, last.start + (last.seconds ?? ENDCARD_SECONDS)) : contentEnd;
const durationInFrames = seconds(totalSeconds);

const resolvedScenes = placed.map((entry, index) => {
  const next = placed[index + 1];
  const from = seconds(entry.start);
  const until = next ? seconds(next.start) : durationInFrames;
  const scene = { transition: "slide", ...entry.scene };
  if (scene.type === "endcard") {
    scene.offer ??= "14-day free trial, no card needed";
    scene.url ??= "tensillabs.com";
    scene.handle ??= "@tensillabserp";
  }
  if (scene.type === "image") scene.frame ??= "card";
  if (scene.type === "video") {
    scene.dim ??= 0.35;
    scene.trimStart ??= 0;
  }
  if (scene.src) scene.src = asset(scene.src);
  return { scene, from, durationInFrames: Math.max(1, until - from), itemFrames: entry.itemFrames };
});

const catalogue = JSON.parse(readFileSync(path.join(root, "sound-library.json"), "utf8"));
const libraryDir = [
  spec.library && path.resolve(projectDir, spec.library.replace(/^~(?=\/)/, os.homedir())),
  process.env.TENSILLABS_SOUND_LIBRARY,
  path.join(os.homedir(), "tensillabs-sound-library"),
  path.join(os.homedir(), "Downloads", "tensillabs-sound-library"),
].find((dir) => dir && existsSync(dir));
const catalogueEntry = (name) => [...catalogue.sfx, ...catalogue.music].find((entry) => path.basename(entry.file) === name);
const usedSounds = new Map();
const soundFile = (name) => {
  if (!name) return null;
  if (existsSync(path.join(projectDir, name))) return { src: asset(name), entry: catalogueEntry(path.basename(name)), file: path.join(projectDir, name) };
  const entry = catalogueEntry(name);
  if (!entry || !libraryDir || !existsSync(path.join(libraryDir, entry.file))) return null;
  if (!usedSounds.has(name)) {
    mkdirSync(path.join(served, "_library"), { recursive: true });
    cpSync(path.join(libraryDir, entry.file), path.join(served, "_library", name));
    usedSounds.set(name, path.join(libraryDir, entry.file));
  }
  return { src: asset(`_library/${name}`), entry, file: usedSounds.get(name) };
};
const roles = { ...DEFAULT_ROLES, ...Object.fromEntries(Object.entries(spec.sfx ?? {}).filter(([key]) => key in DEFAULT_ROLES)) };
const roleSound = (role) => {
  const found = soundFile(roles[role] ?? role);
  if (!found) problems.push(`Sound "${roles[role] ?? role}" not found in the project folder or the sound library${libraryDir ? "" : " (no sound library on this computer: download it from Drive, Brand Assets > Sound library)"}`);
  return found;
};

const sfxVolume = Math.min(spec.sfx?.volume ?? 0.16, 0.4);
const sounds = [];
const addSound = (found, cutFrame, volume, align = "hit") => {
  if (!found) return;
  const lead = align === "end" ? seconds(found.entry?.seconds ?? 1) : align === "hit" ? seconds((found.entry?.hitMs ?? 0) / 1000) : 0;
  sounds.push({ src: found.src, from: Math.max(0, cutFrame - lead), volume });
};
if (spec.sfx?.transitions !== false) {
  resolvedScenes.forEach((resolved, index) => {
    if (index === 0) return;
    const kind = resolved.scene.sound ?? (resolved.scene.type === "endcard" ? "riser" : SOUND_FOR_TRANSITION[resolved.scene.transition ?? "slide"]);
    if (!kind || kind === "none") return;
    addSound(roleSound(kind), resolved.from, kind === "riser" ? sfxVolume * 0.7 : sfxVolume, kind === "riser" ? "end" : "hit");
    if (resolved.scene.type === "list" && spec.sfx?.listTicks !== false) {
      const tick = roleSound("tick");
      resolved.itemFrames.forEach((frame) => addSound(tick, resolved.from + frame, sfxVolume * 0.6));
    }
  });
}
for (const extra of spec.sounds ?? []) {
  const at = typeof extra.at === "number" ? extra.at : extra.cue ? findCue(extra.cue, 0) : null;
  if (at === null) {
    problems.push(`Sound ${extra.src}: no time or cue found`);
    continue;
  }
  addSound(roleSound(extra.src), seconds(at), Math.min(extra.volume ?? sfxVolume, 0.4), extra.align ?? "hit");
}

const loudness = (file) => {
  const report = spawnSync("ffmpeg", ["-nostdin", "-hide_banner", "-nostats", "-i", file, "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8" }).stderr ?? "";
  const match = [...report.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  return match ? Number(match[1]) : null;
};
const toGain = (db) => Math.min(1, 10 ** (db / 20));
let music = null;
if (spec.music) {
  const found = soundFile(spec.music.src);
  if (!found) problems.push(`Music "${spec.music.src}" not found in the project folder or the sound library`);
  else {
    const musicLufs = loudness(found.file);
    const voiceLufs = spec.voiceover ? loudness(path.join(projectDir, spec.voiceover)) : null;
    const under = spec.music.underVoiceDb ?? MUSIC_UNDER_VOICE_DB;
    const pauses = spec.music.inPausesDb ?? MUSIC_IN_PAUSES_DB;
    const pauseTarget = voiceLufs === null ? MUSIC_WITHOUT_VOICE_LUFS : voiceLufs - pauses;
    const speechTarget = voiceLufs === null ? MUSIC_WITHOUT_VOICE_LUFS : voiceLufs - under;
    if (musicLufs === null) problems.push(`Music "${spec.music.src}": could not measure its loudness`);
    music = musicLufs === null ? null : { src: found.src, volume: toGain(pauseTarget - musicLufs), duckTo: toGain(speechTarget - musicLufs) };
    if (music) console.log(`Music ${path.basename(found.file)}: ${musicLufs} LUFS, set ${pauses} dB under the voice in pauses and ${under} dB under while speaking`);
  }
}

const props = {
  theme: spec.theme ?? "night",
  durationInFrames,
  voiceover: asset(spec.voiceover),
  words,
  captions: {
    show: spec.captions?.show ?? words.length > 0,
    position: spec.captions?.position ?? "bottom",
    combineWithinMs: spec.captions?.combineWithinMs ?? 1200,
  },
  music,
  sounds,
  scenes: resolvedScenes,
  followBug: spec.followBug ?? false,
};

const outDir = path.join(projectDir, "out");
mkdirSync(outDir, { recursive: true });
writeFileSync(path.join(outDir, "props.json"), `${JSON.stringify(props, null, 2)}\n`);

console.log(`\n${slug}: ${totalSeconds.toFixed(1)} s, ${resolvedScenes.length} scenes, ${words.length} words, ${sounds.length} sounds`);
resolvedScenes.forEach((resolved, index) =>
  console.log(`  ${String(index + 1).padStart(2)}. ${(resolved.from / FPS).toFixed(2).padStart(6)} s  ${resolved.scene.type}${resolved.scene.cue ? `  ← "${resolved.scene.cue}"` : ""}`),
);
if (problems.length) {
  console.log("\nCheck these:");
  problems.forEach((problem) => console.log(`  - ${problem}`));
}

const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts"), publicDir: path.join(root, "public") });
const composition = await selectComposition({ serveUrl, id: "Video", inputProps: props });

if (stills) {
  const framesDir = path.join(outDir, "frames");
  rmSync(framesDir, { recursive: true, force: true });
  mkdirSync(framesDir, { recursive: true });
  for (const [index, resolved] of resolvedScenes.entries()) {
    const at = Math.min(resolved.from + Math.min(resolved.durationInFrames - 1, 40), durationInFrames - 1);
    await renderStill({
      serveUrl,
      composition,
      inputProps: props,
      frame: at,
      output: path.join(framesDir, `${String(index + 1).padStart(2, "0")}-${resolved.scene.type}.png`),
      scale: 0.5,
    });
  }
  console.log(`\nReview frames: ${path.relative(process.cwd(), framesDir)}`);
}

const raw = path.join(outDir, `${slug}-raw.mp4`);
let shown = -1;
await renderMedia({
  serveUrl,
  composition,
  inputProps: props,
  codec: "h264",
  crf: draft ? 28 : 18,
  pixelFormat: "yuv420p",
  imageFormat: "jpeg",
  jpegQuality: draft ? 70 : 92,
  scale: draft ? 0.5 : 1,
  audioCodec: "aac",
  audioBitrate: "192k",
  outputLocation: raw,
  concurrency: 4,
  onProgress: ({ progress }) => {
    const percent = Math.floor(progress * 10) * 10;
    if (percent !== shown) {
      shown = percent;
      process.stdout.write(`\rRendering ${percent}%`);
    }
  },
});
process.stdout.write("\n");

const final = path.join(outDir, `${slug}${draft ? "-draft" : ""}.mp4`);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", final]);
rmSync(raw, { force: true });
console.log(`Done: ${path.relative(process.cwd(), final)}`);
execFileSync("node", [path.join(root, "scripts", "check-audio.mjs"), final], { stdio: "inherit" });
