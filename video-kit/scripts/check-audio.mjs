import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const file = process.argv[2];
if (!file || !existsSync(file)) {
  console.error("Usage: npm run check-audio -- <video or audio file>");
  process.exit(1);
}

const result = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], {
  encoding: "utf8",
});
const log = result.stderr;
const summary = log.slice(log.lastIndexOf("Summary:"));
const number = (label) => {
  const match = summary.match(new RegExp(`${label}:\\s+(-?[\\d.]+|-inf)`));
  return match ? Number(match[1]) : Number.NaN;
};
const loudness = number("I");
const peak = number("Peak");

const verdicts = [];
if (Number.isNaN(loudness)) verdicts.push("No audio found.");
else {
  if (loudness > -12) verdicts.push(`Too loud overall (${loudness} LUFS). Aim for about -14.`);
  else if (loudness < -18) verdicts.push(`Too quiet overall (${loudness} LUFS). Aim for about -14.`);
  if (peak > -1) verdicts.push(`Peaks too high (${peak} dBFS). Keep them under -1.`);
}

console.log(`Loudness ${loudness} LUFS, true peak ${peak} dBFS (target -14 LUFS, peaks under -1 dBFS)`);
console.log(verdicts.length ? verdicts.map((verdict) => `  ! ${verdict}`).join("\n") : "  Audio level OK");
process.exit(verdicts.length && !Number.isNaN(loudness) ? 2 : 0);
