// The tests of the guard of the pages' shell (scripts/lib/check-shell.mjs): the header — the zUrp
// Embedded plate, the motto, the three bands; the full header and its fading bar on the home page, the
// sticky bar on a product page — and the footer of the « Bureau of Measures » template on every
// page, their colours, the full header's ground that never fades, no rounded corner; and the window of
// the bar's fade (src/lib/shell-fade.mjs). Run with `npm test`; scripts/check-dist.mjs runs the same
// checks on the real dist/.
//
// The page and the CSS below are written as Astro builds them (compressed HTML, scope attributes on
// the footer's elements, minified CSS); the texts are those of content/site.yml, written here so
// that a test fails when the check stops reading them, not when someone edits a word.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { shellPageProblems, shellStyleProblems } from '../scripts/lib/check-shell.mjs';
import { FADE_SPAN, INERT_BELOW, fadeProgress, handsFocusBack } from '../src/lib/shell-fade.mjs';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const WANT = {
  home: true,
  name: 'zUrp Embedded',
  motto: 'Bureau of Measures · Measured. Stamped. Filed.',
  homeLabel: 'zUrp Embedded — home',
  filed: 'Filed with zUrp Embedded',
  orgLink: 'zUrp Embedded',
  orgUrl: 'https://github.com/zUrp-Embedded',
  owner: 'A zUrp Industries subsidiary',
};
const PRODUCT = { ...WANT, home: false, filed: 'Basilisk & Co · filed with zUrp Embedded' };

const img = (w) =>
  `<img src="/_astro/zurp-embedded-plaque.Ab1x_Z${w}.webp" srcset="/_astro/zurp-embedded-plaque.Ab1x_Z${w}.webp ${w}w" alt="zUrp Embedded" sizes="${w}px" class="shell-plate" loading="eager" width="${w}" height="${w / 3}" decoding="async">`;
const BANDS =
  '<div class="shell-bands" aria-hidden="true" data-shell="bands"> <div class="shell-band-orange"></div> ' +
  '<div class="shell-band-mustard"></div> <div class="shell-band-brown-light"></div> </div>';
const MOTTO = '<p class="shell-motto" data-shell="motto">Bureau of Measures · Measured. Stamped. Filed.</p>';
const FULL =
  '<header class="shell-bar shell-full" data-shell="header"> <div class="shell-full-inner"> <h1 class="shell-full-title"> ' +
  `<a class="shell-home" href="/" aria-current="page" data-shell="home">${img(920).replace('class="shell-plate"', 'class="shell-plate" data-home-plate')}</a> </h1> ` +
  `${MOTTO} </div> ${BANDS} </header>`;
const compact = (tag, cls, more = '') =>
  `<${tag} class="shell-compact ${cls}" data-shell="${tag === 'header' ? 'header' : 'bar'}"${more}> <div class="shell-compact-inner"> ` +
  `<a class="shell-home" href="/" aria-label="zUrp Embedded — home" data-shell="home">${img(336)}</a> ${MOTTO} </div> ${BANDS} </${tag}>`;
const BAR = compact('div', 'shell-fade', ' inert');
const STICK = compact('header', 'shell-stick');
const FOOT_BANDS =
  '<div class="shell-bands" aria-hidden="true" data-shell="foot-bands" data-astro-cid-x7k2m> <div class="shell-band-brown-light" data-astro-cid-x7k2m></div> ' +
  '<div class="shell-band-mustard" data-astro-cid-x7k2m></div> <div class="shell-band-orange" data-astro-cid-x7k2m></div> </div>';
const footer = (lead = 'Filed with') =>
  '<footer class="shell-bar shell-foot" data-shell="footer" data-astro-cid-x7k2m> <div class="shell-inner" data-astro-cid-x7k2m> ' +
  `<span data-shell="filed" data-astro-cid-x7k2m>${lead} <a href="https://github.com/zUrp-Embedded" data-astro-cid-x7k2m>zUrp Embedded</a></span> ` +
  '<span data-shell="owner" data-astro-cid-x7k2m>A zUrp Industries subsidiary</span> </div> </footer>';
