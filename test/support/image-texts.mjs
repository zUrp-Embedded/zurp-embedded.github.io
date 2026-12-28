// The texts the site bakes into its images, as wide as their fonts say: what test/image-texts.test.mjs
// measures and test/home.test.mjs shares (`advances`). Each image is made by the site's own code — the
// exported function its endpoint calls, with other words — and the text is measured on the pixels that
// come out. fontconfig is read once per process: `node test/support/image-texts.mjs <src/lib>` prints
// the measures of one process as JSON, for the test to compare several font configurations, and a copy
// of src/lib whose font names are wrong.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const FONTS = join(ROOT, 'src', 'assets', 'fonts');

/** The advance of each character of `text` in a TrueType file, in em: its `cmap` (format 4) and `hmtx` tables. */
export function advances(file, text) {
  const font = readFileSync(file);
  const table = Object.fromEntries(Array.from({ length: font.readUInt16BE(4) }, (_, i) => [font.toString('latin1', 12 + i * 16, 16 + i * 16), font.readUInt32BE(20 + i * 16)]));
  const subtables = Array.from({ length: font.readUInt16BE(table.cmap + 2) }, (_, i) => table.cmap + font.readUInt32BE(table.cmap + 8 + i * 8));
  const cmap = subtables.find((at) => font.readUInt16BE(at) === 4);
  const segments = font.readUInt16BE(cmap + 6); // twice their number: the length of each of its arrays
  const glyph = (code) => {
    let end = cmap + 14;
    while (font.readUInt16BE(end) < code) end += 2;
    const start = end + segments + 2;
    const delta = start + segments;
    const range = delta + segments;
    const [first, offset] = [font.readUInt16BE(start), font.readUInt16BE(range)];
    assert.ok(first <= code, `the font has a glyph for ${String.fromCodePoint(code)}`);
    const id = offset ? font.readUInt16BE(range + offset + (code - first) * 2) : code;
    return (id + font.readUInt16BE(delta)) & 0xffff;
  };
  const metrics = font.readUInt16BE(table.hhea + 34);
  const unitsPerEm = font.readUInt16BE(table.head + 18);
  return [...text].map((c) => font.readUInt16BE(table.hmtx + 4 * Math.min(glyph(c.codePointAt(0)), metrics - 1)) / unitsPerEm);
}

/**
 * The lines of text in a region of an image, from top to bottom: the width of each group of touching
 * rows that hold text. A pixel is text when its green is on the text's side of `level`.
 */
async function lineWidths(image, { left, top, right, bottom, level, dark = false }) {
  const { data, info } = await sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const lines = [];
  let line = null;
  for (let y = top; y < (bottom ?? info.height - top); y++) {
    const xs = [];
    for (let x = left; x < right; x++) if (data[(y * info.width + x) * info.channels + 1] < level === dark) xs.push(x);
    if (xs.length < 3) {
      line = null;
      continue;
    }
    if (!line) lines.push((line = { first: xs[0], last: xs[0] }));
    line.first = Math.min(line.first, xs[0]);
    line.last = Math.max(line.last, xs.at(-1));
  }
  return lines.map(({ first, last }) => last - first + 1);
}

/**
 * The words are one letter repeated, which no font here kerns with itself, once with each of these: one
 * letter does not tell two fonts apart. The `H` of Black Ops One is as wide as DejaVu Sans's, within
 * 2 %, but its `J` twice as wide; its `J` is close to DejaVu Sans Mono's, but not its `H`.
 */
export const LETTERS = ['H', 'J'];
const LEVEL = 107; // the green halfway between the cream of the texts (187) and the soot (26)

/**
 * The width, in px, of every text of TEXTS set in `letter`, as the modules of `lib` (src/lib, or a copy)
 * draw it. Each one fits its place without being shrunk: a shrunk text is as wide as its place, whatever
 * the font.
 */
