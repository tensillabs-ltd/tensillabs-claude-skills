import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { z } from "zod";
import { colorsSchema, resolveColors } from "../brand/colors";
import { ensureBrandFonts } from "../brand/fonts";
import { Mark, defaultMarkFile } from "../brand/Logo";
import { loopPhase, seconds } from "../brand/motion";
import { safeInsets } from "../brand/position";
import { fonts, frame as reel, legibleShadow, signatureGradient } from "../brand/tokens";

export const followBugSchema = z.object({
  handle: z.string(),
  corner: z.enum(["top-left", "top-right", "bottom-left", "bottom-right"]),
  opacity: z.number().min(0.1).max(1),
  surface: z.enum(["dark", "light"]),
  size: z.number().min(22).max(48),
  loopSeconds: z.number().min(1).max(60),
  showMark: z.boolean(),
  markFile: z.string(),
  colors: colorsSchema,
});

export type FollowBugProps = z.infer<typeof followBugSchema>;

export const followBugDefaults: FollowBugProps = {
  handle: "@tensillabserp",
  corner: "top-left",
  opacity: 0.9,
  surface: "dark",
  size: 32,
  loopSeconds: 6,
  showMark: true,
  markFile: defaultMarkFile,
  colors: {},
};

export const calculateFollowBugMetadata: CalculateMetadataFunction<FollowBugProps> = ({ props }) => ({
  durationInFrames: seconds(props.loopSeconds, reel.fps),
});

export const FollowBug = (props: FollowBugProps) => {
  ensureBrandFonts();
  const frameNow = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const sweep = (1 - Math.cos(loopPhase(frameNow, durationInFrames))) / 2;
  const colors = resolveColors(props.surface, props.colors);
  const [vertical, horizontal] = props.corner.split("-") as ["top" | "bottom", "left" | "right"];

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <div
        style={{
          position: "absolute",
          [vertical]: safeInsets[vertical],
          [horizontal]: safeInsets[horizontal],
          opacity: props.opacity,
          display: "inline-flex",
          alignItems: "center",
          gap: Math.round(props.size * 0.4),
          padding: `${Math.round(props.size * 0.34)}px ${Math.round(props.size * 0.6)}px ${Math.round(props.size * 0.34)}px ${Math.round(props.size * (props.showMark ? 0.34 : 0.6))}px`,
          borderRadius: 999,
          background: colors.backing,
          border: `1.5px solid ${colors.border}`,
          boxShadow: legibleShadow,
          overflow: "hidden",
          fontFamily: fonts.body,
          fontWeight: 600,
          fontSize: props.size,
          color: colors.text,
          textShadow: colors.textShadow,
          whiteSpace: "nowrap",
        }}
      >
        {props.showMark ? <Mark file={props.markFile} size={Math.round(props.size * 1.35)} /> : null}
        {props.handle}
        <span
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 3,
            background: signatureGradient,
            backgroundSize: "200% 100%",
            backgroundPosition: `${sweep * 100}% 0`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
