import { existsSync, mkdirSync, readFileSync, copyFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderFrames, renderMedia, selectComposition } from "@remotion/renderer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "out");
const compositions = ["CaptionBar", "OutroCTA", "CtaSticker", "PricePill", "ModuleChips", "FollowBug"];

const usage = `Usage:
  npm run render -- <Composition> [--props '<json>'] [--props-file file.json] [--name label] [--formats webm,mov]
  npm run render:all            the four ready-made reel overlays in scripts/variants.json
  npm run render:extras         extra examples in scripts/extras.json (light versions, captions, chips)
Compositions: ${compositions.join(", ")}`;

const parseArgs = (argv) => {
  const args = { formats: ["webm", "mov"], props: {} };
  for (let i = 0; i < argv.length; i += 1) {
    const value = argv[i];
    if (value === "--all") args.all = true;
    else if (value === "--extras") args.extras = true;
    else if (value === "--props") args.props = { ...args.props, ...JSON.parse(argv[++i]) };
    else if (value === "--props-file") args.props = { ...args.props, ...JSON.parse(readFileSync(path.resolve(argv[++i]), "utf8")) };
    else if (value === "--name") args.name = argv[++i];
    else if (value === "--formats") args.formats = argv[++i].split(",").map((format) => format.trim());
    else if (value === "--help" || value === "-h") args.help = true;
    else if (!args.composition) args.composition = value;
    else throw new Error(`Unknown argument: ${value}`);
  }
  return args;
};

const syncLogo = (file) => {
  const custom = path.join(root, "assets", file);
  const served = path.join(root, "public", "assets", file);
  if (existsSync(custom)) {
    copyFileSync(custom, served);
    return `assets/${file}`;
  }
  rmSync(served, { force: true });
  return null;
};

const withLogo = (composition, props, logos) => {
  if (composition !== "OutroCTA") return props;
  const next = { ...props };
  if (logos.onDark && !props.logoFile) next.logoFile = logos.onDark;
  if (logos.onLight && !props.logoFileOnLight) next.logoFileOnLight = logos.onLight;
  return next;
};

const renderJob = async (serveUrl, job, formats) => {
  const composition = await selectComposition({ serveUrl, id: job.composition, inputProps: job.props });
  const base = path.join(outDir, job.name && job.name !== "default" ? `${job.composition}-${job.name}` : job.composition);
  const results = [];
  let shown = -1;
  const onProgress = ({ progress }) => {
    const percent = Math.floor(progress * 10) * 10;
    if (percent !== shown) {
      shown = percent;
      process.stdout.write(`  ${path.basename(base)} ${percent}%\n`);
    }
  };

  if (formats.includes("webm")) {
    await renderMedia({
      composition,
      serveUrl,
      inputProps: job.props,
      codec: "vp9",
      imageFormat: "png",
      pixelFormat: "yuva420p",
      crf: 18,
      outputLocation: `${base}.webm`,
      onProgress,
    });
    results.push(`${base}.webm`);
  }

  if (formats.includes("mov")) {
    try {
      await renderMedia({
        composition,
        serveUrl,
        inputProps: job.props,
        codec: "prores",
        proResProfile: "4444",
        imageFormat: "png",
        pixelFormat: "yuva444p10le",
        outputLocation: `${base}.mov`,
        onProgress,
      });
      results.push(`${base}.mov`);
    } catch (error) {
      console.warn(`\n  ProRes 4444 failed (${error.message}); writing a PNG sequence with alpha instead.`);
      formats = [...formats, "png"];
    }
  }

  if (formats.includes("png")) {
    const dir = `${base}-png`;
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    await renderFrames({
      composition,
      serveUrl,
      inputProps: job.props,
      imageFormat: "png",
      outputDir: dir,
      onStart: () => undefined,
      onFrameUpdate: () => undefined,
    });
    results.push(`${dir}/`);
  }

  return results;
};

const main = async () => {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.all && !args.extras && !args.composition)) {
    console.log(usage);
    process.exit(args.help ? 0 : 1);
  }
  if (args.composition && !compositions.includes(args.composition)) {
    throw new Error(`Unknown composition "${args.composition}". Choose one of: ${compositions.join(", ")}`);
  }

  const logos = { onDark: syncLogo("logo.svg"), onLight: syncLogo("logo-dark.svg") };
  const listFile = args.all ? "variants.json" : args.extras ? "extras.json" : null;
  const jobs = listFile
    ? JSON.parse(readFileSync(path.join(root, "scripts", listFile), "utf8"))
    : [{ composition: args.composition, name: args.name, props: args.props }];

  mkdirSync(outDir, { recursive: true });
  console.log("Bundling overlays...");
  const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts") });

  for (const job of jobs) {
    console.log(`Rendering ${job.composition}${job.name ? ` (${job.name})` : ""}`);
    const files = await renderJob(serveUrl, { ...job, props: withLogo(job.composition, job.props ?? {}, logos) }, args.formats);
    files.forEach((file) => console.log(`  -> ${path.relative(root, file)}`));
  }
};

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
