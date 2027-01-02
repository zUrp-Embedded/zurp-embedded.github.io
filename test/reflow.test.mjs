// The tests of the guard that no text of a sheet widens a product page past a 320 px screen (ticket
// #40, scripts/lib/check-reflow.mjs): what it looks for, how it reads the media queries, the rule on
// pages written as Astro builds them, the sources of the page as written — they pass, and the CSS of
// main before ticket #40 fails, each of its missing declarations alone —, then the built pages of
// dist/ (Chimera, the simulator's library of long words, among them) and scripts/check-dist.mjs on a
// copy of dist/ put back as main had it; then a block of the manual (ticket #49), every text of which
// the guard reads, its block of code and its table in their frames. Run with `npm test`; tests 6, 7
// and 9 read the dist/ the build wrote (the `## Test` sequence of CLAUDE.md builds first): without
// dist/, they are skipped and say so.

import { test } from 'node:test';
import { pageInLanguage } from '../scripts/lib/check-languages.mjs';
import { PAGE_FIELDS } from '../scripts/lib/check-page.mjs';
import { SITE_LANGS, inLanguage } from '../src/lib/languages.mjs';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { NARROWEST, PHONE, SHEET_WORD, fixedMinimum, mediaMatches, reflowCheck, sheetTexts, widthsOf } from '../scripts/lib/check-reflow.mjs';
import { assertRefused } from './support/altered-dist.mjs';
import { sourceInPx } from './support/source-css.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

/** The <style> blocks of a source file, its breakpoints in px — `:global(x)` as the build writes it, `x`. */
const styles = (file) =>
  [...sourceInPx(file).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)]
    .map((m) => m[1])
    .join('\n')
    .replace(/:global\(([^()]*)\)/g, '$1');
const SOURCES = ['src/layouts/V2Layout.astro', 'src/components/v2/Block.astro', 'src/pages/[slug]/index.astro', 'src/components/v2/PerforatedStrip.astro', 'src/components/v2/MeasurementSlip.astro', 'src/components/v2/MeasurementsSection.astro', 'src/components/v2/FileStatusSection.astro', 'src/components/v2/ManualSection.astro'];
const SOURCE_CSS = SOURCES.map(styles).join('\n');

/**
 * `css` without the declarations of `property` in the rules whose subject (the last compound of a
 * selector) has the class `name`, minified or not.
 */
function drop(css, name, property) {
  const has = new RegExp(`\\.${name}(?![-\\w])`);
  return css.replace(/([^{}]+)\{([^{}]*)\}/g, (all, selectors, body) => {
    const subject = selectors.split(',').some((s) => has.test(s.trim().split(/[\s>+~]+/).pop()));
    if (!subject) return all;
    const kept = body.split(';').filter((d) => d.split(':')[0].trim().toLowerCase() !== property);
    return `${selectors}{${kept.join(';')}}`;
  });
}

/** `css` with `declaration` added to the rules whose subject has the class `name`. */
function add(css, name, declaration) {
  const has = new RegExp(`\\.${name}(?![-\\w])`);
  return css.replace(/([^{}]+)\{([^{}]*)\}/g, (all, selectors, body) =>
    selectors.split(',').some((s) => has.test(s.trim().split(/[\s>+~]+/).pop())) ? `${selectors}{${body.replace(/;?\s*$/, '')};${declaration}}` : all,
  );
}

/**
 * The declarations ticket #40 added, each [class, property], and what main had in their place: the
 * CSS of main before it is the CSS of the head without them, `white-space: nowrap` back on the
 * reference of a band and on the value of a bar. The ones that BITE on a page of long words, each
 * alone, are the first; the others (the licence, not a text of the sheet; the text of the file
 * status, in its frame; SPECIMEN, beside no text of the sheet; the label of a bar, in a column of
 * 68 px) keep the page robust beyond what the rule reads.
 */
const BITING = [
  ['block-body', 'grid-template-columns'],
  ['table-place', 'grid-template-columns'],
  ['conditions', 'overflow-wrap'],
  ['stamp-place', 'min-width'],
  ['measured-stamp', 'min-width'],
  ['stamp-line', 'overflow-wrap'],
  ['slip-line', 'overflow-wrap'],
  ['rules', 'grid-template-columns'],
  ['rule-value', 'min-width'],
  ['rule-value', 'overflow-wrap'],
  ['block-ref', 'min-width'],
  ['block-ref', 'overflow-wrap'],
  ['tagline', 'overflow-wrap'],
];
const ROBUST = [
  ['specimen-stamp', 'min-width'],
  ['rule-label', 'min-width'],
  ['licence', 'min-width'],
  ['licence', 'overflow-wrap'],
  ['entry-text', 'overflow-wrap'],
];
const NOWRAP_BEFORE = ['block-ref', 'rule-value'];
const mainBefore = (css) => NOWRAP_BEFORE.reduce((c, name) => add(c, name, 'white-space:nowrap'), [...BITING, ...ROBUST].reduce((c, [name, property]) => drop(c, name, property), css));

