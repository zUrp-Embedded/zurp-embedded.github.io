// SOURCE: zurp-astronomics-site — the tests of the guard of the site's styles (ticket #117): nothing tilted but the two stamps of a product page and its slip clipped onto the poster; nothing moving under the pointer but that signature; ↗ on every link opening a new tab, on no other
// AUTHOR: engineer
// DATE: 2026-10-21
// STATUS: active
//
// Run with `npm test`. The CSS below is written as Astro minifies it (scope attributes, no spaces),
// one case per rule of scripts/lib/check-style.mjs; scripts/check-dist.mjs runs the same checks on
// the real dist/.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { existsSync, readFileSync, readdirSync } from 'node:fs';

import { INSTALL_COMMAND, RESERVE, ROW_ENDS, TILTED, TOP_POSTER, WIDE_FROM, cssRules, fileBandReserveProblems, fileTableProblems, fileTabsRowProblems, inlineStyles, installCommandStyleProblems, newTabProblems, styleProblems, topStyleProblems } from '../scripts/lib/check-style.mjs';
import { siteContent } from '../src/lib/content.mjs';
import { cascadeOf, elementsOf, mediaMatches, pathOf } from '../scripts/lib/check-reflow.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const check = (css) => styleProblems(css, 'x.css');

test('1. the rules of a stylesheet: through @media and @supports, not @keyframes; a data: URI with « ; » is one value', () => {
  const rules = cssRules('@import "a.css";.a[data-astro-cid-x],.b{color:red;background:url(data:image/svg+xml;utf8,<svg/>)}@media (min-width:1px){.c{transform:none}}@keyframes k{to{transform:rotate(9deg)}}');
  assert.deepEqual(rules.map((r) => r.selectors), [['.a[data-astro-cid-x]', '.b'], ['.c']]);
  assert.equal(rules[0].declarations.length, 2);
});

test('2. straight: no rule tilts anything but the « MEASURED » and « SPECIMEN » stamps of a product page (.measured-stamp, .specimen-stamp) and its slip clipped onto the poster (.pinned-slip); rotate(0) is straight', () => {
  // The exceptions, as the product page writes them, phone layout included.
  const exceptions =
    '.stamp[data-astro-cid-j7pv25f6]{transform:rotate(0deg)}' +
    '.measured-stamp[data-astro-cid-m3lpitsj]{transform:rotate(-6deg)}' +
    '.specimen-stamp[data-astro-cid-m3lpitsj]{transform:rotate(-6deg)}' +
    '.pinned-slip[data-astro-cid-p]{transform:rotate(1.4deg)}@media (max-width:859.98px){.pinned-slip[data-astro-cid-p]{transform:rotate(1.2deg)}}';
  assert.deepEqual(check(exceptions), []);
  assert.deepEqual(
    TILTED,
    ['measured-stamp', 'specimen-stamp', 'pinned-slip'],
    'the stamp added by ticket #10, its SPECIMEN twin by ticket #29, the slip clipped askew onto the poster by ticket #65 (the tilt the human validated with the layout « D · Mix », 2026-12-05); no other',
  );
  // The slip's wrapper tilts, nothing of it alone: its clip, the slip itself, its sheet stay straight.
  for (const part of ['clip', 'slip', 'slip-wrap', 'sheet', 'mount', 'poster', 'board']) assert.match(check(`.${part}[data-astro-cid-p]{transform:rotate(1.4deg)}`).join('\n'), /tilts/, `.${part}`);
  // The page's own style tilts the slip on the board, nothing else (src/pages/[slug]/index.astro).
  const page = inlineStyles(readFileSync(resolve(ROOT, 'src', 'pages', '[slug]', 'index.astro'), 'utf8'));
  assert.equal(check(page).join('\n'), '', 'src/pages/[slug]/index.astro');
  assert.match(page, /\.pinned-slip \{[^}]*transform: rotate\(1\.4deg\)/);
  assert.match(check(page.replace('.pinned-slip {', '.board-slip {')).join('\n'), /`\.board-slip` tilts \(transform: rotate\(1\.4deg\)\)/, 'out of the list, the same tilt is refused');
  assert.match(check('.specimen[data-astro-cid-m3lpitsj]{transform:rotate(-6deg)}').join('\n'), /tilts/, 'only the stamp\'s own class');
  // Only the stamp itself: its parts, and a class that only starts like it, stay straight.
  assert.match(check('.stamp-title[data-astro-cid-m3lpitsj]{transform:rotate(-6deg)}').join('\n'), /tilts/);
  assert.match(check('.measured-stamps{transform:rotate(-6deg)}').join('\n'), /tilts/);
  assert.match(check('.measured{transform:rotate(-6deg)}').join('\n'), /tilts/);
  // The footer's sticker left the list with the sticker itself (ticket #6): it may no longer tilt.
  assert.match(check('.lowtech-panel[data-astro-cid-sz7xmlte]{transform:rotate(-2deg)}').join('\n'), /`\.lowtech-panel\[data-astro-cid-sz7xmlte\]` tilts/);
  // A title band, a tab, a stamp, a matrix and the `rotate` property: all tilted, all refused.
  assert.match(check('html.z2 .z2-band{transform:rotate(-2.2deg)}').join('\n'), /`html\.z2 \.z2-band` tilts/);
  assert.match(check('.manual-tab[data-astro-cid-a]:nth-child(2n){transform:rotate(.5deg)}').join('\n'), /tilts/);
  assert.match(check('.badge[data-astro-cid-b]{rotate:1deg}').join('\n'), /tilts \(rotate: 1deg\)/);
  assert.match(check('.x{transform:matrix(.99,.02,-.02,.99,0,0)}').join('\n'), /tilts/);
  assert.match(check('.x{transform:skew(2deg)}').join('\n'), /tilts/);
  // The home page's prefers-reduced-motion block (ticket #117 § 6): it must not tilt the stamp back.
  assert.match(check('@media (prefers-reduced-motion:reduce){.stamp[data-astro-cid-j7pv25f6]:hover{transform:rotate(-1.5deg)}}').join('\n'), /`\.stamp\[data-astro-cid-j7pv25f6\]:hover` tilts/);
  // The former home page's poster, its tape and its label left the list with it (ticket #242).
  for (const css of [
    '.affiche[data-astro-cid-j7pv25f6]{transform:rotate(-1.5deg)}',
    '.tape[data-astro-cid-j7pv25f6].tl{transform:translate(-42%,-38%) rotate(-42deg)}',
    '@media (max-width:760px){.cartel[data-astro-cid-j7pv25f6]{transform:rotate(.6deg)}}',
  ]) assert.match(check(css).join('\n'), /tilts .* — only \.measured-stamp, \.specimen-stamp, \.pinned-slip may/, css);
});

