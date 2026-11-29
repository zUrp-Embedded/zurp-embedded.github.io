// The tests of the zUrp Embedded badge (ticket #15): the home page's visible title
// (scripts/lib/check-home.mjs, run by scripts/check-dist.mjs on dist/index.html) and the source of
// the README footer's plate, /brand/zurp-plate.webp. Run with `npm test`. Tests 3 to 5 read the
// dist/ the build wrote (the `## Test` sequence of CLAUDE.md builds first): without dist/, they are
// skipped and say so.
//
// The page below is written as Astro builds it (compressed HTML, the variants' names
// `<source>.<hash>_<hash>.webp`); the site's name is written here so that a test fails when the
// check stops reading it, not when someone edits a word.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import { HOME_BADGE, homeBadgeProblems } from '../scripts/lib/check-home.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const BADGE_SOURCE = join(ROOT, 'src', 'assets', 'brand', `${HOME_BADGE}.png`);
const MAX_BYTES = 600 * 1024; // scripts/check-dist.mjs
const PLATE_WIDTH = 800; // BRAND_PLATE_WIDTH, src/lib/brand-images.ts
const NAME = 'zUrp Embedded';

const v = (w) => `/_astro/${HOME_BADGE}.Ab1x_Z2qwe${w}.webp`;
const IMG = `<img src="${v(1520)}" srcset="${v(380)} 380w, ${v(760)} 760w, ${v(1140)} 1140w, ${v(1520)} 1520w" alt="zUrp Embedded" sizes="760px" data-home-badge loading="eager" fetchpriority="high" width="1520" height="508" decoding="async">`;
const H1 = `<h1 class="badge" data-astro-cid-j7pv25f6>${IMG}</h1>`;
const page = ({ h1 = H1, before = '', after = '' } = {}) =>
  `<!DOCTYPE html><html lang="en"><body><header data-shell="header"></header>${before}<div class="hero"><div class="z2-container">${h1}<p class="pitch">Pitch</p></div></div>` +
  `<main class="z2-container"><h2 id="catalog-title">Catalog</h2></main>${after}</body></html>`;
const problems = (html, name = NAME) => homeBadgeProblems(html, 'p', { name }).join('\n');

test('1. the home page as the site builds it: no problem', () => {
  assert.equal(problems(page()), '');
});

