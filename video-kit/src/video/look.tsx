import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { brand, fonts, signatureGradient } from "../brand/tokens";
import { easeOut, enter } from "../brand/motion";
import type { Theme, Transition } from "./schema";

export type Palette = {
  background: string;
  text: string;
  muted: string;
  accent: string;
  card: string;
  border: string;
  glowA: string;
  glowB: string;
  onDark: boolean;
};

export const palettes: Record<Theme, Palette> = {
  night: {
    background: brand.night,
    text: brand.white,
    muted: brand.ink[300],
    accent: brand.orange[400],
    card: "rgba(255,255,255,0.06)",
    border: "rgba(255,255,255,0.12)",
    glowA: "rgba(249,115,22,0.22)",
    glowB: "rgba(184,54,204,0.16)",
    onDark: true,
  },
  ink: {
    background: brand.ink[950],
    text: brand.white,
    muted: brand.ink[300],
    accent: brand.orange[400],
    card: "rgba(255,255,255,0.06)",
    border: "rgba(255,255,255,0.12)",
    glowA: "rgba(21,157,197,0.20)",
    glowB: "rgba(249,115,22,0.16)",
    onDark: true,
  },
  paper: {
    background: brand.paper,
    text: brand.ink[950],
    muted: brand.ink[600],
    accent: brand.orange[700],
    card: brand.white,
    border: "rgba(10,15,28,0.10)",
    glowA: "rgba(249,115,22,0.14)",
    glowB: "rgba(21,157,197,0.10)",
    onDark: false,
  },
  orange: {
    background: brand.orange[500],
    text: brand.ink[950],
    muted: brand.orange[950],
    accent: brand.white,
    card: "rgba(255,255,255,0.22)",
    border: "rgba(10,15,28,0.14)",
    glowA: "rgba(255,255,255,0.22)",
    glowB: "rgba(250,97,39,0.5)",
    onDark: false,
  },
};

const grain =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.06 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

export const Backdrop = ({ palette, children }: { palette: Palette; children: ReactNode }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 70) * 60;
  const driftB = Math.cos(frame / 90) * 70;
  return (
    <AbsoluteFill style={{ background: palette.background, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          left: -380 + drift,
          top: -260,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${palette.glowA} 0%, transparent 65%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1200,
          height: 1200,
          right: -520 + driftB,
          bottom: -300,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${palette.glowB} 0%, transparent 65%)`,
        }}
      />
      <AbsoluteFill style={{ backgroundImage: grain, opacity: palette.onDark ? 1 : 0.6 }} />
      {children}
    </AbsoluteFill>
  );
};

export const GradientRule = ({ width, progress }: { width: number; progress: number }) => (
  <div style={{ width: width * progress, height: 8, borderRadius: 8, background: signatureGradient }} />
);

export const transitionStyle = (transition: Transition, frame: number, length = 12): CSSProperties => {
  if (transition === "cut") return {};
  const progress = enter(frame, 0, length);
  if (transition === "fade") return { opacity: progress };
  if (transition === "slide") {
    return { opacity: Math.min(1, progress * 1.6), transform: `translateY(${interpolate(progress, [0, 1], [120, 0])}px)` };
  }
  if (transition === "zoom") {
    return { opacity: progress, transform: `scale(${interpolate(progress, [0, 1], [1.12, 1])})` };
  }
  const inset = interpolate(frame, [0, length], [100, 0], { easing: easeOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { clipPath: `inset(0 0 0 ${inset}%)` };
};

export const Rise = ({ at, children, distance = 36, length = 16 }: { at: number; children: ReactNode; distance?: number; length?: number }) => {
  const progress = enter(useCurrentFrame(), at, length);
  return (
    <div style={{ opacity: progress, transform: `translateY(${interpolate(progress, [0, 1], [distance, 0])}px)` }}>
      {children}
    </div>
  );
};

export const displayText = (size: number, color: string): CSSProperties => ({
  fontFamily: fonts.display,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 1.04,
  letterSpacing: "-0.03em",
  color,
  textWrap: "balance",
});

export const bodyText = (size: number, color: string): CSSProperties => ({
  fontFamily: fonts.body,
  fontWeight: 500,
  fontSize: size,
  lineHeight: 1.3,
  color,
});