// A product page, as the components write it (the classes and attributes; the scope left out), for a
// sheet of long words.
const COMMIT = 'feedfacecafebeefdeadbeef0123456789abcdef';
const LONG = {
  name: 'Chimeraloremipsumdolor',
  tagline: 'A lorem library, Loremipsumdolorsitametconsecteturadipiscingelit.',
  category: 'Loremipsumdolorsitametconsecteturadipiscingelit',
  installCommand: 'pio pkg install --library "zurp-embedded/loremipsumdolorsitametconsecteturadipiscingelitseddoeiusmod"',
  measurements: {
    conditions: { machine: 'Loremipsumdolorsitametconsecteturadipiscingelitseddoeiusmodtempor', runs: 12, statistic: 'Loremipsummediandolorsitametconsectetur', date: '2026-12-01', commit: COMMIT },
    results: [{ quantity: 'Loremipsumdolorsitametconsecteturadipiscingquantity', value: 6, unit: 'loremipsumdolorsitametunits', comparison: { name: 'Loremipsumdolorsitametconsecteturreference', value: 2.4 } }],
  },
  fileStatus: [{ state: 'in-progress', text: 'Loremipsumdolorsitametconsecteturadipiscingelitseddoeiusmod, one word.' }],
};
const c = LONG.measurements.conditions;
const r = LONG.measurements.results[0];
const band = (n) =>
  `<div class="block-band" data-block="band"><span class="block-n" data-block="number">${n}</span><span class="block-s" aria-hidden="true">/</span><h2 class="block-title" data-block="title" data-section-title>T</h2><span class="block-ref" data-block="ref" data-section-ref><span class="block-ref-name" data-block="ref-name">${LONG.name.toUpperCase()}</span> / <a class="block-ref-link" href="https://github.com/zUrp-Embedded/chimera" target="_blank" rel="noopener" data-block="ref-link">File on GitHub <span aria-hidden="true">↗</span></a></span></div>`;
const PAGE = (stampCommit = COMMIT.slice(0, 7)) =>
  '<!DOCTYPE html><html lang="en"><head><style>.x{}</style></head><body><header class="shell"><p class="motto">MEASURED</p></header><main class="file"><section class="top">' +
  '<div class="board with-slip" data-page-board><div class="mount" data-poster-mount><img class="poster" src="/_astro/chimera.webp" alt="Poster" data-poster="own"></div><div class="pinned-slip" data-slip-pinned>' +
  '<div class="slip-wrap" data-slip-wrap><aside class="slip" data-slip><div class="holes" aria-hidden="true" data-slip-strip><span class="holes-run"></span></div><div class="sheet" data-slip-sheet>' +
  '<p class="slip-title" data-slip-title>MEASUREMENT SLIP</p>' +
  `<div class="slip-sec"><p class="slip-line" data-slip-line>${r.quantity}, against ${r.comparison.name}</p><p class="slip-figure" data-slip-figure>×2.5</p><p class="slip-line verdict verdict-reference" data-slip-verdict data-winner="reference">${r.comparison.name} wins</p></div>` +
  `<div class="slip-sec rules"><div class="rule-row rule-reference" data-slip-rule="reference"><span class="rule-label" data-rule-label>REFERENCE</span><span class="rule" aria-hidden="true"><span class="fill fill-reference" style="width: 40%"></span></span><span class="rule-value" data-rule-value>2.4 ${r.unit}</span></div>` +
  `<div class="rule-row rule-product" data-slip-rule="product"><span class="rule-label" data-rule-label>${LONG.name}</span><span class="rule" aria-hidden="true"><span class="fill fill-product" style="width: 100%"></span></span><span class="rule-value" data-rule-value>6 ${r.unit}</span></div></div>` +
  `<dl class="slip-sec fields"><div class="field" data-slip-field="commit"><dt class="field-label">COMMIT</dt><dd class="field-value">${c.commit}</dd></div><div class="field" data-slip-field="passes"><dt class="field-label">PASSES</dt><dd class="field-value">12 × ${c.statistic}</dd></div><div class="field" data-slip-field="machine"><dt class="field-label">MACHINE</dt><dd class="field-value">${c.machine}</dd></div><div class="field" data-slip-field="date"><dt class="field-label">DATE</dt><dd class="field-value">${c.date}</dd></div></dl>` +
  '<p class="valid" data-slip-valid>VALID FOR THE COMMIT ABOVE ONLY.</p></div></aside></div><span class="clip" aria-hidden="true"></span></div></div>' +
  '<div class="page-rule" aria-hidden="true" data-page-rule></div><div class="head" data-page-head>' +
  `<dl class="cartouche"><div class="box"><dt class="cartouche-label">CLASS</dt><dd class="cartouche-value" data-cartouche-value="class">${LONG.category}</dd></div></dl>` +
  `<h1 class="product-name">${LONG.name}</h1><p class="tagline">${LONG.tagline}</p>` +
  '<p class="licences"><span class="licence" data-licence="software">Software · MIT</span></p>' +
  `<div class="install" data-install-command><span class="install-label">INSTALL</span><pre><span class="prompt" aria-hidden="true" data-prompt="$ "></span><code data-command>${LONG.installCommand.replaceAll('"', '&quot;')}</code></pre></div>` +
  '</div></section>' +
  `<div class="sheets" data-sheets><nav class="file-band" data-file-tabs><div class="file-tabs" data-file-tabs-row><a class="file-tab" href="#measurements" data-file-tab>Measurements</a><a class="file-tab" href="#status" data-file-tab>Status</a></div></nav><div class="file-sheets" data-file-sheets>` +
  `<section class="block" id="measurements" aria-labelledby="measurements-title" data-block="block" data-measurements>${band(1)}<div class="block-body" data-block="body"><div class="measures"><div class="table-place"><div class="table-wrap"><table aria-labelledby="measurements-title">` +
  `<thead><tr><th scope="col" data-head>QUANTITY</th><th scope="col" data-head>REFERENCE</th><th scope="col" class="num" data-head>${LONG.name.toUpperCase()}</th><th scope="col" class="num" data-head>RATIO</th></tr></thead>` +
  `<tbody><tr data-measure data-winner="reference"><td data-cell="quantity"><a href="https://example.org/" data-protocol>${r.quantity}</a></td><td data-cell="reference">${r.comparison.name} · 2.4 ${r.unit}</td><td class="num" data-cell="value">6 ${r.unit}</td><td class="num" data-cell="gap"><span class="gap-factor" data-gap>×2.5</span><span class="wins" data-wins>${r.comparison.name} wins</span></td></tr></tbody></table></div>` +
  `<p class="conditions" id="conditions" data-conditions>Measured on ${c.machine}, ${c.runs} runs, ${c.statistic}.</p></div>` +
  `<div class="stamp-place"><div class="measured-stamp" data-stamp><span class="stamp-title">MEASURED</span><span class="stamp-line" data-stamp-line>${c.date} · ${stampCommit}</span></div></div></div></div></section>` +
  `<section class="block" id="status" aria-labelledby="status-title" data-block="block" data-file-status>${band(2)}<div class="block-body" data-block="body"><div class="table-wrap"><table aria-labelledby="status-title"><thead class="heads"><tr><th scope="col"><span class="unseen">State</span></th><th scope="col"><span class="unseen">Item</span></th></tr></thead>` +
  `<tbody><tr data-file-entry data-state="in-progress"><td class="state-cell"><span class="state state-in-progress" data-state-label>IN PROGRESS</span></td><td class="entry-text" data-entry-text>${LONG.fileStatus[0].text}</td></tr></tbody></table></div></div></section>` +
  `</div></div></main><footer><p>${LONG.name} · filed under Libraries</p></footer></body></html>`;