test('2. a hidden title, a title without the badge, another image, another alt text, a title under <main>: each fails', () => {
  assert.match(problems(page({ h1: `<h1 class="z2-sr-only">${NAME}</h1>` })), /hidden \(class z2-sr-only\)[\s\S]*0 image/);
  assert.match(problems(page({ h1: H1.replace('class="badge"', 'class="badge z2-sr-only"') })), /hidden \(class z2-sr-only\)/);
  assert.match(problems(page({ h1: H1.replace('<h1 ', '<h1 hidden ') })), /hidden attribute/);
  assert.match(problems(page({ h1: H1.replace('<h1 ', '<h1 aria-hidden="true" ') })), /aria-hidden/);
  assert.match(problems(page({ h1: '' })), /0 <h1>/);
  assert.match(problems(page({ after: '<h1>Again</h1>' })), /2 <h1>/);
  assert.match(problems(page({ h1: H1.replace(' data-home-badge', '') })), /0 marked data-home-badge/);
  assert.match(problems(page({ h1: H1.replace('</h1>', '<img src="/x.webp" alt=""></h1>') })), /2 image\(s\)/);
  assert.match(problems(page({ h1: H1.replace('alt="zUrp Embedded"', 'alt="zUrp Embedded logo"') })), /alt text is "zUrp Embedded logo", expected the site's name "zUrp Embedded"/);
  assert.match(problems(page(), 'zUrp Astronomics'), /expected the site's name "zUrp Astronomics"/);
  assert.match(problems(page({ h1: H1.replaceAll(`${HOME_BADGE}.`, 'old-logo.') })), /not a WebP re-encoded from zurp-embedded-badge/);
  assert.match(problems(page({ h1: H1.replace(`${v(760)} 760w`, '/_astro/zurp-embedded-badge.Ab1x.png 760w') })), /zurp-embedded-badge\.Ab1x\.png" is not a WebP/);
  assert.match(problems(page({ h1: H1.replace(`src="${v(1520)}"`, 'src="/_astro/other.Ab1x.webp"') })), /"\/_astro\/other\.Ab1x\.webp" is not a WebP/);
  const moved = page({ h1: '' }).replace('<main class="z2-container">', `<main class="z2-container">${H1}`);
  assert.match(problems(moved), /comes after <main>/);
});

const built = existsSync(join(DIST, 'index.html'));

test('3. the built home page shows the badge as its title, every variant under the ceiling', { skip: !built && 'no dist/: run the build first' }, (t) => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  assert.equal(problems(html), '');
  const srcset = html.match(/<img\b[^>]*data-home-badge[^>]*>/)[0].match(/srcset="([^"]*)"/)[1];
  const files = srcset.split(',').map((c) => c.trim().split(/\s+/)[0]);
  assert.ok(files.length >= 2, `the badge is served at several sizes: ${srcset}`);
  for (const url of files) {
    const size = statSync(join(DIST, url)).size;
    assert.ok(size <= MAX_BYTES, `dist${url}: ${size} bytes > ${MAX_BYTES}`);
    t.diagnostic(`dist${url}: ${size} bytes`);
  }
});

test('4. /brand/zurp-plate.webp is the badge, 800 px wide, its proportions kept, under the ceiling', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  const source = await sharp(BADGE_SOURCE).metadata();
  const bytes = readFileSync(join(DIST, 'brand', 'zurp-plate.webp'));
  const plate = await sharp(bytes).metadata();
  assert.equal(plate.format, 'webp');
  assert.equal(plate.width, PLATE_WIDTH);
  assert.equal(plate.height, Math.round((PLATE_WIDTH * source.height) / source.width), `${plate.width} × ${plate.height}, source ${source.width} × ${source.height}`);
  assert.ok(bytes.length <= MAX_BYTES, `${bytes.length} bytes > ${MAX_BYTES}`);
  // The badge's pixels, not another image's: the plate is the badge scaled to 800 px, give or take
  // the WebP encoding. The same badge mirrored is the yardstick of « another image » of the same colours.
  const raw = (image) => image.removeAlpha().raw().toBuffer();
  const gap = (a, b) => a.reduce((sum, x, i) => sum + Math.abs(x - b[i]), 0) / a.length;
  const [got, want, mirrored] = await Promise.all([
    raw(sharp(bytes)),
    raw(sharp(BADGE_SOURCE).resize({ width: plate.width, height: plate.height, fit: 'fill' })),
    raw(sharp(BADGE_SOURCE).resize({ width: plate.width, height: plate.height, fit: 'fill' }).flop()),
  ]);
  const [same, other] = [gap(got, want), gap(got, mirrored)];
  t.diagnostic(`dist/brand/zurp-plate.webp: ${plate.width} × ${plate.height}, ${bytes.length} bytes; mean gap per channel to the badge ${same.toFixed(2)}, to the badge mirrored ${other.toFixed(2)}`);
  assert.ok(same < 6 && same * 4 < other, `the plate differs from the badge by ${same.toFixed(2)} per channel on average (from the badge mirrored: ${other.toFixed(2)})`);
});

test('5. scripts/check-dist.mjs fails when the home page hides its title again', { skip: !built && 'no dist/: run the build first' }, () => {
  const copy = mkdtempSync(join(tmpdir(), 'zurp-dist-'));
  try {
    cpSync(DIST, copy, { recursive: true });
    const run = () => spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-dist.mjs'), copy], { cwd: ROOT, encoding: 'utf8' });
    const whole = run();
    assert.equal(whole.status, 0, `the copy of dist/ passes as it is:\n${whole.stderr}`);
    const index = join(copy, 'index.html');
    writeFileSync(index, readFileSync(index, 'utf8').replace(/<h1 class="/, '<h1 class="z2-sr-only '));
    const cut = run();
    assert.equal(cut.status, 1, cut.stdout);
    assert.ok(cut.stderr.includes('the <h1> is hidden (class z2-sr-only)'), cut.stderr);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});
