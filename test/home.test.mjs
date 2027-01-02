// The tests of the zUrp Embedded plate (charte rév. C), the site's signature: the home page's visible
// title (scripts/lib/check-home.mjs, run by scripts/check-dist.mjs on dist/index.html), the README
// plate /brand/zurp-plate.webp and the site's social card /brand/site-card.jpg, both from the same
// source; and (test 8) the images the pages show, each a file of dist/, a product without a poster
// (the simulator's Berserker) showing the provisional poster its slug picks (src/lib/placeholder-posters.mjs)
// on its tile and in its social card, never a poster URL. Run with `npm test`. Tests 3 to 8 read the dist/ the
// build wrote (the `## Test` sequence of CLAUDE.md builds first): without dist/, they are skipped
// and say so. Tests 10 and 11: a section and a status out of content/catalog.yml, shown under their
// value (src/lib/shelves.mjs, src/lib/content.mjs), and in dist/ the simulator's Sphinx and Golem.
// Tests 12 to 19 (tickets #84 and #90): the home page's exhibit — the certificate of the Nyan Cat on
// its clipboard, the larger part, enlarged in the page by a click, its registration slip beside it,
// headed by the Bureau of Measures (ticket #174), the pitch in its OBJECT box, the link to the organisation in its ON FILE AT box — as the guard reads
// it (scripts/lib/check-home.mjs: homeExhibitProblems, exhibitStyleProblems,
// certificateStyleProblems), the reflow of its texts (scripts/lib/check-reflow.mjs,
// textsReflowCheck), the certificate's source and the texts of content/; tests 16 and 17 read dist/.
// Test 20 (ticket #105): the clipboard bare, its clip on the certificate (clipboardStyleProblems).
// Test 21 (ticket #126): the certificate's button named by what it does and by what the certificate
// shows (accessibleNameOf), its `aria-label` alone of before failing; tests 16 and 17 read it in dist/.
// Tests 22 to 24 (ticket #143): the registration slip on perforated paper, square and straight
// (registrySlipProblems; its head, the Bureau: test 22b, ticket #174), the catalog two tiles wide (catalogLayoutProblems); test 23b (ticket #173):
// its sections of one product two by two, those of several across; test 23c (ticket #197): the width its
// posters are announced at (posterSizesProblems); test 24 reads dist/.
// Test 25 (ticket #145): the four sections of the catalog, their order, their titles in both languages
// and their shelves, written out here; test 25b (ticket #243): its statuses, those of zurp-o-matic.yml.
// Tests 26 to 29 (ticket #151): the site's social card (src/lib/site-card.mjs) — its ground, the tile,
// the veil and the grain of the header, and its bands, each guard failing on the card it refuses; the
// motto, its place under the plate, its text from content/, its size; its font, the vendored file.
// Tests 30 and 31 (ticket #207): a tile of the catalog under the pointer (tileHoverProblems), on the
// sources and on dist/.
//
// The page below is written as Astro builds it (compressed HTML, the variants' names
// `<source>.<hash>_<hash>.webp`); the site's name is written here so that a test fails when the
// check stops reading it, not when someone edits a word.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

import { BUREAU_RULE, BUREAU_TITLE_EMS, CATALOG_NARROW, CATALOG_SPLIT, CATALOG_TILES, CATALOG_WIDE, CERTIFICATE_WIDE, CLIPBOARD_IMAGE, CLIP_JAW, CLIP_WIDTHS, HOME_CERTIFICATE, HOME_PLATE, PITCH_MAX, POSTER_SIZES, REGISTRY_BOXES, accessibleNameOf, catalogLayoutProblems, certificateStyleProblems, clipboardStyleProblems, exhibitStyleProblems, homeExhibitProblems, homePlateProblems, homeTitleShownProblems, pitchProblems, posterSizesProblems, registrySlipProblems, tileHoverProblems, TILE_HOVER } from '../scripts/lib/check-home.mjs';
import { perforationProblems, slipStyleProblems } from '../scripts/lib/check-slip.mjs';
import { homeTexts, textsReflowCheck } from '../scripts/lib/check-reflow.mjs';
import { TILTED } from '../scripts/lib/check-style.mjs';
import { tags, textOf } from '../scripts/lib/check-shell.mjs';
import { PLATE_DRAWN, PLATE_SHOWN, SHELL_MATTER } from '../scripts/lib/check-shell.mjs';
import { PALETTE, parseColour } from '../scripts/lib/check-charte.mjs';
import { GRAIN, VEIL, mottoLine, siteCardJpeg } from '../src/lib/site-card.mjs';
import { PLACEHOLDER_IDS, placeholderContent, placeholderFor } from '../src/lib/placeholder-posters.mjs';
import { badgeStatus, catalogContent, fill, inlineMarkdown, readMarkdown, sectionTitle, siteContent, statusLabel } from '../src/lib/content.mjs';
import { shelvesOf } from '../src/lib/shelves.mjs';
import { readConfig } from '../zurp-o-matic/config.mjs';
import { pageInLanguage } from '../scripts/lib/check-languages.mjs';
import { SITE_LANGS } from '../src/lib/languages.mjs';
import { assertRefused, stylesheetLinks } from './support/altered-dist.mjs';
import { advances } from './support/image-texts.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const PLATE_SOURCE = join(ROOT, 'src', 'assets', 'brand', `${HOME_PLATE}.png`);
// The plate the charter validated (design/zurp-embedded-plaque.png of the workshop), byte for byte.
const PLATE_SHA256 = '425383b7f47dd511ae2d72379c97dc6ab45998c6bc1f471668aa6f7e70ff59ac';
const MAX_BYTES = 600 * 1024; // scripts/check-dist.mjs
const PLATE_WIDTH = 800; // BRAND_PLATE_WIDTH, src/lib/brand-images.ts
const CARD = { width: 1200, height: 630 }; // SITE_CARD_SIZE, src/lib/site-card.mjs
const CREAM = { r: 0xef, g: 0xe6, b: 0xd0 }; // --cream, src/layouts/V2Layout.astro
const NAME = 'zUrp Embedded';
// The provisional poster the simulator's Berserker, without a poster, shows (placeholderFor('berserker')).
const BERSERKER_DRAWING = 'shielded-antenna';

const v = (w) => `/_astro/${HOME_PLATE}.Ab1x_Z2qwe${w}.webp`;
const PLATE_SIZES = '(max-width: 419.98px) calc(103.82vw - 124.6px), (max-width: 859.98px) 311px, 467px';
const IMG = `<img src="${v(934)}" srcset="${v(467)} 467w, ${v(934)} 934w, ${v(1401)} 1401w" alt="zUrp Embedded" sizes="${PLATE_SIZES}" class="shell-plate" data-home-plate loading="eager" fetchpriority="high" width="934" height="311" decoding="async">`;
const H1 = `<h1 class="shell-full-title"><a class="shell-home" href="/" aria-current="page" data-shell="home">${IMG}</a></h1>`;
const page = ({ h1 = H1, before = '', after = '' } = {}) =>
  `<!DOCTYPE html><html lang="en"><body><header class="shell-bar shell-full" data-shell="header"><div class="shell-full-inner">${before}${h1}<p class="shell-devise" data-shell="devise">Motto</p></div></header>` +
  `<main class="home"><div class="exhibit" data-home="exhibit"><dl class="registry" data-home="registry"><div class="registry-box" data-registry="object"><dt class="registry-label">OBJECT</dt><dd class="pitch" data-home="pitch">Pitch</dd></div></dl></div><h2 id="catalog-title">Catalog</h2></main>${after}</body></html>`;
const problems = (html, name = NAME) => homePlateProblems(html, 'p', { name }).join('\n');

test('1. the home page as the site builds it: no problem', () => {
  assert.equal(problems(page()), '');
});

test('2. a hidden title, a title without the plate, another image, another alt text, a plate not a link to /, a title under <main>, a plate announced at another width than the full header shows its picture at, 467 px for 450 px of drawing (ticket #177): each fails', () => {
  assert.match(problems(page({ h1: `<h1>${NAME}</h1>` })), /0 image/);
  // Hidden by the CSS, whatever the class: the title, what is around it, the plate, its link; at one width too.
  const shown = (css, html = page()) => homeTitleShownProblems(html, css, 'p').join('\n');
  const SR_ONLY = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0';
  const HEADER_CSS = stylesOf('src/components/v2/SiteHeader.astro');
  assert.equal(shown(`${HOME_CSS}${HEADER_CSS}`), '', 'the styles of src/ as written');
  assert.match(shown(`${HOME_CSS}${HEADER_CSS}.unseen{${SR_ONLY}}`, page({ h1: H1.replace('class="shell-full-title"', 'class="shell-full-title unseen"') })), /^p: the <h1> is hidden \(clip-path: inset\(50%\)\) — at every width read$/m);
  for (const hiding of ['display:none', 'visibility:hidden', 'opacity:0', 'clip:rect(0, 0, 0, 0)', 'clip-path:inset(50%)', 'width:1px', 'height:0', 'max-height:0px']) {
    const said = `(${hiding.replace(':', ': ')})`;
    assert.equal(shown(`.shell-full-title{${hiding}}`), `p: the <h1> is hidden ${said} — at every width read`);
    for (const around of ['.shell-full', '.shell-home', '[data-home-plate]']) assert.ok(shown(`${around}{${hiding}}`).includes(said.slice(1)), `${around}: ${hiding}`);
  }
  assert.match(shown('@media (width<860px){.shell-full-title{display:none}}'), /the <h1> is hidden \(display: none\) — at 320, 390, 859 px/);
  assert.equal(shown('.shell-full-title{display:flex;visibility:visible;opacity:calc(1 - var(--shell-p, 0));width:100%;max-height:none;clip-path:none}.shell-compact{visibility:hidden}'), '');
  assert.match(problems(page({ h1: H1.replace('<h1 ', '<h1 hidden ') })), /hidden attribute/);
  assert.match(problems(page({ h1: H1.replace('<h1 ', '<h1 aria-hidden="true" ') })), /aria-hidden/);
  assert.match(problems(page({ h1: '' })), /0 <h1>/);
  assert.match(problems(page({ after: '<h1>Again</h1>' })), /2 <h1>/);
  // The plate as the title, the text title it replaced beside it: two <h1>.
  assert.match(problems(page({ before: '<h1>ZURP EMBEDDED · BUREAU OF MEASURES</h1>' })), /2 <h1>/);
  assert.match(problems(page({ h1: H1.replace(' data-home-plate', '') })), /0 marked data-home-plate/);
  assert.match(problems(page({ h1: H1.replace('</a></h1>', '</a><img src="/x.webp" alt=""></h1>') })), /2 image\(s\)/);
  assert.match(problems(page({ h1: H1.replace('alt="zUrp Embedded"', 'alt="zUrp Embedded logo"') })), /alt text is "zUrp Embedded logo", expected the site's name "zUrp Embedded"/);
  assert.match(problems(page(), 'zUrp Astronomics'), /expected the site's name "zUrp Astronomics"/);
  assert.match(problems(page({ h1: H1.replace('href="/"', 'href="/gremlin/"') })), /plate links to "\/gremlin\/", expected "\/"/);
  assert.match(problems(page({ h1: `<h1 class="shell-full-title">${IMG}</h1>` })), /plate is not a link/);
  assert.match(problems(page({ h1: H1.replaceAll(`${HOME_PLATE}.`, 'zurp-embedded-badge.') })), /not a WebP re-encoded from zurp-embedded-plaque/);
  assert.match(problems(page({ h1: H1.replace(`${v(467)} 467w`, '/_astro/zurp-embedded-plaque.Ab1x.png 467w') })), /zurp-embedded-plaque\.Ab1x\.png" is not a WebP/);
  assert.match(problems(page({ h1: H1.replace(`src="${v(934)}"`, 'src="/_astro/other.Ab1x.webp"') })), /"\/_astro\/other\.Ab1x\.webp" is not a WebP/);
  assert.match(problems(page({ h1: H1.replace(', 467px"', ', 168px"') })), /shown "168px" wide on a wide screen .* expected 467px, the width the full header shows its picture at/);
  assert.match(problems(page({ h1: H1.replace(', 467px"', ', 1080px"') })), /shown "1080px" wide/);
  assert.match(problems(page({ h1: H1.replace(` sizes="${PLATE_SIZES}"`, '') })), /shown "" wide/);
  // The width of before ticket #156, that of the drawing alone, those of the three columns' plate, and the charter's widest: the plate is never shown at them.
  for (const width of [420, 440, 450, 540, 760]) assert.match(problems(page({ h1: H1.replace(', 467px"', `, ${width}px"`) })), new RegExp(`shown "${width}px" wide`));
  // The step between the header's two versions, 860 px (ticket #168): the sizes of before it, or a step elsewhere, announce a width the plate has not.
  assert.match(problems(page({ h1: H1.replace(PLATE_SIZES, '(max-width: 419.98px) calc(103.82vw - 124.6px), (max-width: 639.98px) 311px, 467px') })), /^p: the plate's sizes announce 467 px at a window of 640 px, where the full header shows its picture 311\.5 px wide$/);
  assert.match(problems(page({ h1: H1.replace('859.98px', '1023.98px') })), /^p: the plate's sizes announce 311 px at a window of 860 px, where the full header shows its picture 467\.2 px wide$/);
  // Under 420 px it narrows with the screen: the sizes of before ticket #177, one that stays, one that cannot be read.
  assert.match(problems(page({ h1: H1.replace('(max-width: 419.98px) calc(103.82vw - 124.6px)', '(max-width: 401.98px) calc(100vw - 120px)') })), /^p: the plate's sizes announce 200 px at a window of 320 px, where the full header shows its picture 207\.6 px wide$/);
  assert.match(problems(page({ h1: H1.replace('(max-width: 419.98px) calc(103.82vw - 124.6px), ', '') })), /^p: the plate's sizes announce 311 px at a window of 320 px/);
  assert.match(problems(page({ h1: H1.replace('103.82vw - 124.6px', '100% - 5em') })), /^p: the plate's sizes announce no length that can be read at a window of 320 px/);
  assert.equal(PLATE_SHOWN.wide, 450, 'the width common to the three sites, of the plate as it shows, the human\'s of 2026-12-28');
  assert.equal(Math.round(PLATE_SHOWN.wide / PLATE_DRAWN), 467);
  const moved = page({ h1: '' }).replace('<main class="home">', `<main class="home">${H1}`);
  assert.match(problems(moved), /comes after <main>/);
});

const built = existsSync(join(DIST, 'index.html'));

test('3. the plate of the site is the plate of the charter, byte for byte: 2172 × 724, RGBA, a transparent corner', async () => {
  const bytes = readFileSync(PLATE_SOURCE);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), PLATE_SHA256);
  const meta = await sharp(bytes).metadata();
  assert.deepEqual([meta.width, meta.height, meta.channels], [2172, 724, 4]);
  const { data: alpha, info } = await sharp(bytes).extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  const corners = [0, info.width - 1, (info.height - 1) * info.width, info.height * info.width - 1].map((i) => alpha[i]);
  assert.deepEqual(corners, [0, 0, 0, 0], `the four corners' alpha: ${corners}`);
});

test('4. the built home page shows the plate as its title, every variant under the ceiling', { skip: !built && 'no dist/: run the build first' }, (t) => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  assert.equal(problems(html), '');
  const srcset = html.match(/<img\b[^>]*data-home-plate[^>]*>/)[0].match(/srcset="([^"]*)"/)[1];
  const files = srcset.split(',').map((c) => c.trim().split(/\s+/)[0]);
  assert.ok(files.length >= 2, `the plate is served at several sizes: ${srcset}`);
  for (const url of files) {
    const size = statSync(join(DIST, url)).size;
    assert.ok(size <= MAX_BYTES, `dist${url}: ${size} bytes > ${MAX_BYTES}`);
    t.diagnostic(`dist${url}: ${size} bytes`);
  }
});

/** The mean gap per channel between two images' raw pixels. */
const gap = (a, b) => a.reduce((sum, x, i) => sum + Math.abs(x - b[i]), 0) / a.length;

test('5. /brand/zurp-plate.webp is the plate, 800 px wide, its proportions kept, its transparency kept, under the ceiling', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  const source = await sharp(PLATE_SOURCE).metadata();
  const bytes = readFileSync(join(DIST, 'brand', 'zurp-plate.webp'));
  const plate = await sharp(bytes).metadata();
  assert.equal(plate.format, 'webp');
  assert.equal(plate.width, PLATE_WIDTH);
  assert.equal(plate.height, Math.round((PLATE_WIDTH * source.height) / source.width), `${plate.width} × ${plate.height}, source ${source.width} × ${source.height}`);
  assert.ok(bytes.length <= MAX_BYTES, `${bytes.length} bytes > ${MAX_BYTES}`);
  // Its transparency: an alpha channel, and its corners as transparent as the source's (alpha 0).
  assert.equal(plate.hasAlpha, true, 'an alpha channel');
  const { data: alpha, info } = await sharp(bytes).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  const corners = [0, info.width - 1, (info.height - 1) * info.width, info.height * info.width - 1].map((i) => alpha[i]);
  assert.deepEqual(corners, [0, 0, 0, 0], `the four corners' alpha: ${corners}`);
  // The plate's pixels, not another image's: the plate scaled to 800 px, give or take the WebP
  // encoding, both laid on the cream (the colour of a transparent pixel is no pixel of the image). The
  // same plate mirrored is the yardstick of « another image » of the same colours.
  const raw = (image) => image.flatten({ background: CREAM }).raw().toBuffer();
  const scaled = () => sharp(PLATE_SOURCE).resize({ width: plate.width, height: plate.height, fit: 'fill' });
  const [got, want, mirrored] = await Promise.all([raw(sharp(bytes)), raw(scaled()), raw(scaled().flop())]);
  const [same, other] = [gap(got, want), gap(got, mirrored)];
  t.diagnostic(`dist/brand/zurp-plate.webp: ${plate.width} × ${plate.height}, ${bytes.length} bytes; mean gap per channel to the plate ${same.toFixed(2)}, to the plate mirrored ${other.toFixed(2)}`);
  assert.ok(same < 6 && same * 4 < other, `the plate differs from its source by ${same.toFixed(2)} per channel on average (from the plate mirrored: ${other.toFixed(2)})`);
});

// The site's social card (ticket #151), as src/lib/site-card.mjs lays it out, written here by hand.
const CARD_FILE = join(DIST, 'brand', 'site-card.jpg');
const CARD_PLATE = 1040; // px, PLATE_WIDTH
const CARD_BANDS = [['cream', 8], ['orange', 24], ['cream', 5], ['mustard', 24], ['cream', 5], ['brown-light', 24]]; // from top to bottom
const BROWN_HEIGHT = CARD.height - CARD_BANDS.reduce((sum, [, height]) => sum + height, 0); // 540 px over the bands

/** The raw pixels of an image. */
const pixelsOf = async (image) => {
  const { data, info } = await sharp(image).raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels };
};
/** A copy of raw pixels with some repainted: `paint(x, y)` gives [r, g, b], or nothing to keep the pixel. */
const repaint = (image, paint) => {
  const data = Buffer.from(image.data);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) paint(x, y)?.forEach((c, i) => (data[(y * image.width + x) * image.channels + i] = Math.round(c)));
  }
  return { ...image, data };
};

/**
 * The ground the header draws, at each pixel of the card: the human's tile, then the veil and the grain
 * as the guard of the shell reads them in the CSS of the site (SHELL_MATTER), by the CSS's formula of
 * `overlay`. `over` paints the two layers over another ground than the tile.
 */
const headerGround = async () => {
  const tile = await pixelsOf(join(ROOT, 'src', 'assets', 'matiere', 'brun-rouille.png'));
  const grain = await pixelsOf(await sharp(Buffer.from(SHELL_MATTER.grain.svg)).ensureAlpha().png().toBuffer());
  const at = (image, x, y) => {
    const i = ((y % image.height) * image.width + (x % image.width)) * image.channels;
    return [...image.data.subarray(i, i + image.channels)];
  };
  const over = (x, y, rgb) => {
    const [r, g, b, a] = at(grain, x, y);
    const alpha = (a / 255) * SHELL_MATTER.grain.opacity;
    return rgb.map((c, i) => {
      const under = (c + (SHELL_MATTER.veil.rgb[i] - c) * SHELL_MATTER.veil.alpha) / 255;
      const s = [r, g, b][i] / 255;
      return 255 * (under + ((under > 0.5 ? 1 - 2 * (1 - under) * (1 - s) : 2 * under * s) - under) * alpha);
    });
  };
  return { ground: (x, y) => over(x, y, at(tile, x, y).slice(0, 3)), over };
};

// Where the card shows its ground alone, to its edges: beside the plate and its shadow, and over them.
const BARE = { 'left edge': [0, 0, 60, BROWN_HEIGHT], 'right edge': [CARD.width - 60, 0, 60, BROWN_HEIGHT], 'top edge': [0, 0, CARD.width, 30] };
const lightness = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;
/** The problems of the card's ground: its colours the header's, its marks the tile's, at their size and place. */
const groundProblems = (card, ground) =>
  Object.entries(BARE).flatMap(([name, [left, top, width, height]]) => {
    let [gapSum, n, a1, b1, a2, b2, ab] = [0, 0, 0, 0, 0, 0, 0];
    for (let y = top; y < top + height; y++) {
      for (let x = left; x < left + width; x++) {
        const i = (y * card.width + x) * card.channels;
        const got = [...card.data.subarray(i, i + 3)];
        const want = ground(x, y);
        gapSum += got.reduce((sum, c, k) => sum + Math.abs(c - want[k]), 0) / 3;
        const [a, b] = [lightness(got), lightness(want)];
        [n, a1, b1, a2, b2, ab] = [n + 1, a1 + a, b1 + b, a2 + a * a, b2 + b * b, ab + a * b];
      }
    }
    const spread = Math.sqrt(Math.max(0, a2 - (a1 * a1) / n) * (b2 - (b1 * b1) / n));
    const likeness = spread < 1 ? 0 : (ab - (a1 * b1) / n) / spread; // the correlation of the two
    return [
      ...(gapSum / n > 3.3 ? [`${name}: ${(gapSum / n).toFixed(2)} per channel from the header's brown`] : []),
      ...(likeness < 0.7 ? [`${name}: not the marks of the tile (correlation ${likeness.toFixed(2)})`] : []),
    ];
  });

