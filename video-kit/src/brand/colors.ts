import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { brand, surfaces } from "./tokens";
import type { Surface } from "./tokens";

export const colorsSchema = z.object({
  backing: zColor().optional(),
  text: zColor().optional(),
  accent: zColor().optional(),
  badge: zColor().optional(),
  badgeText: zColor().optional(),
});

export type ColorOverrides = z.infer<typeof colorsSchema>;

export type ResolvedColors = {
  backing: string;
  text: string;
  accent: string;
  badge: string;
  badgeText: string;
  border: string;
  textShadow: string;
};

export const resolveColors = (surface: Surface, overrides: ColorOverrides = {}): ResolvedColors => {
  const theme = surfaces[surface];
  return {
    backing: overrides.backing ?? theme.bg,
    text: overrides.text ?? theme.fg,
    accent: overrides.accent ?? theme.accentFg,
    badge: overrides.badge ?? (surface === "orange" ? brand.ink[950] : brand.orange[500]),
    badgeText: overrides.badgeText ?? (surface === "orange" ? brand.white : brand.ink[950]),
    border: theme.border,
    textShadow: theme.textShadow,
  };
};