const check = (html, css, product = LONG) => reflowCheck(html, css, product, 'p');
const said = (html, css, product) => check(html, css, product).problems.join('\n');

// 1 ------------------------------------------------------------------------------------------------
test('1. the texts of a sheet the guard looks for: the name, the sentence, the category, the release, the install command, the conditions, the quantities, the units, the references, the file status — from SHEET_WORD characters on', () => {
  assert.equal(SHEET_WORD, 8);
  const texts = sheetTexts({ ...LONG, release: { tag: 'v0.1.0-loremipsum' } });
  for (const v of [LONG.name, LONG.tagline, LONG.category, 'v0.1.0-loremipsum', LONG.installCommand, c.machine, c.statistic, c.date, c.commit, r.quantity, r.unit, r.comparison.name, LONG.fileStatus[0].text]) {
    assert.ok(texts.includes(v), v);
  }
  // Shorter than SHEET_WORD: found in the site's own words, and too short to widen anything.
  const short = sheetTexts({ name: 'Gremlin', category: 'Library', measurements: { conditions: { machine: 'ESP32-S3', statistic: 'median', date: '2026-11-20', commit: '3f9c2e1' }, results: [{ quantity: 'Flash', unit: 'KB', comparison: { name: 'jsmn' } }] } });
  assert.deepEqual(short, ['ESP32-S3', '2026-11-20']);
  assert.deepEqual(sheetTexts({ name: 'Kraken' }), [], 'a product without the data: its name alone, short');
});

// 2 ------------------------------------------------------------------------------------------------
test('2. the widths read: 320 and 390 px, and each width of a media query of the CSS from 320 px up, the pixel on each side; a media query matched as a screen of that width', () => {
  assert.deepEqual([NARROWEST, PHONE], [320, 390]);
  assert.deepEqual(widthsOf('.a{x:1}'), [320, 390]);
  assert.deepEqual(widthsOf('@media (max-width:640px){.a{x:1}}@media (min-width: 40em){.b{x:1}}@media (max-width:300px){.c{x:1}}'), [320, 390, 639, 640, 641]);
  assert.equal(mediaMatches('(max-width: 640px)', 640), true);
  assert.equal(mediaMatches('(max-width:640px)', 641), false);
  assert.equal(mediaMatches('(min-width: 860px)', 320), false);
  assert.equal(mediaMatches('screen and (width >= 40em)', 640), true);
  assert.equal(mediaMatches('(400px < width <= 700px)', 500), true);
  assert.equal(mediaMatches('(400px < width <= 700px)', 390), false);
  assert.equal(mediaMatches('(prefers-reduced-motion: reduce)', 320), true, 'a feature other than the width holds');
  assert.equal(mediaMatches('print', 320), false);
  assert.equal(mediaMatches('not all and (max-width: 640px)', 320), false);
  assert.equal(mediaMatches('(max-width: 300px), (min-width: 310px)', 320), true, 'a list: one query is enough');
  // The columns of a grid whose minimum is no content's.
  assert.equal(fixedMinimum('minmax(0, 1fr)'), true);
  assert.equal(fixedMinimum('minmax(0,1fr)'), true);
  assert.equal(fixedMinimum('repeat(auto-fill, minmax(280px, 1fr))'), true);
  assert.equal(fixedMinimum('68px minmax(0, 1fr) auto'), false, 'an `auto` track');
  assert.equal(fixedMinimum('1fr'), false, 'a bare fr is minmax(auto, 1fr)');
  assert.equal(fixedMinimum('min-content 1fr'), false);
  assert.equal(fixedMinimum('[a] 120px [b] 40%'), true);
});

// 3 ------------------------------------------------------------------------------------------------
// The stamp of /zurp-o-matic/ (the linbench audit of 9b0d9f0), as Astro builds it: the CSS of main.
const STAMP_PAGE = (line) =>
  '<html><body><main class="file"><section class="block" data-astro-cid-b><div class="block-body" data-astro-cid-b><div class="measures" data-astro-cid-m><div class="table-place" data-astro-cid-m><div class="table-wrap" data-astro-cid-m><table data-astro-cid-m><tbody><tr><td data-astro-cid-m>' +
  `${r.quantity}</td></tr></tbody></table></div></div><div class="stamp-place" data-astro-cid-m><div class="measured-stamp" data-astro-cid-m data-stamp><span class="stamp-title" data-astro-cid-m>MEASURED</span><span class="stamp-line" data-astro-cid-m data-stamp-line>${line}</span></div></div></div></div></section></main></body></html>`;
