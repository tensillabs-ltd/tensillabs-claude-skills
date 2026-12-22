import type { CSSProperties, ReactNode } from "react";
import type { ResolvedColors } from "../brand/colors";
import { fonts, legibleShadow } from "../brand/tokens";

export const Pill = ({
  colors,
  size,
  children,
  style,
}: {
  colors: ResolvedColors;
  size: number;
  children: ReactNode;
  style?: CSSProperties;
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: Math.round(size * 0.45),
      padding: `${Math.round(size * 0.42)}px ${Math.round(size * 0.7)}px`,
      borderRadius: 999,
      background: colors.backing,
      border: `1.5px solid ${colors.border}`,
      color: colors.text,
      fontFamily: fonts.body,
      fontWeight: 600,
      fontSize: size,
      lineHeight: 1.1,
      whiteSpace: "nowrap",
      boxShadow: legibleShadow,
      textShadow: colors.textShadow,
      ...style,
    }}
  >
    {children}
  </div>
);
