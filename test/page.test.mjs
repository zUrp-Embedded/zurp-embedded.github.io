// The tests of a product page (ticket #10, the « Bureau of Measures » page of a library): what each
// part shows from the built catalog (src/lib/sheet-page.mjs), the guard scripts/check-dist.mjs runs
// on every page (scripts/lib/check-page.mjs) — a page as the site writes it passes, every property
// made false fails —, the texts all in content/, and the pages of the offline build in dist/.
//
// Run with `npm test` (needs `npm ci`). The catalog is the simulator's, read into a temporary root
// (the loader empties .zurp-catalog/ of its root, never the repository's). The last tests read the
// pages the build wrote in dist/ (the `## Test` sequence of CLAUDE.md builds first): without dist/,
// they are skipped, saying so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { readConfig } from '../zurp-o-matic/config.mjs';
import { artifactFile, readAndSnapshot } from '../zurp-o-matic/catalog/loader.mjs';
import { loadBuiltCatalog } from '../zurp-o-matic/catalog/built.mjs';
import { withInterpretation } from '../src/lib/interpretation.mjs';
import { readSheetData } from '../src/lib/sheet-data.mjs';
import { catalogContent, licenseContent, siteContent } from '../src/lib/content.mjs';
import { pageInLanguage } from '../scripts/lib/check-languages.mjs';
import { formatFactor, pageOptionsIn, productPage, productPageTexts, productVariants } from '../src/lib/sheet-page.mjs';
import { manualHtml } from '../src/lib/manual.mjs';
import { HEAD_GONE, HEAD_PARTS, PICTURE_SIDE, SAME_PICTURE, elementsWith, installCopyProblems, pageTopProblems, pictureDistance, posterPictureProblems, posterUrlsOf, productPageProblems, repoLinkProblems } from '../scripts/lib/check-page.mjs';
import { pagePoster } from '../src/lib/sheet-page.mjs';
import { PLACEHOLDER_IDS, placeholderFor } from '../src/lib/placeholder-posters.mjs';
import { manualPageProblems } from '../scripts/lib/check-manual.mjs';
import { textOf } from '../scripts/lib/check-install.mjs';
import { cssRules, inlineStyles } from '../scripts/lib/check-style.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const CONFIG = readConfig(ROOT);
const TEXTS = productPageTexts(siteContent(ROOT));
const OPTIONS = { texts: TEXTS, statuses: catalogContent(ROOT).statuses, licences: licenseContent(ROOT) };
/** The options in each language of the site: a built page holds the site's texts in each, read in each by the guards. */
const OPTIONS_IN = (lang) => pageOptionsIn(ROOT, lang);

/**
 * The catalog of the simulator, as the scripts after the build assemble it: read by the engine with
 * the site's configuration into a temporary root, each product read with the site's interpretation
 * (scripts/check-dist.mjs and src/data/catalog.ts do the same).
 */
async function simulatorCatalog() {
  const root = mkdtempSync(join(tmpdir(), 'zurp-root-'));
  cpSync(join(ROOT, 'content'), join(root, 'content'), { recursive: true });
  cpSync(join(ROOT, 'catalog-simulator'), join(root, 'catalog-simulator'), { recursive: true });
  const config = { ...CONFIG, root, files: { ...CONFIG.files, simulator: join(root, 'catalog-simulator') } };
  await readAndSnapshot({ root, env: { ZURP_CATALOG: 'simulator' }, config });
  const { products } = await loadBuiltCatalog({ snapshotFile: join(root, '.zurp-catalog', 'remote.json'), root, config });
  return Object.fromEntries(products.map((p) => [p.slug, withInterpretation(p, (sha256) => readFileSync(artifactFile(root, sha256)))]));
}
const CATALOG = await simulatorCatalog();
const GREMLIN = CATALOG.gremlin;
/** A product of astro, without measurements, file status nor install command, with a software licence. */
const KRAKEN = CATALOG.kraken;
/** The library of the simulator whose sheet declares its measurements test data (`illustrative: true`). */
const MIRAGE = CATALOG.mirage;
/** The library of the simulator whose sheet writes its texts long: a commit of 40 characters, words of 60 (ticket #40). */
const CHIMERA = CATALOG.chimera;
/** The products of the simulator with sheet data: every other one has none. */
const WITH_DATA = ['gremlin', 'mirage', 'chimera', 'basilisk'];
/** The tool of the simulator whose sheet writes none of the organisation's fields (zurp-o-matic.yml `sheetFields`: `tagline` and `category` expected, said missing in the catalog report, the product published; every other one optional). */
const WYVERN = CATALOG.wyvern;
/** The products of the simulator with a manual the page shows (ticket #49): every other one has none. */
const WITH_MANUAL = ['basilisk', 'cyclops', 'chimera'];

/** Gremlin with its measurements reordered: `order` the indexes of its results. */
const reordered = (order) => ({ ...GREMLIN, measurements: { ...GREMLIN.measurements, results: order.map((i) => GREMLIN.measurements.results[i]) } });

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * A page holding what the guard reads, as src/pages/[slug]/index.astro and its components write it
 * (their data-* attributes, the order of the parts), from the model of `product` — the blocks of its
 * manual among them —, in the words of `options` (the site's English by default).
 */
function pageHtml(product, options = OPTIONS) {
  const w = productPage(product, options);
  const cartouche = `<dl>${w.cartouche.map((b) => `<div><dt data-cartouche-label="${b.key}">${esc(b.label)}</dt><dd data-cartouche-value="${b.key}">${esc(b.value)}</dd></div>`).join('')}</dl>`;
  const licences = w.licences.length ? `<p>${w.licences.map((l) => `<span class="licence" data-licence="${l.kind}">${esc(l.text)}</span>`).join('')}</p>` : '';
  const install = w.install
    ? `<div class="install" data-install-command><span>${esc(w.install.label)}</span><pre><span class="prompt" aria-hidden="true" data-prompt="${esc(w.install.prompt)} "></span><code data-command>${esc(w.install.command)}</code></pre></div>`
    : '';
  const band =
    `<nav class="file-band" data-file-tabs data-file-pile="${w.tabs.slices}">${Array.from({ length: w.tabs.slices }, (_, i) => `<span class="file-slice" aria-hidden="true" data-file-slice="${w.tabs.slices - i}"></span>`).join('')}` +
    `<div class="file-tabs" data-file-tabs-row>${w.tabs.anchors.map((a) => `<a class="file-tab" href="${a.href}" data-file-tab>${esc(a.text)}</a>`).join('')}</div></nav>`;
  const s = w.slip;
  const slip = s
    ? `<div data-slip-wrap><aside data-slip><div aria-hidden="true" data-slip-strip></div><div data-slip-sheet><p data-slip-title>${esc(s.title)}</p>${s.notice ? `<p data-illustrative>${esc(s.notice)}</p>` : ''}<p data-slip-line>${esc(s.line)}</p><p data-slip-figure>${esc(s.figure)}</p>` +
      (s.verdict ? `<p data-slip-verdict data-winner="${s.verdict.winner}">${esc(s.verdict.text)}</p>` : '') +
      (s.rules.length
        ? `<div>${s.rules.map((r) => `<div data-slip-rule="${r.side}"><span data-rule-label>${esc(r.label)}</span><span><span style="width: ${r.width}%"></span></span><span data-rule-value>${esc(r.value)}</span></div>`).join('')}</div>`
        : '') +
      `<dl>${s.fields.map((f) => `<div data-slip-field="${f.key}"><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}</dl><p data-slip-valid>${esc(s.valid)}</p></div></aside></div>`
    : '';
  const head = (sect) =>
    `<div class="block-band" data-block="band"><span class="block-n" data-block="number">${sect.n}</span><span aria-hidden="true">${esc(sect.separator)}</span>` +
    `<h2 id="${sect.id}-title" class="block-title" data-block="title" data-section-title>${esc(sect.title)}</h2><span class="block-ref" data-block="ref" data-section-ref>${esc(sect.referenceParts.before)}<span class="block-ref-name" data-block="ref-name">${esc(sect.referenceParts.name)}</span>${esc(sect.referenceParts.after)}` +
    `<a class="block-ref-link" href="${esc(sect.referenceParts.link.href)}" target="_blank" rel="noopener" data-block="ref-link">${esc(sect.referenceParts.link.text)} <span aria-hidden="true">${esc(sect.referenceParts.link.arrow)}</span></a>${esc(sect.referenceParts.end)}</span></div>`;
  const m = w.measurements;
  const measurements = m
    ? `<section class="block" id="${m.id}" aria-labelledby="${m.id}-title" data-block="block" data-measurements>${head(m)}<div data-block="body"><table><thead><tr>${m.heads.map((h) => `<th data-head>${esc(h)}</th>`).join('')}</tr></thead><tbody>` +
      m.rows
        .map(
          (r) =>
            `<tr data-measure${r.winner ? ` data-winner="${r.winner}"` : ''}><td data-cell="quantity"><a href="${esc(r.protocol)}" data-protocol>${esc(r.quantity)}</a></td>` +
            `<td data-cell="reference">${esc(r.reference)}</td><td data-cell="value">${esc(r.value)}</td>` +
            `<td data-cell="gap"><span data-gap>${esc(r.gap)}</span>${r.wins ? ` <span data-wins>${esc(r.wins)}</span>` : ''}</td></tr>`,
        )
        .join('') +
      `</tbody></table><p id="conditions" data-conditions>${esc(m.conditions)}</p>` +
      (m.stamp ? `<div class="measured-stamp" data-stamp><span>${esc(m.stamp.title)}</span> <span data-stamp-line>${esc(m.stamp.line)}</span></div>` : '') +
      (m.specimen ? `<div class="specimen-stamp" data-specimen><span class="stamp-title">${esc(m.specimen.word)}</span></div>` : '') +
      '</div></section>'
    : '';
  const f = w.fileStatus;
  const fileStatus = f
    ? `<section class="block" id="${f.id}" aria-labelledby="${f.id}-title" data-block="block" data-file-status>${head(f)}<div data-block="body"><table><tbody>${f.entries
        .map((e) => `<tr data-file-entry data-state="${e.state}"><td><span data-state-label>${esc(e.label)}</span></td><td data-entry-text>${esc(e.text)}</td></tr>`)
        .join('')}</tbody></table></div></section>`
    : '';
  // The blocks of the manual (ticket #49, src/components/v2/ManualSection.astro), and every block in the model's order.
  const ids = w.manual.map((b) => b.id);
  const manual = (b) =>
    `<section class="block" id="${b.id}" aria-labelledby="${b.id}-title" data-block="block" data-manual-block="${b.id}">${head(b)}<div data-block="body">` +
    `${b.fallback ? `<p data-manual-fallback="${b.langs[0]}">${esc(b.fallback)}</p>` : ''}<div class="manual-text" lang="${b.langs[0]}" data-manual-text>${manualHtml(product, b.id, ids)}</div></div></section>`;
  const blocks = w.blocks.map((b) => (b.kind === 'measurements' ? measurements : b.kind === 'fileStatus' ? fileStatus : manual(w.manual.find((x) => x.id === b.id)))).join('');
  const sheets = w.blocks.length ? `<div class="sheets" data-sheets>${band}<div class="file-sheets" data-file-sheets>${blocks}</div></div>` : '';
  return `<!DOCTYPE html><html lang="en"><body><header></header><main><section><div data-page-head>${cartouche}<h1 data-product-name>${esc(w.name)}</h1>${w.tagline ? `<p data-tagline>${esc(w.tagline)}</p>` : ''}${licences}${install}</div>${slip}</section>${sheets}</main><footer></footer></body></html>`;
}

const problems = (html, product) => productPageProblems(html, product, OPTIONS_IN).join('\n');

// 1 -------------------------------------------------------------------------------------------------
test('1. Gremlin: the cartouche, the slip of its first measurement (×2.5 against ArduinoJson 7), its 4 measurements and their gaps — jsmn winning one —, its 4 file entries, its install command', () => {
  const w = productPage(GREMLIN, OPTIONS);
  assert.deepEqual(w.cartouche.map((b) => b.value), ['WIP', 'No release', 'Library'], 'the label of statuses.wip, no release, the category');
  assert.equal(w.name, 'Gremlin');
  assert.equal(w.tagline, 'A streaming JSON parser for microcontrollers, in a few kilobytes of RAM.');
  assert.deepEqual(w.licences, [], 'Gremlin has no licence: no stamp, never an error');
  assert.deepEqual(w.install, { label: 'INSTALL', prompt: '$', command: 'pio pkg install --library "zurp-embedded/gremlin"' });

  const s = w.slip;
  assert.equal(s.figure, '×2.5');
  assert.equal(s.line, 'Decode time, 1 KB document, against ArduinoJson 7');
  assert.deepEqual(s.verdict, { winner: 'product', text: 'Gremlin wins' });
  assert.deepEqual(s.rules, [
    { side: 'reference', label: 'REF.', value: '1030 µs', width: 100 },
    { side: 'product', label: 'Gremlin', value: '412 µs', width: 40 },
  ], 'one scale, the larger value filling it');
  assert.deepEqual(s.fields.map((f) => [f.label, f.value]), [
    ['COMMIT', '3f9c2e1'],
    ['PASSES', '50 · median'],
    ['MACHINE', 'ESP32-S3 at 240 MHz, ESP-IDF 5.3'],
    ['DATE', '2026-11-20'],
  ]);
  assert.equal(s.valid, 'VALID FOR THE COMMIT ABOVE ONLY.');

  const m = w.measurements;
  assert.equal(m.rows.length, 4, 'the Encode time, without a protocol, is not in the catalog nor on the page');
  assert.ok(!m.rows.some((r) => r.quantity.startsWith('Encode time')));
  assert.deepEqual(m.rows.map((r) => r.gap), ['×2.5', '×2.0', '×1.4', '—']);
  assert.deepEqual(m.rows.map((r) => r.winner), ['product', 'product', 'reference', null]);
  assert.deepEqual(m.rows.map((r) => r.wins), ['Gremlin wins', 'Gremlin wins', 'jsmn wins', null], 'the line where jsmn wins says so');
  assert.deepEqual(m.rows.map((r) => r.reference), ['ArduinoJson 7 · 1030 µs', 'ArduinoJson 7 · 1.6 MB/s', 'jsmn · 9.8 KB', '—']);
  assert.deepEqual(m.rows.map((r) => r.value), ['412 µs', '3.2 MB/s', '14.2 KB', '312 bytes']);
  assert.deepEqual(m.rows.map((r) => r.protocol), GREMLIN.measurements.results.map((r) => r.protocol.url), 'each line to its protocol');
  assert.deepEqual(m.heads, ['QUANTITY', 'REFERENCE', 'GREMLIN', 'RATIO'], 'the product\'s column headed by its name in capitals, as the three others');
  assert.equal(m.conditions, 'Measurement conditions: ESP32-S3 at 240 MHz, ESP-IDF 5.3, 50 passes, median. Each quantity links to its protocol, replayable. A line without a protocol is not published.');
  assert.deepEqual(m.stamp, { title: 'MEASURED', line: '2026-11-20 · 3f9c2e1' });
  assert.equal(m.specimen, null, 'measurements: no SPECIMEN');

  assert.deepEqual(w.fileStatus.entries.map((e) => [e.state, e.label]), [
    ['done', 'DONE'],
    ['in-progress', 'IN PROGRESS'],
    ['not-started', 'NOT STARTED'],
    ['out-of-scope', 'OUT OF SCOPE'],
  ]);
  assert.deepEqual([m, w.fileStatus].map((x) => [x.n, x.separator, x.title, x.reference]), [
    [1, '/', 'Measurements', 'GREMLIN / File on GitHub ↗'],
    [2, '/', 'File status', 'GREMLIN / File on GitHub ↗'],
  ], 'the band says « 1 / Measurements » (ticket #29): the number, the separator, the title; the reference the name, then the repository link (ticket #115)');
  const link = { href: 'https://github.com/zUrp-Embedded/gremlin', text: 'File on GitHub', arrow: '↗' };
  assert.deepEqual(m.referenceParts, { before: '', name: 'GREMLIN', after: ' / ', link, end: '' }, 'the link to the repository in place of « SECT. n »');
  assert.equal(w.repo, undefined, 'no repository link in the head of the file (ticket #115)');
  // In French, the link's words are the French ones.
  const fr = productPage(GREMLIN, OPTIONS_IN('fr'));
  assert.deepEqual(fr.measurements.referenceParts.link, { ...link, text: 'Dossier GitHub' });
  assert.equal(fr.measurements.reference, 'GREMLIN / Dossier GitHub ↗');
  assert.deepEqual(w.tabs.anchors.map((a) => [a.text, a.href]), [
    ['Measurements', '#measurements'],
    ['Status', '#status'],
  ], 'a tab per block, nothing else: « Conditions » is no tab (ticket #81)');
  assert.equal('repo' in w.tabs, false, 'the repository link is no tab: it is in the reference of each block (ticket #115)');
  assert.equal('conditions' in TEXTS.tabs, false, 'no text of a « Conditions » tab');
});

// 2 -------------------------------------------------------------------------------------------------
test('2. a product without the three data (an astro product): no slip, no « Measurements », no « File status », no install block; no tab, or the tabs of its manual; the cartouche, the name, the sentence and its licence', () => {
  for (const p of Object.values(CATALOG).filter((p) => !WITH_DATA.includes(p.slug))) {
    const w = productPage(p, OPTIONS);
    assert.equal(w.slip, null, p.slug);
    assert.equal(w.measurements, null, p.slug);
    assert.equal(w.fileStatus, null, p.slug);
    assert.equal(w.install, null, p.slug);
    if (WITH_MANUAL.includes(p.slug)) assert.deepEqual(w.tabs.anchors.map((a) => a.href), w.manual.map((b) => `#${b.id}`), `${p.slug}: the tabs of its manual`);
    else assert.deepEqual(w.tabs.anchors, [], `${p.slug}: no block, no tab`);
  }
  const w = productPage(KRAKEN, OPTIONS);
  assert.deepEqual(w.cartouche.map((b) => b.value), [OPTIONS.statuses[KRAKEN.status].label, KRAKEN.release?.tag ?? 'No release', KRAKEN.category]);
  assert.ok(w.licences.length >= 1 && w.licences[0].kind === 'software', 'Kraken has a software licence in the simulator');
  assert.deepEqual(w.licences.map((l) => l.text), [`Software · ${KRAKEN.license.spdx_id}`]);
  assert.equal(problems(pageHtml(KRAKEN), KRAKEN), '');
});

