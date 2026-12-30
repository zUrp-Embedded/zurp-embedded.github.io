// The tests of the guard of the pages' shell (scripts/lib/check-shell.mjs): the header — the zUrp
// Embedded plate, then its words, the site's motto over its small print, on the brown ground, then the
// bands; the full header, framed, and its fading bar on the home page, the square sticky bar on a
// product page, the Bureau of Measures in none (ticket #174) —, the button
// of the languages, part of each form of the header and placed off the shell's texts (ticket #79), and the footer of the « Bureau
// chaleureux » mock-up on every page, without a filing line or the site's motto; their grounds, textures and colours, the grounds
// that never fade, the frame the only rounded corners; the window of the bar's fade
// (src/lib/shell-fade.mjs); the textures of the shell, byte for byte the workshop's. Run with
// `npm test`; scripts/check-dist.mjs runs the same checks on the real dist/.
//
// The page and the CSS below are written as Astro builds them (compressed HTML, scope attributes on
// the footer's elements, minified CSS); the texts are those of content/site.yml, written here so
// that a test fails when the check stops reading them, not when someone edits a word.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

import { BAR_CLEAR, BAR_COLUMN, BAR_DEVISE, BAR_LINES, BAR_MIDDLE, BAR_NARROW, BAR_PICTURE_NARROW, BAR_PLATE_NARROW, BAR_SLACK, BAR_SMALL_PRINT, BAR_TALL, BAR_TRACKING, barTall, BUTTON_COLUMN, BUTTON_EDGE, BUTTON_IN, BUTTON_NARROW, BUTTON_NO_SCRIPT, BUTTON_TOP, BUTTON_WIDTHS, CHOICE, DEVISE_ADVANCES, DEVISE_KERNING, DEVISE_LINES, DEVISE_WIDE, FOOTER_BANDS, FRAME, FRAME_TOP, FULL_FROM, GRAIN_SVG, HEADER_BANDS, HEADER_BANDS_NARROW, HEADER_GONE, HEADER_HEIGHTS, HEADER_SLACK, PAPER_COPY, PAPER_FIRST, PAPER_TILE, NARROW_EDGE, PLATE_CLEAR, PLATE_CORNER, PLATE_DRAWN, PLATE_GAP, PLATE_NARROW, PLATE_RATIO, PLATE_SHOWN, PLATE_SLACK, PLATE_TOP, SCROLLBAR, SHEET_STICKS_FROM, STICKS_AT, SHELL_MATTER, STACKED_AT, WORDS_AT, WORDS_PART, headerMeasureProblems, headerWordsProblems, langButtonProblems, lengthAt, linesOf, paperPageProblems, paperProblems, plateShown, shellPageProblems, shellStyleProblems, svgOfUrl } from '../scripts/lib/check-shell.mjs';
import { FADE_SPAN, INERT_BELOW, fadeProgress, handsFocusBack } from '../src/lib/shell-fade.mjs';
import { siteContent } from '../src/lib/content.mjs';
import { FONTS, advances } from './support/image-texts.mjs';
import { LANG_ATTRIBUTES } from '../zurp-o-matic/lang/page.mjs';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const WANT = {
  home: true,
  name: 'zUrp Embedded',
  bureau: { title: 'Bureau of Measures', motto: ['Measured.', 'Stamped.', 'Filed.'] },
  homeLabel: 'zUrp Embedded — home',
  devise: 'Talent optional. Quitting isn’t.',
  smallPrint: 'Works every time, 60.0% of the time.',
  owner: 'A division of zUrp Industries.',
  orgLink: 'GitHub · @zUrp-Embedded',
  orgUrl: 'https://github.com/zUrp-Embedded',
  stamp: { by: 'Stamped & filed by', engine: 'zurp-o-matic', lines: ['01 DEC 2026 · rev 4218de0', '30 NOV 2026 · rev 4218de0'], href: '/zurp-o-matic/' },
};
const PRODUCT = { ...WANT, home: false };

const img = (w) =>
  `<img src="/_astro/zurp-embedded-plaque.Ab1x_Z${w}.webp" srcset="/_astro/zurp-embedded-plaque.Ab1x_Z${w}.webp ${w}w" alt="zUrp Embedded" sizes="${w}px" class="shell-plate" loading="eager" width="${w}" height="${w / 3}" decoding="async">`;
// The full header's bands: a cream rule, then orange, mustard, light brown, 10 px each, parted by 2 px cream rules.
const BANDS =
  '<div class="shell-bands" aria-hidden="true" data-shell="bands"> <div class="shell-band-cream shell-band-h10"></div> ' +
  '<div class="shell-band-orange shell-band-h10"></div> <div class="shell-band-cream shell-band-h2"></div> ' +
  '<div class="shell-band-mustard shell-band-h10"></div> <div class="shell-band-cream shell-band-h2"></div> ' +
  '<div class="shell-band-brown-light shell-band-h10"></div> </div>';
// The compact bar's: a 4 px cream band, then the three, 5 px each, touching.
const BAR_BANDS =
  '<div class="shell-bands" aria-hidden="true" data-shell="bands"> <div class="shell-band-cream shell-band-h4"></div> ' +
  '<div class="shell-band-orange shell-band-h5"></div> <div class="shell-band-mustard shell-band-h5"></div> ' +
  '<div class="shell-band-brown-light shell-band-h5"></div> </div>';
// The button of the languages, as the shell's header draws it in each of its forms, after its brown ground, before its bands (ticket #79).
const NAV =
  '<nav class="lang-choices" aria-label="Language" data-langs><button type="button" class="lang-choice" lang="en" data-lang-choice="en" aria-pressed="true">EN</button>' +
  '<button type="button" class="lang-choice" lang="fr" data-lang-choice="fr" aria-pressed="false">FR</button></nav>';
// The words of either form, right after its plate: the site's motto, then its small print.
const DEVISE = '<p class="shell-devise" data-shell="devise">Talent optional. Quitting isn’t.</p>';
const SMALL = '<p class="shell-small-print" data-shell="small-print">Works every time, 60.0% of the time.</p>';
const words = (inside = `${DEVISE} ${SMALL}`) => `<div class="shell-words" data-shell="words"> ${inside} </div>`;
// The Bureau as the header held it before ticket #174, for the mutations that bring it back.
const TITLE = '<p class="shell-title" data-shell="title">Bureau of Measures</p>';
const line = (text) => `<span class="shell-motto-line" data-shell="motto-line">${text}</span>`;
const OFFICE = `<div class="shell-office" data-shell="office"> ${TITLE} <p class="shell-motto" data-shell="motto"> ${line('Measured.')} ${line('Stamped.')} ${line('Filed.')} </p> </div>`;
const PLATE_H1 =
  '<h1 class="shell-full-title"> ' +
  `<a class="shell-home" href="/" aria-current="page" data-shell="home">${img(1080).replace('class="shell-plate"', 'class="shell-plate" data-home-plate')}</a> </h1>`;
const full = (inside = `${PLATE_H1} ${words()}`, nav = NAV) =>
  `<header class="shell-full" data-shell="header"> <div class="shell-ground shell-framed"> <div class="shell-full-inner"> ${inside} </div> </div> ${nav} ${BANDS} </header>`;
const FULL = full();
const compact = (tag, cls, more = '', inside = words(), nav = NAV) =>
  `<${tag} class="shell-compact ${cls}" data-shell="${tag === 'header' ? 'header' : 'bar'}"${more}> <div class="shell-ground"> <div class="shell-compact-inner"> ` +
  `<a class="shell-home" href="/" aria-label="zUrp Embedded — home" data-shell="home">${img(336)}</a> ${inside} </div> </div> ${nav} ${BAR_BANDS} </${tag}>`;
const BAR = compact('div', 'shell-fade', ' inert');
const STICK = compact('header', 'shell-stick');
const fb = (cls) => `<div class="${cls}" data-astro-cid-x7k2m></div>`;
const FOOT_BANDS =
  '<div class="shell-bands shell-foot-bands" aria-hidden="true" data-shell="foot-bands" data-astro-cid-x7k2m> ' +
  [fb('shell-band-brown-light shell-band-h10'), fb('shell-band-cream shell-band-h2'), fb('shell-band-mustard shell-band-h10'), fb('shell-band-cream shell-band-h2'), fb('shell-band-orange shell-band-h10'), fb('shell-band-cream shell-band-h10')].join(' ') +
  ' </div>';
// The footer's two sides: who we are (the filing line on a product page only), then the stamp — its
// engine's name a link to the engine's page, or no link when the catalog has none (ticket #204).
const ENGINE = '<a href="/zurp-o-matic/" data-astro-cid-x7k2m>zurp-o-matic</a>';
const BUILD = '<span class="shell-stamp-line" data-shell="stamp-line" data-astro-cid-x7k2m>01 DEC 2026 · rev 4218de0</span>';
const stampInner = (engine) =>
  '<span class="shell-stamp-by" data-shell="stamp-by" data-astro-cid-x7k2m>Stamped &amp; filed by</span><span class="shell-stamp-engine" data-shell="stamp-engine" data-astro-cid-x7k2m>' +
  `${engine}</span>${BUILD}`;
const stampOf = (engine) => `<div class="shell-stamp" data-shell="stamp" data-astro-cid-x7k2m>${stampInner(engine)}</div>`;
const STAMP_LINK = stampOf(ENGINE);
const STAMP_PLAIN = stampOf('zurp-o-matic');
// The stamp of before ticket #204: the whole of it the link, the line of the build in it.
const STAMP_WHOLE = `<a class="shell-stamp" href="/zurp-o-matic/" data-shell="stamp" data-astro-cid-x7k2m>${stampInner('zurp-o-matic')}</a>`;
// The left side as it was before ticket #75 — a product page's filing line, then the site's motto —,
// for the mutations that bring them back.
const FILED = '<p class="shell-foot-filed" data-shell="filed" data-astro-cid-x7k2m>Basilisk &amp; Co · filed under Libraries</p>';
const FOOT_DEVISE = '<p data-shell="devise" data-astro-cid-x7k2m>Talent optional. Quitting isn’t.</p>';
const NAME = '<p class="shell-foot-name" data-shell="name" data-astro-cid-x7k2m>zUrp Embedded</p>';
const footer = ({ filed = '', devise = '', stamp = STAMP_LINK } = {}) =>
  '<footer class="shell-ground shell-framed shell-foot" data-shell="footer" data-astro-cid-x7k2m> <div class="shell-inner" data-astro-cid-x7k2m> ' +
  '<div class="shell-foot-id" data-shell="identity" data-astro-cid-x7k2m>' +
  filed +
  NAME +
  devise +
  '<p data-shell="owner" data-astro-cid-x7k2m>A division of zUrp Industries.</p><p data-astro-cid-x7k2m><a href="https://github.com/zUrp-Embedded" data-shell="org" data-astro-cid-x7k2m>GitHub · @zUrp-Embedded</a></p></div> ' +
  `${stamp} </div> </footer>`;
const MAIN = '<main class="home"><div class="exhibit" data-home="exhibit"><dl class="registry" data-home="registry"><div class="registry-box" data-registry="object"><dt class="registry-label">OBJECT</dt> <dd class="pitch" data-home="pitch">Pitch</dd></div></dl></div><div class="x"><span>Catalog</span></div></main>';
const PRODUCT_MAIN = '<main class="z2-container"><h1>Basilisk</h1></main>';
const page = ({ header = FULL, bar = BAR, nav = '', main = MAIN, footBands = FOOT_BANDS, foot = footer() } = {}) =>
  `<!DOCTYPE html><html lang="en"><head><title>zUrp Embedded</title></head><body> ${header} ${bar} <script type="module">1</script> ${nav} ${main} ${footBands} ${foot} <script type="module">1</script> </body></html>`;
const productPage = ({ header = STICK, bar = '', nav = '', main = PRODUCT_MAIN, foot = footer() } = {}) => page({ header, bar, nav, main, foot });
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

