// The tests of the blocks and of the home page's matter (ticket #28): the guard of a block — the paper
// card capped by the brown wavy band carrying its title (scripts/lib/check-block.mjs,
// src/components/v2/Block.astro) —, the spread of the ink at the human's dosage, and the pitch in
// vermilion (scripts/lib/check-home.mjs). Run with `npm test`; scripts/check-dist.mjs runs the same
// checks on the real dist/. Tests 6, 7 and 9 read the dist/ the build wrote (the `## Test` sequence of
// CLAUDE.md builds first): without dist/, they are skipped and say so. Test 8 reads the band's source
// with sharp, as the texture route does.
//
// The page and the CSS below are written as Astro builds them (compressed HTML, scope attributes,
// minified CSS); the styles of the sources (src/) are read as well, so that a test fails when a
// source loses a rule.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { BAND_EDGE, BLOCK_TEXTURES, INK, NO_INK, PRODUCT_INK, bandEdgeProblems, blockPageProblems, blockStyleProblems, inkProblems, lastRows, referenceStyleProblems, spreadOf } from '../scripts/lib/check-block.mjs';
import { pitchProblems } from '../scripts/lib/check-home.mjs';
import { pageInLanguage } from '../scripts/lib/check-languages.mjs';
import { fill, siteContent } from '../src/lib/content.mjs';
import { productPageTexts, referenceParts } from '../src/lib/sheet-page.mjs';
import { SITE_LANGS } from '../src/lib/languages.mjs';
import { SHELL_TEXTURES, servedSize, texturePath, textureSource } from '../src/lib/shell-textures.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
/** The <style> blocks of a source file of src/, as written. */
const styles = (file) => [...readFileSync(resolve(ROOT, file), 'utf8').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const SOURCE_CSS = ['src/layouts/V2Layout.astro', 'src/components/v2/SiteHeader.astro', 'src/components/v2/Block.astro', 'src/components/v2/PosterTile.astro', 'src/pages/index.astro'].map(styles).join('\n');

// --- The page ----------------------------------------------------------------------------------------

const BAND = '<div class="block-band" data-astro-cid-b data-block="band"><h2 id="catalog-title" class="block-title" data-astro-cid-b data-block="title">Catalog</h2></div>';
const BODY = '<div class="block-body" data-astro-cid-b data-block="body"><div class="shelves" data-astro-cid-j><section class="shelf" aria-labelledby="shelf-libraries"><h3 id="shelf-libraries" class="shelf-title">Libraries</h3></section></div></div>';
const block = ({ band = BAND, body = BODY, open = '<section class="block" aria-labelledby="catalog-title" data-astro-cid-b data-block="block">' } = {}) => `${open}${band}${body}</section>`;
const EXHIBIT = '<div class="exhibit" data-astro-cid-j data-home="exhibit"><dl class="registry" data-astro-cid-j data-home="registry"><div class="registry-box registry-object" data-astro-cid-j data-registry="object"><dt class="registry-label" data-astro-cid-j>OBJECT</dt><dd class="pitch" data-astro-cid-j data-home="pitch">Pitch</dd></div></dl></div>';
const page = (blocks = block()) => `<!DOCTYPE html><html lang="en"><body><header data-shell="header"></header><main class="home" data-astro-cid-j>${EXHIBIT}${blocks}</main></body></html>`;
const pageProblems = (html, titles = ['Catalog']) => blockPageProblems(html, 'p', { titles }).join('\n');

test('1. the block on the page: its band first, its <h2> title in its band, its body; named by its title', () => {
  assert.equal(pageProblems(page()), '');
  assert.equal(pageProblems(page(block({ band: BAND.replace('</h2>', '</h2><span class="block-ref" data-block="ref">LIBCOADD / SECT. 1</span>') }))), '', 'a reference in the band');
  assert.equal(blockPageProblems(page(''), 'p').join('\n'), '', 'a page without a block (a product page) has nothing to say');
  // The title out of the band: after it, in the body.
  const out = block({ band: '<div class="block-band" data-block="band"></div><h2 id="catalog-title" class="block-title" data-block="title">Catalog</h2>' });
  assert.match(pageProblems(page(out)), /block 1: its title "Catalog" is not in its band/);
  const inBody = block({ band: '<div class="block-band" data-block="band"></div>', body: BODY.replace('<div class="shelves"', '<h2 id="catalog-title" data-block="title">Catalog</h2><div class="shelves"') });
  assert.match(pageProblems(page(inBody)), /is not in its band/);
  // No band, the band not first, two bands.
  assert.match(pageProblems(page(block({ band: '<h2 id="catalog-title" data-block="title">Catalog</h2>' }))), /0 band\(s\) \[data-block="band"\], expected 1/);
  assert.match(pageProblems(page(block({ band: `<p>Intro</p>${BAND}` }))), /its band is not its first element/);
  assert.match(pageProblems(page(block({ band: `${BAND}<div data-block="band"></div>` }))), /2 band\(s\)/);
  // The title: one, an <h2>, with text; the block named by it.
  assert.match(pageProblems(page(block({ band: BAND.replace(/<h2([^>]*)>Catalog<\/h2>/, '<h3$1>Catalog</h3>') }))), /its title is a <h3>, expected an <h2>/);
  assert.match(pageProblems(page(block({ band: BAND.replace(' data-block="title"', '') }))), /0 title\(s\)/);
  assert.match(pageProblems(page(block({ open: '<section class="block" data-block="block">' }))), /not named by its title \(aria-labelledby null, its title's id "catalog-title"\)/);
  assert.match(pageProblems(page(block({ body: '' }))), /0 body\(ies\)/);
  // The home page's blocks and their titles, in order.
  assert.match(pageProblems(page(''), ['Catalog']), /its blocks are titled \[\], expected \["Catalog"\]/);
  assert.match(pageProblems(page(block({ band: BAND.replace('>Catalog<', '>Products<') }))), /titled \["Products"\], expected \["Catalog"\]/);
  assert.match(pageProblems(page(block() + block())), /titled \["Catalog","Catalog"\]/);
});

// --- The styles ----------------------------------------------------------------------------------------

const CSS =
  ':root{--cream:#efe6d0;--paper:#f4ecd8;--manila:#e3c98f;--ink:#2b1a0e;--brown:#4a2e1b;--vermilion:#a33d0a}' +
  '.block[data-astro-cid-b]{position:relative;isolation:isolate;min-width:0;border-radius:10px}' +
  '.block[data-astro-cid-b]:before{content:"";position:absolute;inset:0;z-index:-2;border-radius:inherit;background-color:var(--paper);background-image:url(/texture/papier-carte.webp);border:1.5px solid var(--brown)}' +
  '.block-band[data-astro-cid-b]{position:relative;isolation:isolate;display:flex;padding:10px 22px 15px;color:var(--cream)}' +
  '.block-band[data-astro-cid-b]:before{content:"";position:absolute;inset:0;z-index:-1;border-style:solid;border-color:transparent;border-width:5px 16px 9px 16px;border-image-source:url(/texture/bandeau.webp);border-image-slice:10 30 15 30 fill;border-image-width:5px 16px 9px 16px;border-image-repeat:round stretch}' +
  '.block-title[data-astro-cid-b]{margin:0;font-family:var(--font-display);font-stretch:112%;font-weight:800;font-size:19px;text-transform:uppercase;color:var(--cream);text-shadow:0 0 .5px currentColor,1px 1px 0 var(--ink)}' +
  '.block-ref[data-astro-cid-b]{margin-left:auto;font-family:var(--font-mono);color:var(--manila);text-shadow:0 0 .25px}' +
  '.block-body[data-astro-cid-b]{display:grid;gap:16px;padding:18px 22px 22px}' +
  '.home[data-astro-cid-j]{display:grid;gap:22px;max-width:1240px}' +
  '.pitch[data-astro-cid-j]{max-width:40ch;font-family:var(--font-display);font-stretch:112%;font-weight:800;font-size:clamp(22px,2.6vw,30px);line-height:1.15;color:var(--vermilion)}' +
  '.shelf-title[data-astro-cid-j]{font-family:var(--font-display);font-stretch:112%;font-weight:800;font-size:16px;color:var(--ink);text-shadow:0 0 .25px}' +
  '.tile[data-astro-cid-t]{display:grid;gap:8px;color:var(--ink);text-decoration:none}' +
  '.tile-name[data-astro-cid-t]{display:block;font-family:var(--font-display);font-stretch:125%;font-size:24px;font-weight:900;color:var(--ink);text-shadow:0 0 .45px;mix-blend-mode:multiply}' +
  '.tile-tagline[data-astro-cid-t]{display:block;font-size:15px;color:var(--ink-softer)}' +
  '.registry-label[data-astro-cid-j]{position:relative;color:var(--cream);font-family:var(--font-display);font-weight:800;font-size:12px;text-shadow:0 0 .25px currentColor}' +
  '.registry-value[data-astro-cid-j]{font-family:var(--font-mono);font-size:14px;color:var(--ink-soft)}' +
  '.shell-full .shell-title{background-image:url(/texture/usure-lettres.webp);filter:drop-shadow(0 0 .8px var(--cream)) drop-shadow(2px 2px 0 var(--ink))}';
const blockCss = (css) => blockStyleProblems(css, 'p').join('\n');
const without = (from, to = '') => {
  assert.ok(CSS.includes(from), `the CSS of the test holds ${from}`);
  return CSS.replace(from, to);
};

test('2. the CSS of a block: the band drawn with its asset, filled, its middle repeated; the card on the paper under its tile, its brown edge, its corners; the title cream, the reference manila', () => {
  assert.equal(blockCss(CSS), '');
  assert.equal(blockCss(SOURCE_CSS), '', 'the styles of src/ as written');
  assert.deepEqual(BLOCK_TEXTURES, { band: '/texture/bandeau.webp', card: '/texture/papier-carte.webp' });
  // A band without its asset: none, another image, a gradient.
  assert.match(blockCss(without('border-image-source:url(/texture/bandeau.webp);')), /the band of a block \(`\.block-band::before` border-image\) is null, expected the band's asset \/texture\/bandeau\.webp/);
  assert.match(blockCss(without('url(/texture/bandeau.webp)', 'url(/texture/cadre-use.webp)')), /is "url\(\/texture\/cadre-use\.webp\)", expected the band's asset/);
  assert.match(blockCss(CSS + '.block-band:before{border-image-source:linear-gradient(var(--brown),var(--brown))}'), /expected the band's asset/, 'a later rule');
  assert.equal(blockCss(without('border-image-source:url(/texture/bandeau.webp);border-image-slice:10 30 15 30 fill;border-image-width:5px 16px 9px 16px;border-image-repeat:round stretch', 'border-image:url(/texture/bandeau.webp) 10 30 15 30 fill/5px 16px 9px 16px round stretch')), '', 'the shorthand');
  // Its centre not filled; its middle stretched (the wave deformed).
  assert.match(blockCss(without('10 30 15 30 fill', '10 30 15 30')), /border-image-slice\) is "10 30 15 30", expected its centre filled/);
  assert.match(blockCss(without('border-image-repeat:round stretch', 'border-image-repeat:stretch')), /border-image-repeat\) is "stretch", expected its middle repeated across/);
  assert.match(blockCss(without(';border-image-repeat:round stretch', '')), /border-image-repeat\) is null/);
  // A card without its texture, its paper, its edge; its corners.
  assert.match(blockCss(without('background-image:url(/texture/papier-carte.webp);')), /the card of a block \(`\.block::before` background-image\) is null, expected its texture \/texture\/papier-carte\.webp/);
  assert.match(blockCss(without('background-color:var(--paper);', 'background-color:var(--cream);')), /\(`\.block::before` background-color\) is "#efe6d0", expected the paper #f4ecd8/);
  assert.match(blockCss(without('border:1.5px solid var(--brown)')), /\(`\.block::before` border\) is null, expected its edge, 1\.5px solid brown/);
  assert.match(blockCss(without('border:1.5px solid var(--brown)', 'border:1.5px solid var(--orange)')), /border\) is "1\.5px solid var\(--orange\)"/);
  assert.match(blockCss(without('border:1.5px solid var(--brown)', 'border:3px solid var(--brown)')), /border\) is "3px solid var\(--brown\)"/);
  assert.equal(blockCss(without('border:1.5px solid var(--brown)', 'border-width:1.5px;border-style:solid;border-color:#4a2e1b')), '', 'the longhands, the brown written out');
  assert.match(blockCss(without('min-width:0;border-radius:10px', 'min-width:0;border-radius:0')), /the corners of a block \(`\.block` border-radius\) are "0", expected 10px/);
  // The title and the reference.
  assert.match(blockCss(without('text-transform:uppercase;color:var(--cream)', 'text-transform:uppercase;color:var(--ink)')), /`\.block-title` is "var\(--ink\)", expected cream/);
  assert.match(blockCss(without('color:var(--manila)', 'color:var(--cream)')), /`\.block-ref` is "var\(--cream\)", expected manila/);
});

const ink = (css, title = true) => inkProblems(css, 'p', { title }).join('\n');

test('3. the spread of the ink at the human\'s dosage: the band\'s title 0.5 px, a tile\'s name 0.45 px, a shelf\'s title, the reference and the registration slip\'s labels 0.25 px, the full header\'s title its 0.8 px drop-shadow; none on the pitch, the slip\'s values nor the taglines', () => {
  assert.deepEqual(INK, { '.block-title': 0.5, '.block-ref': 0.25, '.shelf-title': 0.25, '.tile-name': 0.45, '.registry-label': 0.25 });
  assert.deepEqual(NO_INK, ['.pitch', '.tile-tagline', '.registry-value']);
  assert.equal(ink(CSS), '');
  assert.equal(ink(SOURCE_CSS), '', 'the styles of src/ as written');
  // The layer read in any order, its colour currentColor.
  assert.equal(spreadOf('1px 1px 0 var(--ink),0 0 .5px currentcolor'), 0.5);
  assert.equal(spreadOf('currentColor 0 0 0.45px'), 0.45);
  assert.equal(spreadOf('0 0 .25px'), 0.25, 'currentColor dropped by the minifier: the default colour of a shadow');
  assert.equal(spreadOf('0 0 .5px,1px 1px 0 var(--ink)'), 0.5);
  assert.equal(spreadOf('0 0 .5px var(--ink)'), null);
  assert.equal(spreadOf('1px 0 .5px currentColor'), null);
  assert.equal(spreadOf('none'), null);
  // Each radius: missing, or another dose.
  assert.match(ink(without('text-shadow:0 0 .5px currentColor,1px 1px 0 var(--ink)', 'text-shadow:1px 1px 0 var(--ink)')), /`\.block-title` spreads its ink not at all \(text-shadow "1px 1px 0 var\(--ink\)"\), expected a layer 0 0 0\.5px currentColor/);
  assert.match(ink(without('0 0 .5px currentColor', '0 0 1px currentColor')), /`\.block-title` spreads its ink 1px/);
  assert.match(ink(without('0 0 .45px', '0 0 .5px')), /`\.tile-name` spreads its ink 0\.5px .* expected a layer 0 0 0\.45px/);
  assert.match(ink(without(';text-shadow:0 0 .25px}.tile[', '}.tile[')), /`\.shelf-title` spreads its ink not at all/);
  assert.match(ink(without('color:var(--manila);text-shadow:0 0 .25px', 'color:var(--manila)')), /`\.block-ref` spreads its ink not at all/);
  assert.match(ink(without(';text-shadow:0 0 .25px currentColor}', '}')), /`\.registry-label` spreads its ink not at all/);
  // Running text: none, under any media query.
  assert.match(ink(CSS + '.pitch[data-astro-cid-j]{text-shadow:0 0 .3px}'), /`\.pitch` spreads the ink of running text/);
  assert.match(ink(CSS + '.registry-value[data-astro-cid-j]{text-shadow:0 0 .25px}'), /`\.registry-value` spreads the ink of running text/);
  assert.match(ink(CSS + '@media (max-width:640px){.tile .tile-tagline[data-astro-cid-t]{text-shadow:0 0 .25px currentColor}}'), /`\.tile \.tile-tagline` spreads the ink of running text/);
  assert.equal(ink(CSS + '.pitch[data-astro-cid-j]{text-shadow:1px 1px 0 var(--ink)}'), '', 'an offset print is not a spread');
  // The full header's title: its drop-shadow of 0.8 px, first; not read on a page without it.
  assert.match(ink(without('drop-shadow(0 0 .8px var(--cream)) ')), /the full header's title \(`\.shell-full \.shell-title` filter "drop-shadow\(2px 2px 0 var\(--ink\)\)"\) spreads its ink not at all, expected a first layer drop-shadow\(0 0 0\.8px …\)/);
  assert.match(ink(without('0 0 .8px', '0 0 1.5px')), /spreads its ink 1\.5px/);
  assert.equal(ink(without('drop-shadow(0 0 .8px var(--cream)) '), false), '');
});

const pitch = (css) => pitchProblems(css, 'p').join('\n');

test('4. the pitch in vermilion, and nothing else, whatever the media query', () => {
  assert.equal(pitch(CSS), '');
  assert.equal(pitch(SOURCE_CSS), '', 'the styles of src/ as written');
  assert.equal(pitch(without('color:var(--vermilion)', 'color:#a33d0a')), '', 'the vermilion written out');
  // The mock-up's orange, the old grey.
  assert.match(pitch(without('color:var(--vermilion)', 'color:var(--orange)')), /the pitch \(`\.pitch`\) is var\(--orange\), expected vermilion \(var\(--vermilion\), #a33d0a\)/);
  assert.match(pitch(without('color:var(--vermilion)', 'color:var(--ink-softer)')), /is var\(--ink-softer\), expected vermilion/);
  assert.match(pitch(without(';color:var(--vermilion)')), /no rule gives the pitch \(`\.pitch`\) its colour/);
  assert.match(pitch(CSS + '@media (max-width:640px){.pitch[data-astro-cid-j]{color:var(--orange)}}'), /the pitch \(`\.pitch` @media \(max-width:640px\)\) is var\(--orange\)/);
  assert.match(pitch(CSS + '.home .pitch:hover{color:var(--ink)}'), /`\.home \.pitch:hover`\) is var\(--ink\)/);
});

test('5. the sources: the home page lays its catalog in a block, the pitch in <main> in the box OBJECT of the registration slip, before the block, the tiles on their grid', () => {
  const index = readFileSync(join(ROOT, 'src/pages/index.astro'), 'utf8');
  assert.match(index, /<Block id="catalog-title" title=\{texts\.catalogTitle\}>/);
  assert.match(index, /catalogTitle: siteContent\(undefined, lang\)\.home\.catalogTitle/, 'its title, `site.home.catalogTitle`, in each language of the site');
  assert.ok(index.indexOf('<main') < index.indexOf('class="pitch"') && index.indexOf('class="pitch"') < index.indexOf('<Block '), 'the pitch in <main>, before the block');
  const slip = index.indexOf('<dl class="registry" data-home="registry">');
  assert.ok(slip > index.indexOf('<main') && slip < index.indexOf('class="pitch"') && index.indexOf('class="pitch"') < index.indexOf('</dl>'), 'the pitch in the registration slip');
  assert.match(index, /id === 'object' \? \(\s*<dd class="pitch" data-home="pitch">/, 'the pitch, the value of the box OBJECT');
  assert.match(styles('src/pages/index.astro'), /grid-template-columns: repeat\(auto-fill, minmax\(280px, 1fr\)\);\s*gap: 18px;/);
  const tile = styles('src/components/v2/PosterTile.astro');
  assert.match(tile, /\.tile-poster \{[^}]*border: 1\.5px solid var\(--brown\);[^}]*border-radius: 6px;/);
  assert.doesNotMatch(tile, /object-fit: cover/, 'the whole poster, never cropped');
  assert.doesNotMatch(tile, /:hover[^{]*\{[^}]*transform/, 'still under the pointer');
});

const built = existsSync(join(DIST, 'index.html'));

test('6. the built home page: its catalog in a block, its CSS drawing the block, the ink and the pitch as the sources say', { skip: !built && 'no dist/: run the build first' }, () => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const sheets = readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, '_astro', f), 'utf8'));
  const css = [...sheets, ...[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])].join('\n');
  // As each reader reads it: its block titled in their language (content/site.yml, content/fr/site.yml).
  for (const lang of SITE_LANGS) assert.equal(pageProblems(pageInLanguage(html, lang), [siteContent(ROOT, lang).home.catalogTitle]), '', lang);
  assert.equal(blockCss(css), '');
  assert.equal(ink(css), '');
  assert.equal(pitch(css), '');
  for (const url of Object.values(BLOCK_TEXTURES)) assert.ok(existsSync(join(DIST, url)), `dist${url}`);
});

