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

export const safeInsets = {
  top: safeZone.top + shadowRoom,
  bottom: frame.height - safeZone.bottom + shadowRoom,
  left: safeZone.left + shadowRoom,
  right: frame.width - safeZone.right + shadowRoom,
} as const;

export const safeWidth = frame.width - safeInsets.left - safeInsets.right;

export const placementStyle = (position: Position, offsetX = 0, offsetY = 0): CSSProperties => {
  const [vertical, horizontal] = position === "center" ? ["middle", "center"] : position.split("-");
  const style: CSSProperties = {
    position: "absolute",
    display: "flex",
    width: safeWidth,
    left: safeInsets.left + offsetX,
  };
  style.justifyContent =
    horizontal === "left" ? "flex-start" : horizontal === "right" ? "flex-end" : "center";
  if (vertical === "top") {
    style.top = safeInsets.top + offsetY;
  } else if (vertical === "bottom") {
    style.bottom = safeInsets.bottom - offsetY;
  } else {
    style.top = (safeZone.top + safeZone.bottom) / 2 + offsetY;
    style.transform = "translateY(-50%)";
  }
  return style;
};
