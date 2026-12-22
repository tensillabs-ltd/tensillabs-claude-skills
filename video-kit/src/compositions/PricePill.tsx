import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { z } from "zod";
import { colorsSchema, resolveColors } from "../brand/colors";
import { Emphasis } from "../brand/Emphasis";
import { ensureBrandFonts } from "../brand/fonts";
import { enter, exit, seconds } from "../brand/motion";
import { placementStyle, positionSchema } from "../brand/position";
import { brand, frame as reel } from "../brand/tokens";
import { Pill } from "./Pill";

export const pricePillSchema = z.object({
  text: z.string(),
  surface: z.enum(["dark", "light", "orange"]),
  position: positionSchema,
  offsetX: z.number(),
  offsetY: z.number(),
  size: z.number().min(28).max(90),
  holdSeconds: z.number().min(0.5).max(30),
  showDot: z.boolean(),
  colors: colorsSchema,
});

export type PricePillProps = z.infer<typeof pricePillSchema>;

export const pricePillDefaults: PricePillProps = {
  text: "From *₦4,500* / user / mo",
  surface: "light",
  position: "middle-left",
  offsetX: 0,
  offsetY: 0,
  size: 48,
  holdSeconds: 2.4,
  showDot: true,
  colors: {},
};

const IN = 12;
const OUT = 10;

export const calculatePricePillMetadata: CalculateMetadataFunction<PricePillProps> = ({ props }) => ({
  durationInFrames: IN + seconds(props.holdSeconds, reel.fps) + OUT,
});

export const PricePill = (props: PricePillProps) => {
  ensureBrandFonts();
  const frameNow = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const shown = Math.min(enter(frameNow, 0, IN), exit(frameNow, durationInFrames, OUT));
  const colors = resolveColors(props.surface, {
    accent: props.surface === "light" ? brand.orange[700] : undefined,
    ...props.colors,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <div style={placementStyle(props.position, props.offsetX, props.offsetY)}>
        <div
          style={{
            opacity: shown,
            transform: `translateY(${interpolate(shown, [0, 1], [18, 0])}px) scale(${interpolate(shown, [0, 1], [0.9, 1])})`,
          }}
        >
          <Pill colors={colors} size={props.size}>
            {props.showDot ? (
              <span style={{ width: props.size * 0.32, height: props.size * 0.32, borderRadius: 999, background: colors.badge, flexShrink: 0 }} />
            ) : null}
            <span>
              <Emphasis text={props.text} color={colors.accent} style={{ fontWeight: 700 }} />
            </span>
          </Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};
