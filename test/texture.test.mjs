// The tests of the tiles of the matter as dist/ serves them (ticket #28, scripts/lib/check-texture.mjs,
// src/lib/shell-textures.mjs): each repeatable tile keeps its grain and shows no seam where it repeats;
// and the ring of the plate on the brown, measured on the lightest pixel of the rusty tile served
// (scripts/lib/check-a11y.mjs, brownRingProblems). Run with `npm test`; scripts/check-dist.mjs runs
// the same checks on the real dist/. Tests 3 to 5 read the dist/ the build wrote (the `## Test`
// sequence of CLAUDE.md builds first): without dist/, they are skipped and say so. Test 5's one pass on
// an altered copy of dist/ also proves the guards of the pages' fonts wired (test/fonts.test.mjs), and
// that a product page is read with the stylesheets it links (the home page: test/home.test.mjs).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import { GRAIN_KEPT, SEAM_MAX, lightestPixel, tileMeasure, tileProblems } from '../scripts/lib/check-texture.mjs';
import { RING_CONTRAST, brownRingProblems, contrast } from '../scripts/lib/check-a11y.mjs';
import { SHELL_TEXTURES, texturePath, textureSource } from '../src/lib/shell-textures.mjs';
import { assertRefused, stylesheetLinks } from './support/altered-dist.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const TILES = SHELL_TEXTURES.filter((t) => t.tile).map((t) => t.id);

/** The raw pixels of an image (a file or a buffer). */
const pixels = async (input) => {
  const { data, info } = await sharp(input).raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels };
};

/** A grey test image whose pixel (x, y) is `f(x, y)`. */
const image = (width, height, f) => {
  const data = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.fill(f(x, y), (y * width + x) * 3, (y * width + x) * 3 + 3);
  return { data, width, height, channels: 3 };
};
/** A fixed grain: a pseudo-random level, the same at every run. */
const noise = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 7;

test('1. the measure: the gap of neighbouring columns (rows) inside the tile, the gap at its seam, their ratio', () => {
  assert.deepEqual([SEAM_MAX, GRAIN_KEPT], [2, 0.7]);
  // A ramp across: a gap of 1 inside, of width − 1 at the seam (the last column meets the first).
  const ramp = tileMeasure(image(10, 4, (x) => x));
  assert.deepEqual([ramp.grain, ramp.columns.seam, ramp.columns.ratio].map((n) => Math.round(n * 1e9) / 1e9), [1, 9, 9]);
  assert.equal(ramp.rows.inside, 0, 'nothing changes down a column');
  // A grain that wraps: its seam no rougher than its inside.
  const grain = tileMeasure(image(64, 64, (x, y) => 120 + noise(x % 64, y % 64)));
  assert.ok(grain.columns.ratio < 1.5 && grain.rows.ratio < 1.5, `${grain.columns.ratio} / ${grain.rows.ratio}`);
  // The same grain stepped at the right edge: a seam.
  const stepped = image(64, 64, (x, y) => 120 + noise(x, y) + (x > 55 ? 12 : 0));
  assert.match(tileProblems(tileMeasure(stepped), grain, 't').join('\n'), /t: its seam in columns is \d+\.\d\d times its grain/);
  // The grain smoothed away.
  const flat = tileMeasure(image(64, 64, (x, y) => 120 + (noise(x, y) > 5 ? 1 : 0)));
  assert.match(tileProblems(flat, grain, 't').join('\n'), /its grain is 0\.\d\d, \d+\.\d\d % of its source's \d\.\d\d, expected at least 70 %/);
  assert.equal(tileProblems(grain, grain, 't').join('\n'), '');
  // The lightest pixel by its relative luminance.
  const img = image(3, 1, (x) => [10, 200, 90][x]);
  assert.deepEqual(lightestPixel(img), [200, 200, 200]);
});

test('2. the encoding the brief measured, WebP at quality 80, shows the seam and loses the grain: the guard sees it', async (t) => {
  for (const id of TILES) {
    const source = join(ROOT, textureSource(id));
    const lossy = await sharp(source).webp({ quality: 80 }).toBuffer();
    const [m, src] = await Promise.all([pixels(lossy), pixels(source)]).then((images) => images.map(tileMeasure));
    const problems = tileProblems(m, src, id).join('\n');
    t.diagnostic(`${id} at quality 80: R ${m.columns.ratio.toFixed(2)}/${m.rows.ratio.toFixed(2)}, G ${m.grain.toFixed(2)} for ${src.grain.toFixed(2)}`);
    assert.match(problems, /its seam in columns is/, id);
    assert.match(problems, /its grain is/, id);
  }
});

const built = existsSync(join(DIST, 'index.html'));

test('3. the tiles dist/ serves: papier-creme, brun-rouille, papier-carte — their seam at most twice their grain, their grain at least 70 % of their source\'s', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  assert.deepEqual(TILES, ['brun-rouille', 'papier-creme', 'papier-carte']);
  for (const id of TILES) {
    const [m, src] = (await Promise.all([pixels(join(DIST, texturePath(id))), pixels(join(ROOT, textureSource(id)))])).map(tileMeasure);
    t.diagnostic(`dist/${texturePath(id)}: R ${m.columns.ratio.toFixed(2)}/${m.rows.ratio.toFixed(2)} (source ${src.columns.ratio.toFixed(2)}/${src.rows.ratio.toFixed(2)}), G ${m.grain.toFixed(2)} (source ${src.grain.toFixed(2)})`);
    assert.ok(m.columns.ratio <= SEAM_MAX && m.rows.ratio <= SEAM_MAX, `${id}: R ${m.columns.ratio} / ${m.rows.ratio}`);
    assert.ok(m.grain >= GRAIN_KEPT * src.grain, `${id}: G ${m.grain} for ${src.grain}`);
    assert.equal(tileProblems(m, src, id).join('\n'), '');
  }
});

