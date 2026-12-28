import { join } from "node:path";
import { defineNuxtModule } from "nuxt/kit";
import sharp from "sharp";

// The field holding the picture each collection shows on its cards.
const pictures: Record<string, string[]> = {
  project: ["cover", "image"],
  creation: ["cover", "image"],
  art: ["image"],
};

const linear = (value: number) => {
  const part = value / 255;
  return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
};

const toOklch = (red: number, green: number, blue: number) => {
  const [r, g, b] = [linear(red), linear(green), linear(blue)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { lightness, chroma: Math.hypot(x, y), hue: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360 };
};

const smoothstep = (from: number, to: number, value: number) => {
  const at = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return at * at * (3 - 2 * at);
};
const clamp = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value));

const BINS = 36;

// The colour that stands out in a picture: vivid, light pixels count most, so a dark blue
// scene with an orange button gives orange. Black and white pictures have none.
const findAccent = async (file: string) => {
  const data = await sharp(file)
    .flatten({ background: "#fff" })
    .toColourspace("srgb")
    .resize(160, 160, { fit: "inside" })
    .raw()
    .toBuffer();

  const pixels = [];
  const bins = Array<number>(BINS).fill(0);
  for (let i = 0; i < data.length; i += 3) {
    const color = toOklch(data[i]!, data[i + 1]!, data[i + 2]!);
    if (color.chroma < 0.04 || color.lightness < 0.2 || color.lightness > 0.95) continue;
    const weight = color.chroma ** 2 * (0.02 + smoothstep(0.5, 0.7, color.lightness));
    pixels.push({ ...color, weight });
    bins[Math.floor(color.hue / 10) % BINS]! += weight;
  }
  if (pixels.length / (data.length / 3) < 0.02) return undefined;

  const scores = bins.map((bin, i) => bin + 0.7 * (bins[(i + 1) % BINS]! + bins[(i + BINS - 1) % BINS]!));
  const center = scores.indexOf(Math.max(...scores)) * 10 + 5;

  let [total, lightness, chroma, x, y] = [0, 0, 0, 0, 0];
  for (const { weight, ...color } of pixels) {
    if (Math.abs(((color.hue - center + 540) % 360) - 180) > 18) continue;
    const angle = (color.hue * Math.PI) / 180;
    total += weight;
    lightness += color.lightness * weight;
    chroma += color.chroma * weight;
    x += Math.cos(angle) * weight;
    y += Math.sin(angle) * weight;
  }
  const hue = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  // Kept within a range that shows on both Paper and Ink.
  return `oklch(${clamp(0.6, lightness / total, 0.8).toFixed(3)} ${clamp(0.1, chroma / total, 0.25).toFixed(3)} ${hue.toFixed(1)})`;
};

// Fills in `accent`, the colour of the plate behind a picture, while the content is built.
export default defineNuxtModule({
  meta: { name: "image-accent" },
  setup(_, nuxt) {
    nuxt.hook("content:file:afterParse", async ({ content, collection }) => {
      const picture = pictures[collection.name]?.map((field) => content[field]).find(Boolean);
      if (typeof picture !== "string" || !picture.startsWith("/")) return;
      try {
        content.accent = await findAccent(join(nuxt.options.rootDir, "public", picture));
      } catch (error) {
        console.warn(`[image-accent] No accent colour for ${picture}:`, error);
      }
    });
  },
});