/** The problems of the bands along the bottom edge: on several columns, the edges among them, each row its band's colour. */
const bandsProblems = (card) => {
  const colours = Object.fromEntries([...new Set(CARD_BANDS.map(([name]) => name))].map((name) => [name, parseColour(PALETTE[name])]));
  return [0, 1, 299, 600, 901, CARD.width - 2, CARD.width - 1].flatMap((x) => {
    let y = BROWN_HEIGHT;
    return CARD_BANDS.flatMap(([name, height], i) => {
      const { r, g, b } = colours[name];
      const wrong = [];
      for (const end = y + height; y < end; y++) {
        const at = (y * card.width + x) * card.channels;
        const far = Math.max(...[r, g, b].map((c, k) => Math.abs(card.data[at + k] - c)));
        // Its first and last rows, where JPEG mixes two colours, with more room.
        if (far > (y === end - height || y === end - 1 ? 40 : 16)) wrong.push(y);
      }
      return wrong.length ? [`column ${x}, band ${i + 1}: not ${name} on row(s) ${wrong.join(', ')}`] : [];
    });
  });
};

/** The box of the motto's cream letters, in the brown under row `from`; null without any. */
const mottoBox = (card, from) => {
  let [left, top, right, bottom] = [Infinity, Infinity, -1, -1];
  for (let y = from; y < BROWN_HEIGHT - 2; y++) {
    for (let x = 0; x < card.width; x++) {
      const i = (y * card.width + x) * card.channels;
      if (Math.min(...card.data.subarray(i, i + 3)) < 140) continue;
      [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), y];
    }
  }
  return right < 0 ? null : { left, top, right, bottom };
};

/**
 * Where the plate is on a card: the row its file starts at (the closest to the source; its place moves by
 * a few pixels with the height of the motto), and its visible box, its transparent margin left out.
 */
const plateOnCard = async (bytes) => {
  const card = await pixelsOf(bytes);
  const left = (CARD.width - CARD_PLATE) / 2;
  const size = { width: CARD_PLATE, height: Math.round((CARD_PLATE * 724) / 2172), fit: 'fill' };
  const [plate, mirror] = await Promise.all([false, true].map(async (flop) => pixelsOf(await sharp(PLATE_SOURCE).resize(size).flop(flop).png().toBuffer())));
  const { ground } = await headerGround();
  const brown = repaint({ data: Buffer.alloc(CARD.width * CARD.height * 3), ...CARD, channels: 3 }, ground);
  /** The mean gap per channel between the card and `image` laid on the header's brown, its file's top at `top`. */
  const gapAt = (top, image) => {
    let sum = 0;
    for (let y = 0; y < image.height; y++) {
      for (let x = 0; x < image.width; x++) {
        const i = (y * image.width + x) * 4;
        const at = ((top + y) * CARD.width + left + x) * 3;
        const alpha = image.data[i + 3] / 255;
        for (let c = 0; c < 3; c++) sum += Math.abs(card.data[at + c] - (image.data[i + c] * alpha + brown.data[at + c] * (1 - alpha)));
      }
    }
    return sum / (image.width * image.height * 3);
  };
  let [top, same] = [0, Infinity];
  for (let y = 40; y <= 100; y++) {
    const here = gapAt(y, plate);
    if (here < same) [top, same] = [y, here];
  }
  let [low, high, first, last] = [plate.width, 0, plate.height, 0];
  for (let i = 0; i < plate.width * plate.height; i++) {
    if (plate.data[i * 4 + 3] < 128) continue;
    const [x, y] = [i % plate.width, Math.floor(i / plate.width)];
    [low, high, first, last] = [Math.min(low, x), Math.max(high, x), Math.min(first, y), y];
  }
  return { top, same, mirrored: gapAt(top, mirror), box: { left: left + low, right: left + high, top: top + first, bottom: top + last } };
};

test('6. /brand/site-card.jpg, the social card of the home page: the whole plate on the header\'s rusty brown, 1200 × 630, under the ceiling', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  const bytes = readFileSync(join(DIST, 'brand', 'site-card.jpg'));
  const card = await sharp(bytes).metadata();
  assert.equal(card.format, 'jpeg');
  assert.deepEqual([card.width, card.height], [CARD.width, CARD.height]);
  assert.ok(bytes.length <= MAX_BYTES, `${bytes.length} bytes > ${MAX_BYTES}`);
  // The plate, whole, 1040 px wide in the middle of the width: the card is there the plate laid on the
  // header's brown at the same scale, not the plate mirrored.
  const { top, same, mirrored: other } = await plateOnCard(bytes);
  t.diagnostic(`dist/brand/site-card.jpg: ${bytes.length} bytes; the plate's file from row ${top}; mean gap to the plate ${same.toFixed(2)}, to the plate mirrored ${other.toFixed(2)}`);
  assert.ok(same < 8 && same * 3 < other, `the card differs from the plate by ${same.toFixed(2)} (mirrored: ${other.toFixed(2)})`);
  // The home page's card is it; a product page keeps its poster's.
  const og = (file) => readFileSync(join(DIST, file), 'utf8').match(/<meta property="og:image" content="([^"]*)"/)[1];
  assert.equal(og('index.html'), 'https://zurp-embedded.github.io/brand/site-card.jpg');
  assert.notEqual(og(join('gremlin', 'index.html')), og('index.html'));
});

