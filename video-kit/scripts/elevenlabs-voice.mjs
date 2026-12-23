import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The two TensilLabs brand voices. Never change these without Emeka's say-so.
export const VOICES = {
  male: { id: "TyAD2ntJFdDReoa55SLn", name: "Bill (Nigerian English, male)" },
  female: { id: "wcxHjmDxxWpJJnP7rNHh", name: "Lauren (American English, female)" },
};

const usage = `Usage: node scripts/elevenlabs-voice.mjs <script.txt> [--voice male|female] [--out voice.mp3] [--model eleven_multilingual_v2]
                                       [--stability 0.5] [--similarity 0.75] [--keep-tags]
  Makes the FINAL voice-over with ElevenLabs in one of the two brand voices (male = Bill, the default).
  Writes voice.mp3, words.json (exact word timings for the kit) and captions.srt (timing guide for
  scene changes, transitions and sound effects) next to the output.
  Needs ELEVENLABS_API_KEY in the environment. Never put the key in a file, the repo or a message.`;

// Words with timings in the kit's words.json shape, from ElevenLabs character alignment.
export const alignmentToWords = (alignment) => {
  const chars = alignment?.characters ?? [];
  const starts = alignment?.character_start_times_seconds ?? [];
  const ends = alignment?.character_end_times_seconds ?? [];
  const words = [];
  let current = null;
  chars.forEach((char, index) => {
    if (/\s/.test(char)) {
      if (current) words.push(current);
      current = null;
      return;
    }
    if (!current) current = { text: "", startMs: Math.round(starts[index] * 1000), endMs: 0 };
    current.text += char;
    current.endMs = Math.round(ends[index] * 1000);
  });
  if (current) words.push(current);
  return words.map((word, index) => ({
    text: `${index ? " " : ""}${word.text}`,
    startMs: word.startMs,
    endMs: Math.max(word.endMs, word.startMs + 1),
    timestampMs: Math.round((word.startMs + Math.max(word.endMs, word.startMs + 1)) / 2),
    confidence: null,
  }));
};

const stamp = (ms) => {
  const pad = (value, size = 2) => String(value).padStart(size, "0");
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms % 1000, 3)}`;
};

// Caption cues of up to six words, broken early after . ! ? : or a pause of 0.35 s or more.
export const wordsToSrt = (words, maxWords = 6) => {
  const cues = [];
  let cue = [];
  words.forEach((word, index) => {
    cue.push(word);
    const next = words[index + 1];
    const endsSentence = /[.!?:]["')\]]*$/.test(word.text.trim());
    const pause = next ? next.startMs - word.endMs >= 350 : true;
    if (cue.length >= maxWords || endsSentence || pause) {
      cues.push(cue);
      cue = [];
    }
  });
  if (cue.length) cues.push(cue);
  return `${cues
    .map((group, index) => `${index + 1}\n${stamp(group[0].startMs)} --> ${stamp(group[group.length - 1].endMs)}\n${group.map((w) => w.text.trim()).join(" ")}`)
    .join("\n\n")}\n`;
};

const main = async () => {
  const args = process.argv.slice(2);
  const option = (name, fallback) => {
    const index = args.indexOf(name);
    return index >= 0 ? args[index + 1] : fallback;
  };
  const scriptFile = args.find((value, index) => !value.startsWith("--") && !args[index - 1]?.startsWith("--"));
  if (!scriptFile || !existsSync(scriptFile)) {
    console.error(usage);
    process.exit(1);
  }
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) {
    console.error("ELEVENLABS_API_KEY is not set. Ask Emeka to set it (never paste it into chat or a file), or use the website route in the video skill.");
    process.exit(1);
  }
  const voice = VOICES[option("--voice", "male")];
  if (!voice) {
    console.error(`--voice must be "male" or "female".\n${usage}`);
    process.exit(1);
  }
  const out = path.resolve(option("--out", path.join(path.dirname(scriptFile), "voice.mp3")));
  const dir = path.dirname(out);
  let text = readFileSync(scriptFile, "utf8");
  if (!args.includes("--keep-tags")) text = text.replace(/\[[^\]]*\]/g, " ");
  text = text.replace(/\s+/g, " ").trim();

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice.id}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      text,
      model_id: option("--model", "eleven_multilingual_v2"),
      voice_settings: {
        stability: Number(option("--stability", "0.5")),
        similarity_boost: Number(option("--similarity", "0.75")),
      },
    }),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 400);
    console.error(`ElevenLabs answered ${response.status}: ${detail}`);
    if (response.status === 401 || response.status === 402 || response.status === 403) {
      console.error("Check the key and the plan: library voices through the API and commercial use need a paid plan (Starter or above).");
    }
    process.exit(1);
  }
  const data = await response.json();
  writeFileSync(out, Buffer.from(data.audio_base64, "base64"));
  const words = alignmentToWords(data.alignment ?? data.normalized_alignment);
  writeFileSync(path.join(dir, "words.json"), `${JSON.stringify(words, null, 2)}\n`);
  writeFileSync(path.join(dir, "captions.srt"), wordsToSrt(words));
  try {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", out, "-ac", "1", "-ar", "48000", path.join(dir, "voice.wav")]);
  } catch {
    console.warn("ffmpeg not found: kept the MP3 only.");
  }
  console.log(`${voice.name}: ${words.length} words, ${((words.at(-1)?.endMs ?? 0) / 1000).toFixed(1)} s`);
  console.log(`→ ${path.relative(process.cwd(), out)}, voice.wav, words.json, captions.srt in ${path.relative(process.cwd(), dir) || "."}`);
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