/** The CSS the home page is served with: dist/_astro/*.css and its own <style>. */
const servedCss = (dist) => {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const sheets = readdirSync(join(dist, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(dist, '_astro', f), 'utf8'));
  return [...sheets, ...[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])].join('\n');
};

test('4. the plate\'s ring on the brown, read in the CSS served: at least 3:1 on the lightest pixel of the rusty tile served; the mustard alone fails', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  const [r, g, b] = lightestPixel(await pixels(join(DIST, texturePath('brun-rouille'))));
  const ground = { r, g, b };
  const css = servedCss(DIST);
  const cream = { r: 0xef, g: 0xe6, b: 0xd0 };
  const mustard = { r: 0xd2, g: 0x9a, b: 0x2c };
  t.diagnostic(`the lightest pixel of dist/texture/brun-rouille.webp: ${r}, ${g}, ${b}; cream ${contrast(cream, ground).toFixed(2)}:1, mustard ${contrast(mustard, ground).toFixed(2)}:1`);
  assert.ok(contrast(cream, ground) >= RING_CONTRAST);
  assert.ok(contrast(mustard, ground) < RING_CONTRAST);
  assert.match(css, /\.shell-home:focus-visible\{[^}]*outline:2px solid var\(--cream\)/, 'the plate\'s ring as the build writes it');
  assert.equal(brownRingProblems(css, ground, 'dist').join('\n'), '');
  // The ring of before: the mustard alone.
  const before = css.replace(/(\.shell-home:focus-visible\{[^}]*outline:2px solid )var\(--cream\)/, '$1var(--mustard)');
  assert.match(brownRingProblems(before, ground, 'dist').join('\n'), /`\.shell-home:focus-visible`'s ring \(var\(--mustard\)\) is 2\.\d\d:1 on the lightest pixel of the rusty tile/);
});

