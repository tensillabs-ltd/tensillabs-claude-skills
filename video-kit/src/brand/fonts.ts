import { continueRender, delayRender, staticFile } from "remotion";

const faces: Array<{ family: string; file: string; weight: string }> = [
  { family: "Schibsted Grotesk", file: "schibsted-grotesk-latin-600-normal.woff2", weight: "600" },
  { family: "Schibsted Grotesk", file: "schibsted-grotesk-latin-700-normal.woff2", weight: "700" },
  { family: "Schibsted Grotesk", file: "schibsted-grotesk-latin-800-normal.woff2", weight: "800" },
  { family: "Geist", file: "geist-latin-400-normal.woff2", weight: "400" },
  { family: "Geist", file: "geist-latin-500-normal.woff2", weight: "500" },
  { family: "Geist", file: "geist-latin-600-normal.woff2", weight: "600" },
];

let loading: Promise<void> | null = null;

export const ensureBrandFonts = () => {
  if (loading || typeof document === "undefined") {
    return;
  }
  const handle = delayRender("Loading brand fonts");
  loading = Promise.all(
    faces.map(async ({ family, file, weight }) => {
      const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format("woff2")`, {
        weight,
        style: "normal",
      });
      await face.load();
      document.fonts.add(face);
    }),
  )
    .then(() => continueRender(handle))
    .catch((error: unknown) => {
      console.error("Brand fonts failed to load", error);
      continueRender(handle);
    });
};
