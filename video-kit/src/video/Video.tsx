import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { ensureBrandFonts } from "../brand/fonts";
import { brand, fonts } from "../brand/tokens";
import { Captions } from "./Captions";
import { palettes, transitionStyle } from "./look";
import { SceneBody } from "./scenes";
import type { VideoProps, Word } from "./schema";

export const calculateVideoMetadata: CalculateMetadataFunction<VideoProps> = ({ props }) => ({
  durationInFrames: props.durationInFrames,
});

const TRANSITION_FRAMES = 12;

const DUCK_HOLD_MS = 200;
const DUCK_RAMP_MS = 400;

const pauseAmount = (words: Word[], ms: number) => {
  const distance = words.reduce((nearest, word) => {
    if (ms >= word.startMs && ms <= word.endMs) return 0;
    return Math.min(nearest, ms < word.startMs ? word.startMs - ms : ms - word.endMs);
  }, Number.POSITIVE_INFINITY);
  return Math.min(1, Math.max(0, (distance - DUCK_HOLD_MS) / DUCK_RAMP_MS));
};

const FollowBug = () => (
  <div
    style={{
      position: "absolute",
      left: 72,
      top: 252,
      padding: "10px 20px",
      borderRadius: 999,
      background: "rgba(10,15,28,0.72)",
      color: brand.white,
      fontFamily: fonts.body,
      fontWeight: 600,
      fontSize: 28,
    }}
  >
    @tensillabserp
  </div>
);

const SceneLayer = ({ index, props }: { index: number; props: VideoProps }) => {
  const frame = useCurrentFrame();
  const resolved = props.scenes[index];
  const palette = palettes[resolved.scene.theme ?? props.theme];
  const transition = index === 0 ? "fade" : (resolved.scene.transition ?? "slide");
  return (
    <AbsoluteFill style={transitionStyle(transition, frame, TRANSITION_FRAMES)}>
      <SceneBody resolved={resolved} palette={palette} captions={props.captions.show && resolved.scene.type !== "endcard"} />
    </AbsoluteFill>
  );
};

export const Video = (props: VideoProps) => {
  ensureBrandFonts();
  const { fps } = useVideoConfig();
  const lastScene = props.scenes[props.scenes.length - 1];
  const endCardFrom = lastScene?.scene.type === "endcard" ? lastScene.from : props.durationInFrames;
  return (
    <AbsoluteFill style={{ background: brand.night }}>
      {props.scenes.map((resolved, index) => {
        const next = props.scenes[index + 1];
        const until = next ? next.from + TRANSITION_FRAMES : props.durationInFrames;
        return (
          <Sequence key={index} from={resolved.from} durationInFrames={Math.max(1, until - resolved.from)} name={`${index + 1} ${resolved.scene.type}`}>
            <SceneLayer index={index} props={props} />
          </Sequence>
        );
      })}
      {props.captions.show && props.words.length ? (
        <Sequence durationInFrames={endCardFrom} name="captions">
          <Captions words={props.words} combineWithinMs={props.captions.combineWithinMs} position={props.captions.position} />
        </Sequence>
      ) : null}
      {props.followBug ? (
        <Sequence durationInFrames={endCardFrom} name="follow bug">
          <FollowBug />
        </Sequence>
      ) : null}
      {props.voiceover ? <Audio src={staticFile(props.voiceover)} volume={1} /> : null}
      {props.music ? (
        <Audio
          src={staticFile(props.music.src)}
          loop
          volume={(frame) => {
            const music = props.music;
            if (!music) return 0;
            const fadeIn = Math.min(1, frame / (fps * 1.5));
            const fadeOut = Math.min(1, (props.durationInFrames - frame) / (fps * 1.5));
            const level = music.duckTo + (music.volume - music.duckTo) * pauseAmount(props.words, (frame / fps) * 1000);
            return Math.max(0, level * fadeIn * fadeOut);
          }}
        />
      ) : null}
      {props.sounds.map((sound, index) => (
        <Sequence key={`sound-${index}`} from={sound.from} name={`sound ${index + 1}`} layout="none">
          <Audio src={staticFile(sound.src)} volume={sound.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
