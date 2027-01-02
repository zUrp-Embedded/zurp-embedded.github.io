// What is beside what on a page (scripts/lib/check-stacking.mjs): the stamp of the « Measurements » section and
// its table, the two sides of the footer — one under the other on a telephone, side by side on a computer, and
// turning at no other width —; the stamp whole in its rule; and the table beside it, its words whole. The pages
// are those of dist/, built by the `## Test` sequence of CLAUDE.md. Run with `npm test`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

import { STAMP_ADVANCES, STAMP_CLEAR, WINDOWS, placeAt, stackingProblems } from '../scripts/lib/check-stacking.mjs';
import { cascadeOf, elementsOf, pathOf } from '../scripts/lib/check-reflow.mjs';
import { pageInLanguage } from '../scripts/lib/check-languages.mjs';
import { inlineStyles } from '../scripts/lib/check-style.mjs';
import { siteContent } from '../src/lib/content.mjs';
import { DIST, ROOT, assertRefused } from './support/altered-dist.mjs';
import { FONTS } from './support/image-texts.mjs';
import { servedAdvances } from './support/served-font.mjs';

const built = existsSync(join(DIST, 'gremlin', 'index.html'));
const NOT_BUILT = !built && 'no dist/: run the build first';
const LANGS = ['en', 'fr'];
/** The products of the simulator with measurements, and the word of their stamp. */
const MEASURED = ['basilisk', 'chimera', 'gremlin'];
const SPECIMEN = ['mirage'];

/** A page of dist/ in a language, and its CSS. */
function pageOf(slug, lang) {
  const html = readFileSync(join(DIST, slug, 'index.html'), 'utf8');
  const css = [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g)].map(([, href]) => readFileSync(join(DIST, href), 'utf8')).join('\n') + inlineStyles(html);
  return { html: pageInLanguage(html, lang), css };
}
const problems = ({ html, css }, more = '') => stackingProblems(html, css + more, 'p');

/** The styles of before these widths had a name: each of the two flexes wraps, and turns where its contents no longer fit. */
const BEFORE = {
  section: '.block-body .measures{flex-flow:row wrap;align-items:flex-start;gap:22px 28px}.measures .table-place{flex:999 1 480px}.measures .stamp-place{flex:1 1 200px}' +
    '.stamp-place .measured-stamp,.stamp-place .specimen-stamp{padding:10px 22px}.measures .stamp-place .stamp-title{font-size:24px}',
  footer: '.shell-foot.shell-foot.shell-foot .shell-inner.shell-inner{flex-flow:row wrap;align-items:center}',
};

// 1 -------------------------------------------------------------------------------------------------
test('1. the letters of the stamp: their advances are those of the font served, at 900 and 125 %; its words in the two languages are as wide, at 24 px, as a browser lays them, and its kerning widens none', async () => {
  const pages = join(FONTS, 'pages');
  const letters = Object.keys(STAMP_ADVANCES);
  servedAdvances(join(pages, 'archivo-400-900-latin.woff2'), letters.join(''), { wght: 900, wdth: 125 }).forEach((a, i) => assert.ok(Math.abs(a - STAMP_ADVANCES[letters[i]]) < 0.001, `${letters[i]}: ${a}`));
  for (const a of servedAdvances(join(pages, 'ibm-plex-mono-400-latin.woff2'), '2026-11-20 · 3f9c2e1')) assert.equal(a, 0.6);

  const words = LANGS.flatMap((lang) => {
    const { stamp, specimen } = siteContent(ROOT, lang).product.measurements;
    return [stamp, specimen];
  });
  const width = (word) => [...word].reduce((sum, c) => sum + (STAMP_ADVANCES[c] + 0.12) * 24, 0);
  // Written by hand.
  assert.deepEqual(words.map((w) => [w, +width(w).toFixed(1)]), [['MEASURED', 205.4], ['SPECIMEN', 190.7], ['MESURÉ', 154.4], ['SPÉCIMEN', 190.7]]);

  // The kerning, in the file of the images, of the same drawing at 800: the ink of the word between two H, less that of the two alone.
  const fontfile = join(FONTS, 'Archivo-Expanded-ExtraBold.ttf');
  const inked = async (text) => (await sharp({ text: { text, font: 'Archivo Expanded ExtraBold, 600', fontfile, rgba: true, dpi: 72 } }).metadata()).width;
  const own = (word) => servedAdvances(join(pages, 'archivo-400-900-latin.woff2'), word, { wght: 800, wdth: 125 }).reduce((a, b) => a + b, 0);
  for (const word of words) {
    const laid = ((await inked(`H${word}H`)) - (await inked('HH'))) / 600;
    assert.ok(laid <= own(word) + 0.01, `${word}: ${laid} em laid, ${own(word)} of advances`);
  }
});

