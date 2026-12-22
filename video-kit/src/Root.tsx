import { Composition, Folder } from "remotion";
import { frame } from "./brand/tokens";
import { CaptionBar, calculateCaptionBarMetadata, captionBarDefaults, captionBarSchema } from "./compositions/CaptionBar";
import { CtaSticker, calculateCtaStickerMetadata, ctaStickerDefaults, ctaStickerSchema } from "./compositions/CtaSticker";
import { FollowBug, calculateFollowBugMetadata, followBugDefaults, followBugSchema } from "./compositions/FollowBug";
import { ModuleChips, calculateModuleChipsMetadata, moduleChipsDefaults, moduleChipsSchema } from "./compositions/ModuleChips";
import { OutroCTA, calculateOutroMetadata, outroDefaults, outroSchema } from "./compositions/OutroCTA";
import { Video, calculateVideoMetadata } from "./video/Video";
import { videoDefaults, videoSchema } from "./video/schema";
import { PricePill, calculatePricePillMetadata, pricePillDefaults, pricePillSchema } from "./compositions/PricePill";

const shared = { width: frame.width, height: frame.height, fps: frame.fps, durationInFrames: 90 };

export const Root = () => (
  <>
  <Folder name="Videos">
    <Composition id="Video" component={Video} schema={videoSchema} defaultProps={videoDefaults} calculateMetadata={calculateVideoMetadata} {...shared} />
  </Folder>
  <Folder name="Overlays">
    <Composition id="OutroCTA" component={OutroCTA} schema={outroSchema} defaultProps={outroDefaults} calculateMetadata={calculateOutroMetadata} {...shared} />
    <Composition id="CtaSticker" component={CtaSticker} schema={ctaStickerSchema} defaultProps={ctaStickerDefaults} calculateMetadata={calculateCtaStickerMetadata} {...shared} />
    <Composition id="PricePill" component={PricePill} schema={pricePillSchema} defaultProps={pricePillDefaults} calculateMetadata={calculatePricePillMetadata} {...shared} />
    <Composition id="FollowBug" component={FollowBug} schema={followBugSchema} defaultProps={followBugDefaults} calculateMetadata={calculateFollowBugMetadata} {...shared} />
    <Composition id="CaptionBar" component={CaptionBar} schema={captionBarSchema} defaultProps={captionBarDefaults} calculateMetadata={calculateCaptionBarMetadata} {...shared} />
    <Composition id="ModuleChips" component={ModuleChips} schema={moduleChipsSchema} defaultProps={moduleChipsDefaults} calculateMetadata={calculateModuleChipsMetadata} {...shared} />
  </Folder>
  </>
);
