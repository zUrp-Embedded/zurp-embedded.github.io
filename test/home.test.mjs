// The tests of the zUrp Embedded plate (charte rév. C), the site's signature: the home page's visible
// title (scripts/lib/check-home.mjs, run by scripts/check-dist.mjs on dist/index.html), the README
// plate /brand/zurp-plate.webp and the site's social card /brand/site-card.jpg, both from the same
// source; and (test 8) the images the pages show, each a file of dist/, a product without a poster
// (the simulator's Berserker) showing the provisional poster its slug picks (src/lib/placeholder-posters.mjs)
// on its tile and in its social card, never a poster URL. Run with `npm test`. Tests 3 to 8 read the dist/ the
// build wrote (the `## Test` sequence of CLAUDE.md builds first): without dist/, they are skipped
// and say so. Tests 10 and 11: a section and a status out of content/catalog.yml, shown under their
// value (src/lib/shelves.mjs, src/lib/content.mjs), and in dist/ the simulator's Sphinx and Golem.
// Tests 12 to 17 (ticket #84): the home page's exhibit — the certificate of the Nyan Cat on its
// clipboard, its registration slip beside it, the pitch in its OBJECT box — as the guard reads it
// (scripts/lib/check-home.mjs: homeExhibitProblems, certificateStyleProblems), the reflow of its
// texts (scripts/lib/check-reflow.mjs, textsReflowCheck), the certificate's source and the texts of
// content/; tests 16 and 17 read dist/.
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
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import { HOME_CERTIFICATE, HOME_PLATE, REGISTRY_BOXES, certificateStyleProblems, homeExhibitProblems, homePlateProblems, pitchProblems } from '../scripts/lib/check-home.mjs';
import { homeTexts, textsReflowCheck } from '../scripts/lib/check-reflow.mjs';
import { TILTED } from '../scripts/lib/check-style.mjs';
import { textOf } from '../scripts/lib/check-shell.mjs';
import { FULL_PLATE_MAX } from '../scripts/lib/check-shell.mjs';
import { PLACEHOLDER_IDS, placeholderContent, placeholderFor } from '../src/lib/placeholder-posters.mjs';
import { badgeStatus, catalogContent, fill, inlineMarkdown, readMarkdown, sectionTitle, siteContent, statusLabel } from '../src/lib/content.mjs';
import { shelvesOf } from '../src/lib/shelves.mjs';
import { pageInLanguage } from '../scripts/lib/check-languages.mjs';
import { SITE_LANGS } from '../src/lib/languages.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const PLATE_SOURCE = join(ROOT, 'src', 'assets', 'brand', `${HOME_PLATE}.png`);
// The plate the charter validated (design/zurp-embedded-plaque.png of the workshop), byte for byte.
const PLATE_SHA256 = '425383b7f47dd511ae2d72379c97dc6ab45998c6bc1f471668aa6f7e70ff59ac';
const MAX_BYTES = 600 * 1024; // scripts/check-dist.mjs
const PLATE_WIDTH = 800; // BRAND_PLATE_WIDTH, src/lib/brand-images.ts
const CARD = { width: 1200, height: 630 }; // SITE_CARD_SIZE, src/lib/brand-images.ts
const CREAM = { r: 0xef, g: 0xe6, b: 0xd0 }; // --cream, src/layouts/V2Layout.astro
const NAME = 'zUrp Embedded';
// The provisional poster the simulator's Berserker, without a poster, shows (placeholderFor('berserker')).
const BERSERKER_DRAWING = 'square-wheel-bicycle';

const v = (w) => `/_astro/${HOME_PLATE}.Ab1x_Z2qwe${w}.webp`;
const IMG = `<img src="${v(840)}" srcset="${v(420)} 420w, ${v(840)} 840w, ${v(1260)} 1260w" alt="zUrp Embedded" sizes="(max-width: 496px) calc(100vw - 76px), 420px" class="shell-plate" data-home-plate loading="eager" fetchpriority="high" width="840" height="280" decoding="async">`;
const H1 = `<h1 class="shell-full-title"><a class="shell-home" href="/" aria-current="page" data-shell="home">${IMG}</a></h1>`;
const page = ({ h1 = H1, before = '', after = '' } = {}) =>
  `<!DOCTYPE html><html lang="en"><body><header class="shell-bar shell-full" data-shell="header"><div class="shell-full-inner">${before}${h1}<p class="shell-motto" data-shell="motto">Motto</p></div></header>` +
  `<main class="home"><div class="exhibit" data-home="exhibit"><dl class="registry" data-home="registry"><div class="registry-box" data-registry="object"><dt class="registry-label">OBJECT</dt><dd class="pitch" data-home="pitch">Pitch</dd></div></dl></div><h2 id="catalog-title">Catalog</h2></main>${after}</body></html>`;
