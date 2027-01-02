// The site's social card, /brand/site-card.jpg (src/lib/brand-images.ts): what a messenger shows for a
// link to the home page. From top to bottom, as the human chose it on 2026-12-27 (ticket #151): the
// zUrp Embedded plate on the rusty brown of the site's header, the site's motto under it, then the
// header's three bands along the bottom edge.
//
//   - THE GROUND is the matter of the header (src/components/v2/SiteHeader.astro, `.shell-ground`): the
//     tile brun-rouille at its own size from the top left corner, under the same veil and the same
//     grain (`overlay`), to the edges of the card. No worn frame: the plate has its own. The tile is
//     read from its PNG (src/lib/shell-textures.mjs), not from the WebP the pages are served. The veil
//     and the grain are written again here, since the header's are CSS: test/home.test.mjs compares them
//     to the setting the guard of the shell reads in the built CSS (SHELL_MATTER,
//     scripts/lib/check-shell.mjs) — change both together.
//   - THE PLATE is src/assets/brand/zurp-embedded-plaque.png, whole, scaled to PLATE_WIDTH and nothing
//     else: no colour, contrast nor sharpness setting. Its soft shadow is a layer of its own behind it.
//   - THE MOTTO is `header.subtitle` of content/site.yml, passed in by the endpoint, in English only (one
//     card for every reader), in capitals, cream on an ink shadow, as in the header. One line: a text
//     wider than the plate is set smaller.
//   - THE PLACE. Plate and motto, as one block, are centred in the height left over the bands, measured
//     on their visible pixels: the plate's file has a transparent margin.
//
// THE FONT. The image is made at build time, without a browser nor the network: the text is set by sharp
// (Pango) from the file vendored in src/assets/fonts/, the header's Archivo as a fixed instance (width
// 125 %, weight 800; SIL OFL 1.1, its licence next to it) — another file than the variable Archivo of
// the pages (src/assets/fonts/pages/), on purpose: sharp is given a fixed instance.
// ⚠ The comma after the name in FONT closes the family. Without it Pango reads the last words of the name,
// « Expanded » and « ExtraBold », as a style, looks for a family « Archivo » and, on a machine whose
// fontconfig names a default family (the CI's), sets the text in that one, without an error.
// test/home.test.mjs compares the width of a text to the advances written in the file, under such a
// configuration too.
//
// The same sources give the same bytes: nothing here depends on the date nor on chance (the grain is an
// feTurbulence with its default seed).
//
// Plain JavaScript, so that the site (src/pages/brand/site-card.jpg.ts) and the tests share it.

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { escapeMarkup } from './image-text.mjs';
import { textureSource } from './shell-textures.mjs';

/** The usual size of link unfurlers. */
export const SITE_CARD_SIZE = { width: 1200, height: 630 };
/** px: the plate's file, its transparent margin included. */
export const PLATE_WIDTH = 1040;

// Relative to the repository root, where the build and the tests run: the bundled endpoint does not live
// next to its source (as src/lib/signature-image.mjs).
const PLATE_FILE = 'src/assets/brand/zurp-embedded-plaque.png';
const FONT_FILE = 'src/assets/fonts/Archivo-Expanded-ExtraBold.ttf';
const FONT = 'Archivo Expanded ExtraBold,';

// The site's palette (src/layouts/V2Layout.astro).
const CREAM = '#efe6d0';
const ORANGE = '#e8641b';
const MUSTARD = '#d29a2c';
const BROWN_LIGHT = '#7a4a26';
const INK = '#2b1a0e';

/** The two layers over the tile, the header's. */
export const VEIL = { rgb: [62, 38, 21], alpha: 0.2 };
export const GRAIN = {
  svg: "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.6 -.3'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
  opacity: 0.45,
};

/** The bands along the bottom edge, from top to bottom: the header's order, each one capped with cream. */
const BANDS = [
  { colour: CREAM, height: 8 },
  { colour: ORANGE, height: 24 },
  { colour: CREAM, height: 5 },
  { colour: MUSTARD, height: 24 },
  { colour: CREAM, height: 5 },
  { colour: BROWN_LIGHT, height: 24 },
];

const PLATE_SHADOW = { blur: 11, down: 12, opacity: 0.5 };
const MOTTO = { size: 28, tracking: 0.18, shadow: 3 }; // px; em; px, to the right and down
const GAP = 36; // px between the plate and the motto, visible pixels

/** The box of an RGBA image's visible pixels (alpha of a half at least). */
async function visibleBox(png) {
  const { data, info } = await sharp(png).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  let [left, top, right, bottom] = [info.width, info.height, -1, -1];
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[y * info.width + x] < 128) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  }
  if (right < 0) throw new Error('site card: an image without a visible pixel');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

/** One line of the motto in one colour, a transparent PNG. 72 dpi: 1 pt = 1 px; Pango counts the tracking in 1/1024 pt. */
const setLine = (text, colour, size, fontfile) =>
  sharp({
    text: {
      text: `<span foreground="${colour}" letter_spacing="${Math.round(MOTTO.tracking * size * 1024)}">${escapeMarkup(text)}</span>`,
      font: `${FONT} ${size}`,
      fontfile,
      dpi: 72,
      rgba: true,
    },
  })
    .png()
    .toBuffer();

/**
 * The motto in capitals on one line, at MOTTO.size px or smaller: its visible pixels at most `maxWidth` wide.
 * @returns {Promise<{ text: Buffer, shadow: Buffer, box: { left: number, top: number, width: number, height: number } }>}
 */