test('5. scripts/check-dist.mjs fails when a tile is served at quality 80 again, or when the plate\'s ring turns mustard; and when a page goes back to Google Fonts, no longer links its fonts, or a font is missing; and when the not-found page is missing; and when the line of the build in the footer cannot be selected, or the whole stamp is a link; and when a product page does not link one of its stylesheets, or links the home page\'s for its own; and on a stylesheet no page links', { skip: !built && 'no dist/: run the build first' }, async () => {
  await assertRefused([
    {
      what: 'the cream paper at quality 80',
      alter: async (copy) => writeFileSync(copy.path(texturePath('papier-creme')), await sharp(join(ROOT, textureSource('papier-creme'))).webp({ quality: 80 }).toBuffer()),
      said: ['dist/texture/papier-creme.webp: its seam in columns is', 'dist/texture/papier-creme.webp: its grain is'],
    },
    {
      what: "the plate's ring in mustard",
      alter: (copy) => copy.editCss(/\.shell-home:focus-visible\{/, (css) => css.replace(/(\.shell-home:focus-visible\{[^}]*outline:2px solid )var\(--cream\)/, '$1var(--mustard)')),
      said: [/`\.shell-home:focus-visible`'s ring \(var\(--mustard\)\) is 2\.\d\d:1/],
    },
    // The footer's stamp (ticket #204): the line of the build is text to be selected.
    {
      what: 'the line of the build that cannot be selected',
      alter: (copy) => copy.editCss(/\.shell-stamp-line\[/, (css) => `${css}.shell-stamp-line{user-select:none}`),
      said: ["dist/index.html: `.shell-stamp-line` takes from the line of the build, in the footer's stamp, its selection (user-select: none)"],
    },
    {
      what: 'the whole stamp a link again',
      alter: (copy) => copy.edit('kraken/index.html', (html) => html.replace(/<div( class="shell-stamp"[\s\S]*?)<\/div>/, '<a href="/zurp-o-matic/"$1</a>')),
      said: ['dist/kraken/index.html: the footer\'s stamp is a link ("/zurp-o-matic/"), expected none'],
    },
    // The fonts of the pages (scripts/lib/check-fonts.mjs, check-charte.mjs fontRequestProblems).
    {
      what: 'the link to Google Fonts back on a page',
      alter: (copy) => copy.edit('kraken/index.html', (html) => html.replace('<title>', '<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&amp;display=swap" rel="stylesheet"><title>')),
      said: ['dist/kraken/index.html: a <link rel="stylesheet"> goes to another host, https://fonts.googleapis.com/css2?family=Archivo'],
    },
    {
      what: 'a stylesheet that imports from another host',
      alter: (copy) => copy.editCss(/@font-face/, (css) => `@import "https://example.org/a.css";${css}`),
      said: [/dist\/_astro\/[^ ]+\.css: its CSS loads https:\/\/example\.org\/a\.css from another host/],
    },
    {
      what: 'a page that links no stylesheet, the fonts still in dist/',
      alter: (copy) => copy.edit('golem/index.html', (html) => html.replace(/<link\b[^>]*\brel="stylesheet"[^>]*>/g, '')),
      said: ['dist/golem/index.html: loads no font'],
    },
    // A page is read with the stylesheets it links, not with all those of dist/ (ticket #242).
    {
      what: 'a product page without its own stylesheet, still in dist/',
      alter: (copy) => copy.edit('gremlin/index.html', (html) => html.replace(stylesheetLinks().product, '')),
      said: ['dist/gremlin/index.html: `.head` has no display, expected flex'],
    },
    {
      what: 'a product page without the shared stylesheet, still in dist/',
      alter: (copy) => copy.edit('mirage/index.html', (html) => html.replace(stylesheetLinks().shared, '')),
      said: ["dist/mirage/index.html: the page's ground (`html`) is null, expected cream #efe6d0", 'dist/mirage/index.html: loads no font'],
    },
    {
      what: "a product page with the home page's stylesheet in place of its own",
      alter: (copy) => copy.edit('basilisk/index.html', (html) => html.replace(stylesheetLinks().product, stylesheetLinks().home)),
      said: ['dist/basilisk/index.html: `.head` has no display, expected flex'],
    },
    // Each stylesheet of dist/ is still read for itself, with the exceptions gone with the former home page.
    {
      what: 'a stylesheet no page links, which tilts a poster and hatches in translucent brown',
      alter: (copy) =>
        writeFileSync(copy.path('_astro/orphan.css'), '.affiche{transform:rotate(-1.5deg)}.state-out-of-scope{background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--brown) 16%,transparent) 0 3px,transparent 3px 7px)}'),
      said: ['dist/_astro/orphan.css: `.affiche` tilts (transform: rotate(-1.5deg))', 'dist/_astro/orphan.css: `.state-out-of-scope` has the colour color-mix(in srgb,var(--brown) 16%,transparent)'],
    },
    {
      what: 'a font missing from dist/',
      alter: (copy) => {
        const font = readdirSync(copy.path('_astro')).find((f) => f.startsWith('ibm-plex-sans-variable-greek.'));
        assert.ok(font, 'the Greek of IBM Plex Sans in dist/_astro/');
        rmSync(copy.path(join('_astro', font)));
      },
      said: [/the font \/_astro\/ibm-plex-sans-variable-greek\.[^ ]+\.woff2 is not a file of dist\//],
    },
    // The not-found page (scripts/lib/check-not-found.mjs); one byte off: test/placeholders.test.mjs, test 5.
    {
      what: 'the not-found page missing from dist/',
      alter: (copy) => rmSync(copy.path('404.html')),
      said: ['missing page: dist/404.html, the not-found page the three sites share'],
    },
  ]);
});
