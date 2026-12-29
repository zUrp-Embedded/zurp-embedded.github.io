// A product's poster is any picture a project chooses (ticket #198): whole on its social card whatever
// its proportions (src/lib/social-card.ts), and never too heavy for the site to be published
// (src/lib/poster-weight.mjs, src/lib/poster-images.ts). Every poster here is a drawing or a noise made
// by this file. Test 3 builds a site of its own, from a catalog of such posters, in a temporary root: it
// reads no dist/. Run with `npm test`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';

import { encodings, underCeiling } from '../src/lib/poster-weight.mjs';
import { socialCard } from '../src/lib/social-card.ts';
import { ROOT } from './support/altered-dist.mjs';

const MAX_BYTES = 600 * 1024; // scripts/check-dist.mjs

// 1 -------------------------------------------------------------------------------------------------
/** The card's place for a poster: a square of 576 px at 32 px from the top left corner. */
const [PLACE, AT] = [576, 32];

/** A poster `width` × `height`: a flat ground, a band of its own colour along each edge, a disc in the middle. */
const drawing = (width, height) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="#e3c98f"/>
    <rect width="100%" height="60" fill="#0050ff"/><rect y="${height - 60}" width="100%" height="60" fill="#00a040"/>
    <rect y="60" width="60" height="${height - 120}" fill="#d000d0"/><rect x="${width - 60}" y="60" width="60" height="${height - 120}" fill="#ff8000"/>
    <circle cx="${width / 2}" cy="${height / 2}" r="${Math.min(width, height) / 4}" fill="#2b1a0e"/>
  </svg>`)).png().toBuffer();

const card = async (poster) => Buffer.from(await (await socialCard(poster, 'Gizmo', 'Any poster', 'zUrp Embedded')).arrayBuffer());

/** The mean gap of the channels (0 to 255) of two images over a region of both. */
async function gap(a, b, region) {
  const [x, y] = await Promise.all([a, b].map((image) => sharp(image).extract(region).removeAlpha().raw().toBuffer()));
  return x.reduce((sum, v, i) => sum + Math.abs(v - y[i]), 0) / x.length;
}

test('1. the social card shows a poster whole, at its proportions, centred in the place of the square, the card\'s wall around it: wider than high, higher than wide, square', async (t) => {
  // The wall alone: the card of a poster that shows nothing.
  const wall = await card(await sharp({ create: { width: 8, height: 8, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer());
  // Each with its box on the card, written by hand.
  for (const [width, height, box] of [
    [1200, 600, { left: 32, top: 176, width: 576, height: 288 }],
    [600, 1200, { left: 176, top: 32, width: 288, height: 576 }],
    [1254, 836, { left: 32, top: 128, width: 576, height: 384 }],
    [300, 400, { left: 104, top: 32, width: 432, height: 576 }],
    [1254, 1254, { left: 32, top: 32, width: 576, height: 576 }],
  ]) {
    const what = `${width} × ${height}`;
    const poster = await drawing(width, height);
    const got = await card(poster);
    // The whole poster, edges included, scaled as it is to its box: neither cut nor stretched.
    const whole = await sharp({ create: { width: 1280, height: 640, channels: 3, background: '#1b1a18' } })
      .composite([{ input: await sharp(poster).resize(box.width, box.height, { fit: 'fill' }).png().toBuffer(), left: box.left, top: box.top }])
      .png()
      .toBuffer();
    const shown = await gap(got, whole, box);
    assert.ok(shown < 3, `${what}: the poster whole in its box (mean gap ${shown.toFixed(2)})`);
    // What is left of the place, on each side of the box, 16 px aside (a block of the JPEG): the wall.
    const sides = [
      { left: AT, top: AT, width: PLACE, height: box.top - AT - 16 },
      { left: AT, top: box.top + box.height + 16, width: PLACE, height: AT + PLACE - box.top - box.height - 16 },
      { left: AT, top: AT, width: box.left - AT - 16, height: PLACE },
      { left: box.left + box.width + 16, top: AT, width: AT + PLACE - box.left - box.width - 16, height: PLACE },
    ].filter((side) => side.width > 0 && side.height > 0);
    assert.equal(sides.length, width === height ? 0 : 2, `${what}: the place left on two sides, none for a square`);
    for (const side of sides) {
      const left = await gap(got, wall, side);
      assert.ok(left < 1, `${what}: the wall at ${JSON.stringify(side)} (mean gap ${left.toFixed(2)})`);
    }
    t.diagnostic(`${what}: mean gap to the whole poster ${shown.toFixed(2)}`);
  }
});

// 2 -------------------------------------------------------------------------------------------------
test('2. a poster keeps the settings of the page while every image holds under the ceiling; too heavy, its quality goes down, then its widest image goes, the last one narrows (src/lib/poster-weight.mjs)', async () => {
  const first = Array.from({ length: 13 }, function () { return this.next().value; }, encodings([600, 320], 78));
  assert.deepEqual(first.slice(0, 9).map((e) => `${e.widths} q${e.quality}`), ['320,600 q78', '320,600 q68', '320,600 q58', '320,600 q48', '320 q78', '320 q68', '320 q58', '320 q48', '256 q78']);

  // The weight of an image, told by hand: bytes per pixel at quality 78, less with the quality.
  const weighing = (perPixel) => ({ widths, quality }) => widths.map((w) => w * w * perPixel * (quality / 78));
  const chosen = (perPixel, widths) => underCeiling(widths, 78, weighing(perPixel), 'gizmo.png');
  const HEAD = [480, 720, 960, 1200];
  assert.deepEqual(await chosen(MAX_BYTES / 1200 ** 2, HEAD), { widths: HEAD, quality: 78 }, 'at the ceiling: nothing changes');
  assert.deepEqual(await chosen(0.43, HEAD), { widths: HEAD, quality: 68 }, 'a little over: the quality alone');
  assert.deepEqual(await chosen(0.72, HEAD), { widths: [480, 720, 960], quality: 68 }, 'far over: the widest image goes');
  assert.deepEqual(await chosen(3, [1000]), { widths: [512], quality: 58 }, 'one width: it narrows');
  // An image that is not the widest is weighed too.
  assert.deepEqual(await underCeiling([320, 600], 78, ({ quality }) => [100, quality > 60 ? MAX_BYTES + 1 : MAX_BYTES], 'gizmo.png'), { widths: [320, 600], quality: 58 });
  await assert.rejects(underCeiling([600], 78, () => [MAX_BYTES + 1], 'gizmo.png'), /gizmo\.png stays over 614400 bytes/);
});

// 3 -------------------------------------------------------------------------------------------------
/**
 * The heaviest noise found for these encoders: squares of 2 px, each channel at 0 or 255 by a
 * generator of fixed seed (white noise loses its grain when the image is reduced, squares of 2 px do not).
 */
async function noise(width, height) {
  const [w, h] = [width / 2, height / 2].map(Math.ceil);
  const data = Buffer.alloc(w * h * 3);
  for (let i = 0, state = 198; i < data.length; i++) {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    data[i] = (state >>> 16) & 1 ? 255 : 0;
  }
  const large = await sharp(data, { raw: { width: w, height: h, channels: 3 } }).resize(w * 2, h * 2, { kernel: 'nearest' }).png().toBuffer();
  return sharp(large).extract({ left: 0, top: 0, width, height }).png().toBuffer();
}

/** The posters of the site built here: its product's slug, its size, whether it is a noise. */
const POSTERS = {
  'noise-square': { size: [1254, 1254], noisy: true },
  'noise-high': { size: [1254, 1881], noisy: true },
  'noise-strip': { size: [600, 3000], noisy: true },
  'plain-wide': { size: [1254, 836], noisy: false },
};

test('3. a site whose products have very noisy posters, square or not, is built and passes scripts/check-dist.mjs: every image under the ceiling, every poster at its proportions, at the same addresses; a light poster keeps every width', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'zurp-posters-'));
  try {
    // The site's own code and texts, its dependencies linked, a simulator of these products alone.
    for (const name of ['src', 'public', 'content', 'scripts', 'zurp-o-matic', 'astro.config.mjs', 'package.json', 'zurp-o-matic.yml']) cpSync(join(ROOT, name), join(root, name), { recursive: true });
    symlinkSync(join(ROOT, 'node_modules'), join(root, 'node_modules'));
    for (const [slug, { size, noisy }] of Object.entries(POSTERS)) {
      const assets = join(root, 'catalog-simulator', 'repos', slug, '9_Assets');
      mkdirSync(assets, { recursive: true });
      writeFileSync(join(assets, 'poster.png'), await (noisy ? noise : drawing)(...size));
      writeFileSync(join(assets, 'zurp.yml'), `name: ${slug}\nsection: tools\nstatus: wip\nposter: poster.png\ntagline: { en: A poster, fr: Une affiche }\ncategory: Test\n`);
    }
    const run = (...args) => promisify(execFile)(process.execPath, args, { cwd: root, maxBuffer: 1e8, env: { ...process.env, ZURP_CATALOG: 'simulator', ASTRO_TELEMETRY_DISABLED: '1' } });
    await run(join('node_modules', 'astro', 'bin', 'astro.mjs'), 'build');
    const dist = join(root, 'dist');
    const { stdout } = await run(join('scripts', 'check-dist.mjs')); // it exits 1 on an image too heavy
    assert.match(stdout, /— 4 product\(s\): /);

    const home = readFileSync(join(dist, 'index.html'), 'utf8');
    for (const [slug, { size: [width, height], noisy }] of Object.entries(POSTERS)) {
      const page = readFileSync(join(dist, slug, 'index.html'), 'utf8');
      const candidates = (img) => img.match(/ srcset="([^"]*)"/)[1].split(', ').map((c) => c.split(' '));
      const top = candidates(page.match(/<img\b[^>]*data-poster="own"[^>]*>/)[0]);
      const tile = candidates(home.match(new RegExp(`<img\\b[^>]*/${slug}\\.[^>]*data-catalog-tile[^>]*>`))[0]);
      const og = new URL(page.match(/property="og:image" content="([^"]*)"/)[1]).pathname;
      const files = [...tile, ...top, [og, null], [`/brand/posters/${slug}.webp`, null]];
      const said = [];
      for (const [url, descriptor] of files) {
        const file = join(dist, url);
        const meta = await sharp(file).metadata();
        const bytes = statSync(file).size;
        said.push(`${meta.width} px ${bytes}`);
        assert.ok(bytes <= MAX_BYTES, `${slug}: ${url} weighs ${bytes} bytes`);
        assert.equal(meta.format, url.endsWith('.jpg') ? 'jpeg' : 'webp', url);
        assert.ok(Math.abs(meta.height - (meta.width * height) / width) <= 1, `${slug}: ${url} is ${meta.width} × ${meta.height}, the poster ${width} × ${height}`);
        if (descriptor) assert.equal(`${meta.width}w`, descriptor, `${slug}: ${url} is as wide as its srcset says`);
      }
      const social = statSync(join(dist, 'brand', 'social', `${slug}.jpg`)).size;
      assert.ok(social <= MAX_BYTES / 2, `${slug}: its social card weighs ${social} bytes`);
      t.diagnostic(`${slug}: ${said.join(', ')}; social card ${social}`);

      // At the settings of the page, a noise is over the ceiling: without lighter ones, it stops the site.
      const poster = join(root, 'catalog-simulator', 'repos', slug, '9_Assets', 'poster.png');
      const asked = (await sharp(poster).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer()).length;
      assert.equal(asked > MAX_BYTES, noisy, `${slug}: ${asked} bytes at the page's settings`);
      if (!noisy) assert.deepEqual([tile, top].map((list) => list.map(([, w]) => w)), [['320w', '480w', '600w'], ['480w', '720w', '960w', '1200w']], `${slug}: every width`);
    }
    assert.deepEqual(readdirSync(join(dist, '_astro')).filter((f) => f.endsWith('.png') && Object.keys(POSTERS).some((slug) => f.startsWith(slug))), [], 'no original in dist/_astro/');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