test('7. scripts/check-dist.mjs fails when the band loses its asset, the title leaves the band, or the pitch turns orange', { skip: !built && 'no dist/: run the build first' }, () => {
  const copy = mkdtempSync(join(tmpdir(), 'zurp-dist-'));
  try {
    cpSync(DIST, copy, { recursive: true });
    const run = () => spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-dist.mjs'), copy], { cwd: ROOT, encoding: 'utf8' });
    const index = join(copy, 'index.html');
    const html = readFileSync(index, 'utf8');
    const sheets = readdirSync(join(copy, '_astro')).filter((f) => f.endsWith('.css')).map((f) => join(copy, '_astro', f));
    const inSheets = (needle) => [...sheets, index].find((f) => readFileSync(f, 'utf8').includes(needle));
    // The band without its asset.
    const bandFile = inSheets('url(/texture/bandeau.webp)');
    assert.ok(bandFile, 'the band asset is named in the built CSS');
    const bandCss = readFileSync(bandFile, 'utf8');
    writeFileSync(bandFile, bandCss.replaceAll('url(/texture/bandeau.webp)', 'none'));
    let r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes("expected the band's asset /texture/bandeau.webp"), r.stderr);
    writeFileSync(bandFile, bandCss);
    // The title out of the band.
    const moved = html.replace(/(<div class="block-band"[^>]*>)\s*(<h2[^>]*>[\s\S]*?<\/h2>)/, '$2$1');
    assert.notEqual(moved, html, 'the title found in the band');
    writeFileSync(index, moved);
    r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(/its band is not its first element|is not in its band/.test(r.stderr), r.stderr);
    writeFileSync(index, html);
    // The pitch in the mock-up's orange.
    const pitchFile = inSheets('.pitch[');
    const pitchCss = readFileSync(pitchFile, 'utf8');
    const orange = pitchCss.replace(/(\.pitch\[[^\]]*\]\{[^}]*color:)var\(--vermilion\)/, '$1var(--orange)');
    assert.notEqual(orange, pitchCss, 'the pitch rule found in the built CSS');
    writeFileSync(pitchFile, orange);
    r = run();
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes('is var(--orange), expected vermilion'), r.stderr);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

