import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { colorsSchema, resolveColors } from "../brand/colors";
import { ensureBrandFonts } from "../brand/fonts";
import { enter, exit, seconds } from "../brand/motion";
import { safeInsets, safeWidth } from "../brand/position";
import { brand, fonts, frame as reel, legibleShadow } from "../brand/tokens";
import { Pill } from "./Pill";

export const moduleChipsSchema = z.object({
  modules: z.array(z.string()).min(1).max(12),
  eyebrow: z.string(),
  surface: z.enum(["dark", "light"]),
  size: z.number().min(28).max(64),
  staggerFrames: z.number().int().min(1).max(30),
  holdSeconds: z.number().min(0.5).max(30),
  raise: z.number().min(0).max(600),
  dotColors: z.array(zColor()).min(1),
  colors: colorsSchema,
});

export type ModuleChipsProps = z.infer<typeof moduleChipsSchema>;

export const moduleChipsDefaults: ModuleChipsProps = {
  modules: ["Projects", "Leave", "HR", "Time tracking", "Chat", "Intranet", "Calendar"],
  eyebrow: "All in one workspace",
  surface: "dark",
  size: 36,
  staggerFrames: 6,
  holdSeconds: 2.5,
  raise: 0,
  dotColors: [brand.accent.brand, brand.accent.grape, brand.accent.sea, brand.accent.green],
  colors: {},
};

const ENTER = 14;
const EXIT = 10;

export const calculateModuleChipsMetadata: CalculateMetadataFunction<ModuleChipsProps> = ({ props }) => ({
  durationInFrames: 8 + props.modules.length * props.staggerFrames + ENTER + seconds(props.holdSeconds, reel.fps) + EXIT,
});

export const ModuleChips = (props: ModuleChipsProps) => {
  ensureBrandFonts();
  const frameNow = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const colors = resolveColors(props.surface, {
    accent: props.surface === "dark" ? brand.orange[300] : brand.orange[700],
    ...props.colors,
  });
  const leaving = exit(frameNow, durationInFrames, EXIT);
  const eyebrowIn = enter(frameNow, 0, ENTER);

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <div
        style={{
          position: "absolute",
          left: safeInsets.left,
          width: safeWidth,
          bottom: safeInsets.bottom + props.raise,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          opacity: leaving,
          transform: `translateY(${interpolate(leaving, [0, 1], [16, 0])}px)`,
        }}
      >
        {props.eyebrow ? (
          <div
            style={{
              opacity: eyebrowIn,
              transform: `translateY(${interpolate(eyebrowIn, [0, 1], [14, 0])}px)`,
              fontFamily: fonts.body,
              fontWeight: 600,
              fontSize: 22,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: colors.accent,
              background: colors.backing,
              padding: "10px 20px",
              borderRadius: 999,
              boxShadow: legibleShadow,
            }}
          >
            {props.eyebrow}
          </div>
        ) : null}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14 }}>
          {props.modules.map((name, index) => {
            const progress = enter(frameNow, 8 + index * props.staggerFrames, ENTER);
            return (
              <div
                key={`${name}-${index}`}
                style={{
                  opacity: progress,
                  transform: `translateY(${interpolate(progress, [0, 1], [24, 0])}px) scale(${interpolate(progress, [0, 1], [0.94, 1])})`,
                }}
              >
                <Pill colors={colors} size={props.size}>
                  <span style={{ width: props.size * 0.3, height: props.size * 0.3, borderRadius: 999, background: props.dotColors[index % props.dotColors.length], flexShrink: 0 }} />
                  {name}
                </Pill>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
