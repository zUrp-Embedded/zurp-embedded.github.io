// The tests of the guard of the charte rév. C, § 10, A11Y-01 and A11Y-02, in the part read without a
// browser (scripts/lib/check-a11y.mjs): the focus ring orange edged with ink on the light grounds, the
// filing tabs never clipped and their band opaque down to its dark strip (ticket #96), the « MEASURED » stamp's text at 4.5:1, the tables with their header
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

import { BROWN_FOCUS, FILE_BAND_STRIP, PILL_CONTRAST, PILL_STATES, RING_CONTRAST, STAMP_CONTRAST, brownRingProblems, contrast, fileBandGroundProblems, fileTabClipProblems, focusRingProblems, footerContrastProblems, grainBounds, langChoiceContrastProblems, pillContrastProblems, shellGroundLightest, stampContrastProblems, tableProblems } from '../scripts/lib/check-a11y.mjs';
import { SHELL_MATTER } from '../scripts/lib/check-shell.mjs';
import { PALETTE, parseColour } from '../scripts/lib/check-charte.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/** The <style> blocks of a source file of src/, as written. */
const styles = (file) => [...readFileSync(resolve(ROOT, file), 'utf8').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const SOURCES = ['src/layouts/V2Layout.astro', 'src/components/v2/SiteHeader.astro', 'src/components/v2/Footer.astro', 'src/components/v2/PosterTile.astro', 'src/components/v2/Block.astro', 'src/pages/index.astro', 'src/pages/[slug]/index.astro', 'src/components/v2/MeasurementsSection.astro', 'src/components/v2/FileStatusSection.astro'];
/** The look of the button of the languages, written inline in the <head> of every page (src/components/v2/LangHead.astro, LOOK). */
const LANG_LOOK = readFileSync(resolve(ROOT, 'src/components/v2/LangHead.astro'), 'utf8').match(/const LOOK = `([\s\S]*?)`;/)[1];
const SITE_CSS = SOURCES.map(styles).join('\n') + LANG_LOOK;
const token = (name) => parseColour(PALETTE[name]);

// The focus rules as the build writes them.
const RING = 'a:focus-visible,button:focus-visible{outline:2px solid var(--orange);outline-offset:1px;box-shadow:0 0 0 4px var(--ink)}';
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
  // In a @media only, it is not the site's ring.
  assert.match(focus(`@media (min-width:1px){${RING}}` + BROWN), /no rule draws the focus ring/);
});