test('3. the header: on its brown ground the plate a link to / named by the site, the motto, its small print to the character; then the bands; nothing else; first in <body>', () => {
  for (const [header, bands, check] of [
    [FULL, BANDS, problems],
    [STICK, BAR_BANDS, (h) => productProblems(productPage({ header: h }))],
  ]) {
    const on = (h) => (header === FULL ? check(page({ header: h })) : check(h));
    assert.match(on(header.replace('href="/"', 'href="/basilisk/"')), /plate links to "\/basilisk\/", expected "\/"/);
    assert.match(on(header.replace(' data-shell="home"', '')), /0 plate link\(s\)/);
    assert.match(on(header.replace('alt="zUrp Embedded"', 'alt="logo"')), /plate's alt text is "logo", expected the site's name "zUrp Embedded"/);
    assert.match(on(header.replace(/<img [^>]*>/, '')), /plate link holds 0 image/);
    // The motto and its small print: there, their words, in this order.
    assert.match(on(header.replace(DEVISE, '')), /0 motto\(s\) of the site \[data-shell="devise"\], expected 1 \("Talent optional\. Quitting isn’t\."\)/);
    assert.match(on(header.replace(SMALL, '')), /0 small print\(s\) \[data-shell="small-print"\], expected 1 \("Works every time, 60\.0% of the time\."\)/);
    assert.match(on(header.replace('Quitting isn’t.', 'Quitting is.')), /the motto of the site says "Talent optional\. Quitting is\.", expected "Talent optional\. Quitting isn’t\."/);
    assert.match(on(header.replace('60.0%', '60%')), /the small print says "Works every time, 60% of the time\.", expected "Works every time, 60\.0% of the time\."/);
    assert.match(on(header.replace(`${DEVISE} ${SMALL}`, `${SMALL} ${DEVISE}`)), /not the plate, the motto of the site, its small print, then the bands, in this order/);
    // The bands: last, under the ground.
    assert.match(on(header.replace(bands, '')), /0 band block\(s\)/);
    assert.match(on(header.replace(` ${bands}`, '').replace(SMALL, `${SMALL} ${bands}`)), /its bands are on its brown ground, expected under it/);
    assert.match(on(header.replace(bands, `${bands}<span>x</span>`)), /bands are not its last element/);
    // The brown ground: one, holding the plate and the words.
    assert.match(on(header.replace('class="shell-ground', 'class="x')), /0 brown ground\(s\) \(class shell-ground\), expected 1/);
    assert.match(on(header.replace(/<a class="shell-home"[^>]*>.*?<\/a>/, '').replace(/<div class="shell-ground[^"]*">/, (m) => `<a class="shell-home" href="/" aria-label="zUrp Embedded — home" data-shell="home">${img(336)}</a> ${m}`)), /its plate, its motto and its small print are not all on its brown ground|plate link is not inside an <h1>/);
    // Nothing else: the « ZE » badge, the retired title, in any case.
    assert.match(on(header.replace(/<header ([^>]*)>/, '<header $1><a class="shell-badge" href="/" data-shell="badge">ZE</a>')), /says ".*ZE.*", expected nothing but the motto of the site and its small print[\s\S]*retired « ZE » badge/);
    assert.match(on(header.replace(SMALL, `<span>ZURP EMBEDDED · BUREAU OF MEASURES</span> ${SMALL}`)), /expected nothing but the motto of the site and its small print[\s\S]*retired title "ZURP EMBEDDED · BUREAU OF MEASURES"/);
  }
  assert.match(problems(page({ header: `<div>skip</div>${FULL}` })), /not the first element of <body>/);
  assert.match(problems(page({ header: FULL.replace('<header ', '<div ').replace('</header>', '</div>') })), /1 shell header\(s\) <header data-shell="header">, expected 1/);
});

test('3b. the home page: the plate in the <h1> of the framed full header, then the inert compact bar that fades in; a product page: the sticky bar, no <h1> in it, no second bar; the compact bar square', () => {
  assert.match(problems(page({ header: FULL.replace(/<\/?h1[^>]*>/g, '') })), /full header: the plate link is not inside an <h1>/);
  assert.match(problems(page({ bar: '' })), /0 compact bar\(s\) \[data-shell="bar"\], expected 1 on the home page/);
  assert.match(problems(page({ bar: BAR.replace(' inert', '') })), /compact bar is not inert at the top of the page/);
  assert.match(problems(page({ bar: BAR.replace('shell-fade', 'shell-stick') })), /compact bar has not the shell-fade class/);
  assert.match(problems(page({ bar: BAR.replace(' aria-label="zUrp Embedded — home"', '') })), /compact bar: the plate link is named null, expected "zUrp Embedded — home"/);
  assert.match(problems(page({ bar: BAR.replace(DEVISE, '') })), /compact bar: 0 motto/);
  assert.match(problems(page({ bar: BAR.replace(SMALL, '') })), /compact bar: 0 small print/);
  assert.match(problems(page({ bar: `<p>x</p>${BAR}` })), /compact bar is not right after the full header/);
  // The full header framed (rounded, the worn frame); the compact bar square, on either page.
  assert.match(problems(page({ header: FULL.replace('shell-ground shell-framed', 'shell-ground') })), /full header: its brown ground is not framed/);
  assert.match(problems(page({ bar: BAR.replace('class="shell-ground"', 'class="shell-ground shell-framed"') })), /compact bar: its brown ground is framed \(class shell-framed\), expected square/);
  assert.match(productProblems(productPage({ header: STICK.replace('class="shell-ground"', 'class="shell-ground shell-framed"') })), /header: its brown ground is framed/);
  // The home page's shell on a product page, and the other way round.
  assert.match(productProblems(productPage({ header: FULL, bar: BAR })), /header: 1 <h1> in it, expected none[\s\S]*shell-stick class[\s\S]*1 compact bar/);
  assert.match(productProblems(productPage({ header: STICK.replace('shell-stick', 'shell-fade') })), /header has not the shell-stick class/);
  assert.match(productProblems(productPage({ header: STICK.replace(' aria-label="zUrp Embedded — home"', '') })), /header: the plate link is named null/);
  assert.match(problems(page({ header: STICK, bar: '' })), /full header: the plate link is not inside an <h1>/);
});

test('3c. the words and never the Bureau (ticket #174): in each form of the header one block, right after the plate, the site\'s motto then its small print; the French one\'s non-breaking space kept; the Bureau back in a header — as it was, by its words alone, hidden, in an attribute — fails', () => {
  for (const [check, what] of [
    [(inside) => problems(page({ header: full(`${PLATE_H1} ${inside}`) })), 'full header'],
    [(inside) => problems(page({ bar: compact('div', 'shell-fade', ' inert', inside) })), 'compact bar'],
    [(inside) => productProblems(productPage({ header: compact('header', 'shell-stick', '', inside) })), 'header'],
  ]) {
    const says = (inside, message) => assert.match(check(inside), new RegExp(`${what}: ${message}`), inside);
    assert.equal(check(words()), '');
    says(`${DEVISE} ${SMALL}`, '0 block\\(s\\) of words \\[data-shell="words"\\], expected 1');
    says(`${words(DEVISE)} ${SMALL}`, 'its words \\[data-shell="words"\\] do not hold the motto of the site and its small print');
    says(`<span class="x"></span> ${words()}`, 'its words \\[data-shell="words"\\] are not right after the plate');
    says(`${words()} ${words()}`, '2 motto\\(s\\) of the site');
    // The Bureau: under the words or before them, its marks dropped, one verb, hidden, in an attribute, in capitals.
    const back = 'it holds \\[data-shell="office"\\], \\[data-shell="title"\\], \\[data-shell="motto"\\], \\[data-shell="motto-line"\\], the Bureau of the header before ticket #174';
    says(`${words()} ${OFFICE}`, back);
    says(`${OFFICE} ${words()}`, back);
    says(`${words()} ${OFFICE.replace(/ data-shell="[^"]*"/g, '')}`, 'it says "Bureau of Measures", "Measured\\.", "Stamped\\.", "Filed\\.", of the Bureau, even hidden or in an attribute');
    says(`${words()} <p hidden style="display:none">BUREAU OF MEASURES</p>`, 'it says "Bureau of Measures", of the Bureau');
    says(`${words()} <i title="Bureau of  Measures"></i>`, 'it says "Bureau of Measures", of the Bureau');
    says(words(`${DEVISE} ${SMALL} <span>Stamped.</span>`), 'it says "Stamped\\.", of the Bureau');
  }
  // The French small print: its non-breaking space before « % », written as it is or as an entity; an ordinary one fails.
  const fr = { ...WANT, smallPrint: 'Ça marche à tous les coups, 60,0\u00a0% du temps.' };
  const said = (text) => problems(page({ header: FULL.replace('Works every time, 60.0% of the time.', text), bar: BAR.replace('Works every time, 60.0% of the time.', text) }), fr);
  assert.equal(said('Ça marche à tous les coups, 60,0\u00a0% du temps.'), '');
  assert.equal(said('Ça marche à tous les coups, 60,0&nbsp;% du temps.'), '');
  assert.match(said('Ça marche à tous les coups, 60,0 % du temps.'), /full header: the small print says .*: a non-breaking space of the text is lost, or added\n[\s\S]*compact bar: the small print says/);
  // The two texts, as the human wrote them (2026-12-28): the site's own, to the character.
  assert.equal(siteContent(undefined, 'en').header.smallPrint, 'Works every time, 60.0% of the time.');
  assert.equal(siteContent(undefined, 'fr').header.smallPrint, 'Ça marche à tous les coups, 60,0\u00a0% du temps.');
});

test('3d. the button of the languages, part of the header (ticket #79): one <nav data-langs> in each form of the header — the full header and the home page\'s bar, a product page\'s bar —, after its brown ground, before its bands; none anywhere else', () => {
  assert.equal(problems(page()), '');
  assert.equal(productProblems(productPage()), '');
  // The placement of ticket #75, a mutation: one <nav> after the header (and the home page's bar), before <main>, fixed to the window by the styles.
  const v75 = problems(page({ header: full(undefined, ''), bar: compact('div', 'shell-fade', ' inert', words(), ''), nav: NAV }));
  assert.match(v75, /full header: 0 button\(s\) of the languages <nav data-langs> in it, expected 1, after its brown ground and before its bands/);
  assert.match(v75, /compact bar: 0 button\(s\) of the languages <nav data-langs> in it, expected 1/);
  assert.match(v75, /1 button\(s\) of the languages <nav data-langs> outside the shell's header and its compact bar: the button is part of the header \(ticket #79\), never fixed to the window over the page/);
  assert.match(productProblems(productPage({ header: compact('header', 'shell-stick', '', words(), ''), nav: NAV })), /header: 0 button\(s\)[\s\S]*1 button\(s\) of the languages <nav data-langs> outside the shell's header:/);
  // Missing from one form, or twice in it.
  assert.match(problems(page({ header: full(undefined, '') })), /full header: 0 button\(s\) of the languages/);
  assert.match(problems(page({ bar: compact('div', 'shell-fade', ' inert', words(), '') })), /compact bar: 0 button\(s\) of the languages/);
  assert.match(problems(page({ header: full(undefined, `${NAV}${NAV}`) })), /full header: 2 button\(s\) of the languages/);
  assert.match(problems(page({ header: full(undefined, NAV.replace(/<(\/?)nav\b/g, '<$1div')) })), /full header: 1 button\(s\) of the languages <nav data-langs> in it, expected 1/, 'a <div>, not a <nav>');
  // In its form, but not after its ground and before its bands: on the plate's column, or under the bands.
  assert.match(problems(page({ header: full(`${PLATE_H1} ${words()} ${NAV}`, '') })), /full header: the button of the languages is not after its brown ground and before its bands/);
  assert.match(productProblems(productPage({ header: STICK.replace(` ${NAV} ${BAR_BANDS}`, ` ${BAR_BANDS} ${NAV}`) })), /header: its bands are not its last element[\s\S]*header: the button of the languages is not after its brown ground and before its bands/);
  // Its words are its own: the header says nothing but its texts and the button's.
  assert.match(problems(page({ header: full(undefined, `${NAV}<span>Choose</span>`) })), /full header: it says "Talent optional\. Quitting isn’t\. Works every time, 60\.0% of the time\. Choose", expected nothing but/);
  // Anywhere else: in the page's <main>, the placement before ticket #75.
  assert.match(problems(page({ main: MAIN.replace('<main class="home">', `<main class="home">${NAV}`) })), /1 button\(s\) of the languages <nav data-langs> outside the shell's header and its compact bar/);
  assert.match(productProblems(productPage({ main: PRODUCT_MAIN.replace('<h1>', `${NAV}<h1>`) })), /1 button\(s\) of the languages <nav data-langs> outside the shell's header:/);
});

test('4. the bands: under the full header a cream rule then orange, mustard, light brown, 10 px, parted by 2 px cream rules; under the bar 4 px of cream then the three, 5 px, touching; reversed right over the footer', () => {
  // The full header's bands under the bar, and the other way round.
  assert.match(problems(page({ header: FULL.replace(BANDS, BAR_BANDS) })), /full header: its bands are \[\["cream",4\],\["orange",5\],\["mustard",5\],\["brown-light",5\]\], expected \[\["cream",10\],\["orange",10\],\["cream",2\]/);
  assert.match(problems(page({ bar: BAR.replace(BAR_BANDS, BANDS) })), /compact bar: its bands are \[\["cream",10\][\s\S]*expected \[\["cream",4\]/);
  assert.match(productProblems(productPage({ header: STICK.replace(BAR_BANDS, BANDS) })), /header: its bands are/);
  // A cream rule missing — two bands touching —, a cream rule made transparent (a gap), a band without its height.
  assert.match(problems(page({ header: FULL.replace(' <div class="shell-band-cream shell-band-h2"></div>', '') })), /full header: its bands are \[\["cream",10\],\["orange",10\],\["mustard",10\]/);
  assert.match(problems(page({ header: FULL.replace('<div class="shell-band-cream shell-band-h2">', '<div class="shell-band-h2">') })), /full header: its bands are \[\["cream",10\],\["orange",10\],\[null,2\]/);
  assert.match(problems(page({ bar: BAR.replace('shell-band-orange shell-band-h5', 'shell-band-orange') })), /compact bar: its bands are \[\["cream",4\],\["orange",null\]/);
  assert.match(problems(page({ bar: BAR.replace(' <div class="shell-band-cream shell-band-h4"></div>', '') })), /compact bar: its bands are \[\["orange",5\]/);
  // Over the footer: reversed, the same cream rules, the cream rule over the footer.
  assert.match(problems(page({ footBands: FOOT_BANDS.replace('shell-band-brown-light shell-band-h10', 'shell-band-x shell-band-h10').replace('shell-band-orange shell-band-h10', 'shell-band-brown-light shell-band-h10').replace('shell-band-x', 'shell-band-orange') })), /footer's bands are \[\["orange",10\],\["cream",2\],\["mustard",10\],\["cream",2\],\["brown-light",10\],\["cream",10\]\]/);
  assert.match(problems(page({ footBands: FOOT_BANDS.replace(` ${fb('shell-band-cream shell-band-h10')}`, '') })), /footer's bands are .*, expected \[\["brown-light",10\],\["cream",2\],\["mustard",10\],\["cream",2\],\["orange",10\],\["cream",10\]\]/);
  assert.match(problems(page({ footBands: '' })), /0 footer band block/);
  assert.match(problems(page({ footBands: `${FOOT_BANDS}<p>x</p>` })), /not right over the footer/);
});

test('5. the footer (tickets #35, #75): the framed brown ground, last in <body>; on its left the name, the owner, the link to the organisation, in this order, same tab — no filing line, no motto of the site, on any page; on its right the stamp of zurp-o-matic, its date and rev, its engine\'s name alone a link to the engine\'s page exactly when there is one; nothing else, « filed with » least of all — free elsewhere on the page', () => {
  assert.match(problems(page({ foot: footer().replace('shell-ground shell-framed shell-foot', 'shell-foot') })), /shell footer is not the framed brown ground/);
  assert.match(problems(page({ foot: footer().replace('shell-ground shell-framed shell-foot', 'shell-ground shell-foot') })), /shell footer is not the framed brown ground/);
  assert.match(problems(page({ foot: `${footer()}<div class="z2-stamp">abc</div>` })), /not the last element of <body>/);
  // The left side: each line, its text.
  assert.match(problems(page({ foot: footer().replace('>zUrp Embedded</p>', '>zUrp</p>') })), /the footer's site's name says "zUrp", expected "zUrp Embedded"/);
  assert.match(problems(page({ foot: footer().replace('A division of zUrp Industries.', 'zUrp Industries') })), /owner says "zUrp Industries"/);
  assert.match(problems(page({ foot: footer().replace(/<p data-shell="owner"[^>]*>[^<]*<\/p>/, '') })), /0 owner\(s\) \[data-shell="owner"\] in the footer, expected 1/);
  // The link to the organisation: an <a>, to org.url, same tab, saying shell.footer.orgLink.
  assert.match(problems(page({ foot: footer().replace('https://github.com/zUrp-Embedded"', 'https://github.com/zUrp"') })), /footer's link goes to "https:\/\/github\.com\/zUrp"/);
  assert.match(problems(page({ foot: footer().replace('<a href="https://github.com/zUrp-Embedded"', '<a target="_blank" rel="noopener" href="https://github.com/zUrp-Embedded"') })), /footer's link opens elsewhere/);
  assert.match(problems(page({ foot: footer().replace('GitHub · @zUrp-Embedded</a>', 'zUrp Embedded</a>') })), /the footer's link says "zUrp Embedded", expected "GitHub · @zUrp-Embedded"/);
  assert.match(problems(page({ foot: footer().replace(/<a (href="https:\/\/github\.com\/zUrp-Embedded" data-shell="org"[^>]*)>([^<]*)<\/a>/, '<span $1>$2</span>') })), /link to the organisation is a <span>, expected a link <a>/);
  // The order: the name, the owner, the link.
  const swapped = footer().replace(/(<p class="shell-foot-name"[^>]*>[^<]*<\/p>)(<p data-shell="owner"[^>]*>[^<]*<\/p>)/, '$2$1');
  assert.match(problems(page({ foot: swapped })), /the footer's left side is not the name, the owner, then the link, in this order/);
  // The left side of before ticket #75 fails, on a product page and on the home page: the filing
  // line, the site's motto — marked, or as a bare line.
  assert.equal(productProblems(productPage()), '', 'a product page: the same left side as the home page');
  assert.match(productProblems(productPage({ foot: footer({ filed: FILED }) })), /the footer has a filing line \[data-shell="filed"\] \("Basilisk & Co · filed under Libraries"\), expected none/);
  assert.match(problems(page({ foot: footer({ filed: FILED }) })), /the footer has a filing line \[data-shell="filed"\]/);
  assert.match(productProblems(productPage({ foot: footer({ filed: FILED.replace(' data-shell="filed"', '') }) })), /the footer says « … filed under … », the filing line the human dropped[\s\S]*left side says ".*filed under Libraries.*", expected "zUrp Embedded A division of zUrp Industries\. GitHub · @zUrp-Embedded" and nothing else/);
  assert.match(problems(page({ foot: footer({ devise: FOOT_DEVISE }) })), /the footer has the motto of the site \[data-shell="devise"\] \("Talent optional\. Quitting isn’t\."\), expected none[\s\S]*the footer says the motto of the site "Talent optional\. Quitting isn’t\.", expected it nowhere in the footer/);
  assert.match(productProblems(productPage({ foot: footer({ devise: FOOT_DEVISE.replace(' data-shell="devise"', '') }) })), /the footer says the motto of the site "Talent optional\. Quitting isn’t\.", expected it nowhere in the footer/);
  assert.match(productProblems(productPage({ foot: footer({ filed: FILED, devise: FOOT_DEVISE }) })), /filing line[\s\S]*motto of the site/, 'the footer of before ticket #75');
  // The stamp: its three lines, its date and rev, its engine's name a link exactly when the engine has a page.
  assert.match(problems(page({ foot: footer().replace('Stamped &amp; filed by', 'Filed by') })), /the footer's stamp says "Filed by", expected "Stamped & filed by"/);
  assert.match(problems(page({ foot: footer().replace('>zurp-o-matic</a>', '>Astro</a>') })), /the footer's stamp names "Astro", expected "zurp-o-matic"/);
  assert.match(problems(page({ foot: footer().replace('rev 4218de0', 'rev 0000000') })), /the footer's stamp dates the build "01 DEC 2026 · rev 0000000", expected "01 DEC 2026 · rev 4218de0" or "30 NOV 2026 · rev 4218de0"/);
  assert.match(problems(page({ foot: footer().replace('01 DEC 2026', '02 NOV 2026') })), /dates the build "02 NOV 2026 · rev 4218de0"/);
  assert.equal(problems(page({ foot: footer().replace('01 DEC 2026 · rev 4218de0', '01 DEC 2026') }), { ...WANT, stamp: { ...WANT.stamp, lines: ['01 DEC 2026', '30 NOV 2026'] } }), '', 'no rev when the build cannot read its commit');
  assert.match(problems(page({ foot: footer({ stamp: STAMP_PLAIN }) })), /the footer's stamp holds 0 link\(s\), expected 1, its engine's name, to "\/zurp-o-matic\/"/);
  assert.match(problems(page({ foot: footer({ stamp: STAMP_LINK.replace('href="/zurp-o-matic/"', 'href="/zurp/"') }) })), /the link of the footer's stamp goes to "\/zurp\/", expected the engine's page "\/zurp-o-matic\/"/);
  const noEngine = { ...WANT, stamp: { ...WANT.stamp, href: null } };
  assert.equal(problems(page({ foot: footer({ stamp: STAMP_PLAIN }) }), noEngine), '', 'the simulator: no page of the engine, no link');
  assert.match(problems(page(), noEngine), /the footer's stamp holds a link \("\/zurp-o-matic\/"\), expected none: the catalog has no page of the engine, a link would be dead/);
  assert.match(problems(page({ foot: footer().replace(/(<\/div> )(<div class="shell-stamp"[\s\S]*?<\/div>)/, '$2$1') })), /the footer's stamp is not after its left side|left side \[data-shell="identity"\] does not hold/);
  assert.match(problems(page({ foot: footer().replace(BUILD, `${BUILD} Built with Astro`) })), /the footer's stamp says ".*Built with Astro", expected its three lines and nothing else/);
  // Nothing else: no credit, no joke, on either side or between them.
  assert.match(problems(page({ foot: footer().replace('</div> <div class="shell-stamp"', '</div> <p>Powered by coffee</p> <div class="shell-stamp"') })), /the footer says .*Powered by coffee.*, expected its two sides and nothing else/);
  assert.match(problems(page({ foot: footer().replace('GitHub · @zUrp-Embedded</a></p>', 'GitHub · @zUrp-Embedded</a></p><p>Made with Astro</p>') })), /the footer's left side says ".*Made with Astro", expected ".*" and nothing else/);
  // « Filed with », the footer's line before the stamp: never in the footer, whatever its case; free
  // elsewhere, where a project writes it in its sheet or its manual.
  assert.match(problems(page({ foot: footer().replace('</div> <div class="shell-stamp"', '</div> <p>FILED   with zUrp Embedded</p> <div class="shell-stamp"') })), /the footer says « filed with », its line before the stamp of zurp-o-matic/);
  assert.match(productProblems(productPage({ foot: footer().replace('</div> <div class="shell-stamp"', '</div> <p>Filed with zUrp Embedded</p> <div class="shell-stamp"') })), /the footer says « filed with »/);
  assert.equal(problems(page({ main: MAIN.replace('Pitch', 'Filed with zUrp Embedded') })), '');
  assert.equal(productProblems(productPage({ main: '<main class="z2-container"><h1>Basilisk</h1><p>Its bugs are filed with Pinefeat</p></main>' })), '');
});

test('5b. the footer\'s stamp (ticket #204): one link, its engine\'s name and nothing else, in the same tab; the line of the build in no link, in one piece — the stamp of before, a link as a whole, fails', () => {
  const stamped = (stamp, want = WANT) => problems(page({ foot: footer({ stamp }) }), want);
  assert.equal(stamped(STAMP_LINK), '');
  // The stamp of before, and one wrapped in the link: the line of the build in the link.
  const whole = /the whole footer's stamp is a link \("\/zurp-o-matic\/"\), expected its engine's name alone: the line of the build is text to be selected/;
  assert.match(stamped(STAMP_WHOLE), whole);
  assert.match(stamped(`<a href="/zurp-o-matic/">${STAMP_PLAIN}</a>`), whole);
  // A link that takes the line of the build in with the name, one on the line, one more on the first line.
  assert.match(stamped(STAMP_PLAIN.replace('<span class="shell-stamp-engine"', '<a href="/zurp-o-matic/"><span class="shell-stamp-engine"').replace(BUILD, `${BUILD}</a>`)), /the link of the footer's stamp says "zurp-o-matic01 DEC 2026 · rev 4218de0", expected the engine's name alone, "zurp-o-matic"/);
  const onRev = STAMP_LINK.replace('rev 4218de0', 'rev <a href="/zurp-o-matic/">4218de0</a>');
  assert.match(stamped(onRev), /holds 2 link\(s\), expected 1[\s\S]*the link of the footer's stamp says "4218de0", expected the engine's name alone/);
  assert.match(stamped(STAMP_PLAIN.replace('Stamped &amp; filed by', '<a href="/zurp-o-matic/">Stamped &amp; filed by</a>')), /the link of the footer's stamp says "Stamped & filed by"[\s\S]*is not in its engine's name/);
  assert.match(stamped(STAMP_LINK.replace('<a href', '<a target="_blank" href')), /the link of the footer's stamp opens elsewhere \(target="_blank"\), expected the same tab/);
  // Without a page of the engine: no link, on the name nor on the whole stamp.
  const noEngine = { ...WANT, stamp: { ...WANT.stamp, href: null } };
  assert.equal(stamped(STAMP_PLAIN, noEngine), '');
  assert.match(stamped(STAMP_WHOLE, noEngine), /the footer's stamp is a link \("\/zurp-o-matic\/"\), expected none/);
  // The rev in one piece: a tag or an invisible character in it, in either language.
  const cut = /the line of the build in the footer's stamp "01 DEC 2026 · rev 4218de0" is cut by a tag/;
  assert.match(stamped(STAMP_LINK.replace('4218de0', '4218<wbr>de0')), cut);
  assert.match(stamped(STAMP_LINK.replace('4218de0', '<b>4218</b>de0')), cut);
  assert.equal(stamped(STAMP_LINK.replace('01 DEC 2026 · rev 4218de0', '<span><span lang="en">01 DEC 2026 · rev 4218de0</span></span>')), '', 'in its group of the languages, whole');
  for (const hidden of ['\u200b', '\u2060', '\ufeff', '\u00ad', '&shy;', '&#8203;']) assert.match(stamped(STAMP_LINK.replace('4218de0', `4218${hidden}de0`)), /the footer's stamp dates the build /, JSON.stringify(hidden));
});

// The CSS of a page, as Astro minifies it: the layout's palette and page ground, the header's global
// rules (those of src/components/v2/SiteHeader.astro that the check reads), the footer's scoped ones;
// a media query written either way the minifier may write it. Every value the check reads is broken
// by a case of tests 6, 7, 8 or 12.
// The grain of the shell's brown as the build writes it (src/components/v2/SiteHeader.astro): the
// setting's SVG, percent-encoded in a data: URL.
const GRAIN_URL =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.6 -.3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const CSS =
  ":root{--cream:#efe6d0;--ink:#2b1a0e;--brown:#4a2e1b;--brown-light:#7a4a26;--orange:#e8641b;--mustard:#d29a2c;--font-display:'Archivo','IBM Plex Sans',sans-serif;--font-mono:'IBM Plex Mono',monospace}" +
  'html{font-family:var(--font-body);background-color:var(--cream);background-image:url(/texture/papier-creme.webp);color:var(--ink)}' +
  '.shell-ground{position:relative;isolation:isolate;background-color:var(--brown);background-image:linear-gradient(#3e261533,#3e261533),url(/texture/brun-rouille.webp);color:var(--cream)}' +
  `.shell-ground:before{content:"";position:absolute;inset:0;z-index:-2;pointer-events:none;background-image:${GRAIN_URL};opacity:.45;mix-blend-mode:overlay}` +
  '.shell-framed{border-radius:18px}.shell-framed:before{border-radius:inherit}' +
  '.shell-framed:after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border:22px solid transparent;border-image-source:url(/texture/cadre-use.webp);border-image-slice:55;border-image-repeat:stretch;filter:saturate(.7)brightness(.9)}' +
  '.shell-bands{display:flex;flex-direction:column}' +
  '.shell-band-cream{background:var(--cream)}.shell-band-orange{background:var(--orange)}.shell-band-mustard{background:var(--mustard)}.shell-band-brown-light{background:var(--brown-light)}' +
  '.shell-band-h2{height:2px}.shell-band-h4{height:4px}.shell-band-h5{height:5px}.shell-band-h10{height:10px}' +
  '.shell-home{display:block;margin:0 auto;line-height:0}' +
  '.shell-words{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;align-content:center;min-width:0}' +
  '.shell-devise{margin:0;color:var(--cream);font-family:var(--font-display);font-stretch:125%;font-weight:800;text-transform:uppercase;text-align:center;text-wrap:balance}' +
  '.shell-small-print{margin:0;color:var(--cream);font-family:var(--font-mono);text-align:center;text-wrap:balance}' +
  '.shell-full{position:relative;display:block;padding:12px max(12px,env(safe-area-inset-right,0px)) 0 max(12px,env(safe-area-inset-left,0px))}' +
  '.shell-full-inner{max-width:1240px;margin:0 auto;padding:35px 26px 22px;display:grid;grid-template-columns:1fr;align-items:center;justify-items:center;gap:6px}.shell-full-inner>*{opacity:calc(1 - var(--shell-p,0))}' +
  '.shell-plate{display:block;width:100%;height:auto}' +
  '.shell-full-title{margin:0;width:450px;height:157px;display:grid;grid-template-columns:minmax(0,1fr);align-items:center;line-height:0}.shell-full .shell-home{width:100%}' +
  '.shell-full .shell-plate{width:103.824%;max-width:none;margin-left:-1.95985%;filter:drop-shadow(0 2px 1px rgba(0,0,0,.55))}' +
  '.shell-full .shell-words{position:relative;align-content:start;gap:6px;min-height:89px;padding-top:11px}' +
  '.shell-full .shell-devise{max-width:1000px;min-height:33px;font-size:21px;line-height:24px;letter-spacing:.12em}' +
  '.shell-full .shell-small-print{font-size:15px;line-height:1.4;letter-spacing:.02em}' +
  '.shell-compact{top:0;left:0;right:0;z-index:50}' +
  '.shell-compact-inner{max-width:1240px;min-height:92px;margin:0 auto;padding:16px max(16px,env(safe-area-inset-right,0px)) 16px max(16px,env(safe-area-inset-left,0px));display:flex;align-items:center;gap:6px 16px}' +
  '.shell-compact .shell-home{flex:none;width:177px;margin:0 0 0 max(14.7px,50% - 573.3px)}.shell-compact .shell-words{position:relative;flex:none;gap:4px;width:323px;margin-left:min(50% - 331px,257px)}.shell-compact .shell-devise{letter-spacing:0;max-width:323px;font-size:14px;line-height:1.2}' +
  '.shell-compact .shell-small-print{font-size:12px;line-height:1.25}.shell-stick{position:sticky}' +
  'html:has(.shell-stick){scroll-padding-top:130px}' +
  '.shell-fade{position:fixed;opacity:var(--shell-p,0);transform:translateY(calc((var(--shell-p,0) - 1)*12px));visibility:hidden}' +
  '.shell-fade.is-shown{visibility:visible}' +
  '.lang-choices{position:absolute;top:30px;right:max(34px,50% - 570px);z-index:1;width:94px}' +
  '@media (width<=719.98px){.shell-full-inner{gap:0;padding:16px 23px 22px}.shell-full-title{width:min(100%,350px);height:104px;padding:0 50px 0 0}.shell-full .shell-words{gap:3px;min-height:72px;padding-top:9px}.shell-full .shell-devise{min-height:34px;font-size:clamp(10px,4vw - 3.7px,16px);line-height:18px;letter-spacing:clamp(.1px,3.5vw - 11.1px,.06em)}.shell-full .shell-small-print{font-size:clamp(9px,3vw - .7px,12.5px);line-height:1.25;letter-spacing:0}' +
  '.shell-full .shell-band-h10{height:3px}.shell-full .shell-band-h2{height:1px}.shell-full .lang-choices{top:45px;right:max(35px,50% - 175px);flex-direction:column;width:44px}.shell-full .lang-choice{flex:none}}' +
  '@media (width<=719.98px){.shell-compact-inner{flex-wrap:wrap;align-content:flex-start;min-height:81px;padding-top:11px;padding-bottom:10px}.shell-compact .shell-home{width:120px;margin-left:min(50% - 60px,100% - 222px)}.shell-compact .shell-words{flex:1 0 100%;margin-left:0}.shell-compact .shell-devise{letter-spacing:.05em;max-width:342px;font-size:10px;line-height:14px}.shell-compact .shell-small-print{display:none}.shell-compact .lang-choices{top:12px;right:20px}}' +
  '@media (prefers-reduced-motion:reduce){.shell-fade{transform:none}}' +
  '.shell-foot-bands[data-astro-cid-x7k2m],.shell-foot[data-astro-cid-x7k2m]{margin-left:max(12px,env(safe-area-inset-left,0px));margin-right:max(12px,env(safe-area-inset-right,0px))}' +
  '.shell-foot[data-astro-cid-x7k2m]{margin-bottom:12px}' +
  '.shell-foot[data-astro-cid-x7k2m] a[data-astro-cid-x7k2m]{color:var(--cream)}' +
  '.lang-choices{display:flex;gap:6px}html:not([data-lang-shown]) .lang-choices{display:none}.lang-choice{flex:1 1 0;min-width:0;height:32px;padding:0;border:1.5px solid var(--cream);border-radius:0;background:var(--brown) url(/texture/brun-rouille.webp);color:var(--cream)}' +
  '.tile[data-astro-cid-t]{border:1.5px solid var(--brown)}';
const css = (more = '', base = CSS) => shellStyleProblems(base + more, 'p').join('\n');

test('6. the CSS of the shell: the page on the paper over the cream; the brown ground on the rusty tile over the brown; the frame rounded with the worn border; each band its colour and height; the bar sticky on a product page, fixed on the home page', () => {
  assert.equal(css(), '');
  // The page's ground.
  assert.match(css('', CSS.replace('background-image:url(/texture/papier-creme.webp);', '')), /the page's ground \(`html` background-image\) is null, expected the texture \/texture\/papier-creme\.webp/);
  assert.match(css('', CSS.replace('html{font-family:var(--font-body);background-color:var(--cream)', 'html{font-family:var(--font-body);background-color:var(--paper)')), /the page's ground \(`html`\) is null, expected cream #efe6d0/);
  // The brown ground: the token under the tile.
  assert.match(css('', CSS.replace('background-image:linear-gradient(#3e261533,#3e261533),url(/texture/brun-rouille.webp);', '')), /brown ground of the shell \(`\.shell-ground` background-image\) is null, expected the texture \/texture\/brun-rouille\.webp/);
  assert.match(css('.shell-ground{background-color:#15171c}'), /brown ground of the shell \(`\.shell-ground`\) is "#15171c", expected brown #4a2e1b/);
  assert.match(css('', CSS.replace('background-color:var(--brown);', '')), /brown ground of the shell \(`\.shell-ground`\) is null, expected brown/);
  // The frame: rounded, the worn border-image on its ::after (written `:after` or `::after`).
  assert.match(css('', CSS.replace('.shell-framed{border-radius:18px}', '')), /the frame \(`\.shell-framed`\) has the radius null, expected rounded corners/);
  assert.match(css('.shell-framed{border-radius:0}'), /the frame \(`\.shell-framed`\) has the radius "0", expected rounded corners/);
  assert.match(css('', CSS.replace('border-image-source:url(/texture/cadre-use.webp);', '')), /the worn frame \(`\.shell-framed::after` border-image-source\) is null, expected the texture \/texture\/cadre-use\.webp/);
  assert.equal(css('', CSS.replace('.shell-framed:after{', '.shell-framed::after{')), '');
  // The bands' colours and heights.
  assert.match(css('', CSS.replace('.shell-band-mustard{background:var(--mustard)}', '.shell-band-mustard{background:var(--orange)}')), /mustard band .* is "#e8641b", expected mustard #d29a2c/);
  assert.match(css('', CSS.replace('--brown-light:#7a4a26', '--brown-light:#4a2e1b')), /brown-light band .* is "#4a2e1b"/);
  assert.match(css('', CSS.replace('.shell-band-cream{background:var(--cream)}', '.shell-band-cream{background:transparent}')), /cream band \(`\.shell-band-cream`\) is null, expected cream #efe6d0/);
  assert.match(css('', CSS.replace('.shell-band-h10{height:10px}', '.shell-band-h10{height:6px}')), /bands of `\.shell-band-h10` are "6px" high, expected 10px/);
  assert.match(css('', CSS.replace('.shell-band-h2{height:2px}', '')), /bands of `\.shell-band-h2` are null high, expected 2px/);
  // Thinner on a narrow screen (ticket #156), the full header's alone: the same rule on every band
  // would thin the footer's, or the bar's.
  assert.match(css('@media (width<640px){.shell-band-h10{height:3px}}'), /`\.shell-band-h10` \(@media \(width<640px\)\) sets a band's height \(height: 3px\), expected 10px at every width: only the full header's bands \(`\.shell-full \.shell-band-h10`\) are thinner on a narrow screen, the footer's keep their height/);
  assert.match(css('@media (width<640px){.shell-foot-bands[data-astro-cid-x7k2m] .shell-band-h2{height:1px}}'), /sets a band's height \(height: 1px\), expected 2px at every width/);
  assert.match(css('.shell-compact .shell-band-h5{max-height:3px}'), /`\.shell-compact \.shell-band-h5` sets a band's height \(max-height: 3px\)/);
  // The bars.
  assert.match(css('', CSS.replace('.shell-stick{position:sticky}', '')), /compact bar \(`\.shell-stick`\) is null, expected position sticky/);
  assert.match(css('.shell-fade{position:absolute}'), /compact bar \(`\.shell-fade`\) is "absolute", expected position fixed/);
});

test('7. no rounded corner in the shell but the frame\'s: the compact bar, its ground, the plate link, the bands, the bare elements are square', () => {
  assert.match(css('.shell-home{border-radius:4px}'), /`\.shell-home` rounds a corner of the shell/);
  assert.match(css('.shell-ground{border-radius:18px}'), /`\.shell-ground` rounds a corner of the shell/);
  assert.match(css('.shell-compact .shell-ground{border-bottom-left-radius:8px}'), /`\.shell-compact \.shell-ground` rounds/);
  assert.match(css('.shell-compact{border-radius:0 0 8px 8px}'), /`\.shell-compact` rounds/);
  assert.match(css('.shell-band-orange{border-radius:2px}'), /`\.shell-band-orange` rounds/);
  assert.match(css('.shell-foot[data-astro-cid-x7k2m]{border-top-left-radius:4px}'), /`\.shell-foot\[data-astro-cid-x7k2m\]` rounds/);
  assert.match(css('a{border-radius:2px}'), /`a` rounds/);
  // On the frame, only the frame: not what lies in it.
  assert.match(css('.shell-framed .shell-home{border-radius:4px}'), /`\.shell-framed \.shell-home` rounds/);
  // The frame is rounded, its pseudo-elements follow it; a rounded corner elsewhere on the page is not the shell's.
  assert.equal(css('.shell-framed{border-radius:18px 18px 18px 18px}.shell-framed:before{border-radius:inherit}.shell-full .shell-framed{border-radius:20px}'), '');
  assert.equal(css('.tile[data-astro-cid-t]{border-radius:6px}.shell-compact{border-radius:0 0}'), '');
});

test('8. the grounds of the shell never fade: no opacity nor filter on the full header, the brown ground (its pseudo-elements too), the bands, the footer; the plate and the words may, and the compact bar as a whole', () => {
  // The fade of the first try, the one the human saw make the header pale: the opacity on the ground.
  assert.match(css('.shell-full{opacity:calc(1 - var(--shell-p,0))}'), /`\.shell-full` changes a ground of the shell \(opacity: calc\(1 - var\(--shell-p,0\)\)\)/);
  assert.match(css('header.shell-full[data-astro-cid-x]{opacity:.5}'), /`header\.shell-full\[data-astro-cid-x\]` changes a ground of the shell/);
  assert.match(css('.shell-ground{filter:opacity(.4)}'), /`\.shell-ground` changes a ground of the shell \(filter/);
  assert.match(css('.shell-full .shell-ground:before{opacity:.8}'), /`\.shell-full \.shell-ground:before` changes a ground of the shell/);
  // The framed ground, by its other class: the full header's and the footer's.
  assert.match(css('.shell-framed{opacity:.5}'), /`\.shell-framed` changes a ground of the shell \(opacity: \.5\)/);
  assert.match(css('.shell-framed{filter:opacity(.3)}'), /`\.shell-framed` changes a ground of the shell \(filter: opacity\(\.3\)\)/);
  assert.match(css('.shell-framed:after{opacity:.6}'), /`\.shell-framed:after` changes a ground of the shell/);
  assert.match(css('@media (min-width:640px){.x>.shell-full{backdrop-filter:blur(2px)}}'), /`\.x>\.shell-full` changes/);
  assert.match(css('header{opacity:.9}'), /`header` changes a ground of the shell/);
  // The cream between the bands, the bands, the footer.
  assert.match(css('.shell-band-cream{opacity:.5}'), /`\.shell-band-cream` changes a ground of the shell/);
  assert.match(css('.shell-full .shell-bands{mix-blend-mode:multiply}'), /`\.shell-full \.shell-bands` changes a ground of the shell/);
  assert.match(css('.shell-foot-bands[data-astro-cid-x7k2m]{opacity:.9}'), /`\.shell-foot-bands\[data-astro-cid-x7k2m\]` changes/);
  assert.match(css('.shell-foot[data-astro-cid-x7k2m]{opacity:.9}'), /`\.shell-foot\[data-astro-cid-x7k2m\]` changes/);
  assert.match(css('footer{filter:blur(1px)}'), /`footer` changes a ground of the shell/);
  // What fades is on the ground: its plate, its words; the compact bar fades as a whole.
  assert.equal(css('.shell-full .shell-plate{opacity:.5}.shell-full>.shell-full-inner{opacity:.2}.shell-full-inner{opacity:1}header .x{opacity:0}.shell-full .shell-words{filter:drop-shadow(0 0 .8px var(--cream))}.shell-fade{opacity:.3}'), '');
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

test('11. the textures of the matter, the shell\'s and the blocks\': byte for byte the workshop\'s files (design/matiere/ of 2026-11-30)', () => {
  // The sha256 of the files the human's mock-up « Bureau chaleureux » v11 was validated with, written
  // here by hand: a texture retouched, re-exported or swapped fails.
  const WORKSHOP = {
    'brun-rouille.png': '73c323b7c338da4d459bacd996ad33d621361917ba7d43dc4a704c25a427a5d4',
    'papier-creme.png': 'd076bd6e80074ba94f9be15211e98f14c4844b446cf7132cd1c5183876433167',
    'cadre-use.png': '5917311ceeb29ef2432910bcba08f2ee2613acd31807234a3f13247d7a1f3f12',
    'usure-lettres.png': '52b5273b12c9be46829299a2f4520199e8c399cd9491f5c6bb95dd20842e7e5f',
    // The blocks' (ticket #28): design/matiere/p0/bandeau.png (1063 × 84, RGBA) and papier-carte.png (627 × 627, RGB).
    'bandeau.png': '4d6ab2323406ddb01ff460ee34d3f5b588ae25ebcd4a4bf870318c98ad0713b7',
    'papier-carte.png': '08324078a8f210b575b704f7c3eb3552b9f786646d438b4296fbdcd1cb0dbc5e',
  };
  const dir = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src/assets/matiere');
  for (const [file, sha256] of Object.entries(WORKSHOP)) {
    assert.equal(createHash('sha256').update(readFileSync(resolve(dir, file))).digest('hex'), sha256, `src/assets/matiere/${file}`);
  }
});

test('12. the CSS of the shell\'s layout: 12 px of cream around the full header and the footer; the full header stacked and centred over and under 860 px, never in columns again; in either form the motto in Archivo 800 at 125 %, in capitals, over its small print, in the mono as it is written; nothing of the Bureau left; the compact bar\'s plate 170 px as it shows (its picture 120 px under 720 px), its small print hidden under 720 px (ticket #188)', () => {
  const without = (from, to = '') => {
    assert.equal(CSS.split(from).length, 2, `once in the fixture: ${from}`);
    return css('', CSS.replace(from, to));
  };
  // The margins: the full header's padding, the footer's margins, written `12px` or kept off a notch.
  assert.match(without('.shell-full{position:relative;display:block;padding:12px max(12px,env(safe-area-inset-right,0px)) 0 max(12px,env(safe-area-inset-left,0px))}', '.shell-full{position:relative;display:block}'), /full header \(`\.shell-full` padding-top\) is null, expected 12 px[\s\S]*padding-left[\s\S]*padding-right/);
  assert.match(without('padding:12px max(12px,env(safe-area-inset-right,0px)) 0', 'padding:12px 0 0'), /full header \(`\.shell-full` padding-right\) is "0", expected 12 px/);
  assert.match(css('.shell-full{padding-top:4px}'), /full header \(`\.shell-full` padding-top\) is "4px"/);
  assert.match(without('.shell-foot[data-astro-cid-x7k2m]{margin-bottom:12px}'), /the footer \(`\.shell-foot` margin-bottom\) is null, expected 12 px/);
  assert.match(without('margin-left:max(12px,env(safe-area-inset-left,0px));margin-right', 'margin-right'), /the footer \(`\.shell-foot` margin-left\) is null[\s\S]*the footer's bands \(`\.shell-foot-bands` margin-left\) is null/);
  assert.match(css('.shell-foot-bands[data-astro-cid-x7k2m]{margin-inline:0}'), /footer's bands \(`\.shell-foot-bands` margin-left\) is "0"[\s\S]*margin-right\) is "0"/);
  assert.match(css('.shell-foot[data-astro-cid-x7k2m]{margin:0 auto}'), /footer \(`\.shell-foot` margin-left\) is "auto"[\s\S]*margin-bottom\) is "0"/);
  assert.equal(css('.shell-foot[data-astro-cid-x7k2m]{margin:0 12px 12px}.shell-full{padding:12px}'), '');
  // The full header, stacked and centred on a screen under 860 px and on one over it (the human's,
  // 2026-12-05): the three columns of before, as they were, fail over 860 px — the guard of criterion 1.
  assert.deepEqual(STACKED_AT, [375, 1280]);
  const THREE = 'minmax(280px,540px) 1fr auto';
  const restored = css('@media (max-width:860px){.shell-full-inner{grid-template-columns:1fr}}', CSS.replace('grid-template-columns:1fr;align-items', `grid-template-columns:${THREE};align-items`));
  assert.match(restored, /at 1280 px the full header's columns \(`\.shell-full-inner` grid-template-columns\) are "minmax\(280px,540px\) 1fr auto", expected one/);
  assert.match(restored, /`\.shell-full-inner` sets the full header in columns again \(grid-template-columns: minmax\(280px,540px\) 1fr auto\)/);
  assert.doesNotMatch(restored, /at 375 px the full header's columns/, 'under 860 px they were stacked');
  // Columns over 860 px only, as a minifier may write the query: at 1280 px, not at 375 px.
  for (const query of ['(min-width:861px)', '(width>860px)', '(width>=861px)', 'screen and (min-width:1000px)']) {
    const got = css(`@media ${query}{.shell-full-inner{grid-template-columns:${THREE}}}`);
    assert.match(got, /at 1280 px the full header's columns .* are "minmax\(280px,540px\) 1fr auto", expected one/, query);
    assert.doesNotMatch(got, /at 375 px the full header's columns/, query);
    assert.match(got, new RegExp(`\\.shell-full-inner\` \\(@media ${query.replace(/[()]/g, '\\$&')}\\) sets the full header in columns again`), query);
  }
  // Columns under 860 px only: at 375 px, not at 1280 px.
  {
    const got = css('@media (width<=860px){.shell-full-inner{grid-template-columns:repeat(3,1fr)}}');
    assert.match(got, /at 375 px the full header's columns .* are "repeat\(3,1fr\)", expected one/);
    assert.doesNotMatch(got, /at 1280 px the full header's columns/);
  }
  // Columns by any other way, under any at-rule: the grid shorthands, the areas, the flow, a display but grid.
  assert.match(css('.shell-full-inner{grid-template:auto/1fr 1fr}'), /sets the full header in columns again \(grid-template: auto\/1fr 1fr\)/);
  assert.match(css('.shell-full-inner{grid:auto-flow/1fr auto}'), /in columns again \(grid: auto-flow\/1fr auto\)/);
  assert.match(css('.shell-full-inner{grid-template-areas:"plate words"}'), /in columns again \(grid-template-areas/);
  assert.match(css('.shell-full-inner{grid-auto-flow:column}'), /in columns again \(grid-auto-flow: column\)/);
  assert.match(css('@media (prefers-reduced-motion:reduce){.shell-full-inner{grid-template-columns:1fr auto}}'), /`\.shell-full-inner` \(@media \(prefers-reduced-motion:reduce\)\) sets the full header in columns again/);
  assert.match(without('display:grid;grid-template-columns:1fr;', 'display:flex;'), /at 375 px the full header \(`\.shell-full-inner` display\) is "flex", expected a grid[\s\S]*at 1280 px the full header \(`\.shell-full-inner` display\) is "flex"[\s\S]*in columns again \(display: flex\)/);
  assert.equal(css('.shell-full-inner{grid-template-columns:repeat(1,1fr)}@media (min-width:720px){.shell-full-inner{gap:4px;padding:34.5px 40px 24px}}'), '', 'one column, written another way; the wide version spaced otherwise, within the 5 px');
  assert.match(css('@media (min-width:861px){.shell-full-inner{gap:4px;padding:34.5px 40px 24px}}'), /`\.shell-full-inner` \(@media \(min-width:861px\)\) gives the full header a step more, held at 861–1920 px/, 'the same on a wide screen alone: a third version (test 12b)');
  // Centred; the plate's width, 450 px as it shows on a wide screen (test 12b: its measures).
  assert.match(without('align-items:center;justify-items:center;gap:6px', 'align-items:center;gap:6px'), /at 375 px the full header's plate and words \(`\.shell-full-inner` justify-items\) are null, expected centred[\s\S]*at 1280 px/);
  assert.match(css('@media (min-width:861px){.shell-full-inner{justify-items:start}}'), /at 1280 px the full header's plate and words .* are "start", expected centred/);
  assert.equal(css('.shell-full-inner{place-items:center}'), '');
  assert.match(without('width:450px;'), /at 1280 px the full header's plate cannot be measured \(`\.shell-full-title` width null,[\s\S]*at 768 px the full header's plate cannot be measured/);
  assert.match(without('width:min(100%,350px);'), /at 640 px the full header's plate \(`\.shell-full-title` width "450px"\) shows 400 px wide, .*, expected 300 px/);
  assert.match(css('@media (min-width:861px){.shell-full-title{width:540px}}'), /at 1280 px the full header's plate \(`\.shell-full-title` width "540px"\) shows 540 px wide, the clear margins of its picture \(560\.6 px\) not counted, expected 450 px, 1 px either way/);
  assert.doesNotMatch(css('@media (min-width:861px){.shell-full-title{width:540px}}'), /at (390|430|768) px the full header's plate \(/);
  // The words: one column, centred together in their room in the bar, from the top of it down in the full header (tickets #177, #180).
  assert.match(without('justify-items:center;align-content:center;min-width:0', 'justify-items:center;min-width:0'), /at 320 px the compact bar's words \(`\.shell-compact \.shell-words`, or `\.shell-words`\) are laid "center" across \(justify-items\) and null down \(align-content\), expected centred, the two together[\s\S]*at 1280 px the compact bar's words/);
  assert.match(css('.shell-full .shell-words{grid-template-columns:1fr auto}'), /at 375 px the full header's words .* are display "grid" with the columns "1fr auto", expected a grid of one column: the small print under the motto, not beside it/);
  assert.match(css('.shell-compact .shell-words{display:flex}'), /at 320 px the compact bar's words .* are display "flex"/);
  assert.match(css('.shell-words{grid-auto-flow:column}'), /the compact bar's words .* flowing "column", expected a grid of one column/);
  assert.match(css('.shell-full .shell-words{align-content:center}'), /at 1280 px the full header's words .* are laid "center" across \(justify-items\) and "center" down \(align-content\), expected centred across, from the top of their room down \(start\), the two together/);
  assert.match(css('@media (width<720px){.shell-full .shell-words{align-content:center}}'), /at 375 px the full header's words .* "center" down \(align-content\), expected centred across, from the top of their room down \(start\), the two together/);
  // Nothing taken out of the column or out of its order: the plate, the motto, its small print.
  assert.match(css('.shell-full .shell-devise{order:-1}'), /`\.shell-full \.shell-devise` moves a part of the full header out of its column \(order: -1\)/);
  assert.match(css('.shell-full-inner>*{grid-column:2}'), /`\.shell-full-inner>\*` moves a part/);
  assert.match(css('@media (min-width:861px){.shell-full-title{justify-self:start}}'), /`\.shell-full-title` \(@media \(min-width:861px\)\) moves a part of the full header out of its column \(justify-self: start\)/);
  assert.match(css('.shell-full .shell-plate{float:left}'), /moves a part .* \(float: left\)/);
  assert.equal(css('.shell-compact .shell-words{order:2}.shell-full .shell-words{order:0}'), '', 'the compact bar keeps its row; an order of 0 is the order of the page');
  // The motto: Archivo, 800, 125 % (or `expanded`, as a minifier writes it), capitals, on both headers.
  assert.match(without('font-weight:800;'), /at 320 px the motto of the site \(`\.shell-full \.shell-devise`, or `\.shell-devise`\) has the font-weight null, expected 800[\s\S]*`\.shell-compact \.shell-devise`, or `\.shell-devise`\) has the font-weight null/);
  assert.match(css('.shell-compact .shell-devise{font-weight:900}'), /motto of the site \(`\.shell-compact \.shell-devise`, or `\.shell-devise`\) has the font-weight "900", expected 800/);
  assert.match(without('font-stretch:125%;', 'font-stretch:112%;'), /has the font-stretch "112%", expected 125%/);
  assert.match(css('.shell-full .shell-devise{font-family:var(--font-mono)}'), /motto of the site \(`\.shell-full \.shell-devise`, or `\.shell-devise`\) has the font-family "'ibm plex mono',monospace", expected Archivo/);
  assert.match(css('@media (width>=720px){.shell-full .shell-devise{text-align:left}}'), /at 720 px the motto of the site .* has the text-align "left", expected center/);
  assert.equal(css('', CSS.replace('font-stretch:125%;', 'font-stretch:expanded;')), '');
  // The small print: the mono, as it is written, never in capitals.
  assert.match(css('.shell-small-print{text-transform:uppercase}'), /at 320 px the small print \(`\.shell-full \.shell-small-print`, or `\.shell-small-print`\) has the text-transform "uppercase", expected none: as it is written/);
  assert.match(css('.shell-compact .shell-small-print{font-family:var(--font-display)}'), /the small print \(`\.shell-compact \.shell-small-print`, or `\.shell-small-print`\) has the font-family "'archivo',[^"]*", expected the mono, IBM Plex Mono/);
  // Nothing of the Bureau left in the header's styles.
  assert.deepEqual(HEADER_GONE, ['.shell-office', '.shell-title', '.shell-motto', '.shell-motto-line']);
  for (const cls of HEADER_GONE) assert.match(css(`@media (width>=720px){.shell-full ${cls}{color:var(--cream)}}`), new RegExp(`styles \\${cls}, the Bureau of the header before ticket #174`));
  // The compact bar's small print: shown from 720 px, 720 px itself, the motto alone under it.
  assert.match(css('@media (max-width:720px){.shell-compact .shell-small-print{display:none}}'), /at 720 px the compact bar's small print \(`\.shell-compact \.shell-small-print` display\) is hidden, expected shown from 720 px, the motto alone under it/);
  assert.doesNotMatch(css('@media (max-width:720px){.shell-compact .shell-small-print{display:none}}'), /at 1280 px the compact bar's small print/);
  assert.match(css('.shell-compact .shell-small-print{display:none}'), /at 1280 px the compact bar's small print .* is hidden/);
  assert.match(css('@media (width<720px){.shell-compact .shell-small-print{display:block}}'), /at 320 px the compact bar's small print .* is shown[\s\S]*at 719 px the compact bar's small print .* is shown/);
  // The compact bar's plate: 170 px as it shows, 1 px either way, its picture 120 px under 720 px; a picture of 168 or 170 px, short.
  assert.match(css('.shell-compact .shell-home{width:200px}'), /at 1280 px the compact bar's plate \(`\.shell-compact \.shell-home` width\) is "200px": it shows 192\.6 px wide, the clear margins of its picture not counted, expected 170 px as it shows, 1 px either way/);
  assert.match(without('.shell-compact .shell-home{width:120px;', '.shell-compact .shell-home{'), /at 719 px the compact bar's plate \(`\.shell-compact \.shell-home` width\) is "177px", expected 120px, its picture whole/);
  for (const width of [168, 170, 175]) assert.match(css(`@media (width>=720px){.shell-compact .shell-home{width:${width}px}}`), /at 720 px the compact bar's plate .* expected 170 px as it shows/, `${width} px of picture`);
  assert.match(css('@media (max-width:720px){.shell-compact .shell-home{width:120px}}'), /at 720 px the compact bar's plate .* is "120px": it shows 115\.6 px wide, .* expected 170 px/);
  assert.match(css('.shell-compact .shell-home{width:clamp(177px,13.9vw,220px)}'), /at 1920 px the compact bar's plate .* expected 170 px/);
});

test('12b. the measures of the full header common to the three sites (ticket #156, the human\'s of 2026-12-27) in two versions and nothing between them (ticket #168, the human\'s of 2026-12-28), computed from the CSS: 365 px high from 720 px (ticket #179), 240 under (ticket #180), 5 px either way, whatever the language, no higher under 390; its plate as it shows — its drawing, not its picture (ticket #177, the human\'s of 2026-12-28) — 450 px wide, its top 50 px down, 300 px wide under 720 px, its top 30 px down, or what the page leaves beside the button, around the same middle (ticket #180); its bands 14 px in all under 720 px; the same sizes at every width from 720 px, its motto 21 px (ticket #183), no step more — each value off fails', () => {
  assert.deepEqual(HEADER_HEIGHTS, { 320: 240, 360: 240, 390: 240, 430: 240, 460: 240, 640: 240, 719: 240, 720: 365, 768: 365, 1023: 365, 1024: 365, 1280: 365, 1920: 365 });
  assert.equal(FULL_FROM, 720);
  assert.equal(HEADER_SLACK, 5);
  assert.deepEqual([PLATE_SHOWN, PLATE_TOP, PLATE_SLACK], [{ wide: 450, narrow: 300, bar: 170 }, 50, 1]);
  assert.deepEqual(PLATE_NARROW, { top: 30, middle: 80.5 });
  assert.deepEqual([320, 390, 419, 420, 719, 720, 1920].map((w) => plateShown(w)), [200, 270, 299, 300, 300, 450, 450]);
  // At no width narrower than before ticket #177, when its picture was 282 px wide at most, the page less 120 px.
  for (let w = 303; w < FULL_FROM; w++) assert.ok(plateShown(w) >= Math.min(282, w - 120) * PLATE_DRAWN, `${w} px`);
  assert.equal(HEADER_BANDS_NARROW.reduce((n, [, h]) => n + h, 0), 14);
  assert.deepEqual(HEADER_BANDS_NARROW.map(([c]) => c), HEADER_BANDS.map(([c]) => c), 'the same bands, in the same order');
  assert.equal(FOOTER_BANDS.reduce((n, [, h]) => n + h, 0), 44, 'the footer\'s keep their height');
  const measures = (more = '', base = CSS) => headerMeasureProblems(base + more, 'p').join('\n');
  const without = (from, to = '') => {
    assert.equal(CSS.split(from).length, 2, `once in the fixture: ${from}`);
    return measures('', CSS.replace(from, to));
  };
  assert.equal(measures(), '');
  // The heights: within 5 px either way, past it at each of the widths — a gap, a row, a padding, the words' room.
  assert.equal(measures('@media (width>=720px){.shell-full .shell-words{min-height:94px}}'), '', 'in the wide version 5 px more');
  const higher = measures('@media (width>=720px){.shell-full .shell-words{min-height:95px}}').split('\n');
  assert.equal(higher[0], 'p: at 1280 px the full header is 371 px high, from the top of the page to the bottom of its bands, expected 365 px, 5 px either way (the measures common to the three sites)');
  assert.deepEqual(higher.map((l) => l.match(/^p: at (.*?) the full header is 371 px high/)?.[1]), ['1280 px', '720 px', '720 px with a 17 px scrollbar', '768 px', '1023 px', '1024 px', '1920 px']);
  assert.match(measures('@media (width>=720px){.shell-full-title{height:147px}}'), /at 768 px the full header is 355 px high, .* expected 365 px/);
  assert.match(without('min-height:89px', 'min-height:99px'), /^p: at 1280 px the full header is 375 px high, .* expected 365 px, .*[\s\S]*at 1920 px the full header is 375 px high/, 'the height of before ticket #179');
  assert.match(measures('@media (width<720px){.shell-full .shell-words{min-height:86px}}'), /at 390 px the full header is 254 px high, .* expected 240 px[\s\S]*at 320 px[\s\S]*at 430 px[\s\S]*at 640 px[\s\S]*at 719 px/);
  // Under 720 px, back at the 225 px of before ticket #180, by the room of the words or by the row of the plate.
  for (const rule of ['.shell-full .shell-words{min-height:57px}', '.shell-full-title{height:89px}']) {
    const lower = measures(`@media (width<720px){${rule}}`);
    for (const width of [320, 360, 390, 430, 460, 640, 719]) assert.ok(lower.includes(`at ${width} px the full header is 225 px high, from the top of the page to the bottom of its bands, expected 240 px, 5 px either way`), `${rule} at ${width} px: ${lower}`);
    assert.doesNotMatch(lower, /at 720 px/, 'the wide version keeps its height');
  }
  // The header of before ticket #156 on a phone: its bands of 44 px, the plate under the button.
  assert.match(without('.shell-full .shell-band-h10{height:3px}.shell-full .shell-band-h2{height:1px}'), /at 320 px the full header's bands are \[\["cream",10\],.*\], expected \[\["cream",3\],\["orange",3\],\["cream",1\],\["mustard",3\],\["cream",1\],\["brown-light",3\]\][\s\S]*at 390 px the full header is 270 px high/);
  assert.match(measures('.shell-full .shell-band-h2{height:1px}'), /at 720 px the full header's bands are/, 'from 720 px, the bands of before');
  assert.match(measures('@media (width<720px){.shell-full .shell-small-print{display:none}}'), /at 320 px the full header's small print \(`\.shell-full \.shell-small-print` display\) is hidden, expected shown at every width/);
  // One height for both languages: the words' room, a height of its own.
  assert.match(without('gap:6px;min-height:89px', 'gap:6px'), /at 1280 px the full header's height cannot be computed from its CSS .*a height of its own, whatever the lines of its words/);
  // The letters: the motto 21 px at every width from 720 px (ticket #183), 10 px at least under it; the small print 9 px at least.
  assert.equal(DEVISE_WIDE, 21);
  const goes = without('font-size:21px', 'font-size:clamp(21px,2.7vw,26px)');
  assert.match(goes, /^p: at 1280 px the motto of the site \(`\.shell-full \.shell-devise` font-size\) is 26 px, expected 21 px at every width from 720 px\n/, 'the size of before ticket #183');
  assert.match(goes, /at 1023 px the motto of the site .* is 26 px, expected 21 px/);
  assert.match(goes, /at 720 px the full header has not the sizes it has at 1280 px \(letters of the motto: 21, at 1280 px 26\)/);
  assert.match(without('font-size:21px', 'font-size:clamp(18px,2.7vw,21px)'), /^p: at 720 px the motto of the site .* is 19\.44 px, expected 21 px/, 'smaller at 720 px alone, 21 at 1280 and 1920');
  assert.match(without('font-size:21px', 'font-size:max(21px,1.3vw)'), /^p: at 1920 px the motto of the site .* is 24\.96 px, expected 21 px/, 'larger at 1920 px alone');
  assert.match(without('font-size:clamp(10px,4vw - 3.7px,16px)', 'font-size:clamp(8px,4vw - 3.7px,16px)'), /at 320 px the letters of the motto of the site \(`\.shell-full \.shell-devise` font-size\) are "clamp\(8px,4vw - 3\.7px,16px\)", expected 10 px at least/);
  assert.match(without('clamp(9px,3vw - .7px,12.5px)', 'clamp(6px,2vw,12.5px)'), /at 320 px the letters of the small print .* expected 9 px at least/);
  // No higher under 390 px than at 390, the plate narrower.
  assert.match(measures('@media (width<=360px){.shell-full-inner{padding-bottom:24px}}'), /at 320 px the full header is 242 px high, more than at 390 px \(240 px\)[\s\S]*at 360 px/);
  assert.match(measures('@media (width<=360px){.shell-full-title{width:350px;padding:0}}'), /at 360 px the full header's plate is 290 px wide, no narrower than at 390 px: it narrows with the screen/);
  // The plate AS IT SHOWS: its width at each width, centred in its row.
  const PICTURE = 'width:103.824%;max-width:none;margin-left:-1.95985%;';
  for (const [what, picture] of [['the picture 450 px wide, the plate of before ticket #177', ''], ['the picture cut back to its row by the page\'s `img` rule', PICTURE.replace('max-width:none;', '')]]) {
    assert.match(without(PICTURE, picture), /at 1280 px the full header's plate \(`\.shell-full-title` width "450px"\) shows 433\.4 px wide, the clear margins of its picture \(450 px\) not counted, expected 450 px, 1 px either way[\s\S]*at 720 px with a 17 px scrollbar the full header's plate[\s\S]*at 1920 px the full header's plate/, what);
    assert.match(without(PICTURE, picture), /at 390 px the full header's plate .* shows 260\.1 px wide, .* expected 270 px/, what);
  }
  for (const [width, ok] of [[448.9, false], [449.1, true], [450.9, true], [451.1, false]]) assert.equal(without('width:450px;height:157px', `width:${width}px;height:157px`) === '', ok, `${width} px`);
  assert.match(without('width:450px;height:157px', 'width:min(100% - 192px,450px);height:157px'), /at 720 px with a 17 px scrollbar the full header's plate .* shows 435 px wide, .* expected 450 px/, 'the plate that narrowed beside the button, before ticket #168: only a scrollbar tells it');
  assert.match(without('min(100%,350px)', 'min(100%,310px)'), /at 460 px the full header's plate .* shows 260 px wide, .* expected 300 px/);
  assert.match(without('height:104px;padding:0 50px 0 0', 'height:104px;padding:0 40px 0 0'), /at 430 px the full header's plate .* shows 310 px wide, .* expected 300 px/);
  assert.match(without('height:157px;display:grid;grid-template-columns:minmax(0,1fr);align-items:center', 'height:157px;display:grid'), /at 1280 px the full header's plate is not centred in its row/);
  // Its top, 50 px down from 720 px, 1 px either way: the height the same, the plate up or down in it.
  const topped = (px) => without('padding:35px 26px 22px', `padding:${35 + px}px 26px ${22 - px}px`);
  assert.equal(topped(0.9), '');
  assert.equal(topped(-0.9), '');
  for (const [px, top] of [[1.1, '51\\.1'], [-1.1, '48\\.9'], [-23, '27']]) assert.match(topped(px), new RegExp(`at 1280 px the full header's plate shows from ${top} px down, expected 50 px, 1 px either way \\(common to the three sites\\)[\\s\\S]*at 720 px with a 17 px scrollbar the full header's plate shows from ${top} px down`));
  // Under 720 px (ticket #180), 1 px either way: its top 30 px down when it is 300 px wide, its middle the same when it is narrower; the height the same.
  const narrow = (px) => without('padding:16px 23px 22px', `padding:${16 + px}px 23px ${22 - px}px`);
  assert.equal(narrow(1.3), '');
  assert.equal(narrow(-0.5), '');
  for (const [px, top, middle] of [[1.5, '31\\.2', '81\\.6'], [-0.7, '29', '79\\.4'], [-11.7, '18', '68\\.4']]) {
    const said = narrow(px);
    for (const width of [430, 460, 640, 719]) if (px !== -0.7) assert.match(said, new RegExp(`at ${width} px the full header's plate shows from ${top} px down, expected 30 px, 1 px either way, when it is 300 px wide`), `${px} px`);
    for (const width of [320, 360, 390, 430, 460, 640, 719]) assert.match(said, new RegExp(`at ${width} px the middle of the full header's plate as it shows is ${middle} px down, expected 80\\.5 px, 1 px either way, whatever its width`), `${px} px`);
    assert.doesNotMatch(said, /at (320|390) px the full header's plate shows from/, 'narrower, its middle alone');
  }
  // Its picture whole, in its proportions, never drawn elsewhere than its box.
  for (const altered of ['object-fit:cover', 'clip-path:inset(2%)', 'transform:scale(1.04)', 'height:150px', 'aspect-ratio:2.97']) assert.ok(measures(`@media (width>=720px){.shell-full .shell-plate{${altered}}}`).includes(`alters the plate's picture (${altered.replace(':', ': ')}): expected whole, in its proportions`), altered);
  assert.match(measures('@media (width<720px){.shell-full-title{align-items:start}}'), /at 390 px the full header's plate is not centred in its row \(`\.shell-full-title`, a height of its own\): expected a grid, align-items: center/);
  // TWO VERSIONS (ticket #168): the step of a tablet of before, as it was, then any other, whatever it changes and wherever it lies.
  const TABLET = '.shell-full-inner{padding:35px 26px 17px}.shell-full .shell-words{gap:4px;min-height:79px}.shell-full .shell-small-print{font-size:13px}';
  const tablet = measures(`@media (width>=720px) and (width<=1023.98px){${TABLET}}`);
  assert.match(tablet, /`\.shell-full-inner` \(@media \(width>=720px\) and \(width<=1023\.98px\)\) gives the full header a step more, held at 720–1023 px: expected two versions, one from 720 px, one under it, and nothing between them/);
  assert.match(tablet, /at 768 px the full header is 350 px high, .* expected 365 px/);
  assert.match(tablet, /at 1023 px the full header has not the sizes it has at 1280 px \(height: 350, at 1280 px 365;/);
  const step = (rule, held) => assert.ok(measures(rule).includes(`gives the full header a step more, held at ${held} px: expected two versions`), `${rule}: ${measures(rule)}`);
  step('@media (width<=1023.98px){.shell-full .shell-words{letter-spacing:0}}', '320–1023');
  step('@media (min-width:1700px){.shell-devise{color:var(--mustard)}}', '1700–1920');
  step('@media (width>=1400px){.lang-choices{right:60px}}', '1400–1920');
  step('@media (width<=721px){.shell-full .shell-plate{opacity:.9}}', '320–721');
  step('@media (width<640px){.shell-full-title{width:300px}}', '320–639');
  step('@media (width>=640px){.shell-band-h2{height:2px}}', '640–1920');
  // On a query on the size it cannot read in px of width: refused, not passed over.
  for (const query of ['(max-width:60em)', '(max-height:500px)', '(orientation:portrait)', '(width<600px) and (hover:hover)']) assert.match(measures(`@media ${query}{.shell-full .shell-words{letter-spacing:0}}`), /gives the full header a step that cannot be read as a width in px/, query);
  assert.match(measures('@container (width>900px){.shell-full .shell-words{letter-spacing:0}}'), /cannot be read as a width in px/);
  // Not a step: the wide version written under its own query, a preference, the bar's and the footer's own.
  assert.equal(measures('@media (width>=720px){.shell-full .shell-words{letter-spacing:0}}@media (prefers-reduced-motion:reduce){.shell-full .shell-words{letter-spacing:0}}@media (width<=900px){.shell-compact .shell-words{letter-spacing:0}.shell-foot .shell-plate{letter-spacing:0}.shell-inner{gap:0}}'), '');
  // No size follows the window from 720 px, within the 5 px as it may be.
  assert.match(without('min-height:89px', 'min-height:clamp(87px,8.1vw,89px)'), /at 768 px the full header has not the sizes it has at 1280 px \(height: 363, at 1280 px 365;[^\n]*expected one version, the same at every width from 720 px/);
  assert.match(without('.shell-full .shell-small-print{font-size:15px', '.shell-full .shell-small-print{font-size:clamp(12px,1.2vw,15px)'), /at 1023 px the full header has not the sizes it has at 1280 px \(letters of the small print: /, 'the letters of the small print, the height the same');
  // shellStyleProblems runs it on every page.
  assert.match(css('@media (width>=720px){.shell-full .shell-words{min-height:95px}}'), /at 1280 px the full header is 371 px high/);
});

test('12c. the words of the header laid out from the CSS (ticket #174), the site\'s own texts in each of its languages, at every width from 320 to 1600 px and at 1920, with a classic scrollbar too: the motto on two lines at most in either form, the small print on one from 720 px, on two at most under it, both in their room, the small print the smaller; in the full header off the plate as it shows and over the worn frame, at a fixed height (ticket #177): the motto 21 px at every width from 720 px, on one line in English and two in French, the English lines 233 (ticket #183) and 270 px down (ticket #179), under 720 px 150 and 185 (ticket #180), the French motto starting where the English does, its small print closer under it, from 720 px 4 px at least between the two; in the bar from 720 px, the plate and the words on the line of the button, 46 px down (ticket #180) — the sources pass, each value off fails', async () => {
  const WORDS = Object.fromEntries(['en', 'fr'].map((lang) => {
    const { subtitle, smallPrint } = siteContent(undefined, lang).header;
    return [lang, { devise: subtitle, smallPrint }];
  }));
  // The advances of the letters are the font file's.
  const font = join(FONTS, 'Archivo-Expanded-ExtraBold.ttf');
  const letters = Object.keys(DEVISE_ADVANCES);
  advances(font, letters.join('')).forEach((a, i) => assert.ok(Math.abs(a - DEVISE_ADVANCES[letters[i]]) < 0.001, `${letters[i]}: ${a}`));
  // What a browser's kerning takes off the motto on one line: the ink of the motto between two H, which kern with nothing, less that of the two H alone, against the advances.
  // Large, 600 px: Pango lays each letter on a whole pixel, which counts for a tenth of the kerning at 100.
  const inked = async (text) => (await sharp({ text: { text, font: 'Archivo Expanded ExtraBold, 600', fontfile: font, rgba: true, dpi: 72 } }).metadata()).width;
  for (const [lang, { devise }] of Object.entries(WORDS)) {
    const text = devise.toUpperCase();
    const taken = [...text].reduce((sum, c) => sum + DEVISE_ADVANCES[c], 0) - ((await inked(`H${text}H`)) - (await inked('HH'))) / 600;
    assert.ok(taken <= DEVISE_KERNING[lang] && taken > DEVISE_KERNING[lang] - 0.02, `${text}: ${taken} em`);
  }
  // The count of lines: broken at the spaces, never at a non-breaking one.
  const lines = (text, room) => linesOf(text, { size: 10, room, advance: () => 0.6 });
  assert.deepEqual([lines('aa bb cc', 48), lines('aa bb cc', 47), lines('aa bb cc', 12), lines('aa bb cc', 11)], [1, 2, 3, Infinity]);
  assert.deepEqual([lines('aa 60 %', 30), lines('aa 60\u00a0%', 30)], [2, 2]);
  assert.equal(lines('60\u00a0%', 20), Infinity, 'one word');
  assert.equal(linesOf('ß', { size: 10, room: 100, advance: (c) => DEVISE_ADVANCES[c] }), null);

  const laid = (more = '', base = CSS, texts = WORDS) => headerWordsProblems(base + more, 'p', texts).join('\n');
  const without = (from, to = '') => {
    assert.equal(CSS.split(from).length, 2, `once in the fixture: ${from}`);
    return laid('', CSS.replace(from, to));
  };
  assert.equal(laid(), '');
  assert.equal(laid('', styles116('src/components/v2/SiteHeader.astro')), '', 'the sources as written');
  // The mock-up's sizes, which the guard refuses: 26 px at every width; the French on three lines at 320 px, a scrollbar there.
  assert.match(without('font-size:21px', 'font-size:26px'), /at 720 px the full header's motto "On n’a pas besoin[^"]*" \(fr\), 26 px, does not hold on two lines in the 644 px it has — and so at 720–759 px/);
  // From 720 px, 21 px in each language at every width (ticket #183): going with the window again, or one language larger.
  const goes = without('font-size:21px', 'font-size:clamp(21px,2.7vw,26px)').split('\n');
  assert.equal(goes.filter((l) => !/a line of the full header's motto \((en|fr)\) is 24 px high, its letters 2[4-6]/.test(l)).length, 4, 'in each language, without and with a scrollbar; besides, letters higher than their line');
  for (const lang of ['en', 'fr']) assert.ok(goes.includes(`p: at 779 px the full header's motto (${lang}) is 21.03 px, expected 21 px at every width from 720 px — and so at 779–1600, 1920 px`), goes.join('\n'));
  assert.match(laid('@media (width>=720px){.shell-full .shell-devise [lang=en]{font-size:1.1em}}'), /^p: at 720 px the full header's motto \(en\) is 23\.1 px, expected 21 px at every width from 720 px — and so at 720–1600, 1920 px\n[^\n]*with a 17 px scrollbar[^\n]*$/);
  // On one line in English, on two in French: the max-width breaks the French, 1074 px whole, in a wide window.
  assert.deepEqual(DEVISE_LINES, { en: 1, fr: 2 });
  assert.match(without('max-width:1000px;'), /^p: at 1151 px the full header's motto "On n’a pas besoin[^"]*" \(fr\) is on one line in the 1075 px it has, expected on two from 720 px — and so at 1151–1600, 1920 px\n[^\n]*with a 17 px scrollbar[^\n]*$/);
  assert.match(without('max-width:1000px', 'max-width:500px'), /at 720 px the full header's motto "Talent[^"]*" \(en\) is on two lines in the 500 px it has, expected on one from 720 px/);
  assert.match(without('letter-spacing:clamp(.1px,3.5vw - 11.1px,.06em)', 'letter-spacing:.06em'), /at 320 px with a 17 px scrollbar the full header's motto "On n’a [^"]*" \(fr\), 10 px, does not hold on two lines in the 233 px it has/);
  assert.match(without('max-width:342px;font-size:10px;', 'max-width:342px;font-size:12px;'), /at 320 px the compact bar's motto "On n’a [^"]*" \(fr\), 12 px, does not hold on two lines in the 288 px it has/);
  // A longer motto; one with a letter whose width is not known.
  assert.match(laid('', CSS, { en: { ...WORDS.en, devise: `${WORDS.en.devise} ${WORDS.en.devise} ${WORDS.en.devise}` } }), /the full header's motto .* \(en\), .* does not hold on two lines/);
  assert.match(laid('', CSS, { en: { ...WORDS.en, devise: 'Talent ø' } }), /the motto of the site "Talent ø" \(en\) holds a letter whose width is not known/);
  // The small print: one line from 720 px in the full header; two at most elsewhere.
  assert.match(without('.shell-full .shell-small-print{font-size:15px', '.shell-full .shell-small-print{font-size:25px'), /at 720 px the full header's small print "Ça marche[^"]*" \(fr\), 25 px, does not hold on one line in the 644 px it has/);
  assert.match(laid('@media (width<720px){.shell-full .shell-small-print{letter-spacing:9px}}'), /at 320 px the full header's small print .* does not hold on two lines/);
  // Smaller than the motto, in either form.
  assert.match(without('clamp(9px,3vw - .7px,12.5px)', 'clamp(10.5px,2.2vw,12.5px)'), /at 320 px the full header's small print is 10\.5 px, its motto 10 px \((en|fr)\): expected the small print smaller/, 'the mock-up\'s size');
  assert.match(without('.shell-compact .shell-small-print{font-size:12px', '.shell-compact .shell-small-print{font-size:14px'), /at 720 px the compact bar's small print is 14 px, its motto 14 px \(en\): expected the small print smaller/);
  // In the height of their room.
  assert.match(without('font-size:14px;line-height:1.2', 'font-size:14px;line-height:1.5'), /at 720 px the compact bar's words \(fr\) are 61 px high, over the 60 px of their room — and so at 720–1600, 1920 px/);
  assert.match(without('gap:6px;min-height:89px', 'gap:40px;min-height:89px'), /the full header's words \(fr\) are 109 px high, over the 78 px of their room/);
  // At a fixed height from 720 px, 3 px either way: the motto's line and the small print's, each off alone.
  assert.deepEqual(WORDS_AT, { lang: 'en', wide: { devise: 233, smallPrint: 270 }, narrow: { devise: 150, smallPrint: 185 }, slack: 3 });
  // The motto back at the 225 px of before ticket #183, the small print left at its own height.
  const back = CSS.replace('min-height:89px;padding-top:11px', 'min-height:89px;padding-top:3px').replace('min-height:33px', 'min-height:41px');
  assert.match(laid('', back), /^p: at 720 px the middle of the full header's motto \(en\) is 225 px down, expected 233 px, 3 px either way \(this site's own, not the 225 px of the two others\) — and so at 720–1600, 1920 px\n[^\n]*with a 17 px scrollbar[^\n]*$/);
  for (const [px, ok] of [[7.9, false], [8.1, true]]) assert.equal(!/the full header's motto \(en\) is/.test(without('min-height:89px;padding-top:11px', `min-height:89px;padding-top:${px}px`)), ok, `${px} px`);
  assert.match(without('min-height:33px', 'min-height:24px'), /^p: at 720 px the middle of the full header's small print \(en\) is 261\.5 px down, expected 270 px, 3 px either way \(common to the three sites\) — and so at 720–1600, 1920 px\n[^\n]*with a 17 px scrollbar[^\n]*$/, 'the small print where it was before ticket #179');
  assert.match(without('min-height:33px;'), /the middle of the full header's small print \(en\) is 261\.5 px down/, 'the motto\'s room is what puts it there: without it, under the line');
  assert.match(without('line-height:24px', 'line-height:1.36'), /at 720 px the full header's words \(fr\) end 305\.1 px down, in the worn frame/, 'a line of its letters, the bar\'s');
  // The small print off the motto's last line, 4 px at least: the French, whose lines fill the motto's room.
  assert.equal(WORDS_PART, 4);
  assert.equal(without('gap:6px;min-height:89px', 'gap:4px;min-height:89px'), '');
  assert.match(without('gap:6px;min-height:89px', 'gap:3px;min-height:89px'), /^p: at 720 px the full header's small print \(fr\) is 3 px under the last line of the motto, from one's line box to the other's: expected 4 px at least — and so at 720–1600, 1920 px\n[^\n]*with a 17 px scrollbar[^\n]*$/);
  assert.match(without('gap:6px;min-height:89px', 'min-height:89px'), /small print \(fr\) is 0 px under the last line of the motto/, 'the two touch');
  // The words centred, as before ticket #177: the French starts higher than the English.
  assert.match(without('align-content:start;gap:6px', 'gap:6px'), /at 720 px the full header's motto \(fr\) begins 222\.5 px down, in en 230 px: expected the same height — and so at 720–1600, 1920 px/);
  // The French in the worn frame, whose inner edge is 299 px down: a taller line, or a room that reaches into it.
  assert.match(without('line-height:24px', 'line-height:26px'), /at 720 px the full header's words \(fr\) end 300 px down, in the worn frame, whose inner edge is 299 px down — and so at 720–1600, 1920 px/);
  assert.match(laid('@media (width>=720px){.shell-full-inner{padding-bottom:12px}.shell-full .shell-words{padding-top:15px;min-height:99px}}'), /the full header's words \(fr\) end 300 px down, in the worn frame, whose inner edge is 299 px down/);
  assert.doesNotMatch(without('line-height:24px', 'line-height:26px'), /words \(en\) end/);
  // On the plate: its row lower than its drawing; under 720 px too.
  assert.match(laid('@media (width>=720px){.shell-full-title{height:135px}.shell-full .shell-words{padding-top:0}}'), /at 720 px the full header's words \(en\) begin 188 px down, on the plate, which shows to 190\.4 px/);
  assert.match(laid('@media (width<720px){.shell-full-title{height:78px}}'), /the full header's words \(fr\) begin [\d.]+ px down, on the plate, which shows to [\d.]+ px/);
  // Under 720 px (ticket #180): the motto's first line 150 px down in both languages, the English small print 185, 3 px either way, each off alone.
  const under = (rule) => laid(`@media (width<720px){${rule}}`);
  assert.match(under('.shell-full .shell-words{padding-top:13px}'), /at 320 px the middle of the full header's motto \(en\) is 154 px down, expected 150 px, 3 px either way — and so at 320–719 px/);
  assert.match(under('.shell-full .shell-devise{min-height:18px}'), /at 320 px the middle of the full header's small print \(en\) is 167\.6 px down, expected 185 px, 3 px either way — and so at 320–719 px/, 'the small print right under its line, where it was');
  assert.match(under('.shell-full .shell-words{align-content:center;padding-top:0}'), /the full header's motto \(fr\) begins [\d.]+ px down, in en [\d.]+ px: expected the same height — and so at 320–719 px/, 'centred, as before');
  // A French text in the worn frame, by a taller line or a room lower.
  assert.match(under('.shell-full .shell-devise{line-height:22px}'), /at 320 px with a 17 px scrollbar the full header's words \(fr\) end 210\.5 px down, in the worn frame, whose inner edge is 204 px down/, 'a French text in the frame');
  assert.match(under('.shell-full .shell-words{padding-top:22px}'), /the full header's words \(fr\) end [\d.]+ px down, in the worn frame, whose inner edge is 204 px down/);
  // Two lines never overlap: a line as high as its letters.
  assert.match(under('.shell-full .shell-devise{line-height:12px}'), /a line of the full header's motto \((en|fr)\) is 12 px high, its letters 12\.02 px: expected as high at least, or two lines would overlap/);
  assert.match(laid('.shell-compact .shell-small-print{line-height:.9}'), /at 720 px a line of the compact bar's small print \(en\) is 10\.8 px high, its letters 12 px/);
  // THE BAR (ticket #180): the plate and the block of the words on the line of the button, 46 px down, 1 px either way, in each language.
  assert.equal(BAR_MIDDLE, BUTTON_TOP + CHOICE.height / 2);
  assert.equal(BAR_SLACK, 1);
  const BAR_PADDING = 'padding:16px max(16px,env(safe-area-inset-right,0px)) 16px';
  const padded = (over, under) => without(BAR_PADDING, `padding:${over}px max(16px,env(safe-area-inset-right,0px)) ${under}px`);
  const brown = padded(10.5, 21.5);
  for (const what of ['words \\(en\\) is 40\\.5', 'words \\(fr\\) is 40\\.5', 'plate as it shows is 40\\.6']) assert.match(brown, new RegExp(`at 720 px the middle of the compact bar's ${what} px down, expected 46 px, 1 px either way: on the line of the button of the languages — and so at 720–1600, 1920 px`));
  assert.equal(brown.split('\n').length, 6, 'and nothing else, without and with a scrollbar');
  assert.equal(padded(16.9, 15.1), '');
  assert.match(padded(16, 5), /at 720 px the middle of the compact bar's words \(en\) is 51\.5 px down, expected 46 px/, 'the brown made higher, the paddings left as they were (ticket #206)');
  assert.match(padded(18, 15.5), /the middle of the compact bar's plate as it shows is 47\.\d px down/);
  assert.match(laid('@media (width>=720px){.shell-compact .shell-words{padding-bottom:11px}}'), /at 720 px the middle of the compact bar's words \(fr\) is 42\.3 px down/, 'the words by their own padding');
  assert.match(laid('.shell-compact .shell-home{align-self:flex-start}'), /at 720 px the compact bar's plate \(`\.shell-compact \.shell-home`\) is placed on its own in the row \(align-self flex-start, margins over and under \[0,0\]\)/);
  assert.match(laid('.shell-compact .shell-words{margin-bottom:11px}'), /at 320 px the compact bar's words .* is placed on its own in the row \(align-self auto, margins over and under \[0,11\]\)/);
  assert.match(laid('.shell-compact-inner{align-items:flex-start}'), /at 720 px the compact bar's row \(`\.shell-compact-inner` align-items\) is "flex-start", expected center: the plate and the words on one line — and so at 720–1600, 1920 px/);
  // Its small print on one line.
  assert.match(laid('@media (width>=720px){.shell-compact .shell-small-print{letter-spacing:1px}}'), /at 720 px the compact bar's small print "Ça marche[^"]*" \(fr\), 12 px, does not hold on one line in the 323 px it has/);
  // What cannot be laid out is said: another property for one language, a size it cannot read.
  assert.match(laid('.shell-compact .shell-devise [lang=en]{letter-spacing:1px}'), /`\.shell-compact \.shell-devise \[lang=en\]` gives the header's words in one language letter-spacing: 1px, expected a font-size in em alone/);
  assert.match(laid('.shell-compact .shell-small-print{font-size:80%rem}'), /at 320 px the letters of the compact bar's words cannot be read .* — and so at 320–1600, 1920 px$/);
});

test('12d. the compact bar in two versions and nothing between them (ticket #188, the human\'s of 2026-12-29), computed from the CSS at every width without and with a classic scrollbar: from 720 px the motto 14 px, on two lines in both languages, over a small print of 12 px, the two in the middle of what the plate as it shows and the button leave, the plate as far from its edge of the page as the button from its own (ticket #213), 8 px off either at least, no jump; under it 10 px, on one line in English, 64 px down, and on two in French, 14 px apart, the bar 14 px higher for them — each alteration alone refused by its own message', () => {
  assert.deepEqual([FULL_FROM, BAR_DEVISE, BAR_LINES, BAR_SMALL_PRINT], [720, { wide: 14, narrow: 10 }, { wide: { en: 2, fr: 2 }, narrow: { en: 1, fr: 2 } }, 12]);
  assert.deepEqual([BAR_NARROW, BAR_CLEAR, BAR_SLACK, BAR_TRACKING], [{ first: 64, step: 14 }, 8, 1, { wide: 0, narrow: 0.05 }]);
  assert.deepEqual([[true, 2], [false, 1], [false, 2]].map(([wide, lines]) => barTall(wide, lines)), [111, 100, 114]);
  const WORDS = Object.fromEntries(['en', 'fr'].map((lang) => {
    const { subtitle, smallPrint } = siteContent(undefined, lang).header;
    return [lang, { devise: subtitle, smallPrint }];
  }));
  // The CSS altered, read by the function that holds what is altered, by both where two do; the runs with a scrollbar apart.
  const alter = (edits) => {
    let base = CSS;
    for (const [from, to] of edits) {
      assert.equal(base.split(from).length, 2, `once in the fixture: ${from}`);
      base = base.replace(from, to);
    }
    return base;
  };
  const words = (...edits) => headerWordsProblems(alter(edits), 'p', WORDS);
  const button = (...edits) => langButtonProblems(alter(edits), 'p');
  const said = (...edits) => [...button(...edits), ...words(...edits)];
  const bare = (list) => list.filter((p) => !/ with a 17 px scrollbar/.test(p));
  const only = (list, ...res) => {
    assert.equal(bare(list).length, res.length, list.join('\n'));
    res.forEach((re, i) => assert.match(bare(list)[i], re));
  };
  assert.deepEqual(said(), []);
  const [WIDE, UNDER, NARROW_DEVISE] = ['letter-spacing:0;max-width:323px;font-size:14px', '@media (width<=719.98px){.shell-compact-inner', '.shell-compact .shell-devise{letter-spacing:.05em;max-width:342px;font-size:10px;line-height:14px}'];
  const PLACE = 'flex:none;gap:4px;width:323px;margin-left:min(50% - 331px,257px)';
  const PLATE = 'margin:0 0 0 max(14.7px,50% - 573.3px)';
  // The place of a box of another width, its middle that of the site's.
  const box = (width) => `flex:none;gap:4px;width:${width}px;margin-left:min(50% - ${169.5 + width / 2}px,${418.5 - width / 2}px)`;
  assert.equal(box(323), PLACE);
  // A step at 640 px, alone: one rule of the bar, whatever it sets. The bar's old step.
  const stepped = (more, base = CSS) => shellStyleProblems(base + more, 'p');
  assert.deepEqual(stepped('@media (width>=640px) and (width<720px){.shell-compact .shell-devise{text-shadow:none}}'), ['p: `.shell-compact .shell-devise` (@media (width>=640px) and (width<720px)) gives the compact bar a step more, held at 640–719 px: expected two versions, one from 720 px, one under it, and nothing between them']);
  assert.match(stepped('', CSS.replace(UNDER, UNDER.replace('719.98', '639.98'))).join('\n'), /`\.shell-compact-inner` \(@media \(width<=639\.98px\)\) gives the compact bar a step more, held at 320–639 px/);
  // The rules of the root, the home page's bar, a width in em; not its one step, nor the footer's own.
  const steps = stepped('@media (min-width:640px){html:has(.shell-stick){--shell-p:0}}@media (width>1023px){.shell-fade{box-shadow:none}}@media (min-width:40em){.shell-compact{box-shadow:none}}@media (width>=720px){.shell-compact{box-shadow:none}}@media (width<=640px){.shell-inner{padding:16px 24px}}');
  assert.equal(steps.length, 3, steps.join('\n'));
  assert.match(steps[0], /`html:has\(\.shell-stick\)` \(@media \(min-width:640px\)\) gives the compact bar a step more, held at 640–1920 px/);
  assert.match(steps[1], /`\.shell-fade` .* gives the compact bar a step more, held at 1024–1920 px/);
  assert.match(steps[2], /`\.shell-compact` .* gives the compact bar a step that cannot be read as a width in px/);
  // The motto going with the window from 720 px, its size of before; one language larger; under 720 px too.
  const goes = words([WIDE, 'letter-spacing:0;max-width:342px;font-size:clamp(12.5px,1.25vw,16px)']);
  for (const lang of ['en', 'fr']) assert.ok(goes.includes(`p: at 720 px the compact bar's motto (${lang}) is 12.5 px, expected 14 px at every width from 720 px — and so at 720–1119, 1121–1600, 1920 px`), goes.join('\n'));
  only(words([WIDE, 'letter-spacing:0;max-width:322px;font-size:clamp(13.9px,.5vw + 9px,14px)']), /at 720 px the compact bar's motto \(en\) is 13\.9 px, expected 14 px .* — and so at 720–997 px$/, /motto \(fr\) is 13\.9 px/);
  only(words([NARROW_DEVISE, NARROW_DEVISE.replace('font-size:10px', 'font-size:clamp(10px,1.6vw,11px)')]), /at 626 px the compact bar's motto \(en\) is 10\.02 px, expected 10 px at every width under 720 px — and so at 626–719 px$/, /\(fr\)/);
  // The English on one line in a wide window: its box as wide as its text, its middle where it is.
  assert.match(words([WIDE, 'letter-spacing:0;max-width:400px;font-size:14px'], [PLACE, box(400)]).join('\n'), /p: at 720 px the compact bar's motto "Talent[^"]*" \(en\) is on one line in the 400 px it has, expected on two at every width from 720 px — and so at 720–1600, 1920 px/);
  // The room of the two lines is thin: the French needs 321.03 px, the English, whole, 328.03 by its letters' advances, 325.2 with the kerning a browser counts.
  for (const [cap, ok] of [[321.1, true], [321, false], [325, true], [325.2, false], [326, false], [328.1, false]]) {
    const thin = words([WIDE, `letter-spacing:0;max-width:${cap}px;font-size:14px`], [PLACE, box(cap)]).filter((p) => /motto/.test(p));
    assert.equal(thin.length === 0, ok, `${cap} px: ${thin.join('\n')}`);
    if (cap === 326) only(thin, /^p: at 720 px the compact bar's motto "Talent[^"]*" \(en\) is on two lines in the 326 px it has by its letters' advances alone: a browser's kerning takes up to 2\.9 px off it, and would put it on one — and so at 720–1600, 1920 px$/);
  }
  // The tracking of each version, the same at every width of it: the one of before from 720 px, one going with the window, none under it.
  only(words([WIDE, WIDE.replace('letter-spacing:0', 'letter-spacing:.01em')]).filter((p) => /tracking/.test(p)), /^p: at 720 px the tracking of the compact bar's motto \(en\) is 0\.14 px, expected 0 px \(0 em\) at every width from 720 px — and so at 720–1600, 1920 px$/, /\(fr\)/);
  assert.match(words([WIDE, WIDE.replace('letter-spacing:0', 'letter-spacing:clamp(0px,1vw - 9px,.7px)')]).join('\n'), /at 902 px the tracking of the compact bar's motto \(en\) is 0\.02 px, expected 0 px .* — and so at 902–1600, 1920 px/);
  only(words([NARROW_DEVISE, NARROW_DEVISE.replace('letter-spacing:.05em;', '')]), /^p: at 320 px the tracking of the compact bar's motto \(en\) is 0 px, expected 0\.5 px \(0\.05 em\) at every width under 720 px — and so at 320–719 px$/, /\(fr\)/);
  // The three placements of before ticket #213, each alone refused. The plate at the left of its row, the words in the middle of what it leaves then.
  const EDGES = 'as far, 1 px either way, at every width from 720 px';
  const LEFT = 'margin-left:min(50% - 323.6px,25% - 29.6px)';
  only(said([PLATE, 'margin:0'], ['margin-left:min(50% - 331px,257px)', LEFT]), new RegExp(`^p: at 720 px the compact bar's plate as it shows is 19\\.3 px from the page's left edge, its button of the languages 34 px from the right one: expected ${EDGES} — and so at 720–1600, 1920 px$`));
  // The words in the middle of the page; there they are on the plate in the narrow windows, 8 px off it no longer in others.
  const inPage = said([PLACE, PLACE.replace('min(50% - 331px,257px)', 'min(50% - 369.2px,218.8px)')]);
  only(inPage, /^p: at 720 px the middle of the compact bar's words is 38\.3 px left of the middle of what the plate as it shows and the button of the languages leave, expected on it, 1 px either way, at every width from 720 px: between the two, not in the middle of the page — and so at 720–1600, 1920 px$/, /^p: at 720 px the compact bar's words begin -6 px after the plate as it shows, expected 8 px at least — and so at 720–748 px$/);
  assert.match(inPage.join('\n'), /^p: at 720 px with a 17 px scrollbar the middle of the compact bar's words is 38\.3 px left of .* — and so at 720–1600, 1920 px$/m);
  // The whole of ticket #206: the plate at the left of its row, sliding to the page's edge under 720 px of page, the words in the page's middle.
  const was = said([PLATE, 'margin:0 0 0 min(0px,50% - 344px)'], [PLACE, PLACE.replace('min(50% - 331px,257px)', 'max(-10.5px,50% - 354.5px)')]);
  assert.match(was.join('\n'), /^p: at 720 px with a 17 px scrollbar the compact bar's plate as it shows is 10\.8 px from the page's left edge, its button of the languages 34 px from the right one/m);
  assert.match(was.join('\n'), /^p: at 720 px the middle of the compact bar's words is 30\.9 px left of the middle of what/m);
  assert.match(was.join('\n'), /^p: at 720 px the compact bar's plate as it shows is 19\.3 px from the page's left edge, .* — and so at 720–1600, 1920 px$/m);
  // Under 720 px, the button 10 px down.
  only(said(['.shell-compact .lang-choices{top:12px', '.shell-compact .lang-choices{top:10px']), /^p: at 320 px the compact bar's button of the languages lies 10 px down and 20 px from the window's right edge, expected 12 px and 20 px — and so at 320–719 px$/);
  // 1 px either way, no more: the words, the plate with the words following it by half.
  for (const [by, ok] of [[0.9, true], [-0.9, true], [1.2, false], [-1.2, false]]) {
    assert.equal(said([PLACE, PLACE.replace('min(50% - 331px,257px)', `min(50% - ${331 - by}px,${257 + by}px)`)]).length === 0, ok, `the words ${by} px`);
    assert.equal(said([PLATE, `margin:0 0 0 max(${14.7 + by}px,50% - ${573.3 - by}px)`], [PLACE, PLACE.replace('min(50% - 331px,257px)', `min(50% - ${331 + by / 2}px,${257 - by / 2}px)`)]).length === 0, ok, `the plate ${by} px`);
  }
  // Right in some windows alone: the plate always 34 px off, the words' margin going on growing past 1208 px of page.
  only(button([PLATE, 'margin:0 0 0 14.7px']), /^p: at 1211 px the compact bar's plate as it shows is 34 px from the page's left edge, its button of the languages 35\.5 px from the right one/, /^p: at \d+ px the middle of the compact bar's words is [\d.]+ px left of the middle of what/);
  only(button([PLACE, PLACE.replace('min(50% - 331px,257px)', 'calc(50% - 331px)')]), /^p: at 1211 px the middle of the compact bar's words is 1\.4 px right of the middle of what .* — and so at 1211–1600, 1920 px$/);
  // In `vw`, which counts the scrollbar: right without one, off with one, in a wide window too.
  const vw = button([PLATE, 'margin:0 0 0 max(14.7px,min(50vw,620px) - 589.3px)'], [PLACE, PLACE.replace('min(50% - 331px,257px)', 'min(50vw - 347px,257px)')]);
  assert.ok(vw.length && vw.every((p) => /^p: at \d+ px with a 17 px scrollbar/.test(p)), vw.join('\n'));
  assert.match(vw.join('\n'), /^p: at 720 px with a 17 px scrollbar the middle of the compact bar's words is 8\.4 px right of the middle of what .* — and so at 720–1252 px$/m);
  assert.match(vw.join('\n'), /^p: at 1210 px with a 17 px scrollbar the compact bar's plate as it shows is 35 px from the page's left edge, its button of the languages 34 px/m);
  // No jump from a width to the next: the words from 1 px on one side of the middle to 1 px on the other, the plate too, each within its 1 px.
  const jump = (selector, before, after) => langButtonProblems(`${CSS}@media (width>=720px) and (width<1000px){${selector}{margin-left:${before}}}@media (width>=1000px) and (width<1200px){${selector}{margin-left:${after}}}`, 'p');
  only(jump('.shell-compact .shell-words', 'calc(50% - 331.9px)', 'calc(50% - 331px)'), /^p: at 1000 px the compact bar's words are 1\.4 px from their place at 999 px \(.*\): expected no jump, 1 px at most$/);
  only(jump('.shell-compact .shell-home', '15.5px', '14px'), /^p: at 1000 px the compact bar's plate is 1\.5 px from its place at 999 px \(.*\): expected no jump, 1 px at most$/, /^p: at 1200 px the compact bar's words are 1\.2 px from their place at 1199 px/);
  // On the button, or too close to it: a box wider on its right.
  assert.match(button([PLACE, PLACE.replace('323px;', '350px;')]).join('\n'), /at 720 px, the compact bar there, the button of the languages \(x 592–686, y 30–62\) is 5\.3 px off the bar's words \(x 236\.7–586\.7, y 16–76\), expected 8 px at least/);
  // Too close to the plate.
  assert.match(words([PLACE, PLACE.replace('min(50% - 331px,257px)', '-12px')]).join('\n'), /^p: at 720 px the compact bar's words begin 7\.2 px after the plate as it shows, expected 8 px at least — and so at 720–1600, 1920 px$/m);
  // The words placed by their margin alone.
  for (const more of ['position:relative;left:9px', 'transform:translate(9px)', 'order:-1']) assert.match(langButtonProblems(`${CSS}@media (width>=720px){.shell-compact .shell-words{${more}}}`, 'p').join('\n'), /^p: at 720 px the compact bar's words are placed by (left: 9px|transform: translate\(9px\)|order: -1) .*: expected by its margin alone/m, more);
  assert.match(button([PLACE, 'flex:0 1 40%;gap:4px']).join('\n'), /at 720 px where the compact bar's words lie cannot be computed .* flex "0 1 40%"/);
  // The small print, 12 px at every width.
  for (const [size, px] of [['clamp(9.5px,1.05vw,13px)', '9\\.5'], ['12.5px', '12\\.5']]) only(words(['.shell-compact .shell-small-print{font-size:12px', `.shell-compact .shell-small-print{font-size:${size}`]).filter((p) => /small print is/.test(p)), new RegExp(`at 720 px the compact bar's small print is ${px} px \\(en\\), expected 12 px at every width from 720 px`), /\(fr\), expected 12 px at every width/);
  // Under 720 px, the French on one line where the page has the room, 700 px among them.
  only(words([NARROW_DEVISE, NARROW_DEVISE.replace('342px', 'none')]), /^p: at 504 px the compact bar's motto "On n’a pas besoin[^"]*" \(fr\) is on one line in the 472 px it has, expected on two at every width under 720 px — and so at 504–719 px$/);
  // A French bar of 100 px: the room of before, two lines of 12 px in 24, the English where it is; or its height held.
  const before = said(['padding-top:11px;padding-bottom:10px', 'gap:1px 16px;padding-top:11px;padding-bottom:5px'], ['flex:1 0 100%;margin-left:0', 'flex:1 0 100%;margin-left:0;min-height:24px'], [NARROW_DEVISE, NARROW_DEVISE.replace('line-height:14px', 'line-height:12px')]);
  only(before, /^p: at 320 px the compact bar is 100 px high with its bands, its motto on two lines, the French, expected 114 px: as much more as its second line — and so at 320–719 px$/, /^p: at 320 px the middle of the first line of the compact bar's motto \(fr\) is 58 px down, expected 64 px, 1 px either way, under 720 px — and so at 320–719 px$/, /second line of the compact bar's motto \(fr\) is 70 px down, expected 78 px/);
  for (const [selector, rule] of [['.shell-compact-inner', 'height:81px'], ['.shell-compact .shell-ground', 'max-height:81px'], ['.shell-compact', 'height:100px']]) assert.match(bare(langButtonProblems(`${CSS}@media (width<720px){${selector}{${rule}}}`, 'p')).join('\n'), new RegExp(`^p: at 320 px the compact bar's height is held \\(\`\\${selector}\` ${rule.replace(':', ': ')}\\): expected its content's, or the motto's second line would come out of its brown — and so at 320–719 px$`), selector);
  // The lines off their height: both, the second alone; the rows not from the top of the brown.
  assert.match(words(['align-content:flex-start;', '']).join('\n'), /at 320 px the compact bar's rows \(`\.shell-compact-inner` align-content\) are null, expected flex-start/);
  assert.match(words(['padding-top:11px;padding-bottom:10px', 'gap:8px 16px;padding-top:11px;padding-bottom:8px']).join('\n'), /^p: at 320 px the middle of the first line of the compact bar's motto \(en\) is 66 px down, expected 64 px, 1 px either way/m);
  assert.match(words(['padding-top:11px;padding-bottom:10px', 'padding-top:11px;padding-bottom:10px;row-gap:8px']).join('\n'), /first line of the compact bar's motto \(en\) is 66 px down/, 'the gap by its longhand');
  assert.match(words([NARROW_DEVISE, NARROW_DEVISE.replace('line-height:14px', 'line-height:16px')]).join('\n'), /at 320 px the middle of the second line of the compact bar's motto \(fr\) is 81 px down, expected 78 px/);
});

test('13. nothing between the bands, and the brown ground never anything but the brown under its tile: no gap, padding nor margin parting the bands; no rule, under any selector or media query, giving the ground another background', () => {
  // A gap between the bands: the page's paper would show through.
  assert.match(css('.shell-bands{gap:3px}'), /`\.shell-bands` parts the bands \(gap: 3px\)/);
  assert.match(css('.shell-full .shell-bands{row-gap:2px}'), /`\.shell-full \.shell-bands` parts the bands \(row-gap: 2px\)/);
  assert.match(css('.shell-foot-bands[data-astro-cid-x7k2m]{padding-top:4px}'), /`\.shell-foot-bands\[data-astro-cid-x7k2m\]` parts the bands \(padding-top: 4px\)/);
  assert.match(css('.shell-band-orange{margin-bottom:2px}'), /`\.shell-band-orange` parts the bands \(margin-bottom: 2px\)/);
  assert.match(css('.shell-compact .shell-band-h5{margin:1px 0}'), /`\.shell-compact \.shell-band-h5` parts the bands \(margin: 1px 0\)/);
  assert.match(css('@media (width<=640px){.shell-band-cream{margin-top:1px}}'), /`\.shell-band-cream` parts the bands/);
  // Nothing: a gap of 0 or normal, a margin of 0; the footer's bands set in the page by their own margin.
  assert.equal(css('.shell-bands{gap:0;row-gap:normal;padding:0}.shell-band-orange{margin:0}'), '');
  // The brown ground made transparent, or of another colour, or its tile dropped — by a more specific
  // selector, by its other class, under a media query.
  assert.match(css('.shell-full .shell-ground{background-color:transparent}'), /`\.shell-full \.shell-ground` changes the brown ground \(background-color: transparent\), expected the brown #4a2e1b/);
  assert.match(css('@media (max-width:860px){.shell-full .shell-ground{background-color:transparent}}'), /`\.shell-full \.shell-ground` \(@media \(max-width:860px\)\) changes the brown ground/);
  assert.match(css('.shell-framed{background-color:var(--orange)}'), /`\.shell-framed` changes the brown ground \(background-color: var\(--orange\)\)/);
  assert.match(css('.shell-foot[data-astro-cid-x7k2m]{background-image:none}'), /`\.shell-foot\[data-astro-cid-x7k2m\]` changes the brown ground \(background-image: none\)/);
  assert.match(css('.shell-ground{background:var(--brown)}'), /`\.shell-ground` changes the brown ground \(background: var\(--brown\)\)/);
  // The brown under the tile under the veil, written again; the frame's pseudo-element is not the ground.
  assert.equal(css('.shell-compact .shell-ground{background:linear-gradient(rgba(62,38,21,.2),rgba(62,38,21,.2)),var(--brown) url(/texture/brun-rouille.webp)}.shell-framed{background-color:var(--brown)}'), '');
  // The tile written again without the veil (the matter of before ticket #76), or the veil at another
  // alpha, another colour, or not plain: the brown is not the human's setting.
  assert.match(css('.shell-compact .shell-ground{background:var(--brown) url(/texture/brun-rouille.webp)}'), /`\.shell-compact \.shell-ground` changes the brown ground \(background: var\(--brown\) url\(\/texture\/brun-rouille\.webp\)\), expected the brown #4a2e1b under the tile \/texture\/brun-rouille\.webp, under the veil rgba\(62, 38, 21, 0\.2\)/);
  assert.match(css('@media (width<640px){.shell-foot[data-astro-cid-x7k2m]{background-image:linear-gradient(#3e26154d,#3e26154d),url(/texture/brun-rouille.webp)}}'), /`\.shell-foot\[data-astro-cid-x7k2m\]` \(@media \(width<640px\)\) changes the brown ground/);
  assert.match(css('.shell-ground{background-image:linear-gradient(#4a2e1b33,#4a2e1b33),url(/texture/brun-rouille.webp)}'), /`\.shell-ground` changes the brown ground/);
  assert.match(css('.shell-ground{background-image:linear-gradient(#3e261533,transparent),url(/texture/brun-rouille.webp)}'), /`\.shell-ground` changes the brown ground/);
  // The tile at its own size: no size, under any media query, nor in the shorthand.
  assert.match(css('.shell-ground{background-size:313px}'), /`\.shell-ground` sizes the brown ground's tile \(background-size: 313px\), expected the tile at its own size/);
  assert.match(css('@media (width<640px){.shell-framed{background-size:50%}}'), /`\.shell-framed` \(@media \(width<640px\)\) sizes the brown ground's tile/);
  assert.match(css('.shell-ground{background:linear-gradient(#3e261533,#3e261533),var(--brown) url(/texture/brun-rouille.webp) 0 0/313px}'), /`\.shell-ground` changes the brown ground/);
  assert.equal(css('.shell-ground{background-size:auto}'), '');
});

test('14. the button of the languages, computed from the CSS (tickets #75, #79, #156, #167, #168, #177, #217): placed against its form of the header, never against the window, hidden without JavaScript; two choices of 44 × 32 px, 6 px apart; from 720 px in either form, its right edge that of a centred 1140 px column, 34 px from the window\'s at least, and its top 30 px down; under it beside the full header\'s plate, centred on it, the plate 300 px wide as it shows or what the page leaves, the two centred on the page together at every width, without and with a classic scrollbar, with no jump (ticket #217), and in the bar\'s corner; at every width from 320 to 1600 px and at 1920, the full header\'s off its worn frame — but the bite of its top edge accepted from 720 px —, its plate as it shows and what lies under it, the bar\'s within its brown and off its plate and its words; the bar 111 px high, 92 of brown (ticket #206), 100 under 720 px, 114 with its motto on two lines (ticket #188); the anchors under the bar', () => {
  assert.deepEqual([BUTTON_EDGE, BUTTON_COLUMN, BAR_COLUMN, FRAME, PLATE_RATIO, BAR_TALL], [34, 1140, 1240, { cream: 12, band: 22 }, 3, { wide: 111, narrow: 100 }]);
  assert.deepEqual([BUTTON_TOP, FRAME_TOP], [30, { plain: 30.4, corner: 34, thick: 17, across: 758, bite: { plain: 0.4, corner: 4 } }]);
  assert.deepEqual([FULL_FROM, PLATE_GAP, NARROW_EDGE, SCROLLBAR], [720, 6, 35, 17]);
  assert.deepEqual(PLATE_CLEAR, { left: 41, right: 39, top: 11, bottom: 9, across: 2172, down: 724 });
  assert.deepEqual(BUTTON_NARROW, { top: 12, right: 20 });
  assert.equal(BUTTON_NARROW.top, BAR_PLATE_NARROW.top);
  assert.deepEqual(CHOICE, { count: 2, width: 44, height: 32, gap: 6 });
  assert.deepEqual(BUTTON_IN, { full: '.shell-full .lang-choices', bar: '.shell-compact .lang-choices' });
  assert.equal(BUTTON_NO_SCRIPT, `html:not([${LANG_ATTRIBUTES.root}]) .lang-choices`, "the root the engine's script marks");
  for (const width of [320, 360, 390, 430, 640, 768, 1280, 1600, 1920]) assert.ok(BUTTON_WIDTHS.includes(width), `${width} px is computed`);
  assert.equal(langButtonProblems(CSS, 'p').join('\n'), '');
  const button = (more, base = CSS) => langButtonProblems(base + more, 'p').join('\n');
  // The lengths the CSS writes, as a screen reads them.
  assert.equal(lengthAt('max(34px,50% - 570px)', 1000), 34);
  assert.equal(lengthAt('max(34px,50% - 570px)', 1280), 70);
  assert.equal(lengthAt('max(34px, calc(50% - 570px))', 1600), 230);
  assert.equal(lengthAt('min(100% - 192px,450px)', 640, 564), 372);
  assert.equal(lengthAt('clamp(0px,100% - 332px,50px)', 430, 360), 28);
  assert.equal(lengthAt('max(16px,env(safe-area-inset-left,0px))', 390), 16);
  assert.equal(lengthAt('clamp(16px,2.6vw,34px)', 1000), 26.000000000000004);
  assert.equal(lengthAt('calc((100% - 20px) / 2)', 420), 200);
  assert.equal(lengthAt('2em', 320), null);
  // THE MUTATION: the placement of ticket #75 — fixed to the window, over the page, whatever the scroll.
  const v75 = CSS.replace('.lang-choices{position:absolute;top:30px;right:max(34px,50% - 570px);z-index:1;width:94px}', '.lang-choices{position:fixed;top:34px;right:max(34px,50% - 570px);z-index:60;width:94px}html:has(.shell-stick) .lang-choices,html:has(.shell-fade.is-shown) .lang-choices{top:24.5px}')
    .replace('.shell-compact .lang-choices{top:12px;right:20px}', 'html:has(.shell-stick) .lang-choices,html:has(.shell-fade.is-shown) .lang-choices{top:12px;right:20px}');
  assert.notEqual(v75, CSS);
  assert.match(button('', v75), /`\.lang-choices` gives the button of the languages the position fixed: placed against the window, over the page — the button is part of the header \(ticket #79\)/);
  assert.match(button('', v75), /at 320 px the button of the full header \(`\.shell-full \.lang-choices` position\) is "fixed", expected absolute/);
  // Against the window under any selector or media query; in the flow of the page; the full header not its containing block.
  assert.match(button('html:has(.shell-fade.is-shown) .lang-choices{position:fixed}'), /`html:has\(\.shell-fade\.is-shown\) \.lang-choices` gives the button of the languages the position fixed/);
  assert.match(button('@media (width<640px){.shell-full .lang-choices{position:sticky}}'), /`\.shell-full \.lang-choices` \(@media \(width<640px\)\) gives the button of the languages the position sticky[\s\S]*at 320 px the button of the full header \(`\.shell-full \.lang-choices` position\) is "sticky"/);
  assert.match(button('.lang-choices{position:static}'), /at 320 px the button of the full header \(`\.shell-full \.lang-choices` position\) is "static", expected absolute: placed against its form of the header, never in the flow of the page nor against the window[\s\S]*the button of the compact bar/);
  assert.match(button('', CSS.replace('.lang-choices{position:absolute;', '.lang-choices{')), /position\) is null, expected absolute/);
  assert.match(button('', CSS.replace('.shell-full{position:relative;', '.shell-full{')), /at 320 px the full header \(`\.shell-full` position\) is null: not positioned, its button would be placed against the page/);
  assert.match(button('.lang-choices{z-index:auto}'), /\(`\.lang-choices` z-index "auto"\) is not over the brown ground it follows/);
  // Hidden without JavaScript, on every screen: outside any at-rule.
  assert.match(button('', CSS.replace('html:not([data-lang-shown]) .lang-choices{display:none}', '')), /no rule `html:not\(\[data-lang-shown\]\) \.lang-choices \{ display: none \}`: without JavaScript the button of the languages, which does nothing then, would show/);
  assert.match(button('', CSS.replace('html:not([data-lang-shown]) .lang-choices{display:none}', '@media (width<640px){html:not([data-lang-shown]) .lang-choices{display:none}}')), /no rule `html:not/);
  // From 720 px, in either form, on the right edge of a centred 1140 px column, 34 px from the window's at least.
  assert.match(button('.lang-choices{right:16px}'), /at 720 px the full header's button of the languages: its right edge is 16 px from the window's, expected 34 px \(right inside the full header's worn frame\) — and so at 720–1600, 1920 px[\s\S]*at 720 px the compact bar's button of the languages: its right edge is 16 px from the window's, expected 34 px \(right inside the full header's worn frame\) — and so at 720–1600, 1920 px/);
  assert.match(button('.lang-choices{right:34px}'), /at 1209 px the full header's button of the languages: its right edge is 34 px from the window's, expected 34\.5 px \(the edge of a centred 1140 px column\) — and so at 1209–1600, 1920 px/);
  assert.match(button('.lang-choices{right:max(48px,50% - 572px)}'), /at 720 px the full header's button of the languages: its right edge is 48 px from the window's, expected 34 px .* — and so at 720–1235, 1237–1600, 1920 px/, 'its place of before ticket #156');
  assert.match(button('.shell-compact .lang-choices{right:60px}'), /at 720 px the compact bar's button of the languages: its right edge is 60 px/, 'the same in the bar');
  assert.doesNotMatch(button('.shell-compact .lang-choices{right:60px}'), /full header's button of the languages: its right edge/, 'the full header keeps its own');
  assert.match(button('@media (width<=720px){.shell-full .lang-choices{right:24px}}'), /at 720 px the full header's button of the languages: its right edge is 24 px/, '720 px itself is a wide screen');
  assert.match(button('@media (width<=720px){.shell-compact .lang-choices{right:24px}}'), /at 720 px the compact bar's button of the languages: its right edge is 24 px/, 'in the bar too');
  assert.match(button('.lang-choices{right:-20px}'), /goes out of the window: the page would scroll across/);
  // In the wide version of either form, 30 px down (ticket #167): each height it had, and that of the other two sites, refused in each.
  for (const [form, name, from] of [['.shell-full', "the full header's", 720], ['.shell-compact', "the compact bar's", 720]]) {
    for (const top of [24, 24.5, 29, 31, 34]) {
      const said = button(`@media (width>=${from}px){${form} .lang-choices{top:${top}px}}`);
      assert.ok(said.includes(`at ${from} px ${name} button of the languages lies ${top} px down, expected 30 px, in either form of the header (the height common to the three sites) — and so at ${from}–1600, 1920 px`), `${form} ${top}: ${said}`);
      assert.deepEqual([...new Set(said.match(/the (full header|compact bar)'s button of the languages lies [\d.]+ px down, expected 30 px/g))].length, 1, 'the other form keeps its own');
    }
  }
  // Under 720 px the full header's is centred on the plate, 45 px down (ticket #180): not at the height of the wide version, nor at its 34 px of before.
  assert.match(button('', CSS.replace('.shell-full .lang-choices{top:45px;', '.shell-full .lang-choices{')), /lies on the full header's worn frame .* — and so at 320–719 px[\s\S]*at 320 px the full header's button of the languages \(x 241–285, y 30–100\) is 15\.1 px over the middle of the plate .*: expected centred on it — and so at 320–719 px/);
  for (const [top, off] of [[34, '11\\.1 px over'], [44, '1\\.1 px over'], [46.5, '1\\.4 px under']]) assert.match(button('', CSS.replace('.shell-full .lang-choices{top:45px;', `.shell-full .lang-choices{top:${top}px;`)), new RegExp(`^p: at 320 px the full header's button of the languages \\(.*\\) is ${off} the middle of the plate .*: expected centred on it — and so at 320–719 px\\np: at 320 px with a 17 px scrollbar [^\\n]*$`), `${top} px`);
  // The bar's step, 720 px, the full header's (ticket #188): the 640 px it had.
  assert.match(button('', CSS.replace('@media (width<=719.98px){.shell-compact-inner', '@media (width<=639.98px){.shell-compact-inner')), /at 640 px the compact bar's button of the languages lies 30 px down and 34 px from the window's right edge, expected 12 px and 20 px — and so at 640–719 px/);
  // Under 720 px, in the bar's corner.
  assert.match(button('@media (width<720px){.shell-compact .lang-choices{right:48px}}'), /at 320 px the compact bar's button of the languages lies 12 px down and 48 px from the window's right edge, expected 12 px and 20 px — and so at 320–719 px/);
  assert.match(button('@media (width<720px){.shell-compact .lang-choices{top:14px}}'), /at 320 px the compact bar's button of the languages lies 14 px down and 20 px/);
  // Its choices: 44 × 32 px, 6 px apart, side by side — one over the other beside the full header's plate.
  assert.match(button('', CSS.replace('min-width:0;height:32px', 'min-width:0;height:28px')), /at 320 px the full header's button of the languages: its choices are 44 × 28 px, 6 px apart, expected 44 × 32 px, 6 px apart — and so at 320–1600, 1920 px[\s\S]*the compact bar's button/);
  assert.match(button('.lang-choices{width:100px}'), /at 720 px the full header's button of the languages: its choices are 47 × 32 px, 6 px apart/);
  assert.match(button('.lang-choices{gap:4px}'), /its choices are 45 × 32 px, 4 px apart/);
  assert.match(button('@media (width<720px){.shell-full .lang-choices{flex-direction:row;width:94px}}'), /at 320 px the full header's button of the languages: its choices are side by side, expected one over the other, beside the plate \(a flex column\) — and so at 320–719 px/);
  assert.match(button('.shell-compact .lang-choices{flex-direction:column;width:44px}'), /at 320 px the compact bar's button of the languages: its choices are one over the other, expected side by side/);
  assert.match(button('', CSS.replace('.shell-full .lang-choice{flex:none}', '')), /at 320 px the full header's button of the languages: its choices, one over the other, are not `flex: none`: their basis of 0 would drop their 32 px of height — and so at 320–719 px/);
  // The full header's: off the worn frame — its 12 px of cream then its 22 px band; from 720 px its top edge counted as it shows —, off the plate and what lies under it.
  assert.match(button('.shell-full .lang-choices{top:20px}'), /at 320 px, at the top of the home page, the button of the languages \(x 241–285, y 20–90\) lies on the full header's worn frame \(its 22 px band, 12 px from the window's edge\) — and so at 320–1600, 1920 px/);
  assert.match(button('@media (width<720px){.shell-full .lang-choices{right:20px}}'), /at 320 px, at the top of the home page, the button of the languages \(x 256–300, y 45–115\) lies on the full header's worn frame/);
  assert.match(button('@media (width>=720px){.shell-full .lang-choices{top:24px}}'), /at 720 px, at the top of the home page, .* lies on the full header's worn frame/, 'the 24 px of the other two sites');
  for (const top of [28, 29, 29.8]) assert.match(button(`@media (width>=720px){.shell-full .lang-choices{top:${top}px}}`), /at 720 px, at the top of the home page, .* lies on the full header's worn frame .* — and so at 720–1600, 1920 px/, `${top} px: more of the frame than its top edge may lose`);
  assert.match(button('@media (width>=720px){.shell-full .lang-choices{right:20px}}'), /at 720 px, at the top of the home page, the button of the languages \(x 606–700, y 30–62\) lies on the full header's worn frame .* — and so at 720–1600, 1920 px/, 'its side');
  assert.match(button('@media (width>=720px){.shell-full .lang-choices{right:33px}}'), /\(x 593–687, y 30–62\) lies on the full header's worn frame/, 'its side, whose whole band counts');
  assert.match(button('', CSS.replace('border:22px solid', 'border:18px solid')), /the worn frame \(`\.shell-framed::after` border\) is "18px solid[^"]*", expected 22px wide/);
  assert.match(button('@media (width>=720px){.shell-full .lang-choices{top:40px}}'), /at 720 px the full header's button of the languages lies 40 px down, expected 30 px, .* — and so at 720–1600, 1920 px/);
  // The plate: what shows of it, the clear margin of its picture not counted, its corner round — at 720 px with a classic scrollbar the button stands in that round, 5 px off the drawing (ticket #177, test 14a bis); on it, or touching it, never.
  assert.match(button('', CSS.replace('width:450px;height:157px', 'width:470px;height:157px')), /at 720 px with a 17 px scrollbar, at the top of the home page, the button of the languages \(x 575–669, y 30–62\) touches or covers the full header's plate \(x 116\.5–586\.5, y [\d.–]+, the clear margin of its picture not counted\) — and so at 720–732 px/, 'a plate 10 px nearer');
  assert.match(button('', CSS.replace('@media (width<=719.98px){.shell-full-inner', '@media (width<=639.98px){.shell-full-inner')), /at 640 px, at the top of the home page, the button of the languages \(x 512–606, y 30–62\) touches or covers the full header's plate \(x 95–545, y 50–201\.4, the clear margin of its picture not counted\) — and so at 640–693 px/, 'the wide version from 640 px: the plate that does not narrow beside it');
  assert.match(button('@media (width>=720px){.shell-full-title{padding-left:24px;width:474px}}'), /at 720 px with a 17 px scrollbar, at the top of the home page, .* touches or covers the full header's plate/, 'the plate pushed to the button');
  assert.match(button('@media (width<720px){.shell-full-title{padding-right:0}}'), /at 320 px, at the top of the home page, the button of the languages \(x 241–285, y 45–115\) touches or covers the full header's plate \(x 35–285, /, 'the plate without the button\'s room');
  assert.match(button('.shell-full .lang-choices{top:180px}'), /at 320 px, at the top of the home page, the button of the languages \(x 241–285, y 180–250\) reaches under the full header's plate, where its words lie \(from y 132\) — and so at 320–1600, 1920 px/, 'beside the plate, but down by the motto of the site');
  // Under 720 px: centred on the plate, 6 px on its right.
  assert.match(button('@media (width<720px){.shell-full-inner{padding-top:36px}}'), /at 320 px the full header's button of the languages \(x 241–285, y 45–115\) is 20\.1 px over the middle of the plate .*: expected centred on it — and so at 320–719 px/);
  assert.match(button('@media (width<720px){.shell-full .lang-choices{right:35px}}'), /at 423 px the full header's button of the languages \(x 344–388, y 45–115\) is 7\.5 px from the plate \(x 36\.5–336\.5, .*\), expected 6 px on its right — and so at 423–719 px/, 'its edge fixed, the button left behind by the plate on a wider page');
  assert.match(button('', CSS.replace('min(100%,350px)', 'min(100%,650px)')), /at 422 px the full header's plate shows 302 px wide, expected 300 px beside the button of the languages, 1 px either way — and so at 422–719 px/);
  assert.match(button('@media (width<=400px){.shell-full-title{padding-right:52px}}'), /at 320 px the full header's plate shows 198 px wide, expected 200 px beside the button of the languages, 1 px either way — and so at 320–400 px/);
  // From 720 px the plate alone is centred on the page.
  assert.match(button('@media (width>=720px){.shell-full-title{padding-right:50px;width:500px}}'), /at 720 px the full header's plate .* is 25 px left of the middle of the page, expected centred on it from 720 px — and so at 720–1600, 1920 px/);
  // Under it, the plate and the button are, together (ticket #217). Where they lie, said by a button 5 px too far.
  for (const [width, plate, nav] of [[320, '35–235', '246–290'], [420, '35–335', '346–390'], [500, '75–375', '386–430'], [719, '184\\.5–484\\.5', '495\\.5–539\\.5']]) {
    assert.match(button(`@media (width>=${width}px) and (width<=${width}px){.shell-full .lang-choices{right:calc(max(35px,50% - 175px) - 5px)}}`), new RegExp(`at ${width} px the full header's button of the languages \\(x ${nav}, .*\\) is 11 px from the plate \\(x ${plate}, .*\\), expected 6 px on its right`), `${width} px`);
  }
  // THE MUTATION: the placement of before (tickets #168, #177), the plate alone centred on the page from 470 px, sliding there from 420.
  const v177 = CSS.replace('width:min(100%,350px);height:104px;padding:0 50px 0 0', 'width:min(100%,400px);height:104px;padding:0 50px 0 clamp(0px,100% - 350px,50px)').replace('50% - 175px', '50% - 200px');
  assert.equal(v177.length - CSS.length, 'clamp(0px,100% - 350px,50px)'.length - 1, 'both rules replaced');
  const before = button('', v177).split('\n');
  assert.equal(before.length, 2, before.join('\n'));
  assert.match(before[0], /^p: at 422 px the full header's plate \(x 37–337, .*\) and its button of the languages \(x 343–387, .*\) are not centred on the page together: 37 px on the left of the plate, 35 px on the right of the button, expected as much, 1 px either way — and so at 422–719 px$/);
  assert.match(before[1], /^p: at 439 px with a 17 px scrollbar the full header's plate \(x 37–337, .*\) and its button .* are not centred on the page together: .* — and so at 439–719 px$/);
  // 1 px either way, the button's own edge moving with the plate's.
  const shifted = (px) => button('', CSS.replace('height:104px;padding:0 50px 0 0', `height:104px;margin:0;padding:0 ${50 - px}px 0 ${px}px`).replace('max(35px,50% - 175px)', `calc(max(35px,50% - 175px) - ${px}px)`));
  assert.equal(shifted(0.5), '');
  assert.match(shifted(0.6), /^p: at 320 px the full header's plate .* are not centred on the page together: 35\.6 px on the left of the plate, 34\.4 px on the right of the button, .* — and so at 320–719 px\n/);
  // Placed in `vw`, which counts a classic scrollbar: only a window with one tells it.
  assert.match(button('', CSS.replace('50% - 175px', '50vw - 175px')), /^p: at \d+ px with a 17 px scrollbar the full header's button of the languages .* px from the plate .*, expected 6 px on its right — and so at \d+–719 px/);
  // No jump: the two places, with nothing between.
  assert.match(button('@media (width>=600px) and (width<=719.98px){.shell-full-title{width:400px;padding-left:50px}.shell-full .lang-choices{right:calc(50% - 200px)}}'), /at 600 px the full header's plate or its button of the languages is 25\.5 px from its place at 599 px \(the plate x 124\.5–424\.5, .*, then x 150–450, .*\): expected no jump, 1 px at most(\n|$)/);
  assert.match(button('@media (width<=420px){.shell-full-title{padding-right:60px}.shell-full .lang-choices{right:45px}}'), /at 320 px the full header's plate \(x 35–225, .*\) and its button of the languages \(x 231–275, .*\) are not centred on the page together: 35 px on the left of the plate, 45 px on the right of the button, .* — and so at 320–420 px/);
  // The bar's: within its brown, off its plate and its words.
  assert.match(button('.shell-compact .lang-choices{top:60px}'), /at 320 px, the compact bar there, the button of the languages \(y 60–92\) is not within the bar's brown \(0–81 px at least\) — and so at 320–719 px/);
  assert.match(button('@media (width>=720px){.shell-compact .lang-choices{top:62px}}'), /at 720 px, the compact bar there, the button of the languages \(y 62–94\) is not within the bar's brown \(0–92 px at least\) — and so at 720–1600, 1920 px/);
  assert.match(button('@media (width>=720px){.shell-compact .lang-choices{top:10px}}'), /at 720 px the compact bar's button of the languages lies 10 px down, expected 30 px, .* — and so at 720–1600, 1920 px/);
  assert.match(button('@media (width>=720px){.shell-compact .shell-words{flex:1 1 0}}'), /at 720 px, the compact bar there, the button of the languages \(x 592–686, y 30–62\) covers the bar's words \(x 236\.7–704, y 16–76\): the bar keeps no room for it — and so at 720–1600, 1920 px/);
  assert.match(button('@media (width>=720px){.shell-compact .shell-words{flex:1 1 0;margin-right:104px}}'), /covers the bar's words/, 'less room than the button and its 34 px');
  assert.match(button('@media (width<720px){.shell-compact .shell-words{flex:1 1 0}.shell-compact-inner{flex-wrap:nowrap}}'), /at 320 px, the compact bar there, the button of the languages \(x 206–300, y 12–44\) covers the bar's words/, 'one row under 720 px: the motto beside the button');
  assert.match(button('@media (width<720px){.shell-compact .lang-choices{top:40px}}'), /at 320 px, the compact bar there, the button of the languages \(x 206–300, y 40–72\) covers the bar's words \(x 16–304, y 57–85\)/);
  assert.match(button('@media (width<720px){.shell-compact .lang-choices{right:150px}}'), /at 320 px, the compact bar there, the button of the languages \(x 76–170, y 12–44\) covers the bar's plate/);
  // The bar: 111 px high with its bands, 92 of brown (ticket #206); under 720 px 100 with one line of motto, and 114 with two (ticket #188).
  assert.match(button('', CSS.replace('min-height:92px', 'min-height:81px').replace('0px)) 16px max(', '0px)) 5px max(')), /^p: at 720 px the compact bar is 100 px high with its bands, expected 111 px: 92 px of brown, then its bands — and so at 720–1600, 1920 px/, 'the brown of before ticket #206');
  assert.match(button('', CSS.replace('min-height:92px', 'min-height:90px')), /^p: at 720 px the compact bar is 110 px high with its bands, expected 111 px/, 'a brown as high as the plate and the paddings alone');
  assert.match(button('@media (width<720px){.shell-compact-inner{min-height:0;padding-bottom:7px}}'), /at 320 px the compact bar is 97 px high with its bands, its motto on one line, expected 100 px[\s\S]*at 320 px the compact bar is 111 px high with its bands, its motto on two lines, the French, expected 114 px: as much more as its second line — and so at 320–719 px/);
  assert.match(button('', CSS.replace('font-size:10px;line-height:14px', 'font-size:10px;line-height:16px')), /at 320 px the compact bar is 118 px high with its bands, its motto on two lines, the French, expected 114 px: .* — and so at 320–719 px/);
  assert.match(button('@media (width<720px){.shell-compact-inner{gap:20px 16px}}'), /at 320 px the compact bar is 114 px high with its bands, its motto on one line, expected 100 px/);
  assert.match(button('@media (width<720px){.shell-compact .shell-words{min-height:28px}}'), /^p: at 320 px the compact bar is 114 px high with its bands, its motto on one line, expected 100 px: 81 px of brown, then its bands — and so at 320–719 px\n[^\n]*with a 17 px scrollbar[^\n]*$/, 'the room of two lines kept for one: the English bar higher too');
  assert.match(button('@media (width<720px){.shell-compact .shell-devise{line-height:normal}}'), /at 320 px a line of the compact bar's motto .* cannot be read: the bar's height cannot be computed/);
  // A product page's anchors land under the bar.
  assert.match(button('html:has(.shell-stick){scroll-padding-top:90px}'), /at 320 px a product page's sections would land behind the bar: `html:has\(\.shell-stick\)` scroll-padding-top is 90 px, the bar 100 px high at least — and so at 320–1600, 1920 px/);
  assert.match(button('html:has(.shell-stick){scroll-padding-top:112px}'), /^p: at 320 px, the bar measured with its motto on two lines \(--shell-bar-h 114px\), a product page's sections would land behind the bar: .* is 112 px, the bar 114 px high at least — and so at 320–719 px$/, 'under the English bar, behind the French one');
  assert.match(button('', CSS.replace('html:has(.shell-stick){scroll-padding-top:130px}', '')), /scroll-padding-top is not set/);
  assert.match(button('@media (min-width:720px){html:has(.shell-stick){scroll-padding-top:110px}}'), /at 720 px a product page's sections would land behind the bar: .* is 110 px, the bar 111 px high at least — and so at 720–1600, 1920 px/, 'the bar is 92 px of brown and 19 px of bands');
  // shellStyleProblems runs it on every page.
  assert.match(css('.lang-choices{position:fixed}'), /`\.lang-choices` gives the button of the languages the position fixed/);
});

test('14 bis. the plate of the compact bar under 720 px (tickets #184, #188), as it shows, computed from the CSS in every window without and with a classic scrollbar: 12 px down, centred on the page from 356 px of page, under it 6 px off the button of the languages, no jump between, never out of the page; back on the left, back at 9 px, centred on the button at 320 px, placed in `vw`: each alone fails, by its own message', () => {
  assert.deepEqual([BAR_PLATE_NARROW, BAR_PICTURE_NARROW, PLATE_GAP, PLATE_SLACK], [{ top: 12, centredFrom: 356 }, 120, 6, 1]);
  const [PLACE, PADDING] = ['margin-left:min(50% - 60px,100% - 222px)', 'padding-top:11px;padding-bottom:10px'];
  // The bar's plate alone is altered: every problem said is its own.
  const placed = (...edits) => {
    let base = CSS;
    for (const [from, to] of edits) {
      assert.equal(base.split(from).length, 2, `once in the fixture: ${from}`);
      base = base.replace(from, to);
    }
    return langButtonProblems(base, 'p');
  };
  assert.deepEqual(placed(), []);
  // The picture asked for is the one laid out: its `sizes` have the bar's one step.
  const source = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src/components/v2/SiteHeader.astro'), 'utf8');
  assert.match(source, /const compact = \{[^}]*sizes: '\(max-width: 719\.98px\) 120px, 177px' \};/);
  // Back on the left: off the middle of the page, far from the button under 356 px of page — and so with a scrollbar, on pages of 303 px and more.
  const left = placed([PLACE, 'margin-left:0']);
  assert.equal(left.length, 4, left.join('\n'));
  assert.match(left[0], /^p: at 320 px the compact bar's plate as it shows \(x 18\.3–133\.8, y 11\.6–50\.5\) is 72\.2 px from the button of the languages \(x 206–300, y 12–44\), expected 6 px, 1 px either way, on a page under 356 px — and so at 320–355 px$/);
  assert.match(left[1], /^p: at 356 px the compact bar's plate as it shows \(x 18\.3–133\.8, .*\) is 101\.9 px left of the middle of the page, expected centred on it, 1 px either way, from 356 px of page — and so at 356–719 px$/);
  assert.match(left[2], /^p: at 320 px with a 17 px scrollbar .* is 55\.2 px from the button .* — and so at 320–372 px$/);
  assert.match(left[3], /^p: at 373 px with a 17 px scrollbar .* left of the middle of the page, .* — and so at 373–719 px$/);
  // Back at 9 px, the rest of the bar as it is.
  const high = placed([PADDING, 'padding-top:8px;padding-bottom:10px;row-gap:9px']);
  assert.equal(high.length, 2, high.join('\n'));
  assert.match(high[0], /^p: at 320 px the compact bar's plate shows from 8\.6 px down, expected 12 px, 1 px either way, under 720 px — and so at 320–719 px$/);
  assert.match(high[1], /^p: at 320 px with a 17 px scrollbar the compact bar's plate shows from 8\.6 px down/);
  // 1 px either way, no more.
  for (const [top, ok] of [[10.5, true], [10, false], [12, true]]) assert.equal(placed([PADDING, `padding-top:${top}px;padding-bottom:10px;row-gap:${17 - top}px`]).length === 0, ok, `${top} px`);
  // Centred at every width: on the button, on the pages too narrow for it.
  const centred = placed([PLACE, 'margin-left:calc(50% - 60px)']).join('\n');
  assert.match(centred, /p: at 320 px, the compact bar there, the button of the languages \(x 206–300, y 12–44\) covers the bar's plate \(x 100–220, y 11–51\) — and so at 320–347 px/);
  assert.match(centred, /p: at 320 px with a 17 px scrollbar, the compact bar there, the button of the languages \(x 189–283, y 12–44\) covers the bar's plate/);
  assert.match(centred, /p: at 320 px the compact bar's plate as it shows .* is -11\.8 px from the button/);
  assert.doesNotMatch(centred, /middle of the page|shows from/);
  // In `vw`, which counts the scrollbar: right without one, off with one alone.
  const vw = placed([PLACE, 'margin-left:min(50vw - 76px,100vw - 254px)']);
  assert.ok(vw.length && vw.every((p) => /^p: at \d+ px with a 17 px scrollbar/.test(p)), vw.join('\n'));
  assert.match(vw.join('\n'), /is 8\.6 px right of the middle of the page/);
  // The gap to the button, 1 px either way; a jump within the 1 px either way of the place.
  assert.match(placed([PLACE, 'margin-left:min(50% - 60px,100% - 225px)']).join('\n'), /is 9\.2 px from the button of the languages/);
  assert.match(placed([PLACE, 'margin-left:min(50% - 60px,100% - 220.5px)']).join('\n'), /is 4\.7 px from the button of the languages/);
  const jump = langButtonProblems(`${CSS}@media (width>=500px) and (width<=719.98px){.shell-compact .shell-home{margin-left:calc(50% - 59.1px)}}`, 'p');
  assert.equal(jump.length, 2, jump.join('\n'));
  assert.match(jump[0], /^p: at 500 px the compact bar's plate is 1\.4 px from its place at 499 px \(x [^)]*, then x [^)]*\): expected no jump, 1 px at most$/);
  // Out of the page; placed otherwise than by its margin, or by one that is no length.
  assert.match(placed([PLACE, 'margin-left:-30px']).join('\n'), /at 320 px the compact bar's plate as it shows \(x -11\.7–103\.8, .*\) goes out of the page/);
  for (const more of ['.shell-compact .shell-home{position:relative;left:9px}', '.shell-compact .shell-home{transform:translate(9px)}', '.shell-compact-inner{justify-content:center}']) assert.match(langButtonProblems(`${CSS}@media (width<720px){${more}}`, 'p').join('\n'), /^p: at 320 px the compact bar's plate is placed by (position: relative|transform: translate\(9px\)|justify-content: center) .*: expected by its margin alone, or where it shows cannot be computed — and so at 320–719 px$/m, more);
  assert.match(placed([PLACE, 'margin:auto']).join('\n'), /at 320 px the margin-left of the compact bar's plate \(`\.shell-compact \.shell-home`\) is "auto", which cannot be read as a length/);
});

test('14a. the top edge of the worn frame as it shows (FRAME_TOP, ticket #167), read in the picture: what the button of the languages may cover of it is counted from there', async () => {
  const file = resolve(dirname(fileURLToPath(import.meta.url)), '../src/assets/matiere/cadre-use.png');
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // The slice of the border-image (the CSS's `border-image-slice: 55`), drawn FRAME.band px high; its corners, 55 columns each, are not stretched.
  const slice = 55;
  assert.equal(info.width - 2 * slice, FRAME_TOP.across);
  const inner = Array.from({ length: FRAME_TOP.across }, (_, i) => {
    let edge = 0;
    for (let y = 0; y < slice; y++) if (data[(y * info.width + slice + i) * info.channels + 3] >= 64) edge = y + 1;
    return FRAME.cream + (edge * FRAME.band) / slice;
  });
  const deepest = (columns) => +Math.max(...columns).toFixed(1);
  // Off the corners: the left one thickens too, far from the button.
  assert.equal(deepest(inner.slice(FRAME_TOP.across / 2, -FRAME_TOP.thick)), FRAME_TOP.plain);
  assert.equal(deepest(inner.slice(-FRAME_TOP.thick)), FRAME_TOP.corner);
  assert.ok(inner.at(-FRAME_TOP.thick) > FRAME_TOP.plain, 'the thickened part begins there');
  // So the button, 30 px down, covers what is accepted, no less, no more.
  assert.deepEqual([FRAME_TOP.plain - BUTTON_TOP, FRAME_TOP.corner - BUTTON_TOP].map((v) => +v.toFixed(1)), [FRAME_TOP.bite.plain, FRAME_TOP.bite.corner]);
});

test('14a bis. the plate as it shows, read in its picture (tickets #168, #177): no pixel is drawn in its clear margins (PLATE_CLEAR), the first column and the first row in from each hold one; the round of its top right corner, step by step (PLATE_CORNER); at 720 px with a classic scrollbar the button stands in that round, off the drawing', async () => {
  const file = resolve(dirname(fileURLToPath(import.meta.url)), '../src/assets/brand/zurp-embedded-plaque.png');
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const shows = (x, y) => data[(y * info.width + x) * info.channels + 3] > 0;
  const columns = Array.from({ length: info.width }, () => false);
  // Row by row, the columns clear on the right of what is drawn.
  const clear = Array.from({ length: info.height }, (_, y) => {
    let last = -1;
    for (let x = 0; x < info.width; x++) if (shows(x, y)) [columns[x], last] = [true, x];
    return info.width - 1 - last;
  });
  const rows = clear.map((n) => n < info.width);
  assert.deepEqual(PLATE_CLEAR, { left: columns.indexOf(true), right: info.width - 1 - columns.lastIndexOf(true), top: rows.indexOf(true), bottom: info.height - 1 - rows.lastIndexOf(true), across: info.width, down: info.height });
  assert.equal(PLATE_DRAWN, 2092 / 2172);
  assert.equal(info.width / info.height, PLATE_RATIO);
  assert.deepEqual(PLATE_CORNER, PLATE_CORNER.map(([to]) => [to, Math.min(...clear.slice(0, to + 1))]));
  // At 720 px with a scrollbar: the drawing's widest part 1.5 px past the button's left edge, lower than it; over the button's rows, 5 px off it.
  const page = FULL_FROM - SCROLLBAR;
  const button = page - BUTTON_EDGE - 2 * CHOICE.width - CHOICE.gap;
  const right = page / 2 + PLATE_SHOWN.wide / 2;
  assert.equal(right - button, 1.5);
  const scale = PLATE_SHOWN.wide / PLATE_DRAWN / info.width;
  const lowest = Math.ceil((BUTTON_TOP + CHOICE.height - (PLATE_TOP - PLATE_CLEAR.top * scale)) / scale);
  const off = button - (right + (PLATE_CLEAR.right - Math.min(...clear.slice(0, lowest + 1))) * scale);
  assert.ok(off > 4.9 && off < 5.5, `${off} px`);
});

test('14b. the band of a product page\'s filing tabs under the bar (ticket #81), computed from the CSS: the bar\'s height the CSS declares is the bar\'s at every width (111 px from 720 px, ticket #206, 100 under), the band sticks right there, its height the one the anchors count, and the anchors land under both — and so at the 114 px the page\'s script measures under 720 px, the motto on two lines (ticket #188); the sources as written pass, each value off fails', () => {
  const BAND =
    'html:has(.shell-stick){--shell-bar-h:111px;scroll-padding-top:calc(var(--shell-bar-h) + var(--file-band-h,0px) + 16px)}@media (width<=719.98px){html:has(.shell-stick){--shell-bar-h:100px}}' +
    'html:has(.file-band){--file-band-h:48px}.file-band[data-astro-cid-p]{position:sticky;top:var(--shell-bar-h);z-index:40;height:var(--file-band-h)}';
  const base = CSS.replace('html:has(.shell-stick){scroll-padding-top:130px}', '');
  const band = (more = '', b = BAND) => langButtonProblems(base + b + more, 'p').join('\n');
  assert.equal(band(), '');
  // The bar's height declared off the bar's: in either version, on a run of widths; one value for both, as before ticket #206.
  assert.match(band('', BAND.replace('--shell-bar-h:111px;', '--shell-bar-h:106px;')), /at 720 px the bar's height the CSS declares \(`html:has\(\.shell-stick\)` --shell-bar-h\) is "106px", the bar is 111 px high: the band of the filing tabs would leave a gap under it or slide under it — and so at 720–1600, 1920 px/);
  assert.match(band('', BAND.replace('--shell-bar-h:111px;', '--shell-bar-h:100px;')), /at 720 px the bar's height the CSS declares .* is "100px", the bar is 111 px high: .* — and so at 720–1600, 1920 px/);
  assert.match(band('', BAND.replace('--shell-bar-h:100px}}', '--shell-bar-h:111px}}')), /at 320 px the bar's height the CSS declares .* is "111px", the bar is 100 px high: .* — and so at 320–719 px/);
  assert.match(band('@media (width<=639.98px){html:has(.shell-stick){--shell-bar-h:97px}}'), /at 320 px the bar's height the CSS declares .* is "97px", the bar is 100 px high: .* — and so at 320–639 px/, 'the narrow bar of before ticket #156');
  assert.match(band('@media (min-width:600px) and (max-width:639.98px){html:has(.shell-stick){--shell-bar-h:97px}}'), /at 600 px the bar's height the CSS declares .* is "97px", the bar is 100 px high: .* — and so at 600–639 px/, 'a few widths off');
  // The band: sticky, right under the bar, its height counted.
  assert.match(band('.file-band[data-astro-cid-p]{position:relative}'), /the band of the filing tabs \(`\.file-band` position\) is "relative", expected sticky/);
  assert.match(band('.file-band[data-astro-cid-p]{top:95px}'), /at 320 px the band of the filing tabs sticks at 95 px \(`\.file-band` top\), the bar is 100 px high: expected right under it, no gap, no overlap — and so at 320–1600, 1920 px/, 'under the bar: the height of before ticket #156');
  assert.match(band('.file-band[data-astro-cid-p]{top:113px}'), /sticks at 113 px .* the bar is 100 px high: expected right under it, no gap, no overlap — and so at 320–1600, 1920 px/, 'a gap under the bar, whatever its height');
  // The French bar under 720 px, 114 px, measured by the script, whatever the CSS declares: the place written in, right at 100 px, slides under it; so do the anchors.
  assert.match(band('@media (width<720px){.file-band[data-astro-cid-p]{top:100px}}'), /^p: at 320 px, the bar measured with its motto on two lines \(--shell-bar-h 114px\), the band of the filing tabs sticks at 100 px \(`\.file-band` top\), the bar is 114 px high: expected right under it, no gap, no overlap — and so at 320–719 px$/);
  assert.match(band('.file-band[data-astro-cid-p]{top:100px}'), /^p: at 720 px the band of the filing tabs sticks at 100 px \(`\.file-band` top\), the bar is 111 px high: expected right under it, no gap, no overlap — and so at 720–1600, 1920 px$/m, 'the place under the bar of before ticket #206');
  assert.match(band('html:has(.shell-stick){scroll-padding-top:calc(100px + var(--file-band-h,0px) + 8px)}'), /^p: at 320 px, the bar measured with its motto on two lines \(--shell-bar-h 114px\), a product page's sections would land behind the bar and the band of the filing tabs: .* is 156 px, the bar 114 px high at least, the band 48 px — and so at 320–719 px$/m);
  assert.match(band('.file-band[data-astro-cid-p]{height:56px}'), /the band of the filing tabs \(`\.file-band` height\) is "56px", the height the anchors count \(`html:has\(\.file-band\)` --file-band-h\) "48px"/);
  // The anchors: under the bar and the band.
  assert.match(band('', BAND.replace(' + var(--file-band-h,0px)', '')), /at 320 px a product page's sections would land behind the bar and the band of the filing tabs: `html:has\(\.shell-stick\)` scroll-padding-top is 116 px, the bar 100 px high at least, the band 48 px/);
  assert.match(band('html:has(.shell-stick){scroll-padding-top:120px}'), /would land behind the bar and the band of the filing tabs: .* is 120 px, the bar 100 px high at least, the band 48 px/, 'the margin of before the band');
  // The band of n folders behind (ticket #111): its root sets the band's height for its page — the
  // anchors count it, the band takes it; a margin written for the band of every page, a height of its
  // own, or one that cannot be read, fail on that band.
  const PILED = BAND + 'html:has(.file-band[data-file-pile="5"]){--file-band-h:52px}';
  assert.equal(band('', PILED), '');
  assert.match(band('', PILED.replace(' + var(--file-band-h,0px) + 16px', ' + 48px')), /at 320 px on the band of 5 folder\(s\) behind \(`html:has\(\.file-band\[data-file-pile="5"\]\)`\) a product page's sections would land behind the bar and the band of the filing tabs: `html:has\(\.shell-stick\)` scroll-padding-top is 148 px, the bar 100 px high at least, the band 52 px — and so at 320–1600, 1920 px/);
  assert.doesNotMatch(band('', PILED.replace(' + var(--file-band-h,0px) + 16px', ' + 48px')), /at 320 px a product page's sections/, 'the band of every page holds');
  assert.match(band('', PILED.replace('height:var(--file-band-h)}', 'height:48px}')), /at 320 px on the band of 5 folder\(s\) behind .* the band of the filing tabs \(`\.file-band` height\) is "48px", the height the anchors count \(`html:has\(\.file-band\[data-file-pile="5"\]\)` --file-band-h\) "52px": expected one length, the same/);
  assert.match(band('', PILED.replace('{--file-band-h:52px}', "{--file-band-h:auto}")), /on the band of 5 folder\(s\) behind .* the height the anchors count .* "auto"/);
  assert.equal(band('', BAND + "html:has(.file-band[data-file-pile='5']){--file-band-h:52px}"), '', 'the root as the source writes it');
  // By the height of the window (ticket #194): stuck from 568 px (720, from 640 px of width) at least; in a
  // lower one free to let go, then in the flow where it would lie if it stuck; a lower window it sticks in
  // is held to the same place, and its anchors land clear all the same.
  assert.deepEqual(STICKS_AT, { wide: 720, narrow: 568 });
  const LOW = (at, rest = 'position:relative') => BAND.replace('{position:sticky;top:var(--shell-bar-h);', `{${rest};`) + `@media (height>=${at}px){.file-band{position:sticky;top:var(--shell-bar-h)}}`;
  assert.equal(band('', LOW(480)), '');
  assert.equal(band('', LOW(568)), '');
  assert.match(band('', LOW(569)), /at 320 px in a window 568 px high the band of the filing tabs \(`\.file-band` position\) is "relative", expected sticky: .* — and so at 320–639 px/);
  assert.match(band('', LOW(721)), /at 320 px in a window 720 px high the band of the filing tabs .* expected sticky: .* — and so at 320–1600, 1920 px/);
  assert.match(band('', LOW(480, 'position:relative;top:var(--shell-bar-h)')), /at 320 px in a window 1 px high the band of the filing tabs \(`\.file-band`\), which does not stick there, has the position "relative" and the top "100px": expected relative, with no top/, 'pushed down by its own top');
  assert.match(band('', LOW(480, 'z-index:40')), /which does not stick there, has the position null and the top null: expected relative/, 'its drawing laid against nothing');
  assert.match(band('@media (height<600px){.file-band{top:90px}}', LOW(480)), /at 320 px in a window 568 px high the band of the filing tabs sticks at 90 px/);
  assert.match(band('@media (height<600px){html:has(.shell-stick){scroll-padding-top:110px}}', LOW(480)), /at 320 px in a window 568 px high a product page's sections would land behind the bar and the band/);
  // Without the band in the CSS, the bar alone, as before.
  assert.equal(langButtonProblems(base + BAND.slice(0, BAND.indexOf('html:has(.file-band)')), 'p').join('\n'), '');
  // The sources as written: SiteHeader.astro and the product page. The script writes the height it measures on
  // the root, at once and whenever the bar's box changes — a change of language on the spot, which adds or
  // takes a line, among them; the home page's fade follows the bar's height the same way.
  const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const script = readFileSync(resolve(ROOT_DIR, 'src/components/v2/SiteHeader.astro'), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.match(script, /const stick = document\.querySelector<HTMLElement>\('\.shell-stick'\);\s+if \(stick\) \{\s+const measure = \(\) => document\.documentElement\.style\.setProperty\('--shell-bar-h', `\$\{stick\.getBoundingClientRect\(\)\.height\}px`\);\s+new ResizeObserver\(measure\)\.observe\(stick\);\s+measure\(\);/);
  assert.match(script, /new ResizeObserver\(schedule\)\.observe\(bar\);/);
  const source = ['src/components/v2/SiteHeader.astro', 'src/pages/[slug]/index.astro']
    .map((f) => [...readFileSync(resolve(ROOT_DIR, f), 'utf8').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n'))
    .join('\n');
  const read = langButtonProblems(source, 'src').filter((p) => /band|anchor|land|declares/.test(p));
  assert.deepEqual(read, []);
});

test('14c. the rusty band of the sheet shown under the band of the filing tabs (ticket #104), computed from the CSS: from 640 px it sticks right where it lies when the band sticks — the bar, the band, the folder\'s gap —, nothing jumps; the anchors in the sheet\'s body land under it, the height the CSS declares at least its smallest, the height measured counted whatever it is; the sources as written pass, each value off fails', () => {
  assert.equal(SHEET_STICKS_FROM, 640);
  const SHEET =
    'html:has(.shell-stick){--shell-bar-h:111px;scroll-padding-top:calc(var(--shell-bar-h) + var(--file-band-h,0px) + 16px)}@media (width<=719.98px){html:has(.shell-stick){--shell-bar-h:100px}}' +
    'html:has(.file-band){--file-band-h:54px;--sheet-gap:16px;--sheet-band-h:68px}@media (width<=639.98px){html:has(.file-band){--sheet-gap:8px}}' +
    '.file-band[data-astro-cid-p]{position:sticky;top:var(--shell-bar-h);z-index:40;height:var(--file-band-h)}.file-sheets[data-astro-cid-p]{padding:var(--sheet-gap)}' +
    '.block-band[data-astro-cid-b]{position:relative;gap:4px 10px;padding:10px 22px 15px}.block-title[data-astro-cid-b]{font-size:19px;line-height:1.2}.block-n[data-astro-cid-b]{font-size:20px;line-height:1.2}.block-ref[data-astro-cid-b]{font-size:12px;line-height:1}.block-ref-name[data-astro-cid-b]{font-size:14px;line-height:1}@media (width<=640px){.block-band[data-astro-cid-b]{padding:10px 16px 15px}}' +
    '@media (width>=640px){.file-sheets>.block>.block-band{position:sticky;top:calc(var(--shell-bar-h) + var(--file-band-h) + var(--sheet-gap));z-index:2}.file-sheets>.block>.block-body [id]{scroll-margin-top:calc(var(--sheet-gap) + var(--sheet-band-h))}}';
  const base = CSS.replace('html:has(.shell-stick){scroll-padding-top:130px}', '');
  const sheet = (more = '', b = SHEET) => langButtonProblems(base + b + more, 'p').join('\n');
  assert.equal(sheet(), '');
  // Not stuck from 640 px: the media query of another width, or none.
  assert.match(sheet('', SHEET.replace('@media (width>=640px){.file-sheets>.block>.block-band{position:sticky;', '@media (width>=900px){.file-sheets>.block>.block-band{position:sticky;')), /at 640 px the sheet's band \(`\.file-sheets>\.block>\.block-band` position\) is "relative", expected sticky from 640 px: it stays under the band of the filing tabs to the bottom of the sheet — and so at 640–899 px/);
  // Stuck where it does not lie when the band sticks: it jumps.
  assert.match(sheet('', SHEET.replace('+ var(--file-band-h) + var(--sheet-gap));z-index:2', '+ var(--file-band-h));z-index:2')), /at 640 px the sheet's band sticks at 154 px \(`\.file-sheets>\.block>\.block-band` top\), where it lies when the band of the tabs sticks is 170 px \(the bar 100 px, the band 54 px, the folder's gap 16 px\): it would jump when they stick — and so at 640–1600, 1920 px/);
  assert.match(sheet('', SHEET.replace('top:calc(var(--shell-bar-h) + var(--file-band-h) + var(--sheet-gap))', 'top:170px')), /^p: at 640 px, the bar measured with its motto on two lines \(--shell-bar-h 114px\), the sheet's band sticks at 170 px .* is 184 px \(the bar 114 px, the band 54 px, the folder's gap 16 px\): it would jump when they stick — and so at 640–719 px$/m, 'a length that is the place under the English bar, not under the French one of 114 px (ticket #188)');
  assert.match(sheet('', SHEET.replace('top:calc(var(--shell-bar-h) + var(--file-band-h) + var(--sheet-gap))', 'top:170px')), /^p: at 720 px the sheet's band sticks at 170 px .* is 181 px \(the bar 111 px, the band 54 px, the folder's gap 16 px\): it would jump when they stick — and so at 720–1600, 1920 px$/m, 'nor under the bar from 720 px (ticket #206)');
  assert.match(sheet('', SHEET.replace('.file-sheets[data-astro-cid-p]{padding:var(--sheet-gap)}', '.file-sheets[data-astro-cid-p]{padding:24px}')), /sticks at 170 px .* is 178 px \(the bar 100 px, the band 54 px, the folder's gap 24 px\): it would jump/, 'the folder\'s gap is the sheet\'s place');
  // On the band of five folders behind (ticket #111), taller: the sheet's band sticks under it.
  const PILED = SHEET + 'html:has(.file-band[data-file-pile="5"]){--file-band-h:58px}';
  assert.equal(sheet('', PILED), '');
  assert.match(sheet('', PILED.replace('top:calc(var(--shell-bar-h) + var(--file-band-h) + var(--sheet-gap))', 'top:calc(var(--shell-bar-h) + 54px + var(--sheet-gap))')), /at 640 px on the band of 5 folder\(s\) behind \(`html:has\(\.file-band\[data-file-pile="5"\]\)`\) the sheet's band sticks at 170 px .* is 174 px \(the bar 100 px, the band 58 px, the folder's gap 16 px\): it would jump when they stick/, 'the band of every page\'s height written in');
  // The anchors in the sheet's body: under the sheet's band, its height counted.
  assert.match(sheet('', SHEET.replace('scroll-margin-top:calc(var(--sheet-gap) + var(--sheet-band-h))', 'scroll-margin-top:80px')), /at 640 px an anchor in the sheet's body would land behind the sheet's band stuck: its scroll margin \(`\.file-sheets>\.block>\.block-body \[id\]` scroll-margin-top\) is 80 px with the sheet's band 68 px high \(--sheet-band-h\), expected the folder's gap \(16 px\) and the band's height at least/);
  assert.match(sheet('', SHEET.replace('scroll-margin-top:calc(var(--sheet-gap) + var(--sheet-band-h))', 'scroll-margin-top:100px')), /scroll margin .* is 100 px with the sheet's band 168 px high/, 'a fixed margin, enough for the CSS\'s value, not for a band measured taller');
  assert.match(sheet('', SHEET.replace('.file-sheets>.block>.block-body [id]{scroll-margin-top:calc(var(--sheet-gap) + var(--sheet-band-h))}', '')), /scroll margin .* is null with the sheet's band 68 px high/);
  assert.match(sheet('', SHEET.replace('--sheet-band-h:68px', '--sheet-band-h:48px')), /at 640 px the height of the sheet's band the CSS declares \(`html:has\(\.file-band\)` --sheet-band-h\) is "48px", under the 67 px of the band with one line of title and its reference on a line of its own: without JavaScript an anchor would land under it — and so at 640–1600, 1920 px/);
  // The product's name in the reference (ticket #109), larger: its line is the reference's.
  assert.match(sheet('', SHEET.replace('.block-ref-name[data-astro-cid-b]{font-size:14px;line-height:1}', '.block-ref-name[data-astro-cid-b]{font-size:20px;line-height:1}')), /the height of the sheet's band the CSS declares .* is "68px", under the 73 px of the band with one line of title and its reference on a line of its own/, 'a name taller than the CSS\'s value counts');
  assert.match(sheet('', SHEET.replace('.block-ref-name[data-astro-cid-b]{font-size:14px;line-height:1}', '')), /the smallest height of the sheet's band cannot be read from its CSS \(.*`\.block-ref-name`, `\.block-ref-link`\)/, 'the name\'s line unread');
  assert.equal(sheet('', SHEET.replace('.block-ref-name[data-astro-cid-b]{font-size:14px;line-height:1}', '.block-ref-name[data-astro-cid-b]{font-size:10px;line-height:1}')), '', 'a name smaller than the reference: the reference\'s line');
  // The repository link in the reference (ticket #115): its line counted — the reference's size and
  // line-height unless it writes its own, its padding when it is no inline box.
  const LINKED = (link) => SHEET.replace('.block-ref-name[data-astro-cid-b]{font-size:14px;line-height:1}', `.block-ref-name[data-astro-cid-b]{font-size:14px;line-height:1}${link}`);
  assert.equal(sheet('', LINKED('.block-ref-link[data-astro-cid-b]{color:var(--manila);text-transform:uppercase}')), '', 'the link of Block.astro: the reference\'s line, 67 px');
  assert.match(sheet('', LINKED('.block-ref-link[data-astro-cid-b]{font-size:20px}')), /the height of the sheet's band the CSS declares .* is "68px", under the 73 px of the band with one line of title and its reference on a line of its own/, 'a link larger than the CSS\'s value counts, the reference\'s line-height inherited');
  assert.match(sheet('', LINKED('.block-ref-link[data-astro-cid-b]{line-height:22px}')), /is "68px", under the 75 px/, 'a line-height of its own');
  assert.match(sheet('', LINKED('.block-ref-link[data-astro-cid-b]{display:inline-block;padding:4px 6px}')), /is "68px", under the 73 px/, 'a box of its own: its padding counts');
  assert.equal(sheet('', LINKED('.block-ref-link[data-astro-cid-b]{padding:4px 6px}')), '', 'an inline box: its padding does not raise the line');
  assert.equal(sheet('', LINKED('.block-ref-link[data-astro-cid-b]{font-size:10px}')), '', 'a link smaller than the name: the name\'s line');
  assert.match(sheet('', SHEET.replace('{position:relative;gap:4px 10px;padding:10px 22px 15px}', '{position:relative;gap:4px 10px;padding:10px 22px 30px}')), /the height of the sheet's band the CSS declares .* is "68px", under the 82 px/, 'its smallest read from the band\'s own CSS');
  // By the height of the window (ticket #194): stuck in one 720 px high; where it sticks lower, at the same
  // place, its anchors under it; where it does not, in its sheet's flow.
  const TALL = (at) => SHEET.replace('@media (width>=640px){.file-sheets', `@media (width>=640px) and (height>=${at}px){.file-sheets`);
  assert.equal(sheet('', TALL(720)), '');
  assert.match(sheet('', TALL(721)), /at 640 px in a window 720 px high the sheet's band \(`\.file-sheets>\.block>\.block-band` position\) is "relative", expected sticky from 640 px/);
  assert.match(sheet('@media (width>=640px) and (height<700px){.file-sheets>.block>.block-body [id]{scroll-margin-top:0}}', TALL(600)), /at 640 px in a window 600 px high an anchor in the sheet's body would land behind the sheet's band stuck/);
  assert.match(sheet('.file-sheets>.block>.block-band{top:20px}', TALL(720)), /at 640 px in a window 568 px high the sheet's band \(`\.file-sheets>\.block>\.block-band`\), which does not stick there, has the position "relative" and the top "20px"/);
  // Under 640 px it does not stick: no place, no margin asked.
  assert.equal(sheet('', SHEET.replace(/@media \(width>=640px\)\{\.file-sheets>.*$/, '@media (width>=640px){.file-sheets>.block>.block-band{position:sticky;top:calc(var(--shell-bar-h) + var(--file-band-h) + var(--sheet-gap));z-index:2}.file-sheets>.block>.block-body [id]{scroll-margin-top:calc(var(--sheet-gap) + var(--sheet-band-h))}}')), '');
  // The sources as written: SiteHeader.astro, Block.astro and the product page.
  const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const source = ['src/components/v2/SiteHeader.astro', 'src/components/v2/Block.astro', 'src/pages/[slug]/index.astro']
    .map((f) => [...readFileSync(resolve(ROOT_DIR, f), 'utf8').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n'))
    .join('\n') + readFileSync(resolve(ROOT_DIR, 'src/components/v2/LangHead.astro'), 'utf8').match(/const LOOK = `([\s\S]*?)`;/)[1];
  assert.deepEqual(langButtonProblems(source, 'src').filter((p) => /sheet|band|anchor|land|declares/.test(p)), []);
  assert.match(langButtonProblems(source.replace('top: calc(var(--shell-bar-h) + var(--file-band-h) + var(--sheet-gap));', 'top: calc(var(--shell-bar-h) + var(--file-band-h));'), 'src').join('\n'), /it would jump when they stick/, 'the page\'s rule read in the source');
});

test('15. the matter of the brown, the human\'s setting of 2026-12-06 (ticket #76): the tile at its size under the veil, the grain of the setting in overlay, the frame less saturated and darker, fully opaque — each read in the CSS, each mutation fails', () => {
  assert.equal(css(), '');
  // The setting itself.
  assert.deepEqual(SHELL_MATTER.veil, { rgb: [62, 38, 21], alpha: 0.2 });
  assert.equal(SHELL_MATTER.grain.set, 0.6, "the human's grain");
  assert.equal(SHELL_MATTER.grain.opacity, 0.45, 'the grain delivered: the highest 5 % step that keeps the cream of the footer at 4.5:1 (test/a11y.test.mjs)');
  assert.equal(SHELL_MATTER.grain.blend, 'overlay');
  assert.deepEqual(SHELL_MATTER.frame.filter, [['saturate', 0.7], ['brightness', 0.9]]);
  assert.equal(
    GRAIN_SVG,
    "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.6 -.3'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
  );
  // The sources as written (src/components/v2/SiteHeader.astro): the same matter.
  const source = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src/components/v2/SiteHeader.astro'), 'utf8');
  const sourceCss = [...source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  assert.deepEqual(shellStyleProblems(CSS.slice(0, CSS.indexOf('html{')) + sourceCss, 'src').filter((p) => /grain|veil|frame|brown/.test(p)), []);
  // The grain's image: the setting's SVG, however the URL is written; any other noise fails.
  assert.equal(svgOfUrl(GRAIN_URL), GRAIN_SVG);
  assert.equal(svgOfUrl(`url('data:image/svg+xml;base64,${Buffer.from(GRAIN_SVG).toString('base64')}')`), GRAIN_SVG);
  assert.equal(css(`.shell-ground:before{background-image:url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(GRAIN_SVG)}")}`), '');
  assert.match(css(`.shell-ground:before{background-image:${GRAIN_URL.replace("baseFrequency='.9'", "baseFrequency='.7'")}}`), /the grain \(`\.shell-ground::before` background-image\) is the SVG ".*baseFrequency='\.7'.*", expected the data: URL of the setting's SVG/);
  assert.match(css(`.shell-ground:before{background-image:${GRAIN_URL.replace('1.6 -.3', '1 0')}}`), /the grain .* expected the data: URL of the setting's SVG/);
  assert.match(css('.shell-ground:before{background-image:url(/texture/grain.webp)}'), /the grain \(`\.shell-ground::before` background-image\) is "url\(\/texture\/grain\.webp\)"/);
  assert.match(css('.shell-ground:before{background-size:80px}'), /the grain \(`\.shell-ground::before` background-size\) is "80px", expected the SVG tile at its own size/);
  // The grain's opacity, its blending, its place: over the veil, on the whole ground, under the content.
  assert.match(css('.shell-ground:before{opacity:.6}'), /`\.shell-ground:before` changes a ground of the shell \(opacity: \.6\): on this layer only the grain's opacity 0\.45 is admitted/);
  assert.match(css('.shell-ground:before{opacity:.6}'), /the grain \(`\.shell-ground::before` opacity\) is "\.6", expected 0\.45/);
  assert.match(css('.shell-ground:before{mix-blend-mode:soft-light}'), /the grain \(`\.shell-ground::before` mix-blend-mode\) is "soft-light", expected overlay/);
  assert.match(css('', CSS.replace(';mix-blend-mode:overlay}', '}')), /the grain \(`\.shell-ground::before` mix-blend-mode\) is null, expected overlay/);
  assert.match(css('', CSS.replace(';opacity:.45;', ';')), /the grain \(`\.shell-ground::before` opacity\) is null, expected 0\.45/);
  assert.match(css('.shell-ground:before{z-index:1}'), /the grain \(`\.shell-ground::before` z-index\) is "1", expected negative/);
  assert.match(css('.shell-ground:before{inset:0 0 50%}'), /the grain \(`\.shell-ground::before` inset\) is "0 0 50%", expected 0 on every side/);
  assert.match(css('.shell-ground:before{position:static}'), /the grain \(`\.shell-ground::before` position\) is "static", expected absolute/);
  assert.match(css('', CSS.replace(/\.shell-ground:before\{[^}]*\}/, '')), /the grain \(`\.shell-ground::before`\) has the content null/);
  assert.match(css('', CSS.replace('.shell-framed:before{border-radius:inherit}', '')), /the grain of a framed ground \(`\.shell-framed::before` border-radius\) is null, expected inherit/);
  // The frame: its filter, in its order, fully opaque, over the grain, under the content.
  assert.equal(css('.shell-framed:after{filter:saturate(70%) brightness(90%)}'), '');
  assert.match(css('', CSS.replace(';filter:saturate(.7)brightness(.9)}', '}')), /the worn frame \(`\.shell-framed::after` filter\) is null, expected saturate\(0\.7\) brightness\(0\.9\)/);
  assert.match(css('.shell-framed:after{filter:brightness(.9) saturate(.7)}'), /`\.shell-framed:after` changes a ground of the shell \(filter: brightness\(\.9\) saturate\(\.7\)\): on this layer only the frame's filter saturate\(0\.7\) brightness\(0\.9\) is admitted/);
  assert.match(css('.shell-framed:after{filter:saturate(.7) brightness(.9) blur(1px)}'), /the worn frame .* expected saturate\(0\.7\) brightness\(0\.9\)/);
  assert.match(css('.shell-framed:after{opacity:.85}'), /`\.shell-framed:after` changes a ground of the shell \(opacity: \.85\)/);
  assert.match(css('.shell-framed:after{opacity:.85}'), /the worn frame \(`\.shell-framed::after` opacity\) is "\.85", expected fully opaque/);
  assert.match(css('.shell-framed:after{z-index:-3}'), /the worn frame \(`\.shell-framed::after` z-index\) is "-3", expected negative and above the grain's \(-2\)/);
  // Opaque: the setting's layers are admitted on their own layers only, at their values only — on the
  // element carrying the brown itself, or on another layer, the fade fails as before.
  assert.match(css('.shell-ground{opacity:.9}'), /`\.shell-ground` changes a ground of the shell \(opacity: \.9\): only the full header's plate and words may fade/);
  assert.match(css('.shell-ground{opacity:.45}'), /`\.shell-ground` changes a ground of the shell \(opacity: \.45\)/);
  assert.match(css('.shell-ground{mix-blend-mode:overlay}'), /`\.shell-ground` changes a ground of the shell \(mix-blend-mode: overlay\)/);
  assert.match(css('.shell-framed{filter:saturate(.7) brightness(.9)}'), /`\.shell-framed` changes a ground of the shell \(filter: saturate\(\.7\) brightness\(\.9\)\)/);
  assert.match(css('.shell-ground:after{opacity:.45}'), /`\.shell-ground:after` changes a ground of the shell/);
  assert.match(css('.shell-ground:before{filter:saturate(.7) brightness(.9)}'), /`\.shell-ground:before` changes a ground of the shell \(filter/);
  assert.match(css('.shell-framed:after{mix-blend-mode:overlay}'), /`\.shell-framed:after` changes a ground of the shell \(mix-blend-mode: overlay\)/);
  assert.match(css('@media (width<640px){.shell-ground:before{opacity:.3}}'), /`\.shell-ground:before` changes a ground of the shell \(opacity: \.3\)/);
  assert.equal(css('@media (width<720px){.shell-full .shell-ground:before{opacity:.45;mix-blend-mode:overlay}}'), '', 'the same layer at its value');
});

// The page's paper as one sheet (ticket #116, THE PAPER of src/layouts/V2Layout.astro): the sources as
// written, the tile's size on the root as the layout writes it, and the same CSS as a minifier may
// write it; each first layer off the page's grid, each copy unmasked, in place, blended or showing its
// own seams, fails.
const ROOT_116 = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const styles116 = (f) => [...readFileSync(resolve(ROOT_116, f), 'utf8').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const TILE = { width: 627, height: 627 };
const GRID = 'html{--paper-tile-w:627px;--paper-tile-h:627px}';
const SOURCE_116 = ['src/layouts/V2Layout.astro', 'src/components/v2/SiteHeader.astro', 'src/pages/[slug]/index.astro'].map(styles116).join('\n') + GRID;
const HOME_116 = ['src/layouts/V2Layout.astro', 'src/components/v2/SiteHeader.astro', 'src/pages/index.astro'].map(styles116).join('\n') + GRID;
const paper = (more = '', base = SOURCE_116, tile = TILE) => paperProblems(base + more, 'p', tile).join('\n');

test('16. the page\'s paper as one sheet (ticket #116): the page, the band of the tabs and its corners on one grid fixed to the window; a copy of the tile half a tile off, masked full on the first layer\'s seams and nothing on its own, in each — the sources as written pass, the minified forms too, each value off fails', () => {
  assert.deepEqual(PAPER_FIRST, { page: 'html', band: '.file-band', corners: '.file-band::after' });
  assert.deepEqual(PAPER_COPY, { page: 'body::before', layer: '.file-band-paper', band: '.file-band-paper::before', corners: '.file-band-paper::after' });
  assert.deepEqual(PAPER_TILE, { width: '--paper-tile-w', height: '--paper-tile-h' });
  assert.equal(SCROLLBAR, 17);
  assert.equal(paper(), '', 'a product page, as written');
  assert.equal(paper('', HOME_116), '', 'the home page, as written: no band');
  // As a minifier may write it: `:after`, `#0000` for transparent, `90deg` and no direction for the
  // axes, `0` for 0%, `0 0` and `100% 0` for the corners.
  const minified = SOURCE_116.replace(/::(before|after)/g, ':$1')
    .replace(/transparent (\d+)%/g, '#0000 $1%')
    .replaceAll('linear-gradient(to right, ', 'linear-gradient(90deg,')
    .replaceAll('linear-gradient(to bottom, ', 'linear-gradient(')
    .replaceAll('var(--ink) 0%', 'var(--ink) 0')
    .replaceAll(', left top, right top;', ',0 0,100% 0;');
  assert.notEqual(minified, SOURCE_116);
  assert.equal(paper('', minified), '', 'minified');

  // THE TILE: read at its source.
  assert.match(paper('', SOURCE_116.replace(GRID, ':root{--paper-tile-w:600px;--paper-tile-h:600px}')), /the paper's tile is declared "600px" × "600px" on the root \(--paper-tile-w, --paper-tile-h\), its source is 627 × 627 px/);
  assert.match(paper('', SOURCE_116.replace(GRID, '')), /the paper's tile is declared null × null on the root/);
  assert.match(paper('', SOURCE_116, { width: 640, height: 640 }), /its source is 640 × 640 px/, 'another tile at the source');
  assert.match(paper('body:before{background-position:313.5px 313.5px}'), /\(`body::before`\) is laid at 313\.5px 313\.5px, written by hand: expected half the tile's size as the root declares it/);

  // C1, ONE GRID: a band in scroll, its size or its place other than the page's; the page itself; the corners.
  assert.match(paper('.file-band{background-attachment:scroll}'), /the band of the filing tabs \(`\.file-band`\) lays its paper scroll \(background-attachment\), expected fixed: on the window's grid/);
  assert.match(paper('', SOURCE_116.replace(/(\.file-band \{[^}]*?)background-attachment: fixed;/, '$1')), /the band of the filing tabs \(`\.file-band`\) lays its paper scroll \(background-attachment\), expected fixed/, 'unwritten: scroll');
  assert.match(paper('.file-band{background-size:600px auto}'), /the band of the filing tabs \(`\.file-band`\) lays its paper at the size 600px auto, the page's ground at auto: one grid, one size/);
  assert.match(paper('.file-band{background-position:6px 0}'), /the band of the filing tabs \(`\.file-band`\) lays its paper at 6px 0, the page's ground at 0 0: one grid, one place/);
  assert.match(paper('.file-band:after{background-attachment:local}'), /the paper outside the folder's corners \(`\.file-band::after`\) lays its paper local/);
  assert.match(paper('html{background-attachment:scroll}'), /the page's ground \(`html`\) lays its paper scroll/);
  assert.match(paper('@media (width<640px){.file-band{background-attachment:scroll}}'), /`\.file-band` \(@media \(width<640px\)\) lays the band of the filing tabs scroll: expected fixed/, 'in a media query');
  assert.match(paper('.file-band[data-stuck]{background-position:0 -12px}'), /`\.file-band\[data-stuck\]` lays the band of the filing tabs at 0 -12px, the page's ground at 0 0/, 'in a state');
  assert.match(paper('.file-band{background:var(--cream) url(/texture/papier-creme.webp)}'), /writes the paper with the `background` shorthand/);

  // C2, THE COPY: its offset, its mask, nothing blurring or blending it.
  assert.match(paper('body:before{background-position:0 0}'), /the copy of the paper over the seams of the page's ground \(`body::before`\) is laid at "0 0", expected half a tile off on both axes \(313\.5px 313\.5px/, 'no offset');
  assert.match(paper('.file-band-paper:before{background-position:0 0}'), /\(`\.file-band-paper::before`\) is laid at "0 0", expected half a tile off/, 'the band\'s, no offset');
  assert.match(paper('body:before{background-position:calc(var(--paper-tile-w) / 2) 0}'), /is laid at "calc\(627px \/ 2\) 0", expected half a tile off on both axes/, 'on one axis only');
  assert.match(paper('body:before{-webkit-mask-image:none;mask-image:none}'), /\(`body::before`\) has no mask \(mask-image\): the copy covers the first layer, and its own seams show half a tile off/, 'no mask');
  assert.match(paper('.file-band-paper:before{-webkit-mask-image:none;mask-image:none}'), /\(`\.file-band-paper::before`\) has no mask/, 'the band\'s, no mask');
  assert.match(paper('body:before{filter:blur(1px)}'), /\(`body::before`\) is given filter: blur\(1px\) — nothing blurs or blends the copy/);
  assert.match(paper('body:before{mix-blend-mode:multiply}'), /is given mix-blend-mode: multiply/);
  assert.match(paper('.file-band-paper{opacity:.5}'), /in `\.file-band-paper`, has the opacity \.5/);
  assert.match(paper('body:before{background-color:var(--cream)}'), /\(`body::before`\) lies on #efe6d0: expected no colour/);
  assert.match(paper('body:before{background-image:url(/texture/papier-carte.webp)}'), /\(`body::before`\) lays "url\(\/texture\/papier-carte\.webp\)" \(background-image\), expected the paper alone/);
  assert.match(paper('body:before{-webkit-mask-composite:source-in}'), /with the prefix -webkit-, .* without: one mask, in every browser/);
  // A mask that lets the copy's seams show: shown over the middle of the tile, everywhere, or past a quarter of it.
  const seams = (stops) => `:root{--paper-seams-x:linear-gradient(to right, ${stops});--paper-seams-y:linear-gradient(to bottom, ${stops})}`;
  assert.match(paper(seams('var(--ink), var(--ink)')), /\(`body::before`\) shows the copy 313\.75 px across and 313\.75 px down around the first layer's seams, a quarter of a tile \(156\.75 × 156\.75 px\) at least: on the copy's own seams/, 'full everywhere');
  assert.match(paper(seams('var(--ink) 0%, var(--ink) 3%, transparent 15%, transparent 45%, var(--ink) 50%, transparent 55%, transparent 85%, var(--ink) 97%, var(--ink) 100%')), /shows the copy 313\.75 px across/, 'full on its own seams');
  assert.match(paper(seams('var(--ink) 0%, var(--ink) 3%, transparent 30%, transparent 70%, var(--ink) 97%, var(--ink) 100%')), /shows the copy [\d.]+ px across and [\d.]+ px down around the first layer's seams, a quarter of a tile/, 'past a quarter of a tile');
  assert.match(paper(seams('var(--ink) 0%, transparent 15%, transparent 85%, var(--ink) 100%')), /the first layer's seam at x 0 px shows \(the copy's mask 0\.99\d at y \d+ px\), expected full on it/, 'not full on the first layer\'s seams');
  assert.match(paper(':root{--paper-seams-y:linear-gradient(transparent, transparent)}'), /the first layer's seam at y 0 px shows/, 'no rows');
  assert.match(paper('body:before{-webkit-mask-size:600px 600px;mask-size:600px 600px}'), /`body::before`\): the first layer's seam at x 627 px shows .*|the copy's own seam/, 'another period');
  assert.match(paper('body:before{-webkit-mask-position:313.5px 0;mask-position:313.5px 0}'), /\(`body::before`\) shows the copy 313\.75 px across and 94 px down/, 'its mask off the grid');
  assert.match(paper('body:before{-webkit-mask-composite:source-in;mask-composite:intersect}'), /`body::before`\): the first layer's seam at x 0 px shows/, 'the columns intersected with the rows');
  assert.match(paper('body:before{-webkit-mask-image:radial-gradient(var(--ink),transparent);mask-image:radial-gradient(var(--ink),transparent)}'), /is masked by "radial-gradient\(#2b1a0e,transparent\)", which cannot be read/);
  // The band's mask: on the window's grid, at every width, with and without a scrollbar.
  const bandPos = (pos) => `.file-band-paper:before{-webkit-mask-position:${pos};mask-position:${pos}}`;
  assert.match(paper(bandPos('0 0')), /\(`\.file-band-paper::before`\): the first layer's seam at x 627 px of the window crosses the band, the copy's mask [\d.]+ on it, expected full — at [\d–, ]+ px: its mask is laid from the band's box, off the window's grid/, 'laid from the band\'s box');
  assert.match(paper(bandPos('calc(0px - max(16px, env(safe-area-inset-left, 0px))) 0')), /the first layer's seam at x 627 px of the window crosses the band, the copy's mask [\d.]+ on it, expected full — at 1277–[\d–, ]+ px/, 'the column\'s centring forgotten');
  assert.match(paper(bandPos('calc(0px - max(0px, (100vw - 1240px) / 2) - 40px) 0')), /the first layer's seam .* crosses the band, the copy's mask 0\.\d+ on it/, 'the padding off by 24 px, past the full stretch of the columns');
  assert.doesNotMatch(paper(bandPos('calc(0px - max(0px, (100vw - 1240px) / 2) - 24px) 0')), /crosses the band/, 'off by 8 px: inside the full stretch');
  assert.match(paper('.file{max-width:1000px}'), /crosses the band, the copy's mask .* on it/, 'another column');
  assert.match(paper('.file-band-paper:before{inset:0 0 50%}'), /\(`\.file-band-paper::before`\) is laid "absolute" at \["0","0","50%","0"\]/);
  // Stuck, under the copy's first row seam: a taller band would cross it, its mask having no rows.
  assert.match(paper('html:has(.file-band){--file-band-h:240px}'), /stuck, the band reaches 358\.5 px down the window \(the bar, 114 px, the band, 240 px, its corners, 4\.5 px\), past the copy's first row seam \(313\.5 px\)/);
  // The corners' copy: the band's columns, intersected with the corners' own mask.
  assert.match(paper('.file-band-paper:after{-webkit-mask-composite:source-over;mask-composite:add}'), /\(`\.file-band-paper::after`\) lays first .*, expected the band's copy's columns .* intersected with what lies under it/);
  assert.match(paper('.file-band-paper:after{-webkit-mask-image:var(--paper-seams-x);mask-image:var(--paper-seams-x)}'), /lays under its columns \[\], expected the mask of `\.file-band::after`/);
  assert.match(paper('.file-band-paper:after{height:6px}'), /\(`\.file-band-paper::after`\) has height "6px", the paper outside the corners \(`\.file-band::after`\) "4\.5px": expected the same box/);

  // C3: under everything, catching no pointer.
  assert.match(paper('body:before{z-index:1}'), /\(`body::before`\) has the z-index "1": expected a negative one, under every box of the page/);
  assert.match(paper('body:before{position:absolute}'), /\(`body::before`\) has the position "absolute", expected fixed/);
  assert.match(paper('body:before{pointer-events:auto}'), /\(`body::before`\) catches the pointer/);
  assert.match(paper('body:before{inset:0 0 auto}'), /\(`body::before`\) is laid at .* expected 0 on every side: the whole window/);
  assert.match(paper('.file-band-paper{pointer-events:auto}'), /the band's copy of the paper \(`\.file-band-paper`\) catches the pointer/);
  assert.match(paper('.file-band-paper{z-index:2}'), /the band's copy of the paper \(`\.file-band-paper`\) has the z-index "2": expected a negative one/);
  assert.match(paper('.file-band:after{z-index:-1}'), /the paper outside the folder's corners \(`\.file-band::after`\) has the z-index "-1", the band's copy of the paper \(`\.file-band-paper`\) -1: expected under it/);
  assert.match(paper('.file-slice{z-index:-3}'), /the slices of the pile \(`\.file-slice`\) have the z-index -3, .* the copy of the paper covers the folders behind/);
  assert.match(paper('.file-band-paper{-webkit-mask-image:var(--paper-seams-x);mask-image:var(--paper-seams-x)}'), /\(`\.file-band-paper`\) is given mask-image: it would cut its ::after/);
  assert.match(paper('', SOURCE_116.replace(/\.file-band-paper::before,\s*\.file-band-paper::after \{[^}]*\}/, '')), /\(`\.file-band-paper::before`\) is drawn by no rule with a content/);
});

test('16b. the band\'s copy of the paper in the page (ticket #116): the band\'s first child, empty, hidden from screen readers, once; none without the band', () => {
  const BAND = '<nav class="file-band" aria-label="Sections" data-file-tabs data-file-pile="1" data-astro-cid-p><span class="file-band-paper" aria-hidden="true" data-file-band-paper data-astro-cid-p></span><span class="file-slice" aria-hidden="true" data-file-slice="1" data-astro-cid-p></span><div class="file-tabs" data-file-tabs-row></div></nav>';
  const page = (band = BAND) => paperPageProblems(`<main class="file">${band}</main>`, 'p').join('\n');
  assert.equal(page(), '');
  assert.equal(paperPageProblems('<main><p>home</p></main>', 'p').join('\n'), '');
  assert.match(page(BAND.replace(/<span class="file-band-paper"[^>]*><\/span>/, '')), /0 copy\(ies\) of the paper \(`\.file-band-paper`\) on the page, expected one[\s\S]*the band of the filing tabs begins with <span class="file-slice"/);
  assert.match(page(BAND.replace(/(<span class="file-band-paper"[^>]*><\/span>)(<span class="file-slice"[^>]*><\/span>)/, '$2$1')), /the band of the filing tabs begins with <span class="file-slice".*expected the copy of the paper \(`\.file-band-paper`\): first in the band, under the slices at its level/, 'after the slices: over them');
  assert.match(page(BAND.replace('aria-hidden="true" data-file-band-paper', 'data-file-band-paper')), /has aria-hidden null, expected "true"/);
  assert.match(page(BAND.replace('data-file-band-paper data-astro-cid-p></span>', 'data-file-band-paper data-astro-cid-p>paper</span>')), /holds "paper", expected nothing/);
  assert.match(page(BAND.replace('<div class="file-tabs"', '<span class="file-band-paper"></span><div class="file-tabs"')), /2 copy\(ies\) of the paper/);
  assert.match(paperPageProblems('<main><span class="file-band-paper"></span></main>', 'p').join('\n'), /1 copy\(ies\) of the paper \(`\.file-band-paper`\) and no band of the filing tabs/);
});