const STAMP_BEFORE =
  '.block-body[data-astro-cid-b]{display:grid;gap:16px;padding:18px 22px 22px}@media (max-width:640px){.block-body[data-astro-cid-b]{padding:16px 16px 20px}}' +
  '.measures[data-astro-cid-m]{display:flex;flex-wrap:wrap;align-items:flex-start}.table-place[data-astro-cid-m]{flex:999 1 480px;min-width:0;display:grid;gap:14px}.table-wrap[data-astro-cid-m]{overflow-x:auto}' +
  '.stamp-place[data-astro-cid-m]{flex:1 1 200px;display:flex;justify-content:center}.measured-stamp[data-astro-cid-m]{display:flex;flex-direction:column;align-items:center}.stamp-line[data-astro-cid-m]{margin-top:4px;font-size:13px}';
const STAMP_AFTER =
  '.block-body[data-astro-cid-b]{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;padding:18px 22px 22px}@media (max-width:640px){.block-body[data-astro-cid-b]{padding:16px 16px 20px}}' +
  '.measures[data-astro-cid-m]{display:flex;flex-wrap:wrap;align-items:flex-start}.table-place[data-astro-cid-m]{flex:999 1 480px;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:14px}.table-wrap[data-astro-cid-m]{overflow-x:auto}' +
  '.stamp-place[data-astro-cid-m]{flex:1 1 200px;min-width:0;display:flex;justify-content:center}.measured-stamp[data-astro-cid-m]{min-width:0;display:flex;flex-direction:column;align-items:center}.stamp-line[data-astro-cid-m]{margin-top:4px;font-size:13px;overflow-wrap:anywhere}';
const WHOLE = `${c.date} · ${COMMIT}`;
const SHORT = `${c.date} · ${COMMIT.slice(0, 7)}`;

