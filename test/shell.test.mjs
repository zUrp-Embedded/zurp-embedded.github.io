// The tests of the guard of the pages' shell (ticket #6, scripts/lib/check-shell.mjs): the header
// and the footer of the « Bureau of Measures » template on every page, their colours, no rounded
// corner. Run with `npm test`; scripts/check-dist.mjs runs the same checks on the real dist/.
//
// The page and the CSS below are written as Astro builds them (compressed HTML, scope attributes on
// the footer's elements, minified CSS); the texts are those of content/site.yml, written here so
// that a test fails when the check stops reading them, not when someone edits a word.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { shellPageProblems, shellStyleProblems } from '../scripts/lib/check-shell.mjs';

const WANT = {
  badge: 'ZE',
  title: 'ZURP EMBEDDED · BUREAU OF MEASURES',
  motto: 'MEASURED. STAMPED. FILED.',
  homeLabel: 'zUrp Embedded — home',
  filed: 'Filed with zUrp Embedded',
  orgLink: 'zUrp Embedded',
  orgUrl: 'https://github.com/zUrp-Embedded',
  owner: 'A zUrp Industries subsidiary',
};

const HEADER =
  '<header class="shell-bar shell-head" data-shell="header"> <div class="shell-inner"> <span class="shell-name"> ' +
  '<a class="shell-badge" href="/" aria-label="zUrp Embedded — home" aria-current="page" data-shell="badge">ZE</a> ' +
  '<span>ZURP EMBEDDED · BUREAU OF MEASURES</span> </span> <span>MEASURED. STAMPED. FILED.</span> </div> </header>';
const BANDS =
  '<div class="shell-bands" aria-hidden="true" data-shell="bands"> <div class="shell-band-orange"></div> ' +
  '<div class="shell-band-mustard"></div> <div class="shell-band-brown-light"></div> </div>';
const FOOT_BANDS =
  '<div class="shell-bands" aria-hidden="true" data-shell="foot-bands" data-astro-cid-x7k2m> <div class="shell-band-brown-light" data-astro-cid-x7k2m></div> ' +
  '<div class="shell-band-mustard" data-astro-cid-x7k2m></div> <div class="shell-band-orange" data-astro-cid-x7k2m></div> </div>';
const footer = (lead = 'Filed with') =>
  '<footer class="shell-bar shell-foot" data-shell="footer" data-astro-cid-x7k2m> <div class="shell-inner" data-astro-cid-x7k2m> ' +
  `<span data-shell="filed" data-astro-cid-x7k2m>${lead} <a href="https://github.com/zUrp-Embedded" data-astro-cid-x7k2m>zUrp Embedded</a></span> ` +
  '<span data-shell="owner" data-astro-cid-x7k2m>A zUrp Industries subsidiary</span> </div> </footer>';
const MAIN = '<main class="z2-container"><h1 class="z2-sr-only">zUrp Embedded</h1><div class="x"><span>Catalog</span></div></main>';
const page = ({ header = HEADER, bands = BANDS, main = MAIN, footBands = FOOT_BANDS, foot = footer() } = {}) =>
  `<!DOCTYPE html><html lang="en"><head><title>zUrp Embedded</title></head><body> ${header} ${bands} ${main} ${footBands} ${foot} <script type="module">1</script> </body></html>`;
const problems = (html, want = WANT) => shellPageProblems(html, 'p', want).join('\n');

test('1. the shell of a page as the site builds it: no problem, on the home page and on a product page', () => {
  assert.equal(problems(page()), '');
  const product = page({ foot: footer('Basilisk &amp; Co · filed with') });
  assert.equal(problems(product, { ...WANT, filed: 'Basilisk & Co · filed with zUrp Embedded' }), '');
});

test('2. a page without its header, or without its footer, fails', () => {
  assert.match(problems(page({ header: '' })), /0 shell header\(s\)/);
  assert.match(problems(page({ foot: '' })), /0 shell footer\(s\)/);
  assert.match(problems(page({ header: '', bands: '', footBands: '', foot: '' })), /0 shell header[\s\S]*0 shell footer/);
});

test('3. the header: its badge a link to / saying ZE, its title and motto in order, first in <body>', () => {
  assert.match(problems(page({ header: HEADER.replace('href="/"', 'href="/basilisk/"') })), /badge links to "\/basilisk\/", expected "\/"/);
  assert.match(problems(page({ header: HEADER.replace('>ZE</a>', '>ZU</a>') })), /badge says "ZU"/);
  assert.match(problems(page({ header: HEADER.replace(' data-shell="badge"', '') })), /0 badge link/);
  assert.match(problems(page({ header: HEADER.replace('MEASURED. STAMPED. FILED.', 'MEASURED.') })), /does not say "MEASURED\. STAMPED\. FILED\."/);
  assert.match(problems(page({ header: HEADER.replace('BUREAU OF MEASURES', 'BUREAU') })), /does not say "ZURP EMBEDDED · BUREAU OF MEASURES"/);
  assert.match(problems(page({ header: `<div>skip</div>${HEADER}` })), /not the first element of <body>/);
  assert.match(problems(page({ header: HEADER.replace('<header ', '<div ').replace('</header>', '</div>') })), /1 shell header\(s\) <header data-shell="header">, expected 1/);
});