const MAIN = '<div class="hero"><p class="pitch">Pitch</p></div><main class="z2-container"><div class="x"><span>Catalog</span></div></main>';
const PRODUCT_MAIN = '<main class="z2-container"><h1>Basilisk</h1></main>';
const page = ({ header = FULL, bar = BAR, main = MAIN, footBands = FOOT_BANDS, foot = footer() } = {}) =>
  `<!DOCTYPE html><html lang="en"><head><title>zUrp Embedded</title></head><body> ${header} ${bar} <script type="module">1</script> ${main} ${footBands} ${foot} <script type="module">1</script> </body></html>`;
const productPage = ({ header = STICK, bar = '', main = PRODUCT_MAIN, foot = footer('Basilisk &amp; Co · filed with') } = {}) => page({ header, bar, main, foot });
const problems = (html, want = WANT) => shellPageProblems(html, 'p', want).join('\n');
const productProblems = (html) => problems(html, PRODUCT);

test('1. the shell of a page as the site builds it: no problem, on the home page and on a product page', () => {
  assert.equal(problems(page()), '');
  assert.equal(productProblems(productPage()), '');
});

test('2. a page without its header, or without its footer, fails', () => {
  assert.match(problems(page({ header: '' })), /0 shell header\(s\)/);
  assert.match(problems(page({ foot: '' })), /0 shell footer\(s\)/);
  assert.match(problems(page({ header: '', bar: '', footBands: '', foot: '' })), /0 shell header[\s\S]*0 shell footer/);
});

test('3. the header: the plate a link to / named by the site, the motto, then the bands, nothing else; first in <body>', () => {
  for (const [header, check] of [
    [FULL, problems],
    [STICK, (h) => productProblems(productPage({ header: h }))],
  ]) {
    const on = (h) => (header === FULL ? check(page({ header: h })) : check(h));
    assert.match(on(header.replace('href="/"', 'href="/basilisk/"')), /plate links to "\/basilisk\/", expected "\/"/);
    assert.match(on(header.replace(' data-shell="home"', '')), /0 plate link\(s\)/);
    assert.match(on(header.replace('alt="zUrp Embedded"', 'alt="logo"')), /plate's alt text is "logo", expected the site's name "zUrp Embedded"/);
    assert.match(on(header.replace(/<img [^>]*>/, '')), /plate link holds 0 image/);
    assert.match(on(header.replace('Measured. Stamped. Filed.</p>', 'Measured.</p>')), /motto says "Bureau of Measures · Measured\."/);
    assert.match(on(header.replace(MOTTO, '')), /0 motto\(s\)/);
    assert.match(on(header.replace(BANDS, '')), /0 band block\(s\)/);
    assert.match(on(header.replace(` ${BANDS}`, '').replace(MOTTO, `${BANDS} ${MOTTO}`)), /not the plate, the motto, then the bands|bands are not its last element/);
    assert.match(on(header.replace(BANDS, `${BANDS}<span>x</span>`)), /bands are not its last element/);
    assert.match(on(header.replace(BANDS, BANDS.replace(' <div class="shell-band-mustard"></div>', ''))), /bands are \["orange","brown-light"\]/);
    assert.match(on(header.replace(/<header ([^>]*)>/, '<header $1><a class="shell-badge" href="/" data-shell="badge">ZE</a>')), /says ".*ZE.*", expected nothing but its motto[\s\S]*retired « ZE » badge/);
    assert.match(on(header.replace(MOTTO, `<span>ZURP EMBEDDED · BUREAU OF MEASURES</span> ${MOTTO}`)), /expected nothing but its motto[\s\S]*retired title "ZURP EMBEDDED · BUREAU OF MEASURES"/);
  }
  assert.match(problems(page({ header: `<div>skip</div>${FULL}` })), /not the first element of <body>/);
  assert.match(problems(page({ header: FULL.replace('<header ', '<div ').replace('</header>', '</div>') })), /1 shell header\(s\) <header data-shell="header">, expected 1/);
});

