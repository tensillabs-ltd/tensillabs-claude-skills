import { Easing, interpolate } from "remotion";

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);

export const enter = (frame: number, start: number, length: number) =>
  interpolate(frame, [start, start + length], [0, 1], {
    easing: easeOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

export const exit = (frame: number, end: number, length: number) =>
  interpolate(frame, [end - length, end], [1, 0], {
    easing: easeIn,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

export const loopPhase = (frame: number, durationInFrames: number) =>
  durationInFrames <= 1 ? 0 : (frame / (durationInFrames - 1)) * Math.PI * 2;

export const seconds = (value: number, fps: number) => Math.max(1, Math.round(value * fps));