// 2 -------------------------------------------------------------------------------------------------
test('2. the pages as built: under 860 px one under the other, from it side by side, in each language, at every width from 320 to 1920 px, with a classic scrollbar or without; the styles of before fail, each at its own widths', { skip: NOT_BUILT }, () => {
  assert.deepEqual(WINDOWS, { from: 320, to: 1920 });
  for (const lang of LANGS) {
    for (const slug of ['', ...MEASURED, ...SPECIMEN]) assert.deepEqual(problems(pageOf(slug, lang)), [], `${slug || 'the home page'}, ${lang}`);
  }
  // Read by itself, written by hand: each side of the step, and the ends.
  for (const lang of LANGS) {
    const { html, css } = pageOf('gremlin', lang);
    for (const box of ['measures', 'shell-inner']) {
      for (const scrollbar of [0, 17]) {
        assert.deepEqual([320, 700, 859, 860, 861, 1023, 1024, 1920].map((w) => placeAt(html, css, box, w, scrollbar).place), ['under', 'under', 'under', 'side', 'side', 'side', 'side', 'side'], `${box}, ${lang}, ${scrollbar}`);
      }
    }
  }

  // Before: the stamp fell at 791 px, 808 with a scrollbar, its word over its rule beside the table; the footer
  // at a width by language, its texts'.
  const STEP = (what, widths) => `p: ${what}, expected one under the other under 860 px and side by side from it: the whole page turns at one width (src/lib/breakpoints.mjs) — at ${widths}`;
  const STAMP = 'the stamp of the « Measurements » section and its table are side by side';
  const FOOT = 'the two sides of the footer are side by side';
  const measured = problems(pageOf('gremlin', 'en'), BEFORE.section);
  assert.deepEqual(measured, [
    STEP(STAMP, '791–859 px'),
    'p: the stamp\'s `.stamp-title` "MEASURED" does not hold in its rule, 8 px from each of its sides at least (205.4 px in 194 px at 791 px) — at 791–1920 px',
    'p: the stamp\'s `.stamp-title` "MEASURED" does not hold in its rule, 8 px from each of its sides at least (205.4 px in 214 px at 320 px) — at 320–327, 808–1920 px, with a 17 px scrollbar',
    STEP(STAMP, '808–859 px, with a 17 px scrollbar'),
  ]);
  assert.deepEqual(problems(pageOf('', 'en'), BEFORE.footer), [STEP(FOOT, '602–859 px'), STEP(FOOT, '619–859 px, with a 17 px scrollbar')]);
  assert.deepEqual(problems(pageOf('', 'fr'), BEFORE.footer), [STEP(FOOT, '636–859 px'), STEP(FOOT, '653–859 px, with a 17 px scrollbar')]);
});