// --- The band's lower edge (src/lib/shell-textures.mjs, THE BAND'S CROP) ------------------------------

/** The raw pixels of a sharp image: { data, width, height, channels }. */
const raw = async (image) => {
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels };
};

test('8. the band ends on its cream edge: its last rows cream (blue at least 180) as it is served, cropped from the source; the source itself, which ends on the beige-orange rim, fails the same measure', async () => {
  const { default: sharp } = await import('sharp');
  const band = SHELL_TEXTURES.find((t) => `/${texturePath(t.id)}` === BLOCK_TEXTURES.band);
  assert.ok(band, 'the band is a texture of the matter');
  const file = join(ROOT, textureSource(band.id));
  const meta = await sharp(file).metadata();
  assert.deepEqual([meta.width, meta.height], [1063, 84], 'the human\'s source, untouched (its sha256: test/shell.test.mjs)');
  // The exception is the band's alone, and declared: the other textures are served at their size.
  for (const t of SHELL_TEXTURES) {
    if (t.id === band.id) continue;
    assert.deepEqual(servedSize(t.id, { width: 10, height: 10 }), { width: 10, height: 10 }, t.id);
  }
  const size = servedSize(band.id, meta);
  assert.deepEqual(size, { width: 1063, height: 80 }, 'rows 0 to 79: the rim (rows 81 to 83) and the row over it left out');

  // The source: its last rows are the rim — the measure fails on each.
  const source = await raw(sharp(file));
  const rim = lastRows(source);
  assert.deepEqual(rim.map((x) => x.row), [81, 82, 83]);
  for (const x of rim) assert.ok(x.b < BAND_EDGE.blue, `row ${x.row} of the source: blue ${x.b.toFixed(1)}`);
  const failing = bandEdgeProblems(source, 'bandeau.png');
  assert.equal(failing.length, 3, failing.join('\n'));
  assert.match(failing.join('\n'), /row 83 of the band is \(\d+,\d+,\d+\), blue 1[01]\d\.\d under 180: the band ends on the beige-orange rim/);

  // The crop, as src/pages/texture/[id].webp.ts serves it (the same extract, the same WebP options).
  const served = await raw(sharp(await sharp(file).extract({ left: 0, top: 0, ...size }).webp(band.webp).toBuffer()));
  assert.deepEqual([served.width, served.height], [1063, 80]);
  assert.equal(bandEdgeProblems(served, 'bandeau.webp').join('\n'), '');
  for (const x of lastRows(served)) assert.ok(x.b >= BAND_EDGE.blue, `row ${x.row} served: blue ${x.b.toFixed(1)}`);

  // A band without opaque pixels at its foot, or with a grey edge, is said.
  const grey = { data: new Uint8Array(4 * 3 * 4).fill(150), width: 4, height: 3, channels: 4 };
  assert.match(bandEdgeProblems(grey, 'g').join('\n'), /row 0 of the band is \(150,150,150\), blue 150\.0 under 180/);
  const clear = { data: new Uint8Array(4 * 3 * 4), width: 4, height: 3, channels: 4 };
  assert.match(bandEdgeProblems(clear, 'c').join('\n'), /row 2 of the band has no opaque pixel/);
});

