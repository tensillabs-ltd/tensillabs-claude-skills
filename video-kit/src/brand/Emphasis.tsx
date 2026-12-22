import type { CSSProperties } from "react";

export const splitEmphasis = (text: string) =>
  text.split(/(\*[^*]+\*)/g).filter(Boolean).map((part) =>
    part.startsWith("*") && part.endsWith("*")
      ? { text: part.slice(1, -1), emphasis: true }
      : { text: part, emphasis: false },
  );

export const stripEmphasis = (text: string) => text.replace(/\*/g, "");

export const Emphasis = ({ text, color, style }: { text: string; color: string; style?: CSSProperties }) => (
  <>
    {splitEmphasis(text).map((part, index) =>
      part.emphasis ? (
        <span key={index} style={{ color, ...style }}>
          {part.text}
        </span>
      ) : (
        <span key={index}>{part.text}</span>
      ),
    )}
  </>
);