// 3 -------------------------------------------------------------------------------------------------
test('3. each way of turning elsewhere fails at its widths, by a flex, a grid or a query; a layout that cannot be read is said, never passed', { skip: NOT_BUILT }, () => {
  const page = pageOf('gremlin', 'en');
  const said = (more) => problems(page, more).join('\n');
  const BOX = '.block-body .measures';
  // A step of its own, one px off, either way.
  assert.match(said(`@media (width<900px){${BOX}{flex-direction:column}}`), /its table are one under the other, expected .* — at 860–899 px\n/);
  assert.match(said(`@media (width<861px){${BOX}{flex-direction:column}}`), /its table are one under the other, .* — at 860 px\n/);
  assert.match(said(`@media (width>=859px){${BOX}{flex-direction:row}}`), /its table are side by side, .* — at 859 px\n/);
  // A grid, by its columns: the step of the site passes, another fails.
  assert.match(said(`${BOX}{display:grid;grid-template-columns:minmax(0,1fr) auto}`), /its table are side by side, .* — at 320–859 px/);
  assert.match(said('.shell-foot.shell-foot.shell-foot .shell-inner.shell-inner{display:block}'), /the two sides of the footer are one under the other, .* — at 860–1920 px/);
  assert.equal(said('.shell-foot.shell-foot.shell-foot .shell-inner.shell-inner{display:grid;grid-template-columns:minmax(0,1fr)}@media (width>=860px){.shell-foot.shell-foot.shell-foot .shell-inner.shell-inner{grid-template-columns:1fr auto}}'), '');
  // A wrap that holds from 860 px up, and turns under it.
  assert.match(said(`${BOX}{flex-flow:row wrap}.measures .table-place{flex:1 1 300px}`), /its table are side by side, .* — at 6\d\d–859 px/);
  // Unread.
  for (const [css, what] of [
    [`${BOX}{display:table}`, /their place cannot be read \(`\.measures` display "table"\)/],
    [`${BOX}{flex-direction:row-reverse}`, /cannot be read \(`\.measures` flex-direction row-reverse\)/],
    [`${BOX}{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}`, /cannot be read \(`\.measures` grid-template-columns/],
    ['.measures .stamp-place{position:absolute}', /cannot be read \(`\.stamp-place` position "absolute"\)/],
    ['.measures .stamp-place{float:right}', /cannot be read \(`\.stamp-place` float "right"\)/],
    ['.stamp-place .stamp-title{font-size:1.5em}', /cannot be read \(`\.stamp-title` font-size "1\.5em"\)/],
    ['.stamp-place .stamp-title{font-family:serif}', /the letter "M" of "MEASURED" in serif, whose width is not known/],
  ]) assert.match(said(css), what, css);
});

// 4 -------------------------------------------------------------------------------------------------
test('4. the stamp whole at every width, in its four words: the word and the line inside the rule, in the middle of the column under the table; one size on every computer; a wider padding, a larger word, a stamp on a side fail', { skip: NOT_BUILT }, () => {
  assert.equal(STAMP_CLEAR, 8);
  const WIDEST = pageOf('gremlin', 'en');
  const said = (more, page = WIDEST) => problems(page, more).join('\n');
  // The word that does not narrow: too wide in the smallest windows alone, with a scrollbar.
  assert.equal(said('.measures .stamp-place .stamp-title{font-size:24px}'), 'p: the stamp\'s `.stamp-title` "MEASURED" does not hold in its rule, 8 px from each of its sides at least (205.4 px in 214 px at 320 px) — at 320–327 px, with a 17 px scrollbar');
  assert.match(said('.stamp-place .stamp-title{font-size:30px}'), /"MEASURED" does not hold/);
  assert.match(said('.stamp-place .measured-stamp{padding:10px 2px}'), /"MEASURED" does not hold in its rule, 8 px from each of its sides at least/);
  assert.match(said('.stamp-place .stamp-line{font-size:22px;overflow-wrap:normal}'), /the stamp's `\.stamp-line` "2026-11-20 · 3f9c2e1" does not hold in its rule/);
  assert.match(said('.measures .stamp-place{justify-content:flex-start}'), /^p: the stamp under the table is not in the middle of its column .* — at 320–859 px\n/);
  assert.match(said('@media (width<860px){.block-body .measures{align-items:flex-start}}'), /the stamp under the table is not in the middle of its column/);

  // One stamp on every computer: the word, its padding, what parts it from the table.
  const { css, html } = WIDEST;
  const nodes = elementsOf(html);
  const { winner } = cascadeOf(css, new Set(['font-size', 'padding', 'gap', 'flex']));
  const value = (cls, property, width) => winner(nodes.find((n) => n.classes.includes(cls)), [property], width)?.value;
  for (const width of [320, 859, 860, 1024, 1920]) {
    assert.deepEqual([value('stamp-title', 'font-size', width), value('measured-stamp', 'padding', width), value('measures', 'gap', width), value('stamp-place', 'flex', width)], ['min(24px,11.6vw - 14.8px)', '10px', '22px 14px', 'none'], `${width} px`);
  }
  // 24 px from 335 px of window, its one line of 156 px whole in the narrowest: 320 px less 17, less what is around it.
  assert.ok(11.6 * 3.35 - 14.8 > 24 && 11.6 * 3.34 - 14.8 < 24);
  assert.ok(placeAt(html, css, 'measures', 320, 17).widths[1] - 26 > 20 * 0.6 * 13);
});

// 5 -------------------------------------------------------------------------------------------------
test('5. the table beside the stamp at 860 px, a 17 px scrollbar counted: its words and its numbers whole, it scrolls across for no sheet of the simulator for which it did not, in either language', { skip: NOT_BUILT }, () => {
  /**
   * The least width of a table, px, no word cut: each column its widest word, each of its numbers whole. The cells
   * of IBM Plex Mono: 15 px, their heads 0.04em apart, 12 px for who wins, 14 px of padding on each side, 1 px
   * between two columns, 1.5 on each side of the frame.
   */
  const least = ({ html, css }) => {
    const nodes = elementsOf(html);
    const inSection = (n) => pathOf(n).some((p) => 'data-measurements' in p.attrs);
    const cells = nodes.filter((n) => /^t[hd]$/.test(n.tag) && inSection(n));
    const cascade = cascadeOf(css, new Set(['padding', 'font-size', 'letter-spacing', 'white-space', 'overflow-wrap', 'word-break', 'border-left', 'border', 'font-family']));
    const [head, cell] = [cells.find((n) => n.tag === 'th'), cells.find((n) => n.tag === 'td')];
    for (const n of [head, cell]) assert.equal(cascade.winner(n, ['padding'], 860).value, '10px 14px');
    const [wins] = nodes.filter((n) => n.classes.includes('wins') && inSection(n));
    assert.deepEqual([cascade.inherited(cell, ['font-size'], 860).value, cascade.inherited(head, ['letter-spacing'], 860).value, cascade.winner(wins, ['font-size'], 860).value], ['15px', '.04em', '12px']);
    assert.equal(cascade.inherited(cell, ['font-family'], 860).value, 'var(--font-mono)');
    for (const n of cells) {
      assert.equal(cascade.inherited(n, ['overflow-wrap'], 860) ?? cascade.inherited(n, ['word-break'], 860), null, 'no word of a cell is cut');
      assert.equal(cascade.inherited(n, ['white-space'], 860)?.value ?? 'normal', n.classes.includes('num') ? 'nowrap' : 'normal');
    }
    const textIn = (n) => nodes.filter((m) => pathOf(m).includes(n) && m.text).map((m) => ({ text: m.text, size: m.classes.includes('wins') ? 12 : 15 }));
    const columns = [0, 0, 0, 0];
    cells.forEach((n, i) => {
      for (const { text, size } of textIn(n)) {
        // A line breaks at a space that is not a non-breaking one, and after a hyphen inside a word.
        const parts = n.classes.includes('num') ? [text] : text.split(/[ \n]+|(?<=\p{L}-)(?=\p{L})/u);
        for (const part of parts) columns[i % 4] = Math.max(columns[i % 4], [...part].length * (0.6 * size + (n.tag === 'th' ? 0.04 * size : 0)) + 28);
      }
    });
    return columns.reduce((a, b) => a + b, 0) + 3 + 3;
  };

  // Written by hand: what each table needs, what the stamp leaves it, and what it had before.
  const HAD = 504;
  const NEEDS = { 'basilisk en': 451.6, 'basilisk fr': 509.8, 'gremlin en': 483.4, 'gremlin fr': 519.4, 'mirage en': 487, 'mirage fr': 523 };
  const LEAVES = { 'basilisk en': 486.6, 'basilisk fr': 536, 'gremlin en': 486.6, 'gremlin fr': 536, 'mirage en': 501.3, 'mirage fr': 501.3 };
  const [needs, leaves, before] = [{}, {}, {}];
  for (const slug of ['basilisk', 'gremlin', 'mirage']) {
    for (const lang of LANGS) {
      const page = pageOf(slug, lang);
      needs[`${slug} ${lang}`] = +least(page).toFixed(1);
      leaves[`${slug} ${lang}`] = +placeAt(page.html, page.css, 'measures', 860, 17).widths[0].toFixed(1);
      before[`${slug} ${lang}`] = Math.round(placeAt(page.html, page.css + BEFORE.section, 'measures', 860, 17).widths[0]);
    }
  }
  assert.deepEqual(needs, NEEDS);
  assert.deepEqual(leaves, LEAVES);
  for (const [table, had] of Object.entries(before)) {
    assert.equal(had, HAD, table);
    if (needs[table] <= had) assert.ok(needs[table] <= leaves[table], `${table}: ${needs[table]} px in ${leaves[table]}`);
  }
  // The sheet of long words scrolled, and scrolls.
  for (const lang of LANGS) assert.ok(least(pageOf('chimera', lang)) > HAD);
});

// 6 -------------------------------------------------------------------------------------------------
test('6. scripts/check-dist.mjs runs the guard: on an altered copy of dist/, the stamp and the footer wrapping as before, refused in each language', { skip: NOT_BUILT }, async () => {
  await assertRefused([
    {
      what: 'the two flexes wrapping again',
      alter: (copy) => copy.edit(join('gremlin', 'index.html'), (html) => html.replace('</head>', () => `<style>${BEFORE.section}${BEFORE.footer}</style></head>`)),
      said: [
        /dist\/gremlin\/index\.html: the stamp of the « Measurements » section and its table are side by side, expected one under the other under 860 px .* — at 791–859 px/,
        /dist\/gremlin\/index\.html: the two sides of the footer are side by side, .* — at 602–859 px/,
        /dist\/gremlin\/index\.html: the two sides of the footer are side by side, .* — at 636–859 px/,
      ],
    },
  ]);
});