test('7. scripts/check-dist.mjs fails when the home page hides its title again, when the panel comes back, or when the home page no longer links the stylesheet every page shares', { skip: !built && 'no dist/: run the build first' }, async () => {
  await assertRefused([
    {
      what: 'the title hidden',
      alter: (copy) => copy.edit('index.html', (html) => html.replace('</head>', '<style>.shell-full-title{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}</style></head>')),
      said: ['dist/index.html: the <h1> is hidden (clip-path: inset(50%)) — at every width read'],
    },
    {
      what: 'the panel served, and the card of the home page',
      alter: (copy) => {
        copy.edit('index.html', (html) => html.replace(/(<meta property="og:image" content=")[^"]*"/, '$1https://zurp-embedded.github.io/brand/low-tech-diy.webp"'));
        cpSync(copy.path('brand/zurp-plate.webp'), copy.path('brand/low-tech-diy.webp'));
      },
      said: ['dist/brand/low-tech-diy.webp is served', "expected the site's card /brand/site-card.jpg"],
    },
    // A page is read with the stylesheets it links (ticket #242); its own one: test 8.
    {
      what: 'the home page without the shared stylesheet, still in dist/',
      alter: (copy) => copy.edit('index.html', (html) => html.replace(stylesheetLinks().shared, '')),
      said: ["dist/index.html: the page's ground (`html`) is null, expected cream #efe6d0", 'dist/index.html: loads no font'],
    },
  ]);
});

test('8. a product without a poster (the simulator\'s Berserker): the provisional poster its slug picks on its tile and in its social card, its own social card as og:image, no poster URL — and scripts/check-dist.mjs fails when its tile shows no image or another, when a page shows an image that is not a file of dist/, when its social card is gone, or when a poster URL is served in its name', { skip: !built && 'no dist/: run the build first' }, async () => {
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  const tileRe = /(<a class="tile"[^>]*href="\/berserker\/"[^>]*>)([\s\S]*?)(<\/a>)/;
  const tile = home.match(tileRe)?.[2];
  assert.ok(tile, 'Berserker has its tile');
  // The drawing its slug picks, written here by hand: the same slug, the same drawing, build after build.
  assert.equal(placeholderFor('berserker'), BERSERKER_DRAWING);
  const imgs = [...tile.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  assert.equal(imgs.length, 1, `one image on its tile\n${tile}`);
  assert.match(imgs[0], new RegExp(`\\ssrc="/brand/placeholders/${BERSERKER_DRAWING}\\.webp"`), 'the provisional poster its slug picks');
  const title = placeholderContent(ROOT).posters.find((p) => p.id === BERSERKER_DRAWING).title;
  assert.ok(imgs[0].includes(` alt="${fill(siteContent(ROOT).home.placeholderAlt, { title })}"`), `its alt text says it is an engineering drawing (content/site.yml, home.placeholderAlt), never the alt text of the poster it lacks\n${imgs[0]}`);
  // In each language, written here by hand (the title of a drawing is English in both).
  for (const [lang, alt] of [['en', `Failed engineering drawing: ${title}`], ['fr', `Plan d’ingénieur raté : ${title}`]]) {
    const seen = pageInLanguage(home, lang).match(tileRe)[2].match(/<img\b[^>]*>/)[0];
    assert.ok(seen.includes(` alt="${alt}"`), `${lang}: ${seen}`);
  }
  assert.ok(existsSync(join(DIST, 'brand', 'placeholders', `${BERSERKER_DRAWING}.webp`)));
  const og = readFileSync(join(DIST, 'berserker', 'index.html'), 'utf8').match(/<meta property="og:image" content="([^"]*)"/)[1];
  assert.equal(og, 'https://zurp-embedded.github.io/brand/social/berserker.jpg', 'its own social card');
  assert.ok(existsSync(join(DIST, 'brand', 'social', 'berserker.jpg')) && !existsSync(join(DIST, 'brand', 'posters', 'berserker.webp')));
  // Its social card shows that same drawing in the poster's square (src/lib/social-card.ts: 576 px, 32 px from the corner).
  const square = await sharp(join(DIST, 'brand', 'social', 'berserker.jpg')).extract({ left: 32, top: 32, width: 576, height: 576 }).removeAlpha().raw().toBuffer();
  const distance = async (id) => {
    const drawing = await sharp(join(DIST, 'brand', 'placeholders', `${id}.webp`)).resize(576, 576).removeAlpha().raw().toBuffer();
    let sum = 0;
    for (let i = 0; i < square.length; i++) sum += Math.abs(square[i] - drawing[i]);
    return sum / square.length;
  };
  const distances = Object.fromEntries(await Promise.all(PLACEHOLDER_IDS.map(async (id) => [id, await distance(id)])));
  assert.ok(distances[BERSERKER_DRAWING] < 6, `the card's square is the drawing (mean gap ${distances[BERSERKER_DRAWING]})\n${JSON.stringify(distances)}`);
  for (const id of PLACEHOLDER_IDS) if (id !== BERSERKER_DRAWING) assert.ok(distances[id] > 2 * distances[BERSERKER_DRAWING], `${id} is not the card's drawing\n${JSON.stringify(distances)}`);
  const drawing = `/brand/placeholders/${BERSERKER_DRAWING}.webp`;
  const onTile = (change) => (copy) => copy.edit('index.html', (html) => html.replace(tileRe, (_, open, body, close) => open + change(body) + close));
  const other = PLACEHOLDER_IDS.find((id) => id !== BERSERKER_DRAWING);
  const card = join('brand', 'social', 'berserker.jpg');
  // Its one tile shows three wrong things: a copy each. Two of them also hold a home page without its own
  // stylesheet, which dist/ still holds (ticket #242): the two ways hide one another, not the tile's.
  const { home: homeSheet, product: productSheet } = stylesheetLinks();
  const unstyled = ['dist/index.html: no rule gives the pitch (`.pitch`) its colour, expected vermilion'];
  await Promise.all([
    assertRefused([
      {
        what: "its tile without an image, the engine's minimal rendering",
        alter: onTile((body) => body.replace(/<img\b[^>]*>/, '')),
        said: [`dist/index.html: the tile of berserker, a product without a poster, shows no image, expected the provisional poster its slug picks, ${drawing}`],
      },
      {
        what: 'its social card gone: its og:image names a file that is not there',
        alter: (copy) => rmSync(copy.path(card)),
        said: ['dist/berserker/index.html: its og:image https://zurp-embedded.github.io/brand/social/berserker.jpg is not a file of dist/'],
      },
      {
        what: 'a poster URL served in its name',
        alter: (copy) => cpSync(join(DIST, card), copy.path(join('brand', 'posters', 'berserker.webp'))),
        said: ['dist/brand/posters/berserker.webp is served: berserker has no poster'],
      },
    ]),
    assertRefused([
      {
        what: 'another drawing than the one its slug picks',
        alter: onTile((body) => body.replace(drawing, `/brand/placeholders/${other}.webp`)),
        said: [`the tile of berserker, a product without a poster, shows /brand/placeholders/${other}.webp, expected`],
      },
      {
        what: 'the home page without its own stylesheet',
        alter: (copy) => copy.edit('index.html', (html) => html.replace(homeSheet, '')),
        said: unstyled,
      },
    ]),
    assertRefused([
      {
        what: 'a broken image on its tile, the poster URL it does not have',
        alter: onTile((body) => body.replace(drawing, '/brand/posters/berserker.webp')),
        said: ['dist/index.html: its image /brand/posters/berserker.webp is not a file of dist/'],
      },
      {
        what: "the home page with the product pages' stylesheet in place of its own",
        alter: (copy) => copy.edit('index.html', (html) => html.replace(homeSheet, productSheet)),
        said: unstyled,
      },
    ]),
  ]);
});

/**
 * The bands of light text in the right column of a social card (src/lib/social-card.ts: from 648 px,
 * 584 px wide, on the soot wall): the rows holding cream pixels, grouped where they touch. The name
 * in its red block, the cream rule under it, the slogan when there is one, the signature.
 */
async function cardTextBands(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let bands = 0;
  let open = false;
  for (let y = 0; y < info.height; y++) {
    let n = 0;
    for (let x = 648; x < 1232; x++) {
      const i = (y * info.width + x) * 3;
      if (data[i] > 120 && data[i + 1] > 110 && data[i + 2] > 80) n++;
    }
    if (n >= 3 && !open) bands++;
    open = n >= 3;
  }
  return bands;
}

test('9. a product whose sheet writes none of the organisation\'s fields (the simulator\'s Wyvern: `tagline` and `category` expected but missing — ticket #58 —, every other one optional — the human\'s decision of 2026-12-03): its tile, its poster named by the product\'s name and no tagline in its place; its social card without a slogan line', { skip: !built && 'no dist/: run the build first' }, async () => {
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  const tileOf = (slug) => home.match(new RegExp(`<a class="tile"[^>]*href="/${slug}/"[^>]*>([\\s\\S]*?)</a>`))?.[1];
  const tile = tileOf('wyvern');
  assert.ok(tile, 'Wyvern has its tile');
  const imgs = [...tile.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  assert.equal(imgs.length, 1, tile);
  assert.ok(imgs[0].includes(' alt="Wyvern"'), `its poster's alt text is the product's name\n${imgs[0]}`);
  assert.ok(!/data-placeholder-tile/.test(imgs[0]), 'its own poster, not a provisional one');
  assert.match(tile, /<strong class="tile-name"[^>]*>Wyvern<\/strong>/);
  assert.doesNotMatch(tile, /tile-tagline/, 'no tagline, no line in its place');
  assert.doesNotMatch(tile, />\s*(undefined|null)\s*<|="(undefined|null)"/);
  // Kraken writes them: its tagline under its name, its own alt text.
  const kraken = tileOf('kraken');
  assert.match(kraken, /<span class="tile-tagline"[^>]*>[^<]+<\/span>/);
  assert.doesNotMatch(kraken, / alt="Kraken"/);
  // The social cards: Kraken's name, rule, slogan and signature; Wyvern's name, rule and signature.
  assert.equal(await cardTextBands(join(DIST, 'brand', 'social', 'kraken.jpg')), 4, 'Kraken: name, rule, slogan, signature');
  assert.equal(await cardTextBands(join(DIST, 'brand', 'social', 'wyvern.jpg')), 3, 'Wyvern: name, rule, signature — no slogan line');
});

test('10. a section and a status out of content/catalog.yml (zurp-o-matic 19ef48c publishes them as the sheet writes them): each shown under its value, as written — the section by a shelf after the known ones, the status in the cartouche and on a grey badge; no title nor label made up', () => {
  const { sections, statuses, statusBadge } = catalogContent(ROOT);
  // The titles and labels: content/catalog.yml's, or the value itself — never a key of an object's prototype.
  assert.equal(sectionTitle(sections, 'libraries'), 'Libraries');
  assert.equal(statusLabel(statuses, 'wip'), 'WIP');
  for (const value of ['observatories', 'Deep sky', 'constructor', '__proto__', 'toString']) {
    assert.equal(sectionTitle(sections, value), value, `section ${value}: as written`);
    assert.equal(statusLabel(statuses, value), value, `status ${value}: as written`);
    assert.deepEqual(badgeStatus({ statuses, statusBadge }, value), { label: value, badgeColor: statusBadge.otherColor }, `badge of ${value}`);
  }
  assert.equal(statusBadge.otherColor, 'lightgrey', 'a neutral grey of shields.io');

  // The shelves: the known sections in their order, those out of them after, by name; an empty one dropped.
  const p = (slug, section) => ({ slug, section });
  const products = [p('a', 'libraries'), p('b', 'zeta'), p('c', 'tools'), p('d', 'Alpha beta'), p('e', 'zeta')];
  const shelves = shelvesOf(sections, products);
  assert.deepEqual(shelves.map((s) => s.id), ['libraries', 'tools', 'Alpha beta', 'zeta']);
  assert.deepEqual(shelves.map((s) => s.title), ['Libraries', 'Tools', 'Alpha beta', 'zeta'], 'a section out of the vocabulary titled by its value, as written');
  assert.deepEqual(shelves.map((s) => s.products.map((x) => x.slug)), [['a'], ['c'], ['d'], ['b', 'e']]);
  // Anchors: `shelf-<id>` for a plain token, `shelf--<n>` for a value an id would carry badly (a space): unique, without a space.
  assert.deepEqual(shelves.map((s) => s.anchor).filter((_, i) => i !== 2), ['shelf-libraries', 'shelf-tools', 'shelf-zeta']);
  assert.match(shelves[2].anchor, /^shelf--\d+$/);
  assert.equal(new Set(shelves.map((s) => s.anchor)).size, shelves.length);
});

test('11. the simulator\'s Sphinx (section `observatories`) and Golem (status `retired`), out of the vocabulary (dist/): Sphinx\'s shelf on the home page, last, built as a known one, titled `observatories`; Golem\'s STATUS box and badge say `retired`, the badge grey; nothing says « undefined » or « null »', { skip: !built && 'no dist/: run the build first' }, () => {
  // As an English reader reads it: a known shelf's title is in a group of the languages of the site, Sphinx's (a value) is not.
  const home = pageInLanguage(readFileSync(join(DIST, 'index.html'), 'utf8'), 'en');
  const shelfIds = [...home.matchAll(/<section class="shelf(?: shelf-wide)?"[^>]*aria-labelledby="([^"]+)"/g)].map((m) => m[1]);
  const known = catalogContent(ROOT).sections.map((s) => `shelf-${s.id}`);
  assert.equal(shelfIds.at(-1), 'shelf-observatories', `the section out of the vocabulary, last: ${shelfIds.join(', ')}`);
  assert.deepEqual(shelfIds.slice(0, -1), known.filter((id) => shelfIds.includes(id)), 'the known sections before it, in their order');
  /** A shelf's markup, from its <section> to its first tile, its id and title taken out: its structure. */
  const shelfShape = (id) => {
    const from = home.indexOf(`aria-labelledby="${id}"`);
    const at = home.lastIndexOf('<section', from);
    const chunk = home.slice(at, home.indexOf('<a class="tile"', from));
    return { chunk, shape: chunk.replaceAll(id, 'ID').replace(/>[^<]+</g, '>TITLE<') };
  };
  const observatories = shelfShape('shelf-observatories');
  assert.match(observatories.chunk, /<h3 id="shelf-observatories"[^>]*>\s*observatories\s*<\/h3>/, 'titled by its value, as written');
  // One product each, `observatories` and `future`: the same markup. `libraries` holds several: the same but its width (ticket #173).
  assert.equal(observatories.shape, shelfShape('shelf-future').shape, 'the same structure as a known shelf of one product');
  assert.match(observatories.shape, /^<section class="shelf"/);
  const libraries = shelfShape('shelf-libraries').shape;
  assert.match(libraries, /^<section class="shelf shelf-wide"/);
  assert.equal(observatories.shape, libraries.replace(' shelf-wide"', '"'), 'the same structure as a known shelf of several, but its width');
  const tiles = home.slice(home.indexOf('aria-labelledby="shelf-observatories"'));
  assert.match(tiles.slice(0, tiles.indexOf('</section>')), /href="\/sphinx\/"/, 'Sphinx on its shelf');
  assert.doesNotMatch(home, />\s*(undefined|null)\s*<|="(undefined|null)"/);

  const sphinx = readFileSync(join(DIST, 'sphinx', 'index.html'), 'utf8');
  const golem = readFileSync(join(DIST, 'golem', 'index.html'), 'utf8');
  for (const lang of SITE_LANGS) {
    // No filing line in the footer any more (ticket #75): its section is said by its shelf, as written.
    assert.doesNotMatch(pageInLanguage(sphinx, lang), /data-shell="filed"/, `no filing line (${lang})`);
    assert.match(pageInLanguage(golem, lang), /data-cartouche-value="status"[^>]*>retired<\/dd>/, `Golem's status, by its value (${lang})`);
  }
  for (const html of [sphinx, golem]) assert.doesNotMatch(html, />\s*(undefined|null)\s*<|="(undefined|null)"/);
  const { statusBadge } = catalogContent(ROOT);
  assert.deepEqual(JSON.parse(readFileSync(join(DIST, 'brand', 'status', 'golem.json'), 'utf8')), { schemaVersion: 1, label: statusBadge.label, message: 'retired', color: statusBadge.otherColor });
});

// --- The exhibit of the home page (ticket #84) ----------------------------------------------------------

const CERTIFICATE_SOURCE = join(ROOT, 'src', 'assets', 'home', `${HOME_CERTIFICATE.name}.png`);
// The certificate the human chose on 2026-12-07 (ready-room/Certificat_rétro_du_Nyan_Cat_DIY_homologué.png of the workshop), byte for byte.
const CERTIFICATE_SHA256 = 'f62c5263f333c81ff060acbd203f3acacf03baff3070024e2cd78ec5f32c8f29';
// The texts of the registration slip, the human's (ticket #84, criterion 3), written here by hand.
const REGISTRY = {
  en: {
    object: { label: 'OBJECT' },
    medium: { label: 'MEDIUM', value: 'Ink, rust and rainbow on manila' },
    provenance: { label: 'PROVENANCE', value: 'zUrp Embedded collection, on permanent loan to the reader' },
    filed: { label: 'ON FILE AT' },
  },
  fr: {
    object: { label: 'OBJET' },
    medium: { label: 'TECHNIQUE', value: 'Encre, rouille et arc-en-ciel sur manille' },
    provenance: { label: 'PROVENANCE', value: 'Collection zUrp Embedded, en prêt permanent au lecteur' },
    filed: { label: 'CONSULTÉ À' },
  },
};
// The Bureau, the head of the slip (ticket #174), written here by hand.
const BUREAU = { en: { title: 'Bureau of Measures', motto: ['Measured.', 'Stamped.', 'Filed.'] }, fr: { title: 'Bureau des mesures', motto: ['Mesuré.', 'Tamponné.', 'Classé.'] } };
// The names of the enlarged view's buttons (ticket #90), written here by hand.
const VIEW = { en: { open: 'Enlarge the certificate', close: 'Close' }, fr: { open: 'Agrandir le certificat', close: 'Fermer' } };
// The organisation: its address (content/site.yml `org.url`) and the footer's text of its link.
const ORG = { url: 'https://github.com/zUrp-Embedded', link: 'GitHub · @zUrp-Embedded' };
const ALT = 'Homologation certificate of the Bureau of Measures for the Low-Tech & DIY Nyan Cat, item LT-DIY-NC-01: a pixel cat on a rainbow, stamped APPROVED.';
const PITCH = 'We build embedded systems with the discipline of a space agency and the headcount of one developer. Someone else gets the box.';
const PITCH_FR = 'Nous construisons des systèmes embarqués avec la rigueur d’une agence spatiale et l’effectif d’un seul développeur. La boîte, c’est pour les autres.';
const WANT_EXHIBIT = { alt: ALT, bureau: BUREAU.en, registry: REGISTRY.en, pitch: PITCH, view: VIEW.en, org: ORG };

// The exhibit as Astro builds it (compressed HTML, scope attributes, the variants' names), read in English.
const cert = (w) => `/_astro/${HOME_CERTIFICATE.name}.Bq3x_Z1kLmN${w}.webp`;
const SIZES = '(min-width: 1240px) 726px, (min-width: 1024px) calc((100vw - 80px) * 2 / 3 - 48px), min(calc(100vw - 80px), 680px)';
const CERT_IMG = `<img src="${cert(726)}" srcset="${cert(360)} 360w, ${cert(540)} 540w, ${cert(726)} 726w, ${cert(900)} 900w, ${cert(1089)} 1089w" id="certificate-image" alt="${ALT.replaceAll('&', '&amp;')}" sizes="${SIZES}" loading="eager" width="726" height="963" decoding="async" class="certificate" data-astro-cid-j data-home-certificate>`;
// The button the certificate is, labelled by itself (its aria-label, in each language: the engine's
// data-lang-attrs) then by its image (its alt text): ticket #126.
const LABELLED = 'id="certificate-open" aria-labelledby="certificate-open certificate-image"';
const OPEN = (img = CERT_IMG, attrs = `popovertarget="certificate-view" ${LABELLED} aria-label="${VIEW.en.open}" data-lang-attrs="{&quot;aria-label&quot;:{&quot;en&quot;:&quot;${VIEW.en.open}&quot;,&quot;fr&quot;:&quot;${VIEW.fr.open}&quot;}}"`) =>
  `<button type="button" class="certificate-open" ${attrs} data-astro-cid-j data-home-certificate-open>${img}</button>`;
// The enlarged view: the dark layer, the close button, the certificate at its native width.
const FULL_IMG = `<img src="${cert(1089)}" alt="${ALT.replaceAll('&', '&amp;')}" loading="lazy" width="1089" height="1444" decoding="async" class="certificate certificate-full" data-astro-cid-j data-home-certificate-full>`;
const DISMISS = '<button type="button" class="certificate-view-dismiss" popovertarget="certificate-view" popovertargetaction="hide" tabindex="-1" aria-hidden="true" data-astro-cid-j></button>';
const CLOSE = `<button type="button" class="certificate-view-close" popovertarget="certificate-view" popovertargetaction="hide" autofocus data-astro-cid-j data-home-certificate-close>${VIEW.en.close}</button>`;
const VIEW_EL = ({ attrs = 'id="certificate-view" class="certificate-view" popover="auto" data-astro-cid-j data-home-certificate-view', close = CLOSE, img = FULL_IMG } = {}) =>
  `<div ${attrs}><div class="certificate-view-sheet" data-astro-cid-j>${DISMISS}${close}${img}</div></div>`;
const box = (id, { label, value } = REGISTRY.en[id], dd = `<dd class="registry-value" data-astro-cid-j>${value}</dd>`) =>
  `<div class="registry-box registry-${id}" data-astro-cid-j data-registry="${id}"><dt class="registry-label" data-astro-cid-j>${label}</dt> ${dd}</div>`;
const PITCH_DD = `<dd class="pitch" data-astro-cid-j data-home="pitch">${PITCH}</dd>`;
const FILED_DD = (link = `<a class="registry-link" href="${ORG.url}" data-astro-cid-j data-home="org">${ORG.link}</a>`) => `<dd class="registry-value" data-astro-cid-j>${link}</dd>`;
const BOXES = (ids = REGISTRY_BOXES, filed = FILED_DD()) => ids.map((id) => (id === 'object' ? box(id, REGISTRY.en.object, PITCH_DD) : id === 'filed' ? box(id, REGISTRY.en.filed, filed) : box(id))).join('');
const CLIPBOARD = (img = OPEN(), clip = '<span class="clipboard-clip" aria-hidden="true" data-astro-cid-j data-home-clip></span>', view = VIEW_EL()) =>
  `<div class="stage" data-astro-cid-j><div class="clipboard" data-astro-cid-j data-home-clipboard>${clip}${img}</div>${view}</div>`;
const LINES = BUREAU.en.motto.map((line) => `<span data-astro-cid-j data-home="bureau-line">${line}</span>`).join(' ');
const HEAD = `<div class="bureau shell-ground" data-astro-cid-j data-home="bureau"><div class="bureau-rule" data-astro-cid-j><p class="bureau-title" data-astro-cid-j data-home="bureau-title">${BUREAU.en.title}</p> <p class="bureau-motto" data-astro-cid-j data-home="bureau-motto">${LINES}</p></div></div>`;
const LIST = (boxes = BOXES()) => `<dl class="registry" data-astro-cid-j data-home="registry">${boxes}</dl>`;
const SLIP = (boxes = BOXES()) => `${HEAD}${LIST(boxes)}`;
const EXHIBIT = ({ clipboard = CLIPBOARD(), slip = SLIP() } = {}) => `<div class="exhibit" data-astro-cid-j data-home="exhibit">${clipboard}${slip}</div>`;
const CATALOG = '<section class="block" aria-labelledby="catalog-title" data-astro-cid-b data-block="block"><div class="block-band" data-block="band"><h2 id="catalog-title" class="block-title" data-block="title">Catalog</h2></div><div class="block-body" data-block="body"></div></section>';
const homePage = ({ before = '', exhibit = EXHIBIT(), after = CATALOG } = {}) => page().replace(/<main\b[\s\S]*<\/main>/, `<main class="home" data-astro-cid-j>${before}${exhibit}${after}</main>`);
const exhibitProblems = (html, want = WANT_EXHIBIT) => homeExhibitProblems(html, 'p', want).join('\n');

test('12. the certificate of the home page is the human\'s file, byte for byte: 1089 × 1444, out of src/assets/matiere/; the texts of its registration slip — its head, the Bureau, and four boxes, neither ITEM nor CLASS, ON FILE AT / CONSULTÉ À the last —, its alt text and the names of its enlarged view\'s buttons are the human\'s, in English and in French (content/site.yml, content/fr/site.yml); the link of ON FILE AT is the footer\'s, to org.url; the pitch\'s files are the README\'s', async () => {
  assert.equal(createHash('sha256').update(readFileSync(CERTIFICATE_SOURCE)).digest('hex'), CERTIFICATE_SHA256);
  const meta = await sharp(CERTIFICATE_SOURCE).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height], ['png', HOME_CERTIFICATE.width, HOME_CERTIFICATE.height]);
  assert.deepEqual([HOME_CERTIFICATE.width, HOME_CERTIFICATE.height], [1089, 1444]);
  assert.deepEqual(REGISTRY_BOXES, ['object', 'medium', 'provenance', 'filed']);
  // Ticket #90: the certificate 680 px wide at least in a window of 1280 px, the pitch 22 px at most.
  assert.deepEqual(CERTIFICATE_WIDE, { window: 1280, min: 680 });
  assert.equal(PITCH_MAX, 22);
  for (const lang of SITE_LANGS) {
    const { home, org, shell } = siteContent(ROOT, lang);
    assert.deepEqual(home.registry, REGISTRY[lang], `home.registry (${lang}): no other box, ITEM and CLASS gone from content/ (ticket #174)`);
    assert.deepEqual(home.bureau, BUREAU[lang], `home.bureau (${lang})`);
    assert.equal(shell.header, undefined, `shell.header (${lang}): the Bureau is no text of the header any more`);
    assert.deepEqual(home.certificateView, VIEW[lang], `home.certificateView (${lang})`);
    assert.deepEqual([org.url, shell.footer.orgLink], [ORG.url, ORG.link], `org.url, shell.footer.orgLink (${lang})`);
    assert.ok(home.certificateAlt.includes('LT-DIY-NC-01') && home.certificateAlt.includes('Nyan Cat'), `home.certificateAlt (${lang}) describes the certificate: ${home.certificateAlt}`);
  }
  assert.equal(siteContent(ROOT, 'en').home.certificateAlt, ALT);
  assert.notEqual(siteContent(ROOT, 'fr').home.certificateAlt, ALT, 'the French alt text is French');
  // The pitch the slip shows is the one of content/home/pitch.md, the README's, unchanged.
  assert.equal(textOf(inlineMarkdown(readMarkdown('home/pitch.md', ROOT))), PITCH);
  assert.equal(textOf(inlineMarkdown(readMarkdown('home/pitch.md', ROOT, 'fr'))), PITCH_FR);
  // Nothing of the exhibit may tilt: TILTED holds none of its classes.
  assert.deepEqual(TILTED, ['measured-stamp', 'specimen-stamp', 'pinned-slip']);
  // The organisation's address is written once, in content/site.yml: no source of src/ nor content/ writes it again.
  const written = ['src', 'content'].flatMap((dir) =>
    readdirSync(join(ROOT, dir), { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile() && /\.(astro|mjs|ts|js|ya?ml|md|json)$/.test(f.name))
      .flatMap((f) => readFileSync(join(f.parentPath ?? f.path, f.name), 'utf8').split('\n').filter((l) => l.includes('github.com/zUrp-Embedded')).map((l) => `${join(f.parentPath ?? f.path, f.name).slice(ROOT.length + 1)}: ${l.trim()}`)),
  );
  assert.deepEqual(written, ['content/site.yml: url: https://github.com/zUrp-Embedded'], written.join('\n'));
  // The certificate's page: no script, no on* handler, no transform on it (src/pages/index.astro).
  const source = readFileSync(join(ROOT, 'src', 'pages', 'index.astro'), 'utf8');
  assert.doesNotMatch(source, /<script\b/i);
  assert.doesNotMatch(source.split('---').slice(2).join('---'), /\son[a-z]+=/i);
});

test('13. the exhibit as the site builds it: no problem; its head, the Bureau, missing, twice, out of the slip or in other words, a box missing, ITEM or CLASS back, another order, a label or a value not the reader\'s, the pitch elsewhere, a certificate not on its clipboard, not a WebP of its source, not in its proportions, without its alt text, the exhibit after the catalog or out of <main>: each fails', () => {
  const FOUR = '\\["object","medium","provenance","filed"\\]';
  assert.equal(exhibitProblems(homePage()), '');
  // Each box missing, one at a time: the slip's boxes said.
  for (const id of REGISTRY_BOXES) {
    const missing = exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(BOXES(REGISTRY_BOXES.filter((x) => x !== id))) }) }));
    assert.match(missing, new RegExp(`the registration slip's boxes are \\[${REGISTRY_BOXES.filter((x) => x !== id).map((x) => `"${x}"`).join(',')}\\], expected ${FOUR}, in that order`), id);
  }
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(BOXES(['medium', 'object', 'provenance', 'filed'])) }) })), /boxes are \["medium","object","provenance","filed"\]/);
  // ITEM and CLASS back (ticket #174): in the page, or left in the site's texts.
  const back = { item: { label: 'ITEM', value: 'LT-DIY-NC-01' }, class: { label: 'CLASS', value: 'Memetic propulsion device' } };
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(`${box('item', back.item)}${BOXES()}`) }) })), /boxes are \["item","object","medium","provenance","filed"\], expected \["object","medium","provenance","filed"\]/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(`${BOXES()}${box('class', back.class)}`) }) })), /boxes are \["object","medium","provenance","filed","class"\]/);
  assert.match(exhibitProblems(homePage(), { ...WANT_EXHIBIT, registry: { ...back, ...REGISTRY.en } }), /the site's texts hold the box\(es\) home\.registry\.item, home\.registry\.class, which the registration slip has not/);
  // The Bureau: the head of the slip, once, its title then its verbs, the reader's words, nothing else.
  const headed = (head, slip = LIST()) => exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: `${head}${slip}` }) }));
  assert.match(headed(''), /0 head\(s\) of the registration slip \[data-home="bureau"\], expected exactly one, the Bureau "Bureau of Measures"/);
  assert.match(headed(HEAD + HEAD), /2 head\(s\) of the registration slip/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: LIST() + HEAD }) })), /the Bureau \[data-home="bureau"\] is not between the certificate and the list of the registration slip/, 'under the slip');
  assert.match(headed(HEAD.replace('Bureau of Measures', 'Bureau')), /the Bureau's title \[data-home="bureau-title"\] says \["Bureau"\], expected \["Bureau of Measures"\]/);
  assert.match(headed(HEAD.replace(/ <span[^>]*>Filed\.<\/span>/, '')), /the Bureau's verbs \[data-home="bureau-line"\] are \["Measured\.","Stamped\."\], expected \["Measured\.","Stamped\.","Filed\."\]/);
  assert.match(headed(HEAD.replace('</p></div></div>', '</p><p>ITEM LT-DIY-NC-01</p></div></div>')), /the Bureau says "Bureau of Measures Measured\. Stamped\. Filed\.ITEM LT-DIY-NC-01", expected "Bureau of Measures Measured\. Stamped\. Filed\."/);
  assert.match(exhibitProblems(homePage(), { ...WANT_EXHIBIT, bureau: BUREAU.fr }), /title .* says \["Bureau of Measures"\], expected \["Bureau des mesures"\][\s\S]*verbs .* expected \["Mesuré\.","Tamponné\.","Classé\."\]/);
  // A label, a value: the reader's words.
  assert.match(exhibitProblems(homePage(), { ...WANT_EXHIBIT, registry: REGISTRY.fr }), /the box object is labelled "OBJECT", expected "OBJET"[\s\S]*the box medium says "Ink, rust and rainbow on manila", expected "Encre, rouille et arc-en-ciel sur manille"/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(BOXES().replace('>MEDIUM<', '><')) }) })), /the box medium is labelled "", expected "MEDIUM"/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(BOXES().replace(/<dd class="registry-value"[^>]*>zUrp[^<]*<\/dd>/, '')) }) })), /the box provenance is not a label \(<dt>\) over its value \(<dd>\)/);
  // The pitch: in the box OBJECT, the reader's.
  assert.match(exhibitProblems(homePage(), { ...WANT_EXHIBIT, pitch: 'Another pitch.' }), /the pitch says "We build[^"]*", expected "Another pitch\."/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(BOXES().replace(' data-home="pitch"', '')) }) })), /the value of the box object is not the pitch[\s\S]*0 pitch\(es\)/);
  assert.match(exhibitProblems(homePage({ before: '<p class="pitch" data-home="pitch">Pitch</p>' })), /2 pitch\(es\)/);
  // The certificate.
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD('') }) })), /0 image\(s\) marked data-home-certificate/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(OPEN(CERT_IMG + CERT_IMG)) }) })), /2 image\(s\) marked data-home-certificate/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(undefined, '') }) })), /the clipboard has no clip/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: `${CLIPBOARD('')}${OPEN()}` }) })), /the certificate is not on its clipboard/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: '' }) })), /0 clipboard\(s\)/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(), slip: '' }) })), /0 registration slip\(s\)/);
  assert.match(exhibitProblems(homePage({ exhibit: `<div class="exhibit" data-home="exhibit">${SLIP()}${CLIPBOARD()}</div>` })), /the registration slip comes before the certificate's clipboard/);
  const img = (from, to) => CLIPBOARD(OPEN(CERT_IMG.replace(from, to)));
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: img(`src="${cert(726)}"`, `src="/_astro/${HOME_CERTIFICATE.name}.Bq3x.png"`) }) })), /"\/_astro\/nyan-cat-certificate\.Bq3x\.png" is not a WebP re-encoded from nyan-cat-certificate/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: img(`${cert(900)} 900w`, '/_astro/other.Bq3x.webp 900w') }) })), /"\/_astro\/other\.Bq3x\.webp" is not a WebP re-encoded/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: img('height="963"', 'height="726"') }) })), /the certificate is 726 × 726, expected the proportions of its source, 1089 × 1444 \(962\.7 high at 726\)/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: img(' width="726" height="963"', '') }) })), /the certificate is \? × \?/);
  assert.equal(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: img('height="963"', 'height="962"') }) })), '', 'Astro rounds the height to the pixel');
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: img(/ alt="[^"]*"/, ' alt=""') }) })), /the certificate's alt text is "", expected "Homologation certificate/);
  assert.match(exhibitProblems(homePage(), { ...WANT_EXHIBIT, alt: 'Certificat' }), /the certificate's alt text is "Homologation[^"]*", expected "Certificat"/);
  // Its place: in <main>, before the catalog.
  assert.match(exhibitProblems(homePage({ before: CATALOG, after: '' })), /the exhibit comes after the catalog's block, expected before it/);
  assert.match(exhibitProblems(homePage({ exhibit: '' }).replace('</main>', `</main>${EXHIBIT()}`)), /the exhibit is not in <main>/);
  assert.match(exhibitProblems(homePage({ exhibit: '' })), /0 exhibit\(s\)/);
});

/** The <style> blocks of a source file of src/, as written. */
const stylesOf = (file) => [...readFileSync(join(ROOT, file), 'utf8').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const HOME_CSS = ['src/layouts/V2Layout.astro', 'src/components/v2/PerforatedStrip.astro', 'src/components/v2/Block.astro', 'src/components/v2/PosterTile.astro', 'src/pages/index.astro'].map(stylesOf).join('\n');
const certificateCss = (css) => certificateStyleProblems(css, 'p').join('\n');

test('14. the certificate whole: the styles of src/ crop it by no rule; an object-fit that crops, a clip, a mask, an object-position, a fixed height, a max-height, another aspect ratio — under any media query — each fails', () => {
  assert.equal(certificateCss(HOME_CSS), '');
  assert.match(stylesOf('src/pages/index.astro'), /\.certificate \{[^}]*width: 100%;[^}]*height: auto;/, 'its width, its height from its proportions');
  assert.equal(certificateCss('.certificate[data-astro-cid-j]{object-fit:contain;aspect-ratio:1089/1444}'), '', 'whole, in its own proportions');
  assert.equal(certificateCss('.certificate{aspect-ratio:auto 1089 / 1444}'), '');
  assert.match(certificateCss('.certificate[data-astro-cid-j]{object-fit:cover}'), /the certificate \(`\.certificate`\) has object-fit: cover, which may crop it/);
  assert.match(certificateCss('@media (max-width:640px){.stage .certificate{object-fit:none}}'), /`\.stage \.certificate` @media \(max-width:640px\)\) has object-fit: none/);
  assert.match(certificateCss('.certificate{clip-path:inset(10px)}'), /clip-path: inset\(10px\): it is cropped/);
  assert.match(certificateCss('.certificate{object-position:top}'), /object-position: top: it is cropped/);
  assert.match(certificateCss('.certificate{-webkit-mask-image:linear-gradient(var(--ink),transparent)}'), /-webkit-mask-image/);
  assert.match(certificateCss('.certificate{height:400px}'), /height: 400px, expected auto/);
  assert.match(certificateCss('.certificate{max-height:60vh}'), /max-height: 60vh/);
  assert.match(certificateCss('.certificate{aspect-ratio:1/1}'), /aspect-ratio: 1\/1, expected its own, 1089 \/ 1444/);
  assert.match(certificateCss('.certificate{aspect-ratio:3/4}'), /aspect-ratio: 3\/4/);
  assert.equal(certificateCss('.certificate-frame{object-fit:cover}'), '', 'another element');
});