test('3. still under the pointer: no :hover rule moves anything; a state (the selected tab) is not a hover', () => {
  // The footer's sticker, once the one exception, is gone with the sticker (ticket #6).
  assert.match(check('.lowtech-link[data-astro-cid-s]:hover .lowtech-panel[data-astro-cid-s]{transform:scale(1.1)}').join('\n'), /moves under the pointer .* nothing may/);
  assert.deepEqual(check(".manual-tab[data-astro-cid-a][aria-selected=true]{transform:translateY(-3px)}"), []);
  assert.deepEqual(check('.tile[data-astro-cid-t]:hover .poster[data-astro-cid-t]{box-shadow:0 0 0 3px red}.esp-install:hover{transform:none}'), []);
  for (const css of [
    '.tile[data-astro-cid-t]:hover{transform:translateY(-4px)}',
    '.esp-install[data-astro-cid-e]:hover{transform:translate(-2px,-2px)}',
    '@media (prefers-reduced-motion:no-preference) and (min-width:761px){.affiche[data-astro-cid-j]:hover{transform:scale(1.01)}}',
    '.repo-link:hover{translate:-2px -2px}',
    '.manual-tab:hover{scale:1.05}',
  ]) assert.match(check(css).join('\n'), /moves under the pointer/, css);
});

test('4. the CSS a page carries itself: its <style> and its style="" attributes are read', () => {
  const html = '<html><head><style>.a{transform:rotate(1deg)}</style></head><body><div style="--x: 1; transform: rotate(2deg)"></div></body></html>';
  assert.equal(styleProblems(inlineStyles(html), 'p').length, 2);
});

test('5. ↗ for a new tab: every link with target="_blank" shows content/site.yml `product.newTabArrow` and has rel="noopener"; no other link the site writes shows it — the words of a link of a manual are its project\'s', () => {
  const { newTabArrow } = siteContent(ROOT).product;
  const downloadArrow = '⟶';
  assert.equal(newTabArrow, '↗');
  const html =
    `<a href="https://github.com/o/r" target="_blank" rel="noopener" data-repo-link>GitHub <span aria-hidden="true">${newTabArrow}</span></a>` +
    `<a class="repo-link" href="/r/bench/x/" target="_blank" rel="noopener" data-bench-tab><span>${newTabArrow}</span><span>Ouvrir dans un nouvel onglet</span></a>` +
    `<a class="repo-link" href="https://github.com/o/r/releases/download/v1/r.hex" data-download="hex"><span>${downloadArrow}</span><span>r.hex</span></a>`;
  assert.deepEqual(newTabProblems(html, 'p', newTabArrow), []);
  assert.match(newTabProblems(html.replace(`<span>${newTabArrow}</span><span>Ouvrir`, `<span>${downloadArrow}</span><span>Ouvrir`), 'p', newTabArrow).join('\n'), /"\/r\/bench\/x\/" opens a new tab without ↗/);
  assert.match(newTabProblems(`<a href="/x">x ${newTabArrow}</a>`, 'p', newTabArrow).join('\n'), /shows ↗, it does not open a new tab/);
  assert.match(newTabProblems(`<a href="/x" target="_blank">x ${newTabArrow}</a>`, 'p', newTabArrow).join('\n'), /without rel="noopener"/);
  // A link of a manual, its arrow its project's; the site's own links before and after it are read as ever.
  const own = `<a href="/x">x ${newTabArrow}</a>`;
  const manual = `<section><div class="manual-text" lang="en" data-manual-text><div><p><a href="https://example.org/">Upstream ${newTabArrow}</a></p></div><p>${own.replace('/x', '/y')}</p></div>`;
  assert.deepEqual(newTabProblems(`${manual}</section>`, 'p', newTabArrow), []);
  assert.deepEqual(newTabProblems(`${own}${manual}${own.replace('/x', '/z')}</section>`, 'p', newTabArrow), ['/x', '/z'].map((href) => `p: the link to "${href}" shows ↗, it does not open a new tab`));
  assert.match(newTabProblems('<div data-manual-text><a href="/x" target="_blank" rel="noopener">x</a></div>', 'p', newTabArrow).join('\n'), /opens a new tab without ↗/);
});

