import type { CSSProperties } from "react";
import { z } from "zod";
import { frame } from "./tokens";

export const positionSchema = z.enum([
  "top-left",
  "top-center",
  "top-right",
  "middle-left",
  "center",
  "middle-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
]);

export type Position = z.infer<typeof positionSchema>;

export const safeZone = { top: 230, bottom: 1440, left: 40, right: frame.width - 230 } as const;

export const shadowRoom = 24;

/** The true middle of the frame. Anything centred is centred here, never in the middle of the safe zone. */
export const centerX = frame.width / 2;

/**
 * The like, comment and share column on Reels, TikTok and Shorts covers only the lower right:
 * x past `left`, from y = `top` down. Above `top`, the right side is free like the left.
 */
export const buttonRail = { left: safeZone.right, top: 800 } as const;

export const safeInsets = {
  top: safeZone.top + shadowRoom,
  bottom: frame.height - safeZone.bottom + shadowRoom,
  left: safeZone.left + shadowRoom,
  right: frame.width - safeZone.right + shadowRoom,
} as const;

export const safeWidth = frame.width - safeInsets.left - safeInsets.right;

/** The widest a centred element can be: the same margin on both sides. */
export const centeredMaxWidth = frame.width - 2 * safeInsets.left;

const railClearance = buttonRail.left - shadowRoom - centerX;

/**
 * Horizontal placement for something centred on the true middle (x = 540).
 * In the button band (`inButtonBand`, anything reaching below y = 800) it stays centred while it is
 * up to 2 x 286 = 572 px wide, and slides left only as far as it must to clear the buttons.
 */
export const centeredX = (inButtonBand: boolean, offsetX = 0): { style: CSSProperties; shift: string } => ({
  style: { position: "absolute", left: centerX + offsetX, width: "max-content", maxWidth: centeredMaxWidth },
  shift: inButtonBand ? `translateX(min(-50%, calc(${railClearance}px - 100%)))` : "translateX(-50%)",
});

export const placementStyle = (position: Position, offsetX = 0, offsetY = 0): CSSProperties => {
  const [vertical, horizontal] = position === "center" ? ["middle", "center"] : position.split("-");
  const shifts: string[] = [];
  let style: CSSProperties;
  if (horizontal === "center") {
    const centered = centeredX(vertical !== "top", offsetX);
    style = { ...centered.style, display: "flex", justifyContent: "center" };
    shifts.push(centered.shift);
  } else {
    style = {
      position: "absolute",
      display: "flex",
      width: safeWidth,
      left: safeInsets.left + offsetX,
      justifyContent: horizontal === "left" ? "flex-start" : "flex-end",
    };
  }
  if (vertical === "top") {
    style.top = safeInsets.top + offsetY;
  } else if (vertical === "bottom") {
    style.bottom = safeInsets.bottom - offsetY;
  } else {
    style.top = (safeZone.top + safeZone.bottom) / 2 + offsetY;
    shifts.push("translateY(-50%)");
  }
  if (shifts.length) style.transform = shifts.join(" ");
  return style;
};
