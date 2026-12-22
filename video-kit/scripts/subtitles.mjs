const toMs = (stamp) => {
  const match = stamp.trim().match(/(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/);
  if (!match) return null;
  const [, hours = "0", minutes, secs, fraction] = match;
  return ((Number(hours) * 60 + Number(minutes)) * 60 + Number(secs)) * 1000 + Number(fraction.padEnd(3, "0"));
};

const cleanLine = (line) =>
  line
    .replace(/<[^>]+>/g, "")
    .replace(/\{[^}]+\}/g, "")
    .replace(/^-\s*/, "")
    .trim();

export const parseSubtitles = (text) => {
  const cues = [];
  const blocks = text.replace(/\r/g, "").replace(/^WEBVTT[^\n]*\n/, "").split(/\n{2,}/);
  for (const block of blocks) {
    const lines = block.split("\n").filter(Boolean);
    const timingIndex = lines.findIndex((line) => line.includes("-->"));
    if (timingIndex < 0) continue;
    const [from, to] = lines[timingIndex].split("-->");
    const startMs = toMs(from);
    const endMs = toMs(to.split(/\s+/).filter(Boolean)[0] ?? "");
    const words = lines.slice(timingIndex + 1).map(cleanLine).join(" ").split(/\s+/).filter(Boolean);
    if (startMs === null || endMs === null || endMs <= startMs || !words.length) continue;
    cues.push({ startMs, endMs, words });
  }
  return cues;
};

export const subtitlesToWords = (text) => {
  const result = [];
  for (const cue of parseSubtitles(text)) {
    const weights = cue.words.map((word) => Math.max(2, word.replace(/[^\p{L}\p{N}]/gu, "").length) + 1);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let at = cue.startMs;
    cue.words.forEach((word, index) => {
      const length = ((cue.endMs - cue.startMs) * weights[index]) / total;
      result.push({
        text: `${result.length ? " " : ""}${word}`,
        startMs: Math.round(at),
        endMs: Math.round(at + length),
        timestampMs: Math.round(at + length / 2),
        confidence: null,
      });
      at += length;
    });
  }
  return result;
};
