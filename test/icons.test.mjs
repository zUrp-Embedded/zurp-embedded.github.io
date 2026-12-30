// The site's icons and the organisation's avatar (src/lib/site-icons.ts, ticket #229): the logo of the
// organisation is the human's file to the byte (test 1); each icon of dist/, read pixel by pixel, is
// that logo, whole, only reduced to the icon's size (test 2), at the sizes and in the formats its
// address promises, favicon.ico holding two (test 3); what reads them refuses the old drawing, the
// logo cropped, the logo with a white border, at each size (test 4); the original is not copied into
// dist/ (test 5). Tests 2, 3 and 5 read the dist/ the build wrote (the `## Test` sequence of
// CLAUDE.md builds first): without dist/, they are skipped and say so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const LOGO = join(ROOT, 'src', 'assets', 'brand', 'zurp-embedded-logo.png');
const LOGO_SHA256 = 'f7d421d9fbe4edc66bc2e416aa1e895113c88b3b80b5b973ef9191b63fbff60a';

// The PNG icons and their size in px, written here by hand; favicon.ico holds the sizes of ICO_SIZES.
const PNG_ICONS = { 'favicon-16.png': 16, 'favicon-32.png': 32, 'apple-touch-icon.png': 180, 'icon-192.png': 192, 'brand/avatar.png': 480 };
const ICO_SIZES = [16, 32];
const SIZES = [...new Set([...ICO_SIZES, ...Object.values(PNG_ICONS)])];

const built = existsSync(join(DIST, 'index.html'));
const skip = !built && 'no dist/: run the build first';
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

// Where the logo shows what, in px of its 800 × 800, read on the drawing by eye.
const COLOURS = {
  cream: ([r, g, b]) => r > 180 && g > 170 && b > 140,
  orange: ([r, g, b]) => r > 180 && g < 150 && b < 90,
  brown: ([r, g, b]) => r < 140 && g < 100 && b < 90,
};
const POINTS = [
  ['a corner', 'brown', 25, 25],
  ['a corner', 'brown', 775, 25],
  ['a corner', 'brown', 25, 775],
  ['a corner', 'brown', 775, 775],
  ['the lower side of the box', 'cream', 229, 633],
  ['the inside of the box, empty', 'brown', 229, 500],
  ['the foot of the tick, right of the box', 'orange', 540, 540],
  ['the top of the tick', 'orange', 675, 240],
];
// The mean gap to the logo reduced, per channel, of 255. A crop of 4 px of the 800 on each side, the
// smallest of test 4, is at 1.70 or more at each size.
const MAX_GAP = 1;

const rgb = (image) => image.removeAlpha().toColourspace('srgb').raw().toBuffer();

/** What is wrong with `bytes`, a PNG expected to be the whole logo at `size` px: nothing, or why. */
async function iconProblems(bytes, size) {
  const { format, width, height } = await sharp(bytes).metadata();
  if (format !== 'png' || width !== size || height !== size) return [`${format} of ${width} × ${height} px, expected a PNG of ${size} × ${size}`];
  if (!(await sharp(bytes).stats()).isOpaque) return ['not opaque'];
  const problems = [];
  const [shown, logo] = await Promise.all([rgb(sharp(bytes)), rgb(sharp(LOGO).resize(size, size))]);
  for (const [what, colour, x, y] of POINTS) {
    const at = 3 * (Math.floor((y * size) / 800) * size + Math.floor((x * size) / 800));
    const pixel = [...shown.subarray(at, at + 3)];
    if (!COLOURS[colour](pixel)) problems.push(`${what} is rgb(${pixel}), not ${colour}`);
  }
  const gap = shown.reduce((sum, value, i) => sum + Math.abs(value - logo[i]), 0) / shown.length;
  if (gap > MAX_GAP) problems.push(`${gap.toFixed(2)} from the logo reduced, ${MAX_GAP} at most`);
  return problems;
}

/** The images of an ICO file: the size its directory gives, the bytes. */
function icoImages(bytes) {
  assert.deepEqual([bytes.readUInt16LE(0), bytes.readUInt16LE(2)], [0, 1], 'an icon file');
  return Array.from({ length: bytes.readUInt16LE(4) }, (_, i) => {
    const entry = 6 + 16 * i;
    assert.equal(bytes[entry], bytes[entry + 1], 'square');
    const offset = bytes.readUInt32LE(entry + 12);
    return { size: bytes[entry], png: bytes.subarray(offset, offset + bytes.readUInt32LE(entry + 8)) };
  });
}

test('1. the logo is the human\'s file, to the byte: a PNG of 800 × 800 px', async () => {
  assert.equal(sha256(readFileSync(LOGO)), LOGO_SHA256);
  const { format, width, height } = await sharp(LOGO).metadata();
  assert.deepEqual([format, width, height], ['png', 800, 800]);
});

test('2. each PNG icon of dist/ is the whole logo, reduced to its size', { skip }, async () => {
  for (const [file, size] of Object.entries(PNG_ICONS)) assert.deepEqual(await iconProblems(readFileSync(join(DIST, file)), size), [], `dist/${file}`);
});

test('3. favicon.ico holds the whole logo at 16 and 32 px', { skip }, async () => {
  const images = icoImages(readFileSync(join(DIST, 'favicon.ico')));
  assert.deepEqual(images.map(({ size }) => size), ICO_SIZES);
  for (const { size, png } of images) assert.deepEqual(await iconProblems(png, size), [], `dist/favicon.ico, ${size} px`);
});

