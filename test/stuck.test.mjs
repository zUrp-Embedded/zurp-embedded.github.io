// The tests of what sticks on top of a product page (ticket #194, the human's of 2026-12-29: 40 % of the
// window's height at most): the reader of the windows (scripts/lib/check-style.mjs), the guard
// scripts/check-dist.mjs runs on every product page (scripts/lib/check-stuck.mjs) — the CSS as the site
// writes it passes, the CSS of before the ticket and every rule made false fail, each by its own
// message —, and the guard on altered copies of dist/.
//
// Run with `npm test` (needs `npm ci`). The last test reads dist/ (the `## Test` sequence of CLAUDE.md
// builds first): without it, it is skipped, saying so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { heightsOf, meetsAt, windowMeets } from '../scripts/lib/check-style.mjs';
import { STUCK_SHARE, STUCK_WIDTHS, bandTexts, linesIn, stuckCheck, stuckProblems } from '../scripts/lib/check-stuck.mjs';
import { assertRefused } from './support/altered-dist.mjs';
import { sourceInPx } from './support/source-css.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const styles = (file) => [...sourceInPx(file).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
/** The styles as the site writes them: the bar, the blocks, the product page. */
const CSS = ['src/components/v2/SiteHeader.astro', 'src/components/v2/Block.astro', 'src/pages/[slug]/index.astro'].map(styles).join('\n');
/** CSS with `from` written `to`, which must be there. */
const css = (from, to, base = CSS) => {
  assert.ok(base.includes(from), `${from} found in the styles`);
  return base.replace(from, to);
};
const BAND_AT = '@media (min-height: 480px)';
const SHEET_AT = '@media (width >= 860px) and (min-height: 720px)';

const versions = (texts) =>
  `<span class="lang-group" data-lang-group="${Object.keys(texts).join(' ')}">${Object.entries(texts).map(([lang, text], i) => `<span class="lang-version" lang="${lang}"${i ? ' data-lang-off' : ''}>${text}</span>`).join('')}</span>`;
const block = (title, n, name) =>
  `<section class="block" id="b${n}" data-block="block"><div class="block-band" data-block="band"><span class="block-n" data-block="number">${n}</span><span class="block-s" aria-hidden="true">/</span><h2 id="b${n}-title" class="block-title" data-block="title">${versions(title)}</h2> ` +
  `<span class="block-ref" data-block="ref"><span class="block-ref-name" data-block="ref-name">${name}</span> / <a class="block-ref-link" href="https://github.com/x/y" data-block="ref-link">${versions({ en: 'File on GitHub', fr: 'Dossier GitHub' })} <span aria-hidden="true">↗</span></a></span></div><div class="block-body" data-block="body"><p id="p${n}">x</p></div></section>`;
/** A product page of `titles.length` blocks, in English and in French, as src/pages/[slug]/index.astro writes it. */
const page = ({ titles = Array.from({ length: 6 }, () => ({ en: 'Overview', fr: 'Vue d’ensemble' })), name = 'CHIMERA' } = {}) =>
  `<!DOCTYPE html><html lang="en"><body><header class="shell-compact shell-stick"></header><main class="file"><div class="sheets"><nav class="file-band" data-file-tabs data-file-pile="${titles.length - 1}"></nav><div class="file-sheets" data-file-sheets>${titles.map((t, i) => block(t, i + 1, name)).join('')}</div></div></main></body></html>`;
const CHIMERA = { slug: 'chimera' };
const stuck = (styled = CSS, html = page()) => stuckProblems(html, styled, CHIMERA).join('\n');

// 1 ------------------------------------------------------------------------------------------------
test('1. the reader of the windows: a media query on the width, on the height or on both; no height given, none met; the heights the CSS tells apart', () => {
  assert.equal(windowMeets('(min-height: 480px)', 320, 480), true);
  assert.equal(windowMeets('(height>=480px)', 320, 479), false);
  assert.equal(windowMeets('(max-height:479.98px)', 320, 479), true);
  assert.equal(windowMeets('(400px<height<=700px)', 320, 700), true);
  assert.equal(windowMeets('(400px<=width<700px)', 700), false);
  assert.equal(windowMeets('(orientation:landscape)', 640, 360), null, 'not a width nor a height in px');
  assert.equal(windowMeets('(min-height:30em)', 640, 720), null);
  assert.equal(meetsAt('@media (width>=640px) and (height>=720px)', 640, 720), true);
  assert.equal(meetsAt('@media (width>=640px) and (height>=720px)', 640, 719), false);
  assert.equal(meetsAt('@media (width>=640px) and (height>=720px)', 639, 900), false);
  assert.equal(meetsAt('@media (min-height:480px)', 640), false, 'not every window of that width');
  assert.equal(meetsAt('@media (max-height:480px)', 640), false);
  assert.deepEqual(heightsOf(['@media (min-height:480px)', '@media (width>=640px) and (height>719.5px)', '@media (max-height:300px)', '@media (max-width:900px)']), [720, 480, 301, 1]);
  assert.deepEqual(heightsOf(['@media (400px<height<700px)', '@media (200px<=height<=300px)']), [700, 401, 301, 200, 1]);
  assert.deepEqual(heightsOf(['@container (min-height:373px)'], [568]), [568, 1], 'a container is not the window');
});

