// The tests of the blocks of a product page shown one at a time by their filing tabs (ticket #81, the
// human's choices of 2026-12-07): what the page's script computes (src/lib/file-tabs.mjs), the guard
// scripts/check-dist.mjs runs on every product page (scripts/lib/check-tabs.mjs) — the page and the
// CSS as the site writes them pass, every property made false fails —, and the pages of the build.
//
// Run with `npm test` (needs `npm ci`). The last tests read dist/ (the `## Test` sequence of CLAUDE.md
// builds first): without it, they are skipped, saying so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { TAB_ROOM, cutSides, rowOverflows, scrollLeftShowing, scrollLeftToward, shownIndex } from '../src/lib/file-tabs.mjs';
import { ARROW, PARTS, WIDTHS, descendants, matches, parseHtml, preludeMeets, tabArrowsProblems, tabsMechanismProblems } from '../scripts/lib/check-tabs.mjs';
import { assertRefused } from './support/altered-dist.mjs';
import { sourceInPx } from './support/source-css.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const styles = (file) => [...sourceInPx(file).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
/** The styles of the product page as written (its scoped style and its global mechanism). */
const PAGE_CSS = styles('src/pages/[slug]/index.astro');

// 1 ------------------------------------------------------------------------------------------------
test('1. the page\'s script (src/lib/file-tabs.mjs): the block shown is the first the CSS displays; the row scrolls the least that shows a tab whole, its room on its side', () => {
  assert.equal(shownIndex(['block', 'none', 'none']), 0);
  assert.equal(shownIndex(['none', 'none', 'block']), 2);
  assert.equal(shownIndex(['block', 'block']), 0, 'a browser without :has(): every block shown, the first marked');
  assert.equal(shownIndex(['none']), -1);
  assert.equal(TAB_ROOM, 6, 'the row\'s padding, where the ring lies');
  const row = { scrollLeft: 100, width: 300, room: 6 };
  assert.equal(scrollLeftShowing({ ...row, left: 150, right: 250 }), 100, 'in view: unchanged');
  assert.equal(scrollLeftShowing({ ...row, left: 104, right: 200 }), 98, 'its left side out: brought in, its room with it');
  assert.equal(scrollLeftShowing({ ...row, left: 350, right: 450 }), 156, 'its right side out: the least move');
  assert.equal(scrollLeftShowing({ ...row, left: 50, right: 500 }), 44, 'wider than the row: its left side first');
  assert.equal(scrollLeftShowing({ ...row, scrollLeft: 10, left: 2, right: 80 }), 0, 'never under 0');
  // The page's script: the block the CSS shows read from the page, marked aria-current; the band left
  // alone — one layout, stuck or not (ticket #100).
  const page = readFileSync(join(ROOT, 'src', 'pages', '[slug]', 'index.astro'), 'utf8');
  const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.match(script, /shownIndex\(blocks\.map\(\(block\) => getComputedStyle\(block\)\.display\)\)/, 'the block the CSS shows');
  assert.match(script, /setAttribute\('aria-current', 'true'\)/);
  assert.match(script, /addEventListener\('hashchange', mark\)/, 'at every change of the anchor (Back included)');
  assert.match(script, /row\.scrollLeft = scrollLeftShowing\(/, 'the open tab brought into the row');
  assert.doesNotMatch(script, /band\s*\.\s*(setAttribute|toggleAttribute|removeAttribute|classList|dataset|style)\b/, 'nothing marked on the band');
  assert.doesNotMatch(script, /data-js|data-stuck|isStuck/, 'no state of the band');
  assert.doesNotMatch(script, /location\.hash\s*=|history\.(push|replace)State|preventDefault/, 'the anchor stays the browser\'s');
});

// 2 ------------------------------------------------------------------------------------------------
test('2. the reader of the guard: a page as a tree, the selectors of the site — :target, :has(), :not(), :is(), :nth-child(), the combinators —, @media at its widths', () => {
  const root = parseHtml('<main class="file"><div data-file-sheets><section id="a"><p id="x">x</p></section><section id="b"><img src="i"><br></section></div><nav><a class="t" href="#a">A</a><a class="t" href="#b">B</a></nav></main><script>if (a < b) {}</script>');
  const all = descendants(root);
  const [main, sheets, a, x, b, img] = all;
  assert.deepEqual(all.map((el) => el.tag), ['main', 'div', 'section', 'p', 'section', 'img', 'br', 'nav', 'a', 'a', 'script']);
  assert.equal(img.children.length, 0, 'a void element');
  const tabB = all.filter((el) => el.tag === 'a')[1];
  assert.equal(matches('[data-file-sheets] > :not(:first-child)', b), true);
  assert.equal(matches('[data-file-sheets] > :not(:first-child)', a), false);
  assert.equal(matches('[data-file-sheets]:has(:target) > :not(:target):not(:has(:target))', b, { target: x }), true);
  assert.equal(matches('[data-file-sheets]:has(:target) > :not(:target):not(:has(:target))', a, { target: x }), false, 'it holds the target');
  assert.equal(matches('[data-file-sheets]:has(:target) > :not(:target, :has(:target))', a, { target: x }), false, 'the list, as a minifier writes it');
  assert.equal(matches('.file:has([data-file-sheets]>:nth-child(2):target,[data-file-sheets]>:nth-child(2) :target) .t:nth-child(2)', tabB, { target: b }), true);
  assert.equal(matches('.file:has([data-file-sheets]>:nth-child(2):target) .t:nth-child(2)', tabB, { target: a }), false);
  assert.equal(matches('main :is(section, nav) > a', tabB), true);
  assert.equal(matches('section + section', b), true);
  assert.equal(matches('section ~ section', a), false);
  assert.equal(matches('.t:hover', tabB), false, 'at rest');
  assert.equal(matches('p:frobnicate', x), false, 'an unknown pseudo-class: the rule does not apply');
  assert.equal(matches(':has(> section > p)', sheets), true);
  assert.equal(matches(':has(> p)', sheets), false);
  assert.equal(main.tag, 'main');
  assert.equal(preludeMeets('@media (max-width:859.98px)', 859), true);
  assert.equal(preludeMeets('@media (width<860px)', 860), false);
  assert.equal(preludeMeets('@media (400px<width<=700px)', 700), true);
  assert.equal(preludeMeets('@media (prefers-reduced-motion:reduce)', 320), false, 'a feature other than the width: not the page at rest');
  assert.equal(preludeMeets('@supports selector(:has(*))', 320), true);
  assert.deepEqual(WIDTHS, [320, 640, 859, 860, 1280, 1600]);
  assert.deepEqual(PARTS, { sheets: 'data-file-sheets', band: 'data-file-tabs', tab: 'data-file-tab', name: 'data-file-band-name', js: 'data-js', stuck: 'data-stuck' });
});

// 3 ------------------------------------------------------------------------------------------------
const block = (id, inner = '') => `<section class="block" id="${id}" aria-labelledby="${id}-title" data-block="block"><div class="block-band" data-block="band"><h2 id="${id}-title" data-section-title>${id}</h2></div><div data-block="body">${inner}</div></section>`;
const tab = (id) => `<a class="file-tab" href="#${id}" data-file-tab>${id}</a>`;
/** The folders behind in the band (ticket #111): a slice per other block, no cap, the farthest first. */
const pile = (ids) => Math.max(ids.length - 1, 0);
const slices = (n) => Array.from({ length: n }, (_, i) => `<span class="file-slice" aria-hidden="true" data-file-slice="${n - i}"></span>`).join('');
const [ARROW_START, ARROW_END] = ['start', 'end'].map((side) => `<span class="file-arrow" aria-hidden="true" data-file-arrow="${side}" hidden></span>`);
/** A page with a manual, its blocks and its band as src/pages/[slug]/index.astro writes them. */
const page = ({ ids = ['overview', 'measurements', 'setup', 'status'], tabs = ids, extra = '' } = {}) =>
  '<!DOCTYPE html><html lang="en"><body><header class="shell-compact shell-stick"></header><main class="file"><section class="top"><div class="head" data-page-head><h1 data-product-name>Chimera</h1></div></section>' +
  `<div class="sheets" data-sheets><nav class="file-band" aria-label="Chimera file" data-file-tabs data-file-pile="${pile(ids)}">${slices(pile(ids))}` +
  `${ARROW_START}<span class="file-room" aria-hidden="true" data-file-room></span><div class="file-tabs" data-file-tabs-row>${tabs.map(tab).join('')}</div>${ARROW_END}</nav><div class="file-sheets" data-file-sheets>` +
  ids
    .map((id) =>
      block(
        id,
        id === 'measurements' ? '<p class="conditions" id="conditions" data-conditions>Measured.</p>' : id === 'overview' ? '<div class="manual-text" lang="en" data-manual-text><p>See <a href="#setup">Setup</a>.</p></div>' : '',
      ),
    )
    .join('') +
  `</div></div>${extra}</main></body></html>`;
const CHIMERA = { slug: 'chimera', name: 'Chimera' };
const problems = (html, css = PAGE_CSS) => tabsMechanismProblems(html, css, CHIMERA).join('\n');

test('3. the guard (scripts/lib/check-tabs.mjs): the page and the CSS as the site writes them pass — one block shown for every anchor, its tab open, no label of the name in the band —; every block not hidden, a tab marked by its colour alone, a tab too many, a block out of the sheets, the label of the name back in the band, a rule on the state of the band that moves anything in it — the room on the row\'s left among them —, fails', () => {
  assert.equal(problems(page()), '', 'the source CSS of the page, as written');
  assert.equal(problems(page({ ids: ['measurements', 'status'] })), '', 'a page without a manual: Measurements and File status');
  assert.equal(problems(page({ ids: ['measurements'] })), '', 'a block alone');
  assert.equal(problems('<html><body><main class="file"><h1>Kraken</h1></main></body></html>'), '', 'no block, no band');
  // A block not hidden: the rule of the page without an anchor, or of an anchor, taken out.
  const noDefault = PAGE_CSS.replace('.file-sheets:not(:has(:target)) > :not(:first-child)', '.file-sheets-none');
  assert.notEqual(noDefault, PAGE_CSS);
  const shownAll = problems(page(), noDefault);
  assert.match(shownAll, /arriving with no anchor, the blocks shown are \["overview","measurements","setup","status"\], expected \["overview"\] alone \(no anchor of a block: the first\)/);
  assert.match(shownAll, /arriving with an anchor the page does not have, the blocks shown are/);
  const noAnchor = PAGE_CSS.replace('.file-sheets:has(:target) > :not(:target):not(:has(:target)),', '');
  assert.match(problems(page(), noAnchor), /arriving with #setup, the blocks shown are \["overview","measurements","setup","status"\], expected \["setup"\] alone/);
  assert.match(problems(page(), noAnchor), /arriving with #conditions, the blocks shown are .*, expected \["measurements"\] alone/, 'the conditions open Measurements');
  // A block hidden by an attribute of its own: the anchor no longer shows it.
  assert.match(problems(page().replace('<section class="block" id="setup"', '<section hidden class="block" id="setup"')), /arriving with #setup, the blocks shown are \[\], expected \["setup"\] alone/);
  // The open tab: its orange line, its form.
  const noOrange = PAGE_CSS.replace('border-top: 3px solid var(--orange);', '');
  assert.match(problems(page(), noOrange), /arriving with #setup, the open tab \(#setup\) has no orange line on its top/);
  const colourAlone = PAGE_CSS.replace('      height: 44px;\n      margin-bottom: 0;\n', '');
  assert.notEqual(colourAlone, PAGE_CSS);
  assert.match(problems(page(), colourAlone), /arriving with #setup, the open tab \(#setup\) does not stand out of the others: 32 px high, 5\.5 px over the row's bottom, the others 32 px high at most and 1\.5 px over it at least — taller, and down to the folder at least as low as the nearest of them: its form marks it, not a colour alone/, 'the third tab, its margin the one of its place');
  // The closed tabs on the open tab's ground: the folders behind not drawn back (tickets #102, #104).
  const sameGround = problems(page(), `${PAGE_CSS}.file-tab{background-image:url(/texture/papier-carte.webp)}`);
  assert.match(sameGround, /arriving with #setup, the tabs other than the open one \(#setup\) lie on its ground \(var\(--manila\) \| url\(\/texture\/papier-carte\.webp\) \| multiply\): a closed tab is a folder behind, drawn back \(tickets #102, #104\)/);
  // On a ground of their own, but no tone back from the open tab's (ticket #104): a lighter colour,
  // the papers in a normal blend (the tile alone seen), the open tab's paper not under theirs.
  assert.match(problems(page(), `${PAGE_CSS}.file-tab{background-color:var(--paper)}`), /arriving with #setup, the tabs other than the open one \(#setup\) lie on var\(--paper\) \| url\(\/texture\/papier-creme\.webp\), url\(\/texture\/papier-carte\.webp\) \| multiply, the open one on var\(--manila\) \| url\(\/texture\/papier-carte\.webp\) \| multiply: expected a tone back from it/);
  assert.match(problems(page(), `${PAGE_CSS}.file-tab{background-blend-mode:normal}`), /arriving with #setup, the tabs other than the open one \(#setup\) lie on .* \| normal, the open one on .*: expected a tone back from it/);
  assert.match(problems(page(), `${PAGE_CSS}.file-tab{background-image:url(/texture/papier-creme.webp)}`), /arriving with no anchor, the tabs other than the open one \(#overview\) lie on var\(--manila\) \| url\(\/texture\/papier-creme\.webp\) \| multiply, .*: expected a tone back from it/, 'another paper, as many: no darker');
  assert.equal(problems(page(), `${PAGE_CSS}.file-tab{background-color:var(--mustard);background-image:url(/texture/papier-carte.webp)}`), '', 'a darker colour under the open tab\'s paper: a tone back');
  assert.match(problems(page(), `${PAGE_CSS}.file-tab:last-child{background-blend-mode:normal}`), /arriving with no anchor, the tabs other than the open one \(#overview\) are not all alike/, 'one closed tab on another ground');
  assert.match(problems(page(), `${PAGE_CSS}.file-tab:nth-child(2){border-top-color:var(--orange)}`), /arriving with no anchor, 1 tab\(s\) other than the open one \(#overview\) have the orange line/);
  assert.match(problems(page(), `${PAGE_CSS}.file-tab:last-child{height:40px}`), /arriving with no anchor, the tabs other than the open one \(#overview\) are not all alike/);
  // The folders behind (ticket #111): with the tab k open, the tab i on the slice of depth i before
  // it, i − 1 after it — every anchor of a page of seven blocks, the most a page has, played.
  const SEVEN = ['overview', 'measurements', 'example', 'assembly', 'setup', 'usage', 'status'];
  assert.equal(problems(page({ ids: SEVEN })), '', 'seven blocks, six folders behind: every depth');
  assert.equal(problems(page({ ids: [...SEVEN, 'more'] })), '', 'eight, the most THE MECHANISM counts');
  // The order of the depths false: the tabs before the open one left at the depth of their place
  // (one nearer), or all on the nearest folder — a tab on another folder than its own.
  const noBefore = PAGE_CSS.replace(/\.file:has\(\.file-sheets > :nth-child\((\d)\) ~ :target, \.file-sheets > :nth-child\(\d\) ~ \* :target\) \.file-tab:nth-child\(\d\) \{\s*margin-bottom: [\d.]+px;\s*\}/g, '');
  assert.notEqual(noBefore, PAGE_CSS);
  const before = problems(page({ ids: SEVEN }), noBefore);
  assert.match(before, /arriving with #setup, the tab #measurements stands 5\.5 px over the band's bottom, on the slice of depth 1, expected on the slice of depth 2 \(its top edge 9\.5 px over it\): with #setup open, the tabs before it at their own depth, those after it one depth nearer — each on its own folder \(ticket #111\)/);
  assert.doesNotMatch(before, /arriving with no anchor, the tab/, 'without an anchor no tab is before the open one');
  const flat = PAGE_CSS.replace(/(\.file(?::has\([^{]*\))? \.file-tab:nth-child\(\d\) \{\s*)margin-bottom: [\d.]+px;/g, '$1margin-bottom: 1.5px;');
  assert.notEqual(flat, PAGE_CSS);
  assert.match(problems(page({ ids: SEVEN }), flat), /arriving with no anchor, the tab #example stands 5\.5 px over the band's bottom, on the slice of depth 1, expected on the slice of depth 2 \(its top edge 9\.5 px over it\)/, 'all on the nearest folder: the pile of before');
  const shiftedDepth = PAGE_CSS.replace('.file .file-tab:nth-child(4) {\n      margin-bottom: 9.5px;', '.file .file-tab:nth-child(4) {\n      margin-bottom: 11px;');
  assert.notEqual(shiftedDepth, PAGE_CSS);
  assert.match(problems(page({ ids: SEVEN }), shiftedDepth), /arriving with no anchor, the tab #assembly stands 15 px over the band's bottom, on no slice, expected on the slice of depth 3/, 'floating over its folder');
  // The slices of a page: one folder missing, two at one level.
  assert.match(problems(page({ ids: SEVEN }).replace('<span class="file-slice" aria-hidden="true" data-file-slice="6"></span>', '')), /arriving with no anchor, the tab #status is at the depth 6, and the band has no slice of that depth \[data-file-slice="6"\] \(5 folder\(s\) behind\): its folder is missing/);
  assert.match(problems(page({ ids: SEVEN }), `${PAGE_CSS}.file-slice[data-file-slice='3']{height:9.5px}`), /the slice of depth 3 \[data-file-slice="3"\] is 9\.5 px high, the slice of depth 2 9\.5 px: each folder farther behind stands higher — never two at one level \(ticket #111\)/);
  // The tab of the block shown, not another: rules that mark by the wrong place.
  const shifted = PAGE_CSS.replace(/\.file-tab:nth-child\((\d)\)/g, (m, n) => `.file-tab:nth-child(${Number(n) + 1})`);
  assert.match(problems(page(), shifted), /arriving with #setup, the open tab \(#setup\) has no orange line[\s\S]*1 tab\(s\) other than the open one \(#setup\) have the orange line/);
  // The tabs and the blocks: one tab per block, in their order; every block in the sheets.
  assert.match(problems(page({ tabs: ['overview', 'measurements', 'setup', 'status', 'conditions'] })), /the tabs go to \["#overview","#measurements","#setup","#status","#conditions"\], the blocks are \["#overview","#measurements","#setup","#status"\]: one tab per block, in their order/, '« Conditions » back as a tab');
  assert.match(problems(page({ tabs: ['overview', 'setup', 'measurements', 'status'] })), /one tab per block, in their order/);
  assert.match(problems(page({ extra: block('usage') })), /the sheets \[data-file-sheets\] hold 4 element\(s\), the page 5 block\(s\): every block, and nothing else, is a child of the sheets/);
  assert.match(problems(page().replace(' data-file-tabs ', ' ')), /1 sheet\(s\) \[data-file-sheets\] and 0 band\(s\) of filing tabs/);
  // A link of the manual to no block.
  assert.match(problems(page().replace('href="#setup">Setup', 'href="#chimera">Setup').replace('<h1 data-product-name>', '<h1 id="chimera" data-product-name>')), /a link of the manual goes to #chimera, which is no block nor in one: it opens no tab/);
  // The band's one layout (ticket #100): nothing moved by a state — the room on the row's left (ticket
  // #109) neither, set on the row or on the root.
  assert.doesNotMatch(PAGE_CSS, /data-js|data-stuck/, 'no rule of the page on the band\'s state');
  assert.match(problems(page(), `${PAGE_CSS}.file-band[data-stuck] .file-tab{padding:6px 8px}`), /with JavaScript, the band stuck, the tab #overview has padding-right "8px", without JavaScript "12px": a rule on the band's state changes its layout/);
  assert.match(problems(page(), `${PAGE_CSS}.file-band[data-stuck]{height:40px}`), /with JavaScript, the band stuck, the band has height "40px", without JavaScript "var\(--file-band-h\)"/);
  assert.match(problems(page(), `${PAGE_CSS}.file-band[data-js] .file-tabs{flex:none}`), /with JavaScript, the band not stuck, the row of the tabs has flex "none", without JavaScript "1 0 auto"[\s\S]*with JavaScript, the band stuck, the row of the tabs has flex "none"/);
  assert.match(problems(page(), `${PAGE_CSS}.file-band[data-stuck] .file-room{flex:none}`), /with JavaScript, the band stuck, <span class="file-room"> in the band has flex "none", without JavaScript "0 1 var\(--file-band-reserve\)": a rule on the band's state changes its layout/, 'the reserve dropped once stuck');
  assert.match(problems(page(), `${PAGE_CSS}.file-band:not([data-js]) .file-room{flex:none}`), /with JavaScript, the band not stuck, <span class="file-room"> in the band has flex "0 1 var\(--file-band-reserve\)", without JavaScript "none"/, 'a rule of the state without JavaScript');
  assert.match(problems(page(), `${PAGE_CSS}html:has(.file-band[data-stuck]){--file-band-reserve:0px}`), /`html:has\(\.file-band\[data-stuck\]\)` sets --file-band-reserve on a state of the band: a length its layout reads changes with the state/, 'the reserve changed on the root by the state');
  assert.match(problems(page(), `${PAGE_CSS}@media (max-width:859.98px){.file-band[data-stuck] .file-tab{margin:0}}`), /the band stuck, the tab #overview has margin-right "0", without JavaScript .* — at 320, 640, 859 px/, 'at its widths');
  assert.equal(problems(page(), `${PAGE_CSS}.file-band[data-stuck]{box-shadow:0 2px 0 var(--ink)}.file-band[data-stuck] .file-tab{color:var(--ink);background-color:var(--cream)}`), '', 'what only paints may change with the state');
  // The label of the name (tickets #96, #100) gone (ticket #109): back in the band, whatever it says, it fails.
  assert.doesNotMatch(page(), /data-file-band-name/);
  const labelled = page().replace('<div class="file-tabs"', '<span class="file-band-name" aria-hidden="true" data-file-band-name>Chimera</span><div class="file-tabs"');
  assert.notEqual(labelled, page());
  assert.match(problems(labelled), /1 label\(s\) of the name \[data-file-band-name\] in the band \("Chimera"\), expected none: the room it held is the row's reserve, the sheet's band says the name \(ticket #109\)/);
  assert.match(problems(labelled.replace('>Chimera</span>', '>Chimer</span>')), /1 label\(s\) of the name \[data-file-band-name\] in the band \("Chimer"\), expected none/);
});

// 4 ------------------------------------------------------------------------------------------------
test('4. the guard at every width and in every language: a rule of one width, or of the language the button shows, that changes the block shown fails, at its widths, in its language', () => {
  const narrow = `${PAGE_CSS}@media (max-width:859.98px){.file-sheets>:first-child{display:none}}`;
  assert.match(problems(page(), narrow), /arriving with no anchor, the blocks shown are \[\], expected \["overview"\] alone .* — at 320, 640, 859 px/);
  // A page in two languages: the root marked by the button, in each.
  const twoLangs = page().replace('<h1 data-product-name>Chimera</h1>', '<h1 data-product-name>Chimera</h1><p data-lang-group="en fr"><span class="lang-version" lang="en">A</span><span class="lang-version" lang="fr" data-lang-off>B</span></p>');
  assert.equal(problems(twoLangs), '');
  const french = `${PAGE_CSS}html[data-lang-shown="fr"] .file-sheets>:first-child{display:none}`;
  const said = problems(twoLangs, french);
  assert.match(said, /arriving with no anchor, the blocks shown are \[\], expected \["overview"\] alone .* \(read in fr\)/);
  assert.doesNotMatch(said, /\(read in en\)/, 'the English reader is not concerned');
});

// 5 ------------------------------------------------------------------------------------------------
const built = existsSync(join(DIST, 'chimera', 'index.html'));
const sheetsCss = () => readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, '_astro', f), 'utf8')).join('\n');
const inline = (html) => [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');

test('5. the built pages (dist/): every product page passes, read with the CSS of the build — a band exactly on the pages with a block —; Chimera\'s, with the rules of the tabs taken out of the built CSS, fails', { skip: !built && 'no dist/chimera/index.html: run the build first' }, async () => {
  const { loadBuiltCatalog } = await import('../zurp-o-matic/catalog/built.mjs');
  const { products } = await loadBuiltCatalog({ root: ROOT });
  const css = sheetsCss();
  let banded = 0;
  for (const p of products) {
    const html = readFileSync(join(DIST, p.slug, 'index.html'), 'utf8');
    assert.deepEqual(tabsMechanismProblems(html, `${css}\n${inline(html)}`, p), [], p.slug);
    if (/\sdata-file-tabs[\s>=]/.test(html)) banded++;
    assert.equal(/\sdata-file-tabs[\s>=]/.test(html), /\sdata-block="block"/.test(html), `${p.slug}: a band exactly with a block`);
  }
  assert.ok(banded >= 5 && banded < products.length, `${banded} page(s) with a band, of ${products.length}`);
  // Chimera: its seven blocks; the built CSS without the rules that hide them, or that open a tab.
  const chimera = products.find((p) => p.slug === 'chimera');
  const html = readFileSync(join(DIST, 'chimera', 'index.html'), 'utf8');
  const all = `${css}\n${inline(html)}`;
  const hiding = all.replace(/[^{}]*:target[^{}]*\{display:none\}/g, '');
  assert.notEqual(hiding, all, 'the rules that hide the blocks are in the built CSS');
  assert.match(tabsMechanismProblems(html, hiding, chimera).join('\n'), /arriving with no anchor, the blocks shown are \["overview","measurements","example","assembly","setup","usage","status"\], expected \["overview"\] alone/);
  const opening = all.replace(/border-top:3px solid var\(--orange\)/g, 'border-top:1.5px solid var(--brown)');
  assert.notEqual(opening, all, 'the open tab\'s line is in the built CSS');
  assert.match(tabsMechanismProblems(html, opening, chimera).join('\n'), /arriving with #conditions, the open tab \(#measurements\) has no orange line on its top/);
});

// 6 ------------------------------------------------------------------------------------------------
/** Tabs `widths` px wide, 6 px apart, in a row whose padding is TAB_ROOM: their left and right in it. */
const laid = (...widths) => {
  let x = TAB_ROOM;
  return widths.map((w) => {
    const left = x;
    x += w + 6;
    return { left, right: left + w };
  });
};

test('6. the arrows of the row (ticket #189, src/lib/file-tabs.mjs): whether the tabs hold in the whole band, the sides with a tab hidden or cut, where a click takes the row — each click brings the next tab in whole, and the clicks reach the last one, at every width', () => {
  const tabs = laid(100, 80, 120, 90); // 6–106, 112–192, 198–318, 324–414: 420 px with the room of the rings
  assert.equal(rowOverflows({ tabs, width: 420, room: TAB_ROOM }), false, 'they hold, to the pixel');
  assert.equal(rowOverflows({ tabs, width: 419, room: TAB_ROOM }), true, 'a pixel short');
  const centred = tabs.map(({ left, right }) => ({ left: left + 50, right: right + 50 }));
  assert.equal(rowOverflows({ tabs: centred, width: 420, room: TAB_ROOM }), false, 'centred: their place in the row says nothing');
  assert.equal(rowOverflows({ tabs: [], width: 0, room: TAB_ROOM }), false);

  const at = (scrollLeft, width) => ({ scrollLeft, width, tabs });
  assert.deepEqual(cutSides(at(0, 420)), { start: false, end: false }, 'all seen');
  assert.deepEqual(cutSides(at(0, 300)), { start: false, end: true });
  assert.deepEqual(cutSides(at(120, 300)), { start: true, end: false }, 'at the end');
  assert.deepEqual(cutSides(at(60, 300)), { start: true, end: true });
  assert.deepEqual(cutSides(at(6, 409)), { start: false, end: false }, 'the row\'s padding alone out of view: no tab cut');
  assert.deepEqual(cutSides(at(8, 420)), { start: true, end: false }, 'the first cut by 2 px');
  assert.deepEqual(cutSides(at(0, 412)), { start: false, end: true }, 'the last cut by 2 px');

  const go = (side, scrollLeft, width, list = tabs) => scrollLeftToward({ side, scrollLeft, width, tabs: list, room: TAB_ROOM, max: Math.max(0, list.at(-1).right + TAB_ROOM - width) });
  assert.equal(go('end', 0, 200), 192, 'the third, hidden, to the left side');
  assert.equal(go('end', 0, 150), 106, 'the second, cut, to the left side');
  assert.equal(go('end', 0, 300), 120, 'no farther than the end');
  assert.equal(go('end', 120, 300), 120, 'nothing left on that side: no move');
  assert.equal(go('start', 220, 200), 124, 'the third, cut, to the right side');
  assert.equal(go('start', 0, 200), 0, 'nothing left on that side: no move');
  assert.equal(go('start', 106, 150), 0, 'never under 0');

  // From either end, at every width a tab holds in: each click shows the tab it was asked for whole,
  // its ring with it, and the clicks reach the other end.
  const whole = (tab, scrollLeft, width) => tab.left - 4 >= scrollLeft && tab.right + 4 <= scrollLeft + width;
  const FR = laid(198, 118, 112, 130, 96, 138, 82); // seven tabs, near the French ones
  for (let width = 210; width < 800; width++) {
    for (const side of ['end', 'start']) {
      const max = Math.max(0, FR.at(-1).right + TAB_ROOM - width);
      let scrollLeft = side === 'end' ? 0 : max;
      let clicks = 0;
      while (cutSides({ scrollLeft, width, tabs: FR })[side]) {
        const wanted = side === 'end' ? FR.find((t) => t.right > scrollLeft + width) : FR.findLast((t) => t.left < scrollLeft);
        scrollLeft = go(side, scrollLeft, width, FR);
        assert.ok(whole(wanted, scrollLeft, width), `${width} px, ${side}: the tab at ${wanted.left} whole at ${scrollLeft}`);
        assert.ok(++clicks <= FR.length, `${width} px, ${side}: the clicks end`);
      }
      const last = side === 'end' ? FR.at(-1) : FR[0];
      assert.ok(last.left >= scrollLeft - 0.5 && last.right <= scrollLeft + width + 0.5, `${width} px: the ${side} reached`);
    }
  }
  // A tab wider than the row (a reader's larger text): a click still moves on, and reaches the end.
  const wide = laid(100, 400, 90);
  assert.equal(go('end', 0, 200, wide), 106, 'its left side first');
  assert.equal(go('end', 106, 200, wide), 414, 'then the next one, at the end');
  assert.equal(go('end', 0, 200, laid(400)), 212, 'alone: its end');
  assert.equal(go('start', 414, 200, wide), 106, 'and back');

  // The page's script: the arrows' state on the arrows, the row alone moved, at once when asked.
  const script = readFileSync(join(ROOT, 'src', 'pages', '[slug]', 'index.astro'), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.match(script, /row\.scrollTo\(\{ left: scrollLeftToward\(/, 'a click moves the row, not the page');
  assert.match(script, /matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches/);
  assert.match(script, /behavior: still \? 'instant' : 'smooth'/);
  assert.match(script, /row\.addEventListener\('scroll', point/);
  assert.match(script, /\[band, \.\.\.tabs\]\.forEach\(\(el\) => moved\.observe\(el\)\)/, 'the window, the language and the fonts change their size');
  assert.match(script, /addEventListener\('focusin', [\s\S]*?tab\.matches\(':focus-visible'\)/, 'a tab the keyboard reaches, never one pressed');
  assert.doesNotMatch(script, /\.focus\(|scrollIntoView|window\.scroll/, 'neither the focus nor the page');
});

// 7 ------------------------------------------------------------------------------------------------
const arrowProblems = (html, css = PAGE_CSS) => tabArrowsProblems(html, `*{box-sizing:border-box}${css}`, CHIMERA).join('\n');

test('7. the guard of the arrows (scripts/lib/check-tabs.mjs, tabArrowsProblems): the page as the site writes it passes; an arrow missing or misplaced, shown without JavaScript, laid over the row, too small, taking too much of a narrow screen, drawn with nothing left on its side, a stop of the Tab key, fails', () => {
  assert.equal(arrowProblems(page()), '', 'as written');
  assert.equal(arrowProblems('<html><body><main class="file"></main></body></html>'), '', 'no band, no arrow');
  // Missing, or not on its side of the row.
  assert.match(arrowProblems(page().replace(ARROW_END, '')), /the band of the filing tabs holds \["start","the row"\], 1 arrow\(s\) \[data-file-arrow\] on the page, expected \["start","the row","end"\]: without them nothing says the row scrolls/);
  assert.match(arrowProblems(page().replace(ARROW_START, '').replace(ARROW_END, '')), /holds \["the row"\], 0 arrow\(s\)/);
  assert.match(arrowProblems(page().replace(ARROW_START, '').replace(ARROW_END, ARROW_END + ARROW_START)), /holds \["the row","end","start"\], 2 arrow\(s\)/);
  // Shown without JavaScript: `hidden` not written, or a rule over it.
  const bare = arrowProblems(page().replace(ARROW_END, ARROW_END.replace(' hidden', '')));
  assert.match(bare, /^dist\/chimera\/index\.html: without JavaScript, the arrow \[data-file-arrow="end"\] shows: it would do nothing — only the page's script shows it \(ticket #189\)$/, 'alone');
  assert.match(arrowProblems(page(), `${PAGE_CSS}.file-arrow{display:flex}`), /without JavaScript, the arrow \[data-file-arrow="start"\] shows/);
  assert.match(arrowProblems(page(), `${PAGE_CSS}@media (max-width:859.98px){.file-arrow{display:flex}}`), /without JavaScript, the arrow \[data-file-arrow="start"\] shows.* — at 320, 640, 859 px/, 'at its widths');
  // Shown by the script: seen, and covering nothing.
  assert.match(arrowProblems(page(), PAGE_CSS.replace('.file-arrow:not([hidden]) {\n    display: flex;', '.file-arrow:not([hidden]) {\n    display: none;')), /the arrow \[data-file-arrow="start"\], shown by the page's script \(`hidden` taken off\), does not show \(display "none"/);
  assert.match(arrowProblems(page(), `${PAGE_CSS}.file-arrow{position:absolute}`), /the arrow \[data-file-arrow="end"\] is not in the band's flow beside the row \(position "absolute", .*\): laid over the row, it covers the open tab or a tab focused, or its ring/);
  assert.match(arrowProblems(page(), `${PAGE_CSS}.file-arrow[data-file-arrow='end']{margin-left:-20px}`), /the arrow \[data-file-arrow="end"\] is not in the band's flow .*margins \["-20px","0"\]/);
  assert.match(arrowProblems(page(), `${PAGE_CSS}.file-arrow{width:20px}`), /the arrow \[data-file-arrow="start"\] is \["20px","32px"\] wide and high, expected 24 px each way at least/);
  assert.match(arrowProblems(page(), `${PAGE_CSS}.file-arrow{width:40px}`), /at 320 px the arrows leave the row of the tabs 188 px, expected 194 px at least: the widest tab, 182 px, with the room of its ring on each side/);
  const kept = PAGE_CSS.replace('.file-arrow:not([hidden]) ~ .file-tabs {\n    flex: 1 1 auto;', '.file-arrow:not([hidden]) ~ .file-tabs {\n    flex: 1 0 auto;');
  assert.notEqual(kept, PAGE_CSS);
  assert.match(arrowProblems(page(), kept), /with the arrows shown, the row of the tabs does not take what they leave it \(flex "1 0 auto", min-width "0"\): it runs under an arrow, or out of the band/);
  assert.match(arrowProblems(page(), `${PAGE_CSS}.file-arrow:not([hidden])~.file-room{display:block}`), /does not take what they leave it \(.*, the room on its left still there\)/);
  assert.match(arrowProblems(page(), PAGE_CSS.replace('visibility: hidden;', '')), /the arrow \[data-file-arrow="start"\] with nothing left on its side \(\[data-idle\]\) is not left undrawn in its place/);
  assert.match(arrowProblems(page(), `${PAGE_CSS}.file-arrow[data-idle]{display:none}`), /is not left undrawn in its place .*a row that changes width as it scrolls/);
  // The pointer's alone.
  assert.match(arrowProblems(page().replace(ARROW_END, '<button type="button" class="file-arrow" data-file-arrow="end" hidden></button>')), /the arrow \[data-file-arrow="end"\] is not hidden from screen readers[\s\S]*the arrow \[data-file-arrow="end"\] is a <button>: the Tab key would stop at it/);
});

// 8 ------------------------------------------------------------------------------------------------
test('8. scripts/check-dist.mjs runs the guards of the room that gives way and of the arrows (ticket #189): on altered copies of dist/, the room fixed again, the arrows gone from the built page, an arrow shown without JavaScript, each refused by its own message', { skip: !built && 'no dist/chimera/index.html: run the build first' }, async () => {
  await assertRefused([
    {
      what: 'the room fixed again',
      alter: (copy) => copy.editCss(/\.file-room\b[^{}]*\{[^}]*flex:0 1 var\(--file-band-reserve\)/, (css) => css.replace('flex:0 1 var(--file-band-reserve)', 'flex:0 0 var(--file-band-reserve)')),
      said: [/the room on the left of the row of the filing tabs is fixed \(`\.file-room` has flex-shrink 0\): it gives way to the tabs, down to nothing, before the row scrolls \(ticket #189\)/],
    },
    {
      what: 'the arrows gone from a built page',
      alter: (copy) => copy.edit(join('chimera', 'index.html'), (html) => html.replace(/<span\b[^>]*\sdata-file-arrow="[^"]*"[^>]*><\/span>/g, '')),
      said: ['dist/chimera/index.html: the band of the filing tabs holds ["the row"], 0 arrow(s) [data-file-arrow] on the page'],
    },
    {
      what: 'an arrow shown without JavaScript, on another page',
      alter: (copy) => copy.edit(join('basilisk', 'index.html'), (html) => html.replace(/(<span\b[^>]*\sdata-file-arrow="end"[^>]*?)\shidden(?=[\s>])/, '$1')),
      said: ['dist/basilisk/index.html: without JavaScript, the arrow [data-file-arrow="end"] shows: it would do nothing'],
    },
  ]);
});
