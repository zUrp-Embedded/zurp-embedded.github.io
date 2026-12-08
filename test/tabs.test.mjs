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

import { TAB_ROOM, scrollLeftShowing, shownIndex } from '../src/lib/file-tabs.mjs';
import { PARTS, WIDTHS, descendants, matches, parseHtml, preludeMeets, tabsMechanismProblems } from '../scripts/lib/check-tabs.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const styles = (file) => [...readFileSync(resolve(ROOT, file), 'utf8').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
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
  assert.equal(preludeMeets('@media (max-width:639.98px)', 639), true);
  assert.equal(preludeMeets('@media (width<640px)', 640), false);
  assert.equal(preludeMeets('@media (400px<width<=700px)', 700), true);
  assert.equal(preludeMeets('@media (prefers-reduced-motion:reduce)', 320), false, 'a feature other than the width: not the page at rest');
  assert.equal(preludeMeets('@supports selector(:has(*))', 320), true);
  assert.deepEqual(WIDTHS, [320, 639, 640, 860, 1280, 1600]);
  assert.deepEqual(PARTS, { sheets: 'data-file-sheets', band: 'data-file-tabs', tab: 'data-file-tab', name: 'data-file-band-name', js: 'data-js', stuck: 'data-stuck' });
});

// 3 ------------------------------------------------------------------------------------------------
const block = (id, inner = '') => `<section class="block" id="${id}" aria-labelledby="${id}-title" data-block="block"><div class="block-band" data-block="band"><h2 id="${id}-title" data-section-title>${id}</h2></div><div data-block="body">${inner}</div></section>`;
const tab = (id) => `<a class="file-tab" href="#${id}" data-file-tab>${id}</a>`;
/** The folders behind in the band (ticket #111): a slice per other block, no cap, the farthest first. */
const pile = (ids) => Math.max(ids.length - 1, 0);
const slices = (n) => Array.from({ length: n }, (_, i) => `<span class="file-slice" aria-hidden="true" data-file-slice="${n - i}"></span>`).join('');
/** A page with a manual, its blocks and its band as src/pages/[slug]/index.astro writes them. */
const page = ({ ids = ['overview', 'measurements', 'setup', 'status'], tabs = ids, extra = '' } = {}) =>
  '<!DOCTYPE html><html lang="en"><body><header class="shell-compact shell-stick"></header><main class="file"><section class="top"><div class="head" data-page-head><h1 data-product-name>Chimera</h1></div></section>' +
  `<div class="sheets" data-sheets><nav class="file-band" aria-label="Chimera file" data-file-tabs data-file-pile="${pile(ids)}">${slices(pile(ids))}` +
  `<div class="file-tabs" data-file-tabs-row>${tabs.map(tab).join('')}</div></nav><div class="file-sheets" data-file-sheets>` +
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
  // it, i − 1 after it — every anchor of a page of six blocks, the most a page has, played.
  const SIX = ['overview', 'measurements', 'assembly', 'setup', 'usage', 'status'];
  assert.equal(problems(page({ ids: SIX })), '', 'six blocks, five folders behind: every depth');
  assert.equal(problems(page({ ids: [...SIX, 'more', 'most'] })), '', 'eight, the most THE MECHANISM counts');
  // The order of the depths false: the tabs before the open one left at the depth of their place
  // (one nearer), or all on the nearest folder — a tab on another folder than its own.
  const noBefore = PAGE_CSS.replace(/\.file:has\(\.file-sheets > :nth-child\((\d)\) ~ :target, \.file-sheets > :nth-child\(\d\) ~ \* :target\) \.file-tab:nth-child\(\d\) \{\s*margin-bottom: [\d.]+px;\s*\}/g, '');
  assert.notEqual(noBefore, PAGE_CSS);
  const before = problems(page({ ids: SIX }), noBefore);
  assert.match(before, /arriving with #setup, the tab #measurements stands 5\.5 px over the band's bottom, on the slice of depth 1, expected on the slice of depth 2 \(its top edge 9\.5 px over it\): with #setup open, the tabs before it at their own depth, those after it one depth nearer — each on its own folder \(ticket #111\)/);
  assert.doesNotMatch(before, /arriving with no anchor, the tab/, 'without an anchor no tab is before the open one');
  const flat = PAGE_CSS.replace(/(\.file(?::has\([^{]*\))? \.file-tab:nth-child\(\d\) \{\s*)margin-bottom: [\d.]+px;/g, '$1margin-bottom: 1.5px;');
  assert.notEqual(flat, PAGE_CSS);
  assert.match(problems(page({ ids: SIX }), flat), /arriving with no anchor, the tab #assembly stands 5\.5 px over the band's bottom, on the slice of depth 1, expected on the slice of depth 2 \(its top edge 9\.5 px over it\)/, 'all on the nearest folder: the pile of before');
  const shiftedDepth = PAGE_CSS.replace('.file .file-tab:nth-child(4) {\n      margin-bottom: 9.5px;', '.file .file-tab:nth-child(4) {\n      margin-bottom: 11px;');
  assert.notEqual(shiftedDepth, PAGE_CSS);
  assert.match(problems(page({ ids: SIX }), shiftedDepth), /arriving with no anchor, the tab #setup stands 15 px over the band's bottom, on no slice, expected on the slice of depth 3/, 'floating over its folder');
  // The slices of a page: one folder missing, two at one level.
  assert.match(problems(page({ ids: SIX }).replace('<span class="file-slice" aria-hidden="true" data-file-slice="5"></span>', '')), /arriving with no anchor, the tab #status is at the depth 5, and the band has no slice of that depth \[data-file-slice="5"\] \(4 folder\(s\) behind\): its folder is missing/);
  assert.match(problems(page({ ids: SIX }), `${PAGE_CSS}.file-slice[data-file-slice='3']{height:9.5px}`), /the slice of depth 3 \[data-file-slice="3"\] is 9\.5 px high, the slice of depth 2 9\.5 px: each folder farther behind stands higher — never two at one level \(ticket #111\)/);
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
  assert.match(problems(page(), `${PAGE_CSS}.file-band[data-js] .file-tabs{flex:none}`), /with JavaScript, the band not stuck, the row of the tabs has flex "none", without JavaScript "1 1 0"[\s\S]*with JavaScript, the band stuck, the row of the tabs has flex "none"/);
  assert.match(problems(page(), `${PAGE_CSS}.file-band[data-stuck] .file-tabs{margin-left:0}`), /with JavaScript, the band stuck, the row of the tabs has margin-left "0", without JavaScript "var\(--file-band-reserve\)": a rule on the band's state changes its layout/, 'the reserve dropped once stuck');
  assert.match(problems(page(), `${PAGE_CSS}.file-band:not([data-js]) .file-tabs{margin-left:0}`), /with JavaScript, the band not stuck, the row of the tabs has margin-left "var\(--file-band-reserve\)", without JavaScript "0"/, 'a rule of the state without JavaScript');
  assert.match(problems(page(), `${PAGE_CSS}html:has(.file-band[data-stuck]){--file-band-reserve:0px}`), /`html:has\(\.file-band\[data-stuck\]\)` sets --file-band-reserve on a state of the band: a length its layout reads changes with the state/, 'the reserve changed on the root by the state');
  assert.match(problems(page(), `${PAGE_CSS}@media (max-width:639.98px){.file-band[data-stuck] .file-tab{margin:0}}`), /the band stuck, the tab #overview has margin-right "0", without JavaScript .* — at 320, 639 px/, 'at its widths');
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
  const narrow = `${PAGE_CSS}@media (max-width:639.98px){.file-sheets>:first-child{display:none}}`;
  assert.match(problems(page(), narrow), /arriving with no anchor, the blocks shown are \[\], expected \["overview"\] alone .* — at 320, 639 px/);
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
  // Chimera: its six blocks; the built CSS without the rules that hide them, or that open a tab.
  const chimera = products.find((p) => p.slug === 'chimera');
  const html = readFileSync(join(DIST, 'chimera', 'index.html'), 'utf8');
  const all = `${css}\n${inline(html)}`;
  const hiding = all.replace(/[^{}]*:target[^{}]*\{display:none\}/g, '');
  assert.notEqual(hiding, all, 'the rules that hide the blocks are in the built CSS');
  assert.match(tabsMechanismProblems(html, hiding, chimera).join('\n'), /arriving with no anchor, the blocks shown are \["overview","measurements","assembly","setup","usage","status"\], expected \["overview"\] alone/);
  const opening = all.replace(/border-top:3px solid var\(--orange\)/g, 'border-top:1.5px solid var(--brown)');
  assert.notEqual(opening, all, 'the open tab\'s line is in the built CSS');
  assert.match(tabsMechanismProblems(html, opening, chimera).join('\n'), /arriving with #conditions, the open tab \(#measurements\) has no orange line on its top/);
});