const problems = (html, name = NAME) => homePlateProblems(html, 'p', { name }).join('\n');

test('1. the home page as the site builds it: no problem', () => {
  assert.equal(problems(page()), '');
});

test('2. a hidden title, a title without the plate, another image, another alt text, a plate not a link to /, a title under <main>, a plate announced at another width than the full header\'s 420 px: each fails', () => {
  assert.match(problems(page({ h1: `<h1 class="z2-sr-only">${NAME}</h1>` })), /hidden \(class z2-sr-only\)[\s\S]*0 image/);
  assert.match(problems(page({ h1: H1.replace('class="shell-full-title"', 'class="shell-full-title z2-sr-only"') })), /hidden \(class z2-sr-only\)/);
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
  assert.match(problems(page({ h1: H1.replace(`${v(420)} 420w`, '/_astro/zurp-embedded-plaque.Ab1x.png 420w') })), /zurp-embedded-plaque\.Ab1x\.png" is not a WebP/);
  assert.match(problems(page({ h1: H1.replace(`src="${v(840)}"`, 'src="/_astro/other.Ab1x.webp"') })), /"\/_astro\/other\.Ab1x\.webp" is not a WebP/);
  assert.match(problems(page({ h1: H1.replace(', 420px"', ', 168px"') })), /shown "168px" wide on a wide screen .* expected 420px, the width the full header shows it at/);
  assert.match(problems(page({ h1: H1.replace(', 420px"', ', 1080px"') })), /shown "1080px" wide/);
  assert.match(problems(page({ h1: H1.replace(' sizes="(max-width: 496px) calc(100vw - 76px), 420px"', '') })), /shown "" wide/);
  // The widths of the three columns' plate, and the charter's widest: the stacked plate is never shown at them.
  for (const width of [440, 540, 760]) assert.match(problems(page({ h1: H1.replace(', 420px"', `, ${width}px"`) })), new RegExp(`shown "${width}px" wide`));
  assert.equal(FULL_PLATE_MAX, 420, 'the narrow form\'s plate, the only form since 2026-12-05');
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

test('6. /brand/site-card.jpg, the social card of the home page: the whole plate on the cream, 1200 × 630, under the ceiling', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  const bytes = readFileSync(join(DIST, 'brand', 'site-card.jpg'));
  const card = await sharp(bytes).metadata();
  assert.equal(card.format, 'jpeg');
  assert.deepEqual([card.width, card.height], [CARD.width, CARD.height]);
  assert.ok(bytes.length <= MAX_BYTES, `${bytes.length} bytes > ${MAX_BYTES}`);
  // The ground is the cream: every edge of the card, give or take JPEG.
  const { data, info } = await sharp(bytes).raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => [...data.subarray((y * info.width + x) * info.channels, (y * info.width + x) * info.channels + 3)];
  for (const [x, y] of [[0, 0], [CARD.width - 1, 0], [0, CARD.height - 1], [CARD.width - 1, CARD.height - 1], [CARD.width / 2, 4], [CARD.width / 2, CARD.height - 5]]) {
    const far = Math.max(...px(x, y).map((c, i) => Math.abs(c - [CREAM.r, CREAM.g, CREAM.b][i])));
    assert.ok(far <= 6, `(${x}, ${y}) is ${px(x, y)}, not the cream`);
  }
  // The plate, whole, in its middle: the card's middle band is the plate laid on the cream at the
  // same scale, not the plate mirrored.
  const width = 1040; // SITE_CARD_PLATE_WIDTH
  const height = Math.round((width * 724) / 2172);
  const region = { left: (CARD.width - width) / 2, top: Math.round((CARD.height - height) / 2), width, height };
  const raw = (image) => image.flatten({ background: CREAM }).raw().toBuffer();
  const scaled = () => sharp(PLATE_SOURCE).resize({ width, height, fit: 'fill' });
  const [got, want, mirrored] = await Promise.all([raw(sharp(bytes).extract(region)), raw(scaled()), raw(scaled().flop())]);
  const [same, other] = [gap(got, want), gap(got, mirrored)];
  t.diagnostic(`dist/brand/site-card.jpg: ${bytes.length} bytes; mean gap to the plate ${same.toFixed(2)}, to the plate mirrored ${other.toFixed(2)}`);
  assert.ok(same < 8 && same * 3 < other, `the card's middle differs from the plate by ${same.toFixed(2)} (mirrored: ${other.toFixed(2)})`);
  // The home page's card is it; a product page keeps its poster's.
  const og = (file) => readFileSync(join(DIST, file), 'utf8').match(/<meta property="og:image" content="([^"]*)"/)[1];
  assert.equal(og('index.html'), 'https://zurp-embedded.github.io/brand/site-card.jpg');
  assert.notEqual(og(join('gremlin', 'index.html')), og('index.html'));
});

test('7. scripts/check-dist.mjs fails when the home page hides its title again, or when the panel comes back', { skip: !built && 'no dist/: run the build first' }, () => {
  const copy = mkdtempSync(join(tmpdir(), 'zurp-dist-'));
  try {
    cpSync(DIST, copy, { recursive: true });
    const run = () => spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-dist.mjs'), copy], { cwd: ROOT, encoding: 'utf8' });
    const whole = run();
    assert.equal(whole.status, 0, `the copy of dist/ passes as it is:\n${whole.stderr}`);
    const index = join(copy, 'index.html');
    const html = readFileSync(index, 'utf8');
    writeFileSync(index, html.replace(/<h1 class="/, '<h1 class="z2-sr-only '));
    const hidden = run();
    assert.equal(hidden.status, 1, hidden.stdout);
    assert.ok(hidden.stderr.includes('the <h1> is hidden (class z2-sr-only)'), hidden.stderr);
    writeFileSync(index, html.replace(/(<meta property="og:image" content=")[^"]*"/, '$1https://zurp-embedded.github.io/brand/low-tech-diy.webp"'));
    writeFileSync(join(copy, 'brand', 'low-tech-diy.webp'), readFileSync(join(copy, 'brand', 'zurp-plate.webp')));
    const panel = run();
    assert.equal(panel.status, 1, panel.stdout);
    assert.ok(panel.stderr.includes('dist/brand/low-tech-diy.webp is served'), panel.stderr);
    assert.ok(panel.stderr.includes('dist/index.html names the retired « Low-Tech & DIY » panel'), panel.stderr);
    assert.ok(panel.stderr.includes("expected the site's card /brand/site-card.jpg"), panel.stderr);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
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
  assert.ok(imgs[0].includes(` alt="${fill(siteContent(ROOT).home.placeholderAlt, { title })}"`), `its alt text says it is a provisional poster (content/site.yml, home.placeholderAlt), never the alt text of the poster it lacks\n${imgs[0]}`);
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
  const copy = mkdtempSync(join(tmpdir(), 'zurp-dist-'));
  try {
    cpSync(DIST, copy, { recursive: true });
    const run = () => spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-dist.mjs'), copy], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(run().status, 0, 'the copy of dist/ passes as it is');
    const index = join(copy, 'index.html');
    // Its tile without an image: the engine's minimal rendering.
    writeFileSync(index, home.replace(tileRe, (_, open, body, close) => open + body.replace(/<img\b[^>]*>/, '') + close));
    let r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes(`dist/index.html: the tile of berserker, a product without a poster, shows no image, expected the provisional poster its slug picks, /brand/placeholders/${BERSERKER_DRAWING}.webp`), r.stderr);
    // Another drawing than the one its slug picks.
    const other = PLACEHOLDER_IDS.find((id) => id !== BERSERKER_DRAWING);
    writeFileSync(index, home.replace(tileRe, (_, open, body, close) => open + body.replace(`/brand/placeholders/${BERSERKER_DRAWING}.webp`, `/brand/placeholders/${other}.webp`) + close));
    r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes(`the tile of berserker, a product without a poster, shows /brand/placeholders/${other}.webp, expected`), r.stderr);
    // A broken image on its tile: the poster URL it does not have.
    writeFileSync(index, home.replace(tileRe, (_, open, body, close) => open + body.replace(`/brand/placeholders/${BERSERKER_DRAWING}.webp`, '/brand/posters/berserker.webp') + close));
    r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes('dist/index.html: its image /brand/posters/berserker.webp is not a file of dist/'), r.stderr);
    writeFileSync(index, home);
    // Its social card gone: its og:image names a file that is not there.
    rmSync(join(copy, 'brand', 'social', 'berserker.jpg'));
    r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes('dist/berserker/index.html: its og:image https://zurp-embedded.github.io/brand/social/berserker.jpg is not a file of dist/'), r.stderr);
    cpSync(join(DIST, 'brand', 'social', 'berserker.jpg'), join(copy, 'brand', 'social', 'berserker.jpg'));
    // A poster URL served in its name.
    cpSync(join(DIST, 'brand', 'social', 'berserker.jpg'), join(copy, 'brand', 'posters', 'berserker.webp'));
    r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes('dist/brand/posters/berserker.webp is served: berserker has no poster'), r.stderr);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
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
  const shelfIds = [...home.matchAll(/<section class="shelf"[^>]*aria-labelledby="([^"]+)"/g)].map((m) => m[1]);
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
  assert.equal(observatories.shape, shelfShape('shelf-libraries').shape, 'the same structure as a known shelf');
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
    item: { label: 'ITEM', value: 'LT-DIY-NC-01' },
    class: { label: 'CLASS', value: 'Memetic propulsion device' },
    object: { label: 'OBJECT' },
    medium: { label: 'MEDIUM', value: 'Ink, rust and rainbow on manila' },
    provenance: { label: 'PROVENANCE', value: 'zUrp Embedded collection, on permanent loan to the reader' },
  },
  fr: {
    item: { label: 'PIÈCE', value: 'LT-DIY-NC-01' },
    class: { label: 'CLASSE', value: 'Dispositif de propulsion mémétique' },
    object: { label: 'OBJET' },
    medium: { label: 'TECHNIQUE', value: 'Encre, rouille et arc-en-ciel sur manille' },
    provenance: { label: 'PROVENANCE', value: 'Collection zUrp Embedded, en prêt permanent au lecteur' },
  },
};
const ALT = 'Homologation certificate of the Bureau of Measures for the Low-Tech & DIY Nyan Cat, item LT-DIY-NC-01: a pixel cat on a rainbow, stamped APPROVED.';
const PITCH = 'We build embedded systems with the discipline of a space agency and the headcount of one developer. Low-tech by conviction, over-engineered by principle.';
const WANT_EXHIBIT = { alt: ALT, registry: REGISTRY.en, pitch: PITCH };

// The exhibit as Astro builds it (compressed HTML, scope attributes, the variants' names), read in English.
const cert = (w) => `/_astro/${HOME_CERTIFICATE.name}.Bq3x_Z1kLmN${w}.webp`;
const CERT_IMG = `<img src="${cert(412)}" srcset="${cert(368)} 368w, ${cert(412)} 412w, ${cert(736)} 736w, ${cert(824)} 824w" alt="${ALT.replaceAll('&', '&amp;')}" sizes="(min-width: 1240px) 412px, (min-width: 880px) calc((100vw - 80px) * 5 / 12 - 72px), min(calc(100vw - 104px), 368px)" loading="eager" width="412" height="546" decoding="async" class="certificate" data-astro-cid-j data-home-certificate>`;
const box = (id, { label, value } = REGISTRY.en[id], dd = `<dd class="registry-value" data-astro-cid-j>${value}</dd>`) =>
  `<div class="registry-box registry-${id}" data-astro-cid-j data-registry="${id}"><dt class="registry-label" data-astro-cid-j>${label}</dt> ${dd}</div>`;
const PITCH_DD = `<dd class="pitch" data-astro-cid-j data-home="pitch">${PITCH}</dd>`;
const BOXES = (ids = REGISTRY_BOXES) => ids.map((id) => (id === 'object' ? box(id, REGISTRY.en.object, PITCH_DD) : box(id))).join('');
const CLIPBOARD = (img = CERT_IMG, clip = '<span class="clipboard-clip" aria-hidden="true" data-astro-cid-j data-home-clip></span>') =>
  `<div class="stage" data-astro-cid-j><div class="clipboard" data-astro-cid-j data-home-clipboard>${clip}${img}</div></div>`;
const SLIP = (boxes = BOXES()) => `<dl class="registry" data-astro-cid-j data-home="registry">${boxes}</dl>`;
const EXHIBIT = ({ clipboard = CLIPBOARD(), slip = SLIP() } = {}) => `<div class="exhibit" data-astro-cid-j data-home="exhibit">${clipboard}${slip}</div>`;
const CATALOG = '<section class="block" aria-labelledby="catalog-title" data-astro-cid-b data-block="block"><div class="block-band" data-block="band"><h2 id="catalog-title" class="block-title" data-block="title">Catalog</h2></div><div class="block-body" data-block="body"></div></section>';
const homePage = ({ before = '', exhibit = EXHIBIT(), after = CATALOG } = {}) => page().replace(/<main\b[\s\S]*<\/main>/, `<main class="home" data-astro-cid-j>${before}${exhibit}${after}</main>`);
const exhibitProblems = (html, want = WANT_EXHIBIT) => homeExhibitProblems(html, 'p', want).join('\n');

test('12. the certificate of the home page is the human\'s file, byte for byte: 1089 × 1444, out of src/assets/matiere/; the texts of its registration slip and its alt text are the human\'s, in English and in French (content/site.yml, content/fr/site.yml); the pitch\'s files are the README\'s', async () => {
  assert.equal(createHash('sha256').update(readFileSync(CERTIFICATE_SOURCE)).digest('hex'), CERTIFICATE_SHA256);
  const meta = await sharp(CERTIFICATE_SOURCE).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height], ['png', HOME_CERTIFICATE.width, HOME_CERTIFICATE.height]);
  assert.deepEqual([HOME_CERTIFICATE.width, HOME_CERTIFICATE.height], [1089, 1444]);
  assert.deepEqual(REGISTRY_BOXES, ['item', 'class', 'object', 'medium', 'provenance']);
  for (const lang of SITE_LANGS) {
    const { home } = siteContent(ROOT, lang);
    assert.deepEqual(home.registry, REGISTRY[lang], `home.registry (${lang})`);
    assert.ok(home.certificateAlt.includes('LT-DIY-NC-01') && home.certificateAlt.includes('Nyan Cat'), `home.certificateAlt (${lang}) describes the certificate: ${home.certificateAlt}`);
  }
  assert.equal(siteContent(ROOT, 'en').home.certificateAlt, ALT);
  assert.notEqual(siteContent(ROOT, 'fr').home.certificateAlt, ALT, 'the French alt text is French');
  // The pitch the slip shows is the one of content/home/pitch.md, the README's, unchanged.
  assert.equal(textOf(inlineMarkdown(readMarkdown('home/pitch.md', ROOT))), PITCH);
  // Nothing of the exhibit may tilt: TILTED gains none of its classes (and keeps none of zurp-astro's for it).
  assert.deepEqual(TILTED, ['affiche', 'tape', 'cartel', 'measured-stamp', 'specimen-stamp', 'pinned-slip']);
});

