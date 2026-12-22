import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { z } from "zod";
import { colorsSchema, resolveColors } from "../brand/colors";
import { ensureBrandFonts } from "../brand/fonts";
import { loopPhase, seconds } from "../brand/motion";
import { placementStyle, positionSchema } from "../brand/position";
import { frame as reel } from "../brand/tokens";
import { Pill } from "./Pill";

export const ctaStickerSchema = z.object({
  text: z.string(),
  surface: z.enum(["dark", "light", "orange"]),
  position: positionSchema,
  offsetX: z.number(),
  offsetY: z.number(),
  size: z.number().min(28).max(80),
  loopSeconds: z.number().min(1).max(10),
  colors: colorsSchema,
});

export type CtaStickerProps = z.infer<typeof ctaStickerSchema>;

export const ctaStickerDefaults: CtaStickerProps = {
  text: "Link in bio",
  surface: "dark",
  position: "bottom-center",
  offsetX: 0,
  offsetY: 0,
  size: 46,
  loopSeconds: 3,
  colors: {},
};

export const calculateCtaStickerMetadata: CalculateMetadataFunction<CtaStickerProps> = ({ props }) => ({
  durationInFrames: seconds(props.loopSeconds, reel.fps),
});

const ArrowUp = ({ size, color }: { size: number; color: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 19V5" />
    <path d="m5 12 7-7 7 7" />
  </svg>
);

export const CtaSticker = (props: CtaStickerProps) => {
  ensureBrandFonts();
  const frameNow = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const colors = resolveColors(props.surface, props.colors);
  const phase = loopPhase(frameNow, durationInFrames);
  const lift = (1 - Math.cos(phase)) / 2;
  const badge = Math.round(props.size * 1.5);

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <div style={placementStyle(props.position, props.offsetX, props.offsetY)}>
        <div style={{ transform: `translateY(${-lift * 8}px)` }}>
          <Pill colors={colors} size={props.size} style={{ paddingLeft: Math.round(props.size * 0.42) }}>
            <span
              style={{
                width: badge,
                height: badge,
                borderRadius: 999,
                background: colors.badge,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                boxShadow: `0 0 0 ${lift * 10}px rgb(249 115 22 / ${0.28 * (1 - lift)})`,
              }}
            >
              <span style={{ transform: `translateY(${-Math.sin(phase) * badge * 0.12}px)`, display: "inline-flex" }}>
                <ArrowUp size={Math.round(badge * 0.56)} color={colors.badgeText} />
              </span>
            </span>
            {props.text}
          </Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};
