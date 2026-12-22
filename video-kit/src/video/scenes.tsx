import type { ReactNode } from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Emphasis } from "../brand/Emphasis";
import { Logo } from "../brand/Logo";
import { enter } from "../brand/motion";
import { brand, fonts } from "../brand/tokens";
import { Backdrop, GradientRule, Rise, bodyText, displayText } from "./look";
import type { Palette } from "./look";
import type { ResolvedScene } from "./schema";

export const contentBox = { left: 72, top: 300, width: 760, bottomWithCaptions: 1130, bottom: 1400 } as const;

const Content = ({ children, captions, center = false }: { children: ReactNode; captions: boolean; center?: boolean }) => (
  <div
    style={{
      position: "absolute",
      left: contentBox.left,
      top: contentBox.top,
      width: contentBox.width,
      height: (captions ? contentBox.bottomWithCaptions : contentBox.bottom) - contentBox.top,
      display: "flex",
      flexDirection: "column",
      justifyContent: center ? "center" : "flex-start",
      gap: 36,
    }}
  >
    {children}
  </div>
);

const Kicker = ({ text, palette }: { text: string; palette: Palette }) => (
  <div style={{ ...bodyText(34, palette.accent), fontWeight: 600, letterSpacing: "0.02em" }}>{text}</div>
);

type Props = { resolved: ResolvedScene; palette: Palette; captions: boolean };

const Headline = ({ resolved, palette, captions }: Props) => {
  const scene = resolved.scene;
  if (scene.type !== "headline") return null;
  const frame = useCurrentFrame();
  return (
    <Content captions={captions} center>
      {scene.kicker ? (
        <Rise at={2}>
          <Kicker text={scene.kicker} palette={palette} />
        </Rise>
      ) : null}
      <Rise at={4} distance={48}>
        <div style={displayText(scene.text.length > 48 ? 92 : 112, palette.text)}>
          <Emphasis text={scene.text} color={palette.accent} />
        </div>
      </Rise>
      <GradientRule width={220} progress={enter(frame, 12, 22)} />
    </Content>
  );
};

const List = ({ resolved, palette, captions }: Props) => {
  const scene = resolved.scene;
  if (scene.type !== "list") return null;
  return (
    <Content captions={captions} center>
      {scene.title ? (
        <Rise at={2}>
          <div style={displayText(78, palette.text)}>
            <Emphasis text={scene.title} color={palette.accent} />
          </div>
        </Rise>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {scene.items.map((item, index) => (
          <Rise key={index} at={resolved.itemFrames[index] ?? 8 + index * 10} distance={28}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                padding: "26px 30px",
                borderRadius: 28,
                background: palette.card,
                border: `2px solid ${palette.border}`,
              }}
            >
              <div
                style={{
                  width: 54,
                  height: 54,
                  flex: "0 0 auto",
                  borderRadius: 16,
                  background: brand.orange[500],
                  color: brand.ink[950],
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: fonts.display,
                  fontWeight: 800,
                  fontSize: 30,
                }}
              >
                {index + 1}
              </div>
              <div style={{ ...bodyText(44, palette.text), fontWeight: 600 }}>
                <Emphasis text={item.text} color={palette.accent} />
              </div>
            </div>
          </Rise>
        ))}
      </div>
    </Content>
  );
};

const Stat = ({ resolved, palette, captions }: Props) => {
  const scene = resolved.scene;
  if (scene.type !== "stat") return null;
  const frame = useCurrentFrame();
  const pop = enter(frame, 2, 18);
  return (
    <Content captions={captions} center>
      <div
        style={{
          ...displayText(scene.value.length > 5 ? 168 : 230, palette.accent),
          whiteSpace: "nowrap",
          transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
          transformOrigin: "left center",
          opacity: pop,
        }}
      >
        {scene.value}
      </div>
      <Rise at={10}>
        <div style={{ ...bodyText(56, palette.text), fontWeight: 600 }}>
          <Emphasis text={scene.label} color={palette.accent} />
        </div>
      </Rise>
    </Content>
  );
};

