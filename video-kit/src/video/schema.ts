import { z } from "zod";

export const themeSchema = z.enum(["night", "ink", "paper", "orange"]);
export type Theme = z.infer<typeof themeSchema>;

export const transitionSchema = z.enum(["fade", "slide", "wipe", "zoom", "cut"]);
export type Transition = z.infer<typeof transitionSchema>;

const base = {
  cue: z.string().optional(),
  start: z.number().min(0).optional(),
  transition: transitionSchema.default("slide"),
  theme: themeSchema.optional(),
  sound: z.enum(["whoosh", "pop", "tick", "riser", "none"]).optional(),
  seconds: z.number().min(0.5).optional(),
};

const listItem = z.object({ text: z.string(), cue: z.string().optional(), at: z.number().optional() });

export const sceneSchema = z.discriminatedUnion("type", [
  z.object({ ...base, type: z.literal("headline"), kicker: z.string().optional(), text: z.string() }),
  z.object({ ...base, type: z.literal("list"), title: z.string().optional(), items: z.array(listItem).min(1).max(6) }),
  z.object({ ...base, type: z.literal("stat"), value: z.string(), label: z.string() }),
  z.object({
    ...base,
    type: z.literal("image"),
    src: z.string(),
    frame: z.enum(["phone", "card", "full"]).default("card"),
    caption: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("video"),
    src: z.string(),
    text: z.string().optional(),
    dim: z.number().min(0).max(0.9).default(0.35),
    trimStart: z.number().min(0).default(0),
  }),
  z.object({ ...base, type: z.literal("chips"), title: z.string().optional(), items: z.array(z.string()).min(1).max(8) }),
  z.object({ ...base, type: z.literal("quote"), text: z.string(), who: z.string().optional() }),
  z.object({ ...base, type: z.literal("svg"), src: z.string(), caption: z.string().optional() }),
  z.object({
    ...base,
    type: z.literal("endcard"),
    headline: z.string(),
    offer: z.string().default("14-day free trial, no card needed"),
    url: z.string().default("tensillabs.com"),
    handle: z.string().default("@tensillabserp"),
    ask: z.string().optional(),
  }),
]);
export type Scene = z.infer<typeof sceneSchema>;

export const wordSchema = z.object({
  text: z.string(),
  startMs: z.number(),
  endMs: z.number(),
  timestampMs: z.number().nullable(),
  confidence: z.number().nullable(),
});
export type Word = z.infer<typeof wordSchema>;

export const resolvedSceneSchema = z.object({
  scene: sceneSchema,
  from: z.number().int().min(0),
  durationInFrames: z.number().int().min(1),
  itemFrames: z.array(z.number().int()),
});
export type ResolvedScene = z.infer<typeof resolvedSceneSchema>;

export const soundSchema = z.object({ src: z.string(), from: z.number().int().min(0), volume: z.number().min(0).max(1) });

export const videoSchema = z.object({
  theme: themeSchema,
  durationInFrames: z.number().int().min(1),
  voiceover: z.string().nullable(),
  words: z.array(wordSchema),
  captions: z.object({
    show: z.boolean(),
    position: z.enum(["bottom", "middle"]),
    combineWithinMs: z.number().min(200).max(3000),
  }),
  music: z.object({ src: z.string(), volume: z.number().min(0).max(1), duckTo: z.number().min(0).max(1) }).nullable(),
  sounds: z.array(soundSchema),
  scenes: z.array(resolvedSceneSchema),
  followBug: z.boolean(),
});
export type VideoProps = z.infer<typeof videoSchema>;

export const videoDefaults: VideoProps = {
  theme: "night",
  durationInFrames: 150,
  voiceover: null,
  words: [],
  captions: { show: true, position: "bottom", combineWithinMs: 1200 },
  music: null,
  sounds: [],
  scenes: [
    {
      scene: { type: "headline", text: "Your whole team, in *one workspace*.", transition: "fade" },
      from: 0,
      durationInFrames: 90,
      itemFrames: [],
    },
    {
      scene: {
        type: "endcard",
        headline: "Run it like a *system*.",
        offer: "14-day free trial, no card needed",
        url: "tensillabs.com",
        handle: "@tensillabserp",
        transition: "slide",
      },
      from: 80,
      durationInFrames: 70,
      itemFrames: [],
    },
  ],
  followBug: false,
};
