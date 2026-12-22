import { useMemo } from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { enter } from "../brand/motion";
import { brand, fonts } from "../brand/tokens";
import type { Word } from "./schema";

type Token = { text: string; fromMs: number; toMs: number };
type CaptionPage = { startMs: number; durationMs: number; tokens: Token[] };

const MAX_CHARS = 26;
const GAP_MS = 450;

export const toPages = (words: Word[], maxMs: number): CaptionPage[] => {
  const pages: CaptionPage[] = [];
  let current: Token[] = [];
  const flush = () => {
    if (!current.length) return;
    const startMs = current[0].fromMs;
    pages.push({ startMs, durationMs: current[current.length - 1].toMs - startMs, tokens: current });
    current = [];
  };
  words.forEach((word, index) => {
    const token = { text: word.text, fromMs: word.startMs, toMs: word.endMs };
    const previous = words[index - 1];
    const length = current.map((item) => item.text).join("").trim().length + word.text.length;
    const sentenceEnded = previous ? /[.!?]["')]?$/.test(previous.text.trim()) : false;
    const paused = previous ? word.startMs - previous.endMs > GAP_MS : false;
    const tooLong = current.length > 0 && (length > MAX_CHARS || word.endMs - current[0].fromMs > maxMs);
    if (current.length && (sentenceEnded || paused || tooLong)) flush();
    current.push(current.length ? token : { ...token, text: token.text.trimStart() });
  });
  flush();
  return pages;
};

const Page = ({ page, position }: { page: CaptionPage; position: "bottom" | "middle" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = page.startMs + (frame / fps) * 1000;
  const pop = enter(frame, 0, 6);
  return (
    <AbsoluteFill
      style={{
        justifyContent: position === "bottom" ? "flex-end" : "center",
        alignItems: "flex-start",
        paddingLeft: 72,
        paddingBottom: position === "bottom" ? 1920 - 1416 : 0,
      }}
    >
      <div
        style={{
          maxWidth: 760,
          padding: "18px 26px",
          borderRadius: 24,
          background: "rgba(10,15,28,0.82)",
          border: "2px solid rgba(255,255,255,0.10)",
          fontFamily: fonts.display,
          fontWeight: 800,
          fontSize: 58,
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
          color: brand.white,
          opacity: pop,
          transform: `translateY(${interpolate(pop, [0, 1], [14, 0])}px)`,
          whiteSpace: "pre-wrap",
        }}
      >
        {page.tokens.map((token) => {
          const active = token.fromMs <= nowMs && token.toMs > nowMs;
          return (
            <span key={token.fromMs} style={{ color: active ? brand.orange[400] : brand.white }}>
              {token.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Captions = ({
  words,
  combineWithinMs,
  position,
}: {
  words: Word[];
  combineWithinMs: number;
  position: "bottom" | "middle";
}) => {
  const { fps } = useVideoConfig();
  const pages = useMemo(
    () => toPages(words, Math.max(combineWithinMs, 1600)),
    [words, combineWithinMs],
  );
  return (
    <AbsoluteFill>
      {pages.map((page, index) => {
        const next = pages[index + 1];
        const from = Math.round((page.startMs / 1000) * fps);
        const endMs = next ? Math.min(next.startMs, page.startMs + page.durationMs) : page.startMs + page.durationMs;
        const duration = Math.max(1, Math.round((endMs / 1000) * fps) - from);
        return (
          <Sequence key={index} from={from} durationInFrames={duration} layout="none">
            <Page page={page} position={position} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
