import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const VOICE_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/alan/medium";
const VOICE = "en_GB-alan-medium";
const usage = `Usage: npm run draft-voice -- <script.txt> [--out voice.wav]
  Makes a DRAFT voice-over to time scenes and captions before the real voice exists.
  Never publish the draft voice: replace it with Emeka's recording or a Google Vids voice-over.`;

const args = process.argv.slice(2);
const scriptFile = args.find((value) => !value.startsWith("--"));
if (!scriptFile || !existsSync(scriptFile)) {
  console.error(usage);
  process.exit(1);
}
const outIndex = args.indexOf("--out");
const out = path.resolve(outIndex >= 0 ? args[outIndex + 1] : path.join(path.dirname(scriptFile), "voice.wav"));

const home = path.join(process.env.XDG_CACHE_HOME ?? path.join(os.homedir(), ".cache"), "tensillabs-piper");
const python = path.join(home, "bin", "python");
const voices = path.join(home, "voices");
if (!existsSync(python)) {
  execFileSync("python3", ["-m", "venv", home], { stdio: "inherit" });
  execFileSync(path.join(home, "bin", "pip"), ["install", "-q", "piper-tts"], { stdio: "inherit" });
}
mkdirSync(voices, { recursive: true });
for (const file of [`${VOICE}.onnx`, `${VOICE}.onnx.json`]) {
  const target = path.join(voices, file);
  if (!existsSync(target)) execFileSync("curl", ["-sSLf", "-o", target, `${VOICE_URL}/${file}`], { stdio: "inherit" });
}

const text = readFileSync(scriptFile, "utf8").replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
const raw = path.join(os.tmpdir(), `draft-voice-${process.pid}.wav`);
writeFileSync(`${raw}.txt`, text);
execFileSync(path.join(home, "bin", "piper"), ["--model", path.join(voices, `${VOICE}.onnx`), "--output_file", raw, "--sentence_silence", "0.25"], {
  input: text,
});
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-af", "apad=pad_dur=0.2", "-ar", "48000", out]);
console.log(`Draft voice → ${path.relative(process.cwd(), out)} (draft only, do not publish)`);
