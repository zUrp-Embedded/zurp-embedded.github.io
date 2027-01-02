// The tests of the guard of the charte rév. C, § 10, A11Y-01 and A11Y-02, in the part read without a
// browser (scripts/lib/check-a11y.mjs): the focus ring orange edged with ink on the light grounds, the
// filing tabs never clipped, their band opaque on the paper's texture and every tab on a texture (tickets #96,
// #102), the open tab one with the card shown (ticket #102), the « MEASURED » stamp's text at 4.5:1, the tables with their header
// cells and the « File status » table named — the points of the linbench audit of 2026-11-30 —; and
// every text of the footer, its stamp of zurp-o-matic included, at 4.5:1 in every state (ticket #35).
//
// Run with `npm test`. The CSS below is written as Astro minifies it (scope attributes, no spaces);
// the styles of the sources (src/) are read as well, so that a test fails when a source loses a rule;
// scripts/check-dist.mjs runs the same checks on the real dist/.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { BROWN_FOCUS, FILE_BAND_GROUNDS, bandBodyLightest, bandRingProblems, PILE_STEP, PILL_CONTRAST, PILL_STATES, RING_CONTRAST, STAMP_CONTRAST, brownRingProblems, contrast, fileBandGroundProblems, fileFolderEdgeProblems, fileFolderProblems, filePileProblems, fileTabClipProblems, fileTabJoinProblems, focusRingProblems, footerContrastProblems, grainBounds, langChoiceContrastProblems, pillContrastProblems, shellGroundLightest, shellWordsContrastProblems, stampContrastProblems, stampLineProblems, tableProblems } from '../scripts/lib/check-a11y.mjs';
import { SHELL_MATTER } from '../scripts/lib/check-shell.mjs';
import { PALETTE, parseColour } from '../scripts/lib/check-charte.mjs';
import { cssRules } from '../scripts/lib/check-style.mjs';
import { sourceInPx } from './support/source-css.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/** The <style> blocks of a source file of src/, its breakpoints in px. */
const styles = (file) => [...sourceInPx(file).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const SOURCES = ['src/layouts/V2Layout.astro', 'src/components/v2/SiteHeader.astro', 'src/components/v2/Footer.astro', 'src/components/v2/PosterTile.astro', 'src/components/v2/Block.astro', 'src/pages/index.astro', 'src/pages/[slug]/index.astro', 'src/components/v2/MeasurementsSection.astro', 'src/components/v2/FileStatusSection.astro'];
/** The look of the button of the languages, written inline in the <head> of every page (src/components/v2/LangHead.astro, LOOK). */
const LANG_LOOK = readFileSync(resolve(ROOT, 'src/components/v2/LangHead.astro'), 'utf8').match(/const LOOK = `([\s\S]*?)`;/)[1];
const SITE_CSS = SOURCES.map(styles).join('\n') + LANG_LOOK;
const token = (name) => parseColour(PALETTE[name]);

// The focus rules as the build writes them.
const RING = 'a:focus-visible,button:focus-visible,[data-scroll-frame]:focus-visible{outline:2px solid var(--orange);outline-offset:1px;box-shadow:0 0 0 4px var(--ink)}';
const BROWN = '.shell-home:focus-visible{outline:2px solid var(--cream);outline-offset:4px;box-shadow:none}.shell-foot[data-astro-cid-sz7xmlte] a[data-astro-cid-sz7xmlte]:focus-visible{outline-color:var(--cream);outline-offset:3px;box-shadow:none}';
const focus = (css) => focusRingProblems(css, 'p').join('\n');

test('1. the focus ring of the light grounds: orange, edged with ink beyond it — the sources and the build as they are pass', () => {
  assert.equal(focus(SITE_CSS), '', 'the styles of src/ as written');
  assert.equal(focus(RING + BROWN + '.tile[data-astro-cid-t]:hover,.tile[data-astro-cid-t]:focus-visible{color:var(--ink);border-color:var(--orange)}'), '');
  // The contrasts the ring is chosen for: the orange alone fails 3:1 on the light grounds, the ink passes.
  for (const ground of ['cream', 'paper', 'row', 'manila']) {
    assert.ok(contrast(token('orange'), token(ground)) < 3, `orange on ${ground}`);
    assert.ok(contrast(token('ink'), token(ground)) > 10, `ink on ${ground}`);
  }
  assert.equal(contrast(token('ink'), token('cream')).toFixed(2), '13.45');
  assert.equal(contrast(token('ink'), token('manila')).toFixed(2), '10.36');
});

test('2. the ring that loses its ink edge fails: no shadow, a shadow in another colour, blurred, or under the orange', () => {
  // The ring of before the audit: orange alone, 2.70:1 on the cream.
  assert.match(focus('a:focus-visible,button:focus-visible{outline:2px solid var(--orange);outline-offset:3px}' + BROWN), /`a:focus-visible` lost the ink edge/);
  assert.match(focus('a:focus-visible,button:focus-visible{outline:2px solid var(--orange);outline-offset:3px}' + BROWN), /`button:focus-visible` lost the ink edge/);
  assert.match(focus(RING.replace('var(--ink)', 'var(--brown)') + BROWN), /lost the ink edge/);
  assert.match(focus(RING.replace('0 0 0 4px', '0 0 2px 4px') + BROWN), /lost the ink edge/);
  assert.match(focus(RING + 'a:focus-visible{box-shadow:none}' + BROWN), /`a:focus-visible` lost the ink edge/, 'a later rule drops it');
  // The ink hidden under the orange (offset 1 + width 2 = 3 px): no edge around it.
  assert.match(focus(RING.replace('4px var(--ink)', '3px var(--ink)') + BROWN), /does not reach 1 px beyond its orange ring/);
  assert.match(focus(RING.replace('outline-offset:1px', 'outline-offset:3px') + BROWN), /does not reach 1 px beyond/);
  // The ink written out is the ink.
  assert.equal(focus(RING.replace('var(--ink)', '#2b1a0e') + BROWN), '');
  // The orange stays the identity: another colour, a thinner or a dashed ring fail.
  assert.match(focus(RING.replace('var(--orange)', 'var(--vermilion)') + BROWN), /expected a solid orange ring/);
  assert.match(focus(RING.replace('2px solid', '1px solid') + BROWN), /expected a solid orange ring/);
  assert.match(focus(RING.replace('solid', 'dashed') + BROWN), /expected a solid orange ring/);
  assert.match(focus(BROWN), /no rule draws the focus ring of `a:focus-visible`/);
  // The frames that scroll across (ticket #223): the links and the buttons ringed, not them.
  assert.equal(focus(RING.replace(',[data-scroll-frame]:focus-visible', '') + BROWN), "p: no rule draws the focus ring of `[data-scroll-frame]:focus-visible` (the light grounds': orange, edged with ink)");
  assert.match(focus(RING + '[data-scroll-frame]:focus-visible{outline-offset:-3px}' + BROWN), /`\[data-scroll-frame\]:focus-visible` draws its ring inside the element/);
  // In a @media only, it is not the site's ring.
  assert.match(focus(`@media (min-width:1px){${RING}}` + BROWN), /no rule draws the focus ring/);
});

test('3. no other focus rule redraws the ring; the brown grounds keep theirs, without the ink edge', () => {
  assert.deepEqual(BROWN_FOCUS.map((b) => [b.selector, b.token]), [['.shell-home:focus-visible', 'cream'], ['.shell-foot a:focus-visible', 'cream'], ['.lang-choice:focus-visible', 'cream'], ['.block-ref-link:focus-visible', 'cream']]);
  assert.match(focus(RING + BROWN + '.tile[data-astro-cid-t]:focus-visible{outline:none}'), /`\.tile:focus-visible` redraws the focus ring \(outline: none\)/);
  assert.match(focus(RING + BROWN + '.file-tab[data-astro-cid-x]:focus{box-shadow:0 0 0 2px var(--orange)}'), /`\.file-tab:focus` redraws the focus ring/);
  // The brown grounds: their colour, no shadow.
  assert.match(focus(RING + BROWN.replace('outline:2px solid var(--cream)', 'outline:2px solid var(--orange)')), /`\.shell-home:focus-visible` has the ring colour var\(--orange\), expected var\(--cream\)/);
  // The plate's ring of before ticket #28, the mustard alone: no longer the brown ground's colour.
  assert.match(focus(RING + BROWN.replace('outline:2px solid var(--cream)', 'outline:2px solid var(--mustard)')), /`\.shell-home:focus-visible` has the ring colour var\(--mustard\), expected var\(--cream\)/);
  assert.match(focus(RING + BROWN.replace('outline-color:var(--cream)', 'outline-color:var(--orange)')), /`\.shell-foot a:focus-visible` has the ring colour/);
  assert.match(focus(RING + BROWN.replace('outline-offset:4px;box-shadow:none', 'outline-offset:4px')), /`\.shell-home:focus-visible` does not drop the light grounds' ink edge/);
  assert.match(focus(RING + BROWN.replace('outline-offset:3px;box-shadow:none', 'outline-offset:3px')), /`\.shell-foot a:focus-visible` does not drop/);
  assert.match(focus(RING + BROWN.replace('outline-offset:4px;box-shadow:none', 'outline-offset:4px;box-shadow:0 0 0 7px var(--ink)')), /draws a shadow .* on the brown/);
});

test('3b. the ring of the repository link on the band of a block (ticket #115): the light grounds\' ring in cream, kept edged with ink on both sides, read on that ink at 3:1; without its edge, read on the band\'s body at its lightest — and failing there; the sources as written pass', () => {
  const LINK_RING = '.block-ref-link[data-astro-cid-b]:focus-visible{outline-color:var(--cream)}';
  // The band's body at its lightest, as the build measures the served band (scripts/check-dist.mjs): a speck of the grain.
  const BODY = { r: 204, g: 137, b: 88 };
  const band = (css) => bandRingProblems(css, BODY, 'p').join('\n');
  assert.deepEqual(BROWN_FOCUS.filter((b) => b.ground === 'band').map((b) => [b.selector, b.token, b.edge]), [['.block-ref-link:focus-visible', 'cream', 'ink']]);
  assert.equal(band(SITE_CSS), '', 'the styles of src/ as written');
  assert.equal(band(RING + LINK_RING), '');
  assert.equal(focus(RING + BROWN + LINK_RING), '', 'a brown ground\'s colour, the light grounds\' edge kept');
  // The contrasts: the cream on the ink 13.4:1; on the band's body at its lightest, under 3:1 — the edge carries it.
  assert.ok(contrast(token('cream'), token('ink')) > 13);
  assert.ok(contrast(token('cream'), BODY) < RING_CONTRAST, 'the cream alone on the band\'s lightest speck');
  // Its edge dropped, or not on both its sides: the ring read on the body, failing.
  assert.match(band(RING + LINK_RING.replace('}', ';box-shadow:none}')), /`\.block-ref-link:focus-visible`'s ring \(var\(--cream\)\) is 2\.\d\d:1 on the band's brown body at its lightest #cc8958 \(no ink edge on both its sides: box-shadow "none", outline-offset 1px\), expected at least 3:1/);
  assert.match(band(RING.replace('4px var(--ink)', '3px var(--ink)') + LINK_RING), /on the band's brown body at its lightest/, 'the ink under the ring, not beyond it');
  assert.match(band(RING + LINK_RING.replace('}', ';outline-offset:0}')), /on the band's brown body at its lightest .*outline-offset 0px/, 'the ring against the link\'s box: no ink inside it');
  // Its own edge in another colour: not its edge.
  assert.match(band(RING + LINK_RING.replace('}', ';box-shadow:0 0 0 4px var(--brown)}')), /on the band's brown body at its lightest/);
  assert.match(focus(RING + BROWN + LINK_RING.replace('}', ';box-shadow:0 0 0 4px var(--brown)}')), /`\.block-ref-link:focus-visible` draws a shadow \(0 0 0 4px var\(--brown\)\) on the brown: its ring is cream alone, edged with ink/);
  assert.equal(focus(RING + BROWN + LINK_RING.replace('}', ';box-shadow:0 0 0 4px var(--ink)}')), '', 'its ink edge written again: the same');
  // Another colour, too thin, dashed.
  assert.match(band(RING + LINK_RING.replace('var(--cream)', 'var(--brown-light)')), /ring \(var\(--brown-light\)\) is 2\.26:1 on its ink edge, expected at least 3:1/);
  assert.match(focus(RING + BROWN + LINK_RING.replace('var(--cream)', 'var(--mustard)')), /`\.block-ref-link:focus-visible` has the ring colour var\(--mustard\), expected var\(--cream\)/);
  assert.match(band(RING + LINK_RING.replace('}', ';outline-width:1px}')), /ring is "1px solid", expected a solid ring of at least 2 px/);
  assert.match(band(RING + LINK_RING.replace('}', ';outline-style:dashed}')), /ring is "2px dashed"/);
  // Not on the shell's brown: brownRingProblems leaves it to bandRingProblems.
  assert.equal(brownRingProblems(RING + LINK_RING.replace('var(--cream)', 'var(--brown-light)'), { r: 90, g: 60, b: 40 }, 'p').join('\n'), '');
  // The band's body: the centre of its 9 parts, its torn cream edge and its corners out.
  const W = 8;
  const H = 6;
  const data = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) data.set([40, 25, 15, 255], i * 4);
  const at = (x, y, c) => data.set(c, (y * W + x) * 4);
  at(3, 2, [120, 80, 50, 255]); // a speck of the body
  at(3, 5, [240, 230, 210, 255]); // the torn cream edge, under the slice's bottom
  at(0, 2, [250, 250, 250, 255]); // the left corner
  at(4, 3, [255, 255, 255, 10]); // transparent
  const image = { data, width: W, height: H, channels: 4 };
  assert.deepEqual(bandBodyLightest(image, { top: 1, right: 1, bottom: 2, left: 1 }), { r: 120, g: 80, b: 50 });
  assert.deepEqual(bandBodyLightest(image, { top: 1, right: 1, bottom: 0, left: 1 }), { r: 240, g: 230, b: 210 }, 'the torn edge in: the cream, not the body');
  assert.equal(bandBodyLightest(image, { top: 3, right: 4, bottom: 3, left: 4 }), null, 'an empty centre');
});

// The filing tabs as the build writes them (ticket #29, then #81, #102, #104): edged, their top corners
// rounded, nothing on ::before; in one row that scrolls inside the band, on the paper's texture; the
// closed tabs on the manila drawn back (two papers multiplied over it), standing on the pile; the open
// one on the folder's ground (the manila under the card's tile, multiplied), coming down to the row's
// bottom, its join (its :after) down to the band's, the folder's top.
const CARD_CSS = '.block[data-astro-cid-b]:before{content:"";position:absolute;inset:0;z-index:-2;border-radius:inherit;background-color:var(--paper);background-image:url(/texture/papier-carte.webp);border:1.5px solid var(--brown)}';
const BAND_GROUND = 'background-color:var(--cream);background-image:url(/texture/papier-creme.webp)';
const OPEN_JOIN =
  '.file:not(:has(.file-sheets :target)) .file-tab:first-child:after,.file:has(.file-sheets>:nth-child(1):target,.file-sheets>:nth-child(1) :target) .file-tab:nth-child(1):after{content:"";position:absolute;top:100%;left:-1.5px;right:-1.5px;height:4px;border-left:1.5px solid var(--brown);border-right:1.5px solid var(--brown);background-color:var(--manila);background-image:url(/texture/papier-carte.webp);background-blend-mode:multiply}';
/**
 * The folder (ticket #104): the manila under the card's tile, multiplied, the sheet `--sheet-gap` in
 * from each side; edged all around, its corners rounded 6 px, its top edge slid under the band by its
 * width (ticket #109).
 */
const FOLDER_GROUND = 'background-color:var(--manila);background-image:url(/texture/papier-carte.webp);background-blend-mode:multiply';
const FOLDER_CSS = `.file-sheets[data-astro-cid-x]{margin-top:-1.5px;padding:var(--sheet-gap);border:1.5px solid var(--brown);border-radius:6px;${FOLDER_GROUND}}`;
/** The top of the folder in front drawn by the band, and the page's paper outside its corners (ticket #109), as the build writes them. */
const FOLDER_EDGE = '.file-band[data-astro-cid-x]:before{content:"";border:1.5px solid var(--brown);pointer-events:none;border-bottom:0;border-radius:6px 6px 0 0;height:7.5px;position:absolute;top:calc(100% - 1.5px);left:0;right:0}';
const CORNER_MASK = 'radial-gradient(circle at 6px 4.5px, transparent 5.5px, var(--ink) 6px), radial-gradient(circle at 0 4.5px, transparent 5.5px, var(--ink) 6px)';
const FOLDER_CORNERS = `.file-band[data-astro-cid-x]:after{content:"";z-index:-1;background-color:var(--cream);height:4.5px;-webkit-mask-image:${CORNER_MASK};mask-image:${CORNER_MASK};pointer-events:none;background-image:url(/texture/papier-creme.webp);position:absolute;top:100%;left:0;right:0;-webkit-mask-position:0 0,100% 0;mask-position:0 0,100% 0;-webkit-mask-size:6px 4.5px;mask-size:6px 4.5px;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}`;
/** The closed tabs' and the slices' ground: the manila under two papers, multiplied — a tone back from the folder's. */
const BEHIND = 'background-color:var(--manila);background-image:url(/texture/papier-creme.webp),url(/texture/papier-carte.webp);background-blend-mode:multiply';
/** The palette as the build writes it (src/layouts/V2Layout.astro, `:root`). */
const ROOT_CSS = `:root{${Object.entries(PALETTE).map(([name, value]) => `--${name}:${value}`).join(';')}}`;
/**
 * The folders behind as the build writes them (ticket #111): the slices of depths 2 to 5 over the
 * depth 1 of `.file-slice` (4 px higher at each depth); the depth of the closed tabs — behind the open
 * one by their place, before it one deeper —; each closed tab's join with its folder.
 */
const PILE = '.file-slice[data-file-slice="2"]{left:12px;right:12px;height:9.5px}.file-slice[data-file-slice="3"]{left:14px;right:14px;height:13.5px}.file-slice[data-file-slice="4"]{left:16px;right:16px;height:17.5px}.file-slice[data-file-slice="5"]{left:18px;right:18px;height:21.5px}';
const DEPTHS =
  '.file .file-tab:nth-child(3){margin-bottom:5.5px}.file .file-tab:nth-child(4){margin-bottom:9.5px}.file .file-tab:nth-child(5){margin-bottom:13.5px}.file .file-tab:nth-child(6){margin-bottom:17.5px}' +
  '.file:has(.file-sheets>:nth-child(2)~:target,.file-sheets>:nth-child(2)~* :target) .file-tab:nth-child(2){margin-bottom:5.5px}.file:has(.file-sheets>:nth-child(5)~:target,.file-sheets>:nth-child(5)~* :target) .file-tab:nth-child(5){margin-bottom:17.5px}';
const CLOSED_JOIN = `.file-tab[data-astro-cid-x]:after{content:"";position:absolute;top:100%;left:-1.5px;right:-1.5px;height:1.5px;border-left:1.5px solid var(--brown);border-right:1.5px solid var(--brown);${BEHIND}}`;
const TABS =
  RING +
  ROOT_CSS +
  CARD_CSS +
  'html:has(.file-band){--file-band-h:54px;--sheet-gap:16px;--sheet-band-h:68px}@media (width<=859.98px){html:has(.file-band){--sheet-gap:8px}}' +
  '.sheets[data-astro-cid-x]{display:flex;flex-direction:column;gap:0}' +
  FOLDER_CSS +
  `.file-band[data-astro-cid-x]{position:sticky;top:var(--shell-bar-h,100px);z-index:40;height:var(--file-band-h);display:flex;align-items:stretch;padding:0 6px;${BAND_GROUND}}` +
  FOLDER_EDGE +
  FOLDER_CORNERS +
  `.file-slice[data-astro-cid-x]{position:absolute;z-index:-1;bottom:0;left:10px;right:10px;height:5.5px;border:1.5px solid var(--brown);border-bottom:0;border-radius:6px 6px 0 0;${BEHIND}}` +
  PILE +
  '.file-tabs[data-astro-cid-x]{position:relative;flex:1 1 0;min-width:0;height:100%;display:flex;flex-wrap:nowrap;align-items:flex-end;gap:6px;padding:6px 6px 4px;overflow-x:auto;overflow-y:hidden;scroll-padding-inline:6px;scrollbar-width:none}' +
  `.file-tab[data-astro-cid-x]{position:relative;flex:none;display:block;height:32px;margin-bottom:1.5px;padding:6px 12px;border:1.5px solid var(--brown);border-bottom:0;border-radius:4px 4px 0 0;${BEHIND};color:var(--brown);font-family:var(--font-display);font-stretch:112%;font-weight:800;font-size:14px;text-transform:uppercase;text-decoration:none;white-space:nowrap}` +
  CLOSED_JOIN +
  '.file-tab[data-astro-cid-x]:first-child{margin-left:auto}.file-tab[data-astro-cid-x]:last-child{margin-right:auto}' +
  '.file-tab[data-astro-cid-x]:hover{color:var(--ink);text-decoration:underline}' +
  'html:has(.file-band[data-file-pile="4"]){--file-band-h:55.5px}html:has(.file-band[data-file-pile="5"]){--file-band-h:59.5px}' +
  `@supports selector(:has(*)){${DEPTHS}.file:not(:has(.file-sheets :target)) .file-tab:first-child,.file:has(.file-sheets>:nth-child(1):target,.file-sheets>:nth-child(1) :target) .file-tab:nth-child(1){height:44px;margin-bottom:0;padding-top:4.5px;border-top:3px solid var(--orange);border-bottom:0;${FOLDER_GROUND};color:var(--ink)}${OPEN_JOIN}}`;
const tabs = (css) => fileTabClipProblems(css, 'p').join('\n');

test('4. the filing tabs: never clipped, and in the row that scrolls the ring of every tab in every state lies inside the row — its padding and its scroll padding the ring\'s reach, every tab, the open one too, held in its height', () => {
  assert.equal(tabs(SITE_CSS), '', 'the styles of src/ as written');
  assert.equal(tabs(TABS), '');
  // The tab of before the audit: the link itself clipped, its ring with it.
  assert.match(tabs(TABS + '.file-tab[data-astro-cid-x]{clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 100%,0 100%)}'), /`\.file-tab` clips a filing tab \(clip-path/);
  assert.match(tabs(TABS + '.file-tab[data-astro-cid-x]:focus-visible{clip-path:inset(0)}'), /clips a filing tab/);
  assert.match(tabs(TABS + '@media (max-width:640px){.file-tabs[data-astro-cid-x] .file-tab[data-astro-cid-x]{mask:url(#m)}}'), /clips a filing tab/);
  assert.match(tabs(TABS + '.file-tabs[data-astro-cid-x]{clip-path:inset(0)}'), /clips the row of the filing tabs/);
  assert.match(tabs(TABS + '.file-band[data-astro-cid-x]{-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent)}'), /clips the band of the filing tabs/, 'the fade of the mock-up');
  // The row cut without scrolling, the band cutting it: a ring passes them.
  assert.match(tabs(TABS + '.file-tabs[data-astro-cid-x]{overflow:hidden}'), /cuts the row of the filing tabs without scrolling it \(overflow: hidden\)/);
  assert.match(tabs(TABS.replace('overflow-x:auto;', '')), /`\.file-tabs` has overflow-x null, expected auto or scroll/);
  assert.match(tabs(TABS + '.file-band[data-astro-cid-x]{overflow:hidden}'), /cuts what passes the band of the filing tabs/);
  // The ring cut by the row that scrolls: its padding, its scroll padding, under the ring's reach.
  assert.match(tabs(TABS.replace('padding:6px 6px 4px', 'padding:6px 6px 2px')), /`\.file-tabs` has padding-bottom "6px 6px 2px", under the 4 px the focus ring reaches past a tab: its ring is cut/);
  assert.match(tabs(TABS.replace('padding:6px 6px 4px', 'padding:3px 6px 4px')), /padding-top .* under the 4 px/);
  assert.match(tabs(TABS.replace('padding:6px 6px 4px', 'padding:6px 0 4px')), /padding-right .* under the 4 px[\s\S]*padding-left/);
  assert.match(tabs(TABS + '@media (max-width:640px){.file-tabs[data-astro-cid-x]{padding-left:2px}}'), /has padding-left "2px" \(@media \(max-width:640px\)\), under the 4 px/, 'at every width');
  assert.match(tabs(TABS.replace('scroll-padding-inline:6px;', '')), /has no scroll padding on its left side[\s\S]*right side/);
  assert.match(tabs(TABS.replace('scroll-padding-inline:6px', 'scroll-padding-inline:2px')), /scroll-padding-inline "2px"/);
  // The open tab coming down out of the row, or longer than it: its ring cut.
  assert.match(tabs(TABS.replace('height:44px;margin-bottom:0;', 'height:44px;margin-bottom:-6px;')), /a filing tab \(`\.file:not\(:has\(\.file-sheets :target\)\) \.file-tab:first-child \(@supports selector\(:has\(\*\)\)\)`\) has the margins \[null,"-6px"\]/);
  assert.match(tabs(TABS.replace('height:44px;', 'height:50px;')), /takes 50 px of height, its margins with it, in a row that gives 44 px inside its padding — standing on no slice, on the band of 0 folder\(s\) behind \(--file-band-h "54px"\): it, and its ring, are cut/);
  assert.match(tabs(TABS.replace('height:32px;margin-bottom:1.5px;', 'height:32px;margin-bottom:18px;')), /a filing tab \(`\.file-tab`\) takes 50 px of height, its margins with it, in a row that gives 44 px inside its padding — standing on no slice, on the band of 0 folder\(s\) behind/);
  // The folders behind in a staircase (ticket #111): every depth held on the band of its page — the
  // deepest closed tab on the band of five folders behind, taller; on a band of the common height, or
  // standing higher than its slice, its ring is cut.
  assert.match(tabs(TABS.replace('html:has(.file-band[data-file-pile="5"]){--file-band-h:59.5px}', '')), /a filing tab \(`\.file \.file-tab:nth-child\(6\) \(@supports selector\(:has\(\*\)\)\)`\) takes 49\.5 px of height, its margins with it, in a row that gives 44 px inside its padding — standing on the slice of depth 5, on the band of 5 folder\(s\) behind \(--file-band-h "54px"\): it, and its ring, are cut/, 'the band of before: one height for every page');
  assert.match(tabs(TABS.replace('{--file-band-h:59.5px}', '{--file-band-h:56px}')), /\.file-tab:nth-child\(5\) \(@supports selector\(:has\(\*\)\)\)`\) takes 49\.5 px .* in a row that gives 46 px inside its padding — standing on the slice of depth 5, on the band of 5 folder\(s\) behind \(`html:has\(\.file-band\[data-file-pile="5"\]\)` --file-band-h "56px"\)/, 'the tab before the open one, one depth deeper');
  assert.match(tabs(TABS.replace('.file-tab:nth-child(6){margin-bottom:17.5px}', '.file-tab:nth-child(6){margin-bottom:21.5px}')), /nth-child\(6\) .* takes 53\.5 px of height, its margins with it, in a row that gives 44 px inside its padding — standing on no slice, on the band of 0 folder\(s\) behind/);
  assert.match(tabs(TABS.replace('html:has(.file-band[data-file-pile="4"]){--file-band-h:55.5px}', '')), /a filing tab \(`\.file \.file-tab:nth-child\(5\) \(@supports selector\(:has\(\*\)\)\)`\) takes 45\.5 px of height, its margins with it, in a row that gives 44 px inside its padding — standing on the slice of depth 4, on the band of 4 folder\(s\) behind \(--file-band-h "54px"\): it, and its ring, are cut/, 'ticket #113: the slices 1.5 px higher, the band of four folders behind grows too');
  assert.equal(tabs(TABS.replace('{--file-band-h:59.5px}', '{--file-band-h:64px}')), '', 'a band taller than it needs: every ring held');
  assert.match(tabs(TABS.replace('{--file-band-h:59.5px}', '{--file-band-h:auto}')), /the height of the band of 5 folder\(s\) behind .* cannot be read as a fixed length/);
  assert.match(tabs(TABS + '.file-tab[data-astro-cid-x]:nth-child(2){position:relative;top:8px}'), /is moved \(top: 8px\)/);
  assert.match(tabs(TABS.replace('height:32px;', '')), /a filing tab \(`\.file-tab`\) has no fixed height/);
  assert.match(tabs(TABS.replace('--file-band-h:54px;', '')), /the height of the row of the filing tabs .* is "var\(--file-band-h\)"/);
  // A wider ring needs more room: the reach is read from the ring itself.
  assert.match(tabs(TABS.replace('box-shadow:0 0 0 4px var(--ink)', 'box-shadow:0 0 0 7px var(--ink)')), /under the 7 px the focus ring reaches past a tab/);
  // `clip-path: none` clips nothing; a shape on a pseudo-element does not touch the link's ring; a hover moves nothing.
  assert.equal(tabs(TABS + '.file-tab[data-astro-cid-x]{clip-path:none}'), '');
  assert.equal(tabs(TABS + '.file-tab[data-astro-cid-x]:before{clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 100%,0 100%)}'), '');
  // The sources: the tabs of the mock-up, edged and rounded at their top, never clipped (tickets #29, #102).
  const page = styles('src/pages/[slug]/index.astro');
  assert.match(page, /\.file-tab \{[^}]*border: 1\.5px solid var\(--brown\);[^}]*border-radius: 4px;[^}]*border-bottom-left-radius: 0px;[^}]*font-family: var\(--font-display\);[^}]*font-weight: 800;[^}]*text-transform: uppercase;/);
  assert.doesNotMatch(page.replace(/\.file-arrow[^{},]*::before \{[^}]*\}/g, ''), /clip-path/, 'nothing clipped on the page but the sign of the arrows (ticket #189), a pseudo-element of theirs');
});

const ground = (css) => fileBandGroundProblems(css, 'p').join('\n');

test('4b. the band of the filing tabs and its tabs (tickets #96, #102, #104): the band opaque from its top to its bottom, stuck or not — nothing scrolling under it shows through —, on the paper laid on as a texture over its own colour, nothing else across it; every tab on the manila under paper textures multiplied, never a flat colour, never the tile alone', () => {
  assert.deepEqual({ ...FILE_BAND_GROUNDS }, { '/texture/papier-creme.webp': 'cream', '/texture/papier-carte.webp': 'paper' });
  assert.equal(ground(SITE_CSS), '', 'the styles of src/ as written');
  assert.equal(ground(TABS), '');
  assert.equal(ground(TABS.replace(BAND_GROUND, 'background:var(--cream) url(/texture/papier-creme.webp)')), '', 'the shorthand, read as its layers');
  assert.equal(ground(TABS.replace(BAND_GROUND, 'background-color:var(--paper);background-image:url("/texture/papier-carte.webp")')), '', 'the card\'s paper, quoted');
  // The band made transparent, translucent, faded: what scrolls under it shows through — the texture alone covers nothing.
  assert.match(ground(TABS.replace('background-color:var(--cream);background-image', 'background-color:transparent;background-image')), /\(`\.file-band`\) is not opaque \(the layer url\(\/texture\/papier-creme\.webp\) .* over the background colour transparent\) from 0 to 54 px under its top: expected opaque from its top to its bottom \(54 px\)[\s\S]*lies on "transparent", expected var\(--cream\)/);
  assert.match(ground(TABS.replace(BAND_GROUND, 'background-image:url(/texture/papier-creme.webp)')), /is not opaque .* from 0 to 54 px[\s\S]*lies on null, expected var\(--cream\)/, 'no colour under the texture');
  assert.match(ground(TABS.replace('background-color:var(--cream);', 'background-color:rgba(239,230,208,.8);')), /is not opaque .* from 0 to 54 px/);
  assert.match(ground(TABS + '.file-band[data-astro-cid-x][data-stuck]{opacity:.9}'), /has the opacity \.9: what scrolls under it shows through/);
  assert.equal(ground(TABS + '.file-band[data-astro-cid-x]:hover{opacity:.9}'), '', 'a user\'s state is not the band\'s');
  // A flat colour: the band of before (ticket #102: « le fond des onglets est plat et écrase la texture »).
  assert.match(ground(TABS.replace(BAND_GROUND, 'background-color:var(--paper)')), /\(`\.file-band`\) has no paper texture, a flat colour: expected url\(\/texture\/papier-creme\.webp\) over --cream or url\(\/texture\/papier-carte\.webp\) over --paper/);
  // The dark strip and the edge of ticket #96 back, over the texture: refused, opaque as they are.
  const strip96 = 'background-image:linear-gradient(var(--brown),var(--brown)),linear-gradient(var(--brown),var(--brown)),url(/texture/papier-creme.webp);background-size:100% 1.5px,100% 12px,auto;background-position:left 0 bottom 16px,left 0 bottom 4px,0 0;background-repeat:no-repeat,no-repeat,repeat';
  const back = ground(TABS.replace('background-image:url(/texture/papier-creme.webp)', strip96));
  assert.match(back, /carries the layer linear-gradient\(#4a2e1b,#4a2e1b\): its ground is the paper's texture alone .* no flat colour, no strip, no edge drawn across it/);
  assert.doesNotMatch(back, /not opaque/);
  assert.match(ground(TABS.replace(BAND_GROUND, 'background-image:linear-gradient(var(--paper),var(--paper))')), /carries the layer linear-gradient\(#f4ecd8,#f4ecd8\)[\s\S]*has no paper texture, a flat colour/, 'a flat colour as a gradient');
  // The texture on another paper's colour, or not laid over the whole band.
  assert.match(ground(TABS.replace('background-color:var(--cream);background-image:url(/texture/papier-creme', 'background-color:var(--row);background-image:url(/texture/papier-creme')), /lies on "#e9ddc0", expected var\(--cream\), opaque, its own paper/);
  assert.match(ground(TABS.replace(BAND_GROUND, `${BAND_GROUND};background-repeat:no-repeat`)), /is laid auto, no-repeat: expected the tile at its own size, repeated over the whole band/);
  assert.match(ground(TABS.replace(BAND_GROUND, `${BAND_GROUND};background-size:100% 100%`)), /is laid 100% 100%, repeat/);
  // Stuck, under a media query: every state of the band.
  assert.match(ground(TABS + '.file-band[data-astro-cid-x][data-stuck]{background-image:none}'), /\(`\.file-band\[data-stuck\]`\) has no paper texture, a flat colour/);
  assert.match(ground(TABS + '@media (max-width:640px){.file-band[data-astro-cid-x]{background-color:transparent}}'), /\(`\.file-band \(@media \(max-width:640px\)\)`\) is not opaque/);
  // The tabs: a flat colour, translucent, a gradient — refused, in every state.
  assert.match(ground(TABS.replace(`${BEHIND};color:var(--brown)`, 'background-color:var(--manila);color:var(--brown)')), /a filing tab \(`\.file-tab`\) has the ground "none": expected a paper texture .* over its colour — never a flat colour/);
  assert.match(ground(TABS.replace(`${FOLDER_GROUND};color:var(--ink)`, 'background-color:var(--manila);background-image:none;color:var(--ink)')), /a filing tab \(`\.file:not\(:has\(\.file-sheets :target\)\) \.file-tab:first-child \(@supports selector\(:has\(\*\)\)\)`\) has the ground "none"/, 'the open tab flat');
  assert.match(ground(TABS.replace(`${BEHIND};color:var(--brown)`, `${BEHIND.replace('var(--manila)', 'transparent')};color:var(--brown)`)), /a filing tab \(`\.file-tab`\) lies on "transparent": expected an opaque colour of the palette/);
  assert.match(ground(TABS + '.file-tab[data-astro-cid-x]:nth-child(2){background-image:linear-gradient(var(--row),var(--row))}'), /a filing tab \(`\.file-tab:nth-child\(2\)`\) has the ground "linear-gradient\(#e9ddc0,#e9ddc0\)"/);
  assert.match(ground(TABS + '.file-tab[data-astro-cid-x]:nth-child(2){opacity:.85}'), /a filing tab \(`\.file-tab:nth-child\(2\)`\) has the opacity \.85/);
  assert.equal(ground(TABS + '.file-tab[data-astro-cid-x]:hover{background-image:none}'), '', 'a user\'s state is not the tab\'s');
  // The tabs of manila folders (ticket #104): the tabs of before, on --row and on the card's paper,
  // refused; the papers in a normal blend — the opaque tile alone seen, never the manila — refused.
  assert.match(ground(TABS.replace(`${BEHIND};color:var(--brown)`, `${BEHIND.replace('var(--manila)', 'var(--row)')};color:var(--brown)`)), /a filing tab \(`\.file-tab`\) lies on "#e9ddc0": expected var\(--manila\), the tab of a manila folder \(ticket #104\)/);
  assert.match(ground(TABS.replace(`${FOLDER_GROUND};color:var(--ink)`, 'background-color:var(--paper);background-image:url(/texture/papier-carte.webp);background-blend-mode:normal;color:var(--ink)')), /a filing tab \(`\.file:not.*\) lies on "#f4ecd8": expected var\(--manila\)[\s\S]*a filing tab \(`\.file:not.*\) lays its paper in the blend normal over its colour: expected multiply — the paper's tile is opaque, and alone it hides the manila/, 'the open tab of ticket #102');
  assert.match(ground(TABS.replace(`${BEHIND};color:var(--brown)`, `${BEHIND.replace(';background-blend-mode:multiply', '')};color:var(--brown)`)), /a filing tab \(`\.file-tab`\) lays its paper in a normal blend over its colour: expected multiply/);
  // What cannot be read is said, never passed.
  assert.match(ground(TABS.replace('height:var(--file-band-h);', 'height:auto;')), /has the height "auto": a fixed length is expected/);
  assert.match(ground(TABS.replace(/\.file-band\[data-astro-cid-x\]\{[^}]*\}/, '')), /no rule styles the band of the filing tabs/);
  assert.match(ground(TABS.replace(BAND_GROUND, `${BAND_GROUND};background-position-y:4px`)), /cannot be read \(background-position-y: 4px\)/);
});

const join = (css) => fileTabJoinProblems(css, 'p').join('\n');

test('4c. the open tab one with the folder in front (tickets #102, #104): on the folder\'s ground — the manila under the card\'s tile, multiplied —, its sides the folder\'s edge, its bottom open; its join carries them down to the folder — no gap, no line —, and no closed tab has one', () => {
  assert.equal(join(SITE_CSS), '', 'the styles of src/ as written');
  assert.equal(join(TABS), '');
  assert.equal(join(TABS.replace(/:after/g, '::after')), '', 'the pseudo-element as CSS 3 writes it');
  assert.equal(join(TABS.replace('top:100%;left:-1.5px;right:-1.5px;height:4px;', 'bottom:-4px;left:-1.5px;right:-1.5px;height:4px;')), '', 'laid by its bottom');
  assert.equal(join(TABS.replace(OPEN_JOIN, OPEN_JOIN.replace('height:4px;', 'height:6px;'))), '', 'longer: the row clips it at the folder');
  assert.equal(join(TABS.replace('padding:var(--sheet-gap);', 'padding:30px;')), '', 'the gap around the sheet is inside the folder: the open tab still comes down onto it');
  // A gap: between the band and the folder, under the tab, between the tab and its join.
  assert.match(join(TABS.replace('gap:0}', 'gap:16px}')), /the gap of the sheets \(`\.sheets`\) is 16 px: expected nothing between the band and the folder in front/, 'the 16 px of the drawer');
  assert.match(join(TABS + '.file-sheets[data-astro-cid-x]{margin-top:2px}'), /the folder \(`\.file-sheets`\) has 2 px of margin over it and a top edge of 1\.5 px: expected its top on the band's bottom .* else a line or a gap across, under the open tab/);
  assert.match(join(TABS.replace('padding:0 6px;background', 'padding:0 6px 4px;background')), /has 4 px of padding under the row: a gap the open tab's join cannot cross/);
  assert.match(join(TABS.replace(OPEN_JOIN, OPEN_JOIN.replace('height:4px;', 'height:2px;'))), /comes down 2 px under the tab, the folder is 4 px under it \(its margin 0 px, the row's bottom padding 4 px\): a gap of 2 px between the open tab and the folder/);
  assert.match(join(TABS.replace('height:44px;margin-bottom:0;', 'height:40px;margin-bottom:4px;')), /comes down 4 px under the tab, the folder is 8 px under it \(its margin 4 px/, 'the open tab standing off the row\'s bottom');
  assert.match(join(TABS.replace(OPEN_JOIN, OPEN_JOIN.replace('top:100%;left:-1.5px;', 'top:calc(100% + 2px);left:-1.5px;'))), /starts 2 px under the tab: a gap between the tab and its join/);
  assert.match(join(TABS.replace('height:100%;display:flex;flex-wrap', 'height:40px;display:flex;flex-wrap')), /the row of the filing tabs \(`\.file-tabs`\) has the height "40px": expected the band's/);
  assert.match(join(TABS.replace(OPEN_JOIN, '')), /has no join \(an ::after or a ::before of its own, with a content\): between its bottom and the folder, the row's 4 px and its margin are left open/);
  assert.match(join(TABS.replace(OPEN_JOIN, OPEN_JOIN.replace('content:"";position:absolute;top', 'content:none;position:absolute;top'))), /has no join/);
  // A ground other than the folder's: flat, the card's paper of ticket #102, unblended (the opaque tile alone, no manila).
  assert.match(join(TABS.replace(`${FOLDER_GROUND};color:var(--ink)`, 'background-color:var(--manila);background-image:none;background-blend-mode:multiply;color:var(--ink)')), /the open filing tab .* lies on #e3c98f under none, multiply, expected the folder's ground \(#e3c98f under url\(\/texture\/papier-carte\.webp\), multiply\)/);
  assert.match(join(TABS.replace(`${FOLDER_GROUND};color:var(--ink)`, 'background-color:var(--paper);background-image:url(/texture/papier-carte.webp);background-blend-mode:normal;color:var(--ink)')), /the open filing tab .* lies on #f4ecd8 under url\(\/texture\/papier-carte\.webp\), expected the folder's ground/, 'the open tab of ticket #102, on the card');
  assert.match(join(TABS.replace(`${FOLDER_GROUND};color:var(--ink)`, `${FOLDER_GROUND.replace('multiply', 'normal')};color:var(--ink)`)), /the open filing tab .* lies on #e3c98f under url\(\/texture\/papier-carte\.webp\), expected the folder's ground .*multiply/, 'unblended: the tile alone seen');
  assert.match(join(TABS.replace('border-right:1.5px solid var(--brown);background-color:var(--manila);background-image:url(/texture/papier-carte.webp);background-blend-mode:multiply}', 'border-right:1.5px solid var(--brown);background-color:var(--manila)}')), /the join of the open filing tab .* lies on #e3c98f under url\(\/texture\/papier-creme\.webp\),url\(\/texture\/papier-carte\.webp\), multiply, expected the folder's ground/, 'its paper left to the closed tab\'s join, which it replaces (ticket #111): the folders behind\'s ground');
  assert.match(join(TABS.replace(FOLDER_CSS, FOLDER_CSS.replace('var(--manila)', 'var(--paper)'))), /the open filing tab .* lies on #e3c98f under url\(\/texture\/papier-carte\.webp\), multiply, expected the folder's ground \(#f4ecd8 under/, 'a folder of another ground than its tab');
  assert.match(join(TABS.replace(`${FOLDER_GROUND};color:var(--ink)`, 'background:var(--manila) url(/texture/papier-carte.webp);background-blend-mode:multiply;color:var(--ink)')), /writes its ground with the shorthand `background`/);
  // A line between the tab and the folder, or sides that are not the folder's edge.
  assert.match(join(TABS.replace('border-top:3px solid var(--orange);border-bottom:0;', 'border-top:3px solid var(--orange);border-bottom:1.5px solid var(--brown);')), /draws its bottom border \(1\.5px solid #4a2e1b\): a line between the tab and the folder/);
  assert.match(join(TABS.replace('border-top:3px solid var(--orange);border-bottom:0;', 'border-top:3px solid var(--orange);border-bottom:1.5px solid transparent;')), /comes down 2\.5 px under the tab, the folder is 4 px under it/, 'a transparent bottom border: the join laid from its padding box');
  assert.match(join(TABS.replace(OPEN_JOIN, OPEN_JOIN.replace('border-right:1.5px solid var(--brown);background-color:var(--manila)', 'border-right:1.5px solid var(--brown);border-bottom:1.5px solid var(--brown);background-color:var(--manila)'))), /the join of the open filing tab .* draws its bottom border \(1\.5px solid #4a2e1b\)/);
  assert.match(join(TABS.replace(OPEN_JOIN, OPEN_JOIN.replace('border-left:1.5px solid var(--brown);border-right', 'border-left:0;border-right'))), /the join of the open filing tab .* has the left border none, expected the folder's edge \(1\.5px solid #4a2e1b\)/);
  assert.match(join(TABS.replace(OPEN_JOIN, OPEN_JOIN.replace('left:-1.5px;', 'left:0;'))), /has left "0", expected -1\.5px: its brown sides on the tab's/);
  assert.match(join(TABS.replace(`border-bottom:0;${FOLDER_GROUND}`, `border-bottom:0;border-left-color:var(--orange);${FOLDER_GROUND}`)), /the open filing tab .* has the left border 1\.5px solid #e8641b, expected the folder's edge/);
  // The folder's top edge (ticket #109): slid under the band by its width, the band over it — else it
  // shows across, under the open tab, whose join cannot pass the band's bottom.
  assert.match(join(TABS.replace('{margin-top:-1.5px;padding:var(--sheet-gap)', '{padding:var(--sheet-gap)')), /the folder \(`\.file-sheets`\) has 0 px of margin over it and a top edge of 1\.5 px: expected its top on the band's bottom — no margin, no edge, or its edge slid under the band by a margin of minus its width — else a line or a gap across, under the open tab/, 'the folder\'s top edge drawn under the open tab');
  assert.match(join(TABS.replace('{margin-top:-1.5px;padding:var(--sheet-gap)', '{margin-top:-4px;padding:var(--sheet-gap)')), /has -4 px of margin over it and a top edge of 1\.5 px: .* else the folder runs under the band/);
  assert.equal(join(TABS.replace('{margin-top:-1.5px;padding:var(--sheet-gap);border:1.5px solid var(--brown);', '{padding:var(--sheet-gap);border:1.5px solid var(--brown);border-top:0;')), '', 'no top edge and no margin: the folder of ticket #104');
  // The sheet in its folder (ticket #104): no margin over the block shown, which would take it off
  // its folder — under a media query too, by any of its longhands; none, or zero, passes.
  const BLOCK = '.block[data-astro-cid-b]{position:relative;isolation:isolate;min-width:0;border-radius:10px}';
  assert.equal(join(SITE_CSS + '.block{margin-top:0}'), '', 'the sources, a zero margin');
  assert.equal(join(TABS + BLOCK), '', 'the block as Block.astro writes it');
  assert.equal(join(TABS + '.block[data-astro-cid-b]{margin:0 auto 24px}'), '', 'a margin under it or across, none over it');
  assert.match(join(TABS + BLOCK + '.block[data-astro-cid-b]{margin-top:12px}'), /`\.block` gives the sheet \(`\.block`\) 12 px of margin over it: expected none — the sheet lies in its folder by the folder's padding alone, else it comes off its folder, under the open tab/);
  assert.match(join(SITE_CSS + '.block{margin-top:8px}'), /`\.block` gives the sheet \(`\.block`\) 8 px of margin over it/, 'on the styles of src/');
  assert.match(join(TABS + '.file-sheets[data-astro-cid-x]>.block[data-astro-cid-b]{margin:4px 0 0}'), /`\.file-sheets > \.block` gives the sheet \(`\.block`\) 4 px of margin over it/);
  assert.match(join(TABS + '@media (min-width:640px){.block[data-astro-cid-b]{margin-block-start:-6px}}'), /`\.block` \(@media \(min-width:640px\)\) gives the sheet \(`\.block`\) -6 px of margin over it/);
  assert.match(join(TABS + '.block[data-astro-cid-b]{margin-block:2px 0}'), /gives the sheet \(`\.block`\) 2 px of margin over it/);
  assert.match(join(TABS + '.block[data-astro-cid-b]{margin-top:auto}'), /gives the sheet \(`\.block`\) null px of margin over it/, 'what cannot be read is said');
  assert.equal(join(TABS + '.block-band[data-astro-cid-b]{margin-top:12px}.block[data-astro-cid-b]:before{margin-top:4px}'), '', 'its band and its card are not the sheet');
  assert.match(join(TABS.replace('position:sticky;top:var(--shell-bar-h,100px);z-index:40;', 'position:sticky;top:var(--shell-bar-h,100px);')), /the folder's top edge \(`\.file-sheets`, 1\.5 px\) lies under the band, which has the position "sticky" and the z-index null: expected the band positioned over it/);
  // A closed tab with a join of its own, other than every tab's join with its folder (ticket #111,
  // filePileProblems'): it would be one with the folder in front.
  assert.ok(TABS.includes(CLOSED_JOIN), 'every tab\'s join with its folder, which the open one replaces');
  assert.match(join(TABS + '.file-tab[data-astro-cid-x]:nth-child(2):after{content:"";position:absolute;top:100%;left:0;right:0;height:4px}'), /`\.file-tab:nth-child\(2\):after` draws on a filing tab that is not open: only the open tab is one with the folder in front; a closed tab is a folder behind, its join with its folder the one of every tab \(`\.file-tab::after`\)/);
  assert.match(join(TABS.replace(OPEN_JOIN, OPEN_JOIN.replace('height:4px;', ''))), /the join of the open filing tab .* comes down 1\.5 px under the tab, the folder is 4 px under it .*: a gap of 2\.5 px between the open tab and the folder/, 'the closed tab\'s join left under the open tab: short of the folder');
  assert.equal(join(TABS + '.file-tab[data-astro-cid-x]:hover:after{content:""}'), '', 'a user\'s state is no join');
  // What cannot be read is said.
  assert.match(join(TABS.replace('border-top:3px solid var(--orange)', 'border-top:3px solid var(--brown)')), /no rule opens a filing tab/);
  assert.match(join(TABS.replace(FOLDER_CSS, '')), /the folder \(`\.file-sheets`\) has the ground \[null,null\]/);
  assert.match(join(TABS.replace(OPEN_JOIN, OPEN_JOIN.replace('top:100%;left:-1.5px;', 'top:auto;left:-1.5px;'))), /is laid at top "auto", bottom null, height "4px": its place under the tab cannot be read/);
});

const pile = (css) => filePileProblems(css, 'p').join('\n');

test('4d. the folders behind in a staircase (tickets #102, #104, then #111): each slice on the band\'s bottom, on the closed tabs\' ground — the manila drawn back —, its top edge drawn 4 px over the folder in front at depth 1 and 4 px higher at each depth back, no wider, past the card\'s corners; every closed tab standing on a slice\'s top edge, one with its folder — its join over the slice\'s edge, no line, no gap, short of the nearer folder', () => {
  const CSS = `${TABS}.block[data-astro-cid-b]{position:relative;isolation:isolate;min-width:0;border-radius:10px}`;
  assert.equal(PILE_STEP, 4, 'the human\'s step (2026-12-08)');
  assert.equal(pile(SITE_CSS), '', 'the styles of src/ as written');
  assert.equal(pile(CSS), '');
  assert.equal(pile(CSS.replace(/data-file-slice="(\d)"/g, "data-file-slice='$1'")), '', 'the depths as the source quotes them');
  // The staircase: another step, two folders at one level, the depth 1 off the folder in front, a depth missing.
  assert.match(pile(CSS.replace('{left:14px;right:14px;height:13.5px}', '{left:14px;right:14px;height:14.5px}')), /the slice 3 of the pile \(`\.file-slice\[data-file-slice="3"\]`\) has its top edge 13 px over the top edge of the folder in front \(its height, 14\.5 px over the band's bottom, less the 1\.5 px the band draws that edge over it, `\.file-band::before`\), expected 12 px: the staircase, from edge to edge — 4 px over it at depth 1, 4 px higher at each depth back/);
  assert.match(pile(CSS.replace('{left:14px;right:14px;height:13.5px}', '{left:14px;right:14px;height:9.5px}')), /the slice 3 of the pile .* is 9\.5 px high, the slice 2 too: two folders at one level — the staircase, 4 px higher at each depth back/);
  assert.match(pile(CSS.replace('right:10px;height:5.5px;', 'right:10px;height:7px;')), /the slice 1 of the pile \(`\.file-slice`\) has its top edge 5\.5 px over the top edge of the folder in front .*, expected 4 px/, 'the pile of #109: 7 px');
  // The staircase of ticket #111, counted from the band's bottom: every slice 1.5 px lower, each
  // closed tab on its slice — the first step, from the folder's edge as drawn, 2.5 px (ticket #113).
  const fromBottom = CSS.replace(/height:(\d+\.5)px\}/g, (m, h) => `height:${Number(h) - 1.5}px}`)
    .replace('right:10px;height:5.5px;', 'right:10px;height:4px;')
    .replace(/margin-bottom:(\d+\.5)px/g, (m, h) => `margin-bottom:${Number(h) - 1.5}px`);
  assert.notEqual(fromBottom, CSS);
  const before = pile(fromBottom);
  assert.match(before, /the slice 1 of the pile \(`\.file-slice`\) has its top edge 2\.5 px over the top edge of the folder in front \(its height, 4 px over the band's bottom, less the 1\.5 px the band draws that edge over it, `\.file-band::before`\), expected 4 px/, 'the first step of #111: 2.5 px');
  assert.match(before, /the slice 5 of the pile .* has its top edge 18\.5 px over the top edge of the folder in front .*, expected 20 px/);
  assert.doesNotMatch(before, /a closed tab/, 'each closed tab on its slice: the steps alone are off');
  // The start of the staircase is the folder's edge as the band draws it: moved, the steps follow it; unreadable, it is said.
  assert.match(pile(CSS.replace(FOLDER_EDGE, FOLDER_EDGE.replace('top:calc(100% - 1.5px)', 'top:calc(100% - 3px)'))), /the slice 1 of the pile \(`\.file-slice`\) has its top edge 2\.5 px over the top edge of the folder in front \(its height, 5\.5 px over the band's bottom, less the 3 px the band draws that edge over it/);
  assert.match(pile(CSS.replace(FOLDER_EDGE, '')), /the top edge of the folder in front, drawn by the band \(`\.file-band::before`: content null, top null, its top border drawn or not\), cannot be read at a fixed distance over the band's bottom: where the staircase starts is not known/);
  assert.match(pile(CSS.replace(FOLDER_EDGE, FOLDER_EDGE.replace('top:calc(100% - 1.5px)', 'top:20px'))), /cannot be read at a fixed distance over the band's bottom/, 'an edge that does not follow the band\'s bottom');
  const spread = CSS.replace(/height:([\d.]+)px\}/g, (m, h) => (/^(9|13|17|21)\.5$/.test(h) ? `height:${(Number(h) - 1.5) * 2 - 4 + 1.5}px}` : m));
  assert.notEqual(spread, CSS);
  assert.match(pile(spread), /the slice 2 .* has its top edge 12 px .* expected 8 px[\s\S]*the slice 5 .* has its top edge 36 px .* expected 20 px/, 'a step of 8 px');
  assert.match(pile(CSS.replace('.file-slice[data-file-slice="3"]{left:14px;right:14px;height:13.5px}', '')), /no rule writes the slice of depth 3 \(`\.file-slice\[data-file-slice="3"\]`\), the CSS writing 5: it stands at the level of the nearest one/);
  // A slice out of its place, flat, edgeless, wider, or of another ground than the closed tabs'.
  assert.match(pile(CSS.replace('{left:12px;right:12px;height:9.5px}', '{left:8px;right:12px;height:9.5px}')), /the slice 2 of the pile .* stands 8 px and 12 px in from the band's sides, under the card's corner \(10 px\)[\s\S]*the slice 2 .* stands 8 and 12 px in, the slice 1 10 and 10 px: a folder farther behind is no wider/);
  assert.match(pile(CSS.replace('position:absolute;z-index:-1;bottom:0;left:10px', 'position:absolute;z-index:-1;bottom:4px;left:10px')), /the slice 1 of the pile \(`\.file-slice`\) has bottom "4px", expected 0/);
  assert.match(pile(CSS.replace(`height:5.5px;border:1.5px solid var(--brown);border-bottom:0;border-radius:6px 6px 0 0;${BEHIND}}`, 'height:5.5px;border:1.5px solid var(--brown);border-bottom:0;border-radius:6px 6px 0 0;background-color:var(--manila)}')), /the slice 1 of the pile \(`\.file-slice`\) lies on "#e3c98f" under "none": expected a paper texture over an opaque colour/);
  assert.match(pile(CSS.replace(`border-radius:6px 6px 0 0;${BEHIND}}`, `border-radius:6px 6px 0 0;${FOLDER_GROUND}}`)), /the slice 1 of the pile .* lies on #e3c98f \| url\(\/texture\/papier-carte\.webp\) \| multiply, the closed tabs on #e3c98f \| url\(\/texture\/papier-creme\.webp\),url\(\/texture\/papier-carte\.webp\) \| multiply: a closed tab and its folder are one, on one ground/, 'the folder in front\'s manila, not drawn back (ticket #104)');
  assert.match(pile(CSS.replace('height:5.5px;border:1.5px solid var(--brown);border-bottom:0', 'height:5.5px;border:0')), /the slice 1 of the pile .* draws no top edge/);
  assert.match(pile(CSS.replace('height:5.5px;border:1.5px solid var(--brown);border-bottom:0', 'height:5.5px;border:1.5px solid var(--brown)')), /the slice 1 of the pile .* draws its bottom border \(1\.5px solid #4a2e1b\): a line on the top of the folder in front/);
  assert.match(pile(CSS.replace(/\.file-slice\[data-astro-cid-x\]\{[^}]*\}/, '')), /no rule styles a slice of the pile/);
  // The closed tabs on the slices' top edges: floating over their folder, or sunk into it.
  assert.match(pile(CSS.replace('height:32px;margin-bottom:1.5px;', 'height:32px;margin-bottom:0;')), /a closed tab \(`\.file-tab`\) stands 4 px over the band's bottom \(the row's 4 px and its margin, 0 px\), on no slice's top edge \(5\.5 px, 9\.5 px, 13\.5 px, 17\.5 px, 21\.5 px\): it floats over its folder or sinks into it — expected standing on its own/, 'the closed tabs of #111, under their slice\'s edge');
  assert.match(pile(CSS.replace('.file-tab:nth-child(6){margin-bottom:17.5px}', '.file-tab:nth-child(6){margin-bottom:21.5px}')), /a closed tab \(`\.file \.file-tab:nth-child\(6\) \(@supports selector\(:has\(\*\)\)\)`\) stands 25\.5 px over the band's bottom .* on no slice's top edge .*: it floats over the folders behind/);
  // Each closed tab one with its folder: a line under it, a gap, sides off the slice's edge, too long.
  assert.match(pile(CSS.replace(CLOSED_JOIN, '')), /a closed filing tab \(`\.file-tab`\) has no join \(an ::after or a ::before of its own, with a content\): the slice's top edge runs under the tab — a line between the tab and its folder/);
  assert.match(pile(CSS.replace(CLOSED_JOIN, CLOSED_JOIN.replace('height:1.5px;', 'height:1px;'))), /the join of a closed filing tab with its folder \(`\.file-tab::after`\) comes down 1 px under the tab, the slice's top edge is 1\.5 px: a line under the tab — the edge of its folder runs on under it/);
  assert.match(pile(CSS.replace(CLOSED_JOIN, CLOSED_JOIN.replace('top:100%;', 'top:calc(100% + 1px);'))), /the join of a closed filing tab .* starts 1 px under the tab: a gap between the tab and its folder/);
  assert.match(pile(CSS.replace(CLOSED_JOIN, CLOSED_JOIN.replace('height:1.5px;', 'height:6px;'))), /comes down 6 px under the tab, past the 4 px of its folder's step: it cuts the edge of the nearer folder/);
  assert.match(pile(CSS.replace(CLOSED_JOIN, CLOSED_JOIN.replace('border-left:1.5px solid var(--brown);', 'border-left:0;'))), /the join of a closed filing tab .* has the left border none, expected the tab's edge \(1\.5px solid #4a2e1b\), the slice's \(1\.5px solid #4a2e1b\): the tab's brown flanks carried down to the slice's edge/);
  assert.match(pile(CSS.replace(CLOSED_JOIN, CLOSED_JOIN.replace('left:-1.5px;', 'left:0;'))), /the join of a closed filing tab .* has left "0", expected -1\.5px: its brown sides on the tab's/);
  assert.match(pile(CSS.replace(CLOSED_JOIN, CLOSED_JOIN.replace(BEHIND, FOLDER_GROUND))), /the join of a closed filing tab .* lies on #e3c98f under url\(\/texture\/papier-carte\.webp\), multiply, expected the closed tab's ground .*: the tab and its folder are one/);
  assert.match(pile(CSS.replace(CLOSED_JOIN, CLOSED_JOIN.replace('border-right:1.5px solid var(--brown);', 'border-right:1.5px solid var(--brown);border-bottom:1.5px solid var(--brown);'))), /the join of a closed filing tab .* draws its bottom border \(1\.5px solid #4a2e1b\): a line between the tab and its folder/);
  assert.match(pile(CSS.replace('margin-bottom:1.5px;padding:6px 12px;border:1.5px solid var(--brown);border-bottom:0;', 'margin-bottom:1.5px;padding:6px 12px;border:1.5px solid var(--brown);')), /a closed filing tab \(`\.file-tab`\) draws its bottom border \(1\.5px solid #4a2e1b\): a line between the tab and its folder, expected its bottom open/);
});

// The folder and the loose sheet as the build writes them (ticket #104): the band of a block
// (Block.astro), and the page's rules over it — its brown, its cover, stuck from 860 px.
const BLOCK_BAND_CSS =
  '.block-band[data-astro-cid-b]{position:relative;isolation:isolate;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;padding:10px 22px 15px;margin-bottom:4px;color:var(--cream)}' +
  '.block-band[data-astro-cid-b]:before{content:"";position:absolute;inset:0;z-index:-1;border-image-source:url(/texture/bandeau.webp)}';
const SHEET_COVER = `content:"";position:absolute;z-index:-2;top:calc(-1*var(--sheet-gap));left:calc(-1*var(--sheet-gap));right:calc(-1*var(--sheet-gap));height:calc(var(--sheet-gap) + 14px);${FOLDER_GROUND}`;
const SHEET_STUCK = 'position:sticky;top:calc(var(--shell-bar-h,100px) + var(--file-band-h) + var(--sheet-gap));z-index:2';
const SHEET_CSS =
  `${TABS}${BLOCK_BAND_CSS}.file-sheets>.block>.block-band{background-color:var(--brown)}.file-sheets>.block>.block-band:after{${SHEET_COVER}}` +
  `@media (width>=860px){.file-sheets>.block>.block-band{${SHEET_STUCK}}.file-sheets>.block>.block-body [id]{scroll-margin-top:calc(var(--sheet-gap) + var(--sheet-band-h))}}`;
const folderOf = (css) => fileFolderProblems(css, 'p').join('\n');

test('4e. the folder and its loose sheet (ticket #104): the folder manila under the paper multiplied, the sheet on its paper, a gap around it of 12 px at least from 860 px and smaller under; the sheet\'s band, where it sticks, over the body and opaque, its cover the folder\'s top from the band of the tabs down into it — each property off fails', () => {
  assert.equal(folderOf(SITE_CSS), '', 'the styles of src/ as written');
  assert.equal(folderOf(SHEET_CSS), '');
  // The folder: a flat colour, the tile alone (a normal blend hides the manila), another colour; the sheet on the manila.
  assert.match(folderOf(SHEET_CSS.replace(FOLDER_CSS, FOLDER_CSS.replace(FOLDER_GROUND, 'background-color:var(--manila)'))), /the folder \(`\.file-sheets`\) has the ground "none": expected a paper texture .* over its manila — never a flat colour — at 320–1600 px/);
  assert.match(folderOf(SHEET_CSS.replace(FOLDER_CSS, FOLDER_CSS.replace(';background-blend-mode:multiply', ''))), /the folder \(`\.file-sheets`\) lays its paper in a normal blend: expected multiply — the paper's tile is opaque, and alone it hides the manila/);
  assert.match(folderOf(SHEET_CSS.replace(FOLDER_CSS, FOLDER_CSS.replace('background-color:var(--manila)', 'background-color:var(--orange)'))), /the folder \(`\.file-sheets`\) lies on "#e8641b": expected var\(--manila\), opaque — a manila folder/, 'the orange of the human\'s photographs: the accent, never the folder');
  assert.match(folderOf(SHEET_CSS.replace(CARD_CSS, CARD_CSS.replace('var(--paper)', 'var(--manila)'))), /the card of the sheet \(`\.block::before`\) lies on \["#e3c98f","url\(\/texture\/papier-carte\.webp\)"\]: expected its paper/);
  // The gap: under 12 px from 860 px; as wide, or none, under 860 px.
  assert.match(folderOf(SHEET_CSS.replace('--sheet-gap:16px;', '--sheet-gap:10px;')), /the gap at the top of the sheet \(`\.file-sheets` padding-top\) is 10 px: expected 12 px at least from 860 px — the folder seen around the loose sheet — at 860–1600 px/);
  assert.match(folderOf(SHEET_CSS.replace(FOLDER_CSS, `${FOLDER_CSS}@media (width>=900px){.file-sheets[data-astro-cid-x]{padding-left:8px}}`)), /the gap on the left of the sheet .* is 8 px: expected 12 px at least .* — at 900–1600 px/, 'one side, at its widths');
  assert.match(folderOf(SHEET_CSS.replace('{--sheet-gap:8px}', '{--sheet-gap:16px}')), /the gap at the bottom of the sheet .* is 16 px under 860 px: expected more than 0 and less than the 16 px of 860 px — on a narrow screen it would eat the text — at 320–859 px/);
  assert.match(folderOf(SHEET_CSS.replace('{--sheet-gap:8px}', '{--sheet-gap:0px}')), /the gap on the right of the sheet .* is 0 px under 860 px: expected more than 0/);
  assert.match(folderOf(SHEET_CSS.replace('padding:var(--sheet-gap);', 'padding:var(--gap-unknown);')), /the folder's padding-top \(`\.file-sheets`\) is "var\(--gap-unknown\)", which cannot be read as a length/);
  // The sheet's band stuck: no colour under its picture, a translucent one, under the pills.
  assert.match(folderOf(SHEET_CSS.replace('.file-sheets>.block>.block-band{background-color:var(--brown)}', '')), /the sheet's band stuck \(`\.file-sheets > \.block > \.block-band`\) has the background colour null: expected an opaque colour under its picture, whose middle is all but opaque — the text scrolling under it would show through — at 860–1600 px/);
  assert.match(folderOf(SHEET_CSS.replace('{background-color:var(--brown)}', '{background-color:rgba(74,46,27,.9)}')), /has the background colour "rgba\(74,46,27,\.9\)": expected an opaque colour/);
  assert.match(folderOf(SHEET_CSS.replace(';z-index:2', '')), /the sheet's band stuck .* has the z-index null: expected a positive one — the positioned parts of the body \(the pills, the stamp\) would pass over it/);
  assert.match(folderOf(SHEET_CSS.replace(';z-index:2', ';z-index:0')), /has the z-index "0": expected a positive one/);
  // Its cover: none, on another ground, off the folder's top or sides, short of the band, over the picture, not absolute.
  assert.match(folderOf(SHEET_CSS.replace(`.file-sheets>.block>.block-band:after{${SHEET_COVER}}`, '')), /the sheet's band stuck .* has no cover \(its ::after, with a content\): between the band of the tabs and it, over the gap, the text scrolling up shows — at 860–1600 px/);
  assert.match(folderOf(SHEET_CSS.replace(SHEET_COVER, SHEET_COVER.replace('content:""', 'content:none'))), /has no cover/);
  assert.match(folderOf(SHEET_CSS.replace(SHEET_COVER, SHEET_COVER.replace(FOLDER_GROUND, 'background-color:var(--paper);background-image:url(/texture/papier-carte.webp)'))), /the cover over the sheet's band \(`\.file-sheets > \.block > \.block-band::after`\) lies on #f4ecd8 under url\(\/texture\/papier-carte\.webp\), expected the folder's ground \(#e3c98f under url\(\/texture\/papier-carte\.webp\), multiply\), opaque/);
  assert.match(folderOf(SHEET_CSS.replace(SHEET_COVER, SHEET_COVER.replace('background-color:var(--manila)', 'background-color:transparent'))), /the cover over the sheet's band .* lies on transparent under/);
  assert.match(folderOf(SHEET_CSS.replace('top:calc(-1*var(--sheet-gap))', 'top:-4px')), /the cover over the sheet's band .* has top "-4px", expected the folder's padding-top out \(-16px\): from the band of the tabs, the folder's top — at 860–1600 px/);
  assert.match(folderOf(SHEET_CSS.replace('left:calc(-1*var(--sheet-gap))', 'left:0')), /has left "0", expected the folder's padding-left out \(-16px\): to the folder's edge/);
  assert.match(folderOf(SHEET_CSS.replace('height:calc(var(--sheet-gap) + 14px)', 'height:8px')), /is laid at top "calc\(-1\*16px\)", height "8px": expected it down to the band's top at least — a strip over the band left open/);
  assert.match(folderOf(SHEET_CSS.replace('position:absolute;z-index:-2', 'position:absolute;z-index:1')), /has the z-index "1", the band's picture \(`\.block-band::before`\) "-1": expected the cover under the picture, never over the band's drawing/);
  assert.match(folderOf(SHEET_CSS.replace('content:"";position:absolute;z-index:-2', 'content:"";position:relative;z-index:-2')), /has the position "relative", expected absolute/);
  // What the band lies in, cutting what passes it: the band would stick to it.
  assert.match(folderOf(SHEET_CSS + '.sheets[data-astro-cid-x]{overflow-x:hidden}'), /`\.sheets` has overflow-x: hidden: the sheet's band, which lies in it, would stick to it, never under the band of the tabs — at 860–1600 px/);
  // Stuck in a high window alone (ticket #194): read there all the same, and in a lower one it sticks in.
  const HIGH = SHEET_CSS.replace('@media (width>=860px){.file-sheets', '@media (width>=860px) and (height>=720px){.file-sheets');
  assert.notEqual(HIGH, SHEET_CSS);
  assert.equal(folderOf(HIGH), '');
  assert.match(folderOf(HIGH.replace(';z-index:2', '')), /the sheet's band stuck .* has the z-index null: expected a positive one .* — at 860–1600 px/);
  assert.match(folderOf(HIGH.replace('.file-sheets>.block>.block-band{background-color:var(--brown)}', '')), /has the background colour null: expected an opaque colour/);
  assert.match(folderOf(HIGH.replace(`.file-sheets>.block>.block-band:after{${SHEET_COVER}}`, '')), /has no cover \(its ::after, with a content\)/);
  assert.match(folderOf(`${SHEET_CSS}@media (height<600px){.file-sheets>.block>.block-band{z-index:auto}}`), /has the z-index "auto": expected a positive one .* — in a window 1 px high — at 860–1600 px/, 'a lower window alone');
  // Where it does not stick (under 860 px), no cover is asked: it scrolls with its sheet.
  assert.equal(folderOf(SHEET_CSS.replace(`.file-sheets>.block>.block-band:after{${SHEET_COVER}}`, '').replace(`{${SHEET_STUCK}}`, '{}')), '');
});

const edgeOf = (css) => fileFolderEdgeProblems(css, 'p').join('\n');

test('4f. the folder in front edged and rounded as the folders behind (ticket #109), in the flow and once the band is stuck: its sides and bottom edged, its top corners rounded; its top drawn by the band — the edge across the band\'s last line, under the open tab\'s join, over the slices, its corners rounded, down to the folder\'s sides —; the page\'s paper outside the corners — each off fails', () => {
  assert.equal(edgeOf(SITE_CSS), '', 'the styles of src/ as written');
  assert.equal(edgeOf(TABS), '');
  assert.equal(edgeOf(TABS.replace(/:before\{/, '::before{').replace(/:after\{content:"";z-index:-1/, '::after{content:"";z-index:-1')), '', 'the pseudo-elements as CSS 3 writes them');
  // No edge: the folder unedged (the folder of before), the band drawing no top.
  assert.match(edgeOf(TABS.replace('border:1.5px solid var(--brown);border-radius:6px;background-color', 'border:0;border-radius:6px;background-color')), /the folder in front \(`\.file-sheets`\) has the left edge none, expected 1\.5px solid #4a2e1b, the slices' and the tabs': the open folder edged as the folders behind[\s\S]*the right edge none[\s\S]*the bottom edge none/);
  assert.match(edgeOf(TABS.replace(FOLDER_EDGE, '')), /the band draws no top of the folder in front \(`\.file-band::before`, with a content\): its top has no edge — in the flow under the open tab's sides, and once the band is stuck over the sheet's band/, 'a top stuck without its edge');
  assert.match(edgeOf(TABS.replace(FOLDER_EDGE, FOLDER_EDGE.replace('border-bottom:0', 'border-top:0;border-bottom:0'))), /the top of the folder in front drawn by the band \(`\.file-band::before`\) has the top edge none, expected 1\.5px solid #4a2e1b, the slices' and the tabs': the folder unedged on its top, beside the open tab/);
  assert.match(edgeOf(TABS.replace(FOLDER_EDGE, FOLDER_EDGE.replace('border:1.5px solid var(--brown)', 'border:1.5px solid var(--ink)'))), /has the top edge 1\.5px solid #[0-9a-f]{6}, expected 1\.5px solid #4a2e1b/, 'another colour than the slices\'');
  assert.match(edgeOf(TABS.replace(FOLDER_EDGE, FOLDER_EDGE.replace('border-bottom:0', 'border-left:0;border-bottom:0'))), /has the left edge none, expected .*: its sides, the folder's, continued/);
  // A line under the open tab: the edge over the join, wider than the row's bottom padding, the slices over it.
  assert.match(edgeOf(TABS.replace(FOLDER_EDGE, FOLDER_EDGE.replace('position:absolute;', 'position:absolute;z-index:1;'))), /has the z-index 1: over the open tab's join, its top edge runs under the open tab — a line between the tab and the folder/);
  assert.match(edgeOf(TABS.replace(FOLDER_EDGE, FOLDER_EDGE.replace('top:calc(100% - 1.5px)', 'top:100%'))), /has top "100%", expected the band's last 1\.5 px \(calc\(100% - 1\.5px\)\): the folder's top edge, where the open tab's join meets it/, 'the edge under the band, which the join cannot reach');
  assert.match(edgeOf(TABS.replace('padding:6px 6px 4px;overflow-x', 'padding:6px 6px 1px;overflow-x')), /the folder's top edge \(1\.5 px\) is wider than the row's bottom padding \(1 px\), which the open tab's join crosses: a line under the open tab/);
  assert.match(edgeOf(TABS.replace('position:absolute;z-index:-1;bottom:0', 'position:absolute;bottom:0')), /the slices of the pile \(`\.file-slice`\) have the z-index null: later in the band than its top of the folder, they cover it/);
  // Square corners: the folder's in the flow, the band's once stuck, nothing outside them.
  assert.match(edgeOf(TABS.replace('border:1.5px solid var(--brown);border-radius:6px;background-color', 'border:1.5px solid var(--brown);border-radius:0 0 6px 6px;background-color')), /the folder in front \(`\.file-sheets`\) has its top-left corner 0 px, expected 6 px, the slices': square, it is cut, unlike the folders behind[\s\S]*its top-right corner 0 px/, 'the folder of ticket #104');
  assert.match(edgeOf(TABS.replace(FOLDER_EDGE, FOLDER_EDGE.replace('border-radius:6px 6px 0 0', 'border-radius:0'))), /`\.file-band::before`\) has its top-left corner 0 px, expected 6 px, the slices': square, once the band is stuck/);
  assert.match(edgeOf(TABS.replace(FOLDER_EDGE, FOLDER_EDGE.replace('height:7.5px', 'height:3px'))), /is "3px" high, expected 6 px at least: down to where its rounded corners meet the folder's sides/);
  assert.match(edgeOf(TABS.replace(FOLDER_CORNERS, '')), /nothing lays the page's paper outside the folder's rounded corners under the band \(`\.file-band::after`, with a content\): once the band is stuck, the folder's straight sides show past them — square corners/);
  assert.match(edgeOf(TABS.replace(FOLDER_CORNERS, FOLDER_CORNERS.replace('background-color:var(--cream)', 'background-color:var(--manila)'))), /the page's paper outside the folder's corners .* lies on .*, expected the page's paper/);
  assert.match(edgeOf(TABS.replace(FOLDER_CORNERS, FOLDER_CORNERS.replace('z-index:-1;', ''))), /has the z-index null: expected a negative one, under the folder's edge/);
  assert.match(edgeOf(TABS.replace(FOLDER_CORNERS, FOLDER_CORNERS.replaceAll('var(--ink) 6px', 'var(--ink) 8px'))), /is not masked to the two corners outside the arc — its left circle is #[0-9a-f]{6} from 8 px, expected opaque from 6 px at most: no gap outside the arc/);
  assert.match(edgeOf(TABS.replace(FOLDER_CORNERS, FOLDER_CORNERS.replaceAll('transparent 5.5px', 'transparent 2px'))), /its left circle is transparent to 2 px, expected transparent to 4\.5 px at least: the arc's inside open/, 'the paper over the folder inside the arc');
  assert.match(edgeOf(TABS.replace(FOLDER_CORNERS, FOLDER_CORNERS.replaceAll('circle at 0 4.5px', 'circle at 0 0'))), /its right circle is at 0 0, expected 0px 4\.5px/);
  assert.match(edgeOf(TABS.replace(FOLDER_CORNERS, FOLDER_CORNERS.replaceAll('mask-size:6px 4.5px', 'mask-size:100% 100%'))), /its size "100% 100%", expected 6px 4\.5px/);
  assert.match(edgeOf(TABS.replace(FOLDER_CORNERS, FOLDER_CORNERS.replaceAll('mask-position:0 0,100% 0', 'mask-position:0 0,0 0'))), /its positions "0 0,0 0", expected the left top and the right top/);
  // What cannot be read is said.
  assert.match(edgeOf(TABS.replace(/\.file-slice\[data-astro-cid-x\]\{[^}]*\}/, '')), /the slices of the pile \(`\.file-slice`\) have the top edge none and the corner 0: the edge and the corners of the folders, which the folder in front takes, cannot be read/);
});

// A product page's stamp as the build writes it, and its CSS.
const STAMP_PAGE =
  '<!DOCTYPE html><html lang="en"><head><style>.x{}</style></head><body><main class="file" data-astro-cid-a><section class="sect" id="measurements" data-astro-cid-m data-measurements>' +
  '<div class="sect-body" data-astro-cid-m><div class="stamp-place" data-astro-cid-m><div class="measured-stamp" data-astro-cid-m data-stamp>' +
  '<span class="stamp-title" data-astro-cid-m>MEASURED</span><span class="stamp-line" data-astro-cid-m data-stamp-line>2026-11-20 · 3f9c2e1</span></div></div></div></section></main></body></html>';
const PAGE_CSS = 'html{font-family:var(--font-body);background:var(--cream);color:var(--ink)}a:hover{color:var(--brown)}.sect[data-astro-cid-m]{display:flex}.illustrative[data-astro-cid-m]{background:var(--mustard)}';
const STAMP = '.measured-stamp[data-astro-cid-m]{display:flex;border:3px double var(--vermilion);color:var(--vermilion);text-align:center;transform:rotate(-6deg)}.stamp-line[data-astro-cid-m]{margin-top:4px;font-size:13px}';
const stamp = (css, html = STAMP_PAGE) => stampContrastProblems(html, PAGE_CSS + css, 'p').join('\n');

test('5. the « MEASURED » stamp: its text, date and commit line included, at 4.5:1 on its ground at least', () => {
  assert.equal(STAMP_CONTRAST, 4.5);
  assert.equal(stamp(STAMP), '');
  assert.equal(stampContrastProblems(STAMP_PAGE, styles('src/layouts/V2Layout.astro') + styles('src/components/v2/MeasurementsSection.astro'), 'p').join('\n'), '', 'the styles of src/ as written');
  // The vermilion itself: 5.23:1 on the cream.
  assert.equal(contrast(token('vermilion'), token('cream')).toFixed(2), '5.23');
  // The stamp of before the audit: the template's opacity 0.9, #ab4e1e, 4.4:1 — the line and the title both.
  const faded = stamp(STAMP.replace('text-align:center', 'text-align:center;opacity:.9'));
  assert.match(faded, /\(\.stamp-line\) is #ab4e1e on #efe6d0, 4\.4\d:1 — under 4\.5:1 \(its colour #a33d0a at opacity 0\.9\)/);
  assert.match(faded, /\(\.stamp-title\) is #ab4e1e/);
  // In the manila folder (ticket #104): the stamp lies on the card of its block, the paper of its
  // ::before under its content — not on the folder's manila, where the vermilion is 4.03:1.
  const inFolder = STAMP_PAGE.replace('<section class="sect"', '<div class="file-sheets" data-astro-cid-a data-file-sheets><section class="sect block"').replace('</section></main>', '</section></div></main>');
  const FOLDER_CARD = `.file-sheets[data-astro-cid-a]{${FOLDER_GROUND}}.block[data-astro-cid-b]{position:relative;isolation:isolate}${CARD_CSS}`;
  assert.equal(stamp(STAMP + FOLDER_CARD, inFolder), '', 'on the card\'s paper');
  assert.match(stamp(STAMP + FOLDER_CARD.replace(CARD_CSS, ''), inFolder), /\(\.stamp-title\) is #a33d0a on #e3c98f, 4\.03:1 — under 4\.5:1/, 'without the card, on the folder');
  assert.match(stamp(STAMP + FOLDER_CARD.replace(CARD_CSS, CARD_CSS.replace('z-index:-2', 'z-index:1')), inFolder), /on #e3c98f, 4\.03:1/, 'a ::before over the content is no ground of it');
  assert.equal(contrast(token('vermilion'), token('paper')).toFixed(2), '5.52');
});

test('6. what fades the stamp\'s text fails: an opacity on it or around it, a filter, a mix, a translucent colour, a lighter colour or ground', () => {
  assert.match(stamp(STAMP + '.stamp-place[data-astro-cid-m]{opacity:90%}'), /\(\.stamp-line\) is #ab4e1e/);
  assert.match(stamp(STAMP + '.sect-body[data-astro-cid-m]{opacity:.85}'), /under 4\.5:1/);
  assert.match(stamp(STAMP + '.stamp-line[data-astro-cid-m]{filter:opacity(.8)}'), /\(\.stamp-line\) .* under 4\.5:1/);
  assert.match(stamp(STAMP + '.stamp-line[data-astro-cid-m]{color:color-mix(in srgb,var(--vermilion) 85%,transparent)}'), /\(\.stamp-line\) .* under 4\.5:1 .*with alpha 0\.85/);
  assert.match(stamp(STAMP + '.stamp-line[data-astro-cid-m]{color:color-mix(in srgb,var(--vermilion) 80%,var(--cream))}'), /\(\.stamp-line\) .* under 4\.5:1/);
  assert.match(stamp(STAMP + '.stamp-line[data-astro-cid-m]{color:#a33d0ad9}'), /under 4\.5:1/);
  assert.match(stamp(STAMP + '.stamp-line[data-astro-cid-m]{color:var(--orange)}'), /\(\.stamp-line\) is #e8641b on #efe6d0, 2\.70:1/);
  assert.match(stamp(STAMP + '.stamp-place[data-astro-cid-m]{background:var(--ink-soft)}'), /on #6b5236/);
  // A state counts as well: the worst of the rules is measured.
  assert.match(stamp(STAMP + '.measured-stamp[data-astro-cid-m]:hover{opacity:.5}'), /under 4\.5:1/);
  // A colour or a ground that cannot be read is said, not passed.
  assert.match(stamp(STAMP + '.stamp-line[data-astro-cid-m]{color:var(--stamp-ink)}'), /colour var\(--stamp-ink\) cannot be read/);
  assert.match(stamp(STAMP + '.stamp-place[data-astro-cid-m]{background:linear-gradient(var(--cream),var(--paper))}'), /background linear-gradient.* cannot be read/);
  // What is not on the stamp's path does not count: the notice's mustard, a link's hover, a
  // pseudo-element, what fades in the full header of the home page (`.shell-full-inner>*`).
  assert.equal(stamp(STAMP + '.illustrative[data-astro-cid-m]{opacity:.5}.measured-stamp[data-astro-cid-m]:before{opacity:.2}'), '');
  assert.equal(stamp(STAMP + '.shell-full-inner>*{opacity:calc(1 - var(--shell-p,0))}.shell-full .shell-small-print{opacity:.1}'), '');
  // What is on it, through its ancestors, does: a universal or a descendant selector.
  assert.match(stamp(STAMP + '.sect-body>*{opacity:.8}'), /\(\.stamp-line\) .* under 4\.5:1/);
  assert.match(stamp(STAMP + 'main.file .stamp-place .stamp-line{opacity:.8}'), /\(\.stamp-line\) .* under 4\.5:1/);
  assert.match(stamp(STAMP + '.stamp-place[data-astro-cid-m]{opacity:calc(1 - var(--x))}'), /opacity calc\(1 - var\(--x\)\) cannot be read/);
  // A ground of its own: measured on it — the paper passes (5.5:1), the manila does not (4.03:1).
  assert.equal(stamp(STAMP + '.stamp-place[data-astro-cid-m]{background:var(--paper)}'), '');
  assert.match(stamp(STAMP + '.stamp-place[data-astro-cid-m]{background:var(--manila)}'), /is #a33d0a on #e3c98f, 4\.03:1/);
  // A page without the stamp (test data, no measurements): nothing to measure.
  assert.equal(stamp(STAMP + '.measured-stamp{opacity:.5}', STAMP_PAGE.replace(/<div class="stamp-place"[\s\S]*?<\/div><\/div>/, '')), '');
});

// The tables of a product page as the build writes them.
const MEASURES = '<section class="block" id="measurements" aria-labelledby="measurements-title" data-measurements><h2 id="measurements-title" data-section-title>Measurements</h2><table><thead><tr><th scope="col" data-head>QUANTITY</th></tr></thead><tbody><tr data-measure><td>a</td></tr></tbody></table></section>';
const STATUS =
  '<section class="block" id="status" aria-labelledby="status-title" data-block="block" data-file-status><div class="block-band" data-block="band"><span class="block-n" data-block="number">2</span><h2 id="status-title" data-section-title>File status</h2></div><div class="table-wrap">' +
  '<table aria-labelledby="status-title"><thead class="heads"><tr><th scope="col"><span class="unseen">State</span></th><th scope="col"><span class="unseen">Item</span></th></tr></thead>' +
  '<tbody><tr data-file-entry data-state="done"><td class="state-cell"><span class="state state-done" data-state-label>DONE</span></td><td data-entry-text>Driver</td></tr></tbody></table></div></section>';
const page = (body) => `<!DOCTYPE html><html lang="en"><body><main class="file">${body}</main></body></html>`;
const tables = (body) => tableProblems(page(body), 'p').join('\n');

test('7. the tables of a product page: every one with its header cells; the « File status » table named', () => {
  assert.equal(tables(MEASURES + STATUS), '');
  assert.equal(tables(''), '', 'a page without a table');
  // The « File status » table of before the audit: no <th>, named by its section only.
  const before = STATUS.replace(/<thead[\s\S]*?<\/thead>/, '').replace(' aria-labelledby="status-title">', '>');
  assert.match(tables(before), /a table has no header cell \(<th>\)/);
  assert.match(tables(before), /the « File status » table has no name of its own/);
  assert.match(tables(MEASURES.replace(/<thead[\s\S]*?<\/thead>/, '') + STATUS), /a table has no header cell/, 'any table of the page');
  // A name of its own: aria-labelledby to an element with text, an aria-label, or a caption.
  assert.match(tables(STATUS.replace('<table aria-labelledby="status-title">', '<table aria-labelledby="nowhere">')), /has no name of its own/);
  assert.match(tables(STATUS.replace('<table aria-labelledby="status-title">', '<table aria-labelledby="empty">') + '<p id="empty"></p>'), /has no name of its own/);
  assert.equal(tables(STATUS.replace('<table aria-labelledby="status-title">', '<table aria-label="File status">')), '');
  assert.equal(tables(STATUS.replace('<table aria-labelledby="status-title">', '<table><caption>File status</caption>')), '');
  assert.match(tables(STATUS.replace('<table aria-labelledby="status-title">', '<table><caption> </caption>')), /has no name of its own/);
});

// The lightest pixel of the rusty tile, src/assets/matiere/brun-rouille.png; test/texture.test.mjs
// measures the ring on the tile dist/ serves.
const RUST_LIGHTEST = { r: 126, g: 86, b: 59 };
const rings = (css, ground = RUST_LIGHTEST) => brownRingProblems(css, ground, 'p').join('\n');

test('8. the rings on the brown: a solid ring of 2 px at least 3:1 on the lightest pixel of the rusty tile (ticket #28)', () => {
  // The contrasts: the mustard of before fails there, the cream passes (and the brown token is darker than the tile's lightest pixel).
  assert.equal(contrast(token('mustard'), RUST_LIGHTEST).toFixed(2), '2.56');
  assert.equal(contrast(token('cream'), RUST_LIGHTEST).toFixed(2), '5.15');
  assert.ok(contrast(token('mustard'), token('brown')) > RING_CONTRAST, 'the mustard passes on the token, not on the tile');
  assert.equal(rings(RING + BROWN), '');
  assert.equal(rings(SITE_CSS), '', 'the styles of src/ as written');
  // The plate's ring of before: the mustard alone, 2.56:1.
  assert.match(rings(RING + BROWN.replace('outline:2px solid var(--cream)', 'outline:2px solid var(--mustard)')), /`\.shell-home:focus-visible`'s ring \(var\(--mustard\)\) is 2\.56:1 on the lightest pixel of the rusty tile #7e563b, expected at least 3:1/);
  assert.match(rings(SITE_CSS + '.shell-home:focus-visible{outline-color:var(--mustard)}'), /2\.56:1/, 'a later rule');
  assert.match(rings(RING + BROWN.replace('outline-color:var(--cream)', 'outline-color:var(--orange)')), /`\.shell-foot a:focus-visible`'s ring \(var\(--orange\)\) is \d\.\d\d:1/);
  // A thinner or a dotted ring, a colour that cannot be read.
  assert.match(rings(RING + BROWN.replace('outline:2px solid var(--cream)', 'outline:1px solid var(--cream)')), /ring is "1px solid", expected a solid ring of at least 2 px/);
  assert.match(rings(RING + BROWN.replace('outline:2px solid var(--cream)', 'outline:2px dotted var(--cream)')), /expected a solid ring/);
  assert.match(rings(RING + BROWN.replace('outline:2px solid var(--cream)', 'outline:2px solid var(--glow)')), /cannot be read as an opaque colour/);
  // A lighter tile makes the same ring fail: the measure is on the ground given.
  assert.match(rings(RING + BROWN, { r: 200, g: 190, b: 170 }), /is 1\.\d\d:1 on the lightest pixel of the rusty tile #c8beaa/);
});

// The SPECIMEN stamp of a page of test data, as the build writes it (ticket #29).
const SPECIMEN_PAGE = STAMP_PAGE.replace(
  /<div class="measured-stamp"[\s\S]*?<\/div>/,
  '<div class="specimen-stamp" data-astro-cid-m data-specimen><span class="stamp-title" data-astro-cid-m>SPECIMEN</span></div>',
);
const SPECIMEN = '.specimen-stamp[data-astro-cid-m]{display:flex;border:3px double var(--brown-light);color:var(--brown-light);text-align:center;transform:rotate(-6deg)}';

test('9. the « SPECIMEN » stamp (ticket #29): its word at 4.5:1 on its ground at least, measured as MEASURED is; faded or lighter, it fails', () => {
  assert.ok(SPECIMEN_PAGE.includes('data-specimen') && !SPECIMEN_PAGE.includes('data-stamp'));
  assert.equal(stamp(SPECIMEN, SPECIMEN_PAGE), '');
  assert.equal(stampContrastProblems(SPECIMEN_PAGE, styles('src/layouts/V2Layout.astro') + styles('src/components/v2/MeasurementsSection.astro'), 'p').join('\n'), '', 'the styles of src/ as written');
  // The --brown-light of the mock-up: 5.96:1 on the cream, 6.29:1 on the paper.
  assert.equal(contrast(token('brown-light'), token('cream')).toFixed(2), '5.96');
  assert.equal(contrast(token('brown-light'), token('paper')).toFixed(2), '6.29');
  // The mock-up's opacity .9 still passes (5.1:1); at .7 it fails, named SPECIMEN; a lighter colour fails.
  assert.equal(stamp(SPECIMEN.replace('text-align:center', 'text-align:center;opacity:.9'), SPECIMEN_PAGE), '');
  assert.match(stamp(SPECIMEN.replace('text-align:center', 'text-align:center;opacity:.7'), SPECIMEN_PAGE), /the « SPECIMEN » stamp's text \(\.stamp-title\) is #\w{6} on #efe6d0, \d\.\d\d:1 — under 4\.5:1 \(its colour #7a4a26 at opacity 0\.7\)/);
  assert.match(stamp(SPECIMEN + '.specimen-stamp[data-astro-cid-m]{color:var(--mustard)}', SPECIMEN_PAGE), /the « SPECIMEN » stamp's text .* under 4\.5:1/);
  assert.match(stamp(SPECIMEN + '.specimen-stamp[data-astro-cid-m]{color:var(--spec)}', SPECIMEN_PAGE), /the « SPECIMEN » stamp's colour var\(--spec\) cannot be read/);
});

// The pills of the file status as the build writes them (ticket #29).
const PILLS =
  '.state[data-astro-cid-f]{position:relative;display:block;border:1.5px solid var(--brown);border-radius:4px;color:var(--brown);font-family:var(--font-display);font-stretch:112%;font-weight:800;font-size:13px}' +
  '.state-done[data-astro-cid-f]{color:var(--cream)}.state-done[data-astro-cid-f]:before{content:"";position:absolute;inset:0;z-index:-1;background-color:var(--brown);background-image:url(/texture/brun-rouille.webp)}' +
  '.state-in-progress[data-astro-cid-f]{background-color:var(--orange);border-color:var(--orange);color:var(--ink)}' +
  '.state-not-started[data-astro-cid-f]{border-style:dashed}' +
  '.state-out-of-scope[data-astro-cid-f]{border-style:dashed;background-image:repeating-linear-gradient(-45deg,transparent 0 5px,var(--manila) 5px 6.5px)}';
const pills = (css, ground = RUST_LIGHTEST) => pillContrastProblems(css, ground, 'p').join('\n');

test('10. the pills of the file status (ticket #29): the text of each of the four at 4.5:1 at least on each of its grounds — the rusty tile at its lightest pixel, the orange, the paper, the manila of the hatching', () => {
  assert.deepEqual(PILL_STATES, ['done', 'in-progress', 'not-started', 'out-of-scope']);
  assert.equal(PILL_CONTRAST, 4.5);
  assert.equal(pills(PILLS), '');
  assert.equal(pills(styles('src/components/v2/FileStatusSection.astro')), '', 'the styles of src/ as written');
  // The contrasts the pills are chosen for.
  assert.equal(contrast(token('cream'), RUST_LIGHTEST).toFixed(2), '5.15');
  assert.equal(contrast(token('ink'), token('orange')).toFixed(2), '4.99');
  assert.equal(contrast(token('brown'), token('paper')).toFixed(2), '10.51');
  assert.equal(contrast(token('brown'), token('manila')).toFixed(2), '7.67');
  // Done: the mustard on the rust fails on its lightest pixel; a lighter tile makes the cream fail too.
  assert.match(pills(PILLS + '.state-done[data-astro-cid-f]{color:var(--mustard)}'), /the « done » pill's text var\(--mustard\) is 2\.56:1 on the rusty tile's lightest pixel #7e563b, under 4\.5:1/);
  assert.match(pills(PILLS, { r: 200, g: 190, b: 170 }), /the « done » pill's text var\(--cream\) is 1\.\d\d:1 on the rusty tile's lightest pixel #c8beaa/);
  // In progress: the cream of the mock-up's done on the orange fails.
  assert.match(pills(PILLS + '.state-in-progress[data-astro-cid-f]{color:var(--cream)}'), /the « in-progress » pill's text var\(--cream\) is 2\.\d\d:1 on #e8641b/);
  // Not started: the soft ink on nothing but the paper passes; the orange fails.
  assert.match(pills(PILLS + '.state-not-started[data-astro-cid-f]{color:var(--orange)}'), /the « not-started » pill's text var\(--orange\) is 2\.\d\d:1 on the paper of the card/);
  // Out of scope: a hatching in --brown-light under brown text fails; its transparent stops leave the paper.
  assert.match(pills(PILLS.replace('var(--manila) 5px', 'var(--brown-light) 5px')), /the « out-of-scope » pill's text var\(--brown\) is 1\.\d\d:1 on #7a4a26/);
  assert.match(pills(PILLS.replace('var(--manila) 5px', 'var(--ink-soft) 5px')), /the « out-of-scope » pill's text var\(--brown\) is \d\.\d\d:1 on #6b5236/);
  // A texture, a translucent ground, a colour it cannot read: said, never passed.
  assert.match(pills(PILLS + '.state-done[data-astro-cid-f]:before{background-image:url(/texture/papier-carte.webp)}'), /the « done » pill lies on the texture \/texture\/papier-carte\.webp, which cannot be read/);
  assert.match(pills(PILLS + '.state-in-progress[data-astro-cid-f]{background-color:#e8641b80}'), /the « in-progress » pill's ground #e8641b80 is translucent/);
  assert.match(pills(PILLS + '.state-not-started[data-astro-cid-f]{color:var(--pill)}'), /the « not-started » pill's text colour var\(--pill\) cannot be read/);
});

// The footer as the build writes it (src/components/v2/Footer.astro, its scope `f`), and the rules that
// reach it: the layout's links, the shell's ground, the footer's own.
const FOOT_HTML = (link = true) =>
  '<!DOCTYPE html><html lang="en"><body><main>Page</main><footer class="shell-ground shell-framed shell-foot" data-shell="footer" data-astro-cid-f><div class="shell-inner" data-astro-cid-f>' +
  '<div class="shell-foot-id" data-shell="identity" data-astro-cid-f><p class="shell-foot-name" data-shell="name" data-astro-cid-f>zUrp Embedded</p>' +
  '<p data-shell="owner" data-astro-cid-f>A division of zUrp Industries.</p><p data-astro-cid-f><a href="https://github.com/zUrp-Embedded" data-shell="org" data-astro-cid-f>GitHub · @zUrp-Embedded</a></p></div>' +
  `<div class="shell-stamp" data-shell="stamp" data-astro-cid-f><span class="shell-stamp-by" data-shell="stamp-by" data-astro-cid-f>Stamped &amp; filed by</span><span class="shell-stamp-engine" data-shell="stamp-engine" data-astro-cid-f>${link ? '<a href="/zurp-o-matic/" data-astro-cid-f>zurp-o-matic</a>' : 'zurp-o-matic'}</span>` +
  `<span class="shell-stamp-line" data-shell="stamp-line" data-astro-cid-f>01 DEC 2026 · rev 4218de0</span></div></div></footer></body></html>`;
const FOOT_CSS =
  'a{color:var(--vermilion);text-decoration:underline}a:hover{color:var(--brown)}' +
  '.shell-ground{position:relative;background-color:var(--brown);background-image:url(/texture/brun-rouille.webp);color:var(--cream)}' +
  '.shell-inner{display:flex;font-family:var(--font-mono);text-shadow:1px 1px 0 var(--ink)}' +
  '.shell-stamp[data-astro-cid-f]{display:grid;border:4px double var(--cream);color:var(--cream);text-transform:uppercase}' +
  '.shell-foot[data-astro-cid-f] a[data-astro-cid-f]{color:var(--cream);text-decoration-color:var(--mustard)}' +
  '.shell-foot[data-astro-cid-f] a[data-astro-cid-f]:hover{color:var(--cream);text-decoration-color:var(--cream)}' +
  '.shell-stamp-engine[data-astro-cid-f] a[data-astro-cid-f]{text-decoration-line:none}.shell-stamp-engine[data-astro-cid-f] a[data-astro-cid-f]:hover{text-decoration-line:underline}';
// The rusty tile's lightest pixel, as dist/ serves it (scripts/check-dist.mjs prints it): cream is 5.15:1 on it.
const RUST_LIGHT = { r: 0x6e, g: 0x47, b: 0x2c };
const foot = (css, html = FOOT_HTML()) => footerContrastProblems(html, css, RUST_LIGHT, 'p').join('\n');

test('11. the footer\'s texts (ticket #35): each at 4.5:1 on the brown — the rusty tile\'s lightest pixel and the brown token — at rest, under the pointer, focused, pressed; the cascade decides, scope included; under 4.5:1 fails', () => {
  assert.ok(contrast(token('cream'), RUST_LIGHT) >= STAMP_CONTRAST, `cream on the lightest pixel: ${contrast(token('cream'), RUST_LIGHT).toFixed(2)}`);
  assert.equal(foot(FOOT_CSS), '');
  assert.equal(foot(FOOT_CSS, FOOT_HTML(false)), '', 'the stamp without a link (the simulator)');
  assert.equal(foot(SITE_CSS, FOOT_HTML().replaceAll(' data-astro-cid-f', '')), '', 'the styles of src/ as written');
  // The layout's `a:hover` (brown) does not reach the footer's links: the footer's own rule is more specific.
  assert.doesNotMatch(foot(FOOT_CSS), /brown/);
  // The footer's scoped `a` rule outranks the layout's `a:hover` even without its own hover rule ((0,3,1)
  // over (0,1,1)); unscoped and written before it, it is outranked under the pointer: brown on brown.
  assert.equal(foot(FOOT_CSS.replace('.shell-foot[data-astro-cid-f] a[data-astro-cid-f]:hover{color:var(--cream);text-decoration-color:var(--cream)}', '')), '');
  const unscoped = '.shell-ground{background-color:var(--brown);background-image:url(/texture/brun-rouille.webp);color:var(--cream)}.shell-foot a{color:var(--cream)}a{color:var(--vermilion)}a:hover{color:var(--brown)}';
  const early = foot(unscoped, FOOT_HTML().replaceAll(' data-astro-cid-f', ''));
  assert.match(early, /the footer's text « GitHub · @zUrp-Embedded » \(<a>\[data-shell="org"\]\) is #4a2e1b on the rusty tile's lightest pixel #6e472c, 1\.\d\d:1 under the pointer — under 4\.5:1/);
  assert.doesNotMatch(early, /at rest/, 'at rest the later `a` rule is less specific: the footer\'s cream wins');
  // The mustard under the pointer, the hover of before: 3.3:1 on the lightest pixel.
  const mustard = foot(FOOT_CSS.replace('a[data-astro-cid-f]:hover{color:var(--cream)', 'a[data-astro-cid-f]:hover{color:var(--mustard)'));
  assert.match(mustard, /« GitHub · @zUrp-Embedded » \(<a>\[data-shell="org"\]\) is #d29a2c on the rusty tile's lightest pixel #6e472c, \d\.\d\d:1 under the pointer — under 4\.5:1 \(its colour var\(--mustard\)\)/);
  assert.match(mustard, /« zurp-o-matic » .* pressed/);
  assert.doesNotMatch(mustard, /at rest/, 'at rest the text stays cream');
  // A text of the left side: faded, or in a colour too dark; a rule of another scope does not reach it.
  assert.match(foot(`${FOOT_CSS}.shell-foot-id[data-astro-cid-f]{opacity:.6}`), /« zUrp Embedded » \(\.shell-foot-name\) is #\w{6} on the rusty tile's lightest pixel #6e472c, \d\.\d\d:1 at rest — under 4\.5:1 \(its colour var\(--cream\) at opacity 0\.6\)/);
  assert.match(foot(`${FOOT_CSS}[data-shell=owner][data-astro-cid-f]{color:var(--brown-light)}`), /« A division of zUrp Industries\. » \(<p>\[data-shell="owner"\]\) is #7a4a26 on the rusty tile's lightest pixel/);
  assert.match(foot(`${FOOT_CSS}.shell-stamp-line[data-astro-cid-f]{color:var(--ink-soft)}`), /« 01 DEC 2026 · rev 4218de0 » \(\.shell-stamp-line\) is #6b5236 on the brown #4a2e1b/);
  assert.equal(foot(`${FOOT_CSS}.shell-stamp-line[data-astro-cid-x]{color:var(--ink-soft)}`), '', 'another component\'s rule');
  assert.equal(foot(`${FOOT_CSS}.shell-stamp-line[data-astro-cid-f]:hover{color:var(--cream)}`), '');
  // What cannot be read is said.
  assert.match(foot(`${FOOT_CSS}.shell-stamp-by[data-astro-cid-f]{color:rgb(calc(1*200),0,0)}`), /« Stamped & filed by » .* has the colour rgb\(calc\(1\*200\),0,0\), which cannot be read/);
  assert.match(foot(`${FOOT_CSS}.shell-stamp[data-astro-cid-f]{background-image:url(/texture/papier-carte.webp)}`), /lies on url\(\/texture\/papier-carte\.webp\), which cannot be read/);
  assert.match(footerContrastProblems('<html><body><footer data-shell="footer"></footer></body></html>', FOOT_CSS, RUST_LIGHT, 'p').join('\n'), /the footer \[data-shell="footer"\] holds no text/);
});

test('11b. the line of the build in the footer\'s stamp (ticket #204): to be selected, no hand of a link on it, nothing of the stamp over it — a rule that takes its selection or the pointer away, on it or around it, a pseudo-element or a position in the stamp fail', () => {
  const line = (css, html = FOOT_HTML()) => stampLineProblems(html, css, 'p').join('\n');
  assert.equal(line(FOOT_CSS), '');
  assert.equal(line(FOOT_CSS, FOOT_HTML(false)), '', 'without a link (the simulator)');
  assert.equal(line(SITE_CSS, FOOT_HTML().replaceAll(' data-astro-cid-f', '')), '', 'the styles of src/ as written');
  // The selection, the pointer, the hand: on the line, on an ancestor, under a media query or a state.
  assert.match(line(`${FOOT_CSS}.shell-stamp-line[data-astro-cid-f]{user-select:none}`), /`\.shell-stamp-line\[data-astro-cid-f\]` takes from the line of the build, in the footer's stamp, its selection \(user-select: none\)/);
  for (const rule of ['body{-webkit-user-select:none}', '*{user-select:none}', '.shell-stamp:hover{user-select:none}', '@media (pointer:coarse){.shell-foot span{user-select:none}}', '.shell-stamp-line{user-select:all}']) assert.match(line(FOOT_CSS + rule), /its selection \(/, rule);
  for (const rule of ['.shell-stamp-line{pointer-events:none}', '.shell-foot{pointer-events:none}']) assert.match(line(FOOT_CSS + rule), /the pointer \(pointer-events: none\)/, rule);
  assert.match(line(`${FOOT_CSS}.shell-stamp{cursor:pointer}`), /the text's cursor, as if it were a link \(cursor: pointer\)/);
  // A link stretched over the whole stamp: by its pseudo-element, by its own position.
  const stretched = '.shell-stamp-engine[data-astro-cid-f] a[data-astro-cid-f]:after{content:"";position:absolute;inset:0}';
  assert.match(line(`${FOOT_CSS}.shell-stamp{position:relative}${stretched}`), /`[^`]*a\[data-astro-cid-f\]:after` draws a pseudo-element in the footer's stamp \(content: ""\), expected none/);
  assert.match(line(`${FOOT_CSS}.shell-stamp::before{content:"x"}`), /draws a pseudo-element/);
  assert.match(line(`${FOOT_CSS}.shell-stamp ::before{content:""}`), /draws a pseudo-element/);
  assert.match(line(`${FOOT_CSS}.shell-stamp a{position:absolute;inset:0}`), /`\.shell-stamp a` positions a part of the footer's stamp \(position: absolute\)/);
  // What does not reach the line passes: another element, a pseudo-element without content or outside the stamp.
  assert.equal(line(`${FOOT_CSS}.shell-stamp{position:relative}.file-tabs{user-select:none}.shell-stamp a{cursor:pointer}*::before{box-sizing:border-box}.shell-ground::before{content:"";position:absolute;pointer-events:none}.shell-stamp-line{user-select:text}`), '');
  assert.match(line(FOOT_CSS, FOOT_HTML().replace(' data-shell="stamp-line"', '')), /has no line of the build \[data-shell="stamp-line"\]/);
});

test('11c. the engine\'s name in the stamp (ticket #204), in the styles of src/: at rest as the other lines, without an underline; underlined under the pointer; its ring the footer\'s, cream', () => {
  const rules = cssRules(styles('src/components/v2/Footer.astro'));
  const said = (selector, property) => rules.filter((r) => r.selectors.includes(selector)).flatMap((r) => r.declarations).filter((d) => d.property === property).at(-1)?.value;
  assert.equal(said('.shell-stamp-engine a', 'text-decoration-line'), 'none');
  assert.equal(said('.shell-stamp-engine a:hover', 'text-decoration-line'), 'underline');
  assert.equal(said('.shell-foot a:focus-visible', 'outline-color'), 'var(--cream)');
  assert.ok(!rules.some((r) => r.selectors.some((s) => /\.shell-stamp(-line|-by)?:hover/.test(s))), 'the rest of the stamp shows no sign of a link');
});

// The button of the languages as the shell's header draws it in each of its forms (src/components/v2/LangChoice.astro,
// ticket #79): on the home page in the full header and in the bar that fades in, English shown.
const NAV =
  '<nav class="lang-choices" aria-label="Language" data-langs>' +
  '<button type="button" class="lang-choice" lang="en" data-lang-choice="en" aria-pressed="true">EN</button>' +
  '<button type="button" class="lang-choice" lang="fr" data-lang-choice="fr" aria-pressed="false">FR</button></nav>';
const NAV_HTML =
  `<!DOCTYPE html><html lang="en"><body><header class="shell-full" data-shell="header"><div class="shell-ground shell-framed"></div>${NAV}</header>` +
  `<div class="shell-compact shell-fade" data-shell="bar" inert><div class="shell-ground"></div>${NAV}</div><main>Page</main></body></html>`;
const choices = (css, html = NAV_HTML) => langChoiceContrastProblems(html, css, RUST_LIGHT, 'p').join('\n');

test('12. the button of the languages on the shell\'s brown (tickets #75, #79), in each form of the header: each choice\'s text at 4.5:1 — the one shown cream with brown letters, the others cream on the rusty tile, read at its lightest pixel — in every state; its focus ring the brown grounds\' cream ring, alone', () => {
  assert.equal(choices(SITE_CSS), '', 'the styles of src/ as written');
  assert.equal(focus(SITE_CSS), '');
  assert.equal(rings(SITE_CSS), '');
  // The ring of before ticket #75, the global orange one, made for the cream of the page: on the brown,
  // 1.91:1, under 3:1.
  assert.match(rings(SITE_CSS + '.lang-choice:focus-visible{outline:2px solid var(--orange)}'), /`\.lang-choice:focus-visible`'s ring \(var\(--orange\)\) is 1\.91:1 on the lightest pixel of the rusty tile #7e563b, expected at least 3:1/);
  assert.match(focus(SITE_CSS + '.lang-choice:focus-visible{box-shadow:0 0 0 4px var(--ink)}'), /`\.lang-choice:focus-visible` draws a shadow \(0 0 0 4px var\(--ink\)\) on the brown/);
  // A choice's text too faint on the brown, or the shown one in mustard on its cream.
  assert.match(choices(SITE_CSS + '.lang-choice{color:var(--brown-light)}'), /the language button's text « FR » \(\.lang-choice\) is #7a4a26 on the rusty tile's lightest pixel #6e472c, \d\.\d\d:1 at rest — under 4\.5:1/);
  assert.match(choices(SITE_CSS + ".lang-choice[aria-pressed='true']{color:var(--mustard)}"), /the language button's text « EN » \(\.lang-choice\) is #d29a2c on #efe6d0, 2\.01:1 at rest/);
  assert.match(choices(SITE_CSS + '.lang-choice:hover{color:var(--ink)}'), /« FR » .* under the pointer/);
  // The bar's fade (`.shell-fade` opacity var(--shell-p, 0)) fades the bar whole, its brown with its
  // button: not the button's contrast (ticket #79). An opacity from the button down still counts.
  assert.match(SITE_CSS, /\.shell-fade \{[^}]*opacity: var\(--shell-p, 0\)/, 'the bar that holds a button fades');
  assert.match(choices(SITE_CSS + '.lang-choices{opacity:.5}'), /the language button's text « FR » \(\.lang-choice\) is #\w+ on the rusty tile's lightest pixel #6e472c, \d\.\d\d:1 at rest — under 4\.5:1 \(its colour var\(--cream\) at opacity 0\.5\)/);
  assert.match(choices(SITE_CSS + '.lang-choice{opacity:.5}'), /« EN » .* at opacity 0\.5/);
  // A ground it cannot read: said, never passed; no button, no text to read.
  assert.match(choices(SITE_CSS + '.lang-choice{background:transparent}'), /the language button's text « FR » \(\.lang-choice\) lies on url\(\/texture\/papier-creme\.webp\), which cannot be read/);
  assert.match(choices(SITE_CSS, '<html><body><nav data-langs></nav></body></html>'), /the button of the languages \[data-langs\] holds no text/);
});

// The words of the header in its two forms, and the head of the home page's registration slip (ticket #174).
const WORDS_HTML =
  '<!DOCTYPE html><html lang="en"><body><header class="shell-full" data-shell="header"><div class="shell-ground shell-framed"><div class="shell-full-inner"><h1></h1>' +
  '<div class="shell-words" data-shell="words"><p class="shell-devise" data-shell="devise">Motto</p><p class="shell-small-print" data-shell="small-print">Small</p></div></div></div></header>' +
  '<div class="shell-compact shell-fade" data-shell="bar" inert><div class="shell-ground"><div class="shell-compact-inner"><div class="shell-words" data-shell="words"><p class="shell-devise" data-shell="devise">Motto</p><p class="shell-small-print" data-shell="small-print">Small</p></div></div></div></div>' +
  '<main><div class="registry-wrap"><div class="bureau shell-ground" data-home="bureau"><div class="bureau-rule"><p class="bureau-title">Bureau</p><p class="bureau-motto"><span>Filed.</span></p></div></div></div></main></body></html>';

test('12b. the header\'s words and the Bureau\'s on the shell\'s brown as rendered (ticket #174): each text at 4.5:1, in either form of the header and at the head of the registration slip; any transparency, or another colour, fails; the fade of the words as the bar comes in does not count', () => {
  const RENDERED = { ...parseColour('#875e44'), name: "the shell's brown as rendered" };
  const texts = (css, html = WORDS_HTML, page = { bureau: true }) => shellWordsContrastProblems(html, css, RENDERED, 'p', page).join('\n');
  assert.equal(texts(SITE_CSS), '', 'the styles of src/ as written');
  assert.match(SITE_CSS, /\.shell-full-inner > \* \{\s*opacity: calc\(1 - var\(--shell-p, 0\)\);/, 'the full header\'s words fade as the bar comes in');
  // The cream is 4.56:1 there: no room for a transparency, however light.
  assert.match(texts(`${SITE_CSS}.shell-small-print{opacity:.95}`), /the header's text « Small » \(\.shell-small-print\) is #\w+ on the shell's brown as rendered #875e44, 4\.\d\d:1 at rest — under 4\.5:1 \(its colour var\(--cream\) at opacity 0\.95\)/);
  assert.match(texts(`${SITE_CSS}.shell-full .shell-words{opacity:.5}`), /« Motto » .* at opacity 0\.5/);
  assert.match(texts(`${SITE_CSS}.shell-full-inner > *{opacity:calc(.9 - var(--shell-p,0))}`), /lies under the opacity calc\(\.9 - var\(--shell-p,0\)\), which cannot be read/);
  assert.match(texts(`${SITE_CSS}.shell-compact .shell-devise{color:var(--manila)}`), /the header's text « Motto » \(\.shell-devise\) is #e3c98f on the shell's brown/);
  assert.match(texts(`${SITE_CSS}.bureau-motto{color:var(--mustard)}`), /the Bureau's text « Filed\. » \(<span>\) is #d29a2c on the shell's brown/);
  // A page without one of them: said.
  assert.match(texts(SITE_CSS, '<html><body></body></html>'), /the header's words \[data-shell="words"\] holds no text[\s\S]*the head of the registration slip \[data-home="bureau"\] holds no text/);
  assert.equal(texts(SITE_CSS, WORDS_HTML.replace(/<main>[\s\S]*<\/main>/, ''), {}), '', 'a product page has no Bureau');
});

// --- The shell's brown as rendered (ticket #76) ---------------------------------------------------

// feTurbulence as Filter Effects 1 gives its reference code (§ 15.25, feTurbulence): the noise of the
// grain's SVG, to see how opaque its colour matrix makes it.
const BSize = 0x100;
const BM = 0xff;
const PerlinN = 0x1000;
function lattice(seed) {
  const [m, a, q, r] = [2147483647, 16807, 127773, 2836];
  const random = (s) => {
    const next = a * (s % q) - r * Math.trunc(s / q);
    return next <= 0 ? next + m : next;
  };
  let s = seed <= 0 ? -(seed % (m - 1)) + 1 : Math.min(seed, m - 1);
  const selector = new Int32Array(BSize + BSize + 2);
  const gradient = [0, 1, 2, 3].map(() => Array.from({ length: BSize + BSize + 2 }, () => [0, 0]));
  let i;
  for (let k = 0; k < 4; k++) {
    for (i = 0; i < BSize; i++) {
      selector[i] = i;
      for (let j = 0; j < 2; j++) gradient[k][i][j] = (((s = random(s)) % (BSize + BSize)) - BSize) / BSize;
      const n = Math.hypot(gradient[k][i][0], gradient[k][i][1]);
      gradient[k][i] = [gradient[k][i][0] / n, gradient[k][i][1] / n];
    }
  }
  while (--i) {
    const k = selector[i];
    const j = (s = random(s)) % BSize;
    selector[i] = selector[j];
    selector[j] = k;
  }
  for (i = 0; i < BSize + 2; i++) {
    selector[BSize + i] = selector[i];
    for (let k = 0; k < 4; k++) gradient[k][BSize + i] = [...gradient[k][i]];
  }
  return { selector, gradient };
}
function noise2(L, channel, vx, vy, stitch) {
  const curve = (t) => t * t * (3 - 2 * t);
  const lerp = (t, a, b) => a + t * (b - a);
  let t = vx + PerlinN;
  let [bx0, bx1] = [Math.trunc(t) & BM, (Math.trunc(t) + 1) & BM];
  const rx0 = t - Math.trunc(t);
  t = vy + PerlinN;
  let [by0, by1] = [Math.trunc(t) & BM, (Math.trunc(t) + 1) & BM];
  const ry0 = t - Math.trunc(t);
  const [rx1, ry1] = [rx0 - 1, ry0 - 1];
  if (bx0 >= stitch.wrapX) bx0 -= stitch.width;
  if (bx1 >= stitch.wrapX) bx1 -= stitch.width;
  if (by0 >= stitch.wrapY) by0 -= stitch.height;
  if (by1 >= stitch.wrapY) by1 -= stitch.height;
  [bx0, bx1, by0, by1] = [bx0 & BM, bx1 & BM, by0 & BM, by1 & BM];
  const { selector: S, gradient } = L;
  const g = gradient[channel];
  const [i, j] = [S[bx0], S[bx1]];
  const dot = (b, x, y) => x * g[b][0] + y * g[b][1];
  const [sx, sy] = [curve(rx0), curve(ry0)];
  return lerp(sy, lerp(sx, dot(S[i + by0], rx0, ry0), dot(S[j + by0], rx1, ry0)), lerp(sx, dot(S[i + by1], rx0, ry1), dot(S[j + by1], rx1, ry1)));
}
/** The fractal noise of one channel at (x, y), stitched on a tile `size` px wide, as feTurbulence computes it. */
function fractalNoise(L, channel, x, y, { frequency, octaves, size }) {
  const lo = Math.floor(size * frequency) / size;
  const hi = Math.ceil(size * frequency) / size;
  const f = frequency / lo < hi / frequency ? lo : hi;
  const width = Math.trunc(size * f + 0.5);
  const stitch = { width, height: width, wrapX: Math.trunc(PerlinN + width), wrapY: Math.trunc(PerlinN + width) };
  let [sum, vx, vy, ratio] = [0, x * f, y * f, 1];
  for (let o = 0; o < octaves; o++) {
    sum += noise2(L, channel, vx, vy, stitch) / ratio;
    [vx, vy, ratio] = [vx * 2, vy * 2, ratio * 2];
    stitch.width *= 2;
    stitch.height *= 2;
    stitch.wrapX = 2 * stitch.wrapX - PerlinN;
    stitch.wrapY = 2 * stitch.wrapY - PerlinN;
  }
  return sum;
}

// The lightest pixel of dist/texture/brun-rouille.webp as the CI's build serves it (scripts/check-dist.mjs prints it).
const SERVED_LIGHTEST = { r: 124, g: 87, b: 65 };
const tileOf = (...pixels) => ({ data: Uint8Array.from(pixels.flatMap((p) => [p.r, p.g, p.b])), width: pixels.length, height: 1, channels: 3 });
const at = (opacity) => ({ ...SHELL_MATTER, grain: { ...SHELL_MATTER.grain, opacity } });

test('13. the shell\'s brown as rendered (ticket #76): the tile under the veil and the grain, at the lightest the grain can make it — the setting\'s 0.6 leaves the cream of the footer under 4.5:1, the 0.45 delivered keeps it; the rings and the footer are measured there', () => {
  // What the grain's colour matrix can write: a grey of 0.5 in linearRGB, 188/255 in sRGB, at an alpha up to 1.
  const bounds = grainBounds(SHELL_MATTER.grain.svg);
  assert.deepEqual(bounds.grey.map((g) => Math.round(g * 255)), [188, 188, 188]);
  assert.equal(bounds.alpha, 1);
  assert.deepEqual(grainBounds(SHELL_MATTER.grain.svg.replace('<filter ', "<filter color-interpolation-filters='sRGB' ")).grey, [0.5, 0.5, 0.5], 'read in sRGB when the SVG asks for it');
  assert.equal(grainBounds(SHELL_MATTER.grain.svg.replace('1.6 -.3', '.5 0')).alpha, 0.5);
  assert.equal(grainBounds('<svg/>'), null);
  // That alpha is reached: the noise of the setting (fractalNoise, .9, 2 octaves, stitched on its 160 px
  // tile, seed 0) passes A = 0.8125, where 1.6 A − 0.3 = 1, on the pixels of the tile itself.
  const L = lattice(0);
  let most = -Infinity;
  let full = 0;
  for (let y = 0; y < 160; y++) {
    for (let x = 0; x < 160; x++) {
      const A = (fractalNoise(L, 3, x, y, { frequency: 0.9, octaves: 2, size: 160 }) + 1) / 2;
      most = Math.max(most, A);
      if (1.6 * A - 0.3 >= 1) full++;
    }
  }
  assert.ok(most > 0.8125, `the noise's highest alpha before the matrix: ${most.toFixed(4)}`);
  assert.ok(full > 0, `${full} pixel(s) of the 160 px tile at full alpha`);
  // The rendered brown: lighter than the tile alone (the grey of the grain lightens a brown in overlay).
  const cream = token('cream');
  const set = shellGroundLightest(tileOf(SERVED_LIGHTEST), at(SHELL_MATTER.grain.set));
  const delivered = shellGroundLightest(tileOf(SERVED_LIGHTEST));
  assert.equal(delivered.grain, 0.45);
  assert.ok(contrast(cream, SERVED_LIGHTEST) >= STAMP_CONTRAST, 'on the tile alone the setting would pass');
  assert.ok(contrast(cream, set) < STAMP_CONTRAST, `at the setting's 0.6: ${contrast(cream, set).toFixed(2)}:1`);
  assert.ok(contrast(cream, delivered) >= STAMP_CONTRAST, `at 0.45: ${contrast(cream, delivered).toFixed(2)}:1`);
  assert.ok(contrast(cream, shellGroundLightest(tileOf(SERVED_LIGHTEST), at(0.5))) < STAMP_CONTRAST, 'the next 5 % step, 0.5, fails: 0.45 is the highest that holds');
  assert.ok(contrast(cream, delivered) < contrast(cream, SERVED_LIGHTEST), 'the rendered brown is lighter than the tile alone');
  // The lightest of the tile, not its first pixel: a darker pixel first changes nothing.
  assert.deepEqual(shellGroundLightest(tileOf({ r: 40, g: 25, b: 15 }, SERVED_LIGHTEST)), delivered);
  // The footer and the rings, measured there.
  const ground = (g) => ({ ...g, name: "the shell's brown as rendered" });
  assert.equal(footerContrastProblems(FOOT_HTML(), FOOT_CSS, ground(delivered), 'p').join('\n'), '');
  assert.match(footerContrastProblems(FOOT_HTML(), FOOT_CSS, ground(set), 'p').join('\n'), /the footer's text « zUrp Embedded » \(\.shell-foot-name\) is #efe6d0 on the shell's brown as rendered #\w{6}, 4\.\d\d:1 at rest — under 4\.5:1/);
  assert.equal(brownRingProblems(SITE_CSS, ground(delivered), 'p').join('\n'), '');
  assert.match(brownRingProblems(SITE_CSS + '.shell-home:focus-visible{outline-color:var(--mustard)}', ground(delivered), 'p').join('\n'), /`\.shell-home:focus-visible`'s ring \(var\(--mustard\)\) is \d\.\d\d:1 on the shell's brown as rendered #\w{6}, expected at least 3:1/);
});