test('3b. the home page: the plate in the <h1> of the full header, then the inert compact bar that fades in; a product page: the sticky bar, no <h1> in it, no second bar', () => {
  assert.match(problems(page({ header: FULL.replace(/<\/?h1[^>]*>/g, '') })), /full header: the plate link is not inside an <h1>/);
  assert.match(problems(page({ bar: '' })), /0 compact bar\(s\) \[data-shell="bar"\], expected 1 on the home page/);
  assert.match(problems(page({ bar: BAR.replace(' inert', '') })), /compact bar is not inert at the top of the page/);
  assert.match(problems(page({ bar: BAR.replace('shell-fade', 'shell-stick') })), /compact bar has not the shell-fade class/);
  assert.match(problems(page({ bar: BAR.replace(' aria-label="zUrp Embedded — home"', '') })), /compact bar: the plate link is named null, expected "zUrp Embedded — home"/);
  assert.match(problems(page({ bar: BAR.replace(MOTTO, '') })), /compact bar: 0 motto/);
  assert.match(problems(page({ bar: `<p>x</p>${BAR}` })), /compact bar is not right after the full header/);
  // The home page's shell on a product page, and the other way round.
  assert.match(productProblems(productPage({ header: FULL, bar: BAR })), /header: 1 <h1> in it, expected none[\s\S]*shell-stick class[\s\S]*1 compact bar/);
  assert.match(productProblems(productPage({ header: STICK.replace('shell-stick', 'shell-fade') })), /header has not the shell-stick class/);
  assert.match(productProblems(productPage({ header: STICK.replace(' aria-label="zUrp Embedded — home"', '') })), /header: the plate link is named null/);
  assert.match(problems(page({ header: STICK, bar: '' })), /full header: the plate link is not inside an <h1>/);
});