test('13. the exhibit as the site builds it: no problem; a box missing, another order, a label or a value not the reader\'s, the pitch elsewhere, a certificate not on its clipboard, not a WebP of its source, not in its proportions, without its alt text, the exhibit after the catalog or out of <main>: each fails', () => {
  assert.equal(exhibitProblems(homePage()), '');
  // Each box missing, one at a time: the slip's boxes said.
  for (const id of REGISTRY_BOXES) {
    const missing = exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(BOXES(REGISTRY_BOXES.filter((x) => x !== id))) }) }));
    assert.match(missing, new RegExp(`the registration slip's boxes are \\[${REGISTRY_BOXES.filter((x) => x !== id).map((x) => `"${x}"`).join(',')}\\], expected \\["item","class","object","medium","provenance"\\], in that order`), id);
  }
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(BOXES(['class', 'item', 'object', 'medium', 'provenance'])) }) })), /boxes are \["class","item","object","medium","provenance"\]/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(BOXES([...REGISTRY_BOXES, 'item'])) }) })), /boxes are \["item","class","object","medium","provenance","item"\]/);
  // A label, a value: the reader's words.
  assert.match(exhibitProblems(homePage(), { ...WANT_EXHIBIT, registry: REGISTRY.fr }), /the box item is labelled "ITEM", expected "PIÈCE"[\s\S]*the box class says "Memetic propulsion device", expected "Dispositif de propulsion mémétique"/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(BOXES().replace('>MEDIUM<', '><')) }) })), /the box medium is labelled "", expected "MEDIUM"/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(BOXES().replace(/<dd class="registry-value"[^>]*>zUrp[^<]*<\/dd>/, '')) }) })), /the box provenance is not a label \(<dt>\) over its value \(<dd>\)/);
  // The pitch: in the box OBJECT, the reader's.
  assert.match(exhibitProblems(homePage(), { ...WANT_EXHIBIT, pitch: 'Another pitch.' }), /the pitch says "We build[^"]*", expected "Another pitch\."/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ slip: SLIP(BOXES().replace(' data-home="pitch"', '')) }) })), /the value of the box object is not the pitch[\s\S]*0 pitch\(es\)/);
  assert.match(exhibitProblems(homePage({ before: '<p class="pitch" data-home="pitch">Pitch</p>' })), /2 pitch\(es\)/);
  // The certificate.
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD('') }) })), /0 image\(s\) marked data-home-certificate/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(CERT_IMG + CERT_IMG) }) })), /2 image\(s\) marked data-home-certificate/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(undefined, '') }) })), /the clipboard has no clip/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: `${CLIPBOARD('')}${CERT_IMG}` }) })), /the certificate is not on its clipboard/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: '' }) })), /0 clipboard\(s\)/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(), slip: '' }) })), /0 registration slip\(s\)/);
  assert.match(exhibitProblems(homePage({ exhibit: `<div class="exhibit" data-home="exhibit">${SLIP()}${CLIPBOARD()}</div>` })), /the registration slip comes before the certificate's clipboard/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(CERT_IMG.replace(`src="${cert(412)}"`, `src="/_astro/${HOME_CERTIFICATE.name}.Bq3x.png"`)) }) })), /"\/_astro\/nyan-cat-certificate\.Bq3x\.png" is not a WebP re-encoded from nyan-cat-certificate/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(CERT_IMG.replace(`${cert(736)} 736w`, '/_astro/other.Bq3x.webp 736w')) }) })), /"\/_astro\/other\.Bq3x\.webp" is not a WebP re-encoded/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(CERT_IMG.replace('height="546"', 'height="412"')) }) })), /the certificate is 412 × 412, expected the proportions of its source, 1089 × 1444 \(546\.3 high at 412\)/);
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(CERT_IMG.replace(' width="412" height="546"', '')) }) })), /the certificate is \? × \?/);
  assert.equal(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(CERT_IMG.replace('height="546"', 'height="547"')) }) })), '', 'Astro rounds the height to the pixel');
  assert.match(exhibitProblems(homePage({ exhibit: EXHIBIT({ clipboard: CLIPBOARD(CERT_IMG.replace(/ alt="[^"]*"/, ' alt=""')) }) })), /the certificate's alt text is "", expected "Homologation certificate/);
  assert.match(exhibitProblems(homePage(), { ...WANT_EXHIBIT, alt: 'Certificat' }), /the certificate's alt text is "Homologation[^"]*", expected "Certificat"/);
  // Its place: in <main>, before the catalog.
  assert.match(exhibitProblems(homePage({ before: CATALOG, after: '' })), /the exhibit comes after the catalog's block, expected before it/);
  assert.match(exhibitProblems(homePage({ exhibit: '' }).replace('</main>', `</main>${EXHIBIT()}`)), /the exhibit is not in <main>/);
  assert.match(exhibitProblems(homePage({ exhibit: '' })), /0 exhibit\(s\)/);
});

/** The <style> blocks of a source file of src/, as written. */
const stylesOf = (file) => [...readFileSync(join(ROOT, file), 'utf8').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const HOME_CSS = ['src/layouts/V2Layout.astro', 'src/components/v2/Block.astro', 'src/components/v2/PosterTile.astro', 'src/pages/index.astro'].map(stylesOf).join('\n');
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

test('15. no text of the registration slip widens the home page past 320 px (scripts/lib/check-reflow.mjs, textsReflowCheck): the styles of src/ hold, at every width the media queries tell apart; each value breaks inside a word, every column of the exhibit has a minimum of 0 — without one of them, it fails', () => {
  const long = { item: { label: 'ITEM', value: 'LT-DIY-NC-01-Loremipsumdolorsitametconsectetur' }, class: { label: 'CLASS', value: 'Loremipsumdolorsitametconsecteturadipiscing' }, object: { label: 'OBJECT' }, medium: { label: 'MEDIUM', value: 'Ink' }, provenance: { label: 'PROVENANCE', value: 'zUrpEmbeddedcollectiononpermanentloantothereader' } };
  const longPitch = 'Wewouldbuildembeddedsystemswiththedisciplineofaspaceagency, low-tech.';
  const html = homePage({ exhibit: EXHIBIT({ slip: SLIP(REGISTRY_BOXES.map((id) => (id === 'object' ? box(id, long.object, PITCH_DD.replace(PITCH, longPitch)) : box(id, long[id]))).join('')) }) });
  const texts = homeTexts({ registry: long, pitch: longPitch });
  assert.deepEqual(texts, [long.item.value, long.class.value, long.provenance.value, longPitch], 'every value of 8 characters at least, and the pitch');
  const check = (css) => textsReflowCheck(html, css, texts, 'p', 'a text of the registration slip');
  const { problems, texts: read, widths } = check(HOME_CSS);
  assert.deepEqual(problems, []);
  assert.equal(read, 4, 'the three values and the pitch found');
  for (const w of [320, 559, 560, 879, 880]) assert.ok(widths.includes(w), `${w} px read (${widths.join(', ')})`);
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
  fails(drop(HOME_CSS, '.registry-value', 'overflow-wrap: anywhere;'), /« LT-DIY-NC-01-Loremipsum[^»]*» \(<dd\.registry-value>\), a text of the registration slip, does not break inside a word/);
  fails(drop(HOME_CSS, '  .pitch', 'overflow-wrap: anywhere;'), /\(<dd\.pitch\[data-home="pitch"\]>\), a text of the registration slip, does not break inside a word/);
  fails(drop(HOME_CSS, '  .exhibit', 'min-width: 0;'), /<div\.exhibit\[data-home="exhibit"\]>, holding .* is an item of the grid <main\.home>/);
  // A column whose minimum is its content's, with an item of no minimum of its own: from the width it applies at.
  const wide = drop(HOME_CSS.replace('grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);', 'grid-template-columns: 5fr 7fr;'), '  .registry', 'min-width: 0;');
  fails(wide, /<dl\.registry\[data-home="registry"\]>, holding .* is an item of the grid <div\.exhibit\[data-home="exhibit"\]>, which has `grid-template-columns: 5fr 7fr`/);
  assert.match(check(wide).problems.join('\n'), /— at 880, 881( px|,)/, 'from 880 px, where the two columns apply; not under it, where one column of minimum 0 holds it');
  fails(drop(HOME_CSS.replace('grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);', 'grid-template-columns: 1fr 1fr;'), '  .registry-box', 'min-width: 0;'), /<div\.registry-box\.registry-[a-z]+\[data-registry="[a-z]+"\]>, holding .* is an item of the grid <dl\.registry\[data-home="registry"\]>/);
});

test('16. the built home page: its exhibit in each language of the site, the reader\'s words (content/site.yml, content/fr/site.yml, the pitch of content/<lang>/home/pitch.md); every file of the certificate a WebP of its proportions under the ceiling; its CSS crops it by no rule, inks the slip as the human doses it, sets the pitch in vermilion', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const want = (lang) => ({ alt: siteContent(ROOT, lang).home.certificateAlt, registry: siteContent(ROOT, lang).home.registry, pitch: textOf(inlineMarkdown(readMarkdown('home/pitch.md', ROOT, lang))) });
  for (const lang of SITE_LANGS) assert.equal(exhibitProblems(pageInLanguage(html, lang), want(lang)), '', lang);
  // In French, the French words: the labels and values of the human's table, written here by hand.
  const fr = pageInLanguage(html, 'fr');
  for (const words of ['PIÈCE', 'CLASSE', 'OBJET', 'TECHNIQUE', 'Dispositif de propulsion mémétique', 'Encre, rouille et arc-en-ciel sur manille', 'Collection zUrp Embedded, en prêt permanent au lecteur', 'Nous construisons des systèmes embarqués']) assert.ok(fr.includes(words), words);
  assert.ok(!fr.includes('Memetic propulsion device'), 'no English value for the French reader');
  // The certificate's files.
  const img = html.match(/<img\b[^>]*data-home-certificate[^>]*>/)[0];
  const files = [img.match(/\ssrc="([^"]*)"/)[1], ...img.match(/\ssrcset="([^"]*)"/)[1].split(',').map((c) => c.trim().split(/\s+/)[0])];
  assert.ok(files.length >= 3, `the certificate is served at several sizes: ${files.join(', ')}`);
  for (const url of new Set(files)) {
    const size = statSync(join(DIST, url)).size;
    const meta = await sharp(join(DIST, url)).metadata();
    assert.equal(meta.format, 'webp', url);
    assert.ok(size <= MAX_BYTES, `dist${url}: ${size} bytes > ${MAX_BYTES}`);
    assert.ok(Math.abs(meta.height - (meta.width * 1444) / 1089) <= 1, `dist${url}: ${meta.width} × ${meta.height}, not 1089:1444`);
    t.diagnostic(`dist${url}: ${meta.width} × ${meta.height}, ${size} bytes`);
  }
  // The original is not served.
  assert.ok(!readdirSync(join(DIST, '_astro')).some((f) => f.startsWith(`${HOME_CERTIFICATE.name}.`) && f.endsWith('.png')), 'no PNG of the certificate in dist/');
  const css = [...readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, '_astro', f), 'utf8')), ...[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])].join('\n');
  assert.equal(certificateCss(css), '');
  assert.equal(pitchProblems(css, 'p').join('\n'), '');
});

test('17. scripts/check-dist.mjs fails when a box of the registration slip is missing, when the French reader is given an English label, when the certificate is cropped, or when a value of the slip stops breaking', { skip: !built && 'no dist/: run the build first' }, () => {
  const copy = mkdtempSync(join(tmpdir(), 'zurp-dist-'));
  try {
    cpSync(DIST, copy, { recursive: true });
    const run = () => spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-dist.mjs'), copy], { cwd: ROOT, encoding: 'utf8' });
    const index = join(copy, 'index.html');
    const html = readFileSync(index, 'utf8');
    // The box ITEM taken out.
    const noItem = html.replace(/<div class="registry-box registry-item"[^>]*>[\s\S]*?<\/dd>\s*<\/div>/, '');
    assert.notEqual(noItem, html, 'the box ITEM found');
    writeFileSync(index, noItem);
    let r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes('dist/index.html: the registration slip\'s boxes are ["class","object","medium","provenance"], expected ["item","class","object","medium","provenance"], in that order (read in en)'), r.stderr);
    assert.ok(r.stderr.includes('(read in fr)'), r.stderr);
    // The French label of the box CLASS taken out: the French reader reads CLASS.
    const english = html.replace(/<span class="lang-version" lang="fr" data-lang-off>CLASSE<\/span>/, '');
    assert.notEqual(english, html, 'the French label CLASSE found');
    writeFileSync(index, english);
    r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes('the box class is labelled "CLASS", expected "CLASSE" (read in fr)'), r.stderr);
    writeFileSync(index, html);
    // The certificate cropped, then a value that no longer breaks: in the stylesheet that styles it.
    const sheets = readdirSync(join(copy, '_astro')).filter((f) => f.endsWith('.css')).map((f) => join(copy, '_astro', f));
    const file = [...sheets, index].find((f) => /\.certificate\[data-astro-cid-[\w-]+\]\{/.test(readFileSync(f, 'utf8')));
    assert.ok(file, 'the certificate\'s rule found in the built CSS');
    const sheet = readFileSync(file, 'utf8');
    writeFileSync(file, sheet.replace(/(\.certificate\[data-astro-cid-[\w-]+\]\{)/, '$1object-fit:cover;'));
    r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(/the certificate \(`\.certificate`\) has object-fit: cover/.test(r.stderr), r.stderr);
    const unbroken = sheet.replace(/(\.registry-value\[data-astro-cid-[\w-]+\]\{[^}]*?)overflow-wrap:anywhere;?/, '$1');
    assert.notEqual(unbroken, sheet, 'the values\' overflow-wrap found');
    writeFileSync(file, unbroken);
    r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(/\(<dd\.registry-value>\), a text of the registration slip, does not break inside a word/.test(r.stderr), r.stderr);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});