// 3 -------------------------------------------------------------------------------------------------
test('3. a first measurement without a comparison: the slip shows its value and unit, without rules nor winner; a page drawing rules for it fails', () => {
  const p = reordered([3, 0, 1, 2]);
  const s = productPage(p, OPTIONS).slip;
  assert.equal(s.figure, '312 bytes');
  assert.equal(s.line, 'Peak RAM, 1 KB document');
  assert.deepEqual(s.rules, []);
  assert.equal(s.verdict, null);
  const html = pageHtml(p);
  assert.equal(problems(html, p), '');
  assert.doesNotMatch(html, /data-slip-rule/);
  // The page of Gremlin (rules, a factor) for this product: refused.
  const drawn = pageHtml(GREMLIN);
  assert.match(problems(drawn, p), /the slip's figure is \["×2\.5"\], expected \["312 bytes"\]/);
  assert.match(problems(drawn, p), /the slip's graduated rules are .*, expected \[\] \(no comparison: no rule\)/);
  assert.match(problems(drawn, p), /the slip says who wins, its first measurement has no comparison/);
});

// 4 -------------------------------------------------------------------------------------------------
test('4. the factor is the catalog\'s, shown with one decimal under 10 and whole from 10 (ticket #117), never recomputed; the reference winning, or a tie, is said in the slip', () => {
  assert.equal(formatFactor(2, TEXTS), '×2.0');
  assert.equal(formatFactor(2.5, TEXTS), '×2.5');
  assert.equal(formatFactor(1.449, TEXTS), '×1.4');
  assert.equal(formatFactor(1.4489795918367347, TEXTS), '×1.4');
  assert.equal(formatFactor(1, TEXTS), '×1.0');
  // Whole from 10 (ticket #117, the human: « ×500 tout court »), the threshold read at one decimal.
  assert.equal(formatFactor(500, TEXTS), '×500');
  assert.equal(formatFactor(12.4, TEXTS), '×12');
  assert.equal(formatFactor(9.96, TEXTS), '×10', '10.0 at one decimal: whole');
  assert.equal(formatFactor(9.94, TEXTS), '×9.9');
  const flash = productPage(reordered([2, 0, 1, 3]), OPTIONS).slip;
  assert.equal(flash.figure, '×1.4');
  assert.deepEqual(flash.verdict, { winner: 'reference', text: 'jsmn wins' }, 'the reference wins: the slip says it');
  assert.deepEqual(flash.rules.map((r) => [r.side, r.value, r.width]), [['reference', '9.8 KB', 69], ['product', '14.2 KB', 100]]);
  // A tie, and a factor the catalog gives that the values would not: the catalog's is shown.
  const first = GREMLIN.measurements.results[0];
  const tie = { ...GREMLIN, measurements: { ...GREMLIN.measurements, results: [{ ...first, comparison: { ...first.comparison, value: 412, factor: 1, winner: 'tie' } }] } };
  const t = productPage(tie, OPTIONS);
  assert.deepEqual([t.slip.figure, t.slip.verdict.text, t.measurements.rows[0].wins], ['×1.0', 'Tie', 'Tie']);
  const odd = { ...GREMLIN, measurements: { ...GREMLIN.measurements, results: [{ ...first, comparison: { ...first.comparison, factor: 3.14 } }] } };
  assert.equal(productPage(odd, OPTIONS).slip.figure, '×3.1', 'the factor of the catalog, not 1030 / 412');
  // A factor of 500: the slip's figure and the gap column both whole, the catalog's factor, not 1030 / 412.
  const wide = { ...GREMLIN, measurements: { ...GREMLIN.measurements, results: [{ ...first, comparison: { ...first.comparison, factor: 500 } }] } };
  const w = productPage(wide, OPTIONS);
  assert.deepEqual([w.slip.figure, w.measurements.rows[0].gap], ['×500', '×500']);
});

// 5 -------------------------------------------------------------------------------------------------
test('5. the guard of a page (scripts/lib/check-page.mjs): the page as the site writes it passes; each part absent, extra or saying otherwise than the catalog fails', () => {
  const g = pageHtml(GREMLIN);
  const k = pageHtml(KRAKEN);
  assert.equal(problems(g, GREMLIN), '');
  assert.equal(problems(k, KRAKEN), '');
  const fails = (html, product, re, why) => assert.match(problems(html, product), re, why);

  // Presence follows the catalog: Gremlin's parts on Kraken's page, none of them on Gremlin's.
  fails(g, KRAKEN, /1 measurement slip\(s\) \[data-slip\], expected 0 \(the catalog holds no measurement\)/);
  fails(g, KRAKEN, /1 « Measurements » section\(s\) \[data-measurements\], expected 0/);
  fails(g, KRAKEN, /1 « File status » section\(s\) \[data-file-status\], expected 0/);
  fails(g, KRAKEN, /1 install block\(s\) \[data-install-command\], expected 0 \(the sheet has no install command\)/);
  fails(k, GREMLIN, /0 measurement slip\(s\) \[data-slip\], expected 1 \(the catalog holds measurements\)/);
  fails(k, GREMLIN, /0 « Measurements » section\(s\)/);
  fails(k, GREMLIN, /0 « File status » section\(s\)/);
  fails(k, GREMLIN, /0 install block\(s\) \[data-install-command\], expected 1/);

  // The slip.
  fails(g.replace('data-slip-figure>×2.5', 'data-slip-figure>×2.4'), GREMLIN, /the slip's figure is \["×2\.4"\], expected \["×2\.5"\]/);
  fails(g.replace('data-winner="product">Gremlin wins</p>', 'data-winner="reference">Gremlin wins</p>'), GREMLIN, /the slip does not say who wins as the catalog does/);
  fails(g.replace(/<p data-slip-verdict[^>]*>[^<]*<\/p>/, ''), GREMLIN, /the slip does not say who wins/);
  fails(g.replace(/<div data-slip-rule="reference">[\s\S]*?<\/span><\/div>/, ''), GREMLIN, /the slip's graduated rules are/);
  fails(g.replace('<dd>3f9c2e1</dd>', '<dd>0000000</dd>'), GREMLIN, /the slip's fields are .*0000000/);
  fails(g.replace('data-slip-line>Decode time, 1 KB document, against ArduinoJson 7', 'data-slip-line>Decode time, 1 KB document'), GREMLIN, /the slip's line/);
  fails(g.replace('VALID FOR THE COMMIT ABOVE ONLY.', ''), GREMLIN, /the slip's validity line/);

  // « Measurements »: rows, gaps, winners, protocols, conditions, stamp.
  fails(g.replace(/<tr data-measure[^>]*>(?:(?!<\/tr>)[\s\S])*Peak RAM[\s\S]*?<\/tr>/, ''), GREMLIN, /3 measurement row\(s\) in the section \(3 on the page\), the catalog holds 4/);
  fails(g.replace('<span data-gap>×1.4</span>', '<span data-gap>×1.5</span>'), GREMLIN, /measurement row 3 \("Flash footprint"\): the gap is \["×1\.5"\], expected "×1\.4"/);
  fails(g.replace('data-winner="reference"><td data-cell="quantity">', 'data-winner="product"><td data-cell="quantity">'), GREMLIN, /measurement row 3 .*: data-winner is "product", the catalog's winner is "reference"/);
  fails(g.replace('<span data-wins>jsmn wins</span>', '<span data-wins>Gremlin wins</span>'), GREMLIN, /measurement row 3 .*: says who wins \["Gremlin wins"\]/);
  fails(g.replace('<td data-cell="reference">—</td>', '<td data-cell="reference">jsmn · 0 bytes</td>'), GREMLIN, /measurement row 4 .*: the reference says "jsmn · 0 bytes", expected "—"/);
  fails(g.replace('blob/HEAD/7_Docs/footprint.md', 'blob/HEAD/BENCHMARKS.md'), GREMLIN, /measurement row 3 .*: the quantity is not one link to its protocol/);
  fails(g.replace('<td data-cell="value">412 µs</td>', '<td data-cell="value">412</td>'), GREMLIN, /measurement row 1 .*: the value says "412", expected "412 µs"/);
  fails(g.replace('id="conditions" ', ''), GREMLIN, /the conditions' sentence \(id "conditions"\)/);
  fails(g.replace('<th data-head>GREMLIN</th>', '<th data-head>Gremlin</th>'), GREMLIN, /the heads of the measurements' table are \["QUANTITY","REFERENCE","Gremlin","RATIO"\][\s\S]*the heads \["Gremlin"\] of the measurements' table are not in capitals/);
  fails(g.replace('<th data-head>RATIO</th>', ''), GREMLIN, /the heads of the measurements' table are \["QUANTITY","REFERENCE","GREMLIN"\]/);
  fails(g.replace('data-stamp-line>2026-11-20 · 3f9c2e1', 'data-stamp-line>2026-11-20'), GREMLIN, /the stamp does not say/);
  fails(g.replace('id="measurements" aria-labelledby', 'id="results" aria-labelledby'), GREMLIN, /the « Measurements » section's id is "results"/);

  // « File status ».
  fails(g.replace('data-state="not-started"', 'data-state="done"'), GREMLIN, /file status .*, the catalog gives/);
  fails(g.replace(/<tr data-file-entry data-state="out-of-scope">[\s\S]*?<\/tr>/, ''), GREMLIN, /file status .*, the catalog gives/);
  fails(g.replace('<span data-state-label>IN PROGRESS</span>', '<span data-state-label>WIP</span>'), GREMLIN, /file status .*"WIP"/);

  // The install command, the cartouche, the licences, the titles, the tabs.
  fails(g.replace('zurp-embedded/gremlin&quot;</code>', 'zurp-embedded/kraken&quot;</code>'), GREMLIN, /the install command is .*kraken/);
  fails(g.replace('data-cartouche-value="revision">No release', 'data-cartouche-value="revision">v1.0.0'), GREMLIN, /the cartouche's revision says \["v1\.0\.0"\], expected "No release"/);
  fails(g.replace('data-cartouche-value="status">WIP', 'data-cartouche-value="status">wip'), GREMLIN, /the cartouche's status says \["wip"\], expected "WIP"/);
  fails(g.replace('data-cartouche-label="status">STATUS', 'data-cartouche-label="status">STATE'), GREMLIN, /the cartouche's status is labelled \["STATE"\], expected "STATUS"/);
  fails(k.replace(/<span class="licence" data-licence="software">[^<]*<\/span>/, ''), KRAKEN, /licence stamps \[\], the catalog gives \[\{"kind":"software"/);
  fails(g.replace('<nav', '<p><span data-licence="software">Software · MIT</span></p><nav'), GREMLIN, /licence stamps \[\{"kind":"software","text":"Software · MIT"\}\], the catalog gives \[\]/);
  fails(g.replace('>File status</h2>', '>Status</h2>'), GREMLIN, /section titles \["Measurements","Status"\]/);
  fails(g.replace('data-block="number">2<', 'data-block="number">3<'), GREMLIN, /the « File status » section is numbered \["3"\], expected \["2"\]/);
  fails(g.replace('<span class="block-n" data-block="number">1</span>', ''), GREMLIN, /the « Measurements » section is numbered \[\], expected \["1"\]/);
  fails(g.replace('data-block="ref-name">GREMLIN</span> / <a', 'data-block="ref-name">Gremlin</span> / <a'), GREMLIN, /the section reference "Gremlin \/ File on GitHub ↗" does not carry the product's name in capitals \("GREMLIN"\)/);
  // The name set apart in the reference (ticket #109): an element of its own, the text end to end the same.
  const refName = '<span class="block-ref-name" data-block="ref-name">GREMLIN</span> / <a';
  assert.ok(g.includes(refName), 'the name set apart in the reference');
  fails(g.replace(refName, 'GREMLIN / <a'), GREMLIN, /the section reference "GREMLIN \/ File on GitHub ↗" sets apart the name\(s\) \[\] \[data-block="ref-name"\], expected one, "GREMLIN"/, 'the name not set apart');
  fails(g.replace(refName, '<span class="block-ref-name" data-block="ref-name">GREMLIN / </span><a'), GREMLIN, /sets apart the name\(s\) \["GREMLIN \/"\]/, 'more than the name set apart');
  fails(g.replace(refName, '<span class="block-ref-name" data-block="ref-name">GREMLIN</span>/ <a'), GREMLIN, /references \["GREMLIN\/ File on GitHub ↗","GREMLIN \/ File on GitHub ↗"\], expected/, 'a space lost at the cut');
  // « SECT. n » back in the reference (ticket #115): the reference no longer the model's, and « SECT. » said.
  const linkHtml = g.match(/<a class="block-ref-link"[^>]*>[\s\S]*?<\/a>/)[0];
  const sect = g.replace(linkHtml, 'SECT. 1');
  fails(sect, GREMLIN, /references \["GREMLIN \/ SECT\. 1","GREMLIN \/ File on GitHub ↗"\], expected/, '« SECT. 1 » in place of the link');
  fails(sect, GREMLIN, /the section reference "GREMLIN \/ SECT\. 1" says « SECT\. »: the link to the repository stands in its place \(ticket #115\)/);
  fails(g.replace(linkHtml, `${linkHtml} SECT. 1`), GREMLIN, /says « SECT\. »/, '« SECT. 1 » after the link');

  // The band of the filing tabs (ticket #81): a tab per block, nothing else; none without a block.
  const status = '<a class="file-tab" href="#status" data-file-tab>Status</a>';
  assert.ok(g.includes(status));
  fails(g.replace(status, ''), GREMLIN, /filing tabs .*, expected .*one per block present[\s\S]*1 filing tab\(s\) for 2 block\(s\)/);
  fails(g.replace(status, `${status}${status}`), GREMLIN, /filing tabs .*, expected .*one per block present[\s\S]*3 filing tab\(s\) for 2 block\(s\)/, 'a tab too many');
  // « Conditions » back as a tab: refused, whatever the model says — it is no block.
  const conditions = '<a class="file-tab" href="#conditions" data-file-tab>Conditions</a>';
  fails(g.replace(status, `${status}${conditions}`), GREMLIN, /the filing tab "Conditions" points at #conditions, which is no block of the page: a tab opens a block/);
  fails(g.replace(status, `${status}${conditions}`), GREMLIN, /3 filing tab\(s\) for 2 block\(s\)/);
  // The repository link in the band.
  const repo = g.match(/<a class="block-ref-link"[^>]*>[\s\S]*?<\/a>/)[0];
  fails(g.replace(status, `${status}${repo}`), GREMLIN, /1 link\(s\) in the band of the filing tabs besides its tabs \("https:\/\/github\.com\/zUrp-Embedded\/gremlin"\): the band holds the tabs, the repository link is in the reference of each block/);
  // No band on a page without a block; the label of the name back in the band (ticket #109); the band out of its place.
  const band = g.match(/<nav class="file-band"[\s\S]*?<\/nav>/)[0];
  fails(k.replace('</main>', `${band}</main>`), KRAKEN, /1 band\(s\) of filing tabs \[data-file-tabs\], expected 0 \(no block: no tab\)/);
  fails(g.replace(band, ''), GREMLIN, /0 band\(s\) of filing tabs \[data-file-tabs\], expected 1 \(2 block\(s\), a tab each\)/);
  assert.ok(!g.includes('data-file-band-name'), 'no label of the name in the band');
  fails(g.replace('<div class="file-tabs"', '<span class="file-band-name" aria-hidden="true" data-file-band-name>Gremlin</span><div class="file-tabs"'), GREMLIN, /1 label\(s\) of the name \[data-file-band-name\] in the band of the filing tabs \("Gremlin"\), expected none: the label is gone, the reference of the sheet's band says the name \(ticket #109\)/);
  fails(g.replace(band, '').replace('<div data-page-head>', `${band}<div data-page-head>`), GREMLIN, /the band of the filing tabs is not after the head of the file and before the first block/);
  fails(g.replace(band, '').replace('</main>', `${band}</main>`), GREMLIN, /the band of the filing tabs is not after the head of the file and before the first block/);
  // The folders behind (ticket #111): one slice per block behind the one shown, no cap, none for a block alone.
  const slice = '<span class="file-slice" aria-hidden="true" data-file-slice="1"></span>';
  assert.ok(g.includes(`data-file-pile="1">${slice}`), 'Gremlin: two blocks, one slice');
  fails(g.replace(slice, ''), GREMLIN, /the pile of the band of the filing tabs holds the slices \[\] \[data-file-slice\], the band says "1" \[data-file-pile\]: expected \["1"\] and "1" — one folder behind the one shown per other block \(2 block\(s\)\), the farthest first/);
  fails(g.replace(slice, `${slice}${slice}`), GREMLIN, /holds the slices \["1","1"\]/);
  fails(g.replace('data-file-pile="1"', 'data-file-pile="2"'), GREMLIN, /the band says "2" \[data-file-pile\]: expected \["1"\] and "1"/);
  const chimera = productPage(CHIMERA, OPTIONS);
  assert.equal(chimera.blocks.length, 7);
  assert.equal(chimera.tabs.slices, 6, 'Chimera: seven blocks, six folders behind — no cap');
  const c = pageHtml(CHIMERA);
  const six = '<span class="file-slice" aria-hidden="true" data-file-slice="6"></span>';
  assert.ok(c.includes(`data-file-pile="6">${six}`), 'Chimera: its six slices, the farthest first');
  assert.equal(problems(c, CHIMERA), '');
  fails(c.replace(six, ''), CHIMERA, /holds the slices \["5","4","3","2","1"\] \[data-file-slice\], the band says "6" \[data-file-pile\]: expected \["6","5","4","3","2","1"\] and "6" — one folder behind the one shown per other block \(7 block\(s\)\)/, 'a folder too few');
  fails(c.replace(six, `<span class="file-slice" aria-hidden="true" data-file-slice="7"></span>${six}`).replace('data-file-pile="6"', 'data-file-pile="7"'), CHIMERA, /holds the slices \["7","6","5","4","3","2","1"\] \[data-file-slice\], the band says "7" \[data-file-pile\]: expected \["6","5","4","3","2","1"\] and "6"/, 'a folder too many');
  fails(c.replace(/data-file-slice="(\d)"/g, (m, d) => `data-file-slice="${Math.min(Number(d), 3)}"`).replace('data-file-pile="6"', 'data-file-pile="3"'), CHIMERA, /holds the slices \["3","3","3","3","2","1"\].*expected \["6","5","4","3","2","1"\] and "6"/, 'the pile of before, three at most');
  assert.equal(productPage(MIRAGE, OPTIONS).blocks.length, 1);
  assert.equal(productPage(MIRAGE, OPTIONS).tabs.slices, 0, 'Mirage: a block alone, no slice');
});

// 6 -------------------------------------------------------------------------------------------------
test('6. the guard of the repository link (ticket #115): in the reference of each block\'s band, after the name, « File on GitHub ↗ » in a new tab, the arrow hidden from a screen reader; nowhere else — never in the head of the file (the button « Full file » gone), never in the band of the filing tabs; none on a page without a block', () => {
  const t = TEXTS;
  const html = pageHtml(GREMLIN);
  assert.deepEqual(repoLinkProblems(html, GREMLIN, { texts: t }), []);
  const check = (h, p = GREMLIN) => repoLinkProblems(h, p, { texts: t }).join('\n');
  const link = /<a class="block-ref-link" href="https:\/\/github\.com\/zUrp-Embedded\/gremlin"[^>]*>[\s\S]*?<\/a>/;
  const [own] = html.match(link);
  assert.equal((html.match(new RegExp(link.source, 'g')) ?? []).length, 2, 'Gremlin: two blocks, a link in each reference');
  // Missing from a reference, or doubled in it.
  assert.match(check(html.replace(link, '')), /the section reference "GREMLIN \/" holds 0 link\(s\) \[data-block="ref-link"\], expected one <a> to the product's repository, after its name, in place of « SECT\. n » \(ticket #115\)/);
  assert.match(check(html.replace(link, '')), /1 link\(s\) to the product's repository built by the page \(outside the body of its blocks\), expected 2, one in the reference of each block/);
  assert.match(check(html.replace(link, `${own}${own}`)), /holds 2 link\(s\) \[data-block="ref-link"\]/);
  assert.match(check(html.replace(link, own.replace('<a ', '<span ').replace('</a>', '</span>'))), /holds 1 link\(s\) \[data-block="ref-link"\] \(a <span>\)/);
  // Its target, its words, its arrow hidden, no role, its place.
  assert.match(check(html.replace(' target="_blank"', '')), /the repository link of the section reference "GREMLIN \/ File on GitHub ↗" does not open a new tab/);
  assert.match(check(html.replace('href="https://github.com/zUrp-Embedded/gremlin"', 'href="https://github.com/x"')), /goes to "https:\/\/github\.com\/x", the product's repository is "https:\/\/github\.com\/zUrp-Embedded\/gremlin"/);
  assert.match(check(html.replace('File on GitHub <span', 'Full file <span')), /says "Full file ↗", expected "File on GitHub ↗"/);
  assert.match(check(html.replace('<span aria-hidden="true">↗</span></a>', '↗</a>')), /hides \[\] from a screen reader \[aria-hidden="true"\], expected its arrow alone, "↗"/);
  assert.match(check(html.replace('rel="noopener" data-block="ref-link"', 'rel="noopener" role="tab" data-block="ref-link"')), /role="tab", it is a link/);
  assert.match(check(html.replace(/(<span class="block-ref-name"[^>]*>GREMLIN<\/span> \/ )(<a class="block-ref-link"[\s\S]*?<\/a>)/, '$2$1')), /is not after the product's name, at the end of the reference/);
  assert.match(check(html.replace(own, `${own} SECT. 1`)), /is not after the product's name, at the end of the reference/);
  // The button back in the head of the file (ticket #115): refused, whatever its look.
  const button = '<a class="file-repo" href="https://github.com/zUrp-Embedded/gremlin" target="_blank" rel="noopener" data-repo-link>Full file <span aria-hidden="true">↗</span></a>';
  const back = html.replace('<p data-tagline>', `${button}<p data-tagline>`);
  assert.match(check(back), /3 link\(s\) to the product's repository built by the page \(outside the body of its blocks\), expected 2, one in the reference of each block — no button in the head of the file \(ticket #115\)/);
  assert.match(check(back), /the head of the file holds the repository link \(1 \[data-repo-link\], 1 link\(s\) to "https:\/\/github\.com\/zUrp-Embedded\/gremlin"\): the button « Full file ↗ » is gone/);
  assert.match(check(html.replace('<p data-tagline>', '<a href="https://github.com/zUrp-Embedded/gremlin">GitHub</a><p data-tagline>')), /the head of the file holds the repository link \(0 \[data-repo-link\], 1 link\(s\)/, 'a link to the repository in the head, without its attribute');
  // In the band of the filing tabs.
  assert.match(check(html.replace('data-file-tabs-row>', `data-file-tabs-row>${button}`)), /the repository link is in the band of the filing tabs: it is in the reference of each block's band \(ticket #115\)/);
  // A page without a block: no link to the repository at all — the button back is refused there too.
  const kraken = pageHtml(KRAKEN);
  assert.equal(productPage(KRAKEN, OPTIONS).blocks.length, 0);
  assert.deepEqual(repoLinkProblems(kraken, KRAKEN, { texts: t }), []);
  assert.match(check(kraken.replace('</h1>', `</h1>${button.replace('gremlin', 'kraken')}`), KRAKEN), /1 link\(s\) to the product's repository built by the page \(outside the body of its blocks\), expected 0, one in the reference of each block \(no block: none\)/);
  // In French: the French words.
  const fr = repoLinkProblems(html, GREMLIN, OPTIONS_IN('fr')).join('\n');
  assert.match(fr, /says "File on GitHub ↗", expected "Dossier GitHub ↗"/);
});

// 6b ------------------------------------------------------------------------------------------------
test('6b. the body of a block is free (ticket #120): links to the repository the product writes in it — its manual, in English and in French — count nothing against the page; one the page builds outside the blocks, the head and the band, between them say, still fails, in each language', () => {
  // A page in both languages of the site: the link's words in a group of the engine's mechanism.
  const group = (en, fr) => `<span data-lang-group="en fr"><span lang="en">${en}</span><span lang="fr" data-lang-off>${fr}</span></span>`;
  const words = (lang) => OPTIONS_IN(lang).texts;
  const html = pageHtml(GREMLIN).replaceAll(`${words('en').repoLink} <span`, `${group(words('en').repoLink, words('fr').repoLink)} <span`);
  const check = (h, p = GREMLIN) => repoLinkProblems(h, p, OPTIONS_IN).join('\n');
  assert.equal(check(html), '', 'Gremlin in both languages, as the site writes it');
  // Links to the repository in the body of each block, in English and in French: the product's own words.
  const own = (lang) => `<p lang="${lang}">See <a href="${GREMLIN.repo}">the repository</a>, <a href="${GREMLIN.repo}" target="_blank" rel="noopener">again</a>.</p>`;
  const written = html.replaceAll('<div data-block="body">', `<div data-block="body">${group(own('en'), own('fr'))}${own('en')}`);
  assert.equal(written.split(`href="${GREMLIN.repo}"`).length - 1, 2 + 2 * 3 * 2, 'two references, six links in each of the two bodies');
  assert.equal(check(written), '', 'links the product writes in the body of its blocks count nothing');
  // What the page builds is still counted, in each language: a link between the head and the band.
  const between = `<a href="${GREMLIN.repo}">GitHub</a>`;
  const built = written.replace('<div class="sheets" data-sheets>', `${between}<div class="sheets" data-sheets>`);
  assert.match(check(built), /3 link\(s\) to the product's repository built by the page \(outside the body of its blocks\), expected 2, one in the reference of each block — no button in the head of the file \(ticket #115\) \(read in en\)/);
  assert.match(check(built), /3 link\(s\) to the product's repository built by the page .* \(read in fr\)/);
  assert.match(check(written.replace('<div class="sheets" data-sheets>', `${group(between, between)}<div class="sheets" data-sheets>`)), /3 link\(s\) .* \(read in fr\)/, 'in a group of the mechanism too');
  assert.match(check(written.replace('</main>', `${between}</main>`)), /3 link\(s\) to the product's repository built by the page/, 'after the blocks');
  // A body outside a block frees nothing: only the body of a block [data-block="block"] is the product's.
  assert.match(check(written.replace('<div class="sheets" data-sheets>', `<div data-block="body">${between}</div><div class="sheets" data-sheets>`)), /3 link\(s\) to the product's repository built by the page/);
  // The head and the band refuse it still, the body of the blocks full of links or not.
  const button = `<a class="file-repo" href="${GREMLIN.repo}" target="_blank" rel="noopener" data-repo-link>Full file <span aria-hidden="true">↗</span></a>`;
  assert.match(check(written.replace('<p data-tagline>', `${button}<p data-tagline>`)), /the head of the file holds the repository link \(1 \[data-repo-link\], 1 link\(s\)/);
  assert.match(check(written.replace('data-file-tabs-row>', `data-file-tabs-row>${between}`)), /the repository link is in the band of the filing tabs/);
  assert.match(check(written.replace(/<a class="block-ref-link"[\s\S]*?<\/a>/, '')), /holds 0 link\(s\) \[data-block="ref-link"\]/, 'a link in a body never stands for the reference\'s');
  // Basilisk, the simulator's case (ticket #120): its manual links its repository's root, in English
  // (a relative link to the root) and in French (the repository's URL); its page passes both guards.
  const basilisk = CATALOG.basilisk;
  const ids = productPage(basilisk, OPTIONS).manual.map((b) => b.id);
  for (const lang of ['en', 'fr']) assert.ok(manualHtml(basilisk, 'overview', ids, lang).includes(`href="${basilisk.repo}"`), `Basilisk's overview in ${lang} links its repository's root`);
  const b = pageHtml(basilisk);
  assert.ok(b.split(`href="${basilisk.repo}"`).length - 1 > productPage(basilisk, OPTIONS).blocks.length, 'more links to the repository than blocks');
  assert.deepEqual(repoLinkProblems(b, basilisk, { texts: TEXTS }), []);
});

// 7 -------------------------------------------------------------------------------------------------
test('7. every text of the page is in content/ (site.yml `product`): none is written in the page, its components or its model; a missing one fails, named', () => {
  const leaves = (o, at = []) => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[[...at, k].join('.'), v]] : v && typeof v === 'object' && !Array.isArray(v) ? leaves(v, [...at, k]) : []));
  const words = leaves(TEXTS).filter(([key]) => !key.startsWith('manual.'));
  // The fixed words (no marker), long enough to be told apart from code.
  const fixed = words.map(([, v]) => v).filter((v) => !v.includes('{{') && v.length >= 4);
  assert.ok(fixed.includes('MEASURED') && fixed.includes('VALID FOR THE COMMIT ABOVE ONLY.') && fixed.includes('OUT OF SCOPE'));
  const files = [
    join(ROOT, 'src', 'pages', '[slug]', 'index.astro'),
    join(ROOT, 'src', 'lib', 'sheet-page.mjs'),
    ...readdirSync(join(ROOT, 'src', 'components', 'v2')).filter((f) => /^(MeasurementSlip|MeasurementsSection|FileStatusSection|ManualSection)\.astro$/.test(f)).map((f) => join(ROOT, 'src', 'components', 'v2', f)),
  ];
  assert.equal(files.length, 6);
  assert.ok(!existsSync(join(ROOT, 'src', 'components', 'v2', 'SectionHead.astro')), 'the head of a section is the block\'s band (ticket #29)');
  const found = [];
  for (const file of files) {
    // The code only: the comments name the texts they place.
    const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const word of fixed) {
      const quoted = [`'${word}'`, `"${word}"`, `>${word}<`, `\`${word}\``];
      if (quoted.some((q) => code.includes(q))) found.push(`${file.slice(ROOT.length + 1)}: ${word}`);
    }
  }
  assert.deepEqual(found, []);
  // The small rounded corners of the mock-up « Bureau chaleureux » (ticket #29: the tabs, the labels,
  // the install block, the table's frame, the pills), none larger than the table's 6 px — the 10 px
  // of a block are the block's (Block.astro).
  const radii = files.flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/border-(?:[a-z]+-)*radius\s*:\s*([^;}]+)/g)].map((r) => r[1].trim()));
  assert.ok(radii.length >= 5, radii.join(', '));
  assert.deepEqual(radii.filter((r) => !(/^\d+(\.\d+)?px$/.test(r) && parseFloat(r) <= 6)), [], 'a corner larger than the mock-up\'s');
  // A missing text fails, with its key.
  const site = siteContent(ROOT);
  const without = structuredClone(site);
  delete without.product.slip.valid;
  delete without.product.fileStatus.states['out-of-scope'];
  assert.throws(() => productPageTexts(without), /`product\.slip\.valid`, `product\.fileStatus\.states\.out-of-scope` missing/);
});

// 8 -------------------------------------------------------------------------------------------------
const built = existsSync(join(DIST, 'gremlin', 'index.html'));
/** A built page as served, both languages of the site in it (the guards read it in each). */
const raw = (slug) => readFileSync(join(DIST, slug, 'index.html'), 'utf8');
/** A built page as an English reader sees it (scripts/lib/check-languages.mjs): what the assertions below read. */
const page = (slug) => pageInLanguage(raw(slug), 'en');

test('8. the built page of Gremlin (dist/): its cartouche, its slip, its 4 measurements with ×2.5, ×2.0, ×1.4 and —, jsmn winning one, its stamp, its file status, its install command', { skip: !built && 'no dist/gremlin/index.html: run the build first' }, () => {
  const html = page('gremlin');
  assert.equal(problems(raw('gremlin'), GREMLIN), '');
  const all = (name, value) => elementsWith(html, name, value).map((el) => textOf(el.inner));
  assert.deepEqual(['status', 'revision', 'class'].map((k) => all('data-cartouche-value', k)[0]), ['WIP', 'No release', 'Library']);
  const [slip] = elementsWith(html, 'data-slip');
  const slipText = textOf(slip.inner);
  for (const s of ['×2.5', 'ArduinoJson 7', '3f9c2e1', '50', 'median', 'ESP32-S3 at 240 MHz, ESP-IDF 5.3', '2026-11-20', 'VALID FOR THE COMMIT ABOVE ONLY.']) assert.ok(slipText.includes(s), `the slip says ${s}`);
  assert.equal(elementsWith(slip.inner, 'data-slip-rule').length, 2, 'two graduated rules');
  const rows = elementsWith(html, 'data-measure');
  assert.equal(rows.length, 4);
  assert.ok(!html.includes('Encode time'), 'the measurement without a protocol is not on the page');
  assert.deepEqual(rows.map((r) => textOf(elementsWith(r.inner, 'data-gap')[0].inner)), ['×2.5', '×2.0', '×1.4', '—']);
  assert.equal(rows[2].attrs['data-winner'], 'reference');
  assert.match(textOf(rows[2].inner), /jsmn wins/);
  assert.equal(textOf(elementsWith(rows[3].inner, 'data-cell', 'reference')[0].inner), '—', 'Peak RAM: no reference');
  assert.deepEqual(rows.map((r) => elementsWith(r.inner, 'data-protocol')[0].attrs.href), GREMLIN.measurements.results.map((r) => r.protocol.url));
  assert.equal(textOf(elementsWith(html, 'data-stamp')[0].inner), 'MEASURED 2026-11-20 · 3f9c2e1');
  assert.equal(elementsWith(html, 'data-specimen').length, 0, 'measurements: no SPECIMEN');
  assert.deepEqual(all('data-head'), ['QUANTITY', 'REFERENCE', 'GREMLIN', 'RATIO'], 'the product\'s column in capitals');
  assert.deepEqual(all('data-section-title'), ['Measurements', 'File status']);
  assert.deepEqual(all('data-block', 'number'), ['1', '2'], 'each section numbered in its band');
  assert.deepEqual(all('data-section-ref'), ['GREMLIN / File on GitHub ↗', 'GREMLIN / File on GitHub ↗'], 'the product\'s name in capitals, no file number, the repository link in place of « SECT. n » (ticket #115)');
  const refLinks = elementsWith(html, 'data-block', 'ref-link');
  assert.deepEqual(refLinks.map((a) => [a.tag, a.attrs.href, a.attrs.target, a.attrs.rel]), [0, 1].map(() => ['a', GREMLIN.repo, '_blank', 'noopener']), 'a link in each reference, to the repository, in a new tab');
  assert.equal(elementsWith(elementsWith(html, 'data-page-head')[0].inner, 'data-repo-link').length, 0, 'no button in the head');
  assert.deepEqual(elementsWith(pageInLanguage(raw('gremlin'), 'fr'), 'data-section-ref').map((r) => textOf(r.inner)), ['GREMLIN / Dossier GitHub ↗', 'GREMLIN / Dossier GitHub ↗'], 'in French');
  assert.ok(!/ZE-014|FILE No\./.test(html), 'no placeholder of the template');
  assert.deepEqual(elementsWith(html, 'data-file-entry').map((e) => e.attrs['data-state']), ['done', 'in-progress', 'not-started', 'out-of-scope']);
  assert.ok(elementsWith(html, 'data-file-entry').every((e) => elementsWith(e.inner, 'data-state-label').length === 1), 'each entry with its pill');
  assert.equal(all('data-command')[0], 'pio pkg install --library "zurp-embedded/gremlin"');
});

test('9. the built pages of the products without the three data (dist/): none of their parts, no band of tabs, no link to the repository (it is in the reference of a block, ticket #115: none without one), the cartouche, the name, the sentence and the licence; every page as its catalog says', { skip: !built && 'no dist/: run the build first' }, () => {
  for (const p of Object.values(CATALOG)) {
    const html = page(p.slug);
    assert.equal(problems(raw(p.slug), p), '', p.slug);
    assert.deepEqual(repoLinkProblems(raw(p.slug), p, OPTIONS_IN), [], p.slug);
    if (WITH_DATA.includes(p.slug) || WITH_MANUAL.includes(p.slug)) continue;
    for (const part of ['data-slip', 'data-measurements', 'data-file-status', 'data-install-command', 'data-file-tab', 'data-file-tabs', 'data-file-sheets']) assert.equal(elementsWith(html, part).length, 0, `${p.slug}: ${part}`);
    assert.equal(elementsWith(html, 'data-repo-link').length + (html.match(new RegExp(`href="${p.repo}"`, 'g')) ?? []).length, 0, `${p.slug}: no block, no link to the repository`);
    assert.match(html, new RegExp(`<h1\\b[^>]*>${p.name}</h1>`), p.slug);
  }
  const kraken = page('kraken');
  assert.equal(textOf(elementsWith(kraken, 'data-licence', 'software')[0].inner), `Software · ${KRAKEN.license.spdx_id}`);
  assert.ok(kraken.includes(esc(KRAKEN.tagline)));
});

// 10 ------------------------------------------------------------------------------------------------
/** The declarations of the rule `selector` in the <style> of `file` (a source, unscoped), outside @media. */
function styleOf(file, selector) {
  const css = inlineStyles(readFileSync(file, 'utf8')).replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  const rule = cssRules(css).find((r) => r.selectors.includes(selector));
  assert.ok(rule, `${selector} in ${file.slice(ROOT.length + 1)}`);
  return Object.fromEntries(rule.declarations.map((d) => [d.property, d.value]));
}
const px = (v) => parseFloat(v);

test('10. the top of the page (ticket #14, then #29, then #65, then #81): a filing tab never breaks inside nor shrinks, the row never wraps — it scrolls; the head centred, the slip beside the poster; a long field of the slip takes its own line', () => {
  const PAGE = join(ROOT, 'src', 'pages', '[slug]', 'index.astro');
  const SLIP = join(ROOT, 'src', 'components', 'v2', 'MeasurementSlip.astro');
  // The tabs of the mock-up « Bureau chaleureux » (ticket #29) are edged, rounded Archivo capitals:
  // their width is the font's, which no arithmetic of a monospace gives any more (the four held on one
  // line of 450 px in IBM Plex Mono, ticket #14). Each one stays whole; the row never wraps, it
  // scrolls across inside the band (the human's choice of 2026-12-07, ticket #81).
  const tabs = styleOf(PAGE, '.file-tabs');
  const tab = styleOf(PAGE, '.file-tab');
  assert.equal(tab['white-space'], 'nowrap', 'a tab never breaks inside');
  assert.equal(tab.flex, 'none', 'nor shrinks');
  assert.deepEqual([tabs.display, tabs['flex-wrap'], tabs['overflow-x']], ['flex', 'nowrap', 'auto'], 'one row, scrolling across');
  const w = productPage(GREMLIN, OPTIONS);
  assert.deepEqual(w.tabs.anchors.map((a) => a.text), ['Measurements', 'Status']);
  // The band sticks under the bar, its height the one the shell's anchors count.
  const band = styleOf(PAGE, '.file-band');
  // In the flow, and stuck in a window high enough (ticket #194; scripts/lib/check-stuck.mjs).
  assert.deepEqual([band.position, band.top, band.height], ['relative', undefined, 'var(--file-band-h)']);
  assert.match(readFileSync(PAGE, 'utf8'), /@media \(min-height: 480px\) \{\s+\.file-band \{\s+position: sticky;\s+top: var\(--shell-bar-h\);\s+\}\s+\}/);
  // The head of the file under the board, centred, every part on its own line (ticket #65); the
  // slip on the board beside the poster, each column of the board shrinking alone below its width.
  const head = styleOf(PAGE, '.head');
  assert.deepEqual([head.display, head['flex-direction'], head['align-items'], head['text-align'], head['min-width']], ['flex', 'column', 'center', 'center', '0']);
  assert.equal(styleOf(PAGE, '.board.with-slip')['grid-template-columns'], 'minmax(0, 620px) minmax(0, 360px)');
  assert.equal(styleOf(SLIP, '.slip-wrap').flex, '0 1 400px');
  assert.equal(styleOf(SLIP, '.slip-wrap')['min-width'], '0');

  // The slip's fields: side by side as long as they hold, each as wide as its value needs (not a
  // fixed grid of half-width columns, where a machine described in words stacks on three lines).
  const fields = styleOf(SLIP, '.fields');
  assert.deepEqual([fields.display, fields['flex-wrap']], ['flex', 'wrap']);
  assert.equal(fields['grid-template-columns'], undefined);
  assert.equal(styleOf(SLIP, '.field').flex, '1 1 auto', 'a field starts from its content\'s width and grows to fill its line');
  // A long machine (libcoadd's) reaches the slip whole, in the field the page shows.
  const machine = 'Lorem Ipsum workstation, 8 cores at 3.0 GHz';
  const long = { ...GREMLIN, measurements: { ...GREMLIN.measurements, conditions: { ...GREMLIN.measurements.conditions, machine } } };
  assert.deepEqual(productPage(long, OPTIONS).slip.fields.find((f) => f.key === 'machine'), { key: 'machine', label: 'MACHINE', value: machine });
});

// 11 ------------------------------------------------------------------------------------------------
const NOTICE = 'ILLUSTRATIVE DATA — NOT A MEASUREMENT';
const SPECIMEN = 'SPECIMEN';

test('11. test data (ticket #19, then #29): a sheet declaring its measurements illustrative gets the notice in the slip, the SPECIMEN stamp in « Measurements » — no band of the notice there —, its gaps still deduced, and no MEASURED stamp; the guard fails each mutation of that rule', () => {
  assert.equal(TEXTS.measurements.illustrative, NOTICE, 'the notice of the charter (rév. C, § 8), from content/site.yml');
  assert.equal(TEXTS.measurements.specimen, SPECIMEN, 'the word of the stamp, from content/site.yml (the human, 2026-11-30)');
  assert.equal(MIRAGE.measurements.illustrative, true);
  assert.equal(GREMLIN.measurements.illustrative, false, 'Gremlin does not declare the field: measurements, stamped');

  const w = productPage(MIRAGE, OPTIONS);
  assert.equal(w.slip.notice, NOTICE);
  assert.equal('notice' in w.measurements, false, 'no notice in the section: its band is gone');
  assert.deepEqual(w.measurements.specimen, { word: SPECIMEN });
  assert.equal(w.measurements.stamp, null, 'test data are never stamped MEASURED');
  assert.equal(w.slip.figure, '×500', 'the gap is deduced as for any measurement');
  assert.deepEqual(w.measurements.rows.map((r) => [r.gap, r.winner]), [['×500', 'product'], ['×1.4', 'reference'], ['—', null]]);
  const g = productPage(GREMLIN, OPTIONS);
  assert.deepEqual([g.slip.notice, g.measurements.specimen], [null, null], 'measurements: no notice, no SPECIMEN');
  assert.deepEqual(g.measurements.stamp, { title: 'MEASURED', line: '2026-11-20 · 3f9c2e1' });
  // The field false, written: the same page as without it.
  const declaredFalse = { ...GREMLIN, measurements: { ...GREMLIN.measurements, illustrative: false } };
  assert.deepEqual(productPage(declaredFalse, OPTIONS), g);

  const html = pageHtml(MIRAGE);
  const gremlin = pageHtml(GREMLIN);
  assert.equal(problems(html, MIRAGE), '');
  assert.equal(problems(gremlin, GREMLIN), '');
  const fails = (page, product, re, why) => assert.match(problems(page, product), re, why);
  const specimen = `<div class="specimen-stamp" data-specimen><span class="stamp-title">${SPECIMEN}</span></div>`;
  const stamp = '<div class="measured-stamp" data-stamp><span>MEASURED</span> <span data-stamp-line>2026-11-29 · deadbee</span></div>';
  assert.ok(html.includes(specimen));

  // SPECIMEN absent; twice; with a line under its word; another word.
  fails(html.replace(specimen, ''), MIRAGE, /0 SPECIMEN stamp\(s\) \[data-specimen\] in the « Measurements » section, expected 1[\s\S]*0 SPECIMEN stamp\(s\) \[data-specimen\] on the page, expected 1/);
  fails(html.replace('</main>', `${specimen}</main>`), MIRAGE, /2 SPECIMEN stamp\(s\) \[data-specimen\] on the page, expected 1/);
  fails(html.replace(`${SPECIMEN}</span>`, `${SPECIMEN}</span><span data-stamp-line>2026-11-29 · deadbee</span>`), MIRAGE, /the SPECIMEN stamp says "SPECIMEN 2026-11-29 · deadbee", expected "SPECIMEN" alone/);
  fails(html.replace(`>${SPECIMEN}<`, '>SAMPLE<'), MIRAGE, /the SPECIMEN stamp says "SAMPLE", expected "SPECIMEN" alone/);
  // MEASURED on test data: beside SPECIMEN, in its place, elsewhere, or by its class alone.
  fails(html.replace(specimen, `${specimen}${stamp}`), MIRAGE, /1 stamp\(s\) \[data-stamp\] and 1 element\(s\) of class measured-stamp, expected none \(the catalog's measurements are illustrative/);
  fails(html.replace(specimen, stamp), MIRAGE, /0 SPECIMEN stamp\(s\)[\s\S]*1 stamp\(s\) \[data-stamp\] and 1 element\(s\) of class measured-stamp, expected none/);
  fails(html.replace('</main>', `${stamp}</main>`), MIRAGE, /1 stamp\(s\) \[data-stamp\] and 1 element\(s\) of class measured-stamp, expected none/);
  fails(html.replace(specimen, specimen.replace('specimen-stamp', 'specimen-stamp measured-stamp')), MIRAGE, /0 stamp\(s\) \[data-stamp\] and 1 element\(s\) of class measured-stamp, expected none/);
  // SPECIMEN on real measurements, or on a page without any.
  fails(gremlin.replace('<p id="conditions"', `${specimen}<p id="conditions"`), GREMLIN, /1 SPECIMEN stamp\(s\) \[data-specimen\], expected none \(the catalog's measurements are not illustrative\)/);
  fails(pageHtml(KRAKEN).replace('</main>', `${specimen}</main>`), KRAKEN, /1 SPECIMEN stamp\(s\) \[data-specimen\], expected none \(the catalog holds no measurement\)/);
  // The notice: dropped from the slip, said otherwise, hidden, an image.
  const inSlip = `<p data-slip-title>MEASUREMENT SLIP</p><p data-illustrative>${NOTICE}</p>`;
  assert.ok(html.includes(inSlip));
  fails(html.replace(inSlip, '<p data-slip-title>MEASUREMENT SLIP</p>'), MIRAGE, /0 notice\(s\) \[data-illustrative\] in the slip, expected 1[\s\S]*0 notice\(s\) \[data-illustrative\] on the page, expected 1/);
  fails(html.replace(inSlip, '<p data-slip-title>MEASUREMENT SLIP</p><p data-illustrative>ILLUSTRATIVE DATA</p>'), MIRAGE, /the notice in the slip says "ILLUSTRATIVE DATA", expected "ILLUSTRATIVE DATA — NOT A MEASUREMENT"/);
  fails(html.replace(inSlip, `<p data-slip-title>MEASUREMENT SLIP</p><p data-illustrative aria-hidden="true">${NOTICE}</p>`), MIRAGE, /the notice in the slip is hidden/);
  fails(html.replace(inSlip, `<p data-slip-title>MEASUREMENT SLIP</p><p data-illustrative hidden>${NOTICE}</p>`), MIRAGE, /the notice in the slip is hidden/);
  fails(html.replace(inSlip, `<p data-slip-title>MEASUREMENT SLIP</p><p data-illustrative><img alt="${NOTICE}" src="/notice.png"></p>`), MIRAGE, /the notice in the slip says "", expected/, 'an image is not the text');
  // The band of the notice back in the section: marked, or its words alone.
  const body = '<div data-block="body">';
  fails(html.replace(body, `${body}<p class="illustrative" data-illustrative>${NOTICE}</p>`), MIRAGE, /1 notice\(s\) \[data-illustrative\] in the « Measurements » section, expected none: the SPECIMEN stamp replaced the band of the notice[\s\S]*2 notice\(s\) \[data-illustrative\] on the page, expected 1/);
  fails(html.replace(body, `${body}<p class="illustrative">${NOTICE}</p>`), MIRAGE, /the « Measurements » section says the notice "ILLUSTRATIVE DATA — NOT A MEASUREMENT": the SPECIMEN stamp replaced the band/);
  // Measurements, or no measurement: no notice.
  fails(gremlin.replace('<p data-slip-line>', `<p data-illustrative>${NOTICE}</p><p data-slip-line>`), GREMLIN, /1 notice\(s\) \[data-illustrative\] of test data, expected none \(the catalog's measurements are not illustrative\)/);
  fails(pageHtml(KRAKEN).replace('</main>', `<p data-illustrative>${NOTICE}</p></main>`), KRAKEN, /1 notice\(s\) \[data-illustrative\] of test data, expected none \(the catalog holds no measurement\)/);
  // Mirage's page read as Gremlin's (its measurements not illustrative): the stamp is missing, the notice and SPECIMEN are extra.
  fails(html, { ...MIRAGE, measurements: { ...MIRAGE.measurements, illustrative: false } }, /the stamp does not say "MEASURED 2026-11-29 · deadbee"[\s\S]*1 notice\(s\) \[data-illustrative\] of test data, expected none[\s\S]*1 SPECIMEN stamp\(s\) \[data-specimen\], expected none/);
});

// 12 ------------------------------------------------------------------------------------------------
const builtMirage = existsSync(join(DIST, 'mirage', 'index.html'));

test('12. the built page of Mirage (dist/): the notice, as text, in its slip only; the SPECIMEN stamp, the word alone, in its « Measurements » section; no MEASURED on it; Gremlin\'s built page keeps its stamp and has neither', { skip: !builtMirage && 'no dist/mirage/index.html: run the build first' }, () => {
  const html = page('mirage');
  assert.equal(problems(raw('mirage'), MIRAGE), '');
  const [slip] = elementsWith(html, 'data-slip');
  const [section] = elementsWith(html, 'data-measurements');
  const notices = elementsWith(slip.inner, 'data-illustrative');
  assert.equal(notices.length, 1);
  assert.equal(notices[0].tag, 'p', 'a paragraph of text');
  assert.equal(textOf(notices[0].inner), NOTICE);
  assert.ok(!('aria-hidden' in notices[0].attrs) && !('hidden' in notices[0].attrs));
  // The slip's notice comes before what it says; the section has none, nor its words.
  assert.ok(slip.inner.indexOf('data-illustrative') < slip.inner.indexOf('data-slip-figure'));
  assert.equal(elementsWith(section.inner, 'data-illustrative').length, 0);
  assert.ok(!textOf(section.inner).includes(NOTICE), 'no band of the notice in the section');
  assert.equal(elementsWith(html, 'data-illustrative').length, 1);
  // SPECIMEN: once, in the section, the word alone, of its own class — not the MEASURED stamp's.
  const specimens = elementsWith(html, 'data-specimen');
  assert.equal(specimens.length, 1);
  assert.equal(elementsWith(section.inner, 'data-specimen').length, 1);
  assert.equal(textOf(specimens[0].inner), SPECIMEN);
  assert.match(specimens[0].attrs.class, /\bspecimen-stamp\b/);
  assert.equal(elementsWith(html, 'data-stamp').length, 0);
  assert.doesNotMatch(html, /class="[^"]*\bmeasured-stamp\b/);
  // MEASURED is one of the Bureau's verbs, on the home page alone (`home.bureau`), never a stamp here.
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  assert.doesNotMatch(textOf(main), /\bMEASURED\b/, 'no MEASURED in the page\'s <main>');

  const gremlin = page('gremlin');
  assert.equal(elementsWith(gremlin, 'data-illustrative').length, 0);
  assert.equal(elementsWith(gremlin, 'data-specimen').length, 0);
  assert.equal(elementsWith(gremlin, 'data-stamp').length, 1);
  assert.ok(!gremlin.includes(NOTICE));
  assert.doesNotMatch(gremlin, /\bSPECIMEN\b/);
});

// 13 ------------------------------------------------------------------------------------------------
const COMMIT_40 = 'feedfacecafebeefdeadbeef0123456789abcdef';

test('13. the commit in its short form (ticket #40): the MEASURED stamp names the first 7 characters of the commit, whatever its length from 7 to 40; the slip\'s COMMIT field keeps it whole, the catalog too; the guard fails a stamp naming it whole or otherwise, and a slip that loses it', () => {
  assert.equal(CHIMERA.measurements.conditions.commit, COMMIT_40, 'Chimera\'s sheet writes 40 characters, the catalog keeps them');
  for (const n of [7, 8, 12, 39, 40]) {
    const commit = COMMIT_40.slice(0, n);
    const p = { ...GREMLIN, measurements: { ...GREMLIN.measurements, conditions: { ...GREMLIN.measurements.conditions, commit } } };
    const w = productPage(p, OPTIONS);
    assert.equal(w.measurements.stamp.line, '2026-11-20 · feedfac', `${n} characters: the stamp shows 7`);
    assert.equal(w.slip.fields.find((f) => f.key === 'commit').value, commit, `${n} characters: the slip shows them all`);
    assert.equal(problems(pageHtml(p), p), '', `${n} characters: the page as the site writes it passes`);
  }
  const page13 = pageHtml(CHIMERA);
  assert.equal(problems(page13, CHIMERA), '');
  assert.equal(productPage(CHIMERA, OPTIONS).measurements.stamp.line, '2026-12-01 · feedfac');
  // The stamp naming the whole commit — main before ticket #40 — fails, by the short form's own rule.
  const whole = page13.replace('data-stamp-line>2026-12-01 · feedfac<', `data-stamp-line>2026-12-01 · ${COMMIT_40}<`);
  assert.notEqual(whole, page13);
  assert.match(problems(whole, CHIMERA), /the stamp's line "2026-12-01 · feedfacecafebeefdeadbeef0123456789abcdef" does not name the commit "feedfacecafebeefdeadbeef0123456789abcdef" in its short form "feedfac" alone \(its first 7 characters\)/);
  assert.match(problems(page13.replace('· feedfac<', '· feedfaceca<'), CHIMERA), /does not name the commit .* in its short form "feedfac"/, 'a longer form fails');
  assert.match(problems(page13.replace('· feedfac<', '· feedfa<'), CHIMERA), /does not name the commit .* in its short form "feedfac"/, 'a shorter one too');
  // The whole commit stays readable: the slip's COMMIT field.
  const cut = page13.replace(`<dd>${COMMIT_40}</dd>`, '<dd>feedfac</dd>');
  assert.notEqual(cut, page13);
  assert.match(problems(cut, CHIMERA), /the slip's COMMIT field does not show the whole commit "feedfacecafebeefdeadbeef0123456789abcdef"/);
});

test('14. the built page of Chimera (dist/): its stamp says the date and the commit\'s first 7 characters, its slip the commit whole; every part as its catalog says', { skip: !existsSync(join(DIST, 'chimera', 'index.html')) && 'no dist/chimera/index.html: run the build first' }, () => {
  const html = page('chimera');
  assert.equal(problems(raw('chimera'), CHIMERA), '');
  assert.equal(textOf(elementsWith(html, 'data-stamp-line')[0].inner), '2026-12-01 · feedfac');
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  assert.equal(main.split(COMMIT_40).length - 1, 1, 'the whole commit once in the page: the slip\'s COMMIT field');
  assert.ok(textOf(elementsWith(html, 'data-slip-field', 'commit')[0].inner).endsWith(COMMIT_40));
});

// 15 -----------------------------------------------------------------------------------------------
test('15. the blocks of the manual on the page (ticket #49): Chimera\'s page as the site writes it — Overview, Measurements, Example, Assembly, Setup, Usage, File status — passes both guards; Overview moved after Measurements, or a block of the manual dropped, fails', () => {
  const html = pageHtml(CHIMERA);
  assert.equal(problems(html, CHIMERA), '');
  assert.deepEqual(manualPageProblems(html, CHIMERA, OPTIONS_IN), []);
  assert.deepEqual(elementsWith(html, 'data-block', 'block').map((b) => b.attrs.id), ['overview', 'measurements', 'example', 'assembly', 'setup', 'usage', 'status']);
  const overview = html.match(/<section class="block" id="overview"[\s\S]*?<\/section>/)[0];
  const moved = html.replace(overview, '').replace('<section class="block" id="example"', `${overview}<section class="block" id="example"`);
  assert.notEqual(moved, html);
  assert.match(problems(moved, CHIMERA), /section titles \["Measurements","Overview","Example","Assembly","Setup","Usage","File status"\]/);
  const dropped = html.replace(overview, '');
  assert.match(problems(dropped, CHIMERA), /the filing tab "Overview" points at #overview, which is no block of the page: a tab opens a block[\s\S]*7 filing tab\(s\) for 6 block\(s\)/);
  assert.match(manualPageProblems(dropped, CHIMERA, OPTIONS_IN).join('\n'), /blocks of the manual \["example","assembly","setup","usage"\] \[data-manual-block\], expected \["overview","example","assembly","setup","usage"\]/);
});

// 16 ------------------------------------------------------------------------------------------------
test('16. a sheet without the organisation\'s fields (Wyvern; `tagline` and `category` expected but missing, published without them — ticket #58 —, every other one optional — the human\'s decision of 2026-12-03): no sentence under the name, no CLASS box — nothing in their place; the guard fails a page that writes a CLASS box for it', () => {
  assert.ok(WYVERN, 'Wyvern is in the built catalog of the simulator');
  const w = productPage(WYVERN, OPTIONS);
  assert.deepEqual(w.cartouche.map((b) => b.key), ['status', 'revision'], 'no category, no class box');
  assert.deepEqual(w.cartouche.map((b) => b.value), ['WIP', 'No release']);
  assert.equal(w.tagline, null, 'no tagline, no sentence');
  const html = pageHtml(WYVERN);
  assert.equal(problems(html, WYVERN), '');
  // A CLASS box for the category it does not have: empty, or saying anything.
  for (const value of ['', 'undefined']) {
    const extra = html.replace('</dl>', `<div><dt data-cartouche-label="class">CLASS</dt><dd data-cartouche-value="class">${value}</dd></div></dl>`);
    assert.match(problems(extra, WYVERN), /the cartouche's boxes are \["status","revision","class"\], expected \["status","revision"\] \(no category in the sheet: no class\)/);
  }
  // A product with a category keeps its CLASS box: the guard wants it.
  const gremlin = pageHtml(GREMLIN);
  const noClass = gremlin.replace(/<div><dt\b[^>]*>[^<]*<\/dt><dd data-cartouche-value="class">[^<]*<\/dd><\/div>/, '');
  assert.notEqual(noClass, gremlin);
  assert.match(problems(noClass, GREMLIN), /the cartouche's boxes are \["status","revision"\], expected \["status","revision","class"\]/);
});

const builtWyvern = existsSync(join(DIST, 'wyvern', 'index.html'));

test('17. the built page of Wyvern (dist/): published, its cartouche without CLASS, no sentence under its name, its meta description the site\'s; nothing says « undefined » or « null »; Kraken keeps its sentence and its own description', { skip: !builtWyvern && 'no dist/wyvern/index.html: run the build first' }, () => {
  const html = page('wyvern');
  assert.equal(problems(raw('wyvern'), WYVERN), '');
  assert.deepEqual(elementsWith(html, 'data-cartouche-value').map((el) => el.attrs['data-cartouche-value']), ['status', 'revision']);
  assert.ok(!/CLASS/.test(html), 'no CLASS label on the page');
  assert.match(html, /<h1\b[^>]*>Wyvern<\/h1>/);
  assert.doesNotMatch(html, /<p class="tagline"/, 'no sentence under the name');
  assert.doesNotMatch(html, /<(p|dd)\b[^>]*>\s*<\/\1>/, 'no empty paragraph nor value');
  assert.doesNotMatch(html, />\s*(undefined|null)\s*<|="(undefined|null)"/, 'no « undefined » nor « null » as a text or a value');
  const description = (h) => h.match(/<meta name="description" content="([^"]*)"/)?.[1];
  assert.equal(description(html), esc(siteContent(ROOT).tagline), 'the site\'s description (content/site.yml `tagline`)');
  const kraken = page('kraken');
  assert.match(kraken, /<p class="tagline"[^>]*>/, 'Kraken keeps its sentence');
  assert.equal(description(kraken), esc(KRAKEN.tagline), 'Kraken keeps its own description');
});

// 18 ------------------------------------------------------------------------------------------------
test('18. the guard of a page forbids nothing the page does not build (the human\'s decision of 2026-12-03): an ESP Web Tools button, a #install block, a web bench, a tab panel or a tab added to a built page is no problem of scripts/lib/check-page.mjs', () => {
  const parts = [
    '<esp-web-install-button manifest="/kraken/firmware/x/manifest.json"></esp-web-install-button>',
    '<section id="install" data-install><h2>Install</h2></section>',
    '<button type="button" data-bench="/kraken/bench/x/k_bench.html">Bench</button>',
    '<a href="/kraken/bench/x/k_bench.html" target="_blank" rel="noopener" data-bench-tab>Bench</a>',
    '<iframe allow="serial" data-bench-frame></iframe>',
    '<div data-manual><div role="tablist"><button role="tab">Overview</button></div></div>',
  ];
  for (const [product, html] of [[KRAKEN, pageHtml(KRAKEN)], [GREMLIN, pageHtml(GREMLIN)]]) {
    assert.equal(problems(html, product), '', `${product.slug}: the page as the site writes it`);
    for (const part of parts) assert.equal(problems(html.replace('</main>', `${part}</main>`), product), '', `${product.slug}: ${part}`);
    const all = html.replace('</main>', `${parts.join('')}</main>`);
    assert.equal(problems(all, product), '', `${product.slug}: all of them at once`);
  }
});

// 19 ------------------------------------------------------------------------------------------------
test('19. a status out of content/catalog.yml (the simulator\'s Golem, `retired`; zurp-o-matic 19ef48c publishes it as written): the STATUS box says its value, as written, in the form of a known status\'s label; the guard holds the page to it', () => {
  const GOLEM = CATALOG.golem;
  assert.equal(GOLEM?.status, 'retired', 'Golem, at its status as written');
  assert.ok(!Object.hasOwn(OPTIONS.statuses, GOLEM.status), 'none of content/catalog.yml');
  const g = productPage(GOLEM, OPTIONS);
  assert.deepEqual(g.cartouche[0], { key: 'status', label: TEXTS.cartouche.status, value: 'retired' });
  // The same box as a known status's, its value aside.
  const k = productPage({ ...GOLEM, status: 'wip' }, OPTIONS);
  assert.deepEqual({ ...g.cartouche[0], value: null }, { ...k.cartouche[0], value: null });
  assert.equal(k.cartouche[0].value, OPTIONS.statuses.wip.label);
  const html = pageHtml(GOLEM);
  assert.equal(problems(html, GOLEM), '');
  assert.match(problems(html.replace('data-cartouche-value="status">retired<', 'data-cartouche-value="status">WIP<'), GOLEM), /status/i, 'the guard wants the value as written');
});

// 20 ------------------------------------------------------------------------------------------------
/** The products of the simulator without a poster of their own (Berserker, its file absent: ticket #120). */
const POSTERLESS = Object.values(CATALOG).filter((p) => p.posterPath === null).map((p) => p.slug);
const BERSERKER = CATALOG.berserker;
const top = (html, product) => pageTopProblems(html, product, OPTIONS_IN).join('\n');

test('20. the poster on top of the page (ticket #65): the product\'s own when the catalog carries one, its alt text the sheet\'s `posterAlt` — else the site\'s words, in English and in French —; without one, the provisional poster its slug picks, the one of its tile, its alt text the site\'s words, never the `posterAlt` of the poster it lacks', () => {
  assert.deepEqual(POSTERLESS, ['berserker'], 'Berserker, the product without a poster of the simulator');
  assert.ok(BERSERKER.posterAlt, 'Berserker writes a posterAlt for the poster it lacks');
  const KRAKEN_POSTER = pagePoster(KRAKEN, OPTIONS_IN('en'));
  assert.deepEqual(KRAKEN_POSTER, { own: true, id: null, src: null, alt: KRAKEN.posterAlt, written: true });
  // Wyvern: its own poster, no posterAlt — the site's words, by language.
  assert.equal(WYVERN.posterAlt ?? null, null);
  assert.deepEqual(['en', 'fr'].map((lang) => pagePoster(WYVERN, OPTIONS_IN(lang)).alt), ['Poster of Wyvern', 'Affiche de Wyvern']);
  // Berserker: the provisional poster its slug picks, the tile's, its title drawn on it.
  const id = placeholderFor('berserker');
  const [en, fr] = ['en', 'fr'].map((lang) => pagePoster(BERSERKER, OPTIONS_IN(lang)));
  assert.deepEqual([en.own, en.id, en.src, en.written], [false, id, `/brand/placeholders/${id}.webp`, false]);
  const title = OPTIONS_IN('en').placeholders.posters.find((p) => p.id === id).title;
  assert.equal(en.alt, `Failed engineering drawing: ${title}`);
  assert.equal(fr.alt, `Plan d’ingénieur raté : ${title}`);
  assert.ok(!String(en.alt).includes(BERSERKER.posterAlt) && !String(fr.alt).includes(BERSERKER.posterAlt), 'never the posterAlt of the poster it lacks');
});

// 21 ------------------------------------------------------------------------------------------------
test('21. the built top of every page (dist/, ticket #65, then #81): the board — the poster in its frame, the slip exactly with measurements —, then the brown rule, then the head — the cartouche, the name (the only h1), the sentence, the licences, the install block, nothing else: no « Full file » (ticket #115) —, then the band of the filing tabs; read in each language', { skip: !built && 'no dist/: run the build first' }, () => {
  for (const p of Object.values(CATALOG)) assert.equal(top(raw(p.slug), p), '', p.slug);
  // What the reader sees, by hand: Gremlin (its poster, its slip, its install), Kraken (its poster alone), Berserker (the provisional poster).
  const gremlin = page('gremlin');
  const [board] = elementsWith(gremlin, 'data-page-board');
  assert.equal(elementsWith(board.inner, 'data-poster', 'own').length, 1);
  assert.equal(elementsWith(board.inner, 'data-slip').length, 1, 'Gremlin: the slip on the board');
  assert.ok(gremlin.indexOf('data-page-board') < gremlin.indexOf('data-page-rule') && gremlin.indexOf('data-page-rule') < gremlin.indexOf('data-page-head'));
  const [head] = elementsWith(gremlin, 'data-page-head');
  assert.deepEqual(
    ['data-cartouche', 'data-product-name', 'data-tagline', 'data-repo-link', 'data-licences', 'data-install-command', 'data-file-tabs', 'data-file-tab'].map((n) => elementsWith(head.inner, n).length),
    [1, 1, 1, 0, productPage(GREMLIN, OPTIONS).licences.length > 0 ? 1 : 0, 1, 0, 0],
    'the band of the tabs is no part of the head',
  );
  assert.ok(gremlin.indexOf('data-page-head') < gremlin.indexOf('data-file-tabs') && gremlin.indexOf('data-file-tabs') < gremlin.indexOf('data-file-sheets'), 'the head, then the band, then the blocks');
  const [kraken] = elementsWith(page('kraken'), 'data-page-board');
  assert.equal(elementsWith(kraken.inner, 'data-slip').length, 0, 'Kraken: no measurements, the poster alone');
  assert.equal(elementsWith(kraken.inner, 'data-poster')[0].attrs.alt, textOf(KRAKEN.posterAlt));
  const berserker = elementsWith(page('berserker'), 'data-poster')[0];
  assert.deepEqual([berserker.attrs['data-poster'], berserker.attrs.src], ['placeholder', `/brand/placeholders/${placeholderFor('berserker')}.webp`]);
  // Its tile on the home page shows the same provisional poster.
  assert.match(readFileSync(join(DIST, 'index.html'), 'utf8'), new RegExp(`<a class="tile"[^>]*href="/berserker/"[^>]*>[\\s\\S]*?src="/brand/placeholders/${placeholderFor('berserker')}\\.webp"`));
  assert.equal(textOf(pageInLanguage(raw('berserker'), 'fr').match(/<img [^>]*data-poster[^>]*>/)[0].match(/alt="([^"]*)"/)[1]), textOf(pagePoster(BERSERKER, OPTIONS_IN('fr')).alt), 'its alt text in French for the French reader');
});

// 22 ------------------------------------------------------------------------------------------------
test('22. the guard of the top (scripts/lib/check-page.mjs, pageTopProblems): each part missing, out of its place, doubled or saying otherwise fails — the poster, its kind, its file, its alt text in either language, the slip, the rule, the order of the head, a « chapô » label, a second h1', { skip: !built && 'no dist/: run the build first' }, () => {
  const g = raw('gremlin');
  const k = raw('kraken');
  const b = raw('berserker');
  const w = raw('wyvern');
  const id = placeholderFor('berserker');
  // The poster.
  assert.match(top(g.replace(/<img [^>]*data-poster="own"[^>]*>/, ''), GREMLIN), /0 poster\(s\) \[data-poster\] on the page/);
  assert.match(top(g.replace('data-poster="own"', 'data-poster="placeholder"'), GREMLIN), /the poster is "placeholder", expected "own"/);
  assert.match(top(b.replace(`/brand/placeholders/${id}.webp`, '/brand/posters/berserker.webp'), BERSERKER), /the poster shows "\/brand\/posters\/berserker\.webp", expected the provisional poster its slug picks/);
  const other = PLACEHOLDER_IDS.find((x) => x !== id);
  assert.match(top(b.replace(`/brand/placeholders/${id}.webp`, `/brand/placeholders/${other}.webp`), BERSERKER), /expected the provisional poster its slug picks/);
  assert.match(top(b.replace('data-poster="placeholder"', 'data-poster="own"'), BERSERKER), /the poster is "own", expected "placeholder"/);
  const krakenImg = k.match(/<img [^>]*data-poster[^>]*>/)[0];
  const withAlt = (alt) => k.replace(krakenImg, krakenImg.replace(/ alt="[^"]*"/, ` alt="${alt}"`));
  assert.notEqual(withAlt('Kraken'), k);
  assert.match(top(withAlt(''), KRAKEN), /the poster has no alt text/);
  assert.match(top(withAlt('Kraken'), KRAKEN), /the poster's alt text is "Kraken", expected/);
  const berserkerAlt = b.match(/<img [^>]*data-poster[^>]*>/)[0];
  // Its alt text the posterAlt of the poster it lacks, in every language (its attribute by language taken out).
  const lacking = berserkerAlt.replace(/ data-lang-attrs="[^"]*"/, '').replace(/ alt="[^"]*"/, ` alt="${esc(BERSERKER.posterAlt)}"`);
  assert.notEqual(lacking, berserkerAlt);
  assert.match(top(b.replace(berserkerAlt, lacking), BERSERKER), /the poster's alt text is "Berserker poster/, 'never the posterAlt of the poster it lacks');
  assert.match(top(w.replaceAll('Affiche de Wyvern', 'Poster of Wyvern'), WYVERN), /the poster's alt text is "Poster of Wyvern", expected "Affiche de Wyvern" .*\(read in fr\)/, 'the French alt text, read in French');
  assert.match(top(g.replace('data-poster-mount', 'data-poster-frame'), GREMLIN), /in the frame \[data-poster-mount\] of the board \(0 frame\(s\)\)/);
  // The slip: in the board, exactly with measurements.
  const slip = elementsWith(g, 'data-slip-pinned')[0];
  const slipHtml = g.slice(slip.at, g.indexOf('>', slip.at) + 1 + slip.inner.length + '</div>'.length);
  assert.ok(slipHtml.endsWith('</div>'));
  const moved = g.replace(slipHtml, '').replace('<div class="page-rule"', `${slipHtml}<div class="page-rule"`);
  assert.notEqual(moved, g);
  assert.match(top(moved, GREMLIN), /0 slip\(s\) \[data-slip\] in the board \(1 on the page\), expected 1/);
  assert.match(top(g.replace(slipHtml, ''), GREMLIN), /0 slip\(s\) \[data-slip\] in the board \(0 on the page\), expected 1/);
  // The rule and the order.
  assert.match(top(g.replace(/<div class="page-rule"[^>]*><\/div>/, ''), GREMLIN), /0 rule\(s\) \[data-page-rule\]/);
  const rule = g.match(/<div class="page-rule"[^>]*><\/div>/)[0];
  assert.match(top(g.replace(rule, '').replace('<div class="head"', `<div class="head"`).replace(/(<div class="head"[^>]*>)/, `$1${rule}`), GREMLIN), /the top is not the board, then the rule, then the head/);
  // The head: the order of its parts, nothing else said, one h1.
  const tagline = g.match(/<p class="tagline"[^>]*>[\s\S]*?<\/p>/)[0];
  const name = g.match(/<h1 [^>]*>[\s\S]*?<\/h1>/)[0];
  assert.match(top(g.replace(tagline, '').replace(name, `${tagline}${name}`), GREMLIN), /\[data-product-name\] is not in its place in the head|\[data-tagline\] is not in its place in the head/);
  assert.match(top(g.replace(tagline, `<span class="chapo-tag">Chapô · example</span>${tagline}`), GREMLIN), /the head says "Chapô · example" beside its parts/);
  assert.match(top(g.replace(tagline, ''), GREMLIN), /0 \[data-tagline\] in the head, expected 1/);
  assert.match(top(g.replace(name, `${name}<h1>Bureau</h1>`), GREMLIN), /2 <h1> on the page, expected one|the head says "Bureau"/);
  assert.match(top(g.replace('data-install-command', 'data-install'), GREMLIN), /0 \[data-install-command\] in the head, expected 1/);
  assert.match(top(k.replace('<p class="licences"', '<p data-install-command>x</p><p class="licences"'), KRAKEN), /1 \[data-install-command\] in the head, expected 0/);
  // The button « Full file ↗ » back in the head (ticket #115: gone, its link in the reference of each block).
  const button = '<a class="file-repo" href="https://github.com/zUrp-Embedded/gremlin" target="_blank" rel="noopener" data-repo-link>Full file <span aria-hidden="true">↗</span></a>';
  assert.match(top(g.replace(tagline, `${tagline}${button}`), GREMLIN), /1 \[data-repo-link\] in the head, expected 0: the button « Full file ↗ » is gone: the repository link is in the reference of each block's band \(ticket #115\)/);
  assert.match(top(g.replace(tagline, `${tagline}${button}`), GREMLIN), /the head says "Full file ↗" beside its parts/);
  assert.equal(HEAD_PARTS.includes('data-repo-link'), false);
  assert.deepEqual(Object.keys(HEAD_GONE), ['data-repo-link']);
  // The band of the tabs put back in the head: its words said beside the parts.
  const band = g.match(/<nav class="file-band"[\s\S]*?<\/nav>/)[0];
  assert.match(top(g.replace(band, '').replace(tagline, `${tagline}${band}`), GREMLIN), /the head says "Gremlin Measurements Status" beside its parts|the head says .*Measurements/);
});

// 23 ------------------------------------------------------------------------------------------------
const builtPosters = built && existsSync(join(DIST, 'brand', 'posters', 'kraken.webp'));
test('23. the picture of the poster on top (scripts/lib/check-page.mjs, posterPictureProblems): every file the image of a product\'s own poster names shows the picture of its stable URL brand/posters/<slug>.webp; another product\'s poster in its place fails', { skip: !builtPosters && 'no dist/brand/posters/: run the build first' }, async () => {
  const { default: sharp } = await import('sharp');
  const pixels = async (file) => new Uint8Array(await sharp(file).resize(PICTURE_SIDE, PICTURE_SIDE, { fit: 'fill' }).removeAlpha().toColourspace('srgb').raw().toBuffer());
  assert.equal(pictureDistance(new Uint8Array([0, 255, 10]), new Uint8Array([0, 255, 10])), 0);
  assert.equal(pictureDistance(new Uint8Array([0, 0, 0]), new Uint8Array([255, 255, 255])), 1);
  assert.equal(pictureDistance(new Uint8Array([0]), new Uint8Array([0, 0])), 1, 'two sizes: not one picture');
  for (const p of Object.values(CATALOG)) {
    const { problems, distances } = await posterPictureProblems(raw(p.slug), p, DIST, pixels);
    assert.deepEqual(problems, [], p.slug);
    assert.equal(distances.length, p.posterPath === null ? 0 : posterUrlsOf(raw(p.slug)).length, p.slug);
    if (p.posterPath !== null) assert.ok(distances.length >= 2, `${p.slug}: its src and its srcset`);
  }
  // Kraken's page showing Gremlin's poster: every file of Gremlin's image put in place of Kraken's.
  const krakenImg = raw('kraken').match(/<img [^>]*data-poster[^>]*>/)[0];
  const gremlinImg = raw('gremlin').match(/<img [^>]*data-poster[^>]*>/)[0];
  const swapped = raw('kraken').replace(krakenImg, gremlinImg);
  const { problems, distances } = await posterPictureProblems(swapped, KRAKEN, DIST, pixels);
  assert.ok(problems.length >= 2, problems.join('\n'));
  assert.match(problems.join('\n'), /the poster's image \/_astro\/[^ ]+ is not the product's poster \([\d.]+ from brand\/posters\/kraken\.webp, at most 0\.02\)/);
  assert.ok(Math.min(...distances) > SAME_PICTURE, `Gremlin's poster is ${Math.min(...distances).toFixed(3)} from Kraken's`);
  // A file that is not in dist/.
  const missing = await posterPictureProblems(raw('kraken').replace(krakenImg, krakenImg.replace(/ src="[^"]*"/, ' src="/_astro/none.webp"')), KRAKEN, DIST, pixels);
  assert.match(missing.problems.join('\n'), /the poster's image \/_astro\/none\.webp is not a file of dist\//);
});

// 24 ------------------------------------------------------------------------------------------------
test('24. a factor of 10 or more written whole on the built pages (dist/, ticket #117, then #127): Mirage\'s first measurement wins by ×500 — on its pinned slip and in its « Measurements » section, never « ×500.0 », in each language —; on every built page, every factor of 10 or more is a whole number, and one at least is built', { skip: !builtMirage && 'no dist/mirage/index.html: run the build first' }, () => {
  const factor = MIRAGE.measurements.results[0].comparison.factor;
  assert.ok(factor >= 10, `Mirage's first measurement wins by ${factor}: a factor of 10 or more is built`);
  const whole = `×${factor.toFixed(0)}`;
  assert.equal(whole, '×500');
  for (const lang of ['en', 'fr']) {
    const html = pageInLanguage(raw('mirage'), lang);
    const [slip] = elementsWith(html, 'data-slip');
    assert.deepEqual(elementsWith(slip.inner, 'data-slip-figure').map((el) => textOf(el.inner)), [whole], `the pinned slip's figure, in ${lang}`);
    const [section] = elementsWith(html, 'data-measurements');
    const [first] = elementsWith(section.inner, 'data-measure');
    assert.deepEqual(elementsWith(first.inner, 'data-gap').map((el) => textOf(el.inner)), [whole], `the first row's gap, in ${lang}`);
    assert.ok(!textOf(html).includes(`${whole}.0`), `no « ${whole}.0 » on the page, in ${lang}`);
  }
  // Every factor the built pages write (a figure or a gap starting with ×): from 10, whole.
  const large = [];
  for (const slug of WITH_DATA) {
    const html = page(slug);
    const factors = [...elementsWith(html, 'data-slip-figure'), ...elementsWith(html, 'data-gap')].map((el) => textOf(el.inner)).filter((t) => t.startsWith('×'));
    for (const f of factors) {
      const n = Number(f.slice(1));
      assert.ok(Number.isFinite(n), `${slug}: the factor ${JSON.stringify(f)} is a number`);
      if (n >= 10) {
        assert.match(f, /^×\d+$/, `${slug}: the factor ${JSON.stringify(f)} is 10 or more, written whole`);
        large.push(`${slug} ${f}`);
      } else assert.match(f, /^×\d\.\d$/, `${slug}: the factor ${JSON.stringify(f)}, under 10, has one decimal`);
    }
  }
  assert.ok(large.length >= 2, `a factor of 10 or more on a slip and in a section: ${large.join(', ')}`);
});

// 25 ------------------------------------------------------------------------------------------------
/** Gremlin measured otherwise: `results` and `conditions` as a sheet writes them, judged as the site judges a sheet (readSheetData). */
const CONDITIONS = { machine: 'ESP32-S3', runs: 50, statistic: 'median', date: '2026-11-20', commit: '3f9c2e1' };
function measured(results, conditions = {}, product = {}) {
  const set = { conditions: { ...CONDITIONS, ...conditions }, results: results.map((r) => ({ quantity: 'Decode', unit: 'ms', protocol: 'BENCHMARKS.md', ...r })) };
  const { measurements, problems: wrong } = readSheetData({ measurements: set }, { repoUrl: GREMLIN.repo, where: 'gremlin' });
  assert.deepEqual(wrong, [], 'a valid sheet');
  return { ...GREMLIN, ...product, measurements };
}
/** The numbers the page writes: the slip's figure and rules, and each row's reference, value and gap. */
const numbersOf = (w) => ({ figure: w.slip.figure, rules: w.slip.rules.map((r) => r.value), rows: w.measurements.rows.map((r) => [r.reference, r.value, r.gap]) });

test('25. the number of runs agrees in the conditions\' sentence (ticket #196): « 1 pass », « 2 passes » in English, « 1 passe », « 2 passes » in French; the slip\'s PASSES field keeps its form', () => {
  const said = (runs, lang) => productPage(measured([{ value: 412 }], { runs }), OPTIONS_IN(lang));
  const EN = (passes) => `Measurement conditions: ESP32-S3, ${passes}, median. Each quantity links to its protocol, replayable. A line without a protocol is not published.`;
  const FR = (passes) => `Conditions de mesure\u00a0: ESP32-S3, ${passes}, median. Chaque grandeur renvoie à son protocole, rejouable. Une ligne sans protocole n’est pas publiée.`;
  assert.equal(said(1, 'en').measurements.conditions, EN('1 pass'));
  assert.equal(said(2, 'en').measurements.conditions, EN('2 passes'));
  assert.equal(said(50, 'en').measurements.conditions, EN('50 passes'));
  assert.equal(said(1, 'fr').measurements.conditions, FR('1 passe'));
  assert.equal(said(2, 'fr').measurements.conditions, FR('2 passes'));
  assert.equal(said(50, 'fr').measurements.conditions, FR('50 passes'));
  for (const lang of ['en', 'fr']) {
    assert.deepEqual(said(1, lang).slip.fields.find((f) => f.key === 'passes'), { key: 'passes', label: 'PASSES', value: '1 · median' }, lang);
  }
});

// 26 ------------------------------------------------------------------------------------------------
test('26. the decimal mark of the numbers of a measurement is the reader\'s language\'s (ticket #196): a comma in French, in the slip and in the table, and nothing else changes — no thousands separator, no rounding —; the dot in English, without JavaScript and in a third language; no text of the sheet changes', () => {
  const p = measured([
    { value: 14.31, unit: 'J', reference: { name: 'Upstream', value: 17.172, better: 'lower' } },
    { value: 1234567.125, unit: 'B' },
    { value: 412, unit: 'µs', reference: { name: 'Upstream', value: 1030, better: 'lower' } },
    { value: 1.5, unit: 's', reference: { name: 'Upstream', value: 750, better: 'lower' } },
  ]);
  const english = {
    figure: '×1.2',
    rules: ['17.172 J', '14.31 J'],
    rows: [['Upstream · 17.172 J', '14.31 J', '×1.2'], ['—', '1234567.125 B', '—'], ['Upstream · 1030 µs', '412 µs', '×2.5'], ['Upstream · 750 s', '1.5 s', '×500']],
  };
  const french = {
    figure: '×1,2',
    rules: ['17,172 J', '14,31 J'],
    rows: [['Upstream · 17,172 J', '14,31 J', '×1,2'], ['—', '1234567,125 B', '—'], ['Upstream · 1030 µs', '412 µs', '×2,5'], ['Upstream · 750 s', '1,5 s', '×500']],
  };
  assert.deepEqual(numbersOf(productPage(p, OPTIONS_IN('en'))), english);
  assert.deepEqual(numbersOf(productPage(p, OPTIONS_IN('fr'))), french);
  // A first measurement without a comparison: its value is the slip's figure.
  assert.deepEqual(['en', 'fr'].map((lang) => productPage(measured([{ value: 14.31, unit: 'J' }]), OPTIONS_IN(lang)).slip.figure), ['14.31 J', '14,31 J']);
  // The versions of the page: a sheet written once follows its reader; a third language reads the
  // numbers as English, as it reads the site's words.
  const versions = (product) => Object.fromEntries(productVariants(product, OPTIONS_IN, ['measurements']).map((v) => [v.lang, numbersOf(v.page)]));
  assert.deepEqual(versions(p), { en: english, fr: french });
  assert.deepEqual(versions({ ...p, measurements: { fr: p.measurements, de: p.measurements } }), { en: english, fr: french, de: english });

  // The texts of the sheet, each with a dot (a commit and a date hold none): as written, in each language.
  const dotted = measured(
    [{ quantity: 'Decode v1.2', value: 3.5, unit: 'MB/s.core', reference: { name: 'Lib 3.4', value: 7.7, better: 'higher' } }],
    { machine: 'ESP32 at 2.4 GHz', statistic: 'p99.9' },
    { name: 'Gremlin 2.0' },
  );
  for (const [lang, ref, own, gap, line, wins] of [
    ['en', '7.7', '3.5', '×2.2', 'Decode v1.2, against Lib 3.4', 'Lib 3.4 wins'],
    ['fr', '7,7', '3,5', '×2,2', 'Decode v1.2, face à Lib 3.4', 'Lib 3.4 l’emporte'],
  ]) {
    const { slip, measurements: m } = productPage(dotted, OPTIONS_IN(lang));
    assert.equal(slip.line, line, lang);
    assert.equal(slip.figure, gap, lang);
    assert.equal(slip.verdict.text, wins, lang);
    assert.deepEqual(slip.rules.map((r) => [r.label, r.value]), [[lang === 'fr' ? 'RÉF.' : 'REF.', `${ref} MB/s.core`], ['Gremlin 2.0', `${own} MB/s.core`]], lang);
    assert.deepEqual(slip.fields.map((f) => f.value), ['3f9c2e1', '50 · p99.9', 'ESP32 at 2.4 GHz', '2026-11-20'], lang);
    assert.equal(m.heads[2], 'GREMLIN 2.0', lang);
    assert.deepEqual([m.rows[0].quantity, m.rows[0].reference, m.rows[0].value, m.rows[0].gap, m.rows[0].wins], ['Decode v1.2', `Lib 3.4 · ${ref} MB/s.core`, `${own} MB/s.core`, gap, wins], lang);
    assert.ok(m.conditions.includes('ESP32 at 2.4 GHz, 50 passes, p99.9.'), `${lang}: ${m.conditions}`);
    assert.equal(m.stamp.line, '2026-11-20 · 3f9c2e1', lang);
  }
  // The guard: the French page with the dot is refused, and the comma passes.
  const html = pageHtml(p, OPTIONS_IN('fr'));
  assert.deepEqual(productPageProblems(html, p, OPTIONS_IN('fr')), []);
  const dot = productPageProblems(html.replaceAll('×1,2', '×1.2').replaceAll('14,31', '14.31'), p, OPTIONS_IN('fr')).join('\n');
  assert.match(dot, /the slip's figure is \["×1\.2"\], expected \["×1,2"\]/);
  assert.match(dot, /measurement row 1 .*: the value says "14\.31 J", expected "14,31 J"/);
  assert.match(dot, /measurement row 1 .*: the gap is \["×1\.2"\], expected "×1,2"/);
});

// 27 ------------------------------------------------------------------------------------------------
test('27. a gap shown as ×1.0 is a tie (ticket #196): « Tie », « Égalité », no side named in the slip nor in the table, by a word nor a mark; shown as ×1.1, the winner is named; whichever way wins; the guard refuses the page that names the wrong one', () => {
  for (const [value, reference, better, shown, winner] of [
    [10, 10.2, 'lower', '1.0', 'tie'],
    [10, 10.2, 'higher', '1.0', 'tie'],
    [10.2, 10, 'lower', '1.0', 'tie'],
    [10.2, 10, 'higher', '1.0', 'tie'],
    [100, 104.9, 'lower', '1.0', 'tie'],
    [104.9, 100, 'higher', '1.0', 'tie'],
    [7, 7, 'lower', '1.0', 'tie'],
    [100, 105.1, 'lower', '1.1', 'product'],
    [100, 105.1, 'higher', '1.1', 'reference'],
    [105.1, 100, 'lower', '1.1', 'reference'],
    [105.1, 100, 'higher', '1.1', 'product'],
  ]) {
    const p = measured([{ value, reference: { name: 'Upstream', value: reference, better } }]);
    for (const [lang, words] of [
      ['en', { tie: 'Tie', product: 'Gremlin wins', reference: 'Upstream wins' }],
      ['fr', { tie: 'Égalité', product: 'Gremlin l’emporte', reference: 'Upstream l’emporte' }],
    ]) {
      const at = `${value} against ${reference}, ${better}, in ${lang}`;
      const options = OPTIONS_IN(lang);
      const w = productPage(p, options);
      const gap = `×${lang === 'fr' ? shown.replace('.', ',') : shown}`;
      const [row] = w.measurements.rows;
      assert.deepEqual([w.slip.figure, w.slip.verdict], [gap, { winner, text: words[winner] }], at);
      assert.deepEqual([row.gap, row.winner, row.wins], [gap, winner, words[winner]], at);
      const html = pageHtml(p, options);
      const problemsOf = (page) => productPageProblems(page, p, options).join('\n');
      assert.equal(problemsOf(html), '', at);
      // The page that names another side — or, the winner known, a tie: refused, by its word and by its mark.
      for (const other of ['tie', 'product', 'reference'].filter((x) => x !== winner)) {
        const marked = problemsOf(html.replaceAll(`data-winner="${winner}"`, `data-winner="${other}"`));
        assert.match(marked, /the slip does not say who wins as the catalog does/, `${at}, marked ${other}`);
        assert.ok(marked.includes(`data-winner is "${other}", the catalog's winner is "${winner}"`), `${at}, marked ${other}`);
        const worded = problemsOf(html.replaceAll(`>${words[winner]}<`, `>${words[other]}<`));
        assert.match(worded, /the slip does not say who wins as the catalog does/, `${at}, said ${other}`);
        assert.ok(worded.includes(`says who wins ["${words[other]}"], expected ["${words[winner]}"]`), `${at}, said ${other}`);
      }
    }
  }
});

// 28 ------------------------------------------------------------------------------------------------
test('28. the built pages (dist/, ticket #196): Basilisk\'s, measured in one run, says « 1 pass », « 1 passe », and its second measurement, 10.2 against 10, a tie, its mark no side\'s; Gremlin\'s numbers with the dot in English and without JavaScript, the comma in French, in its slip and its table', { skip: !(built && existsSync(join(DIST, 'basilisk', 'index.html'))) && 'no dist/: run the build first' }, () => {
  const seen = (html, name, value) => elementsWith(html, name, value).map((el) => textOf(el.inner));
  assert.equal(problems(raw('basilisk'), CATALOG.basilisk), '', 'the guard takes the page of a tie');
  for (const [lang, sentence, cells] of [
    ['en', 'Raspberry Pi 5, libcamera 0.3, 1 pass, median.', ['Pinefeat · 10 ms', '10.2 ms', '×1.0', 'Tie']],
    ['fr', 'Raspberry Pi 5, libcamera 0.3, 1 passe, médiane.', ['Pinefeat · 10 ms', '10,2 ms', '×1,0', 'Égalité']],
  ]) {
    const html = pageInLanguage(raw('basilisk'), lang);
    assert.ok(seen(html, 'data-conditions')[0].includes(sentence), `${lang}: ${seen(html, 'data-conditions')[0]}`);
    const rows = elementsWith(html, 'data-measure');
    assert.deepEqual(rows.map((r) => r.attrs['data-winner']), ['product', 'tie'], lang);
    const { inner } = rows[1];
    assert.deepEqual([...seen(inner, 'data-cell', 'reference'), ...seen(inner, 'data-cell', 'value'), ...seen(inner, 'data-gap'), ...seen(inner, 'data-wins')], cells, lang);
  }
  // Without JavaScript the page shows its English versions: what an English reader sees.
  for (const [lang, values, gaps, references] of [
    ['en', ['412 µs', '3.2 MB/s', '14.2 KB', '312 bytes'], ['×2.5', '×2.0', '×1.4', '—'], ['ArduinoJson 7 · 1030 µs', 'ArduinoJson 7 · 1.6 MB/s', 'jsmn · 9.8 KB', '—']],
    ['fr', ['412 µs', '3,2 MB/s', '14,2 KB', '312 bytes'], ['×2,5', '×2,0', '×1,4', '—'], ['ArduinoJson 7 · 1030 µs', 'ArduinoJson 7 · 1,6 MB/s', 'jsmn · 9,8 KB', '—']],
  ]) {
    for (const reader of lang === 'en' ? ['en', null] : [lang]) {
      const html = pageInLanguage(raw('gremlin'), reader);
      assert.deepEqual(seen(html, 'data-slip-figure'), [gaps[0]], `${reader}: the slip`);
      assert.deepEqual(seen(html, 'data-cell', 'value'), values, `${reader}: the values`);
      assert.deepEqual(seen(html, 'data-gap'), gaps, `${reader}: the gaps`);
      assert.deepEqual(seen(html, 'data-cell', 'reference'), references, `${reader}: the references`);
      assert.ok(seen(html, 'data-slip-field', 'machine')[0].endsWith('ESP32-S3 at 240 MHz, ESP-IDF 5.3'), `${reader}: the machine as written`);
    }
  }
});

// 29 ------------------------------------------------------------------------------------------------
test('29. the install command\'s line, selected whole, copies the command alone (ticket #197): written once or by language, no prompt, no blank before nor after; the prompt drawn from its attribute at the distance it always had, hidden from a screen reader; each way back is refused', () => {
  const COMMAND = 'pio pkg install --library "zurp-embedded/gremlin"';
  const copy = (html, product = GREMLIN) => installCopyProblems(html, product, OPTIONS).join('\n');
  const line = (inner) => `<div class="install" data-install-command><span>INSTALL</span><pre>${inner}</pre></div>`;
  const prompt = (blank) => `<span class="prompt" aria-hidden="true" data-prompt="$${blank}"></span>`;
  const once = line(`${prompt(' ')}<code data-command>${esc(COMMAND)}</code>`);
  assert.ok(pageHtml(GREMLIN).includes(once), 'the line as the page writes it');
  assert.equal(copy(once), '');
  assert.equal(copy('<p>x</p>', CATALOG.kraken), '', 'no command in the sheet: no line');
  assert.match(copy('<p>x</p>'), /0 line\(s\) of an install command/);
  // Before: the prompt a text, a space after it.
  const before = copy(line(`<span class="prompt" aria-hidden="true">$</span> <code data-command>${esc(COMMAND)}</code>`));
  assert.ok(before.includes(`selected whole, copies ${JSON.stringify(`$ ${COMMAND}`)}, expected ${JSON.stringify(COMMAND)}`), before);
  assert.match(before, /0 prompt\(s\) \[data-prompt\]/);
  assert.match(copy(once.replace('</span><code', '</span> <code')), /selected whole, copies " pio/, 'a space between them');
  assert.match(copy(once.replace('<pre>', '<pre> \n')), /selected whole, copies/, 'a line break before');
  assert.match(copy(once.replace('</code>', ' </code>')), /selected whole, copies/, 'a space at the end');
  // The prompt: its distance, its words, hidden, drawn by its class, before the command.
  for (const value of ['$', '$  ', '# ', '']) assert.match(copy(once.replace('data-prompt="$ "', () => `data-prompt="${value}"`)), /the prompt of the install command is "[^"]*", expected "\$ "/, value);
  assert.match(copy(once.replace(' aria-hidden="true"', '')), /not hidden from a screen reader/);
  assert.match(copy(once.replace('class="prompt" ', '')), /has not the class the CSS draws it by/);
  assert.match(copy(line(`<code data-command>${esc(COMMAND)}</code>${prompt(' ')}`)), /is not before the command/);
  // By language: the blanks of the group, which the other guards do not see.
  const byLang = { ...GREMLIN, installCommand: { en: 'a b', fr: 'c' } };
  const group = (gap, blank = '  ') =>
    line(`${prompt(blank)}<code data-command><span class="lang-group" data-lang-group="en fr">${gap}<span class="lang-version" lang="en">a b</span><span class="lang-version" lang="fr" data-lang-off>c</span>${gap}</span></code>`);
  assert.equal(copy(group(''), byLang), '');
  assert.match(copy(group(' '), byLang), /copies " a b ", expected "a b".* \(read in en\)\n.*copies " c ", expected "c".* \(read in fr\)/);
  assert.match(copy(group('', ' '), byLang), /the prompt of the install command is "\$ ", expected "\$ {2}"/);
});

// 30 ------------------------------------------------------------------------------------------------
test('30. the built install lines (dist/, ticket #197): each copies its sheet\'s command; Basilisk\'s, by language, too', { skip: !(built && existsSync(join(DIST, 'basilisk', 'index.html'))) && 'no dist/: run the build first' }, () => {
  const installing = Object.values(CATALOG).filter((p) => p.installCommand);
  assert.ok(installing.length >= 3 && installing.some((p) => typeof p.installCommand === 'object'), 'one of them by language');
  for (const p of installing) assert.deepEqual(installCopyProblems(raw(p.slug), p, OPTIONS), [], p.slug);
});

// 31 ------------------------------------------------------------------------------------------------
test('31. the site shows the poster, never the image a sheet names for its README (dist/): Gremlin\'s page, its tile on the home page, its preview image, its stable poster URL and its social card show gremlin.png of its repository; no file of dist/ names or shows gremlin-dashboard.png', { skip: !built && 'no dist/gremlin/index.html: run the build first' }, async () => {
  const { default: sharp } = await import('sharp');
  const pixels = async (image) => new Uint8Array(await sharp(image).resize(PICTURE_SIDE, PICTURE_SIDE, { fit: 'fill' }).removeAlpha().toColourspace('srgb').raw().toBuffer());
  assert.equal(GREMLIN.readmeImagePath, '9_Assets/gremlin-dashboard.png', 'its sheet names an image for its README');
  const repo = join(ROOT, 'catalog-simulator', 'repos', 'gremlin');
  const poster = await pixels(join(repo, GREMLIN.posterPath));
  const preview = await pixels(join(repo, GREMLIN.readmeImagePath));
  // Against the PNG of the repository, not an encoding of the site: its orange rays lose more in WebP
  // (0.029) than SAME_PICTURE allows; the other image is 0.51 away.
  const NEAR = 0.05;
  assert.ok(pictureDistance(poster, preview) > 5 * NEAR, 'the two pictures are told apart');

  const page = raw('gremlin');
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  const tile = home.match(/<a class="tile"[^>]*href="\/gremlin\/"[^>]*>[\s\S]*?<\/a>/)?.[0];
  assert.ok(tile, 'Gremlin has its tile');
  const img = tile.match(/<img\b[^>]*>/)[0];
  const tileUrls = [img.match(/ src="([^"]*)"/)[1], ...(img.match(/ srcset="([^"]*)"/)?.[1] ?? '').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean)];
  const ogImage = new URL(page.match(/<meta property="og:image" content="([^"]*)"/)[1]).pathname;
  const shown = [...posterUrlsOf(page), ...tileUrls, ogImage, '/brand/posters/gremlin.webp'];
  assert.ok(posterUrlsOf(page).length >= 2 && tileUrls.length >= 2, 'the images of the page and of the tile found');
  for (const url of shown) {
    const d = pictureDistance(await pixels(join(DIST, decodeURIComponent(url))), poster);
    assert.ok(d <= NEAR, `${url}: Gremlin's poster (${d.toFixed(3)} from it)`);
  }
  // Its social card: the poster's place, 576 px at 32 px from the corner (src/lib/social-card.ts).
  const place = await sharp(join(DIST, 'brand', 'social', 'gremlin.jpg')).extract({ left: 32, top: 32, width: 576, height: 576 }).png().toBuffer();
  const onCard = pictureDistance(await pixels(place), poster);
  assert.ok(onCard <= NEAR, `brand/social/gremlin.jpg: Gremlin's poster (${onCard.toFixed(3)} from it)`);
  // Nowhere in dist/, neither its name nor its bytes under another one.
  const bytes = readFileSync(join(repo, GREMLIN.readmeImagePath));
  for (const file of readdirSync(DIST, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())) {
    const path = join(file.parentPath, file.name);
    const content = readFileSync(path);
    assert.ok(!file.name.includes('gremlin-dashboard') && !content.includes('gremlin-dashboard') && !content.equals(bytes), `${path}: nothing of the image of the README`);
  }
});