export async function mottoLine(motto, { maxWidth = Infinity, fontFile = resolve(FONT_FILE) } = {}) {
  if (!existsSync(fontFile)) throw new Error(`site card: font not found at ${fontFile} — run from the repository root`);
  const capitals = motto.toUpperCase();
  for (let size = MOTTO.size; size >= 1; ) {
    const text = await setLine(capitals, CREAM, size, fontFile);
    const box = await visibleBox(text);
    if (box.width <= maxWidth) return { text, shadow: await setLine(capitals, INK, size, fontFile), box };
    // In proportion, and always a step down.
    size = Math.min(size - 0.25, Math.floor((size * maxWidth * 4) / box.width) / 4);
  }
  throw new Error(`site card: the motto does not fit ${maxWidth} px on one line: ${JSON.stringify(motto)}`);
}

/**
 * The ground, raw RGB pixels the size of the card: at each one the tile, the veil over it, then the
 * grain in overlay, tile and grain repeated from the top left corner as the header's backgrounds are.
 * Computed here with the formula of the CSS (`mix-blend-mode: overlay` of a translucent layer), not by
 * sharp's `composite`: its `overlay` takes a layer's colour already multiplied by its alpha, so a
 * translucent grain darkens the brown where the header's lightens it.
 */
async function ground(tileFile) {
  const read = (image) => image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [tile, grain] = await Promise.all([read(sharp(tileFile)), read(sharp(Buffer.from(GRAIN.svg)))]);
  const { width, height } = SITE_CARD_SIZE;
  const at = ({ info }, x, y) => ((y % info.height) * info.width + (x % info.width)) * 4;
  const data = Buffer.alloc(width * height * 3);
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const t = at(tile, x, y);
      const g = at(grain, x, y);
      const alpha = (grain.data[g + 3] / 255) * GRAIN.opacity;
      for (let c = 0; c < 3; c++) {
        const under = (tile.data[t + c] * (1 - VEIL.alpha) + VEIL.rgb[c] * VEIL.alpha) / 255;
        const over = grain.data[g + c] / 255;
        const overlay = under <= 0.5 ? 2 * under * over : 1 - 2 * (1 - under) * (1 - over);
        data[i++] = Math.round(255 * (under * (1 - alpha) + overlay * alpha));
      }
    }
  }
  return data;
}

/** The plate's shadow: its own silhouette, in ink, blurred, on a transparent card. */
async function plateShadow(plate, left, top) {
  const { opacity, blur, down } = PLATE_SHADOW;
  const { data, info } = await sharp(plate).ensureAlpha().extractChannel(3).linear(opacity, 0).raw().toBuffer({ resolveWithObject: true });
  const silhouette = await sharp({ create: { width: info.width, height: info.height, channels: 3, background: INK } })
    .joinChannel(data, { raw: { width: info.width, height: info.height, channels: 1 } })
    .png()
    .toBuffer();
  // Laid on the card before the blur: it spreads past the plate's own edges.
  const laid = await sharp({ create: { ...SITE_CARD_SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: silhouette, left, top: top + down }])
    .png()
    .toBuffer();
  return sharp(laid).blur(blur).png().toBuffer();
}

/**
 * The card, a JPEG.
 * @param {string} motto  `header.subtitle` of siteContent()
 * @param {{ root?: string, fontFile?: string }} [options]
 * @returns {Promise<Buffer>}
 */
export async function siteCardJpeg(motto, { root = process.cwd(), fontFile = resolve(root, FONT_FILE) } = {}) {
  if (!motto) throw new Error('site card: content/site.yml has no `header.subtitle`');
  const { width, height } = SITE_CARD_SIZE;

  const plate = await sharp(resolve(root, PLATE_FILE)).resize({ width: PLATE_WIDTH }).png().toBuffer();
  const plateBox = await visibleBox(plate);
  const line = await mottoLine(motto, { maxWidth: plateBox.width, fontFile });

  const bandsTop = height - BANDS.reduce((sum, band) => sum + band.height, 0);
  const blockTop = Math.round((bandsTop - (plateBox.height + GAP + line.box.height)) / 2);
  const plateLeft = Math.round((width - PLATE_WIDTH) / 2);
  const plateTop = blockTop - plateBox.top;
  const mottoLeft = Math.round((width - line.box.width) / 2) - line.box.left;
  const mottoTop = blockTop + plateBox.height + GAP - line.box.top;

  let y = bandsTop;
  const bands = BANDS.map((band) => {
    const layer = { input: { create: { width, height: band.height, channels: 3, background: band.colour } }, left: 0, top: y };
    y += band.height;
    return layer;
  });

  // Lossless until the JPEG: sharp composites after every other operation of a pipeline.
  const card = await sharp(await ground(resolve(root, textureSource('brun-rouille'))), { raw: { ...SITE_CARD_SIZE, channels: 3 } })
    .composite([
      { input: await plateShadow(plate, plateLeft, plateTop) },
      { input: plate, left: plateLeft, top: plateTop },
      { input: line.shadow, left: mottoLeft + MOTTO.shadow, top: mottoTop + MOTTO.shadow },
      { input: line.text, left: mottoLeft, top: mottoTop },
      ...bands,
    ])
    .removeAlpha()
    .png()
    .toBuffer();
  // 4:4:4: the bands and the thin cream rules between them keep their colours to their edges.
  return sharp(card).jpeg({ quality: 82, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer();
}