test('4. the bands: orange, mustard, light brown at the foot of the header and of the bar; reversed right over the footer', () => {
  const swapped = BANDS.replace('shell-band-orange', 'shell-band-x').replace('shell-band-brown-light', 'shell-band-orange').replace('shell-band-x', 'shell-band-brown-light');
  assert.match(problems(page({ header: FULL.replace(BANDS, swapped) })), /full header: its bands are \["brown-light","mustard","orange"\]/);
  assert.match(problems(page({ bar: BAR.replace(BANDS, swapped) })), /compact bar: its bands are \["brown-light","mustard","orange"\]/);
  assert.match(productProblems(productPage({ header: STICK.replace(BANDS, swapped) })), /header: its bands are \["brown-light","mustard","orange"\]/);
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

// The CSS of a page, as Astro minifies it: the layout's palette, the header's global rules (those of
// src/components/v2/SiteHeader.astro that the check reads), the footer's scoped ones.
const CSS =
  ':root{--cream:#efe6d0;--ink:#2b1a0e;--brown:#4a2e1b;--brown-light:#7a4a26;--orange:#e8641b;--mustard:#d29a2c}' +
  '.shell-bar{background:var(--brown);color:var(--cream);border-radius:0}' +
  '.shell-bands{display:flex;flex-direction:column}.shell-bands>div{height:6px}' +
  '.shell-band-orange{background:var(--orange)}.shell-band-mustard{background:var(--mustard)}.shell-band-brown-light{background:var(--brown-light)}' +
  '.shell-home{display:block;margin:0 auto;line-height:0;border-radius:0}' +
  '.shell-full-inner{max-width:1080px;margin:0 auto}.shell-full-inner>*{opacity:calc(1 - var(--shell-p,0))}' +
  '.shell-full .shell-plate{filter:drop-shadow(0 1px 1px rgba(0,0,0,.55))}' +
  '.shell-compact{top:0;left:0;right:0;z-index:50;background:var(--brown);color:var(--cream)}' +
  '.shell-compact .shell-home{width:168px}.shell-stick{position:sticky}' +
  '.shell-fade{position:fixed;opacity:var(--shell-p,0);transform:translateY(calc((var(--shell-p,0) - 1)*12px));visibility:hidden}' +
  '.shell-fade.is-shown{visibility:visible}' +
  '@media (max-width:640px){.shell-compact .shell-home{width:120px}}@media (prefers-reduced-motion:reduce){.shell-fade{transform:none}}' +
  '.shell-foot[data-astro-cid-x7k2m] a[data-astro-cid-x7k2m]{color:var(--cream)}' +
  '.tile[data-astro-cid-t]{border:1.5px solid var(--brown)}';
const css = (more = '', base = CSS) => shellStyleProblems(base + more, 'p').join('\n');

test('6. the CSS of the shell: brown bars — full header and footer, compact bar —, each band its colour and 6 px high; the bar sticky on a product page, fixed on the home page', () => {
  assert.equal(css(), '');
  assert.match(css('', CSS.replace('.shell-band-mustard{background:var(--mustard)}', '.shell-band-mustard{background:var(--orange)}')), /mustard band .* is "#e8641b", expected mustard #d29a2c/);
  assert.match(css('', CSS.replace('--brown-light:#7a4a26', '--brown-light:#4a2e1b')), /brown-light band .* is "#4a2e1b"/);
  assert.match(css('.shell-bar{background:#15171c}'), /bars of the full header and the footer .* is "#15171c", expected brown/);
  assert.match(css('', CSS.replace('z-index:50;background:var(--brown);', 'z-index:50;')), /compact bar \(`\.shell-compact`\) is null, expected brown/);
  assert.match(css('', CSS.replace('.shell-bands>div{height:6px}', '.shell-bands>div{height:4px}')), /bands .* are "4px" high, expected 6px/);
  assert.match(css('', CSS.replace('.shell-stick{position:sticky}', '')), /compact bar \(`\.shell-stick`\) is null, expected position sticky/);
  assert.match(css('.shell-fade{position:absolute}'), /compact bar \(`\.shell-fade`\) is "absolute", expected position fixed/);
});

test('7. no rounded corner in the shell: on its bars, its plate link, its bands, nor on the bare elements it is made of', () => {
  assert.match(css('.shell-home{border-radius:4px}'), /`\.shell-home` rounds a corner of the shell/);
  assert.match(css('', CSS.replace('.shell-bar{background:var(--brown);color:var(--cream);border-radius:0}', '.shell-bar{background:var(--brown);color:var(--cream);border-radius:6px}')), /`\.shell-bar` rounds/);
  assert.match(css('.shell-foot[data-astro-cid-x7k2m]{border-top-left-radius:4px}'), /`\.shell-foot\[data-astro-cid-x7k2m\]` rounds/);
  assert.match(css('a{border-radius:2px}'), /`a` rounds/);
  // A rounded corner elsewhere on the page is not the shell's.
  assert.equal(css('.tile[data-astro-cid-t]{border-radius:6px}.shell-compact{border-radius:0 0}'), '');
});

test('8. the full header\'s brown ground never fades: no opacity nor filter on the element carrying it; its plate and motto may', () => {
  // The fade of the first try, the one the human saw make the header pale: the opacity on the ground.
  assert.match(css('.shell-full{opacity:calc(1 - var(--shell-p,0))}'), /`\.shell-full` changes the full header's brown ground \(opacity: calc\(1 - var\(--shell-p,0\)\)\)/);
  assert.match(css('header.shell-full[data-astro-cid-x]{opacity:.5}'), /`header\.shell-full\[data-astro-cid-x\]` changes the full header's brown ground/);
  assert.match(css('.shell-bar{filter:opacity(.4)}'), /`\.shell-bar` changes the full header's brown ground \(filter/);
  assert.match(css('@media (min-width:640px){.x>.shell-full{backdrop-filter:blur(2px)}}'), /`\.x>\.shell-full` changes/);
  assert.match(css('header{opacity:.9}'), /`header` changes the full header's brown ground/);
  // What fades is inside the ground: its plate, its motto; the compact bar fades as a whole.
  assert.equal(css('.shell-full .shell-plate{opacity:.5}.shell-full>.shell-full-inner{opacity:.2}.shell-full-inner{opacity:1}header .x{opacity:0}'), '');
});

test('9. the bar\'s fade: over 100 px of scroll, ending when its bottom edge meets the full header\'s; a switch under prefers-reduced-motion', () => {
  assert.equal(FADE_SPAN, 100);
  // A 300 px full header, a 112 px bar: the bar's bottom meets the header's at 188 px of scroll.
  const at = (y, reduce) => fadeProgress(y, 300, 112, reduce);
  assert.deepEqual([0, 88, 138, 188, 400].map((y) => at(y)), [0, 0, 0.5, 1, 1]);
  assert.equal(at(87), 0);
  assert.ok(at(89) > 0 && at(89) < 0.02, `${at(89)}`);
  // While it is translucent, the bar lies over the header: the header's bottom edge on the screen
  // (300 - y) is never above the bar's (112).
  for (let y = 0; y <= 400; y++) if (at(y) > 0 && at(y) < 1) assert.ok(300 - y > 112, `at ${y} px, translucent over the cream`);
  // Reduced motion: nothing in between.
  assert.deepEqual([0, 138, 187, 188, 400].map((y) => at(y, true)), [0, 0, 0, 1, 1]);
  // A header hardly taller than the bar: the fade starts at the top of the page, still ends at the meeting point.
  assert.deepEqual([0, 20, 40].map((y) => fadeProgress(y, 152, 112)), [0, 0.5, 1]);
  // Inert below half-way: the bar takes no focus while it is mostly transparent.
  assert.equal(INERT_BELOW, 0.5);
});

test('10. the focus never falls on <body> under the bar: turning inert while it holds the focus, the bar hands it to the full header\'s plate first', () => {
  // The decision: the bar turns inert (under INERT_BELOW) while the focus is inside it.
  assert.equal(handsFocusBack(0, true), true, 'back at the top of the page (Home), the focus in the bar');
  assert.equal(handsFocusBack(0.49, true), true, 'just under the inert threshold');
  assert.equal(handsFocusBack(INERT_BELOW, true), false, 'at the threshold the bar is not inert: the focus stays in it');
  assert.equal(handsFocusBack(1, true), false, 'the bar shown: the focus stays in it');
  assert.equal(handsFocusBack(0, false), false, 'the focus elsewhere on the page: it is not moved');
  assert.equal(handsFocusBack(0.3, false), false);
  // Along a scroll back to the top (a 300 px header, a 112 px bar), the focus in the bar is handed
  // back exactly where the bar turns inert, never while it may still hold it.
  for (let y = 400; y >= 0; y--) {
    const p = fadeProgress(y, 300, 112);
    assert.equal(handsFocusBack(p, true), p < INERT_BELOW, `at ${y} px`);
  }
  // The page's script: the decision taken before the bar is hidden or made inert, the focus given to
  // the full header's plate (the link of [data-shell="home"] inside .shell-full), without a scroll.
  const source = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src/components/v2/SiteHeader.astro'), 'utf8');
  const script = source.match(/<script>([\s\S]*?)<\/script>/)[1];
  const call = script.search(/if \(handsFocusBack\(p, bar\.contains\(document\.activeElement\)\)\) plate\?\.focus\(\{ preventScroll: true \}\)/);
  assert.ok(call > 0, 'the script hands the focus back to the plate when handsFocusBack says so');
  assert.ok(call < script.indexOf("bar.toggleAttribute('inert'") && call < script.indexOf("bar.classList.toggle('is-shown'"), 'before the bar turns inert or hidden');
  assert.match(script, /const plate = full\?\.querySelector<HTMLElement>\('\[data-shell="home"\]'\)/, 'the plate of the full header');
});