test('3. the stamp of /zurp-o-matic/: on the CSS of main, its line of 40 characters neither breaks nor scrolls, the stamp, its place and the block\'s column take its width — five problems; the CSS of the head passes; each declaration of the head taken back fails alone', () => {
  const before = said(STAMP_PAGE(WHOLE), STAMP_BEFORE);
  assert.match(before, /« 2026-12-01 · feedfacecafebeefdeadbeef01234567… » \(<span\.stamp-line\[data-stamp-line\]>\), a text of the sheet, does not break inside a word \(overflow-wrap: normal, word-break: normal; expected overflow-wrap: anywhere\) and no frame that scrolls holds it/);
  assert.match(before, /<div\.measured-stamp\[data-stamp\]>, holding .* is an item of the row of flex <div\.stamp-place> with min-width auto: its content's width is its minimum/);
  assert.match(before, /<div\.stamp-place>, holding .* is an item of the row of flex <div\.measures> with min-width auto/);
  assert.match(before, /<div\.measures>, holding .* is an item of the grid <div\.block-body>, which has no columns \(implicit tracks `auto`\), a column whose minimum is its content's, and has min-width auto/);
  // And the quantity of the table: its frame scrolls, but the frame's flex and the block's column
  // `auto` still take its width on main.
  assert.match(before, /<div\.measures>, holding « Loremipsumdolorsitametconsecteturadipiscingqu… » \(<td>\), a text of the sheet, is an item of the grid <div\.block-body>/);
  assert.equal(before.split('\n').length, 5);
  assert.match(before, /— at every width read/);
  assert.equal(said(STAMP_PAGE(SHORT), STAMP_AFTER), '');
  assert.equal(said(STAMP_PAGE(WHOLE), STAMP_AFTER), '', 'the commit whole breaks too: the short form is the second half of the fix');
  assert.equal(check(STAMP_PAGE(SHORT), STAMP_AFTER).texts, 2, 'the stamp\'s line (its date) and the quantity in its frame');
  // Each declaration of the head, taken back alone.
  for (const [name, property] of [['block-body', 'grid-template-columns'], ['stamp-place', 'min-width'], ['measured-stamp', 'min-width'], ['stamp-line', 'overflow-wrap']]) {
    const css = drop(STAMP_AFTER, name, property);
    assert.notEqual(css, STAMP_AFTER, `${name} ${property}`);
    assert.notEqual(said(STAMP_PAGE(SHORT), css), '', `without ${property} on .${name}`);
  }
});

// 4 ------------------------------------------------------------------------------------------------
test('4. the rule: a frame that scrolls holds a text whole; `break-word` is not enough, `anywhere` or `word-break` is; `nowrap` and <pre> never wrap; a column of flex leaves the width to its flex; a scroll container, a length or minmax(0, …) is a minimum of its own; the rules of a state and of another width do not apply', () => {
  const page = (inner) => `<html><body><main class="file"><div class="col">${inner}</div></main><p class="out">${COMMIT}</p></body></html>`;
  const P = { measurements: { conditions: { commit: COMMIT } } };
  const run = (inner, css) => said(page(inner), `.col{display:grid;grid-template-columns:minmax(0,1fr)}${css}`, P);
  const text = `<p class="t">${COMMIT}</p>`;
  assert.match(run(text, ''), /does not break inside a word/);
  assert.equal(run(text, '.t{overflow-wrap:anywhere}'), '');
  assert.equal(run(text, '.col{overflow-wrap:anywhere}'), '', 'inherited');
  assert.equal(run(text, '.t{word-break:break-all}'), '');
  assert.equal(run(text, '.t{word-wrap:anywhere}'), '', 'the legacy name');
  assert.match(run(text, '.t{overflow-wrap:break-word}'), /overflow-wrap: break-word/, 'the word\'s width stays a minimum');
  assert.match(run(text, '.col{overflow-wrap:anywhere}.t{overflow-wrap:normal}'), /does not break/, 'the nearest wins');
  assert.match(run(text, '.t{overflow-wrap:anywhere;white-space:nowrap}'), /never wraps \(white-space: nowrap, from `\.t`\)/);
  assert.match(run(text, '.col{white-space:nowrap}.t{overflow-wrap:anywhere}'), /never wraps/, 'nowrap inherited');
  assert.match(run(text, '.t{overflow-wrap:anywhere;text-wrap-mode:nowrap}'), /never wraps \(text-wrap-mode: nowrap/);
  assert.match(run(`<pre>${COMMIT}</pre>`, 'pre{overflow-wrap:anywhere}'), /never wraps \(white-space: pre, the <pre> of the browser\)/);
  assert.equal(run(`<pre>${COMMIT}</pre>`, 'pre{white-space:pre-wrap;overflow-wrap:anywhere}'), '');
  assert.equal(run(`<div class="frame">${text}</div>`, '.frame{overflow-x:auto}.t{white-space:nowrap}'), '', 'in a frame that scrolls');
  assert.equal(run(`<div class="frame">${text}</div>`, '.frame{overflow:auto hidden}'), '', '`overflow`, its first value across');
  assert.match(run(`<div class="frame">${text}</div>`, '.frame{overflow-x:hidden}'), /does not break/, 'hidden clips: no frame that scrolls');
  assert.match(run(`<div class="frame">${text}</div>`, '.frame{overflow-x:auto}.frame:hover{overflow-x:visible}.t{white-space:nowrap}'), /^$/, 'a state is not at rest');
  assert.match(run(text, '.t{overflow-wrap:anywhere}@media (max-width:640px){.t{overflow-wrap:normal}}'), /does not break .* — at 320, 390, 639, 640 px/, 'a media query at its widths only');
  assert.match(run(text, '.t{overflow-wrap:anywhere}@media (min-width:2000px){.t{overflow-wrap:normal}}'), /— at 2000, 2001 px$/, 'a wide screen is read too, at the widths of its query');
  // The tracks.
  const ok = '.t{overflow-wrap:anywhere}';
  const row = `<div class="row"><div class="item">${text}</div></div>`;
  assert.match(run(row, `${ok}.row{display:flex}`), /<div\.item>, holding .* is an item of the row of flex <div\.row> with min-width auto/);
  assert.equal(run(row, `${ok}.row{display:flex}.item{min-width:0}`), '');
  assert.equal(run(row, `${ok}.row{display:flex}.item{overflow:hidden}`), '', 'a scroll container: its automatic minimum is 0');
  assert.equal(run(row, `${ok}.row{display:flex;flex-direction:column}`), '', 'a column of flex');
  assert.equal(run(row, `${ok}.row{display:flex;flex-flow:column wrap}`), '');
  assert.match(run(row, `${ok}.row{display:inline-flex;flex-flow:row wrap}`), /item of the row of flex/);
  assert.match(run(row, `${ok}.row{display:flex}.item{min-width:min-content}`), /with min-width min-content/);
  assert.match(run(row, `${ok}.row{display:grid}`), /item of the grid <div\.row>, which has no columns/);
  assert.match(run(row, `${ok}.row{display:grid;grid-template-columns:1fr}`), /which has `grid-template-columns: 1fr`/);
  assert.equal(run(row, `${ok}.row{display:grid;grid-template-columns:minmax(0,1fr)}`), '');
  assert.equal(run(row, `${ok}.row{display:grid;grid-template:auto / minmax(0,1fr)}`), '', 'the shorthand');
  assert.equal(run(row, `${ok}.row{display:grid;grid-template-columns:68px 1fr auto}.item{min-width:0}`), '', 'an item with a minimum of its own');
  assert.match(run(row, `${ok}.row{display:grid;grid-template-columns:minmax(0,1fr)}@media (max-width:400px){.row{grid-template-columns:auto}}`), /— at 320, 390, 399, 400 px$/, 'up to the query\'s width, not past it');
  assert.equal(run(`<div class="frame"><div class="row"><div class="item"><p class="t">${COMMIT}</p></div></div></div>`, '.frame{overflow-x:auto}.row{display:flex}.t{white-space:nowrap}'), '', 'inside a frame, the tracks are the frame\'s');
  assert.match(run(`<div class="row"><div class="frame">${text}</div></div>`, '.row{display:flex}.frame{overflow-x:visible}.t{white-space:nowrap}'), /never wraps/);
  // Only the texts of the sheet, only in <main>.
  assert.equal(run('<p class="t">a-very-long-word-of-the-site-of-forty-characters</p>', ''), '', 'not a text of the sheet');
  assert.equal(said(page(''), '.out{white-space:nowrap}', P), '', 'outside <main>');
  assert.match(run(`<p class="t">${COMMIT.toUpperCase()}</p>`, ''), /FEEDFACE/, 'case aside');
});

// 5 ------------------------------------------------------------------------------------------------
test('5. the page as the sources write it (src/, their styles as written): a sheet of long words passes at every width; the CSS of main before ticket #40, with the whole commit on the stamp, fails; each declaration the ticket added that bites fails alone', () => {
  const head = check(PAGE(), SOURCE_CSS);
  assert.deepEqual(head.problems, []);
  assert.ok(head.texts >= 20, `${head.texts} texts of the sheet checked`);
  assert.ok(head.widths.includes(320) && head.widths.includes(390) && head.widths.includes(859) && head.widths.includes(860), head.widths.join(', '));
  // main before ticket #40.
  const before = mainBefore(SOURCE_CSS);
  assert.notEqual(before, SOURCE_CSS);
  const main = said(PAGE(COMMIT), before);
  for (const what of [
    /« 2026-12-01 · feedfacecafebeefdeadbeef01234567… » \(<span\.stamp-line\[data-stamp-line\]>\), a text of the sheet, does not break inside a word/,
    /<div\.stamp-place>, holding .* is an item of the row of flex <div\.measures> with min-width auto/,
    /<div\.measures>, holding .* is an item of the grid <div\.block-body\[data-block="body"\]>, which has no columns/,
    /\(<p\.conditions\[data-conditions\]>\), a text of the sheet, does not break inside a word/,
    /\(<p\.slip-line\[data-slip-line\]>\), a text of the sheet, does not break inside a word/,
    /\(<span\.rule-value\[data-rule-value\]>\), a text of the sheet, never wraps \(white-space: nowrap/,
    // The reference's name, set apart in it (ticket #109): the reference's nowrap reaches it.
    /\(<span\.block-ref-name\[data-block="ref-name"\]>\), a text of the sheet, never wraps \(white-space: nowrap, from `\.block-ref`\)/,
    /\(<p\.tagline>\), a text of the sheet, does not break inside a word/,
  ]) {
    assert.match(main, what);
  }
  // Each declaration that bites, alone.
  for (const [name, property] of BITING) {
    const css = drop(SOURCE_CSS, name, property);
    assert.notEqual(css, SOURCE_CSS, `.${name} ${property} is in the sources`);
    assert.notEqual(said(PAGE(), css), '', `without ${property} on .${name}, the page of long words fails`);
  }
  for (const [name, property] of ROBUST) assert.notEqual(drop(SOURCE_CSS, name, property), SOURCE_CSS, `.${name} ${property} is in the sources`);
  // The board of ticket #65 (the poster, the slip clipped onto it): its columns' minimum of 0 holds
  // the slip's texts — without them, the slip's column takes the width of its longest word.
  const boardless = drop(SOURCE_CSS, 'board', 'grid-template-columns');
  assert.notEqual(boardless, SOURCE_CSS, '.board grid-template-columns is in the sources');
  assert.match(said(PAGE(), boardless), /<div\.pinned-slip\[data-slip-pinned\]>, holding .* is an item of the grid <div\.board\.with-slip\[data-page-board\]>, which has no columns/);
});

// 6 ------------------------------------------------------------------------------------------------
const built = existsSync(join(DIST, 'chimera', 'index.html'));
const sheetsOf = (dist) => readdirSync(join(dist, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(dist, '_astro', f), 'utf8')).join('\n');
const inline = (html) => [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');

test('6. the built pages (dist/): Chimera\'s — the simulator\'s sheet of long words, its commit of 40 characters — passes, and every product page; Chimera\'s page with the CSS of main before ticket #40 and the whole commit on its stamp fails', { skip: !built && 'no dist/chimera/index.html: run the build first' }, async () => {
  const { loadBuiltCatalog } = await import('../zurp-o-matic/catalog/built.mjs');
  const { withInterpretation } = await import('../src/lib/interpretation.mjs');
  const { artifactFile } = await import('../zurp-o-matic/catalog/loader.mjs');
  const { products } = await loadBuiltCatalog({ root: ROOT });
  const bySlug = Object.fromEntries(products.map((p) => [p.slug, withInterpretation(p, (sha256) => readFileSync(artifactFile(ROOT, sha256)))]));
  const sheets = sheetsOf(DIST);
  // Each page as the reader of each language of the site reads it (scripts/lib/check-languages.mjs).
  for (const p of Object.values(bySlug)) {
    const served = readFileSync(join(DIST, p.slug, 'index.html'), 'utf8');
    for (const lang of SITE_LANGS) assert.deepEqual(reflowCheck(pageInLanguage(served, lang), `${sheets}\n${inline(served)}`, inLanguage(p, lang, PAGE_FIELDS), p.slug).problems, [], `${p.slug} (${lang})`);
  }
  const chimera = bySlug.chimera;
  assert.equal(chimera.measurements.conditions.commit, COMMIT);
  const html = pageInLanguage(readFileSync(join(DIST, 'chimera', 'index.html'), 'utf8'), 'en');
  const css = `${sheets}\n${inline(html)}`;
  const head = reflowCheck(html, css, chimera, 'chimera');
  assert.ok(head.texts >= 15, `${head.texts} texts of Chimera's sheet checked`);
  const whole = html.replace(/(data-stamp-line[^>]*>2026-12-01 · )feedfac</, `$1${COMMIT}<`);
  assert.notEqual(whole, html, 'the stamp\'s line found on the built page');
  const before = mainBefore(css);
  assert.notEqual(before, css);
  const main = reflowCheck(whole, before, chimera, 'chimera').problems.join('\n');
  assert.match(main, /« 2026-12-01 · feedfacecafebeefdeadbeef01234567… » \(<span\.stamp-line\[data-stamp-line\]>\), a text of the sheet, does not break inside a word/);
  assert.match(main, /<div\.stamp-place>, holding .* is an item of the row of flex <div\.measures> with min-width auto/);
  assert.match(main, /<div\.measures>, holding .* is an item of the grid <div\.block-body\[data-block="body"\]>/);
  assert.match(main, /<p\.conditions\[data-conditions\]>\), a text of the sheet, does not break/);
});

// 7 ------------------------------------------------------------------------------------------------
test('7. scripts/check-dist.mjs fails when a column of a product page takes its width from a text of the sheet again: the block\'s body without its minmax(0, 1fr), the stamp\'s place without its min-width', { skip: !built && 'no dist/chimera/index.html: run the build first' }, async () => {
  // Both, in the CSS of the page wherever the build put it: its stylesheets and the pages' <style>.
  const without = (name, property) => (copy) => {
    let changed = 0;
    for (const f of copy.styled()) {
      const text = readFileSync(copy.path(f), 'utf8');
      const back = f.endsWith('.css') ? drop(text, name, property) : text.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/g, (all, open, css, close) => `${open}${drop(css, name, property)}${close}`);
      if (back === text) continue;
      writeFileSync(copy.path(f), back);
      changed++;
    }
    assert.ok(changed > 0, `the rule of .${name} found in the built CSS`);
  };
  await assertRefused([
    {
      what: "the block's body without its columns",
      alter: without('block-body', 'grid-template-columns'),
      said: ['is an item of the grid <div.block-body[data-block="body"]>, which has no columns (implicit tracks `auto`)'],
    },
    {
      what: "the stamp's place without its min-width",
      alter: without('stamp-place', 'min-width'),
      said: ['<div.stamp-place>, holding « 2026-12-01 · feedfac » (<span.stamp-line[data-stamp-line]>), a text of the sheet, is an item of the row of flex <div.measures> with min-width auto'],
    },
  ]);
});

// 8 ------------------------------------------------------------------------------------------------
// A block of the manual (ticket #49), as src/components/v2/ManualSection.astro and src/lib/manual.mjs
// write it, holding the four texts that would widen a page of 320 px: a line without a space, a long
// code in a line, a block of code, a wide table.
const LINE = 'Loremipsumdolorsitametconsecteturadipiscingelitseddoeiusmodtemporincididuntutlaboreetdoloremagnaaliqua';
const CODE = 'chimera_loremipsum_dolorsitamet_consectetur_adipiscing_elit_sed_do_eiusmod_tempor';
const FOUR =
  `<h3>Loremipsum</h3>\n<p>A line without a space:\n${LINE}.</p>\n<p>A long code in a line: <code>${CODE}</code>.</p>\n` +
  '<pre><code class="language-sh">pio pkg install --library &quot;zurp-embedded/chimera-loremipsumdolorsitametconsecteturadipiscingelitseddoeiusmod&quot; --environment loremipsumdolorsitamet\n</code></pre>\n' +
  '<div class="manual-frame">\n<table class="manual-table">\n<thead>\n<tr>\n' +
  ['Loremipsumdolor', 'Sitametconsectetur', 'Adipiscingelitsed', 'Doeiusmodtempor'].map((h) => `<th class="manual-cell">${h}</th>\n`).join('') +
  '</tr>\n</thead>\n<tbody>\n<tr>\n' +
  ['loremipsumdolorsitamet', 'consecteturadipiscing', 'elitseddoeiusmod', 'tempor incididunt'].map((d) => `<td class="manual-cell">${d}</td>\n`).join('') +
  '</tr>\n</tbody>\n</table>\n</div>\n';
const MANUAL_PAGE = (text = FOUR) =>
  PAGE().replace(
    '</div></div></main>',
    `<section class="block" id="usage" aria-labelledby="usage-title" data-block="block" data-manual-block="usage">${band(3)}<div class="block-body" data-block="body"><div class="manual-text" lang="en" data-manual-text>${text}</div></div></section></div></div></main>`,
  );

/** `css` with the declarations of `property` dropped from the rules whose subject (a selector's last compound) matches `subject`. */
function dropAt(css, subject, property) {
  return css.replace(/([^{}]+)\{([^{}]*)\}/g, (all, selectors, body) => {
    if (!selectors.split(',').some((x) => subject.test(x.trim().split(/[\s>+~]+/).pop()))) return all;
    const kept = body.split(';').filter((d) => d.split(':')[0].trim().toLowerCase() !== property);
    return `${selectors}{${kept.join(';')}}`;
  });
}
/** `css` with `declaration` added to the rules whose subject matches `subject`. */
const addAt = (css, subject, declaration) =>
  css.replace(/([^{}]+)\{([^{}]*)\}/g, (all, selectors, body) => (selectors.split(',').some((x) => subject.test(x.trim().split(/[\s>+~]+/).pop())) ? `${selectors}{${body.replace(/;?\s*$/, '')};${declaration}}` : all));

/** The four ways a block of the manual widens the page again, each a change of the CSS and what the guard says of it. */
const OVERFLOWS = [
  ['the text without overflow-wrap: anywhere', (css) => dropAt(css, /^\.manual-text(?![-\w])/, 'overflow-wrap'), [/« A line without a space: Lorem[^»]*» \(<p>\), a text of the manual, does not break inside a word/, /« chimera_loremipsum[^»]*» \(<code>\), a text of the manual, does not break inside a word/]],
  ['an inline code that never wraps', (css) => addAt(css, /^code$/, 'white-space:nowrap'), [/« chimera_loremipsum[^»]*» \(<code>\), a text of the manual, never wraps/]],
  ['a block of code that does not scroll', (css) => dropAt(css, /^pre$/, 'overflow-x'), [/<pre[^\n]*>, a block of code of the manual, scrolls in no frame of its own/, /\(<code\.language-sh>\), a text of the manual, never wraps \(white-space: pre/]],
  ['a table whose frame does not scroll', (css) => dropAt(css, /^\.manual-frame(?![-\w])/, 'overflow-x'), [/<table\.manual-table>, a table of the manual, scrolls in no frame of its own/]],
];

/** The ways a table of the manual cuts a word or a command again (ticket #223), each a change of the CSS and what the guard says of it. */
const CUTS = [
  ['a cell that breaks its words, as the text around it', (css) => dropAt(css, /^\.manual-cell(?![-\w])/, 'overflow-wrap'), [/« [^»]+ » \(<td\.manual-cell>\), in a cell of a table of the manual, may be cut inside a word \(overflow-wrap: anywhere, from `\.manual-text/, /\(<th\.manual-cell>\), in a cell of a table of the manual, may be cut inside a word/]],
  ['a code of a cell that wraps', (css) => dropAt(css, /^code$/, 'white-space'), [/« pio run --target upload[^»]*» \(<code>\), in a cell of a table of the manual, may wrap \(expected white-space: nowrap\)/]],
  ['a cell broken by word-break', (css) => addAt(css, /^\.manual-cell(?![-\w])/, 'word-break:break-word'), [/may be cut inside a word \(word-break: break-word/]],
  ['a cell hyphenated by the browser', (css) => addAt(css, /^\.manual-text(?![-\w])/, 'hyphens:auto'), [/may be cut inside a word \(hyphens: auto/]],
  ['on a narrow screen only', (css) => `${css}@media (max-width:400px){main.file .block .manual-text .manual-cell code{white-space:normal;overflow-wrap:anywhere}}`, [/« pio run[^»]*» \(<code>\)[^\n]* may wrap .* — at 320, (\d+, )*390, 399, 400 px$/m]],
];

test('8. a block of the manual (ticket #49): its four texts that would widen the page — a line without a space, a long code in a line, a block of code, a wide table — pass on the sources as written, each read; each of them fails when it widens the page again', () => {
  const head = check(MANUAL_PAGE(), SOURCE_CSS);
  assert.deepEqual(head.problems, []);
  assert.ok(head.texts >= check(PAGE(), SOURCE_CSS).texts + 12, `${head.texts} texts checked, every text of the manual among them`);
  for (const [what, change, said] of OVERFLOWS) {
    const css = change(SOURCE_CSS);
    assert.notEqual(css, SOURCE_CSS, `${what}: the rule is in the sources`);
    const problems = check(MANUAL_PAGE(), css).problems.join('\n');
    for (const re of said) assert.match(problems, re, what);
  }
  // In a table nothing is cut (ticket #223); out of it a long word breaks as before, a text of a cell too short to widen anything read as well.
  const cells = MANUAL_PAGE(`${FOUR}<div class="manual-frame"><table class="manual-table"><thead><tr><th class="manual-cell">Command</th></tr></thead><tbody><tr><td class="manual-cell"><code>pio run --target upload</code></td></tr><tr><td class="manual-cell"><strong>one</strong></td></tr></tbody></table></div>`);
  assert.deepEqual(check(cells, SOURCE_CSS).problems, []);
  for (const [what, change, said] of CUTS) {
    const css = change(SOURCE_CSS);
    assert.notEqual(css, SOURCE_CSS, `${what}: the rule is in the sources`);
    const problems = check(cells, css).problems.join('\n');
    for (const re of said) assert.match(problems, re, what);
  }
  // A text of the manual is read whatever its words: a short one too, never in the sheet.
  assert.match(check(MANUAL_PAGE('<p>short</p>'), dropAt(SOURCE_CSS, /^\.manual-text(?![-\w])/, 'overflow-wrap')).problems.join('\n'), /« short » \(<p>\), a text of the manual, does not break inside a word/);
});

// 9 ------------------------------------------------------------------------------------------------
test('9. the built page of Chimera (dist/): its Usage block holds the four texts and passes; with the CSS of the build changed, each of them fails', { skip: !built && 'no dist/chimera/index.html: run the build first' }, async () => {
  const { loadBuiltCatalog } = await import('../zurp-o-matic/catalog/built.mjs');
  const { withInterpretation } = await import('../src/lib/interpretation.mjs');
  const { artifactFile } = await import('../zurp-o-matic/catalog/loader.mjs');
  const { products } = await loadBuiltCatalog({ root: ROOT });
  const chimera = withInterpretation(products.find((p) => p.slug === 'chimera'), (sha256) => readFileSync(artifactFile(ROOT, sha256)));
  const html = readFileSync(join(DIST, 'chimera', 'index.html'), 'utf8');
  const usage = html.slice(html.indexOf('data-manual-block="usage"'));
  for (const part of [LINE, `<code>${CODE}</code>`, '<code class="language-sh">', '<div class="manual-frame" ', '<td class="manual-cell"><code>pio run --target upload']) assert.ok(usage.includes(part), `Chimera's Usage block holds ${part}`);
  assert.match(usage, /<pre [^>]*><code class="language-sh">/);
  const css = `${sheetsOf(DIST)}\n${inline(html)}`;
  assert.deepEqual(reflowCheck(html, css, chimera, 'chimera').problems, []);
  // Usage is not the first block: without its anchor the page hides it (ticket #81, the rules of the
  // tabs, which all name :target) — the guard reads it all the same, as every block, as shown.
  assert.ok(html.indexOf('data-manual-block="usage"') > html.indexOf('data-manual-block="overview"'), 'Usage after Overview');
  assert.match(css, /:target[^{}]*\{display:none\}/, 'the rules that hide the blocks not chosen');
  for (const [what, change, said] of OVERFLOWS) {
    const changed = change(css);
    assert.notEqual(changed, css, `${what}: the rule is in the built CSS`);
    const problems = reflowCheck(html, changed, chimera, 'chimera').problems.join('\n');
    for (const re of said) assert.match(problems, re, what);
  }
  for (const [what, change, said] of CUTS) {
    const problems = reflowCheck(html, change(css), chimera, 'chimera').problems.join('\n');
    for (const re of said) assert.match(problems, re, what);
  }
});