test('3. no other focus rule redraws the ring; the brown grounds keep theirs, without the ink edge', () => {
  assert.deepEqual(BROWN_FOCUS.map((b) => [b.selector, b.token]), [['.shell-home:focus-visible', 'cream'], ['.shell-foot a:focus-visible', 'cream'], ['.lang-choice:focus-visible', 'cream']]);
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

// The filing tabs as the build writes them (ticket #29, then #81, then #96): edged and rounded, nothing
// on ::before; in one row that scrolls inside the band, the open tab coming down under its edge over the
// band's dark strip to its bottom.
const TABS =
  RING +
  'html:has(.file-band){--file-band-h:54px}' +
  '.file-band[data-astro-cid-x]{position:sticky;top:var(--shell-bar-h,95px);z-index:40;height:var(--file-band-h);display:flex;align-items:stretch;gap:12px;padding:0 6px;background-image:linear-gradient(var(--brown),var(--brown)),linear-gradient(var(--brown),var(--brown)),linear-gradient(var(--paper),var(--paper));background-size:100% 1.5px,100% 12px,100% calc(100% - 17.5px);background-position:left 0 bottom 16px,left 0 bottom 4px,left 0 top 0;background-repeat:no-repeat}' +
  '.file-tabs[data-astro-cid-x]{position:relative;flex:1 1 0;min-width:0;height:100%;display:flex;flex-wrap:nowrap;align-items:flex-end;gap:6px;padding:6px 6px 4px;overflow-x:auto;overflow-y:hidden;scroll-padding-inline:6px;scrollbar-width:none}' +
  '.file-tab[data-astro-cid-x]{flex:none;display:block;height:32px;margin-bottom:12px;padding:6px 12px;border:1.5px solid var(--brown);border-radius:4px;color:var(--brown);font-family:var(--font-display);font-stretch:112%;font-weight:800;font-size:14px;text-transform:uppercase;text-decoration:none;white-space:nowrap}' +
  '.file-tab[data-astro-cid-x]:first-child{margin-left:auto}.file-tab[data-astro-cid-x]:last-child{margin-right:auto}' +
  '.file-tab[data-astro-cid-x]:hover{color:var(--ink);text-decoration:underline}' +
  '@supports selector(:has(*)){.file:not(:has(.file-sheets :target)) .file-tab:first-child,.file:has(.file-sheets>:nth-child(1):target,.file-sheets>:nth-child(1) :target) .file-tab:nth-child(1){height:44px;margin-bottom:0;padding-top:4.5px;border-top:3px solid var(--orange);border-bottom-color:transparent;background-color:var(--paper);color:var(--ink)}}';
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
  assert.match(tabs(TABS.replace('height:44px;', 'height:50px;')), /takes 50 px of height, its margins with it, in a row that gives 44 px inside its padding: it, and its ring, are cut/);
  assert.match(tabs(TABS.replace('height:32px;margin-bottom:12px;', 'height:32px;margin-bottom:18px;')), /a filing tab \(`\.file-tab`\) takes 50 px/);
  assert.match(tabs(TABS + '.file-tab[data-astro-cid-x]:nth-child(2){position:relative;top:8px}'), /is moved \(top: 8px\)/);
  assert.match(tabs(TABS.replace('height:32px;', '')), /a filing tab \(`\.file-tab`\) has no fixed height/);
  assert.match(tabs(TABS.replace('html:has(.file-band){--file-band-h:54px}', '')), /the height of the row of the filing tabs .* is "var\(--file-band-h\)"/);
  // A wider ring needs more room: the reach is read from the ring itself.
  assert.match(tabs(TABS.replace('box-shadow:0 0 0 4px var(--ink)', 'box-shadow:0 0 0 7px var(--ink)')), /under the 7 px the focus ring reaches past a tab/);
  // `clip-path: none` clips nothing; a shape on a pseudo-element does not touch the link's ring; a hover moves nothing.
  assert.equal(tabs(TABS + '.file-tab[data-astro-cid-x]{clip-path:none}'), '');
  assert.equal(tabs(TABS + '.file-tab[data-astro-cid-x]:before{clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 100%,0 100%)}'), '');
  // The sources: the tabs of the mock-up, edged and rounded, never clipped (ticket #29).
  const page = styles('src/pages/[slug]/index.astro');
  assert.match(page, /\.file-tab \{[^}]*border: 1\.5px solid var\(--brown\);[^}]*border-radius: 4px;[^}]*font-family: var\(--font-display\);[^}]*font-weight: 800;[^}]*text-transform: uppercase;/);
  assert.doesNotMatch(page, /clip-path/, 'nothing clipped on the page');
});

// The band's ground (ticket #96): its layers as the build writes them in TABS, and as one shorthand.
const BAND_LAYERS =
  'background-image:linear-gradient(var(--brown),var(--brown)),linear-gradient(var(--brown),var(--brown)),linear-gradient(var(--paper),var(--paper));background-size:100% 1.5px,100% 12px,100% calc(100% - 17.5px);background-position:left 0 bottom 16px,left 0 bottom 4px,left 0 top 0;background-repeat:no-repeat';
const BAND_SHORTHAND =
  'background:linear-gradient(var(--brown),var(--brown)) left 0 bottom 16px/100% 1.5px no-repeat,linear-gradient(var(--brown),var(--brown)) left 0 bottom 4px/100% 12px no-repeat,linear-gradient(var(--paper),var(--paper)) left 0 top 0/100% calc(100% - 17.5px) no-repeat';
/** The band of ticket #81: 48 px, the paper down to its edge 10 px over its bottom, the 10 px under it left to the page; the closed tabs 6 px over the row's bottom, the open one at it. */
const BAND_81 = TABS.replace('--file-band-h:54px', '--file-band-h:48px')
  .replace(BAND_LAYERS, 'background-image:linear-gradient(var(--brown),var(--brown)),linear-gradient(var(--paper),var(--paper));background-size:100% 1.5px,100% calc(100% - 10px);background-position:left 0 bottom 10px,left 0 top 0;background-repeat:no-repeat')
  .replace('height:32px;margin-bottom:12px;', 'height:32px;margin-bottom:6px;')
  .replace('{height:44px;margin-bottom:0;', '{height:38px;margin-bottom:0;');