test('4. the bands: orange, mustard, light brown right under the header; reversed right over the footer', () => {
  assert.match(problems(page({ bands: BANDS.replace('shell-band-orange', 'shell-band-x').replace('shell-band-brown-light', 'shell-band-orange').replace('shell-band-x', 'shell-band-brown-light') })), /header's bands are \["brown-light","mustard","orange"\]/);
  assert.match(problems(page({ bands: BANDS.replace(' <div class="shell-band-mustard"></div>', '') })), /header's bands are \["orange","brown-light"\]/);
  assert.match(problems(page({ bands: '' })), /0 header band block/);
  assert.match(problems(page({ bands: `<p>x</p>${BANDS}` })), /not right under the header/);
  assert.match(problems(page({ footBands: FOOT_BANDS.replace('shell-band-brown-light', 'shell-band-x').replace('shell-band-orange', 'shell-band-brown-light').replace('shell-band-x', 'shell-band-orange') })), /footer's bands are \["orange","mustard","brown-light"\]/);
  assert.match(problems(page({ footBands: '' })), /0 footer band block/);
  assert.match(problems(page({ footBands: `${FOOT_BANDS}<p>x</p>` })), /not right over the footer/);
});

test('5. the footer: the filing line with its one link to the organisation, same tab; the owner; last in <body>', () => {
  assert.match(problems(page({ foot: footer('Filed by') })), /footer's line says "Filed by zUrp Embedded"/);
  // A product page whose line lacks the product's name.
  assert.match(problems(page(), { ...WANT, filed: 'Basilisk · filed with zUrp Embedded' }), /footer's line says "Filed with zUrp Embedded", expected "Basilisk · filed with zUrp Embedded"/);
  assert.match(problems(page({ foot: footer().replace('https://github.com/zUrp-Embedded"', 'https://github.com/zUrp"') })), /footer's link goes to "https:\/\/github\.com\/zUrp"/);
  assert.match(problems(page({ foot: footer().replace('<a href=', '<a target="_blank" rel="noopener" href=') })), /opens elsewhere/);
  assert.match(problems(page({ foot: footer().replace(/<a [^>]*>zUrp Embedded<\/a>/, 'zUrp Embedded') })), /0 link\(s\) in the footer's line/);
  assert.match(problems(page({ foot: footer().replace('A zUrp Industries subsidiary', 'zUrp Industries') })), /owner says "zUrp Industries"/);
  assert.match(problems(page({ foot: `${footer()}<div class="z2-stamp">abc</div>` })), /not the last element of <body>/);
});

// The CSS of a page, as Astro minifies it: the layout's palette, the header's global rules, the
// footer's scoped ones.
const CSS =
  ':root{--cream:#efe6d0;--ink:#2b1a0e;--brown:#4a2e1b;--brown-light:#7a4a26;--orange:#e8641b;--mustard:#d29a2c}' +
  '.shell-bar{background:var(--brown);color:var(--cream);border-radius:0}' +
  '.shell-badge{background:var(--orange);color:var(--ink);padding:3px 9px;border-radius:0}' +
  '.shell-bands{display:flex;flex-direction:column}.shell-bands>div{height:6px}' +
  '.shell-band-orange{background:var(--orange)}.shell-band-mustard{background:var(--mustard)}.shell-band-brown-light{background:var(--brown-light)}' +
  '.shell-foot[data-astro-cid-x7k2m] a[data-astro-cid-x7k2m]{color:var(--cream)}' +
  '.tile[data-astro-cid-t]{border:1.5px solid var(--brown)}';
const css = (more = '', base = CSS) => shellStyleProblems(base + more, 'p').join('\n');

test('6. the CSS of the shell: brown bars, an orange badge, each band its colour and 6 px high', () => {
  assert.equal(css(), '');
  assert.match(css('', CSS.replace('.shell-band-mustard{background:var(--mustard)}', '.shell-band-mustard{background:var(--orange)}')), /mustard band .* is "#e8641b", expected mustard #d29a2c/);
  assert.match(css('', CSS.replace('--brown-light:#7a4a26', '--brown-light:#4a2e1b')), /brown-light band .* is "#4a2e1b"/);
  assert.match(css('.shell-bar{background:#15171c}'), /bars of the header and the footer .* is "#15171c", expected brown/);
  assert.match(css('', CSS.replace('.shell-badge{background:var(--orange);', '.shell-badge{')), /header's badge .* is null, expected orange/);
  assert.match(css('', CSS.replace('.shell-bands>div{height:6px}', '.shell-bands>div{height:4px}')), /bands .* are "4px" high, expected 6px/);
});

test('7. no rounded corner in the shell: on its bars, its badge, its bands, nor on the bare elements it is made of', () => {
  assert.match(css('.shell-badge{border-radius:3px}'), /`\.shell-badge` rounds a corner of the shell/);
  assert.match(css('', CSS.replace('.shell-bar{background:var(--brown);color:var(--cream);border-radius:0}', '.shell-bar{background:var(--brown);color:var(--cream);border-radius:6px}')), /`\.shell-bar` rounds/);
  assert.match(css('.shell-foot[data-astro-cid-x7k2m]{border-top-left-radius:4px}'), /`\.shell-foot\[data-astro-cid-x7k2m\]` rounds/);
  assert.match(css('a{border-radius:2px}'), /`a` rounds/);
  // A rounded corner elsewhere on the page is not the shell's.
  assert.equal(css('.tile[data-astro-cid-t]{border-radius:6px}.shell-badge{border-radius:0 0}'), '');
});
