export const brand = {
  paper: "#FBFAF7",
  night: "#16130F",
  white: "#FFFFFF",
  ink: {
    50: "#F6F7F9",
    200: "#D5D9E1",
    300: "#B0B7C4",
    500: "#5F6B80",
    600: "#475266",
    800: "#1F2737",
    950: "#0A0F1C",
  },
  warm900: "#1C1C16",
  orange: {
    50: "#FFF7ED",
    300: "#FDBA74",
    400: "#FB923C",
    500: "#F97316",
    600: "#EA580C",
    700: "#C2410C",
    950: "#431407",
  },
  accent: {
    brand: "#F97316",
    grape: "#A855F7",
    sea: "#06B6D4",
    green: "#22C55E",
  },
  mark: {
    teal: "#159DC5",
    violet: "#B836CC",
    magenta: "#D830AA",
    orange: "#FA6127",
  },
} as const;

export const signatureGradient = `linear-gradient(90deg, ${brand.mark.teal} 0%, ${brand.mark.violet} 38%, ${brand.mark.magenta} 62%, ${brand.mark.orange} 100%)`;

export const fonts = {
  display: "'Schibsted Grotesk', 'Segoe UI', Arial, sans-serif",
  body: "'Geist', 'Segoe UI', Arial, sans-serif",
} as const;

export const legibleShadow =
  "0 1px 2px rgb(0 0 0 / 0.28), 0 6px 18px rgb(0 0 0 / 0.22)";

export const textShadowOnDark = "0 1px 2px rgb(0 0 0 / 0.35)";
export const textShadowOnLight = "0 1px 1px rgb(255 255 255 / 0.4)";

export type Surface = "dark" | "light" | "orange";

export const surfaces: Record<
  Surface,
  { bg: string; fg: string; muted: string; accentFg: string; border: string; textShadow: string }
> = {
  dark: {
    bg: "rgba(10, 15, 28, 0.86)",
    fg: brand.white,
    muted: brand.ink[300],
    accentFg: brand.orange[400],
    border: "rgba(255, 255, 255, 0.14)",
    textShadow: textShadowOnDark,
  },
  light: {
    bg: "rgba(251, 250, 247, 0.94)",
    fg: brand.ink[950],
    muted: brand.ink[600],
    accentFg: brand.orange[700],
    border: "rgba(10, 15, 28, 0.10)",
    textShadow: textShadowOnLight,
  },
  orange: {
    bg: brand.orange[500],
    fg: brand.ink[950],
    muted: brand.orange[950],
    accentFg: brand.ink[950],
    border: "rgba(10, 15, 28, 0.14)",
    textShadow: "none",
  },
};

export const frame = { width: 1080, height: 1920, fps: 30 } as const;