// The icons before the logo, « Low-Tech & DIY »: the crop on the cat (favicon-32.png) and the whole
// sticker on its white square (icon-192.png, here at 48 px), as WebP.
const OLD_CROP = 'UklGRuABAABXRUJQVlA4INQBAADwBwCdASogACAAPqlAm0mmI6KhN/qoAMAVCWwAtPQVjygIl8YB2VW/HOe/IMxaIuW3d6t8N6qmWgaAXC6mTngtRW/w07mB2RAA/v6x0buKE4fx70mJg/2Tv2OhSq5q+r72fngprb8fP7TM7X/DUeVSxf35Jz+Nvhw3fkFdhQ51/mYLF/+3C4g7fsLLQF+iJgNGyKJY3z3U/NNIeJyKqp4KXm9r/nHQq36JFU1P2+p2QHrACwKIfqf/kN8Wzz/3Axq/tjOsH3c//Pf8hOvBq+3kHPLiA8bFM7JWyQKLeSR02WCeFAL7EA1au335wKMNZAGrvTE0p5ojAZiDarW4wooFJErvupUd5PGxsE5i67CNfH3CQNZ4iutq2xTUijgrzG+frP9Ny3xZfVJtDW+CpxIU4gskfWMXn7Y+4FSEfQ24m6bw+endrEJV+DBgrJPFVj6pKskVJ4wlEykmsY0JgxOVWUYGjwh65b+A75zuLYkuf7sd4H7n0KwYqluB1+JQgX9PWUx5W/EMLki+Pbf50FtYDUzNnljb8+ypsPvkNZIEacyZXUsBXqCXAcq9mkN9mSdgEZfveZNQeXnj2f7m7xuRXgVWoy0Zr8t+v8VPUumLAn0BgAA=';
const OLD_WHOLE = 'UklGRpwCAABXRUJQVlA4IJACAACwDACdASowADAAPrVMn0unJCKhqqlY4BaJbADNAxs1dYEba9QG2Q/XLeV+er6MnqAehL0nXlO1hnHXKk4EaSNnhHdVMqi3MoPoqLM4elrOuf5nWJKxRi7yoZO0th0ZyxfF1CJIux4kqlqFgTK2oAD+/sIeQEEsv+dwOn8PwOYjtHaN9Y2b5uIA5qkioPcG+/eR8Sxib31o9F4Ex9CTLP9dlunkR8xA/zYb8CtIuiSAYPf2XDAqHZS4QaDe52ruZ1D+DLQ/TB3obFKn8o3sXIx3VqtLQbNXpihsq94KQmE6QVn01o532on9whK/yh9lidnR1+hmOHLeCB6RLY7R5Wa3iaKPiLdjG1UmZpRN87uiIETZpVo0M9to54BCwaPBchcK0226NapQbJkg/OwcXizVThvKbBVcFURfVvwmtA2sC7/beqY+xBEQiiGFO+KJ8tixdKnSTw6MFATiPg86MhbEVfiRx9/2QRpm/TT3qb4twJb6tJRP3f/ixTZBGZDoa9UhNyRQFBPNTsqmj+O2sqTW4WTCA9SMuBx2jIPWL6/VyumPUIVATat0cCzC09bgUd52F/oxOQJysu6oSa/OD5h4IR75LjOv1rF4sNQeW6TGytqFUcPaZM8QzKGsDs/UFJKHyx7ttyNZ1AHIeU7m66LJ3JGB+f+BgAp0bs9fF0CaLwck9AR4p9z+dptCRD0GN5+I2bXcs9yI7tF/hC+GAMIaa+nsjYmwPG5jgN5jAnFLd2aPN6zbVarVXD4KmuBAWTk3LqjwdhTY5Dmr9BtDb8S1RnVQRCuiknumX6uvgUwsNKexkKjIbe8zDznRaEDEW/3cdOlWv2/1q9Nj7rO95SgFTzd+6lZP2/iLQRs9kAAAAA==';

test('4. refused at each size: the old drawing, the logo cropped, the logo with a white border', async () => {
  const png = (image) => image.png().toBuffer();
  const cropped = (px) => png(sharp(LOGO).extract({ left: px, top: px, width: 800 - 2 * px, height: 800 - 2 * px }));
  const bordered = (image, px) => png(sharp(image).extend({ top: px, bottom: px, left: px, right: px, background: '#fff' }));
  const reduced = async (image, size) => png(sharp(await image).resize(size, size));
  for (const size of SIZES) {
    assert.deepEqual(await iconProblems(await reduced(LOGO, size), size), [], `${size} px: the logo reduced is accepted`);
    const refused = {
      'the old crop on the cat': reduced(Buffer.from(OLD_CROP, 'base64'), size),
      'the old sticker on white': reduced(Buffer.from(OLD_WHOLE, 'base64'), size),
      'the logo cropped by 4 px of 800': reduced(cropped(4), size),
      'the logo cropped by 80 px of 800': reduced(cropped(80), size),
      'the logo in a white border of 4 px of 800': reduced(bordered(LOGO, 4), size),
      'the logo in a white border of 80 px of 800': reduced(bordered(LOGO, 80), size),
      'the logo in a white border of 1 px of the icon': bordered(await reduced(LOGO, size - 2), 1),
    };
    for (const [what, bytes] of Object.entries(refused)) assert.notDeepEqual(await iconProblems(await bytes, size), [], `${size} px: ${what}`);
  }
});

test('5. the original of the logo is not copied into dist/', { skip }, () => {
  const files = readdirSync(DIST, { recursive: true }).map((file) => join(DIST, file)).filter((file) => statSync(file).isFile());
  const { size } = statSync(LOGO);
  assert.deepEqual(files.filter((file) => statSync(file).size === size && sha256(readFileSync(file)) === LOGO_SHA256), []);
});