const ground = (css) => fileBandGroundProblems(css, 'p').join('\n');

test('4b. the band of the filing tabs (ticket #96): opaque from its top to the bottom of the 12 px of --brown under its edge, stuck or not — nothing scrolling under it shows through —, the open tab over that strip to its bottom', () => {
  assert.deepEqual({ ...FILE_BAND_STRIP }, { height: 12, token: 'brown' });
  assert.ok(TABS.includes(BAND_LAYERS) && BAND_81 !== TABS, 'the fixtures');
  assert.equal(ground(SITE_CSS), '', 'the styles of src/ as written');
  assert.match(ground(SITE_CSS.replace('linear-gradient(var(--brown), var(--brown)), linear-gradient(var(--brown), var(--brown)),', 'linear-gradient(var(--brown), var(--brown)), linear-gradient(transparent, transparent),')), /is not opaque .* from 38 to 50 px/, 'the styles of src/, their strip made transparent');
  assert.equal(ground(TABS), '');
  assert.equal(ground(TABS.replace(BAND_LAYERS, BAND_SHORTHAND)), '', 'the shorthand, read as its layers');
  assert.equal(ground(TABS.replace(BAND_LAYERS, `background-color:var(--brown);${BAND_LAYERS.replace('linear-gradient(var(--brown),var(--brown)),linear-gradient(var(--brown),var(--brown)),', '').replace('100% 1.5px,100% 12px,', '').replace('left 0 bottom 16px,left 0 bottom 4px,', '')}`)), '', 'the strip as the colour under the paper');
  // The band of ticket #81: under its edge, 10 px left to the page, the text scrolling under it seen there.
  assert.match(ground(BAND_81), /`\.file-band`\) is not opaque \(no layer and no background colour\) from 38 to 50 px under its top: expected opaque from its top to the bottom of the dark strip under its edge, the strip 12 px of --brown \(38 to 50 px\)/);
  assert.match(ground(BAND_81), /the dark strip under the edge of the band of the filing tabs ends at 50 px, under the band's bottom \(48 px\)/);
  assert.match(ground(BAND_81), /the open filing tab comes down to 44 px from the band's top, the dark strip under its edge \(38 px\) ends at 50 px/);
  // The strip made transparent, translucent, or of another colour: the guard bites.
  const strip = (layer) => TABS.replace('linear-gradient(var(--brown),var(--brown)),linear-gradient(var(--paper),var(--paper))', `${layer},linear-gradient(var(--paper),var(--paper))`);
  assert.match(ground(strip('linear-gradient(transparent,transparent)')), /is not opaque \(the layer linear-gradient\(transparent,transparent\) \(100% 12px, left 0 bottom 4px, no-repeat\), over no layer and no background colour\) from 38 to 50 px/);
  assert.match(ground(TABS.replace(BAND_LAYERS, BAND_SHORTHAND.replace('linear-gradient(var(--brown),var(--brown)) left 0 bottom 4px', 'linear-gradient(#0000,#0000) left 0 bottom 4px'))), /is not opaque .* from 38 to 50 px/, 'in the shorthand too');
  assert.match(ground(strip('linear-gradient(rgba(74,46,27,.6),rgba(74,46,27,.6))')), /is not opaque .* from 38 to 50 px/);
  assert.match(ground(strip('linear-gradient(var(--brown),transparent)')), /is not opaque .* from 38 to 50 px/, 'a strip fading out');
  assert.match(ground(strip('linear-gradient(var(--orange),var(--orange))')), /is not --brown \(the layer linear-gradient\(var\(--orange\),var\(--orange\)\).* from 38 to 50 px/);
  assert.match(ground(TABS.replace('100% 12px', '100% 6px')), /is not opaque .* from 38 to 44 px/, 'a strip of 6 px: the 6 px under the edge open');
  assert.match(ground(TABS.replace('100% 12px', '60% 12px')), /is not opaque .* from 38 to 50 px/, 'a strip short of the band\'s width');
  // The paper over the edge: a hole in it shows the text too.
  assert.match(ground(TABS.replace('calc(100% - 17.5px)', 'calc(100% - 27.5px)')), /is not opaque .* from 26.5 to 36.5 px/);
  // Stuck, under a media query, at an opacity: every state of the band.
  assert.match(ground(TABS + '.file-band[data-astro-cid-x][data-stuck]{background-size:100% 1.5px,100% 2px,100% calc(100% - 17.5px)}'), /\(`\.file-band\[data-stuck\]`\) is not opaque .* from 38 to 48 px/);
  assert.match(ground(TABS + '@media (max-width:640px){.file-band[data-astro-cid-x]{background-image:linear-gradient(var(--paper),var(--paper))}}'), /\(`\.file-band \(@media \(max-width:640px\)\)`\) is not opaque .* from 0 to 36.5 px[^]*from 38 to 50 px/, "the sizes and places of the band's three layers, cycled over its one");
  assert.match(ground(TABS + '.file-band[data-astro-cid-x][data-stuck]{opacity:.9}'), /has the opacity \.9: what scrolls under it shows through/);
  assert.equal(ground(TABS + '.file-band[data-astro-cid-x]:hover{opacity:.9}'), '', 'a user\'s state is not the band\'s');
  // The open tab short of the strip's bottom, or past it.
  assert.match(ground(TABS.replace('{height:44px;margin-bottom:0;', '{height:38px;margin-bottom:6px;')), /the open filing tab comes down to 44 px from the band's top, the dark strip under its edge \(38 px\) ends at 50 px: expected the open tab over the strip to its bottom/);
  assert.match(ground(TABS.replace('border-top:3px solid var(--orange)', 'border-top:3px solid var(--brown)')), /no rule opens a filing tab/);
  // What cannot be read is said, never passed.
  assert.match(ground(TABS.replace('left 0 bottom 4px,', 'left 0 bottom var(--nowhere),')), /is not opaque .*whose place cannot be read.* from 38 to 50 px/);
  assert.match(ground(TABS.replace(BAND_LAYERS, 'background:url(/texture/x.webp)')), /cannot be read|is not opaque/);
  assert.match(ground(TABS.replace('height:var(--file-band-h);', 'height:auto;')), /has the height "auto": a fixed length is expected/);
  assert.match(ground(TABS.replace(/\.file-band\[data-astro-cid-x\]\{[^}]*\}/, '')), /no rule styles the band of the filing tabs/);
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
  assert.equal(stamp(STAMP + '.shell-full-inner>*{opacity:calc(1 - var(--shell-p,0))}.shell-full .shell-motto{opacity:.1}'), '');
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
const FOOT_HTML = (stamp = 'a') =>
  '<!DOCTYPE html><html lang="en"><body><main>Page</main><footer class="shell-ground shell-framed shell-foot" data-shell="footer" data-astro-cid-f><div class="shell-inner" data-astro-cid-f>' +
  '<div class="shell-foot-id" data-shell="identity" data-astro-cid-f><p class="shell-foot-name" data-shell="name" data-astro-cid-f>zUrp Embedded</p>' +
  '<p data-shell="owner" data-astro-cid-f>A zUrp Industries subsidiary</p><p data-astro-cid-f><a href="https://github.com/zUrp-Embedded" data-shell="org" data-astro-cid-f>GitHub · @zUrp-Embedded</a></p></div>' +
  `<${stamp} class="shell-stamp"${stamp === 'a' ? ' href="/zurp-o-matic/"' : ''} data-shell="stamp" data-astro-cid-f><span class="shell-stamp-by" data-shell="stamp-by" data-astro-cid-f>Stamped &amp; filed by</span><span class="shell-stamp-engine" data-shell="stamp-engine" data-astro-cid-f>zurp-o-matic</span>` +
  `<span class="shell-stamp-line" data-shell="stamp-line" data-astro-cid-f>2026-12-01 · rev 4218de0</span></${stamp}></div></footer></body></html>`;
const FOOT_CSS =
  'a{color:var(--vermilion);text-decoration:underline}a:hover{color:var(--brown)}' +
  '.shell-ground{position:relative;background-color:var(--brown);background-image:url(/texture/brun-rouille.webp);color:var(--cream)}' +
  '.shell-inner{display:flex;font-family:var(--font-mono);text-shadow:1px 1px 0 var(--ink)}' +
  '.shell-stamp[data-astro-cid-f]{display:grid;border:4px double var(--cream);color:var(--cream);text-decoration:none;text-transform:uppercase}' +
  '.shell-foot[data-astro-cid-f] a[data-astro-cid-f]{color:var(--cream);text-decoration-color:var(--mustard)}' +
  '.shell-foot[data-astro-cid-f] a[data-astro-cid-f]:hover{color:var(--cream);text-decoration-color:var(--cream)}' +
  '.shell-foot[data-astro-cid-f] .shell-stamp[data-astro-cid-f]:hover{border-color:var(--mustard)}';
// The rusty tile's lightest pixel, as dist/ serves it (scripts/check-dist.mjs prints it): cream is 5.15:1 on it.
const RUST_LIGHT = { r: 0x6e, g: 0x47, b: 0x2c };
const foot = (css, html = FOOT_HTML()) => footerContrastProblems(html, css, RUST_LIGHT, 'p').join('\n');

test('11. the footer\'s texts (ticket #35): each at 4.5:1 on the brown — the rusty tile\'s lightest pixel and the brown token — at rest, under the pointer, focused, pressed; the cascade decides, scope included; under 4.5:1 fails', () => {
  assert.ok(contrast(token('cream'), RUST_LIGHT) >= STAMP_CONTRAST, `cream on the lightest pixel: ${contrast(token('cream'), RUST_LIGHT).toFixed(2)}`);
  assert.equal(foot(FOOT_CSS), '');
  assert.equal(foot(FOOT_CSS, FOOT_HTML('div')), '', 'the stamp without a link (the simulator)');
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
  assert.match(mustard, /« Stamped & filed by » \(\.shell-stamp-by\) is #d29a2c on the rusty tile's lightest pixel #6e472c, \d\.\d\d:1 under the pointer — under 4\.5:1 \(its colour var\(--mustard\)\)/);
  assert.match(mustard, /« zurp-o-matic » .* pressed/);
  assert.doesNotMatch(mustard, /at rest/, 'at rest the text stays cream');
  // A text of the left side: faded, or in a colour too dark; a rule of another scope does not reach it.
  assert.match(foot(`${FOOT_CSS}.shell-foot-id[data-astro-cid-f]{opacity:.6}`), /« zUrp Embedded » \(\.shell-foot-name\) is #\w{6} on the rusty tile's lightest pixel #6e472c, \d\.\d\d:1 at rest — under 4\.5:1 \(its colour var\(--cream\) at opacity 0\.6\)/);
  assert.match(foot(`${FOOT_CSS}[data-shell=owner][data-astro-cid-f]{color:var(--brown-light)}`), /« A zUrp Industries subsidiary » \(<p>\[data-shell="owner"\]\) is #7a4a26 on the rusty tile's lightest pixel/);
  assert.match(foot(`${FOOT_CSS}.shell-stamp-line[data-astro-cid-f]{color:var(--ink-soft)}`), /« 2026-12-01 · rev 4218de0 » \(\.shell-stamp-line\) is #6b5236 on the brown #4a2e1b/);
  assert.equal(foot(`${FOOT_CSS}.shell-stamp-line[data-astro-cid-x]{color:var(--ink-soft)}`), '', 'another component\'s rule');
  assert.equal(foot(`${FOOT_CSS}.shell-stamp-line[data-astro-cid-f]:hover{color:var(--cream)}`), '');
  // What cannot be read is said.
  assert.match(foot(`${FOOT_CSS}.shell-stamp-by[data-astro-cid-f]{color:rgb(calc(1*200),0,0)}`), /« Stamped & filed by » .* has the colour rgb\(calc\(1\*200\),0,0\), which cannot be read/);
  assert.match(foot(`${FOOT_CSS}.shell-stamp[data-astro-cid-f]{background-image:url(/texture/papier-carte.webp)}`), /lies on url\(\/texture\/papier-carte\.webp\), which cannot be read/);
  assert.match(footerContrastProblems('<html><body><footer data-shell="footer"></footer></body></html>', FOOT_CSS, RUST_LIGHT, 'p').join('\n'), /the footer \[data-shell="footer"\] holds no text/);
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
