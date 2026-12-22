import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { downloadWhisperModel, installWhisperCpp, toCaptions, transcribe } from "@remotion/install-whisper-cpp";

const WHISPER_VERSION = "1.5.5";
const usage = "Usage: npm run timings -- <audio file> [--model base.en|small.en|medium.en] [--out words.json] [--fix \"wrong words=Right Words\"]";

const args = process.argv.slice(2);
const audio = args.find((value, index) => !value.startsWith("--") && !args[index - 1]?.startsWith("--"));
if (!audio || !existsSync(audio)) {
  console.error(usage);
  process.exit(1);
}
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
const model = option("--model", "base.en");
const out = path.resolve(option("--out", path.join(path.dirname(audio), "words.json")));

const cache = path.join(process.env.XDG_CACHE_HOME ?? path.join(os.homedir(), ".cache"), "tensillabs-whisper");
mkdirSync(cache, { recursive: true });
const whisperPath = path.join(cache, `whisper.cpp-${WHISPER_VERSION}`);

await installWhisperCpp({ to: whisperPath, version: WHISPER_VERSION, printOutput: false });
await downloadWhisperModel({ model, folder: whisperPath, printOutput: false });

const wav = path.join(os.tmpdir(), `timings-${process.pid}.wav`);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", audio, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wav]);

const output = await transcribe({
  inputPath: wav,
  whisperPath,
  whisperCppVersion: WHISPER_VERSION,
  model,
  tokenLevelTimestamps: true,
  printOutput: false,
});
const { captions } = toCaptions({ whisperCppOutput: output });
const BRAND_FIXES = [
  [/\bintens[a-z]*\s*labs?\b/gi, "in TensilLabs"],
  [/\btens[a-z]*\s*labs?\b/gi, "TensilLabs"],
  [/\btensil\s*ai\b/gi, "Tensil AI"],
];
const extraFixes = args
  .flatMap((value, index) => (value === "--fix" ? [args[index + 1]] : []))
  .map((pair) => {
    const [wrong, right] = pair.split("=");
    return [new RegExp(`\\b${wrong.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), right];
  });

const applyFixes = (tokens, fixes) => {
  let list = tokens.map((token) => ({ ...token }));
  for (const [pattern, replacement] of fixes) {
    let changed = true;
    while (changed) {
      changed = false;
      const text = list.map((token) => token.text).join("");
      pattern.lastIndex = 0;
      let match;
      while ((match = pattern.exec(text))) {
        if (match[0].trim() === replacement) continue;
        let offset = 0;
        const starts = list.map((token) => {
          const at = offset;
          offset += token.text.length;
          return at;
        });
        const first = starts.findLastIndex((at) => at <= match.index);
        const end = match.index + match[0].length;
        const lastIndex = starts.findLastIndex((at) => at < end);
        const lead = list[first].text.slice(0, match.index - starts[first]);
        const tail = list[lastIndex].text.slice(end - starts[lastIndex]);
        const merged = { ...list[first], text: `${lead}${replacement}${tail}`, endMs: list[lastIndex].endMs };
        list = [...list.slice(0, first), merged, ...list.slice(lastIndex + 1)];
        changed = true;
        break;
      }
    }
  }
  return list;
};

const words = applyFixes(
  captions.filter((caption) => caption.text.trim().length > 0),
  [...BRAND_FIXES, ...extraFixes],
);
writeFileSync(out, `${JSON.stringify(words, null, 2)}\n`);
console.log(`${words.length} words → ${path.relative(process.cwd(), out)}`);
console.log(words.map((word) => word.text).join("").trim());
