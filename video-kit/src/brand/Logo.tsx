import { Img, staticFile } from "remotion";

export const defaultLogoFile = "assets/logo-light.png";
export const defaultMarkFile = "assets/mark.png";

export const Logo = ({ file = defaultLogoFile, height }: { file?: string; height: number }) => (
  <Img src={staticFile(file)} style={{ height, width: "auto", display: "block" }} alt="TensilLabs" />
);

export const Mark = ({ file = defaultMarkFile, size }: { file?: string; size: number }) => (
  <Img src={staticFile(file)} style={{ height: size, width: size, display: "block", objectFit: "contain" }} alt="" />
);
