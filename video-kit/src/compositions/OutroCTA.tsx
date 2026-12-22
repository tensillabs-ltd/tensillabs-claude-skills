import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { Emphasis } from "../brand/Emphasis";
import { ensureBrandFonts } from "../brand/fonts";
import { Logo, defaultLogoFile } from "../brand/Logo";
import { enter, seconds } from "../brand/motion";
import { safeInsets, safeWidth } from "../brand/position";
import { brand, fonts, frame as reel, signatureGradient } from "../brand/tokens";

export const outroSchema = z.object({
  headline: z.string(),
  url: z.string(),
  offer: z.string(),
  handle: z.string(),
  theme: z.enum(["night", "ink", "paper"]),
  durationSeconds: z.number().min(2).max(15),
  logoFile: z.string(),
  logoFileOnLight: z.string(),
  colors: z.object({
    background: zColor().optional(),
    text: zColor().optional(),
    muted: zColor().optional(),
    accent: zColor().optional(),
    offerBackground: zColor().optional(),
    offerText: zColor().optional(),
  }),
});

export type OutroProps = z.infer<typeof outroSchema>;

export const outroDefaults: OutroProps = {
  headline: "Your whole team, in *one workspace*.",
  url: "tensillabs.com",
  offer: "14-day free trial",
  handle: "@tensillabserp",
  theme: "night",
  durationSeconds: 4,
  logoFile: defaultLogoFile,
  logoFileOnLight: "assets/logo-dark.png",
  colors: {},
};

export const calculateOutroMetadata: CalculateMetadataFunction<OutroProps> = ({ props }) => ({
  durationInFrames: seconds(props.durationSeconds, reel.fps),
});

const themes = {
  night: { background: brand.night, text: brand.white, muted: brand.ink[300], accent: brand.orange[400], grid: "rgba(255,255,255,0.045)", onDark: true },
  ink: { background: brand.ink[950], text: brand.white, muted: brand.ink[300], accent: brand.orange[400], grid: "rgba(255,255,255,0.045)", onDark: true },
  paper: { background: brand.paper, text: brand.ink[950], muted: brand.ink[600], accent: brand.orange[600], grid: "rgba(10,15,28,0.05)", onDark: false },
} as const;

const Rise = ({ at, children }: { at: number; children: ReactNode }) => {
  const progress = enter(useCurrentFrame(), at, 18);
  return (
    <div style={{ opacity: progress, transform: `translateY(${interpolate(progress, [0, 1], [24, 0])}px)` }}>
      {children}
    </div>
  );
};

export const OutroCTA = (props: OutroProps) => {
  ensureBrandFonts();
  const frameNow = useCurrentFrame();
  const base = themes[props.theme];
  const colors = {
    background: props.colors.background ?? base.background,
    text: props.colors.text ?? base.text,
    muted: props.colors.muted ?? base.muted,
    accent: props.colors.accent ?? base.accent,
    offerBackground: props.colors.offerBackground ?? brand.orange[500],
    offerText: props.colors.offerText ?? brand.ink[950],
  };
  const glow = enter(frameNow, 0, 30);
  const rule = enter(frameNow, 6, 26);
  const logoSweep = enter(frameNow, 0, 22);

  return (
    <AbsoluteFill style={{ backgroundColor: colors.background, fontFamily: fonts.body, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${base.grid} 1px, transparent 1px), linear-gradient(90deg, ${base.grid} 1px, transparent 1px)`,
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse 85% 60% at 40% 50%, black 30%, transparent 80%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1200,
          height: 1200,
          left: -200,
          top: 380,
          borderRadius: "50%",
          opacity: 0.36 * glow,
          filter: "blur(150px)",
          background: `radial-gradient(circle at 30% 40%, ${brand.mark.teal}, transparent 55%), radial-gradient(circle at 72% 62%, ${brand.mark.orange}, transparent 52%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: safeInsets.left + 8,
          width: safeWidth - 8,
          top: safeInsets.top,
          bottom: safeInsets.bottom,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
        }}
      >
        <div
          style={{
            opacity: logoSweep,
            transform: `translateY(${interpolate(logoSweep, [0, 1], [20, 0])}px)`,
            clipPath: `inset(-10% ${(1 - logoSweep) * 100}% -10% 0)`,
          }}
        >
          <Logo file={base.onDark ? props.logoFile : props.logoFileOnLight} height={84} />
        </div>
        <div style={{ height: 88 }} />
        <Rise at={12}>
          <div
            style={{
              fontFamily: fonts.display,
              fontWeight: 800,
              fontSize: 88,
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              color: colors.text,
            }}
          >
            <Emphasis text={props.headline} color={colors.accent} />
          </div>
        </Rise>
        <div style={{ height: 80 }} />
        <Rise at={22}>
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 64, letterSpacing: "-0.02em", color: colors.text }}>
            {props.url}
          </div>
        </Rise>
        <div style={{ height: 30 }} />
        <Rise at={28}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "22px 40px",
              borderRadius: 999,
              background: colors.offerBackground,
              color: colors.offerText,
              fontWeight: 600,
              fontSize: 42,
              boxShadow: "0 8px 24px -4px rgb(249 115 22 / 0.35)",
            }}
          >
            {props.offer}
          </div>
        </Rise>
        <div style={{ height: 40 }} />
        <Rise at={34}>
          <div style={{ fontWeight: 500, fontSize: 42, color: colors.muted }}>{props.handle}</div>
        </Rise>
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 10, width: `${rule * 100}%`, background: signatureGradient }} />
    </AbsoluteFill>
  );
};