// 2 ------------------------------------------------------------------------------------------------
test('2. the texts of the sheets\' bands and their lines: read in each language, broken at the spaces, inside a word where the CSS lets it', () => {
  const [first] = bandTexts(page({ titles: [{ en: 'Overview' }, { en: 'Setup' }], name: 'KRAKEN' }));
  assert.deepEqual([first.number, first.separator, first.title, first.before, first.name], ['1', '/', 'Overview', '', 'KRAKEN']);
  assert.match(first.after, /^ \/ .*↗$/);
  assert.equal(bandTexts(page()).length, 6);
  const run = (text) => [{ text, advance: () => 10 }];
  assert.equal(linesIn(run('aaaa bbbb'), 90), 1);
  assert.equal(linesIn(run('aaaa bbbb'), 89), 2);
  assert.equal(linesIn(run('aaaaaaaaaa'), 40), 1, 'an unbreakable word comes out of its row, on one line');
  assert.equal(linesIn(run('aaaaaaaaaa'), 40, true), 3);
  assert.equal(linesIn([...run('aa'), { text: ' bb', advance: () => 20 }], 80), 1, 'each run at its own size');
  assert.equal(linesIn([...run('aa'), { text: ' bb', advance: () => 20 }], 79), 2);
});

// 3 ------------------------------------------------------------------------------------------------
test('3. 40 % of the window at most: the styles of the site pass; those of before ticket #194, the sheet\'s band or the band of the tabs stuck in too low a window, a name or a title too long, fail, each by its own message', () => {
  assert.equal(STUCK_SHARE, 0.4);
  assert.deepEqual([STUCK_WIDTHS[0], STUCK_WIDTHS.at(-1), STUCK_WIDTHS.length], [320, 1920, 1601]);
  assert.equal(stuck(), '');
  const { most } = stuckCheck(page(), CSS, CHIMERA);
  assert.equal(most.height, 480);
  assert.ok(Math.abs(most.share - (114 + 59.5) / 480) < 1e-9, 'the French bar, the band of five folders behind');
  assert.deepEqual(stuckCheck('<html><body><header class="shell-stick"></header></body></html>', CSS, CHIMERA), { problems: [], most: null }, 'no band: the bar alone');

  // Before: both stuck whatever the height.
  const before = css(BAND_AT, '@media (min-width: 0px)', css(SHEET_AT, '@media (min-width: 860px)'));
  const was = stuck(before);
  assert.match(was, /at 860 px the band of the filing tabs still sticks in a window 1 px high, the whole stuck on top then 170\.5 px high: expected 40 % of the window at most, so the band of the filing tabs let go under 427 px of height \(ticket #194\) — and so at 320–1920 px \(read in en\)/, 'the bar of 111 px from 860 px (tickets #206, #246)');
  assert.match(was, /the band of the filing tabs still sticks .* 173\.5 px high: .* let go under 434 px of height .*\(read in fr\)/, 'the French bar of 114 px');
  // 111 px of bar, 59.5 of band, 16 of gap, 49 of the sheet's band, its reference beside its title.
  assert.match(was, /at 860 px the sheet's band still sticks in a window 1 px high, the whole stuck on top then 235\.5 px high: expected 40 % of the window at most, so the sheet's band let go under 589 px of height \(ticket #194\) — and so at 860–1920 px \(read in fr\)/);

  // One alone, by its own message; to the pixel.
  const sheetAt = (h) => stuck(css(SHEET_AT, `@media (min-width: 860px) and (min-height: ${h}px)`));
  assert.equal(sheetAt(589), '');
  assert.match(sheetAt(588), /^dist\/chimera\/index\.html: at 860 px the sheet's band still sticks in a window 588 px high, .* let go under 589 px of height .*\(read in en\)\n[^\n]*\(read in fr\)$/);
  assert.doesNotMatch(sheetAt(500), /the band of the filing tabs still sticks/);
  const bandAt = (h) => stuck(css(BAND_AT, `@media (min-height: ${h}px)`));
  assert.equal(bandAt(434), '');
  assert.match(bandAt(433), /^dist\/chimera\/index\.html: at 320 px the band of the filing tabs still sticks in a window 433 px high, .* let go under 434 px of height .* — and so at 320–859 px \(read in fr\)$/);
  assert.doesNotMatch(bandAt(300), /the sheet's band still sticks/);

  // The texts of the page: with the most blocks the mechanism counts, a name that puts its reference on
  // two lines passes (111 + 67.5 + 16 + 81 px, 275.5 of 288), on three it does not; nor does a title wider
  // than its band, on two lines of its own under its number.
  const eight = (title) => Array.from({ length: 8 }, () => title);
  const [title, long] = [{ en: 'Overview', fr: 'Vue d’ensemble' }, { en: 'Overview', fr: 'Un titre de bloc bien trop long pour tenir sur une ligne' }];
  assert.equal(stuck(CSS, page({ titles: eight(title), name: 'X'.repeat(70) })), '');
  assert.match(stuck(CSS, page({ titles: eight(title), name: 'X'.repeat(170) })), /at 860 px the sheet's band still sticks in a window 720 px high, the whole stuck on top then 289\.5 px high: .* let go under 724 px of height .*\(read in fr\)/);
  assert.match(stuck(CSS, page({ titles: eight(long) })), /^dist\/chimera\/index\.html: at 860 px the sheet's band still sticks in a window 720 px high, the whole stuck on top then 311\.1 px high: .*\(read in fr\)$/);
  // A part made taller.
  assert.match(stuck(css('--sheet-gap: 16px;', '--sheet-gap: 80px;')), /at 860 px the sheet's band still sticks in a window 720 px high/);
  assert.match(stuck(css("[data-file-pile='5']) {\n    --file-band-h: 59.5px;", "[data-file-pile='5']) {\n    --file-band-h: 90px;")), /the band of the filing tabs still sticks in a window 480 px high, the whole stuck on top then 204 px high/);
  // What cannot be read is said, never passed.
  assert.match(stuck(css('height: var(--file-band-h);', 'height: var(--unknown);')), /where the band of the filing tabs sticks, or its height, cannot be read from its CSS/);
  assert.match(stuck(`${CSS}@media (orientation: landscape){.file-band{position:sticky}}`), /`\.file-band` places what sticks on top under \(orientation: landscape\), which is not read as a width or a height in px/);
  assert.match(stuck(`${CSS}@media (min-height: 20em){.file-sheets > .block > .block-band{position:sticky}}`), /places what sticks on top under \(min-height: 20em\), which is not read/);
});

// 4 ------------------------------------------------------------------------------------------------
test('4. the order and the layout: the sheet\'s band lets go first, neither sticks again lower, the bar always sticks, and the height of the window changes nothing else', () => {
  // The band of the tabs letting go first; both at once is admitted.
  assert.match(stuck(css(BAND_AT, '@media (min-height: 800px)')), /at 860 px in a window 720 px high the sheet's band sticks and the band of the filing tabs does not: as the height comes down the sheet's band lets go first, or with it — and so at 860–1920 px/);
  assert.equal(stuck(css(BAND_AT, '@media (min-height: 720px)')), '');
  // Stuck, let go, stuck again as the height comes down.
  assert.match(stuck(`${CSS}@media (min-height: 600px) and (max-height: 700px){.file-band{position:relative;top:auto}}`), /at 320 px the band of the filing tabs sticks in a window 480 px high, and not in a higher one: expected it to let go as the height comes down, once/);
  // The bar.
  assert.match(stuck(`${CSS}@media (max-height: 400px){.shell-stick{position:relative}}`), /the bar of the site does not stick on top of a window 1 px high \(`\.shell-stick` position "relative", top "0"\): it always does/);
  // A rule of the height that lays the page otherwise.
  assert.match(stuck(css(`${BAND_AT} {\n    .file-band {`, `${BAND_AT} {\n    .file-band {\n      height: 40px;`)), /`\.file-band` \(@media \(min-height: 480px\)\) sets height: 40px by the height of the window: expected only what makes a part stick or let go \(position, top, z-index, scroll-margin-top, scroll-padding-top\)/);
  assert.match(stuck(`${CSS}@media (max-height: 479px){html:has(.file-band){--file-band-h:44px}}`), /sets --file-band-h: 44px by the height of the window/);
});

// 5 ------------------------------------------------------------------------------------------------
const built = existsSync(join(ROOT, 'dist', 'chimera', 'index.html'));
test('5. scripts/check-dist.mjs runs the guard (ticket #194): on an altered copy of dist/, the sheet\'s band stuck whatever the height, as before, and the band of the tabs down to 300 px, each refused by its own message', { skip: !built && 'no dist/chimera/index.html: run the build first' }, async () => {
  await assertRefused([
    {
      what: "the sheet's band stuck whatever the height",
      alter: (copy) => copy.editCss(/@media \(width>=860px\) and \(height>=720px\)/, (text) => text.replace('@media (width>=860px) and (height>=720px)', '@media (width>=860px)')),
      said: [/dist\/chimera\/index\.html: at 860 px the sheet's band still sticks in a window \d+ px high, the whole stuck on top then 239\.5 px high: expected 40 % of the window at most, so the sheet's band let go under 599 px of height/],
    },
    {
      what: 'the band of the tabs stuck down to 300 px',
      alter: (copy) => copy.editCss(/@media \(height>=480px\)/, (text) => text.replace('@media (height>=480px)', '@media (height>=300px)')),
      said: [/dist\/chimera\/index\.html: at 320 px the band of the filing tabs still sticks in a window 300 px high, the whole stuck on top then 177\.5 px high: expected 40 % of the window at most, so the band of the filing tabs let go under 444 px of height/],
    },
  ]);
});
