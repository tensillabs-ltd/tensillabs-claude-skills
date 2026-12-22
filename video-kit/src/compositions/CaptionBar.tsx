import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { z } from "zod";
import { ensureBrandFonts } from "../brand/fonts";
import { enter, exit, seconds } from "../brand/motion";
import { colorsSchema, resolveColors } from "../brand/colors";
import { safeInsets, safeZone } from "../brand/position";
import { fonts, frame as reel, legibleShadow } from "../brand/tokens";
import { splitEmphasis } from "../brand/Emphasis";

const timedLineSchema = z.object({
  text: z.string(),
  startFrame: z.number().int().min(0),
  endFrame: z.number().int().min(1),
});

export const captionBarSchema = z.object({
  lines: z.array(z.union([z.string(), timedLineSchema])).min(1),
  secondsPerLine: z.number().positive(),
  highlight: z.enum(["word", "line", "none"]),
  surface: z.enum(["dark", "light"]),
  fontSize: z.number().min(36).max(84),
  raise: z.number().min(0).max(600),
  colors: colorsSchema,
});

export type CaptionBarProps = z.infer<typeof captionBarSchema>;

export const captionBarDefaults: CaptionBarProps = {
  lines: [
    "My team ran on *WhatsApp* and spreadsheets",
    "Leave, projects and chat were everywhere",
    "Now it all lives in *one workspace*",
    "Billed in Naira. Set up in minutes",
  ],
  secondsPerLine: 2.2,
  highlight: "word",
  surface: "dark",
  fontSize: 58,
  raise: 0,
  colors: {},
};

const MAX_LINES = 2;
const FADE = 7;

type TimedLine = z.infer<typeof timedLineSchema>;

export const timeLines = (lines: CaptionBarProps["lines"], perLine: number): TimedLine[] => {
  let cursor = 0;
  return lines.map((line) => {
    if (typeof line !== "string") {
      cursor = Math.max(cursor, line.endFrame);
      return line;
    }
    const timed = { text: line, startFrame: cursor, endFrame: cursor + perLine };
    cursor += perLine;
    return timed;
  });
};

export const calculateCaptionBarMetadata: CalculateMetadataFunction<CaptionBarProps> = ({ props }) => {
  const perLine = seconds(props.secondsPerLine, reel.fps);
  const timed = timeLines(props.lines, perLine);
  const end = Math.max(...timed.map((line) => line.endFrame));
  return { durationInFrames: Math.max(end, 1) };
};

type Word = { text: string; emphasis: boolean };

const toWords = (text: string): Word[] =>
  splitEmphasis(text).flatMap((part) =>
    part.text
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({ text: word, emphasis: part.emphasis })),
  );

const Line = ({ line, props }: { line: TimedLine; props: CaptionBarProps }) => {
  const frameNow = useCurrentFrame();
  const surface = resolveColors(props.surface, props.colors);
  const length = Math.max(1, line.endFrame - line.startFrame);
  const local = frameNow - line.startFrame;
  const inProgress = enter(local, 0, FADE);
  const outProgress = exit(local, length, FADE);
  const visibility = Math.min(inProgress, outProgress);
  const words = toWords(line.text);
  const speakWindow = length * 0.86;
  const activeIndex = Math.min(words.length - 1, Math.floor((local / speakWindow) * words.length));
  const charCount = words.reduce((sum, word) => sum + word.text.length + 1, 0);
  const size = charCount > 44 ? Math.round(props.fontSize * 0.86) : props.fontSize;
  const lineHeight = Math.round(size * 1.18);
  const padY = Math.round(size * 0.42);
  const bottom = safeInsets.bottom + props.raise;
  const maxBoxHeight = reel.height - bottom - safeZone.top;

  return (
    <div
      style={{
        position: "absolute",
        left: safeInsets.left,
        right: safeInsets.right,
        bottom,
        display: "flex",
        justifyContent: "center",
        opacity: visibility,
        transform: `translateY(${interpolate(inProgress, [0, 1], [22, 0])}px)`,
      }}
    >
      <div
        style={{
          maxHeight: Math.min(maxBoxHeight, lineHeight * MAX_LINES + padY * 2),
          overflow: "hidden",
          background: surface.backing,
          border: `1.5px solid ${surface.border}`,
          borderRadius: 28,
          padding: `${padY}px ${Math.round(size * 0.55)}px`,
          boxShadow: legibleShadow,
          textAlign: "center",
          fontFamily: fonts.display,
          fontWeight: 800,
          fontSize: size,
          lineHeight: `${lineHeight}px`,
          letterSpacing: "-0.015em",
          color: surface.text,
          textShadow: surface.textShadow,
        }}
      >
        {words.map((word, index) => {
          const isActive = props.highlight === "word" && index === activeIndex;
          const spoken = props.highlight !== "word" || index <= activeIndex;
          const pop = isActive ? enter(local, (index * speakWindow) / words.length, 4) : 1;
          return (
            <span key={index} style={{ display: "inline-block", whiteSpace: "pre" }}>
              <span
                style={{
                  display: "inline-block",
                  position: "relative",
                  padding: "0 0.12em",
                  margin: "0 -0.04em",
                  borderRadius: 12,
                  color: isActive ? surface.badgeText : word.emphasis ? surface.accent : surface.text,
                  background: isActive ? surface.badge : "transparent",
                  textShadow: isActive ? "none" : surface.textShadow,
                  opacity: spoken ? 1 : 0.72,
                  transform: `scale(${isActive ? interpolate(pop, [0, 1], [0.94, 1]) : 1})`,
                }}
              >
                {word.text}
              </span>
              {index < words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const CaptionBar = (props: CaptionBarProps) => {
  ensureBrandFonts();
  const { fps } = useVideoConfig();
  const frameNow = useCurrentFrame();
  const timed = timeLines(props.lines, seconds(props.secondsPerLine, fps));
  const current = timed.filter((line) => frameNow >= line.startFrame && frameNow < line.endFrame);

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      {current.map((line) => (
        <Line key={`${line.startFrame}-${line.text}`} line={line} props={props} />
      ))}
    </AbsoluteFill>
  );
};