const ImageScene = ({ resolved, palette, captions }: Props) => {
  const scene = resolved.scene;
  if (scene.type !== "image") return null;
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, resolved.durationInFrames], [1.0, 1.06]);
  if (scene.frame === "full") {
    return (
      <AbsoluteFill>
        <Img src={staticFile(scene.src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
      </AbsoluteFill>
    );
  }
  const phone = scene.frame === "phone";
  return (
    <Content captions={captions} center>
      {scene.caption ? (
        <Rise at={2}>
          <div style={displayText(64, palette.text)}>
            <Emphasis text={scene.caption} color={palette.accent} />
          </div>
        </Rise>
      ) : null}
      <Rise at={6} distance={60} length={20}>
        <div
          style={{
            alignSelf: phone ? "center" : "stretch",
            width: phone ? 420 : "100%",
            borderRadius: phone ? 56 : 32,
            padding: phone ? 14 : 0,
            background: phone ? brand.ink[950] : "transparent",
            overflow: "hidden",
            boxShadow: "0 40px 90px rgba(0,0,0,0.35)",
            border: phone ? "none" : `2px solid ${palette.border}`,
          }}
        >
          <Img
            src={staticFile(scene.src)}
            style={{ width: "100%", display: "block", borderRadius: phone ? 44 : 0, transform: `scale(${zoom})` }}
          />
        </div>
      </Rise>
    </Content>
  );
};

const VideoScene = ({ resolved, palette, captions }: Props) => {
  const scene = resolved.scene;
  const { fps } = useVideoConfig();
  if (scene.type !== "video") return null;
  return (
    <AbsoluteFill>
      <OffthreadVideo
        src={staticFile(scene.src)}
        muted
        trimBefore={Math.round(scene.trimStart * fps)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <AbsoluteFill style={{ background: `rgba(10,15,28,${scene.dim})` }} />
      {scene.text ? (
        <Content captions={captions} center>
          <Rise at={4} distance={40}>
            <div style={{ ...displayText(96, brand.white), textShadow: "0 4px 24px rgba(0,0,0,0.45)" }}>
              <Emphasis text={scene.text} color={brand.orange[400]} />
            </div>
          </Rise>
        </Content>
      ) : null}
    </AbsoluteFill>
  );
};

const Chips = ({ resolved, palette, captions }: Props) => {
  const scene = resolved.scene;
  if (scene.type !== "chips") return null;
  return (
    <Content captions={captions} center>
      {scene.title ? (
        <Rise at={2}>
          <div style={displayText(84, palette.text)}>
            <Emphasis text={scene.title} color={palette.accent} />
          </div>
        </Rise>
      ) : null}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
        {scene.items.map((item, index) => (
          <Rise key={item} at={8 + index * 5} distance={20} length={12}>
            <div
              style={{
                ...bodyText(40, palette.text),
                fontWeight: 600,
                padding: "16px 30px",
                borderRadius: 999,
                background: palette.card,
                border: `2px solid ${palette.border}`,
              }}
            >
              {item}
            </div>
          </Rise>
        ))}
      </div>
    </Content>
  );
};

const Quote = ({ resolved, palette, captions }: Props) => {
  const scene = resolved.scene;
  if (scene.type !== "quote") return null;
  return (
    <Content captions={captions} center>
      <Rise at={2}>
        <div style={{ ...displayText(200, palette.accent), lineHeight: 0.6, height: 90 }}>“</div>
      </Rise>
      <Rise at={6} distance={40}>
        <div style={displayText(80, palette.text)}>
          <Emphasis text={scene.text} color={palette.accent} />
        </div>
      </Rise>
      {scene.who ? (
        <Rise at={14}>
          <div style={bodyText(38, palette.muted)}>{scene.who}</div>
        </Rise>
      ) : null}
    </Content>
  );
};

const SvgScene = ({ resolved, palette, captions }: Props) => {
  const scene = resolved.scene;
  if (scene.type !== "svg") return null;
  const frame = useCurrentFrame();
  const pop = enter(frame, 4, 20);
  return (
    <Content captions={captions} center>
      <div style={{ display: "flex", justifyContent: "center", opacity: pop, transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})` }}>
        <Img src={staticFile(scene.src)} style={{ width: 560, height: 560, objectFit: "contain" }} />
      </div>
      {scene.caption ? (
        <Rise at={12}>
          <div style={{ ...displayText(68, palette.text), textAlign: "center" }}>
            <Emphasis text={scene.caption} color={palette.accent} />
          </div>
        </Rise>
      ) : null}
    </Content>
  );
};

const EndCard = ({ resolved, palette }: Props) => {
  const scene = resolved.scene;
  if (scene.type !== "endcard") return null;
  const frame = useCurrentFrame();
  return (
    <Content captions={false} center>
      <Rise at={0}>
        <Logo file={palette.onDark ? "assets/logo-light.png" : "assets/logo-dark.png"} height={84} />
      </Rise>
      <Rise at={6} distance={44}>
        <div style={displayText(104, palette.text)}>
          <Emphasis text={scene.headline} color={palette.accent} />
        </div>
      </Rise>
      <GradientRule width={240} progress={enter(frame, 12, 22)} />
      <Rise at={14}>
        <div
          style={{
            display: "inline-flex",
            ...bodyText(40, brand.ink[950]),
            fontWeight: 700,
            padding: "18px 32px",
            borderRadius: 999,
            background: brand.orange[500],
          }}
        >
          {scene.offer ?? "14-day free trial, no card needed"}
        </div>
      </Rise>
      <Rise at={20}>
        <div style={{ ...bodyText(44, palette.text), fontWeight: 600 }}>
          {scene.url ?? "tensillabs.com"} <span style={{ color: palette.muted }}>· {scene.handle ?? "@tensillabserp"}</span>
        </div>
      </Rise>
      {scene.ask ? (
        <Rise at={26}>
          <div style={{ ...bodyText(40, palette.accent), fontWeight: 600 }}>{scene.ask}</div>
        </Rise>
      ) : null}
    </Content>
  );
};

const renderers = {
  headline: Headline,
  list: List,
  stat: Stat,
  image: ImageScene,
  video: VideoScene,
  chips: Chips,
  quote: Quote,
  svg: SvgScene,
  endcard: EndCard,
} as const;

export const SceneBody = (props: Props) => {
  const Renderer = renderers[props.resolved.scene.type];
  return (
    <Backdrop palette={props.palette}>
      <Renderer {...props} />
    </Backdrop>
  );
};