test('15. no text of the registration slip widens the home page past 320 px (scripts/lib/check-reflow.mjs, textsReflowCheck): the styles of src/ hold, at every width the media queries tell apart; each value — the link of ON FILE AT among them — breaks inside a word, every column of the exhibit has a minimum of 0 — without one of them, it fails', () => {
  const long = { object: { label: 'OBJECT' }, medium: { label: 'MEDIUM', value: 'Loremipsumdolorsitametconsecteturadipiscing' }, provenance: { label: 'PROVENANCE', value: 'zUrpEmbeddedcollectiononpermanentloantothereader' }, filed: { label: 'ON FILE AT' } };
  const longPitch = 'Wewouldbuildembeddedsystemswiththedisciplineofaspaceagency, low-tech.';
  const org = { url: ORG.url, link: 'GitHub·@zUrpEmbeddedOrganisationOfAVeryLongName' };
  const html = homePage({ exhibit: EXHIBIT({ slip: SLIP(REGISTRY_BOXES.map((id) => (id === 'object' ? box(id, long.object, PITCH_DD.replace(PITCH, longPitch)) : id === 'filed' ? box(id, long.filed, FILED_DD(`<a class="registry-link" href="${org.url}" data-astro-cid-j data-home="org">${org.link}</a>`)) : box(id, long[id]))).join('')) }) });
  const texts = homeTexts({ registry: long, pitch: longPitch, org });
  assert.deepEqual(texts, [long.medium.value, long.provenance.value, longPitch, org.link], 'every value of 8 characters at least, the pitch and the link to the organisation');
  const check = (css) => textsReflowCheck(html, css, texts, 'p', 'a text of the registration slip');
  const { problems, texts: read, widths } = check(HOME_CSS);
  assert.deepEqual(problems, []);
  assert.equal(read, 4, 'the two values, the pitch and the link found');
  for (const w of [320, 859, 860, 1023, 1024]) assert.ok(widths.includes(w), `${w} px read (${widths.join(', ')})`);
  // Each declaration that holds it, taken out alone.
  const drop = (css, selector, declaration) => {
    const at = css.indexOf(`${selector} {`);
    assert.ok(at >= 0, selector);
    const end = css.indexOf('}', at);
    const body = css.slice(at, end);
    assert.ok(body.includes(declaration), `${selector} holds ${declaration}`);
    return css.slice(0, at) + body.replace(declaration, '') + css.slice(end);
  };
  const fails = (css, re) => assert.match(check(css).problems.join('\n'), re);
  fails(drop(HOME_CSS, '.registry-value', 'overflow-wrap: anywhere;'), /« Loremipsum[^»]*» \(<dd\.registry-value>\), a text of the registration slip, does not break inside a word/);
  fails(drop(HOME_CSS, '.registry-value', 'overflow-wrap: anywhere;'), /« GitHub·@zUrpEmbedded[^»]*» \(<a\.registry-link\[data-home="org"\]>\), a text of the registration slip, does not break inside a word/);
  fails(drop(HOME_CSS, '  .pitch', 'overflow-wrap: anywhere;'), /\(<dd\.pitch\[data-home="pitch"\]>\), a text of the registration slip, does not break inside a word/);
  fails(drop(HOME_CSS, '  .exhibit', 'min-width: 0;'), /<div\.exhibit\[data-home="exhibit"\]>, holding .* is an item of the grid <main\.home>/);
  // A column whose minimum is its content's, with an item of no minimum of its own: from the width it applies at.
  const wide = drop(HOME_CSS.replace('grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);', 'grid-template-columns: 2fr 1fr;'), '  .registry', 'min-width: 0;');
  fails(wide, /<dl\.registry\[data-home="registry"\]>, holding .* is an item of the grid <div\.exhibit\[data-home="exhibit"\]>, which has `grid-template-columns: 2fr 1fr`/);
  assert.match(check(wide).problems.join('\n'), /— at 1024, 1025( px|,)/, 'from 1024 px, where the two columns apply; not under it, where one column of minimum 0 holds it');
  fails(drop(HOME_CSS.replace('grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);', 'grid-template-columns: 1fr 1fr;'), '  .registry-box', 'min-width: 0;'), /<div\.registry-box\.registry-[a-z]+\[data-registry="[a-z]+"\]>, holding .* is an item of the grid <dl\.registry\[data-home="registry"\]>/);
});

test('16. the built home page: its exhibit in each language of the site, the reader\'s words (content/site.yml, content/fr/site.yml, the pitch of content/<lang>/home/pitch.md); every file of the certificate a WebP of its proportions under the ceiling; its CSS crops it by no rule, inks the slip as the human doses it, sets the pitch in vermilion', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const want = (lang) => ({ ...WANT_EXHIBIT, alt: siteContent(ROOT, lang).home.certificateAlt, bureau: BUREAU[lang], registry: siteContent(ROOT, lang).home.registry, pitch: textOf(inlineMarkdown(readMarkdown('home/pitch.md', ROOT, lang))), view: VIEW[lang] });
  for (const lang of SITE_LANGS) assert.equal(exhibitProblems(pageInLanguage(html, lang), want(lang)), '', lang);
  // In French, the French words: the labels and values of the human's table, written here by hand.
  const fr = pageInLanguage(html, 'fr');
  // The pitch of each reader, written by hand; the opening of the organisation README is not the page's.
  assert.equal(exhibitProblems(pageInLanguage(html, 'en'), { ...want('en'), pitch: PITCH }), '');
  assert.equal(exhibitProblems(fr, { ...want('fr'), pitch: PITCH_FR }), '');
  assert.doesNotMatch(html, /metrology hell|take a number/i, 'the opening of the organisation README is not on the home page');
  for (const words of ['Bureau des mesures', 'Tamponné.', 'OBJET', 'TECHNIQUE', 'CONSULTÉ À', 'Encre, rouille et arc-en-ciel sur manille', 'Collection zUrp Embedded, en prêt permanent au lecteur', 'Nous construisons des systèmes embarqués', 'aria-label="Agrandir le certificat"']) assert.ok(fr.includes(words), words);
  assert.match(fr, /data-home-certificate-close[^>]*>(\s|<[^>]*>)*Fermer(\s|<[^>]*>)*<\/button>/, 'the close button says Fermer to the French reader');
  assert.ok(!fr.includes('Ink, rust and rainbow on manila'), 'no English value for the French reader');
  // ITEM and CLASS, their labels and their texts, nowhere in the page, in either language (ticket #174):
  // the item's number is in the certificate's alt text alone, which describes it.
  const seen = html.replace(/<(?:img|button)\b[^>]*>/g, '');
  for (const gone of ['>ITEM<', '>PIÈCE<', '>CLASS<', '>CLASSE<', 'LT-DIY-NC-01', 'Memetic propulsion device', 'Dispositif de propulsion mémétique']) assert.ok(!seen.includes(gone), gone);
  // The certificate's button named, in each language, by what it does then by what the certificate
  // shows (ticket #126): its aria-label, then its image's alt text, as accname joins them.
  for (const lang of SITE_LANGS) {
    const page = pageInLanguage(html, lang);
    const all = tags(page);
    const opener = all.find((x) => x.tag === 'button' && 'data-home-certificate-open' in x.attrs);
    const words = siteContent(ROOT, lang).home;
    assert.equal(accessibleNameOf(page, all, opener), `${textOf(words.certificateView.open)} ${textOf(words.certificateAlt)}`, lang);
  }
  // The footer keeps its link to the organisation.
  assert.match(html, new RegExp(`<a href="${ORG.url}"[^>]*data-shell="org"`), 'the footer\'s link to the organisation');
  // The certificate's files: the page's, and its enlarged view's, at its native width.
  const img = html.match(/<img\b[^>]*\sdata-home-certificate(?=[\s>=])[^>]*>/)[0];
  const full = html.match(/<img\b[^>]*\sdata-home-certificate-full\b[^>]*>/)[0];
  const files = [img.match(/\ssrc="([^"]*)"/)[1], ...img.match(/\ssrcset="([^"]*)"/)[1].split(',').map((c) => c.trim().split(/\s+/)[0]), full.match(/\ssrc="([^"]*)"/)[1]];
  assert.ok(files.length >= 3, `the certificate is served at several sizes: ${files.join(', ')}`);
  // Densities 1 and 2: from a phone's to the native width, never past it; 726 px in the page on a wide screen.
  const widths = img.match(/\ssrcset="([^"]*)"/)[1].split(',').map((c) => Number(c.trim().split(/\s+/)[1].replace('w', '')));
  assert.deepEqual([Math.max(...widths), img.match(/\swidth="(\d+)"/)[1], full.match(/\swidth="(\d+)"/)[1], full.match(/\sloading="(\w+)"/)[1]], [1089, '726', '1089', 'lazy']);
  const served = new Map();
  for (const url of new Set(files)) {
    const size = statSync(join(DIST, url)).size;
    const meta = await sharp(join(DIST, url)).metadata();
    assert.equal(meta.format, 'webp', url);
    assert.ok(size <= MAX_BYTES, `dist${url}: ${size} bytes > ${MAX_BYTES}`);
    assert.ok(Math.abs(meta.height - (meta.width * 1444) / 1089) <= 1, `dist${url}: ${meta.width} × ${meta.height}, not 1089:1444`);
    assert.ok(meta.width <= 1089, `dist${url}: ${meta.width} px wide, past the native 1089`);
    served.set(url, meta.width);
    t.diagnostic(`dist${url}: ${meta.width} × ${meta.height}, ${size} bytes`);
  }
  assert.equal(served.get(full.match(/\ssrc="([^"]*)"/)[1]), 1089, 'the enlarged view at its native width');
  // The original is not served.
  assert.ok(!readdirSync(join(DIST, '_astro')).some((f) => f.startsWith(`${HOME_CERTIFICATE.name}.`) && f.endsWith('.png')), 'no PNG of the certificate in dist/');
  const css = [...readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, '_astro', f), 'utf8')), ...[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])].join('\n');
  assert.equal(certificateCss(css), '');
  assert.equal(pitchProblems(css, 'p').join('\n'), '');
  assert.equal(exhibitStyleProblems(css, 'p', { sizes: img.match(/\ssizes="([^"]*)"/)[1] }).join('\n'), '');
  assert.equal(clipboardStyleProblems(css, 'p').join('\n'), '', 'the clipboard bare, its clip on the certificate (ticket #105)');
});