test('9. dist/ serves the band cropped, ending on its cream edge; scripts/check-dist.mjs fails when the band is served whole again', { skip: !built && 'no dist/: run the build first' }, async () => {
  const { default: sharp } = await import('sharp');
  const served = await raw(sharp(join(DIST, BLOCK_TEXTURES.band)));
  assert.deepEqual([served.width, served.height], [1063, 80]);
  assert.equal(bandEdgeProblems(served, 'dist/texture/bandeau.webp').join('\n'), '');
  const copy = mkdtempSync(join(tmpdir(), 'zurp-dist-'));
  try {
    cpSync(DIST, copy, { recursive: true });
    const band = SHELL_TEXTURES.find((t) => `/${texturePath(t.id)}` === BLOCK_TEXTURES.band);
    writeFileSync(join(copy, BLOCK_TEXTURES.band), await sharp(join(ROOT, textureSource(band.id))).webp(band.webp).toBuffer());
    const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-dist.mjs'), copy], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(r.status, 1, r.stdout);
    assert.ok(r.stderr.includes('dist/texture/bandeau.webp is 1063 × 84, expected 1063 × 80, the declared crop of src/assets/matiere/bandeau.png'), r.stderr);
    assert.ok(r.stderr.includes('row 83 of the band is'), r.stderr);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

/** The repository link in the reference (ticket #115), as Block.astro writes it, minified. */
const LINK = '.block-ref-link[data-astro-cid-b]{color:var(--manila);text-decoration:none;text-transform:uppercase;text-shadow:0 0 .25px currentColor}.block-ref-link[data-astro-cid-b]:hover{color:var(--manila);text-decoration:underline}';

// 10 -----------------------------------------------------------------------------------------------
test('10. the product\'s name and the repository link in the reference of a block (tickets #109, #115): cut from the reference of content/ in each language of the site, the parts end to end the reference itself, the link its text and its arrow, no « SECT. »; the name set apart in Block.astro, in the reference\'s mono and manila and ink, larger or bolder, on its baseline, the rest 12 px in 500 — each off fails', () => {
  // The cut, in each language of the site: the words of content/, nothing written in the code.
  for (const lang of SITE_LANGS) {
    const texts = siteContent(ROOT, lang).product;
    const template = texts.section.reference;
    const link = { href: 'https://github.com/zUrp-Embedded/zurp-o-matic', text: texts.repoLink, arrow: texts.newTabArrow };
    for (const n of [1, 6]) {
      const parts = referenceParts(template, { product: 'ZURP-O-MATIC', n }, link);
      assert.equal(parts.before + parts.name + parts.after + `${parts.link.text} ${parts.link.arrow}` + parts.end, fill(template, { product: 'ZURP-O-MATIC', n, repo: `${link.text} ${link.arrow}` }), `${lang}: the parts end to end are the reference`);
      assert.equal(parts.name, 'ZURP-O-MATIC', `${lang}: the name set apart`);
      assert.deepEqual(parts.link, link, `${lang}: the repository link after the name`);
      assert.doesNotMatch(fill(template, { product: 'ZURP-O-MATIC', n, repo: '' }), /SECT|\d/, `${lang}: neither « SECT. » nor the number (ticket #115)`);
    }
    assert.deepEqual([texts.repoLink, texts.newTabArrow], lang === 'fr' ? ['Dossier GitHub', '↗'] : ['File on GitHub', '↗'], `${lang}: the link's words`);
  }
  const link = { href: 'https://github.com/o/gremlin', text: 'File on GitHub', arrow: '↗' };
  assert.deepEqual(referenceParts('{{product}} / {{repo}}', { product: 'GREMLIN', n: 2 }, link), { before: '', name: 'GREMLIN', after: ' / ', link, end: '' });
  assert.deepEqual(referenceParts('({{ product }}) {{ repo }}.', { product: 'GREMLIN', n: 2 }, link), { before: '(', name: 'GREMLIN', after: ') ', link, end: '.' });
  assert.deepEqual(referenceParts('{{product}} / {{repo}}', { product: 'GREMLIN', n: 2 }), { before: '', name: 'GREMLIN', after: ' / ', link: null, end: '' }, 'no link given: none');
  assert.deepEqual(referenceParts('{{product}} / SECT. {{n}}', { product: 'GREMLIN', n: 2 }, link), { before: '', name: 'GREMLIN', after: ' / SECT. 2', link: null, end: '' }, 'no {{repo}}: no link');
  assert.deepEqual(referenceParts('SECT. {{n}}', { product: 'GREMLIN', n: 2 }, link), { before: 'SECT. 2', name: '', after: '', link: null, end: '' }, 'no name in the template: nothing set apart');
  // The template of content/ writes the name, then the link: else the build fails, named.
  const site = siteContent(ROOT);
  const withReference = (reference) => ({ ...site, product: { ...site.product, section: { ...site.product.section, reference } } });
  assert.doesNotThrow(() => productPageTexts(withReference('{{product}} / {{repo}}')));
  for (const wrong of ['{{product}} / SECT. {{n}}', '{{repo}} / {{product}}', 'SECT. {{n}} / {{repo}}']) {
    assert.throws(() => productPageTexts(withReference(wrong)), /`product\.section\.reference` is .*: it writes \{\{product\}\}, then \{\{repo\}\}/, wrong);
  }
  // The styles: Block.astro as written passes, its ink at the dosage of a product page.
  const block = styles('src/components/v2/Block.astro');
  const style = (css) => referenceStyleProblems(`${CSS}${css}`, 'p').join('\n');
  assert.equal(referenceStyleProblems(block, 'src').join('\n'), '');
  assert.equal(inkProblems(block, 'src', { ink: { '.block-ref': 0.25, '.block-ref-name': 0.25, '.block-ref-link': 0.25 }, none: [] }).join('\n'), '', 'the name and the link inked as the reference');
  assert.equal(PRODUCT_INK['.block-ref-name'], 0.25);
  assert.equal(PRODUCT_INK['.block-ref-link'], 0.25);
  const REF = '.block-ref[data-astro-cid-b]{margin-left:auto;font-family:var(--font-mono);font-size:12px;font-weight:500;line-height:1;color:var(--manila);text-shadow:0 0 .25px}';
  const NAME = '.block-ref-name[data-astro-cid-b]{font-family:var(--font-mono);font-size:14px;font-weight:600;line-height:1;color:var(--manila);text-shadow:0 0 .25px currentColor}' + LINK;
  assert.equal(style(REF + NAME), '');
  assert.equal(style(REF + NAME.replace('font-size:14px;', 'font-size:12px;')), '', 'bolder alone: enough');
  assert.equal(style(REF + NAME.replace('font-weight:600;', 'font-weight:500;')), '', 'larger alone: enough');
  // Not set apart: the reference's size and weight, or no rule; smaller and bolder; another family, colour, a box of its own.
  assert.match(style(REF + NAME.replace('font-size:14px;font-weight:600;', 'font-size:12px;font-weight:500;')), /the name in the reference \(`\.block-ref-name`\) is 12 px in 500, the reference 12 px in 500: expected larger or bolder, and neither smaller nor lighter \(ticket #109\)/);
  assert.match(style(REF), /no rule styles the name in the reference \(`\.block-ref-name`\): it is the reference's size and weight, not set apart/);
  assert.match(style(REF + NAME.replace('font-size:14px;', 'font-size:11px;')), /is 11 px in 600, the reference 12 px in 500: expected larger or bolder, and neither smaller nor lighter/);
  assert.match(style(REF + NAME.replace('font-family:var(--font-mono);', 'font-family:var(--font-display);')), /the name in the reference \(`\.block-ref-name`\) is in "var\(--font-display\)", expected the reference's mono/);
  assert.match(style(REF + NAME.replace('color:var(--manila)', 'color:var(--cream)')), /the name in the reference .* is "var\(--cream\)", expected manila/);
  assert.match(style(REF + NAME.replace('line-height:1;', 'line-height:1;display:block;')), /has display: block: expected an inline box of the reference's line, on its baseline/);
  assert.match(style(REF + NAME.replace('line-height:1;', 'line-height:1;vertical-align:top;')), /has vertical-align: top/);
  // The rest of the reference changed with it: no longer 12 px in 500.
  assert.match(style(REF.replace('font-size:12px;', 'font-size:14px;') + NAME), /the reference of a block \(`\.block-ref`\) is \["14px","500","var\(--font-mono\)"\], expected 12px, 500, var\(--font-mono\): the rest of the reference as « \/ SECT\. n » was/);
  assert.match(style(REF.replace('font-weight:500;', 'font-weight:600;') + NAME), /the reference of a block .* is \["12px","600",/);
  // The ink of the name: none, or another dosage, fails the product page's dosage.
  assert.match(inkProblems(block.replace(/(\.block-ref-name \{[^}]*?)text-shadow: 0 0 0\.25px currentColor;/, '$1'), 'src', { ink: PRODUCT_INK, none: [] }).join('\n'), /`\.block-ref-name` spreads its ink not at all/);
});

// 11 -----------------------------------------------------------------------------------------------
test('11. the repository link in the reference of a block (ticket #115): the look « SECT. n » had — the reference\'s mono, 12 px in 500 —, manila at rest and under the pointer, in capitals, underlined under the pointer only, an inline box, the reference\'s ink; Block.astro passes, each off fails', () => {
  const block = styles('src/components/v2/Block.astro');
  assert.equal(referenceStyleProblems(block, 'src').join('\n'), '');
  const REF = '.block-ref[data-astro-cid-b]{margin-left:auto;font-family:var(--font-mono);font-size:12px;font-weight:500;line-height:1;color:var(--manila);text-shadow:0 0 .25px}';
  const NAME = '.block-ref-name[data-astro-cid-b]{font-family:var(--font-mono);font-size:14px;font-weight:600;line-height:1;color:var(--manila);text-shadow:0 0 .25px currentColor}';
  const style = (link) => referenceStyleProblems(`${CSS}${REF}${NAME}${link}`, 'p').join('\n');
  assert.equal(style(LINK), '');
  assert.equal(style(LINK.replace('color:var(--manila);', 'color:var(--manila);font-family:var(--font-mono);font-size:12px;font-weight:500;')), '', 'the reference\'s look written again: the same');
  // No rule: the links' vermilion and underline.
  assert.match(style(''), /no rule styles the repository link in the reference \(`\.block-ref-link`\): it is the links' vermilion and underline, not the look « SECT\. n » had \(ticket #115\)/);
  // Another look than « SECT. n »: size, weight, family.
  assert.match(style(LINK.replace('color:var(--manila);', 'color:var(--manila);font-size:14px;')), /the repository link in the reference \(`\.block-ref-link`\) is \[14,500,"var\(--font-mono\)"\], expected 12px, 500, var\(--font-mono\): the look « SECT\. n » had/);
  assert.match(style(LINK.replace('color:var(--manila);', 'color:var(--manila);font-weight:600;')), /is \[12,600,/);
  assert.match(style(LINK.replace('color:var(--manila);', 'color:var(--manila);font-family:var(--font-display);')), /is \[12,500,"var\(--font-display\)"\]/);
  // Its colour: manila at rest and under the pointer, never the links' vermilion nor their brown.
  assert.match(style(LINK.replace('{color:var(--manila);text-decoration:none', '{text-decoration:none')), /is null at rest, expected manila/);
  assert.match(style(LINK.replace('{color:var(--manila);text-decoration:none', '{color:var(--vermilion);text-decoration:none')), /is "var\(--vermilion\)" at rest, expected manila/);
  assert.match(style(LINK.replace(':hover{color:var(--manila);', ':hover{color:var(--brown);')), /is "var\(--brown\)" under the pointer \(`\.block-ref-link:hover`\), expected manila/);
  assert.equal(style(LINK.replace(':hover{color:var(--manila);', ':hover{')), '', 'under the pointer, the colour at rest kept');
  // Underlined under the pointer only.
  assert.match(style(LINK.replace('text-decoration:none', 'text-decoration:underline')), /has text-decoration "underline" at rest, expected none: underlined under the pointer only/);
  assert.match(style(LINK.replace('text-decoration:underline}', 'text-decoration:none}')), /has text-decoration "none" under the pointer \(`\.block-ref-link:hover`\), expected underline/);
  // In capitals.
  assert.match(style(LINK.replace('text-transform:uppercase;', '')), /has text-transform null, expected uppercase: in capitals/);
  // An inline box of the reference's line.
  assert.match(style(LINK.replace('text-transform:uppercase;', 'text-transform:uppercase;display:inline-block;')), /the repository link in the reference \(`\.block-ref-link`\) has display: inline-block: expected an inline box of the reference's line/);
  // Its ink: the reference's.
  assert.match(inkProblems(block.replace(/(\.block-ref-link \{[^}]*?)text-shadow: 0 0 0\.25px currentColor;/, '$1'), 'src', { ink: PRODUCT_INK, none: [] }).join('\n'), /`\.block-ref-link` spreads its ink not at all/);
  // The page's own band: Block.astro renders one link per reference, holding the groups of the languages.
  const source = readFileSync(join(ROOT, 'src', 'components', 'v2', 'Block.astro'), 'utf8');
  assert.equal((source.match(/<a class="block-ref-link"/g) ?? []).length, 1);
  assert.match(source, /<a class="block-ref-link" href=\{referenceParts\.link\.href\} target="_blank" rel="noopener" data-block="ref-link"><Lang value=\{referenceParts\.link\.text\} \/> <span aria-hidden="true"><Lang value=\{referenceParts\.link\.arrow\} \/><\/span><\/a>/);
});