export async function measureTexts(lib, letter) {
  const load = (name) => import(pathToFileURL(join(lib, name)).href);
  const out = {};
  const words = (name) => letter.repeat(TEXTS[name].n);

  const { mottoLine } = await load('site-card.mjs');
  out['site card, motto'] = (await mottoLine(words('site card, motto'))).box.width;

  const { socialCard, SOCIAL_CARD_WIDTH } = await load('social-card.ts');
  const poster = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#000' } }).png().toBuffer();
  const card = Buffer.from(await (await socialCard(poster, words('social card, name'), words('social card, slogan'), words('social card, signature'))).arrayBuffer());
  // The right column; the second line is the cream rule under the name's block.
  const lines = await lineWidths(card, { left: 640, top: 0, right: SOCIAL_CARD_WIDTH, level: LEVEL });
  assert.equal(lines.length, 4, `social card: name, rule, slogan, signature, not ${lines}`);
  [out['social card, name'], , out['social card, slogan'], out['social card, signature']] = lines;

  const { signaturePng, SIGNATURE_WIDTH } = await load('signature-image.mjs');
  const signature = await lineWidths(await signaturePng({ signature: words('signature, name'), subtitle: words('signature, subtitle') }), { left: 20, top: 20, right: SIGNATURE_WIDTH - 20, level: LEVEL });
  assert.equal(signature.length, 2, `signature: two lines, not ${signature}`);
  [out['signature, name'], out['signature, subtitle']] = signature;

  const { PLACEHOLDER_IDS, drawnPlaceholderWebp, placeholderContent } = await load('placeholder-posters.mjs');
  const content = placeholderContent(ROOT);
  const sheet = await drawnPlaceholderWebp(PLACEHOLDER_IDS[0], {
    ...content,
    slogan: words('placeholder, slogan'),
    office: words('placeholder, office'),
    posters: content.posters.map((p) => ({ ...p, title: words('placeholder, title'), drawnBy: words('placeholder, drawn by') })),
  });
  // Ink (26) on the cream of the strip, the orange of the band (100), the manila and the paper of the title block.
  for (const [name, region] of Object.entries({
    office: { left: 50, top: 48, right: 590, bottom: 88, level: 128 },
    slogan: { left: 50, top: 806, right: 1150, bottom: 862, level: 63 },
    title: { left: 566, top: 898, right: 1150, bottom: 956, level: 114 },
    'drawn by': { left: 566, top: 988, right: 852, bottom: 1020, level: 131 },
  })) {
    const found = await lineWidths(sheet, { ...region, dark: true });
    assert.equal(found.length, 1, `placeholder, ${name}: one line, not ${found}`);
    [out[`placeholder, ${name}`]] = found;
  }
  return out;
}

const [ARCHIVO, DISPLAY, MONO] = ['Archivo-Expanded-ExtraBold.ttf', 'BlackOpsOne-Regular.ttf', 'DejaVuSansMono.ttf'];

/** The font file, the number of letters, the size (px) and the letter spacing (px) of each text above, as the images are meant to set it. */
export const TEXTS = {
  'site card, motto': { font: ARCHIVO, n: 10, size: 28, spacing: 0.18 * 28 },
  'social card, name': { font: DISPLAY, n: 5, size: 92 },
  'social card, slogan': { font: DISPLAY, n: 20, size: 26, spacing: 3000 / 1024 },
  'social card, signature': { font: DISPLAY, n: 15, size: 20 },
  'signature, name': { font: DISPLAY, n: 24, size: 30 },
  'signature, subtitle': { font: DISPLAY, n: 25, size: 20, spacing: 2600 / 1024 },
  'placeholder, office': { font: MONO, n: 40, size: 17, spacing: 1 },
  'placeholder, slogan': { font: DISPLAY, n: 20, size: 44 },
  'placeholder, title': { font: DISPLAY, n: 16, size: 32 },
  'placeholder, drawn by': { font: MONO, n: 15, size: 20 },
};

/** The width of a text of TEXTS by the advances written in its font's file, the letter spacing between its letters, in px. */
export const wantedWidth = ({ font, n, size, spacing = 0 }, letter) => advances(join(FONTS, font), letter.repeat(n)).reduce((sum, a) => sum + a * size, 0) + (n - 1) * spacing;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const widths = {};
  for (const letter of LETTERS) widths[letter] = await measureTexts(resolve(process.argv[2]), letter);
  console.log(JSON.stringify(widths));
}