test('17. scripts/check-dist.mjs fails when a box of the registration slip is missing, when ITEM is back, when its head, the Bureau, is missing in a language or leaves the slip (ticket #174), when the Bureau comes back in a header, when the header\'s small print is missing in a language or in a form, translucent or too large (ticket #174), when the French reader is given an English label or an English name of the enlarged view\'s button, when the certificate\'s button is named by its aria-label alone (ticket #126), when the header\'s plate is off its width, its height or on the button, or the French words in the worn frame (ticket #177), when the header is 375 px high again, its English small print back at 261 px or its two French texts touching (ticket #179), when its motto is back at 225 px or goes with the window again (ticket #183), when under 860 px it is 225 px high again, its plate at 18 px or a French text in the worn frame, when the bar\'s plate and words are off the line of the button or its small print is under 12 px at 860 px (ticket #180), when under 860 px the bar\'s plate is back on the left or at 9 px, or on the button at 320 px (ticket #184), when the bar has a step at 640 px, its motto going with the window from 860 px, the English on one line in a wide window or the French at 700 px, its words centred between the plate and the button, or 100 px of height in French under 860 px (ticket #188), when from 860 px its brown ends 81 px down again or its words are right of the middle of a narrow page (ticket #206), when the certificate is cropped, when a value of the slip stops breaking, when the certificate\'s button is no longer tied to its view, when the link of ON FILE AT leaves org.url, when the certificate\'s column is no longer the widest, when the pitch passes 22 px, when the clipboard gets its frame back, or when a section of several products is held in one case of the catalog (ticket #173)', { skip: !built && 'no dist/: run the build first' }, async () => {
  const onPage = (from, to) => (copy) => copy.edit('index.html', (html) => html.replace(from, to));
  const inCss = (from, to) => (copy) => copy.editCss(from, (css) => css.replace(from, to));
  // The certificate's button is wrong in three ways that hide one another: its French name in one
  // copy, its name altogether and its view in the other.
  await Promise.all([
    assertRefused([
      {
        what: 'the box PROVENANCE taken out, the box ITEM back',
        alter: onPage(/<div class="registry-box registry-provenance"([^>]*)data-registry="provenance"([^>]*)>[\s\S]*?<\/dd>\s*<\/div>/, '<div class="registry-box registry-item"$1data-registry="item"$2><dt>ITEM</dt><dd>LT-DIY-NC-01</dd></div>'),
        said: ['en', 'fr'].map((lang) => `dist/index.html: the registration slip's boxes are ["object","medium","item","filed"], expected ["object","medium","provenance","filed"], in that order (read in ${lang})`),
      },
      {
        what: "the Bureau's title taken out for the French reader",
        alter: onPage(/(data-home="bureau-title"[\s\S]*?)<span class="lang-version" lang="fr" data-lang-off>Bureau des mesures<\/span>/, '$1'),
        said: ['the Bureau\'s title [data-home="bureau-title"] says ["Bureau of Measures"], expected ["Bureau des mesures"] (read in fr)'],
      },
      {
        what: 'the Bureau parted from the slip, its rule `double` again, its title on two lines',
        alter: inCss(/(\.bureau\[data-astro-cid-[\w-]+\]\{)/, '$1margin-bottom:4px;outline:4px double var(--cream);'),
        said: ['the head of the registration slip: the head has the margin bottom 4px, expected none: the head is as wide as the box and touches it', 'has outline: 4px double var(--cream): WebKit on macOS draws `double` as one thick line'],
      },
      // The header (ticket #174), each on a page of its own.
      {
        what: 'the Bureau back in the bar of a product page, hidden',
        alter: (copy) => copy.edit('basilisk/index.html', (page) => page.replace(/(<div class="shell-words"[^>]*>)/, '<p hidden>Bureau of Measures</p>$1')),
        said: ['dist/basilisk/index.html: the header: it says "Bureau of Measures", of the Bureau, even hidden or in an attribute', '(read in fr)'],
      },
      {
        what: 'the small print missing in French on a product page',
        alter: (copy) => copy.edit('kraken/index.html', (page) => page.replace(/<span class="lang-version" lang="fr" data-lang-off>Ça marche[^<]*<\/span>/, '')),
        said: ['dist/kraken/index.html: the header: the small print says "Works every time, 60.0% of the time.", expected "Ça marche à tous les coups, 60,0\u00a0% du temps." (read in fr)'],
      },
      {
        what: "the small print missing from the home page's bar alone",
        alter: onPage(/(data-shell="bar"[\s\S]*?)<p class="shell-small-print"[\s\S]*?<\/p>/, '$1'),
        said: ['en', 'fr'].map((lang) => `dist/index.html: the compact bar: 0 small print(s) [data-shell="small-print"], expected 1 (${JSON.stringify(siteContent(ROOT, lang).header.smallPrint)}) (read in ${lang})`),
      },
      {
        what: 'the small print translucent, and too large for one line',
        alter: inCss(/(\.shell-full \.shell-small-print\{[^}]*?)font-size:15px/, '$1opacity:.9;font-size:29px'),
        said: [/the header's text « Works every time, 60\.0% of the time\. » .* under 4\.5:1/, /at 860 px the full header's small print "Ça marche[^"]*" \(fr\), 29 px, does not hold on one line/],
      },
      // The plate and the words of the full header (ticket #177).
      {
        what: "the plate's picture 450 px wide again, and not its drawing",
        alter: inCss(/(\.shell-full \.shell-plate\{[^}]*?);width:103\.824%;max-width:none;margin-left:-1\.95985%/, '$1'),
        said: ['dist/index.html: at 1280 px the full header\'s plate (`.shell-full-title` width "450px") shows 433.4 px wide, the clear margins of its picture (450 px) not counted, expected 450 px, 1 px either way'],
      },
      {
        // With the small print's 29 px letters, above, on two lines, and the motto 10.5 px higher, below: 345.7 px down by them alone.
        what: 'the French motto pushing the small print into the worn frame',
        alter: inCss(/(\.shell-full \.shell-devise\{[^}]*?)line-height:24px/, '$1line-height:29px'),
        said: [/dist\/index\.html: at 860 px the full header's words \(fr\) end 355\.7 px down, in the worn frame, whose inner edge is 299 px down/],
      },
      {
        // Its line 29 px high, above: 14.5 px over its middle.
        what: 'the motto back at 225 px (ticket #183)',
        alter: inCss(/(\.shell-full \.shell-words\{[^}]*?)padding-top:11px/, '$1padding-top:.5px'),
        said: ["dist/index.html: at 860 px the middle of the full header's motto (en) is 225 px down, expected 233 px, 3 px either way (this site's own, not the 225 px of the two others)"],
      },
      {
        what: 'under 860 px, a French text in the worn frame (ticket #180)',
        alter: inCss(/(\.shell-full \.shell-devise\{[^}]*?)line-height:18px/, '$1line-height:22px'),
        said: [/dist\/index\.html: at 320 px with a 17 px scrollbar the full header's words \(fr\) end 210\.5 px down, in the worn frame, whose inner edge is 204 px down/],
      },
      // The compact bar under 860 px (ticket #184): its plate on the left in this copy, centred at every width in the other.
      {
        what: "the bar's plate back on the left",
        alter: inCss(/(\.shell-compact \.shell-home\{width:120px);margin-left:min\(50% - 60px,\s*100% - 222px\)/, '$1;margin-left:0'),
        said: [/dist\/index\.html: at 356 px the compact bar's plate as it shows .* is 101\.9 px left of the middle of the page, expected centred on it, 1 px either way, from 356 px of page/],
      },
      // The two versions of the bar (ticket #188): what hides one another is in the other copy.
      {
        what: 'a step of the bar at 640 px',
        alter: (copy) => copy.editCss(/\.shell-stick\{/, (css) => `${css}@media (width>=640px) and (width<860px){.shell-compact .shell-small-print{letter-spacing:0}}`),
        said: ['dist/index.html: `.shell-compact .shell-small-print` (@media (width>=640px) and (width<860px)) gives the compact bar a step more, held at 640–859 px: expected two versions, one from 860 px, one under it, and nothing between them'],
      },
      {
        what: "the bar's motto free of its width: the English on one line in a wide window, the French at 700 px",
        alter: (copy) => {
          inCss(/(\.shell-compact \.shell-devise\{[^}]*?)max-width:323px;?/, '$1')(copy);
          inCss(/(\.shell-compact \.shell-devise\{[^}]*?)max-width:342px/, '$1max-width:none')(copy);
        },
        said: [/dist\/index\.html: at 504 px the compact bar's motto "On n’a pas besoin[^"]*" \(fr\) is on one line in the 472 px it has, expected on two at every width under 860 px — and so at 504–859 px/],
      },
      {
        what: "the bar's words back in the middle of the page (ticket #213), a box wide enough for the English on one line",
        alter: inCss(/(\.shell-compact \.shell-words\{[^}]*?)width:323px;margin-left:min\(50% - 331px,\s*257px\)/, '$1width:400px;margin-left:min(50% - 407.7px,180.3px)'),
        said: [/dist\/index\.html: at 860 px the middle of the compact bar's words is 38\.3 px left of the middle of what the plate as it shows and the button of the languages leave, expected on it, 1 px either way, .*: between the two, not in the middle of the page — and so at 860–1600, 1920 px/, /dist\/index\.html: at \d+ px the compact bar's motto "Talent[^"]*" \(en\) is on one line in the [\d.]+ px it has, expected on two at every width from 860 px — and so at [\d–]+, 1920 px/],
      },
      {
        what: "the bar's button back at 10 px under 860 px (ticket #213)",
        alter: inCss(/(\.shell-compact \.lang-choices\{[^}]*?)top:12px/, '$1top:10px'),
        said: ["dist/index.html: at 320 px the compact bar's button of the languages lies 10 px down and 20 px from the window's right edge, expected 12 px and 20 px — and so at 320–859 px"],
      },
      {
        // The brown of before ticket #206, 81 px high: the plate and the words where they are.
        what: 'the bar 100 px high again from 860 px, its brown ending 81 px down',
        alter: inCss(/(\.shell-compact-inner\{[^}]*?)min-height:92px;([^}]*?padding:16px max\([^}]*?\)\)) 16px/, '$1min-height:81px;$2 5px'),
        said: ['dist/index.html: at 860 px the compact bar is 100 px high with its bands, expected 111 px: 92 px of brown, then its bands — and so at 860–1600, 1920 px', "dist/index.html: at 860 px the bar's height the CSS declares (`html:has(.shell-stick)` --shell-bar-h) is \"111px\", the bar is 100 px high"],
      },
      {
        // The room of two lines of 12 px kept for one or two, as before: the English bar where it is.
        what: 'the French bar 100 px high under 860 px',
        alter: (copy) => {
          for (const [from, to] of [
            [/(\.shell-compact-inner\{[^}]*?)padding-top:11px;padding-bottom:10px/, '$1padding-top:11px;padding-bottom:5px;row-gap:1px'],
            [/(\.shell-compact \.shell-words\{)(flex:1 0 100%)/, '$1min-height:24px;$2'],
            [/(\.shell-compact \.shell-devise\{[^}]*?font-size:10px;line-height:)14px/, (m, before) => `${before}12px`],
          ]) inCss(from, to)(copy);
        },
        said: ['dist/index.html: at 320 px the compact bar is 100 px high with its bands, its motto on two lines, the French, expected 114 px: as much more as its second line — and so at 320–859 px'],
      },
      {
        what: "the Bureau's title too large for its line",
        alter: inCss(/(\.bureau-title\[data-astro-cid-[\w-]+\]\{[^}]*font-size:)clamp\(14px,[^}]*?,\s*20px\)/, '$124px'),
        said: [/its title is 376\.8 px wide \(24 px\), over the 242 px it has: expected on one line/, /its title is 24 px, the motto of the full header 21 px: expected the motto larger/],
      },
      {
        what: 'the French label of the box OBJECT taken out: the French reader reads OBJECT',
        alter: onPage(/<span class="lang-version" lang="fr" data-lang-off>OBJET<\/span>/, ''),
        said: ['the box object is labelled "OBJECT", expected "OBJET" (read in fr)'],
      },
      {
        what: "the French name of the certificate's button taken out: the French reader is given the English one",
        alter: onPage(/(<button\b[^>]*data-lang-attrs=")([^"]*)("[^>]*data-home-certificate-open)/, (m, a, json, b) => a + json.replace(/,&quot;fr&quot;:&quot;Agrandir le certificat&quot;/, '') + b),
        said: ['the certificate\'s button is named "Enlarge the certificate Certificat d’homologation', 'expected a name holding "Agrandir le certificat" (home.certificateView.open) (read in fr)'],
      },
      {
        what: "the enlarged view's image a PNG",
        alter: onPage(/(<img\b[^>]*\ssrc=")[^"]*("[^>]*data-home-certificate-full)/, `$1/_astro/${HOME_CERTIFICATE.name}.Bq3x.png$2`),
        said: [`the enlarged certificate's image "/_astro/${HOME_CERTIFICATE.name}.Bq3x.png" is not a WebP re-encoded from ${HOME_CERTIFICATE.name}`],
      },
      {
        what: 'the link of ON FILE AT elsewhere than org.url',
        alter: onPage(/(<a class="registry-link"[^>]*href=")[^"]*"/, '$1https://github.com/zUrp-Astronomics"'),
        said: ['the box filed links to "https://github.com/zUrp-Astronomics", expected the organisation, org.url "https://github.com/zUrp-Embedded"'],
      },
      {
        what: 'the certificate cropped',
        alter: inCss(/(\.certificate\[data-astro-cid-[\w-]+\]\{)/, '$1object-fit:cover;'),
        said: [/the certificate \(`\.certificate`\) has object-fit: cover/],
      },
      {
        what: 'a value of the slip that no longer breaks',
        alter: inCss(/(\.registry-value\[data-astro-cid-[\w-]+\]\{[^}]*?)overflow-wrap:anywhere;?/, '$1'),
        said: [/\(<dd\.registry-value>\), a text of the registration slip, does not break inside a word/],
      },
      {
        what: 'the columns swapped',
        alter: inCss(/(\.exhibit\[data-astro-cid-[\w-]+\]\{[^}]*grid-template-columns:)minmax\(0,\s*2fr\)\s*minmax\(0,\s*1fr\)/, '$1minmax(0,1fr) minmax(0,2fr)'),
        said: ['the certificate\'s column is not the widest', /the CSS lays the certificate out [\d.]+ px wide at a window of 1280 px, expected 680 px at least/],
      },
      {
        what: 'the pitch up to 28 px',
        alter: inCss(/(\.pitch\[data-astro-cid-[\w-]+\]\{[^}]*font-size:)clamp\(([^,]+),([^,]+),\s*22px\)/, '$1clamp($2,$3,28px)'),
        said: [/the pitch \(`\.pitch`\) is up to 28 px \(font-size: clamp\([^)]*\)\), expected 22 px at most/],
      },
      {
        what: 'a section of several products in one case',
        alter: onPage('<section class="shelf shelf-wide"', '<section class="shelf"'),
        said: ["dist/index.html: a section of several products is held in one case, expected the whole width"],
      },
      {
        what: "the clipboard's frame back (the base of ticket #105): its rusty ground, its ring, its padding",
        alter: inCss(/(\.clipboard\[data-astro-cid-[\w-]+\]\{)/, '$1padding:30px 12px 12px;background-image:url(/texture/brun-rouille.webp);box-shadow:0 0 0 3px var(--ink),0 0 0 5px var(--orange);'),
        said: [
          'the certificate\'s clipboard (`.clipboard`) is given background-image: url(/texture/brun-rouille.webp)',
          'the certificate\'s clipboard (`.clipboard`) is given box-shadow:',
          /the certificate's clip ends [\d.]+ px above the certificate at a window of 320 px: it no longer bites its top edge/,
        ],
      },
    ]),
    assertRefused([
      // The plate off its height, and on the button of the languages (ticket #177).
      {
        what: 'the plate 53 px down',
        alter: inCss(/(\.shell-full-inner\{[^}]*?)padding:35px 26px 22px/, '$1padding:38px 26px 19px'),
        said: ["dist/index.html: at 1280 px the full header's plate shows from 53 px down, expected 50 px, 1 px either way"],
      },
      // The heights of before ticket #179, and the two French texts touching, with the plate 3 px lower.
      {
        what: 'the full header 375 px high again',
        alter: inCss(/(\.shell-full \.shell-words\{[^}]*?)min-height:89px/, '$1min-height:99px'),
        said: ['dist/index.html: at 1280 px the full header is 375 px high, from the top of the page to the bottom of its bands, expected 365 px, 5 px either way'],
      },
      {
        what: 'the two French texts touching',
        alter: inCss(/(\.shell-full \.shell-words\{[^}]*?)gap:6px/, '$1gap:0'),
        said: [/dist\/index\.html: at 860 px the full header's small print \(fr\) is 0 px under the last line of the motto, .* expected 4 px at least/],
      },
      {
        // 267.5 px down by the two others alone, within the 3 px.
        what: 'the English small print back at 261 px',
        alter: inCss(/(\.shell-full \.shell-devise\{[^}]*?)min-height:33px/, '$1min-height:26.5px'),
        said: ["dist/index.html: at 860 px the middle of the full header's small print (en) is 261 px down, expected 270 px, 3 px either way"],
      },
      {
        what: 'the motto going with the window again (ticket #183)',
        alter: inCss(/(\.shell-full \.shell-devise\{[^}]*?)font-size:21px/, '$1font-size:clamp(21px,5vw - 24px,26px)'),
        said: ['dist/index.html: at 1280 px the motto of the site (`.shell-full .shell-devise` font-size) is 26 px, expected 21 px at every width from 860 px', ...['en', 'fr'].map((lang) => `dist/index.html: at 901 px the full header's motto (${lang}) is 21.05 px, expected 21 px at every width from 860 px`)],
      },
      // The header of before ticket #180.
      {
        what: 'under 860 px, the full header 225 px high again, its plate back at 18 px',
        alter: inCss(/(\.shell-full-inner\{[^}]*?)padding:16px 23px 22px/, '$1padding:4px 23px 19px'),
        said: ['dist/index.html: at 859 px the full header is 225 px high, from the top of the page to the bottom of its bands, expected 240 px, 5 px either way', "dist/index.html: at 859 px the full header's plate shows from 17.7 px down, expected 30 px, 1 px either way, when it is 300 px wide", "dist/index.html: at 320 px the middle of the full header's plate as it shows is 68.1 px down, expected 80.5 px, 1 px either way"],
      },
      {
        what: "the bar's plate and words off the line of the button",
        alter: inCss(/(\.shell-compact-inner\{[^}]*?)padding:16px (max\([^}]*?\)\)) 16px/, '$1padding:10.5px $2 21.5px'),
        said: ["dist/index.html: at 860 px the middle of the compact bar's plate as it shows is 40.6 px down, expected 46 px, 1 px either way", ...['en', 'fr'].map((lang) => `dist/index.html: at 860 px the middle of the compact bar's words (${lang}) is 40.5 px down, expected 46 px, 1 px either way`)],
      },
      {
        what: "the bar's plate back at the left of its row (ticket #213)",
        alter: inCss(/(\.shell-compact \.shell-home\{[^}]*?margin:0 0 0 )max\(14\.7px,\s*50% - 573\.3px\)/, (m, before) => `${before}0`),
        said: ["dist/index.html: at 860 px the compact bar's plate as it shows is 19.3 px from the page's left edge, its button of the languages 34 px from the right one: expected as far, 1 px either way, at every width from 860 px — and so at 860–1600, 1920 px"],
      },
      {
        what: "the bar's small print back at its size",
        alter: inCss(/(\.shell-compact \.shell-small-print\{[^}]*?)font-size:12px/, '$1font-size:clamp(9.5px,1.05vw,13px)'),
        said: ['en', 'fr'].map((lang) => `dist/index.html: at 860 px the compact bar's small print is 9.5 px (${lang}), expected 12 px at every width from 860 px`),
      },
      {
        what: "the bar's plate back at 9 px (ticket #184)",
        alter: inCss(/(\.shell-compact-inner\{[^}]*?)padding-top:11px/, '$1padding-top:8px;row-gap:9px'),
        said: ["dist/index.html: at 320 px the compact bar's plate shows from 8.6 px down, expected 12 px, 1 px either way, under 860 px"],
      },
      {
        what: "the bar's plate centred at 320 px too, on the button",
        alter: inCss(/(\.shell-compact \.shell-home\{width:120px;margin-left:)min\(50% - 60px,\s*100% - 222px\)/, '$1calc(50% - 60px)'),
        said: [/dist\/index\.html: at 320 px, the compact bar there, the button of the languages \(x 206–300, y 12–44\) covers the bar's plate/],
      },
      {
        what: "the bar's motto going with the window from 860 px",
        alter: inCss(/(\.shell-compact \.shell-devise\{[^}]*?)font-size:14px/, '$1font-size:clamp(12.5px,1.25vw,16px)'),
        said: ['en', 'fr'].map((lang) => `dist/index.html: at 860 px the compact bar's motto (${lang}) is 12.5 px, expected 14 px at every width from 860 px`),
      },
      {
        what: 'the plate pushed onto the button',
        alter: inCss(/(\.shell-full-title\{[^}]*?)width:450px/, '$1padding-left:160px;width:610px'),
        said: [/dist\/index\.html: at 860 px with a 17 px scrollbar, at the top of the home page, the button of the languages \(x 715–809, y 30–62\) touches or covers the full header's plate/],
      },
      {
        what: 'the tiles under the pointer as before ticket #207: the edge of the poster alone',
        alter: inCss(/@media\s*\(hover:\s*hover\)\s*\{\.tile\[[\s\S]*?\}\s*\}/, '.tile:hover .tile-poster{border-color:var(--orange)}'),
        said: [/dist\/index\.html: a tile of the catalog: under the pointer its poster has the frame none, expected 4px solid var\(--orange\), 3 px from it/, /dist\/index\.html: a tile of the catalog \(a provisional poster\): under the pointer its name has the text-decoration none/],
      },
      {
        // As before ticket #126: the certificate's alt text is no longer in its name, in either language.
        what: 'the button named by its aria-label alone',
        alter: onPage(/(<button\b[^>]*) aria-labelledby="[^"]*"([^>]*data-home-certificate-open)/, '$1$2'),
        said: ['the certificate\'s button is named "Enlarge the certificate", expected a name holding "Homologation certificate', 'the certificate\'s button is named "Agrandir le certificat", expected a name holding "Certificat d’homologation'],
      },
      {
        what: 'the button no longer tied to its view',
        alter: onPage(/(<button\b[^>]*)popovertarget="certificate-view"([^>]*data-home-certificate-open)/, '$1$2'),
        said: ['the certificate\'s button is not tied to its enlarged view: popovertarget null names 0 element(s)'],
      },
    ]),
  ]);
});

test('18. the enlarged view and the ON FILE AT box (ticket #90), as the guard reads them: the page as the site builds it has no problem; the certificate out of its button, the button untied from its view, a view that is no popover, its image absent, not a WebP of its source, not at its native width, fetched with the page, its close button absent or not hiding it, a name of a button missing or not the reader\'s, the certificate announced under 680 px on a wide screen, the box ON FILE AT absent or elsewhere, its link not to org.url, not the footer\'s text, in a new tab: each fails', () => {
  const page = ({ clipboard = CLIPBOARD(), slip = SLIP() } = {}) => homePage({ exhibit: EXHIBIT({ clipboard, slip }) });
  assert.equal(exhibitProblems(page()), '');
  // The certificate the content of its button.
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(CERT_IMG) })), /the certificate is not in a <button> on its clipboard, expected the button that opens its enlarged view/);
  // The button tied to its view.
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(OPEN(CERT_IMG, `aria-label="${VIEW.en.open}"`)) })), /the certificate's button is not tied to its enlarged view: popovertarget null names 0 element\(s\)/);
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(OPEN(CERT_IMG, `popovertarget="elsewhere" aria-label="${VIEW.en.open}"`)) })), /popovertarget "elsewhere" names 0 element\(s\)/);
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(undefined, undefined, '') })), /the certificate's button is not tied to its enlarged view: popovertarget "certificate-view" names 0 element\(s\)/);
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(undefined, undefined, VIEW_EL({ attrs: 'id="certificate-view" class="certificate-view" data-home-certificate-view' })) })), /names 1 element\(s\) without popover/);
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(undefined, undefined, VIEW_EL({ attrs: 'id="certificate-view" popover="manual" data-home-certificate-view' })) })), /the enlarged view is popover="manual", expected auto: Escape and a click outside close it/);
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(OPEN(CERT_IMG, `popovertarget="certificate-view" popovertargetaction="hide" aria-label="${VIEW.en.open}"`)) })), /only hides its enlarged view/);
  // Its image: the certificate, a WebP of its source, at its native width, lazy.
  const full = (from, to) => CLIPBOARD(undefined, undefined, VIEW_EL({ img: FULL_IMG.replace(from, to) }));
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(undefined, undefined, VIEW_EL({ img: '' })) })), /the enlarged view holds 0 image\(s\) marked data-home-certificate-full, expected exactly one, the certificate/);
  assert.match(exhibitProblems(page({ clipboard: full(`src="${cert(1089)}"`, `src="/_astro/${HOME_CERTIFICATE.name}.Bq3x.png"`) })), /the enlarged certificate's image "\/_astro\/nyan-cat-certificate\.Bq3x\.png" is not a WebP re-encoded from nyan-cat-certificate/);
  assert.match(exhibitProblems(page({ clipboard: full(`src="${cert(1089)}"`, 'src="/_astro/other.Bq3x.webp"') })), /"\/_astro\/other\.Bq3x\.webp" is not a WebP re-encoded/);
  assert.match(exhibitProblems(page({ clipboard: full('width="1089" height="1444"', 'width="900" height="1193"') })), /the enlarged certificate is 900 × 1193, expected its native size, 1089 × 1444/);
  assert.match(exhibitProblems(page({ clipboard: full('loading="lazy"', 'loading="eager"') })), /the enlarged certificate is loading="eager", expected "lazy"/);
  assert.match(exhibitProblems(page({ clipboard: full(/ alt="[^"]*"/, ' alt=""') })), /the enlarged certificate's alt text is "", expected "Homologation certificate/);
  // Its close button, shown, hiding it.
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(undefined, undefined, VIEW_EL({ close: '' })) })), /the enlarged view holds 0 close button\(s\)/);
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(undefined, undefined, VIEW_EL({ close: CLOSE.replace(' popovertargetaction="hide"', '') })) })), /the close button does not hide the enlarged view \(popovertarget "certificate-view", popovertargetaction null\), expected "certificate-view" and "hide"/);
  // The names of the buttons: the reader's, in each language; missing, said.
  assert.match(exhibitProblems(page(), { ...WANT_EXHIBIT, view: VIEW.fr }), /the certificate's button is named "Enlarge the certificate Homologation certificate[^"]*", expected a name holding "Agrandir le certificat" \(home\.certificateView\.open\)\n[\s\S]*the close button says "Close", expected "Fermer"/);
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(OPEN(CERT_IMG, 'popovertarget="certificate-view"')) })), /the certificate's button is named "Homologation certificate[^"]*", expected a name holding "Enlarge the certificate" \(home\.certificateView\.open\)$/m);
  assert.match(exhibitProblems(page({ clipboard: CLIPBOARD(undefined, undefined, VIEW_EL({ close: CLOSE.replace(`>${VIEW.en.close}<`, '><') })) })), /the close button says "", expected "Close"/);
  assert.match(exhibitProblems(page(), { ...WANT_EXHIBIT, view: { open: VIEW.fr.open } }), /the names of the enlarged view's buttons are missing \(home\.certificateView: open "Agrandir le certificat", close null\)/);
  assert.match(exhibitProblems(page(), { ...WANT_EXHIBIT, view: undefined }), /the names of the enlarged view's buttons are missing/);
  // Large on a wide screen: its sizes at a window of 1280 px, its width.
  const sized = (from, to) => CLIPBOARD(OPEN(CERT_IMG.replace(from, to)));
  assert.match(exhibitProblems(page({ clipboard: sized('(min-width: 1240px) 726px', '(min-width: 1240px) 412px') })), /the certificate is served 412 px wide at a window of 1280 px \(its sizes\), expected 680 px at least/);
  assert.match(exhibitProblems(page({ clipboard: sized('(min-width: 1240px) 726px, ', '') })), /the certificate's sizes "[^"]*" give no length in px at a window of 1280 px, expected 680px at least/);
  assert.match(exhibitProblems(page({ clipboard: sized('width="726" height="963"', 'width="412" height="546"') })), /the certificate's width is 412, expected 680 at least/);
  // ON FILE AT: in its place, its link to org.url, the footer's text, in the same tab.
  assert.match(exhibitProblems(page({ slip: SLIP(BOXES(REGISTRY_BOXES.filter((x) => x !== 'filed'))) })), /the registration slip's boxes are \["object","medium","provenance"\], expected \["object","medium","provenance","filed"\], in that order/);
  assert.match(exhibitProblems(page({ slip: SLIP(BOXES(['object', 'filed', 'medium', 'provenance'])) })), /boxes are \["object","filed","medium","provenance"\]/);
  assert.match(exhibitProblems(page({ slip: SLIP(BOXES(undefined, FILED_DD(`<a class="registry-link" href="https://github.com/zUrp-Astronomics">${ORG.link}</a>`))) })), /the box filed links to "https:\/\/github\.com\/zUrp-Astronomics", expected the organisation, org\.url "https:\/\/github\.com\/zUrp-Embedded"/);
  assert.match(exhibitProblems(page(), { ...WANT_EXHIBIT, org: { url: 'https://github.com/zUrp-Elsewhere', link: ORG.link } }), /the box filed links to "https:\/\/github\.com\/zUrp-Embedded", expected the organisation, org\.url "https:\/\/github\.com\/zUrp-Elsewhere"/);
  assert.match(exhibitProblems(page({ slip: SLIP(BOXES(undefined, FILED_DD(`<a class="registry-link" href="${ORG.url}">GitHub</a>`))) })), /the box filed's link says "GitHub", expected "GitHub · @zUrp-Embedded"/);
  assert.match(exhibitProblems(page({ slip: SLIP(BOXES(undefined, FILED_DD(`<a class="registry-link" href="${ORG.url}" target="_blank">${ORG.link}</a>`))) })), /the box filed's link opens target="_blank", expected the same tab/);
  assert.match(exhibitProblems(page({ slip: SLIP(BOXES(undefined, FILED_DD(ORG.link))) })), /the box filed holds 0 link\(s\), expected one, to the organisation "https:\/\/github\.com\/zUrp-Embedded"/);
  assert.match(exhibitProblems(page({ slip: SLIP(BOXES().replace('>ON FILE AT<', '>FILED<')) })), /the box filed is labelled "FILED", expected "ON FILE AT"/);
  assert.match(exhibitProblems(page(), { ...WANT_EXHIBIT, registry: REGISTRY.fr, view: VIEW.fr }), /the box filed is labelled "ON FILE AT", expected "CONSULTÉ À"/);
});

test('19. the exhibit\'s geometry (ticket #90, exhibitStyleProblems): the styles of src/ hold — the certificate\'s column the widest, the certificate laid out 680 px wide at least at a window of 1280 px, as its sizes announce, the pitch 22 px at most and the largest value —; the columns swapped or even, a narrower certificate, a stage capped, sizes that announce another width, no two columns, a pitch past 22 px or one no larger than the values: each fails', () => {
  const geometry = (css, sizes = SIZES) => exhibitStyleProblems(css, 'p', { sizes }).join('\n');
  assert.equal(geometry(HOME_CSS), '');
  // As the minifier writes the media queries, in the range syntax: the same reading.
  const ranged = HOME_CSS.replaceAll('@media (min-width: 1024px)', '@media (width>=1024px)');
  assert.notEqual(ranged, HOME_CSS);
  assert.equal(geometry(ranged), '');
  assert.match(geometry(ranged.replace('minmax(0, 2fr) minmax(0, 1fr)', 'minmax(0, 1fr) minmax(0, 1fr)')), /the CSS lays the certificate out 532\.0 px wide at a window of 1280 px/);
  assert.match(stylesOf('src/pages/index.astro'), /@media \(min-width: 1024px\) \{\s*\.exhibit \{\s*grid-template-columns: minmax\(0, 2fr\) minmax\(0, 1fr\);/, 'two thirds for the certificate from 1024 px');
  const swap = (from, to) => {
    assert.ok(HOME_CSS.includes(from), from);
    return HOME_CSS.replace(from, to);
  };
  // The columns.
  assert.match(geometry(swap('minmax(0, 2fr) minmax(0, 1fr)', 'minmax(0, 1fr) minmax(0, 2fr)')), /the certificate's column is not the widest \(`\.exhibit` @media \(min-width: 1024px\): `minmax\(0, 1fr\) minmax\(0, 2fr\)`, 1fr for the certificate, 2fr for the slip\)/);
  assert.match(geometry(swap('minmax(0, 2fr) minmax(0, 1fr)', 'minmax(0, 1fr) minmax(0, 1fr)')), /the certificate's column is not the widest[\s\S]*the CSS lays the certificate out 532\.0 px wide at a window of 1280 px, expected 680 px at least/);
  assert.match(geometry(swap('minmax(0, 2fr) minmax(0, 1fr)', 'minmax(0, 5fr) minmax(0, 7fr)')), /the certificate's column is not the widest[\s\S]*the CSS lays the certificate out 435\.3 px wide/);
  assert.match(geometry(swap('minmax(0, 2fr) minmax(0, 1fr)', 'minmax(0, 1fr)')), /no rule lays the exhibit in two columns[\s\S]*the exhibit is not in two columns at a window of 1280 px/);
  assert.match(geometry(swap('minmax(0, 2fr) minmax(0, 1fr)', '400px 1fr')), /the exhibit's columns \(`\.exhibit` @media \(min-width: 1024px\)\) are `400px 1fr`: expected two, the certificate's and the slip's, each in fr/);
  // Its width at a wide window: a wider gap, a stage capped, sizes announcing another width.
  assert.match(geometry(swap('column-gap: 48px;', 'column-gap: 160px;')), /the CSS lays the certificate out 650\.7 px wide at a window of 1280 px, expected 680 px at least[\s\S]*sizes announce 726 px at a window of 1280 px, where the CSS lays it out 650\.7 px wide/);
  assert.match(geometry(swap(`    .stage {
      width: 100%;
    }`, `    .stage {
      width: min(100%, 600px);
    }`)), /the CSS lays the certificate out 552\.0 px wide/);
  assert.match(geometry(HOME_CSS, SIZES.replace('726px', '800px')), /the certificate's sizes announce 800 px at a window of 1280 px, where the CSS lays it out 725\.3 px wide/);
  assert.equal(geometry(HOME_CSS, SIZES.replace('726px', '724px')), '', 'within 2 px');
  // The pitch: 22 px at most, the largest value.
  assert.match(geometry(swap('font-size: clamp(19px, 1.8vw, 22px);', 'font-size: clamp(21px, 2.3vw, 28px);')), /the pitch \(`\.pitch`\) is up to 28 px \(font-size: clamp\(21px, 2\.3vw, 28px\)\), expected 22 px at most/);
  assert.match(geometry(swap('font-size: clamp(19px, 1.8vw, 22px);', 'font-size: 2.3vw;')), /the pitch's font-size \(`\.pitch`\) is 2\.3vw: its largest cannot be read, expected 22px at most/);
  assert.match(geometry(`${HOME_CSS}\n@media (min-width: 1400px) { .exhibit .pitch { font-size: 24px; } }`), /the pitch \(`\.exhibit \.pitch` @media \(min-width: 1400px\)\) is up to 24 px/);
  assert.match(geometry(swap('font-size: clamp(19px, 1.8vw, 22px);', 'font-size: clamp(14px, 1.8vw, 22px);')), /the pitch can be 14 px, a value of the slip 14 px: expected the pitch the largest value of the slip/);
});

test('20. the clipboard bare (ticket #105, the human\'s decision of 2026-12-08, clipboardStyleProblems): the styles of src/ hold — nothing drawn around the certificate, its clip biting its top edge by 6 px at most at every layout —; the frame of before ticket #105 back, a rusty ground, a ring, a padding, a border, a rivet, under a media query too, a clip that no longer reaches the certificate or bites it deeper, a clip not absolute: each fails', () => {
  const clipboard = (css) => clipboardStyleProblems(css, 'p').join('\n');
  assert.equal(CLIP_JAW, 6);
  assert.deepEqual(CLIP_WIDTHS, [320, 859, 860, 1024, 1280]);
  assert.equal(clipboard(HOME_CSS), '');
  // The clipboard as it was before ticket #105 (src/pages/index.astro at 6e6a357): framed, its clip 8 px down a padding of 30 px.
  const BEFORE = `${HOME_CSS}
  .clipboard {
    position: relative;
    padding: 30px 12px 12px;
    border-radius: 6px;
    background-color: var(--brown);
    background-image: url(/texture/brun-rouille.webp);
    box-shadow:
      0 0 0 3px var(--ink),
      0 0 0 5px var(--orange);
  }
  .clipboard-clip { top: 8px; }`;
  const before = clipboard(BEFORE);
  assert.match(before, /the certificate's clipboard \(`\.clipboard`\) is given padding: 30px 12px 12px/);
  assert.match(before, /is given background-color: var\(--brown\)/);
  assert.match(before, /is given background-image: url\(\/texture\/brun-rouille\.webp\)/);
  assert.match(before, /is given box-shadow: 0 0 0 3px var\(--ink\),\s*0 0 0 5px var\(--orange\)/);
  assert.doesNotMatch(before, /border-radius/, 'its corners are free');
  assert.doesNotMatch(before, /the certificate's clip (ends|bites|cannot)/, 'its clip, 6 px over the certificate then as now, holds');
  // The frame alone, without the clip moved: the clip no longer reaches the certificate.
  assert.match(clipboard(`${HOME_CSS}\n.clipboard { padding: 30px 12px 12px; }`), /at a window of 320 px: it no longer bites its top edge/);
  // Each piece of the frame alone, and under a media query.
  assert.match(clipboard(`${HOME_CSS}\n.clipboard { background: var(--brown); }`), /is given background: var\(--brown\)/);
  assert.match(clipboard(`${HOME_CSS}\n.clipboard { border: 2px solid var(--ink); }`), /is given border: 2px solid var\(--ink\)/);
  assert.match(clipboard(`${HOME_CSS}\n.clipboard { outline: 3px solid var(--orange); }`), /is given outline: 3px solid var\(--orange\)/);
  assert.match(clipboard(`${HOME_CSS}\n@media (min-width: 1024px) { .clipboard { box-shadow: 0 0 0 5px var(--orange); } }`), /is given box-shadow: 0 0 0 5px var\(--orange\) \(`\.clipboard` \(@media \(min-width: 1024px\)\)\)/);
  assert.match(clipboard(`${HOME_CSS}\n.clipboard::before { content: ''; }`), /the certificate's clipboard \(`\.clipboard`\) draws on its ::before/);
  assert.match(clipboard(`${HOME_CSS}\n.clipboard[data-astro-cid-j]:after{content:''}`), /draws on its :after/, 'as Astro writes it');
  // What draws nothing passes.
  assert.equal(clipboard(`${HOME_CSS}\n.clipboard { background: none; box-shadow: none; padding: 0; border: 0; border-radius: 6px; }`), '');
  // The certificate itself, bare too: the frame moved from the clipboard onto the image — by its
  // class, by its tag in the clipboard, under a media query — fails; the certificate of the enlarged
  // view is another image, and the focus ring is its button's.
  assert.deepEqual(CLIPBOARD_IMAGE, { cls: 'certificate', elsewhere: ['certificate-view', 'certificate-full'] });
  assert.match(clipboard(`${HOME_CSS}\n.certificate { box-shadow: 0 0 0 3px var(--ink), 0 0 0 5px var(--orange); }`), /the image in the certificate's clipboard \(`\.clipboard`\) is given box-shadow: 0 0 0 3px var\(--ink\), 0 0 0 5px var\(--orange\) \(`\.certificate`\): expected it bare/);
  assert.match(clipboard(`${HOME_CSS}\n.clipboard img { padding: 12px; background-color: var(--brown); }`), /the image in the certificate's clipboard \(`\.clipboard`\) is given padding: 12px \(`\.clipboard img`\)[\s\S]*is given background-color: var\(--brown\) \(`\.clipboard img`\)/);
  assert.match(clipboard(`${HOME_CSS}\n@media (min-width: 1024px) { .clipboard .certificate-open .certificate { border: 2px solid var(--ink); } }`), /the image in the certificate's clipboard \(`\.clipboard`\) is given border: 2px solid var\(--ink\) \(`\.clipboard \.certificate-open \.certificate` \(@media \(min-width: 1024px\)\)\)/);
  assert.match(clipboard(`${HOME_CSS}\n.clipboard[data-astro-cid-j]>.certificate-open[data-astro-cid-j]>picture{outline:2px solid var(--orange)}`), /the image in the certificate's clipboard \(`\.clipboard`\) is given outline: 2px solid var\(--orange\) \(`\.clipboard>\.certificate-open>picture`\)/, 'as Astro writes it');
  assert.equal(clipboard(`${HOME_CSS}\n.certificate-view .certificate { padding: 8px; background: var(--ink); }\n.certificate.certificate-full { border: 1px solid; }\n.certificate-open:focus-visible .certificate { outline: 2px solid var(--orange); }`), '', 'the enlarged view\'s certificate, a focus ring');
  // The clip: no longer on the certificate, deeper into it, not absolute, unreadable.
  const clip = (from, to) => {
    assert.ok(HOME_CSS.includes(from), from);
    return clipboard(HOME_CSS.replace(from, to));
  };
  assert.match(clip('top: -22px;', 'top: -30px;'), /the certificate's clip ends 2\.0 px above the certificate at a window of 320 px: it no longer bites its top edge/);
  assert.match(clip('top: -22px;', 'top: -10px;'), /the certificate's clip bites 18\.0 px into the certificate at a window of 320 px, expected 6 px at most/);
  assert.equal(clip('top: -22px;', 'top: -23px;'), '', 'a bite of 5 px holds');
  assert.match(clipboard(`${HOME_CSS}\n@media (max-width: 559px) { .clipboard-clip { top: -18px; } }`), /bites 10\.0 px into the certificate at a window of 320 px/);
  assert.doesNotMatch(clipboard(`${HOME_CSS}\n@media (max-width: 859px) { .clipboard-clip { top: -18px; } }`), /at a window of (860|1024|1280) px/);
  assert.match(clipboard(`${HOME_CSS}\n.certificate-open { padding: 12px 0 0; }`), /ends 6\.0 px above the certificate/, 'the button\'s padding moves the certificate down');
  assert.match(clip('    position: absolute;\n    z-index: 1;\n    top: -22px;', '    z-index: 1;\n    top: -22px;'), /the certificate's clip \(`\.clipboard-clip`\) is position static at a window of 320 px, expected absolute/);
  assert.match(clip('top: -22px;', 'top: -2vw;'), /the certificate's clip cannot be laid out at a window of 320 px/);
  // Its height counts its border only in content-box.
  assert.match(clipboard(`${HOME_CSS}\n.clipboard-clip { box-sizing: content-box; }`), /bites 9\.0 px into the certificate/);
});

test('21. the certificate\'s button named by both what it does and what the certificate shows (ticket #126, accessibleNameOf, by accname): labelled by itself then by its image, in either order, it holds; its aria-label alone (before ticket #126), an aria-labelledby to itself alone, to its image alone, or to no element of the page, its content alone: each fails, naming the text it lacks', () => {
  const page = (open) => homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(open) }) });
  const nameOf = (html) => {
    const all = tags(html);
    return accessibleNameOf(html, all, all.find((x) => x.tag === 'button' && 'data-home-certificate-open' in x.attrs));
  };
  const named = (labelledby, label = `aria-label="${VIEW.en.open}"`) => OPEN(CERT_IMG, ['popovertarget="certificate-view"', 'id="certificate-open"', labelledby && `aria-labelledby="${labelledby}"`, label].filter(Boolean).join(' '));
  // As the site builds it: itself (its aria-label), then its image (its alt text), joined by a space.
  assert.equal(nameOf(page()), `${VIEW.en.open} ${ALT}`);
  assert.equal(exhibitProblems(page()), '');
  // The other order holds as well: the order is free.
  assert.equal(nameOf(page(named('certificate-image certificate-open'))), `${ALT} ${VIEW.en.open}`);
  assert.equal(exhibitProblems(page(named('certificate-image certificate-open'))), '');
  // The aria-label alone, as before ticket #126: it hides the image's alt text.
  const before = OPEN(CERT_IMG, `popovertarget="certificate-view" aria-label="${VIEW.en.open}"`);
  assert.equal(nameOf(page(before)), VIEW.en.open);
  assert.match(exhibitProblems(page(before)), /the certificate's button is named "Enlarge the certificate", expected a name holding "Homologation certificate[^"]*" \(the certificate's alt text, home\.certificateAlt\)$/m);
  // Labelled by itself alone: its aria-label only.
  assert.match(exhibitProblems(page(named('certificate-open'))), /the certificate's button is named "Enlarge the certificate", expected a name holding "Homologation/);
  // Labelled by its image alone: the aria-label is no longer in the name.
  assert.equal(nameOf(page(named('certificate-image'))), ALT);
  assert.match(exhibitProblems(page(named('certificate-image'))), /the certificate's button is named "Homologation certificate[^"]*", expected a name holding "Enlarge the certificate" \(home\.certificateView\.open\)$/m);
  // An aria-labelledby to no element of the page is ignored: the aria-label again.
  assert.equal(nameOf(page(named('nowhere'))), VIEW.en.open);
  assert.match(exhibitProblems(page(named('nowhere'))), /expected a name holding "Homologation/);
  // Its content alone (no aria-label, no aria-labelledby): the image's alt text, without what it does.
  assert.equal(nameOf(page(named(null, ''))), ALT);
  // An empty aria-label is no name: its content's.
  assert.equal(nameOf(page(named(null, 'aria-label=" "'))), ALT);
  // Neither: both missing, both said.
  assert.match(exhibitProblems(page(named(null, 'aria-label="Open"'))), /the certificate's button is named "Open", expected a name holding "Enlarge the certificate" \(home\.certificateView\.open\) and "Homologation certificate[^"]*" \(the certificate's alt text, home\.certificateAlt\)/);
  // In French, the French reader's words: the English name fails.
  assert.match(exhibitProblems(page(), { ...WANT_EXHIBIT, alt: 'Certificat d’homologation', view: VIEW.fr }), /expected a name holding "Agrandir le certificat" \(home\.certificateView\.open\) and "Certificat d’homologation" \(the certificate's alt text, home\.certificateAlt\)/);
});

// 22 to 24 -----------------------------------------------------------------------------------------
// The registration slip on perforated paper and the catalog two tiles wide, as src/pages/index.astro
// lays them; the CSS holds the measurement slip's rules as well, as dist/'s stylesheets do.
const STRIP = '<div class="holes" aria-hidden="true" data-home-strip><span class="holes-run"></span></div>';
const SLIP_ON_PAPER = ({ head = HEAD, strip = STRIP, list = LIST(), after = '' } = {}) => `<div class="registry-wrap" data-home-slip>${head}<div class="registry-slip">${strip}${list}${after}</div></div>`;
const SHELVES = (tiles = [2, 1]) => tiles.map((n) => `<section class="${n > 1 ? 'shelf shelf-wide' : 'shelf'}"><h3 class="shelf-title">T</h3><div class="tiles">${'<a class="tile" href="/x/">x</a>'.repeat(n)}</div></section>`).join('');
const CATALOG_IN = (tiles) => `<div class="catalog" data-home="catalog">${CATALOG.replace('data-block="body"></div>', `data-block="body"><div class="shelves">${SHELVES(tiles)}</div></div>`)}</div>`;
const paperPage = ({ slip = SLIP_ON_PAPER(), tiles, after = CATALOG_IN(tiles) } = {}) => homePage({ exhibit: EXHIBIT({ slip }), after });
const PAPER_CSS = `${stylesOf('src/components/v2/SiteHeader.astro')}\n${HOME_CSS}\n${stylesOf('src/components/v2/MeasurementSlip.astro')}`;
/** The sizes of the strip's three pieces (src/assets/matiere/fiche/; test/slip.test.mjs, test 3b, reads them). */
const PIECES = { top: { width: 166, height: 133 }, step: { width: 166, height: 112 }, bottom: { width: 166, height: 132 } };
/** `css` with `from`, written once in the rule `selector` (its first, in the sources), replaced by `to`. */
const inRule = (css, selector, from, to = '') => {
  const at = css.indexOf(`\n  ${selector} {`);
  assert.ok(at >= 0, selector);
  const end = css.indexOf('}', at);
  const body = css.slice(at, end);
  assert.equal(body.split(from).length, 2, `${selector} holds ${from} once`);
  return css.slice(0, at) + body.replace(from, to) + css.slice(end);
};

test('22. the registration slip on perforated paper, held to the measurement slip\'s rules on its own elements: the sources pass; its strip absent, shown to a screen reader, among the boxes, after the list, or out of reach of its rules — the measurement slip\'s intact —, one of its pieces, a join, its tiers or its height lost, its sheet or its shadow sheet off its paper, a corner rounded, a tilt, a title: each fails', () => {
  const slip = (html = paperPage(), css = PAPER_CSS) => registrySlipProblems(html, css, 'p', PIECES).join('\n');
  assert.equal(slip(), '');
  assert.equal(exhibitProblems(paperPage()), '', 'the exhibit, its slip on its paper');
  // THE PAGE.
  assert.match(slip(paperPage({ slip: SLIP_ON_PAPER({ strip: '' }) })), /0 perforated strip\(s\) \[data-home-strip\]/);
  assert.match(slip(paperPage({ slip: SLIP() })), /0 registration slip\(s\) \[data-home-slip\]/, 'the slip of before, a bare list');
  assert.match(slip(paperPage({ slip: SLIP_ON_PAPER({ strip: STRIP.replace(' aria-hidden="true"', '') }) })), /strip is not hidden from a screen reader/);
  assert.match(slip(paperPage({ slip: SLIP_ON_PAPER({ strip: STRIP.replace('</span>', 'o</span>') }) })), /strip holds a text/);
  assert.match(slip(paperPage({ slip: SLIP_ON_PAPER({ strip: '', after: STRIP }) })), /does not hold its head \[data-home="bureau"\] then a box holding its strip then its sheet, and nothing else/);
  assert.match(slip(paperPage({ slip: SLIP_ON_PAPER({ after: '<p class="slip-title">REGISTRY</p>' }) })), /and nothing else/, 'a title');
  assert.match(slip(paperPage({ slip: SLIP_ON_PAPER({ strip: '', list: LIST(STRIP + BOXES()) }) })), /does not hold its head \[data-home="bureau"\] then a box holding its strip then its sheet/, 'the strip among the boxes');
  assert.match(slip(paperPage({ slip: SLIP_ON_PAPER({ list: LIST(`<span class="rule"></span>${BOXES()}`) }) })), /list holds <span class="rule">, which is not one of its boxes/);
  assert.match(slip(paperPage({ slip: SLIP_ON_PAPER({ list: LIST(BOXES().replace('<dt ', '<i></i><dt ')) }) })), /the box object holds <i>, <dt>, <dd>, expected a <dt> then a <dd>/);

  // THE STRIP. Out of reach of its rules, the measurement slip's guards still pass on the same CSS.
  const lost = slip(paperPage({ slip: SLIP_ON_PAPER({ strip: STRIP.replace('class="holes"', 'class="strip"') }) }));
  assert.match(lost, /the registration slip: the perforated strip \(`\.holes`, or its ::after\) has no top piece .* at every width read/);
  assert.equal([...slipStyleProblems(PAPER_CSS, 'p'), ...perforationProblems(PAPER_CSS, 'p', PIECES)].join('\n'), '');
  const css = (selector, from, to) => slip(undefined, inRule(PAPER_CSS, selector, from, to));
  assert.match(css('.holes::after', ', url(/texture/fiche-perfo-bas.webp)'), /has no bottom piece/);
  assert.match(css('.holes-run', 'bottom: 31px;', 'bottom: 32px;'), /stops 0\.19 px short of the run's end/, 'the light seam');
  assert.match(css('.holes', 'container-type: size;'), /is not a size container/);
  assert.match(slip(undefined, PAPER_CSS.replace(/@container [^{]*\{ \.holes-run \{[^}]*\} \}/g, '')), /has no tier \(@container\): its number is left to `round`/);
  assert.match(slip(undefined, `${PAPER_CSS}\n@media (max-width: 559px) { .registry-slip .holes { display: none; } }`), /the registration slip's strip is not shown \(display: none\) — at (?!every)/);
  assert.match(slip(undefined, `${PAPER_CSS}\n.registry-slip .holes { height: 120px; }`), /strip has height: 120px: it is not as high as the slip/);
  assert.match(css('.registry-slip', 'display: flex;', 'display: flex; align-items: center;'), /is not a row of flex that stretches its items/);
  assert.match(css('.registry-slip', 'display: flex;', 'display: flex; flex-direction: row-reverse;'), /is not a row of flex/, 'the strip on the right');

  // THE SHEETS.
  assert.match(css('.registry', 'url(/texture/fiche-papier.webp)', 'url(/texture/papier-carte.webp)'), /the slip's sheet \(`\.registry`\) has no piece \/texture\/fiche-papier\.webp/);
  assert.match(css('.registry-wrap::before', 'var(--brown-light)', 'var(--brown)'), /the shadow sheet \(`\.registry-wrap::before`\) is edged/);
  assert.match(css('.registry-wrap::before', 'inset: 6px 0 0 6px;', 'inset: 0;'), /shadow sheet .* is not offset down and right behind it/);

  // SQUARE AND STRAIGHT, in any state, under any media query; the labels keep their corners.
  for (const [selector, what] of [['.registry-wrap', 'slip'], ['.bureau', 'head'], ['.bureau-rule', 'double rule'], ['.registry-slip', 'box'], ['.registry-slip .holes', 'strip'], ['.registry', 'sheet'], ['.registry-wrap::before', 'shadow sheet']]) {
    assert.match(slip(undefined, `${PAPER_CSS}\n${selector} { border-radius: 6px; }`), new RegExp(`the registration slip's ${what} \\(.*\\) has border-radius: 6px, expected square corners`), selector);
    assert.match(slip(undefined, `${PAPER_CSS}\n@media (min-width: 1024px) { ${selector} { transform: rotate(1.4deg); } }`), new RegExp(`the registration slip's ${what} \\(.*\\) has transform: rotate\\(1\\.4deg\\), expected it straight`), selector);
  }
  assert.match(slip(undefined, `${PAPER_CSS}\n.registry-slip:hover { border-top-left-radius: 2px; }`), /border-top-left-radius: 2px/);
  assert.match(slip(undefined, `${PAPER_CSS}\n.registry-wrap { rotate: -1deg; }`), /has rotate: -1deg/);
  assert.match(slip(undefined, `${PAPER_CSS}\n.exhibit { transform: rotate(1deg); }`), /holder <div class="exhibit"> .* expected it straight/);
  assert.equal(slip(undefined, `${PAPER_CSS}\n.registry-slip { border-radius: 0; transform: rotate(0deg); }`), '');
  assert.match(PAPER_CSS, /\.registry-label::before \{[^}]*border-radius: 3px;/);

  // Its texts beside the strip: the list, an item of the row of flex, never as wide as a long word.
  const reflow = (sheet) => textsReflowCheck(paperPage(), sheet, homeTexts({ registry: REGISTRY.en, pitch: PITCH, org: ORG }), 'p', 'a text of the registration slip');
  assert.deepEqual(reflow(PAPER_CSS).problems, []);
  assert.match(reflow(inRule(PAPER_CSS, '.registry', 'min-width: 0;')).problems.join('\n'), /<dl\.registry\[data-home="registry"\]>, holding .* is an item of the row of flex <div\.registry-slip>/);
});

test('22b. the head of the registration slip, the Bureau (ticket #174): the sources pass; missing, under the slip, off the shell\'s brown, narrower than the slip, parted from it, its side edges another width, an edge under it; its double rule off its 7 px, one line, drawn `double`, of another colour; its title on two lines at a width, or as large as the header\'s motto: each fails', () => {
  const slip = (html = paperPage(), css = PAPER_CSS) => registrySlipProblems(html, css, 'p', PIECES).join('\n');
  const on = (options) => slip(paperPage({ slip: SLIP_ON_PAPER(options) }));
  const css = (selector, from, to) => slip(undefined, inRule(PAPER_CSS, selector, from, to));
  const more = (rule) => slip(undefined, `${PAPER_CSS}\n${rule}`);
  assert.deepEqual([BUREAU_RULE, BUREAU_TITLE_EMS], [{ inside: 7, line: 1, gap: [1, 3] }, 15.7]);
  assert.equal(slip(), '');
  // There, over the box, and nothing between them.
  const HELD = /does not hold its head \[data-home="bureau"\] then a box holding its strip then its sheet, and nothing else/;
  assert.match(on({ head: '' }), HELD);
  assert.match(on({ head: `${HEAD}<p>x</p>` }), HELD);
  assert.match(slip(paperPage({ slip: SLIP_ON_PAPER().replace(HEAD, '').replace(/<\/div>$/, `${HEAD}</div>`) })), HELD, 'under the slip');
  assert.match(slip(paperPage({ slip: `${HEAD}${SLIP_ON_PAPER({ head: '' })}` })), HELD, 'beside the slip');
  // On the shell's brown, and nothing over it.
  assert.match(on({ head: HEAD.replace('bureau shell-ground', 'bureau') }), /the head of the registration slip is not on the shell's brown \(class shell-ground\)/);
  assert.match(more('.bureau { background: var(--orange); }'), /\(`\.bureau`\) has background: var\(--orange\), expected the shell's brown/);
  assert.match(more('@media (min-width: 1024px) { .registry-wrap .bureau { opacity: .8; } }'), /has opacity: \.8, which changes the shell's brown/);
  // As wide as the slip, touching it.
  for (const [rule, said] of [
    ['.bureau { margin-bottom: 6px; }', /the head has the margin bottom 6px, expected none: the head is as wide as the box and touches it — at every width read/],
    ['.registry-slip { margin-top: 1px; }', /the box under it has the margin top 1px/],
    ['.bureau { margin-inline: 12px; }', /the head has the margin right 12px, left 12px/],
    ['.bureau { width: 90%; }', /the head has width: 90%: the head is no longer as wide as the box/],
    ['@media (min-width: 1024px) { .bureau { max-width: 300px; } }', /the head has max-width: 300px: .* — at (?!every)/],
    ['.bureau { top: -4px; }', /the head has inset: -4px/],
    ['.bureau { position: absolute; }', /the head has position: absolute/],
    ['.registry-slip { transform: translateY(4px); }', /the box under it has transform: translatey\(4px\)/],
    ['.registry-wrap { display: grid; gap: 10px; }', /its slip is display grid, expected a plain block/],
    ['.bureau { border-bottom: 2px solid var(--ink); }', /has a bottom edge of 2 px, expected none/],
    ['.bureau { border-left-width: 1px; }', /has a left edge of 1 px, the box under it 2 px/],
    ['.bureau { display: none; }', /it is not shown \(display: none\)/],
    ['.bureau-title { visibility: hidden; }', /its title is not shown/],
  ]) assert.match(more(rule), said, rule);
  // The double rule: two cream lines of 1 px, 7 px inside, never `double`.
  assert.match(css('.bureau', 'padding: 7px;', 'padding: 7px 7px 5px;'), /leaves 5px of brown between its bottom edge and its double rule \(padding\), expected 7px/);
  assert.match(css('.bureau-rule', 'border: 1px solid var(--cream);', 'border: 4px double var(--cream);'), /has border: 4px double var\(--cream\): WebKit on macOS draws `double` as one thick line[\s\S]*the first line of its double rule is 4px double/, 'the rule of before');
  assert.match(css('.bureau-rule', 'border: 1px solid var(--cream);', 'border: 1px solid var(--mustard);'), /the first line of its double rule is 1px solid var\(--mustard\) on the top, expected 1px solid cream/);
  assert.match(css('.bureau-rule::before', 'border: 1px solid var(--cream);'), /the second line of its double rule is 0px none/);
  assert.match(css('.bureau-rule::before', "content: '';"), /the second line of its double rule is not laid inside the first/);
  assert.match(css('.bureau-rule::before', 'inset: 2px;', 'inset: 0;'), /expected 1 to 3 px of brown between the two, the same on every side/, 'the two lines touching: one');
  assert.match(css('.bureau-rule', 'position: relative;'), /in a rule of position null/);
  // Its title: Archivo, on one line at every width, smaller than the header's motto from 860 px.
  assert.match(css('.bureau-title', 'font-weight: 900;', 'font-weight: 800;'), /its title has the font-weight 800, expected 900/);
  assert.match(css('.bureau-title', 'clamp(14px, 6vw - 5.6px, 20px)', '16px'), /at 320 px its title is 251\.2 px wide \(16 px\), over the 242 px it has: expected on one line/);
  assert.match(css('.bureau-title', 'clamp(14px, 6vw - 5.6px, 20px)', '15px'), /at 320 px with a 17 px scrollbar its title is 235\.5 px wide \(15 px\), over the 225 px it has/);
  assert.match(slip(undefined, PAPER_CSS.replace('clamp(16px, 1.9vw - 2.9px, 20px)', '20px')), /at 1024 px its title is 314 px wide \(20 px\), over the 268\.7 px it has/, 'beside the certificate');
  assert.match(css('.bureau-title', 'clamp(14px, 6vw - 5.6px, 20px)', 'clamp(14px, 6vw - 5.6px, 21px)'), /at 860 px its title is 21 px, the motto of the full header 21 px: expected the motto larger/, 'the mock-up\'s size');
  assert.match(more('.bureau-title { letter-spacing: 2px; }'), /its size or its tracking cannot be read/);
});

test('23. the catalog two tiles wide: at 860, 1024, 1280 and 1920 px, with a classic scrollbar too, tiles of 370 to 380 px on every shelf, one product or three, the block centred; the block back to the whole width, a tile too narrow or too wide, the block on the left, a fixed width on a narrow screen, two columns under 860 px: each fails', () => {
  const catalog = (css = PAPER_CSS, html = paperPage()) => catalogLayoutProblems(html, css, 'p').join('\n');
  assert.deepEqual([CATALOG_WIDE, CATALOG_TILES], [[860, 1024, 1280, 1920], { columns: 2, min: 370, max: 380, block: 814 }]);
  assert.equal(catalog(), '');
  assert.equal(catalog(undefined, paperPage({ tiles: [1, 2, 3, 7] })), '');
  const css = (selector, from, to) => catalog(inRule(PAPER_CSS, selector, from, to));
  // The whole width, as before.
  const whole = css('.catalog', 'max-width: 814px;');
  for (const width of [1024, 1280, 1920]) assert.match(whole, new RegExp(`a shelf of the catalog has 2 column\\(s\\) of (465|573)\\.0 px at a window of ${width} px`));
  // 374.5 px a tile at 860 px with a classic scrollbar, 376 without: a gap 10 px wider, and they are under 370.
  assert.match(catalog(`${PAPER_CSS}\n@media (min-width: 860px) and (max-width: 900px) { .shelf-wide .tiles { gap: 28px; } }`), /^p: a shelf of the catalog has 2 column\(s\) of 369\.5 px at a window of 860 px with a 17 px scrollbar [^\n]*$/);
  assert.match(catalog(undefined, paperPage({ after: CATALOG })), /0 catalog\(s\) \[data-home="catalog"\]/);
  assert.match(css('.catalog', '814px', '780px'), /has 2 column\(s\) of 359\.0 px at a window of 1024 px/);
  assert.match(css('.catalog', '814px', '900px'), /has 2 column\(s\) of 419\.0 px/);
  assert.match(css('.catalog', '814px', '820px'), /^p: the catalog's block is 820\.0 px wide, expected 814 px at most$/, 'tiles of 379 px, the block too wide');
  assert.match(css('.catalog', 'justify-self: center;'), /is not centred at a window of 1280 px: 36\.0 px on its left, 430\.0 px on its right/);
  assert.equal(css('.catalog', 'justify-self: center;', 'margin: 0 auto;'), '', 'centred by its margins');
  // A narrower window: the width it has, no more, no less.
  assert.match(css('.catalog', 'width: 100%;', 'width: 814px;'), /does not take the width it has, up to 814\.0 px — at \d+ widths from 320 to 8\d\d px/);
  assert.match(css('.catalog', 'width: 100%;', 'width: 80%;'), /does not take the width it has/);
  // A column that does not go under a width, as before ticket #246: wider than a small phone's.
  assert.match(css('.shelves', 'minmax(0, 1fr)', 'repeat(auto-fill, minmax(280px, 1fr))'), /a section of the catalog is wider than the block's body: it widens the page — at 320, 330, 340 px/);
  assert.match(css('.tiles', 'minmax(0, 1fr)', 'repeat(auto-fill, minmax(280px, 1fr))'), /a tile of the catalog is wider than its shelf: it widens the page — at 320, 330, 340 px/);
  assert.match(css('.tiles', 'minmax(0, 1fr)', 'repeat(2, minmax(0, 1fr))'), /the tiles of a section of several products are on \d column\(s\), expected 1: 2 from a window of 860 px, for the sections and for the tiles, one under it — at \d+ widths from 320 to 859 px/);
  // A value it does not read is said, never guessed.
  assert.match(css('.catalog', '814px', 'fit-content'), /the catalog cannot be laid out from the CSS \(`\.catalog` max-width: fit-content is not read\)/);
});

test('23a. the one column of the catalog under 860 px (ticket #246): as wide as the block\'s body, 576 px at most, and centred; the titles, the names and the taglines on the posters\' left edge: the sources pass, at every window, with a classic scrollbar too; a column without a most, a narrower one, one on the left, a text centred or set in, a poster narrower than it: each fails', () => {
  assert.equal(CATALOG_NARROW, 576);
  const tiles = '<a class="tile" href="/x/"><img class="tile-poster" src="/x.webp" data-catalog-tile="true"><strong class="tile-name">x</strong><span class="tile-tagline">x</span></a>';
  const html = paperPage({ tiles: [1, 2, 1] }).replaceAll('<a class="tile" href="/x/">x</a>', tiles);
  const catalog = (css = PAPER_CSS) => catalogLayoutProblems(html, css, 'p').join('\n');
  const with_ = (rule) => catalog(`${PAPER_CSS}\n${rule}`);
  const narrow = (rule) => with_(`@media (max-width: 859.98px) { ${rule} }`);
  assert.equal(catalog(), '');
  // Its width: 576 px at most, the room of the body under that — from 640 px of page; its place.
  const WIDTH = (held) => new RegExp(`the one column of the catalog is not as wide as the block's body, 576 px at most, under a window of 860 px — at \\d+ widths from ${held} px`);
  assert.match(narrow('.shelves { max-width: none; }'), WIDTH('650 to 859'));
  assert.match(narrow('.shelves { max-width: 600px; }'), WIDTH('650 to 859'));
  assert.match(narrow('.shelves { max-width: 480px; }'), WIDTH('550 to 859'));
  assert.match(narrow('.shelves { width: 90%; }'), WIDTH('320 to 700'));
  assert.doesNotMatch(narrow('.shelves { width: 90%; }'), /column\(s\)/);
  assert.match(narrow('.shelves { justify-self: start; }'), /the one column of the catalog is not centred in the block's body — at \d+ widths from 650 to 859 px\n[^\n]*not centred in the block's body \(the page with a 17 px scrollbar\)/);
  assert.equal(narrow('.shelves { justify-self: auto; margin: 0 auto; }'), '', 'centred by its margins');
  // What lies in it.
  const OFF = (what) => new RegExp(`\`\\.${what}\` of the catalog does not lie on the column of the posters, from its left edge — at \\d+ widths from 320 to 859 px`);
  for (const [rule, what] of [
    ['.shelf-title { text-align: center; }', 'shelf-title'],
    ['.shelf-title { margin-left: 12px; }', 'shelf-title'],
    ['.tile-name { padding-left: 12px; }', 'tile-name'],
    ['.tile-tagline { justify-self: center; }', 'tile-tagline'],
    ['.tile-poster { width: 90%; }', 'tile-poster'],
  ]) assert.match(with_(rule), OFF(what), rule);
  assert.match(with_('.shelves { text-align: center; }'), /`\.shelf-title`, `\.tile`, `\.tile-poster`, `\.tile-name`, `\.tile-tagline` of the catalog do not lie on the column/);
  // From 860 px, none of it.
  assert.equal(with_('@media (min-width: 860px) { .shelf-title { text-align: center; } }'), '');
});

// The sections of the catalog (ticket #173), on one column under 860 px and on two from there (ticket #246).
const SIDE_BY_SIDE = /the catalog's sections are on 2 column\(s\), expected 1: 2 from a window of 860 px, for the sections and for the tiles, one under it/;
const ONE_CASE = /a section of one product takes the whole width, expected one case/;
const WHOLE = /a section of several products is held in one case, expected the whole width/;
const MOVED = (selector, what) => new RegExp(`\`${selector.replaceAll('.', '\\.')}\` has ${what}: the catalog's sections are no longer one after the other, row by row, in the order of the page — at every width read`);

test('23b. the sections of the catalog (ticket #173): one product, one case; several, the whole width; in the order of the page, one column under 860 px for the sections and the tiles alike: the sources pass, whatever the numbers of products; a section of one product across, one of several in a case, one that moves up (`dense`, `order`, a row, a column of its own), sections side by side under 860 px — written `repeat(…)` as well —, two columns at another width than the tiles, anything in an empty case, a value it does not read: each fails', () => {
  const catalog = (css = PAPER_CSS, tiles = [1, 2, 1, 1, 1]) => catalogLayoutProblems(paperPage({ tiles }), css, 'p').join('\n');
  for (const tiles of [[1], [1, 1], [1, 1, 1], [2], [1, 2, 1], [2, 1, 1], [1, 1, 3, 1], [7, 5, 1, 1]]) assert.equal(catalog(undefined, tiles), '', tiles.join(', '));
  const with_ = (rule, tiles) => catalog(`${PAPER_CSS}\n${rule}`, tiles);
  const cases = (columns, tiles) => with_(`.shelves { grid-template-columns: ${columns}; }`, tiles);
  const from860 = (columns, tiles) => with_(`@media (min-width: 860px) { .shelves { grid-template-columns: ${columns}; } }`, tiles);

  // A section of one product across: by its rule, by its class, by sections without columns, as before ticket #173.
  assert.match(with_('.shelf { grid-column: 1 / -1; }'), ONE_CASE);
  const page = paperPage({ tiles: [1, 1, 1] });
  assert.match(catalogLayoutProblems(page.replace('class="shelf"', 'class="shelf shelf-wide"'), PAPER_CSS, 'p').join('\n'), ONE_CASE);
  const before = cases('none', [1, 1, 1]);
  assert.match(before, /a shelf of the catalog has 1 column\(s\) of 770\.0 px at a window of 1280 px .*, expected, for one product, 1 of 370 to 380 px/);
  assert.match(before, /the catalog's sections are on 1 column\(s\), expected 2: .* — at \d+ widths from 860 to 1920 px/);
  assert.match(from860('repeat(auto-fit, minmax(280px, 1fr))', [1]), /the catalog's sections are on 1 column\(s\), expected 2/, 'auto-fit: a section alone takes the empty case');
  assert.equal(from860('repeat(auto-fit, minmax(280px, 1fr))'), '', 'auto-fit, every column taken');

  // A section of several products in one case.
  assert.match(catalog(inRule(PAPER_CSS, '.shelf-wide', 'grid-column: 1 / -1;'), [1, 2, 1]), WHOLE);
  assert.match(catalogLayoutProblems(paperPage({ tiles: [2] }).replace('shelf shelf-wide', 'shelf'), PAPER_CSS, 'p').join('\n'), WHOLE);

  // A section that moves: said even where it changes nothing with these numbers of products.
  for (const tiles of [[1, 2, 1], [2, 1]]) {
    assert.match(with_('.shelves { grid-auto-flow: dense; }', tiles), MOVED('.shelves', 'grid-auto-flow: dense'));
    assert.match(with_('.shelf-wide { order: 1; }', tiles), MOVED('.shelf.shelf-wide', 'order: 1'));
  }
  assert.match(with_('.shelf { grid-row: 1; }'), MOVED('.shelf', 'grid-row: 1'));
  assert.match(with_('.shelf { grid-column-start: 2; }'), MOVED('.shelf', 'grid-column-start: 2'));
  assert.match(with_('.shelf { position: relative; top: -200px; }'), MOVED('.shelf', 'top: -200px'));
  assert.match(with_('.shelves { direction: rtl; }'), MOVED('.shelves', 'direction: rtl'), 'a section alone on the right');
  assert.match(with_('.shelf { margin-left: 40px; }'), /a section of the catalog does not fill its case, from its left edge — at every width read/);
  assert.match(with_('@media (min-width: 1024px) { .shelf { order: -1; } }'), /has order: -1: .* — at \d+ widths from 1024 to 1920 px/);

  // Under 860 px, side by side: in each writing of two columns.
  for (const columns of ['repeat(2, 1fr)', 'repeat(2, minmax(0, 1fr))', '1fr 1fr', 'repeat(auto-fill, minmax(120px, 1fr))']) assert.match(cases(columns), SIDE_BY_SIDE, columns);
  // Sections and tiles, two columns from the same width.
  assert.equal(CATALOG_SPLIT, 860);
  const until = (width, selector) => with_(`@media (max-width: ${width}px) { ${selector} { grid-template-columns: minmax(0, 1fr); } }`);
  assert.match(until(900, '.shelves'), /the catalog's sections are on 1 column\(s\), expected 2: 2 from a window of 860 px, for the sections and for the tiles, one under it — at 7 widths from 860 to 900 px/);
  assert.match(until(900, '.shelf-wide .tiles'), /the tiles of a section of several products are on 1 column\(s\), expected 2: .* — at 7 widths from 860 to 900 px/);
  assert.match(until(900, '.shelves, .shelf-wide .tiles'), /the catalog's sections are on 1 column\(s\), expected 2/, 'both, together, from another width');
  assert.match(with_('@media (min-width: 654px) { .shelves, .shelf-wide .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }'), /the catalog's sections are on 2 column\(s\), expected 1: .* — at \d+ widths from 654 to 859 px/, 'the width of before ticket #246');

  // An empty case stays empty; each section keeps its own height, the gaps are today's (28 px between the rows, 18 px across).
  assert.match(with_(".shelves::after { content: ''; }"), /`\.shelves::after` is drawn among the catalog's sections: an empty case stays empty/);
  const filled = (html) => catalogLayoutProblems(page.replace('<div class="shelves">', `<div class="shelves">${html}`), PAPER_CSS, 'p').join('\n');
  assert.match(filled('<div class="stamp" hidden></div>'), /held with <div class="stamp">, expected nothing but them: an empty case stays empty/);
  assert.match(filled('Soon'), /held with the text "Soon", expected nothing but them/);
  assert.match(PAPER_CSS, /\.shelves \{[^}]*align-items: start;\s*gap: 28px 18px;/);

  // A value it does not read is said, never guessed.
  assert.match(cases('1fr 2fr'), /the catalog cannot be laid out from the CSS \(`\.shelves` grid-template-columns: 1fr 2fr, gap: 28px 18px is not read\)/);
  assert.match(with_('.shelf-wide { grid-column: span 2; }'), /\(`\.shelf\.shelf-wide` grid-column: span 2 is not read\)/);
  assert.match(with_('@media (max-width: 480px) { .shelves { display: flex; } }'), /\(`\.shelves` display: flex is not read\)/);
  assert.match(with_('.home { grid-template-columns: repeat(2, 1fr); }'), /`\.catalog` grid-template-columns: repeat\(2, 1fr\) is not read/, 'another grid of several columns above');
});

test('23c. the posters of the catalog announced at their tile\'s width (tickets #197, #246): the sources pass, at every window from 320 to 1920 px; the `sizes` of before, one that goes to two columns at another width, one too large, none, one that cannot be read, a catalog laid out otherwise: each fails', () => {
  assert.deepEqual(POSTER_SIZES, { from: 320, to: 1920, under: 2, over: 1.15 });
  const SIZES = readFileSync(join(ROOT, 'src', 'components', 'v2', 'PosterTile.astro'), 'utf8').match(/\ssizes="([^"]*)"/)[1];
  const tile = (sizes) => `<a class="tile" href="/x/"><img src="/x.webp" srcset="/x.webp 600w"${sizes === null ? '' : ` sizes="${sizes}"`} data-catalog-tile="true"></a>`;
  const posters = (sizes, css = PAPER_CSS) => posterSizesProblems(paperPage().replaceAll('<a class="tile" href="/x/">x</a>', tile(sizes)), css, 'p').join('\n');
  assert.equal(posters(SIZES), '');
  // Before: the block's wide paddings from 640 px, two columns from 671.
  assert.match(posters('(max-width: 639.98px) calc(100vw - 64px), (max-width: 670px) calc(100vw - 76px), (max-width: 845px) calc(50vw - 47px), 376px'), /564\.0 px wide at a window of 640 px, for a tile of 576\.0 px: they would show blurred — and so at 199 widths, up to 859 px$/);
  // One px off the step, either way.
  assert.match(posters(SIZES.replace('859.98px', '858.98px')), /376\.0 px wide at a window of 859 px, for a tile of 576\.0 px: they would show blurred$/);
  assert.match(posters(SIZES.replace('859.98px', '860px')), /576\.0 px wide at a window of 860 px, for a tile of 376\.0 px: more than 15 % over$/);
  // Going on with the window under it; larger than the tile everywhere.
  assert.match(posters(SIZES.replace('min(calc(100vw - 64px), 576px)', 'calc(100vw - 64px)')), /px wide at a window of 727 px, for a tile of 576\.0 px: more than 15 % over — and so at 133 widths, up to 859 px$/);
  assert.match(posters('100vw'), /320\.0 px wide at a window of 320 px, for a tile of 256\.0 px: more than 15 % over/);
  assert.match(posters(SIZES.replace('376px', '373px')), /373\.0 px wide at a window of 860 px, for a tile of 376\.0 px: they would show blurred/);
  for (const sizes of [null, '20em']) assert.match(posters(sizes), /at no length that can be read at a window of 320 px/, String(sizes));
  // The CSS changed, the `sizes` not.
  assert.match(posters(SIZES, inRule(PAPER_CSS, '.catalog', '814px', '1100px')), /376\.0 px wide at a window of \d+ px, for a tile of 3\d\d\.\d px: they would show blurred/);
  assert.equal(posterSizesProblems(paperPage({ after: CATALOG }), PAPER_CSS, 'p').join('\n'), 'p: 0 catalog(s) [data-home="catalog"], expected exactly one');
});

test('24. the built home page: its slip on perforated paper and its catalog two tiles wide, its sections in their cases; its strip out of the scope of its rules fails though every rule is in the CSS; three sections of one product pass, and each section out of its place fails', { skip: !built && 'no dist/: run the build first' }, () => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const css = [...readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, '_astro', f), 'utf8')), ...[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])].join('\n');
  const slip = (page, sheet = css) => registrySlipProblems(page, sheet, 'p', PIECES).join('\n');
  assert.equal(slip(html), '');
  assert.equal(catalogLayoutProblems(html, css, 'p').join('\n'), '');
  assert.equal(posterSizesProblems(html, css, 'p').join('\n'), '');
  const strip = html.match(/<div\b[^>]*\sdata-home-strip\b[^>]*>/)[0];
  const scope = strip.match(/data-astro-cid-[\w-]+/)[0];
  assert.match(slip(html.replace(strip, strip.replace(scope, 'data-astro-cid-elsewhere'))), /has no top piece/);
  assert.equal([...slipStyleProblems(css, 'p'), ...perforationProblems(css, 'p', PIECES)].join('\n'), '', 'the measurement slip\'s guards, on the same CSS');
  // The home page's own rules lost: its shadow sheet, its catalog's width.
  const gone = (re) => {
    const out = css.replace(re, '');
    assert.notEqual(out, css, String(re));
    return out;
  };
  assert.match(slip(html, gone(/\.registry-wrap\[data-astro-cid-[\w-]+\]::?before\{[^}]*\}/)), /the shadow sheet \(`\.registry-wrap::before`\) has no piece/);
  assert.match(catalogLayoutProblems(html, gone(/\.catalog\[data-astro-cid-[\w-]+\]\{[^}]*\}/), 'p').join('\n'), /2 column\(s\) of 573\.0 px/);

  // The sections (ticket #173): their width by the number of their products alone, `observatories`, out of the vocabulary, too.
  const sections = [...html.matchAll(/<section class="(shelf[^"]*)"[^>]*aria-labelledby="shelf-([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)].map((m) => [m[2], m[1], m[3].split('<a class="tile"').length - 1]);
  assert.deepEqual(sections, [['libraries', 'shelf shelf-wide', 7], ['tools', 'shelf shelf-wide', 5], ['future', 'shelf', 1], ['observatories', 'shelf', 1]]);
  const catalog = (page = html, sheet = css) => catalogLayoutProblems(page, sheet, 'p').join('\n');
  // The same page, every section cut to its first product: the public catalog's case.
  const singles = html.replace(/<section class="shelf shelf-wide"([^>]*>[\s\S]*?<a class="tile"[\s\S]*?<\/a>)[\s\S]*?(<\/div>\s*<\/section>)/g, '<section class="shelf"$1$2');
  assert.equal(singles.split('<a class="tile"').length - 1, 4);
  assert.equal(catalog(singles), '');
  const scoped = (selector, declarations) => `${css}\n${selector}{${declarations}}`;
  for (const page of [html, singles]) {
    assert.match(catalog(page, scoped('.shelves .shelf', 'grid-column:1/-1')), ONE_CASE);
    assert.match(catalog(page, scoped('.catalog .shelves', 'grid-template-columns:repeat(2,1fr)')), SIDE_BY_SIDE);
    assert.match(catalog(page, scoped('.catalog .shelves', 'grid-auto-flow:dense')), MOVED('.shelves', 'grid-auto-flow: dense'));
    assert.match(catalog(page, scoped('.shelves .shelf', 'order:-1')), MOVED('.shelf', 'order: -1'));
  }
  assert.match(catalog(html, gone(/\.shelf-wide\[data-astro-cid-[\w-]+\]\{[^}]*\}/)), WHOLE);
  assert.match(catalog(singles, gone(/(?<=\.shelves\[data-astro-cid-[\w-]+\],\.shelf-wide[^{]*\{[^}]*)grid-template-columns:repeat\(2,\s*minmax\(0,\s*1fr\)\);?/)), /for one product, 1 of 370 to 380 px/, 'the page of before');
});

test('25. the sections of the catalog (ticket #145): `libraries`, `tools`, `homologation`, `future`, the same list in zurp-o-matic.yml and in content/catalog.yml; « Homologation » in English and in French; a product in each, the shelves come in that order, a section out of the vocabulary after them all, a section without a product not drawn', () => {
  // The orders and titles are written out, never read from the files they check.
  const IDS = ['libraries', 'tools', 'homologation', 'future'];
  assert.deepEqual(readConfig(ROOT).vocabulary.sections, IDS, 'zurp-o-matic.yml `vocabulary.sections`');
  const [en, fr] = ['en', 'fr'].map((lang) => catalogContent(ROOT, lang).sections);
  assert.deepEqual(en.map((s) => [s.id, s.title]), [['libraries', 'Libraries'], ['tools', 'Tools'], ['homologation', 'Homologation'], ['future', 'Future']]);
  assert.deepEqual(fr.map((s) => [s.id, s.title]), [['libraries', 'Bibliothèques'], ['tools', 'Outils'], ['homologation', 'Homologation'], ['future', 'À venir']]);

  // One product per section, given in another order; `archives` would come first by name.
  const products = ['archives', 'future', 'homologation', 'tools', 'libraries'].map((section) => ({ slug: `in-${section}`, section }));
  assert.deepEqual(
    shelvesOf(en, products).map((s) => [s.title, s.anchor, s.products.map((p) => p.slug)]),
    [
      ['Libraries', 'shelf-libraries', ['in-libraries']],
      ['Tools', 'shelf-tools', ['in-tools']],
      ['Homologation', 'shelf-homologation', ['in-homologation']],
      ['Future', 'shelf-future', ['in-future']],
      ['archives', 'shelf-archives', ['in-archives']],
    ],
  );
  assert.deepEqual(shelvesOf(fr, products).map((s) => s.title), ['Bibliothèques', 'Outils', 'Homologation', 'À venir', 'archives']);
  assert.deepEqual(shelvesOf(en, products.filter((p) => p.section !== 'homologation')).map((s) => s.id), ['libraries', 'tools', 'future', 'archives'], 'no product, no shelf');
});

test('25b. the statuses of the catalog (ticket #243): those of zurp-o-matic.yml, each with its label and its colour in content/catalog.yml — one added to the first alone is refused, the file and the key named', () => {
  const root = mkdtempSync(join(tmpdir(), 'zurp-statuses-'));
  try {
    cpSync(join(ROOT, 'content'), join(root, 'content'), { recursive: true });
    const edit = (file, from, to) => {
      const text = readFileSync(join(ROOT, file), 'utf8');
      assert.equal(text.split(from).length, 2, `${file}: ${from}`);
      writeFileSync(join(root, file), text.replace(from, to));
    };
    edit('zurp-o-matic.yml', 'statuses: [wip, future, released]', 'statuses: [wip, future, released, retired]');
    assert.throws(() => catalogContent(root), /content\/catalog\.yml: `statuses\.retired\.label` missing; `statuses\.retired\.badgeColor` missing$/);
    edit('content/catalog.yml', '  released:\n', '  retired:\n    label: Retired\n    badgeColor: lightgrey\n  released:\n');
    assert.equal(catalogContent(root).statuses.retired.label, 'Retired');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('26. the ground and the bands of the site\'s social card (ticket #151): over the bands, to the edges, the tile of the header at its size under its veil and its grain — a plain cream, a plain brown, that brown under the veil and the grain, the tile moved: each fails; along the bottom, orange, mustard, light brown, capped and parted by cream, in the colours of the charter — two bands exchanged fail', { skip: !built && 'no dist/: run the build first' }, async () => {
  assert.deepEqual([VEIL, GRAIN], [SHELL_MATTER.veil, { svg: SHELL_MATTER.grain.svg, opacity: SHELL_MATTER.grain.opacity }], 'the veil and the grain of the header');
  assert.equal(SHELL_MATTER.grain.blend, 'overlay');
  const card = await pixelsOf(CARD_FILE);
  const { ground, over } = await headerGround();
  assert.deepEqual(groundProblems(card, ground), []);
  assert.deepEqual(bandsProblems(card), []);

  const { r, g, b } = parseColour(PALETTE.brown);
  const onBrown = (paint) => groundProblems(repaint(card, (x, y) => (y < BROWN_HEIGHT ? paint(x, y) : undefined)), ground);
  for (const [name, paint] of Object.entries({
    'the cream': () => [CREAM.r, CREAM.g, CREAM.b],
    'the plain brown': () => [r, g, b],
    'the plain brown, veiled and grained': (x, y) => over(x, y, [r, g, b]),
    'the tile moved by 100 px': (x, y) => ground(x + 100, y),
  })) {
    assert.equal(onBrown(paint).filter((p) => p.includes('not the marks of the tile')).length, 3, `${name}: refused on each edge`);
  }
  assert.deepEqual(onBrown(ground), [], 'the header\'s ground itself passes');

  // The orange and the mustard exchanged; the mustard and the light brown; a band that stops before the edge.
  const row = (x, y) => [...card.data.subarray((y * card.width + x) * 3, (y * card.width + x) * 3 + 3)];
  const exchanged = (one, other) => repaint(card, (x, y) => (y >= one && y < one + 24 ? row(x, y - one + other) : y >= other && y < other + 24 ? row(x, y - other + one) : undefined));
  assert.match(bandsProblems(exchanged(548, 577)).join('\n'), /column 0, band 2: not orange[\s\S]*band 4: not mustard/);
  assert.match(bandsProblems(exchanged(577, 606)).join('\n'), /column 0, band 4: not mustard[\s\S]*band 6: not brown-light/);
  assert.match(bandsProblems(repaint(card, (x, y) => (x < 2 && y >= 548 && y < 572 ? [r, g, b] : undefined))).join('\n'), /^column 0, band 2: not orange[^\n]*\ncolumn 1, band 2: not orange[^\n]*$/);
});

test('27. the motto of the site\'s social card (ticket #151): cream, centred under the plate, touching neither it nor the bands, no wider than it; plate and motto centred over the bands within 10 px, on their visible pixels; the text of content/site.yml — another text gives another card, a long one stays as wide as the plate at most, on one line; built twice, the same bytes', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  const motto = siteContent(ROOT).header.subtitle;
  const bytes = readFileSync(CARD_FILE);
  assert.ok(bytes.equals(await siteCardJpeg(motto, { root: ROOT })), 'the card of dist/ is the one content/site.yml draws, drawn again: the same bytes');

  const other = await siteCardJpeg('Talent optional. Quitting is.', { root: ROOT });
  assert.ok(!bytes.equals(other), 'another text, another card');
  const long = await siteCardJpeg(Array(3).fill(motto).join(' '), { root: ROOT });
  for (const [name, card] of Object.entries({ 'dist/': bytes, 'another text': other, 'a long text': long })) {
    const { box: plate } = await plateOnCard(card);
    const text = mottoBox(await pixelsOf(card), plate.bottom + 4);
    assert.ok(text, `${name}: a cream text under the plate`);
    const [above, under] = [text.top - plate.bottom - 1, BROWN_HEIGHT - text.bottom - 1];
    const off = (plate.top - under) / 2;
    t.diagnostic(`${name}: motto ${text.right - text.left + 1} × ${text.bottom - text.top + 1} px, ${above} px under the plate, ${under} px over the bands; plate and motto ${off} px off the middle`);
    assert.ok(above >= 10 && under >= 10, `${name}: ${above} px under the plate, ${under} px over the bands`);
    assert.ok(Math.abs((text.left + text.right + 1) / 2 - CARD.width / 2) <= 3, `${name}: centred, from ${text.left} to ${text.right}`);
    assert.ok(text.left >= plate.left && text.right <= plate.right, `${name}: from ${text.left} to ${text.right}, the plate from ${plate.left} to ${plate.right}`);
    assert.ok(text.bottom - text.top < 30, `${name}: one line`);
    assert.ok(Math.abs(off) <= 10, `${name}: ${off} px off the middle`);
  }
});

test('28. the font of the site\'s social card (ticket #151): the file the human gave, its licence beside it; a missing font fails the drawing, naming the file', async () => {
  const sha256 = (file) => createHash('sha256').update(readFileSync(join(ROOT, 'src', 'assets', 'fonts', file))).digest('hex');
  assert.equal(sha256('Archivo-Expanded-ExtraBold.ttf'), '6ed8319e8e84dc3e1a95fb8604ccdb681be8d6321c2ad02d7df50ba4f01572cb');
  assert.equal(sha256('Archivo-OFL.txt'), '108b4e57c9c796d3d38d0428ca7ee39de47ad93187302718d9b2d8864b9b716b');
  const missing = join(tmpdir(), 'no-such-directory', 'Archivo-Expanded-ExtraBold.ttf');
  await assert.rejects(siteCardJpeg('Talent optional.', { root: ROOT, fontFile: missing }), (e) => e.message.includes(`font not found at ${missing}`));
});

test('29. the motto of the site\'s social card is set in the vendored font, not in the one Pango falls back to without a word (ticket #151): as wide as the advances written in the file, at 28 px, 0.18 em apart — on this machine, and on one whose fontconfig names a default family', async (t) => {
  const file = join(ROOT, 'src', 'assets', 'fonts', 'Archivo-Expanded-ExtraBold.ttf');
  // Upright letters only, which the font does not kern.
  const texts = ['HHHHHHHHHH', 'MINIMUM', 'HINNEH'];
  const here = [];
  for (const text of texts) here.push((await mottoLine(text, { fontFile: file })).box.width);
  // fontconfig is read once per process: another one, with another font installed, the default of any family.
  const dir = mkdtempSync(join(tmpdir(), 'zurp-fonts-'));
  let there;
  try {
    cpSync(join(ROOT, 'src', 'assets', 'fonts', 'DejaVuSansMono.ttf'), join(dir, 'DejaVuSansMono.ttf'));
    const conf = join(dir, 'fonts.conf');
    writeFileSync(conf, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${dir}</dir><cachedir>${dir}</cachedir><match target="pattern"><edit name="family" mode="append" binding="same"><string>DejaVu Sans Mono</string></edit></match></fontconfig>`);
    const script = `import { mottoLine } from ${JSON.stringify(pathToFileURL(join(ROOT, 'src', 'lib', 'site-card.mjs')).href)};
      const widths = [];
      for (const text of ${JSON.stringify(texts)}) widths.push((await mottoLine(text, { fontFile: ${JSON.stringify(file)} })).box.width);
      console.log(JSON.stringify(widths));`;
    const run = spawnSync(process.execPath, ['--input-type=module', '--eval', script], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, FONTCONFIG_FILE: conf } });
    assert.equal(run.status, 0, run.stderr);
    there = JSON.parse(run.stdout);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  for (const [i, text] of texts.entries()) {
    const want = advances(file, text).reduce((sum, a) => sum + a * 28, 0) + (text.length - 1) * 0.18 * 28;
    t.diagnostic(`${text}: ${here[i]} px, ${there[i]} px with a default family, ${want.toFixed(1)} px by the file`);
    // The visible pixels stop short of the advances by the side bearings of the first and last letters.
    for (const [name, width] of Object.entries({ here: here[i], 'with a default family': there[i] })) {
      assert.ok(width <= want + 1 && width >= want - 6, `${text}, ${name}: ${width} px wide, ${want.toFixed(1)} px by the font's own advances`);
    }
  }
});

// 30 and 31 ----------------------------------------------------------------------------------------
// A tile of the catalog under the pointer (ticket #207).
const HOVER_TILE = (data = '') => `<a class="tile" href="/x/"><img src="/x.webp" alt="X" class="tile-poster" data-catalog-tile${data}><strong class="tile-name">Name</strong><span class="tile-tagline"><span data-lang-group>Tagline</span></span></a>`;
const hoverPage = paperPage({ tiles: [2, 1] }).replaceAll('<a class="tile" href="/x/">x</a>', HOVER_TILE()).replace(HOVER_TILE(), HOVER_TILE(' data-placeholder-tile'));
const FRAME_NONE = /its poster has the frame none, expected 4px solid var\(--orange\), 3 px from it — at every width read/;

test('30. a tile under the pointer: an orange frame of 4 px, 3 px off its poster, its name underlined of 3 px, on a product\'s poster and on a provisional one: the sources pass; the thin edge of before, another width, gap or colour, a frame on the poster\'s own hover only, anything else that changes, a frame left after a tap, over the focus ring, touching or clipped: each fails', () => {
  assert.deepEqual(TILE_HOVER, { frame: 4, gap: 3, underline: 3 });
  const hover = (css = PAPER_CSS, html = hoverPage) => tileHoverProblems(html, css, 'p').join('\n');
  const swap = (from, to) => {
    assert.equal(PAPER_CSS.split(from).length, 2, `${from}, once in the sources`);
    return hover(PAPER_CSS.replace(from, to));
  };
  const more = (rule) => hover(`${PAPER_CSS}\n${rule}`);
  assert.equal(hover(), '');
  assert.equal(swap('@media (hover: hover)', '@media (hover:hover)'), '', 'as the build minifies it');

  // The version of before: the 1.5 px edge alone turned orange.
  const media = PAPER_CSS.match(/@media \(hover: hover\) \{\s*\.tile:hover[\s\S]*?\n  \}/)[0];
  const before = swap(media, '.tile:hover .tile-poster { border-color: var(--orange); }');
  assert.match(before, FRAME_NONE);
  assert.match(before, /\(a provisional poster\): under the pointer its poster has the frame none/);
  assert.match(before, /its name has the text-decoration none solid auto currentcolor, expected underline solid 3px var\(--orange\)/);
  assert.match(before, /`\.tile-poster` changes under the pointer \(border-color: none → var\(--orange\)\)/);

  // The frame and the underline, to the pixel.
  assert.match(swap('var(--tile-frame, 4px)', 'var(--tile-frame, 2px)'), /has the frame 2px solid var\(--orange\), 3 px from it/);
  assert.match(swap('outline-offset: 3px', 'outline-offset: 0'), /has the frame 4px solid var\(--orange\), 0 px from it/);
  assert.match(swap('4px) solid var(--orange)', '4px) solid var(--mustard)'), /has the frame 4px solid var\(--mustard\)/);
  assert.match(swap('text-decoration-thickness: 3px', 'text-decoration-thickness: 1px'), /text-decoration underline solid 1px var\(--orange\)/);
  assert.match(swap('text-decoration-color: var(--orange);', ''), /text-decoration underline solid 3px currentcolor/);
  assert.match(swap('mix-blend-mode: normal;', ''), /its name has mix-blend-mode: multiply, expected normal: WebKit/);
  assert.match(swap('.tile:hover .tile-poster', '.tile .tile-poster:hover'), FRAME_NONE, 'the pointer on the name');

  // Nothing else changes, nothing moves.
  assert.match(more('.tile:hover .tile-tagline { color: var(--ink); }'), /`\.tile-tagline` changes under the pointer \(color: var\(--ink-softer\) → var\(--ink\)\)/);
  assert.match(more('.tile:hover .tile-poster { transform: scale(1.02); }'), /`\.tile-poster` changes under the pointer \(transform: none → scale\(1\.02\)\)/);
  assert.match(more('.tile:hover .tile-poster { filter: brightness(1.1); }'), /changes under the pointer \(filter:/);
  assert.match(more('.tile:hover { gap: 12px; }'), /`\.tile` changes under the pointer \(gap: 8px → 12px\)/);
  assert.match(more('.tile:hover .tile-name::after { content: ""; }'), /`\.tile-name::after` changes under the pointer/);

  // At rest, after a tap, with the focus.
  assert.match(more('.tile .tile-poster { outline: 1px solid var(--orange); }'), /a frame is drawn around its poster at rest/);
  assert.match(more('.tile .tile-name { text-decoration: underline; }'), /its name is underlined at rest/);
  assert.match(swap('border-radius: 6px;\n  }\n\n  /* The name', 'border-radius: 0;\n  }\n\n  /* The name'), /at rest its poster has the edge 1\.5px solid var\(--brown\) and corners of 0/);
  assert.match(swap('@media (hover: hover)', '@media all'), /`\.tile-poster` stays changed after a tap on a touch screen \(outline: none → /);
  assert.match(swap('--tile-frame: 0px;', ''), /focused under the pointer, its poster keeps its frame, over the ink edge of the focus ring/);
  assert.match(more('.tile:hover { box-shadow: none; }'), /its focus ring changes under the pointer \(box-shadow: 0 0 0 4px var\(--ink\) → none\)/);

  // Its room, at every width.
  assert.match(hover(inRule(PAPER_CSS, '.tile', 'gap: 8px;', 'gap: 7px;')), /its frame reaches 7 px from the poster, 7 px from the name: it touches it/);
  assert.match(hover(inRule(PAPER_CSS, '.shelf', 'gap: 14px;', 'gap: 6px;')), /6 px from the section's title/);
  assert.match(more('@media (max-width: 480px) { .tiles { gap: 18px 5px; } .block-body { padding: 16px 4px; } }'), /5 px from the tile beside it[\s\S]*4 px from the block's left edge: it touches it — at [^\n]*480 px/);
  assert.match(more('.shelf { overflow: hidden; }'), /has overflow: hidden, which clips its frame/);
  assert.match(hover(undefined, paperPage()), /holds 0 poster\(s\)/);
});

test('31. the built home page: its tiles under the pointer, the simulator\'s Berserker, on a provisional poster, among them', { skip: !built && 'no dist/: run the build first' }, () => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const css = [...readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, '_astro', f), 'utf8')), ...[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])].join('\n');
  assert.match(html, /<img\b[^>]*\sdata-placeholder-tile/);
  assert.equal(tileHoverProblems(html, css, 'p').join('\n'), '');
  // Focused too, without the rule that takes the frame away.
  const kept = css.replace(/--tile-frame:\s*0(px)?/, '--x:0');
  assert.notEqual(kept, css);
  assert.match(tileHoverProblems(html, kept, 'p').join('\n'), /\(a provisional poster\): focused under the pointer, its poster keeps its frame/);
});