test('6. the install command reads whole (ticket #14): its block wraps a long command, breaks a long URL, never scrolls; the product page\'s own style passes', () => {
  const install = (css) => installCommandStyleProblems(css, 'p').join('\n');
  // As Astro minifies the product page's style, and as the page's source writes it.
  const prompt = '.prompt[data-astro-cid-p]{color:var(--mustard)}.prompt[data-astro-cid-p]:before{content:attr(data-prompt)}';
  const block = `.install[data-astro-cid-p] pre[data-astro-cid-p]{padding:13px 16px;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere}${prompt}`;
  assert.equal(install(block), '');
  const page = inlineStyles(readFileSync(resolve(ROOT, 'src', 'pages', '[slug]', 'index.astro'), 'utf8'));
  assert.equal(install(page), '', 'src/pages/[slug]/index.astro');
  assert.equal(INSTALL_COMMAND, '.install pre');
  assert.equal(install(`.install pre{white-space:break-spaces;word-break:break-all}${prompt}`), '');
  // The style of the page before ticket #14: a scroll bar under a command cut at the block's edge.
  const before = install('.install[data-astro-cid-p] pre[data-astro-cid-p]{padding:13px 16px;font-size:14px;overflow-x:auto}');
  assert.match(before, /`\.install pre` scrolls \(overflow-x: auto\)/);
  assert.match(before, /white-space null, expected pre-wrap or break-spaces/);
  assert.match(before, /does not break a long word/);
  // Each half of the rule is needed: the spaces wrapped, a URL broken.
  assert.match(install('.install pre{white-space:pre-wrap}'), /does not break a long word/);
  assert.match(install('.install pre{overflow-wrap:anywhere}'), /white-space null/);
  assert.match(install('.install pre{white-space:pre;overflow-wrap:anywhere}'), /does not wrap \(white-space: pre\)/);
  // A later rule, a phone layout, or the command inside the block undoing the wrap.
  assert.match(install(`${block}@media (max-width:640px){.install[data-astro-cid-p] pre[data-astro-cid-p]{overflow:scroll}}`), /scrolls \(overflow: scroll\)/);
  assert.match(install(`${block}.install[data-astro-cid-p] code[data-astro-cid-p]{white-space:nowrap}`), /the command inside `\.install pre` does not wrap \(white-space: nowrap\)/);
  assert.match(install(`${block}.install[data-astro-cid-p] pre[data-astro-cid-p]{white-space:pre}`), /white-space "pre", expected pre-wrap/);
  // No rule for the block at all.
  assert.match(install('.other pre{white-space:pre-wrap;overflow-wrap:anywhere}'), /no rule styles the install command's block/);

  // THE PROMPT, drawn and never a text (ticket #197): its content its attribute, its colour, nothing else.
  const without = (rule) => {
    assert.ok(block.includes(rule), rule);
    return install(block.replace(rule, ''));
  };
  assert.match(without('.prompt[data-astro-cid-p]:before{content:attr(data-prompt)}'), /^p: no rule gives the prompt of the install command its content \(`\.prompt::before`\)/, 'the CSS of before ticket #197');
  assert.match(without('.prompt[data-astro-cid-p]{color:var(--mustard)}'), /^p: no rule gives the prompt of the install command its color \(`\.prompt`\)/);
  assert.match(install(block.replace('attr(data-prompt)', '"$ "')), /`\.prompt::before`\) is given content: "\$ ", expected/);
  assert.match(install(block.replace('var(--mustard)', 'var(--cream)')), /`\.prompt`\) is given color: var\(--cream\)/);
  for (const rule of ['.prompt{margin-right:8px}', '.install .prompt::before{display:none}', '@media (max-width:640px){.prompt[data-astro-cid-p]{font-size:12px}}']) assert.match(install(`${block}${rule}`), /the prompt of the install command \(`[^`]*\.prompt(::before)?`\) is given /, rule);
  assert.match(install(block.replace(prompt, `@media (min-width:640px){${prompt}}`)), /no rule gives the prompt of the install command its color[\s\S]*its content/, 'on a wide screen only');
  // The command itself can be selected.
  assert.match(install(`${block}.install code{-webkit-user-select:none}`), /the command inside `\.install pre` cannot be selected \(-webkit-user-select: none\)/);
});

// The « File status » section as the build writes it (src/components/v2/FileStatusSection.astro, its
// scope `f`; the « Measurements » table beside it, scope `m`).
const FILE_PAGE =
  '<main class="file"><section class="block" aria-labelledby="measurements-title" data-astro-cid-b data-measurements><div class="table-wrap" data-astro-cid-m><table data-astro-cid-m><thead><tr><th data-astro-cid-m>Quantity</th></tr></thead><tbody><tr><td data-astro-cid-m>1</td></tr></tbody></table></div></section>' +
  '<section class="block" id="status" aria-labelledby="status-title" data-astro-cid-b data-file-status><div class="block-band" data-astro-cid-b data-block="band"><h2 id="status-title" data-block="title">File status</h2></div><div class="block-body" data-astro-cid-b data-block="body">' +
  '<div class="table-wrap" data-astro-cid-f><table aria-labelledby="status-title" data-astro-cid-f><thead class="heads" data-astro-cid-f><tr data-astro-cid-f><th scope="col" data-astro-cid-f><span class="unseen" data-astro-cid-f>State</span></th><th scope="col" data-astro-cid-f><span class="unseen" data-astro-cid-f>Item</span></th></tr></thead>' +
  '<tbody data-astro-cid-f><tr data-file-entry data-state="done" data-astro-cid-f><td class="state-cell" data-astro-cid-f><span class="state state-done" data-astro-cid-f>DONE</span></td><td class="entry-text" data-astro-cid-f>Core</td></tr>' +
  '<tr data-file-entry data-state="in-progress" data-astro-cid-f><td class="state-cell" data-astro-cid-f><span class="state state-in-progress" data-astro-cid-f>IN PROGRESS</span></td><td class="entry-text" data-astro-cid-f>Docs</td></tr></tbody></table></div></div></section></main>';
// The CSS of main before ticket #35: the entries spaced by border-spacing under a negative margin.
const BEFORE =
  '.table-wrap[data-astro-cid-f]{overflow-x:auto}table[data-astro-cid-f]{width:100%;border-collapse:separate;border-spacing:0 10px;margin:-10px 0}' +
  'td[data-astro-cid-f]{padding:0;vertical-align:middle}.heads[data-astro-cid-f] th[data-astro-cid-f]{padding:0;border:0}';
const AFTER =
  '.table-wrap[data-astro-cid-f]{overflow-x:auto}table[data-astro-cid-f]{width:100%;border-collapse:separate;border-spacing:0;margin:0}' +
  'td[data-astro-cid-f]{padding:0;vertical-align:middle}tbody[data-astro-cid-f] tr[data-astro-cid-f]+tr[data-astro-cid-f]>td[data-astro-cid-f]{padding-top:10px}.heads[data-astro-cid-f] th[data-astro-cid-f]{padding:0;border:0}';
// The other table's rules, of another scope: they do not reach the « File status » table.
const OTHER = '.table-wrap[data-astro-cid-m]{overflow-x:auto}table[data-astro-cid-m]{margin:-4px 0;border-spacing:0 6px}th[data-astro-cid-m]{padding:8px 12px}';
const fileTable = (css, html = FILE_PAGE) => fileTableProblems(html, css, 'p').join('\n');

test('7. the « File status » table holds in its frame (ticket #35): no negative margin, no vertical border-spacing, header cells of no height; its frame scrolls across; the CSS of before fails', () => {
  assert.equal(fileTable(AFTER), '');
  assert.equal(fileTable(`${OTHER}${AFTER}`), '', 'another scope\'s table rules do not reach it');
  assert.equal(fileTable(AFTER, '<main class="file"></main>'), '', 'a page without a file status has nothing to say');
  // main before ticket #35: border-spacing 0 10px under margin -10px 0 — the frame scrolled 10 px down.
  const before = fileTable(BEFORE);
  assert.match(before, /`table\[data-astro-cid-f\]` gives the « File status » table a negative margin-top \(margin: -10px 0\)/);
  assert.match(before, /negative margin-bottom \(margin: -10px 0\): the table stands out of its frame/);
  assert.match(before, /`table\[data-astro-cid-f\]` spaces the rows of the « File status » table vertically \(border-spacing: 0 10px\): the row of its header cells, of no height, takes one spacing more/);
  // Each alone, and written otherwise; under a media query too.
  assert.match(fileTable(`${AFTER}table[data-astro-cid-f]{margin-block:-10px 0}`), /negative margin-top \(margin-block: -10px 0\)/);
  assert.match(fileTable(`${AFTER}@media (max-width:640px){table[data-astro-cid-f]{margin-bottom:-.5rem}}`), /`table\[data-astro-cid-f\]` \(@media \(max-width:640px\)\) gives the « File status » table a negative margin-bottom/);
  assert.match(fileTable(`${AFTER}table[data-astro-cid-f]{border-spacing:10px}`), /spaces the rows .* vertically \(border-spacing: 10px\)/);
  assert.equal(fileTable(`${AFTER}table[data-astro-cid-f]{border-spacing:8px 0}`), '', 'a horizontal spacing alone adds no height');
  assert.equal(fileTable(`${AFTER}table[data-astro-cid-f]{border-collapse:collapse;border-spacing:0 10px}`), '', 'collapsed borders have no spacing');
  assert.match(fileTable(`${AFTER}table{margin:-1px 0}`), /`table` gives the « File status » table a negative margin-top/, 'an unscoped rule reaches it');
  // The header cells: no height of their own.
  assert.match(fileTable(`${AFTER}.heads[data-astro-cid-f] th[data-astro-cid-f]{padding:4px 0}`), /gives the header cells of the « File status » table a height \(padding: 4px 0\)/);
  assert.match(fileTable(`${AFTER}th[data-astro-cid-f]{border-bottom:1px solid var(--brown)}`), /header cells .* a height \(border-bottom: 1px solid var\(--brown\)\)/);
  assert.match(fileTable(`${AFTER}th[data-astro-cid-f]{min-height:20px}`), /header cells .* a height \(min-height: 20px\)/);
  assert.equal(fileTable(`${AFTER}th[data-astro-cid-f]{padding:0 8px}`), '', 'a side padding adds no height');
  // The frame: it scrolls across by itself.
  assert.match(fileTable(AFTER.replace('.table-wrap[data-astro-cid-f]{overflow-x:auto}', '')), /the frame of the « File status » table \(`\.table-wrap`\) has overflow-x null, expected auto/);
  assert.match(fileTable(`${AFTER}.table-wrap[data-astro-cid-f]{overflow:hidden}`), /has overflow-x "hidden", expected auto/);
  assert.match(fileTable(AFTER, FILE_PAGE.replace('<div class="table-wrap" data-astro-cid-f>', '<div data-astro-cid-f>')), /is not in its frame/);
  // The source as written passes.
  const source = [...readFileSync(resolve(ROOT, 'src/components/v2/FileStatusSection.astro'), 'utf8').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  const html = FILE_PAGE.replaceAll(' data-astro-cid-f', '');
  assert.equal(fileTable(source, html), '', 'src/components/v2/FileStatusSection.astro as written');
  assert.match(fileTable(source.replace('border-spacing: 0;', 'border-spacing: 0 10px;'), html), /spaces the rows/);
});

// 8 ------------------------------------------------------------------------------------------------
test('8. the top of a product page (ticket #65): the head of the file centred at every width, the rule a brown line, the poster bare (ticket #105); the page\'s own style passes, each property taken back or un-centred under a media query fails, and so does the poster\'s frame put back', () => {
  const top = (css) => topStyleProblems(css, 'p').join('\n');
  const minified =
    '.head[data-astro-cid-p]{min-width:0;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center}' +
    '.cartouche[data-astro-cid-p]{display:flex;justify-content:center}.licences[data-astro-cid-p]{display:flex;justify-content:center}' +
    '.page-rule[data-astro-cid-p]{margin-top:24px;border-top:2px solid var(--brown)}' +
    '.mount[data-astro-cid-p]{position:relative;min-width:0}';
  assert.equal(top(minified), '');
  const page = inlineStyles(readFileSync(resolve(ROOT, 'src', 'pages', '[slug]', 'index.astro'), 'utf8'));
  assert.equal(top(page), '', 'src/pages/[slug]/index.astro');
  // The button « Full file ↗ » of the head is gone (ticket #115): its rule back fails, in any state.
  assert.ok(!page.includes('.file-repo'), 'no rule of the button in the page');
  assert.match(top(`${minified}.file-repo[data-astro-cid-p]{padding:6px 12px;background-color:var(--brown)}`), /`\.file-repo` still styled: the button « Full file ↗ » of the head is gone: the repository link is in the reference of each block's band \(ticket #115\)/);
  assert.match(top(`${minified}@media (max-width:640px){.head .file-repo:hover{text-decoration:underline}}`), /`\.head \.file-repo:hover` still styled/);
  assert.equal(top(`${minified}.file-repos[data-astro-cid-p]{color:red}`), '', 'another class is not the button');
  // The label of the name in the band of the filing tabs is gone (ticket #109): its rule left in the
  // styles fails, in any state, under a media query too.
  assert.ok(!page.includes('.file-band-name'), 'no rule of the label in the page');
  assert.match(top(`${minified}.file-band-name[data-astro-cid-p]{flex:none;font-family:var(--font-mono)}`), /`\.file-band-name` still styled: the label of the product's name in the band of the filing tabs is gone: the sheet's band says the name, its room is the row's reserve \(ticket #109\)/);
  assert.match(top(`${minified}@media (max-width:639px){.file-band[data-astro-cid-p] .file-band-name[data-astro-cid-p]{display:none}}`), /`\.file-band \.file-band-name` still styled/);
  assert.equal(top(`${minified}.file-band-names[data-astro-cid-p]{color:red}.file-band[data-astro-cid-p]{color:red}`), '', 'another class is not the label');
  // The head as it was before ticket #65 (a column beside the slip, left-aligned): every centring missing.
  const before = top(page.replace('align-items: center;\n    gap: 16px;\n    padding-top: 26px;\n    text-align: center;', 'gap: 16px;').replaceAll('justify-content: center;\n    gap: 10px 22px;', 'gap: 10px 22px;'));
  assert.match(before, /`\.head` has no align-items, expected center/);
  assert.match(before, /`\.head` has no text-align, expected center/);
  assert.match(before, /`\.cartouche` has no justify-content, expected center/);
  // Each property alone.
  assert.match(top(minified.replace('text-align:center', 'text-align:left')), /`\.head` is given text-align: left, expected center/);
  assert.match(top(minified.replace('.licences[data-astro-cid-p]{display:flex;justify-content:center}', '')), /`\.licences` has no justify-content/);
  assert.match(top(`${minified}@media (max-width:640px){.head[data-astro-cid-p]{align-items:flex-start}}`), /`\.head` is given align-items: flex-start \(@media \(max-width:640px\)\)/, 'no width un-centres it');
  // The rule: a solid brown line of 1.5 px at least.
  assert.match(top(minified.replace('border-top:2px solid var(--brown)', '')), /`\.page-rule` draws no line/);
  assert.match(top(minified.replace('border-top:2px solid var(--brown)', 'border-top:2px dashed var(--brown)')), /`\.page-rule` is given border-top: 2px dashed var\(--brown\)/);
  assert.match(top(minified.replace('border-top:2px solid var(--brown)', 'border-top:2px solid var(--orange)')), /expected a solid line of 1\.5 px at least in --brown/);
  assert.match(top(minified.replace('border-top:2px solid var(--brown)', 'border-top:1px solid var(--brown)')), /expected a solid line of 1\.5 px/);
  assert.equal(top(minified.replace('border-top:2px solid var(--brown)', 'border-top:2px solid #4a2e1b')), '', 'the token or its value');
  // The poster bare (ticket #105, the human's decision of 2026-12-08): the frame of before, put back
  // as src/pages/[slug]/index.astro wrote it at 6e6a357 — its rusty ground, its padding, its ring,
  // its two rivets —, fails on each of them.
  const FRAME =
    '.mount[data-astro-cid-p]{position:relative;min-width:0;padding:14px;border-radius:6px;background-color:var(--brown);background-image:url(/texture/brun-rouille.webp);box-shadow:0 0 0 3px var(--ink),0 0 0 5px var(--orange)}' +
    '.mount[data-astro-cid-p]:before,.mount[data-astro-cid-p]:after{content:"";position:absolute;top:5px;width:6px;height:6px;border-radius:3px}';
  const framed = top(minified.replace('.mount[data-astro-cid-p]{position:relative;min-width:0}', FRAME));
  assert.match(framed, /the poster's place \(`\.mount`\) is given padding: 14px/);
  assert.match(framed, /the poster's place \(`\.mount`\) is given background-color: var\(--brown\)/);
  assert.match(framed, /the poster's place \(`\.mount`\) is given background-image: url\(\/texture\/brun-rouille\.webp\)/);
  assert.match(framed, /the poster's place \(`\.mount`\) is given box-shadow: 0 0 0 3px var\(--ink\),0 0 0 5px var\(--orange\)/);
  assert.match(framed, /the poster's place \(`\.mount`\) draws on its :before/);
  assert.match(framed, /the poster's place \(`\.mount`\) draws on its :after/);
  assert.doesNotMatch(framed, /border-radius/, 'its corners are free');
  // Each alone, under a media query too; a border, an outline; what draws nothing passes.
  assert.match(top(`${minified}@media (max-width:860px){.mount[data-astro-cid-p]{padding:0 0 14px}}`), /is given padding: 0 0 14px \(`\.mount` \(@media \(max-width:860px\)\)\)/);
  assert.match(top(`${minified}.mount[data-astro-cid-p]{padding-top:4px}`), /is given padding-top: 4px/);
  assert.match(top(`${minified}.mount[data-astro-cid-p]{background:var(--brown) url(/texture/brun-rouille.webp)}`), /is given background: var\(--brown\)/);
  assert.match(top(`${minified}.mount[data-astro-cid-p]{border:3px solid var(--ink)}`), /is given border: 3px solid var\(--ink\)/);
  assert.match(top(`${minified}.mount[data-astro-cid-p]{outline:2px solid var(--orange)}`), /is given outline: 2px solid var\(--orange\)/);
  assert.match(top(`${minified}.mount[data-astro-cid-p]::after{content:""}`), /draws on its ::after/);
  assert.equal(top(`${minified}.mount[data-astro-cid-p]{padding:0;background:none;background-color:transparent;box-shadow:none;border:0;border-radius:4px}`), '', 'nothing drawn');
  assert.equal(top(`${minified}.board[data-astro-cid-p]:before{content:""}`), '', 'the rays are the board\'s, not the poster\'s');
  // The poster itself, bare too (ticket #105): a frame moved from its place onto the image — by its
  // class, by its tag inside the place, under a media query or a hover — fails; its corners, a rule
  // that draws nothing, the site's own `img` rule, a focus ring, an image outside the place pass.
  assert.equal(TOP_POSTER.cls, 'poster');
  assert.match(top(`${minified}.poster[data-astro-cid-p]{border:3px solid var(--ink)}`), /the image in the poster's place \(`\.mount`\) is given border: 3px solid var\(--ink\) \(`\.poster`\): expected it bare, no ground, ring, padding, border nor outline/);
  assert.match(top(`${minified}.mount[data-astro-cid-p] .poster[data-astro-cid-p]{box-shadow:0 0 0 3px var(--ink),0 0 0 5px var(--orange)}`), /the image in the poster's place \(`\.mount`\) is given box-shadow: 0 0 0 3px var\(--ink\),0 0 0 5px var\(--orange\) \(`\.mount \.poster`\)/);
  assert.match(top(`${minified}.mount[data-astro-cid-p]>img{padding:14px;background-color:var(--brown)}`), /the image in the poster's place \(`\.mount`\) is given padding: 14px \(`\.mount>img`\)[\s\S]*is given background-color: var\(--brown\) \(`\.mount>img`\)/);
  assert.match(top(`${minified}.mount[data-astro-cid-p] picture{background:var(--brown) url(/texture/brun-rouille.webp)}`), /the image in the poster's place \(`\.mount`\) is given background: var\(--brown\)/);
  assert.match(top(`${minified}@media (max-width:860px){.board[data-astro-cid-p] .poster[data-astro-cid-p]:hover{outline:2px solid var(--orange)}}`), /the image in the poster's place \(`\.mount`\) is given outline: 2px solid var\(--orange\) \(`\.board \.poster:hover` \(@media \(max-width:860px\)\)\)/);
  assert.equal(top(`${minified}.poster[data-astro-cid-p]{display:block;width:100%;border-radius:4px;background:none;box-shadow:none;padding:0;border:0}`), '', 'its corners, and what draws nothing');
  assert.equal(top(`${minified}img{max-width:100%;border:0}.mount[data-astro-cid-p] img:focus-visible{outline:2px solid var(--orange)}`), '', 'the site\'s img rule, a focus ring');
  assert.equal(top(`${minified}.mount[data-astro-cid-p]+img{border:2px solid var(--ink)}.poster-x{border:1px solid}.mount[data-astro-cid-p]:has(.poster){color:red}`), '', 'an image beside the place, another class, the place itself');
  assert.equal(top(page), '', 'the page\'s own poster, its corners only');
});

// 9 ------------------------------------------------------------------------------------------------
test('9. the row of the filing tabs (ticket #81, the human\'s choice of 2026-12-07): one row at every width, scrolling across inside the band, centred while it holds by the auto margins of its ends, its tabs whole; the page\'s own style passes, each property taken back, or wrapping or centring under a media query, fails', () => {
  const row = (css) => fileTabsRowProblems(css, 'p').join('\n');
  const ROW =
    '.file-tabs[data-astro-cid-p]{position:relative;flex:1 1 0;min-width:0;display:flex;flex-wrap:nowrap;align-items:flex-end;gap:6px;padding:6px 6px 4px;overflow-x:auto;overflow-y:hidden}' +
    '.file-tab[data-astro-cid-p]{flex:none;display:block;white-space:nowrap}.file-tab[data-astro-cid-p]:first-child{margin-left:auto}.file-tab[data-astro-cid-p]:last-child{margin-right:auto}';
  assert.equal(row(ROW), '');
  assert.deepEqual(Object.keys(ROW_ENDS), ['.file-tab:first-child', '.file-tab:last-child']);
  const page = inlineStyles(readFileSync(resolve(ROOT, 'src', 'pages', '[slug]', 'index.astro'), 'utf8'));
  assert.equal(row(page), '', 'src/pages/[slug]/index.astro');
  // The row of before ticket #81, centred and wrapping between tabs: refused.
  const before = '.file-tabs[data-astro-cid-p]{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.file-tab[data-astro-cid-p]{white-space:nowrap}';
  const said = row(before);
  assert.match(said, /`\.file-tabs` is given flex-wrap: wrap: the row of the filing tabs never wraps, it scrolls/);
  assert.match(said, /`\.file-tabs` is given justify-content: center: once the row scrolls, its first tabs lie out of reach/);
  assert.match(said, /`\.file-tabs` has overflow-x null, expected auto or scroll/);
  assert.match(said, /`\.file-tab:first-child` has no margin-left, expected auto/);
  assert.match(said, /`\.file-tab` has flex null: a tab shrinks/);
  // Each property alone.
  assert.match(row(ROW.replace('display:flex;', 'display:block;')), /`\.file-tabs` has display "block", expected flex/);
  assert.match(row(`${ROW}@media (max-width:640px){.file-tabs[data-astro-cid-p]{flex-wrap:wrap}}`), /is given flex-wrap: wrap \(@media \(max-width:640px\)\)/, 'at no width');
  assert.match(row(`${ROW}.file-tabs[data-astro-cid-p]{flex-flow:row wrap}`), /is given flex-flow: row wrap/);
  assert.match(row(ROW.replace('overflow-x:auto;', '')), /overflow-x null, expected auto or scroll/);
  assert.match(row(ROW.replace('overflow-x:auto;', 'overflow-x:hidden;')), /is given overflow-x: hidden: the row of the filing tabs scrolls across by itself/);
  assert.match(row(`${ROW}@media (min-width:860px){.file-tabs[data-astro-cid-p]{overflow:visible}}`), /is given overflow: visible \(@media \(min-width:860px\)\)/);
  assert.match(row(`${ROW}.file-tabs[data-astro-cid-p]{justify-content:space-evenly}`), /justify-content: space-evenly/);
  assert.equal(row(`${ROW}.file-tabs[data-astro-cid-p]{justify-content:safe center}`), '', '`safe` keeps the first tabs in reach');
  assert.match(row(ROW.replace('.file-tab[data-astro-cid-p]:last-child{margin-right:auto}', '')), /`\.file-tab:last-child` has no margin-right, expected auto/);
  assert.match(row(ROW.replace('white-space:nowrap', 'white-space:normal')), /`\.file-tab` has white-space "normal", expected nowrap/);
  assert.match(row(ROW.replace('flex:none;', 'flex:0 1 auto;')), /a tab shrinks/);
  assert.equal(row(ROW.replace('flex:none;', 'flex-shrink:0;')), '', 'flex-shrink 0');
  assert.match(row(`${ROW}@media (max-width:640px){.file-tab[data-astro-cid-p]{white-space:normal}}`), /`\.file-tab` is given white-space: normal \(@media \(max-width:640px\)\): a tab is whole at every width/);
});

test('10. the room left empty on the left of the row of the filing tabs (ticket #109: the label of the name gone, the tabs where they were), computed from the CSS at every width from 320 to 1920 px: 180 to 220 px from 1024 px, none under 860 px, never growing as the screen narrows, a length of the CSS, and giving way to the tabs down to nothing (ticket #189); the page\'s own style passes, each value off fails', () => {
  const reserve = (css) => fileBandReserveProblems(css, 'p').join('\n');
  assert.deepEqual(RESERVE, { wideFrom: 1024, min: 180, max: 220, narrowUnder: 860 });
  // As the build writes it (minified, the range syntax of the media queries).
  const ROOT_VARS = 'html:has(.file-band){--file-band-h:54px;--file-band-reserve:212px}@media (width<=1023.98px){html:has(.file-band){--file-band-reserve:106px}}@media (width<=859.98px){html:has(.file-band){--file-band-reserve:0px}}';
  const BAND = '.file-band[data-astro-cid-p]{position:sticky;display:flex;padding:0 6px}.file-room[data-astro-cid-p]{flex:0 1 var(--file-band-reserve);min-width:0}.file-tabs[data-astro-cid-p]{flex:1 0 auto;min-width:0;max-width:100%;display:flex}';
  assert.equal(reserve(ROOT_VARS + BAND), '');
  const page = inlineStyles(readFileSync(resolve(ROOT, 'src', 'pages', '[slug]', 'index.astro'), 'utf8'));
  assert.equal(reserve(page), '', 'src/pages/[slug]/index.astro');
  // The band of before: no room (the label held it, a text's width).
  assert.match(reserve(ROOT_VARS + BAND.replace('flex:0 1 var(--file-band-reserve);', '')), /the room on the left of the row of the filing tabs is 0 px, expected 180 to 220 px from 1024 px — where the label of the name left the tabs \(ticket #109\) — at 1024–1920 px/);
  // Out of its bounds, wide or narrow; growing as the screen narrows.
  assert.match(reserve(ROOT_VARS.replace('--file-band-reserve:212px', '--file-band-reserve:240px') + BAND), /is 240 px, expected 180 to 220 px from 1024 px .* — at 1024–1920 px/);
  assert.match(reserve(ROOT_VARS.replace('--file-band-reserve:212px', '--file-band-reserve:160px') + BAND), /is 160 px, expected 180 to 220 px/);
  assert.match(reserve(ROOT_VARS.replace('--file-band-reserve:0px', '--file-band-reserve:40px') + BAND), /is 40 px under 860 px, expected none: the row needs the whole band — at 320–859 px/);
  assert.match(reserve(ROOT_VARS.replace('--file-band-reserve:106px', '--file-band-reserve:250px') + BAND), /is 250 px at 1023 px, 212 px at 1024 px: it grows as the screen narrows/);
  assert.match(reserve(`${ROOT_VARS}@media (width<=900px){html:has(.file-band){--file-band-reserve:150px}}@media (width<=859.98px){html:has(.file-band){--file-band-reserve:0px}}${BAND}`), /is 150 px at 900 px, 106 px at 901 px: it grows as the screen narrows/);
  // A text's width, or a value that is not a length of px: unread, never passed.
  assert.match(reserve(ROOT_VARS + BAND.replace('max-width:100%', 'max-width:100%;margin-left:auto')), /the room on the left of the row of the filing tabs cannot be read \(the row's margin-left "auto"\): expected lengths in px — a value of the CSS, never the width of a text/);
  assert.match(reserve(ROOT_VARS.replace('--file-band-reserve:212px', '--file-band-reserve:18%') + BAND), /cannot be read \(the room's flex-basis "18%"\)/);
  // The room measured from the band's edges: its padding counts, on either side.
  const padded = reserve(ROOT_VARS + BAND.replace('padding:0 6px', 'padding:0 6px 0 60px'));
  assert.match(padded, /is 266 px, expected 180 to 220 px/);
  assert.match(padded, /is 54 px under 860 px, expected none/);
  // It gives way (ticket #189). Fixed: the margin of before; an item that does not shrink, or not to
  // nothing; a padding of the band.
  const FIXED = /the room on the left of the row of the filing tabs is fixed \(.*\): it gives way to the tabs, down to nothing, before the row scrolls \(ticket #189\)/;
  const before = BAND.replace('flex:0 1 var(--file-band-reserve)', 'flex:0 1 0px').replace('max-width:100%', 'max-width:100%;margin-left:var(--file-band-reserve)');
  assert.match(reserve(ROOT_VARS + before), /is fixed \(212 px of it a padding of the band or a margin of the row, which never shrinks\).* — at 1024–1920 px/, 'the margin of before');
  assert.match(reserve(ROOT_VARS + before), /is fixed \(106 px of it .* — at 860–1023 px/);
  assert.doesNotMatch(reserve(ROOT_VARS + before), /expected 180 to 220/, 'where the tabs hold it is the same: refused for being fixed alone');
  assert.match(reserve(ROOT_VARS + BAND.replace('flex:0 1 var', 'flex:0 0 var')), /is fixed \(`\.file-room` has flex-shrink 0\).* — at 860–1920 px/);
  assert.match(reserve(ROOT_VARS + BAND.replace('reserve);min-width:0', 'reserve);min-width:40px')), /is fixed \(`\.file-room` has min-width 40px\)/);
  assert.match(padded, FIXED);
  // The row takes it as its tabs need it: as wide as they are before the room is gone, the band at most.
  const TAKES = /the row of the filing tabs does not take the room on its left as its tabs need it/;
  for (const [what, css, said] of [
    ['the row of before, as wide as what is left', BAND.replace('flex:1 0 auto', 'flex:1 1 0'), /`\.file-tabs` has flex-shrink 1 and flex-basis 0, expected 0 and auto/],
    ['the row shrinking with the room', BAND.replace('flex:1 0 auto', 'flex:auto'), /`\.file-tabs` has flex-shrink 1 and flex-basis auto, expected 0 and auto/],
    ['the row out of the band', BAND.replace('max-width:100%;', ''), /`\.file-tabs` has max-width null, expected 100%/],
    ['the row not taking what is left', BAND.replace('flex:1 0 auto', 'flex:none'), /`\.file-tabs` has flex-grow 0, expected 1/],
    ['the room growing', BAND.replace('flex:0 1 var', 'flex:1 1 var'), /`\.file-room` has flex-grow 1, expected 0/],
  ]) {
    assert.match(reserve(ROOT_VARS + css), TAKES, what);
    assert.match(reserve(ROOT_VARS + css), said, what);
  }
});

test('11. two widths alone change the layout (ticket #246): in src/, every condition on a width — a @media, a `sizes`, a script — goes over at 860 or at 1024 px, the width itself on the wide side; but the two bounds of a `sizes` that describe a size going with the window', () => {
  // Every condition on a width, wherever it is written, and the windows it changes at: the first px it holds
  // or stops holding from, a fraction of px under the step laid out as the px under it.
  const conditions = (text) => (text.match(/\([^()]*\bwidth\b[^()]*\)/g) ?? []).filter((c) => /(:|[<>]=?)\s*[\d.]+(px|r?em)|[\d.]+(px|r?em)\s*[<>]/.test(c));
  const WINDOWS = Array.from({ length: 2 * 2600 }, (_, i) => i / 2);
  const steps = (c) => WINDOWS.filter((w, i) => i && mediaMatches(c, w) !== mediaMatches(c, WINDOWS[i - 1]));
  const right = (c) => steps(c).length > 0 && steps(c).every((w) => w === WIDE_FROM || w === RESERVE.wideFrom);
  // The plate narrowing with the window under 420 px; the certificate at its widest from 1240 px: no layout changes there.
  const DESCRIBED = { 'components/v2/SiteHeader.astro': '(max-width: 419.98px)', 'pages/index.astro': '(min-width: 1240px)' };
  const files = readdirSync(resolve(ROOT, 'src'), { recursive: true }).filter((f) => /\.(astro|css|mjs|ts)$/.test(f));
  const read = files.map((file) => ({ file, text: readFileSync(resolve(ROOT, 'src', file), 'utf8') }));
  const media = (text) => [...text.matchAll(/@media\b([^{;]*)\{/g)].flatMap(([, prelude]) => conditions(prelude));
  const wrong = ({ file, text }) => [...conditions(text).filter((c) => !right(c) && c !== DESCRIBED[file]), ...media(text).filter((c) => !right(c) && c === DESCRIBED[file])].map((c) => `src/${file}: ${c}`);
  assert.deepEqual([WIDE_FROM, RESERVE.wideFrom], [860, 1024]);
  assert.deepEqual(read.flatMap(wrong), []);
  // The two steps are read where they are, and the two bounds still are.
  for (const file of ['pages/[slug]/index.astro', 'pages/index.astro', 'components/v2/SiteHeader.astro', 'components/v2/Block.astro', 'components/v2/Footer.astro', 'components/v2/MeasurementSlip.astro', 'components/v2/PosterTile.astro']) {
    assert.ok(read.some((f) => f.file === file && conditions(f.text).some((c) => steps(c).includes(860))), `src/${file} changes at 860 px`);
  }
  for (const [file, c] of Object.entries(DESCRIBED)) assert.ok(read.some((f) => f.file === file && conditions(f.text).includes(c)), `src/${file}: ${c}`);
  // Any other width, or 860 px itself on the narrow side, by its file, in a style and in a `sizes`.
  const x = (text) => wrong({ file: 'x.astro', text });
  for (const c of ['(max-width: 719.98px)', '(min-width: 640px)', '(min-width: 560px)', '(max-width: 360px)', '(max-width: 860px)', '(max-width: 859px)', '(width <= 860px)', '(width > 860px)', '(min-width: 861px)', '(max-width: 1024px)', '(max-width:40em)', '(640px <= width < 1024px)']) {
    assert.deepEqual(x(`@media ${c} { .a { color: red } }`), [`src/x.astro: ${c}`]);
    assert.deepEqual(x(`<img sizes="${c} 100vw, 376px">`), [`src/x.astro: ${c}`]);
  }
  for (const c of ['(max-width: 859.98px)', '(min-width: 860px)', '(width < 860px)', '(860px <= width < 1024px)', '(max-width: 1023.98px)', '(min-width: 1024px)']) assert.deepEqual(x(`@media ${c} {}`), [], c);
  // A bound of a `sizes` is one of a `sizes` alone.
  assert.deepEqual(wrong({ file: 'pages/index.astro', text: '@media (min-width: 1240px) {}' }), ['src/pages/index.astro: (min-width: 1240px)']);
});

const built = existsSync(resolve(ROOT, 'dist', 'basilisk', 'index.html'));
test('12. the narrow version at 859 px and under, the wide one from 860 (ticket #246), on the pages and the CSS as built, of what no other check holds to a width: the margins of a block, the fields of the measurement slip, the footer and its stamp, the poster and its slip, the registration slip — one box a row, two by two from 860 px, one again from 1024', { skip: !built && 'no dist/: run the build first' }, () => {
  const pageOf = (file) => {
    const html = readFileSync(resolve(ROOT, 'dist', file), 'utf8');
    const css = [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g)].map((m) => readFileSync(resolve(ROOT, 'dist', m[1].slice(1)), 'utf8')).join('\n') + inlineStyles(html);
    return { nodes: elementsOf(html), css };
  };
  const [home, product] = [pageOf('index.html'), pageOf('basilisk/index.html')];
  // [the page, the class, the one it lies in, the properties that set the value, at 320 to 859 px, from 860, from 1024 when it differs].
  const STEPS = [
    [home, 'block-body', null, ['padding'], '16px 16px 20px', '18px 22px 22px'],
    [home, 'block-band', null, ['padding'], '10px 16px 15px', '10px 22px 15px'],
    [product, 'block-body', null, ['padding'], '16px 16px 20px', '18px 22px 22px'],
    [product, 'field', null, ['flex', 'flex-basis'], '100%', 'auto'],
    [home, 'shell-inner', 'shell-foot', ['padding', 'padding-left'], '16px', '16px 30px'],
    [home, 'shell-inner', 'shell-foot', ['padding', 'padding-right'], '16px', '16px 30px'],
    [home, 'shell-stamp', null, ['padding'], '8px 12px', '10px 16px'],
    [product, 'with-slip', null, ['grid-template-columns'], 'minmax(0,1fr)', 'minmax(0,620px) minmax(0,360px)'],
    [product, 'pinned-slip', null, ['transform'], 'rotate(1.2deg)', 'rotate(1.4deg)'],
    [home, 'registry', null, ['grid-template-columns'], 'minmax(0,1fr)', 'minmax(0,1fr) minmax(0,1fr)', 'minmax(0,1fr)'],
    [home, 'registry-object', null, ['grid-column'], null, '1/-1', 'auto'],
    [home, 'registry-filed', null, ['grid-column'], null, '1/-1', 'auto'],
    [home, 'registry-provenance', null, ['border-left'], null, '1.5px solid var(--brown)', '0'],
  ];
  const problems = (pageCss = (page) => page.css) => STEPS.flatMap(([page, cls, inside, properties, narrow, wide, widest = wide]) => {
    const found = page.nodes.filter((n) => n.classes.includes(cls) && (!inside || pathOf(n).some((p) => p.classes.includes(inside))));
    assert.ok(found.length, `.${cls} is in the page`);
    const { winner } = cascadeOf(pageCss(page), new Set(properties));
    return [[320, narrow], [640, narrow], [720, narrow], [859, narrow], [860, wide], [1023, wide], [1024, widest], [1920, widest]].flatMap(([width, want]) => {
      const got = winner(found[0], properties, width)?.value.replace(/\s*([,/])\s*/g, '$1') ?? null;
      return got === want ? [] : [`.${cls} ${properties.at(-1)} at ${width} px: ${got}, expected ${want}`];
    });
  });
  assert.deepEqual(problems(), []);
  // The steps of before, one at a time; one px off.
  const from = (now, before) => problems((page) => page.css.replaceAll(now, before));
  for (const width of ['639.98px', '719.98px', '860px']) assert.ok(from('(width<=859.98px)', `(width<=${width})`).some((p) => p.startsWith('.block-body padding at')), width);
  assert.ok(from('(width>=860px)', '(width>=560px)').includes('.registry grid-template-columns at 859 px: minmax(0,1fr) minmax(0,1fr), expected minmax(0,1fr)'));
});
