// The tests of the guard of the pages' shell (scripts/lib/check-shell.mjs): the header — the zUrp
// Embedded plate, the title, the motto on the brown ground, then the bands; the full header, framed,
// and its fading bar on the home page, the square sticky bar on a product page — and the footer of
// the « Bureau chaleureux » mock-up on every page; their grounds, textures and colours, the grounds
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

import { FULL_PLATE_MAX, STACKED_AT, shellPageProblems, shellStyleProblems } from '../scripts/lib/check-shell.mjs';
import { FADE_SPAN, INERT_BELOW, fadeProgress, handsFocusBack } from '../src/lib/shell-fade.mjs';
import { ENGINE_SLUG, SHORT, buildDate, buildStamp, builtCommit, shortRev } from '../src/lib/build-stamp.mjs';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const WANT = {
  home: true,
  name: 'zUrp Embedded',
  title: 'Bureau of Measures',
  motto: ['Measured.', 'Stamped.', 'Filed.'],
  homeLabel: 'zUrp Embedded — home',
  filed: null,
  devise: 'Low-tech · DIY · Moon-shot embedded',
  owner: 'A zUrp Industries subsidiary',
  orgLink: 'GitHub · @zUrp-Embedded',
  orgUrl: 'https://github.com/zUrp-Embedded',
  stamp: { by: 'Stamped & filed by', engine: 'zurp-o-matic', lines: ['2026-12-01 · rev 4218de0', '2026-11-30 · rev 4218de0'], href: '/zurp-o-matic/' },
};
const PRODUCT = { ...WANT, home: false, filed: 'Basilisk & Co · filed under Libraries' };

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
const TITLE = '<p class="shell-title" data-shell="title">Bureau of Measures</p>';
const line = (text) => `<span class="shell-motto-line" data-shell="motto-line">${text}</span>`;
const MOTTO = `<p class="shell-motto" data-shell="motto"> ${line('Measured.')} ${line('Stamped.')} ${line('Filed.')} </p>`;
const FULL =
  '<header class="shell-full" data-shell="header"> <div class="shell-ground shell-framed"> <div class="shell-full-inner"> <h1 class="shell-full-title"> ' +
  `<a class="shell-home" href="/" aria-current="page" data-shell="home">${img(1080).replace('class="shell-plate"', 'class="shell-plate" data-home-plate')}</a> </h1> ` +
  `${TITLE} ${MOTTO} </div> </div> ${BANDS} </header>`;
const compact = (tag, cls, more = '') =>
  `<${tag} class="shell-compact ${cls}" data-shell="${tag === 'header' ? 'header' : 'bar'}"${more}> <div class="shell-ground"> <div class="shell-compact-inner"> ` +
  `<a class="shell-home" href="/" aria-label="zUrp Embedded — home" data-shell="home">${img(336)}</a> ${TITLE} ${MOTTO} </div> </div> ${BAR_BANDS} </${tag}>`;
const BAR = compact('div', 'shell-fade', ' inert');
const STICK = compact('header', 'shell-stick');
const fb = (cls) => `<div class="${cls}" data-astro-cid-x7k2m></div>`;
const FOOT_BANDS =
  '<div class="shell-bands shell-foot-bands" aria-hidden="true" data-shell="foot-bands" data-astro-cid-x7k2m> ' +
  [fb('shell-band-brown-light shell-band-h10'), fb('shell-band-cream shell-band-h2'), fb('shell-band-mustard shell-band-h10'), fb('shell-band-cream shell-band-h2'), fb('shell-band-orange shell-band-h10'), fb('shell-band-cream shell-band-h10')].join(' ') +
  ' </div>';
// The footer's two sides: who we are (the filing line on a product page only), then the stamp — a
// link to the engine's page, or a <div> when the catalog has none.
const STAMP_INNER =
  '<span class="shell-stamp-by" data-shell="stamp-by" data-astro-cid-x7k2m>Stamped &amp; filed by</span><span class="shell-stamp-engine" data-shell="stamp-engine" data-astro-cid-x7k2m>zurp-o-matic</span>' +
  '<span class="shell-stamp-line" data-shell="stamp-line" data-astro-cid-x7k2m>2026-12-01 · rev 4218de0</span>';
const STAMP_LINK = `<a class="shell-stamp" href="/zurp-o-matic/" data-shell="stamp" data-astro-cid-x7k2m>${STAMP_INNER}</a>`;
const STAMP_PLAIN = `<div class="shell-stamp" data-shell="stamp" data-astro-cid-x7k2m>${STAMP_INNER}</div>`;
const footer = ({ filed = '', stamp = STAMP_LINK } = {}) =>
  '<footer class="shell-ground shell-framed shell-foot" data-shell="footer" data-astro-cid-x7k2m> <div class="shell-inner" data-astro-cid-x7k2m> ' +
  '<div class="shell-foot-id" data-shell="identity" data-astro-cid-x7k2m>' +
  (filed ? `<p class="shell-foot-filed" data-shell="filed" data-astro-cid-x7k2m>${filed}</p>` : '') +
  '<p class="shell-foot-name" data-shell="name" data-astro-cid-x7k2m>zUrp Embedded</p><p data-shell="devise" data-astro-cid-x7k2m>Low-tech · DIY · Moon-shot embedded</p>' +
  '<p data-shell="owner" data-astro-cid-x7k2m>A zUrp Industries subsidiary</p><p data-astro-cid-x7k2m><a href="https://github.com/zUrp-Embedded" data-shell="org" data-astro-cid-x7k2m>GitHub · @zUrp-Embedded</a></p></div> ' +
  `${stamp} </div> </footer>`;
const MAIN = '<div class="hero"><p class="pitch">Pitch</p></div><main class="z2-container"><div class="x"><span>Catalog</span></div></main>';
const PRODUCT_MAIN = '<main class="z2-container"><h1>Basilisk</h1></main>';
const page = ({ header = FULL, bar = BAR, main = MAIN, footBands = FOOT_BANDS, foot = footer() } = {}) =>
  `<!DOCTYPE html><html lang="en"><head><title>zUrp Embedded</title></head><body> ${header} ${bar} <script type="module">1</script> ${main} ${footBands} ${foot} <script type="module">1</script> </body></html>`;
const productPage = ({ header = STICK, bar = '', main = PRODUCT_MAIN, foot = footer({ filed: 'Basilisk &amp; Co · filed under Libraries' }) } = {}) => page({ header, bar, main, foot });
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

test('3. the header: on its brown ground the plate a link to / named by the site, the title, the motto on its lines; then the bands; nothing else; first in <body>', () => {
  for (const [header, bands, check] of [
    [FULL, BANDS, problems],
    [STICK, BAR_BANDS, (h) => productProblems(productPage({ header: h }))],
  ]) {
    const on = (h) => (header === FULL ? check(page({ header: h })) : check(h));
    assert.match(on(header.replace('href="/"', 'href="/basilisk/"')), /plate links to "\/basilisk\/", expected "\/"/);
    assert.match(on(header.replace(' data-shell="home"', '')), /0 plate link\(s\)/);
    assert.match(on(header.replace('alt="zUrp Embedded"', 'alt="logo"')), /plate's alt text is "logo", expected the site's name "zUrp Embedded"/);
    assert.match(on(header.replace(/<img [^>]*>/, '')), /plate link holds 0 image/);
    // The title: there, saying content/site.yml's, between the plate and the motto.
    assert.match(on(header.replace(TITLE, '')), /0 title\(s\) \[data-shell="title"\], expected 1/);
    assert.match(on(header.replace('>Bureau of Measures<', '>Bureau<')), /the title says "Bureau", expected "Bureau of Measures"/);
    assert.match(on(header.replace(`${TITLE} ${MOTTO}`, `${MOTTO} ${TITLE}`)), /not the plate, the title, the motto, then the bands, in this order/);
    // The motto: its words, and one element per line.
    assert.match(on(header.replace(` ${line('Filed.')}`, '')), /motto says "Measured\. Stamped\.", expected "Measured\. Stamped\. Filed\."/);
    assert.match(on(header.replace(MOTTO, '<p class="shell-motto" data-shell="motto">Measured. Stamped. Filed.</p>')), /motto's lines \[data-shell="motto-line"\] are \[\], expected \["Measured\.","Stamped\.","Filed\."\]/);
    assert.match(on(header.replace(MOTTO, '')), /0 motto\(s\)/);
    // The bands: last, under the ground.
    assert.match(on(header.replace(bands, '')), /0 band block\(s\)/);
    assert.match(on(header.replace(` ${bands}`, '').replace(MOTTO, `${MOTTO} ${bands}`)), /its bands are on its brown ground, expected under it/);
    assert.match(on(header.replace(bands, `${bands}<span>x</span>`)), /bands are not its last element/);
    // The brown ground: one, holding the plate, the title and the motto.
    assert.match(on(header.replace('class="shell-ground', 'class="x')), /0 brown ground\(s\) \(class shell-ground\), expected 1/);
    assert.match(on(header.replace(/<a class="shell-home"[^>]*>.*?<\/a>/, '').replace(/<div class="shell-ground[^"]*">/, (m) => `<a class="shell-home" href="/" aria-label="zUrp Embedded — home" data-shell="home">${img(336)}</a> ${m}`)), /plate, title and motto are not all on its brown ground|plate link is not inside an <h1>/);
    // Nothing else: the « ZE » badge, the retired title, in any case.
    assert.match(on(header.replace(/<header ([^>]*)>/, '<header $1><a class="shell-badge" href="/" data-shell="badge">ZE</a>')), /says ".*ZE.*", expected nothing but its title and its motto[\s\S]*retired « ZE » badge/);
    assert.match(on(header.replace(MOTTO, `<span>ZURP EMBEDDED · BUREAU OF MEASURES</span> ${MOTTO}`)), /expected nothing but its title and its motto[\s\S]*retired title "ZURP EMBEDDED · BUREAU OF MEASURES"/);
    assert.match(on(header.replace('>Bureau of Measures<', '>zUrp Embedded · Bureau of Measures<')), /title says "zUrp Embedded · Bureau of Measures"[\s\S]*retired title/);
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
  assert.match(problems(page({ bar: BAR.replace(MOTTO, '') })), /compact bar: 0 motto/);
  assert.match(problems(page({ bar: BAR.replace(TITLE, '') })), /compact bar: 0 title/);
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

test('5. the footer (ticket #35): the framed brown ground, last in <body>; on its left the filing line (a product page only), the name, the motto, the owner, the link to the organisation, in this order, same tab; on its right the stamp of zurp-o-matic, its date and rev, a link to the engine\'s page exactly when there is one; nothing else; « filed with » nowhere', () => {
  assert.match(problems(page({ foot: footer().replace('shell-ground shell-framed shell-foot', 'shell-foot') })), /shell footer is not the framed brown ground/);
  assert.match(problems(page({ foot: footer().replace('shell-ground shell-framed shell-foot', 'shell-ground shell-foot') })), /shell footer is not the framed brown ground/);
  assert.match(problems(page({ foot: `${footer()}<div class="z2-stamp">abc</div>` })), /not the last element of <body>/);
  // The left side: each line, its text.
  assert.match(problems(page({ foot: footer().replace('>zUrp Embedded</p>', '>zUrp</p>') })), /the footer's site's name says "zUrp", expected "zUrp Embedded"/);
  assert.match(problems(page({ foot: footer().replace('Low-tech · DIY · Moon-shot embedded', 'Low-tech') })), /the footer's motto says "Low-tech", expected "Low-tech · DIY · Moon-shot embedded"/);
  assert.match(problems(page({ foot: footer().replace('A zUrp Industries subsidiary', 'zUrp Industries') })), /owner says "zUrp Industries"/);
  assert.match(problems(page({ foot: footer().replace(/<p data-shell="owner"[^>]*>[^<]*<\/p>/, '') })), /0 owner\(s\) \[data-shell="owner"\] in the footer, expected 1/);
  assert.match(problems(page({ foot: footer().replace(/<p data-shell="devise"[^>]*>[^<]*<\/p>/, '') })), /0 motto\(s\) \[data-shell="devise"\]/);
  // The link to the organisation: an <a>, to org.url, same tab, saying shell.footer.orgLink.
  assert.match(problems(page({ foot: footer().replace('https://github.com/zUrp-Embedded"', 'https://github.com/zUrp"') })), /footer's link goes to "https:\/\/github\.com\/zUrp"/);
  assert.match(problems(page({ foot: footer().replace('<a href="https://github.com/zUrp-Embedded"', '<a target="_blank" rel="noopener" href="https://github.com/zUrp-Embedded"') })), /footer's link opens elsewhere/);
  assert.match(problems(page({ foot: footer().replace('GitHub · @zUrp-Embedded</a>', 'zUrp Embedded</a>') })), /the footer's link says "zUrp Embedded", expected "GitHub · @zUrp-Embedded"/);
  assert.match(problems(page({ foot: footer().replace(/<a (href="https:\/\/github\.com\/zUrp-Embedded" data-shell="org"[^>]*)>([^<]*)<\/a>/, '<span $1>$2</span>') })), /link to the organisation is a <span>, expected a link <a>/);
  // The order: the name, the motto, the owner, the link.
  const swapped = footer().replace(/(<p class="shell-foot-name"[^>]*>[^<]*<\/p>)(<p data-shell="devise"[^>]*>[^<]*<\/p>)/, '$2$1');
  assert.match(problems(page({ foot: swapped })), /the footer's left side is not the name, the motto, the owner, then the link, in this order/);
  // A product page: its filing line first; the home page: none.
  assert.equal(productProblems(productPage()), '');
  assert.match(productProblems(productPage({ foot: footer() })), /0 filing line\(s\) \[data-shell="filed"\] in the footer, expected 1 on a product page \("Basilisk & Co · filed under Libraries"\)/);
  assert.match(productProblems(productPage({ foot: footer({ filed: 'Basilisk &amp; Co · filed under Tools' }) })), /the footer's filing line says "Basilisk & Co · filed under Tools", expected "Basilisk & Co · filed under Libraries"/);
  assert.match(problems(page({ foot: footer({ filed: 'Catalog · filed under Libraries' }) })), /the footer has a filing line \[data-shell="filed"\] \("Catalog · filed under Libraries"\), expected none on the home page/);
  const late = footer({ filed: 'Basilisk &amp; Co · filed under Libraries' }).replace(/(<p class="shell-foot-filed"[^>]*>[^<]*<\/p>)([\s\S]*?)(<\/div> <a class="shell-stamp")/, '$2$1$3');
  assert.match(productProblems(productPage({ foot: late })), /the footer's left side is not the filing line, the name, the motto, the owner, then the link, in this order/);
  // The stamp: its three lines, its date and rev, its link exactly when the engine has a page.
  assert.match(problems(page({ foot: footer().replace('Stamped &amp; filed by', 'Filed by') })), /the footer's stamp says "Filed by", expected "Stamped & filed by"/);
  assert.match(problems(page({ foot: footer().replace('>zurp-o-matic</span>', '>Astro</span>') })), /the footer's stamp names "Astro", expected "zurp-o-matic"/);
  assert.match(problems(page({ foot: footer().replace('rev 4218de0', 'rev 0000000') })), /the footer's stamp dates the build "2026-12-01 · rev 0000000", expected "2026-12-01 · rev 4218de0" or "2026-11-30 · rev 4218de0"/);
  assert.match(problems(page({ foot: footer().replace('2026-12-01', '2026-11-02') })), /dates the build "2026-11-02 · rev 4218de0"/);
  assert.equal(problems(page({ foot: footer().replace('2026-12-01 · rev 4218de0', '2026-12-01') }), { ...WANT, stamp: { ...WANT.stamp, lines: ['2026-12-01', '2026-11-30'] } }), '', 'no rev when the build cannot read its commit');
  assert.match(problems(page({ foot: footer({ stamp: STAMP_PLAIN }) })), /the footer's stamp is a <div>, expected a link to the engine's page "\/zurp-o-matic\/"/);
  assert.match(problems(page({ foot: footer({ stamp: STAMP_LINK.replace('href="/zurp-o-matic/"', 'href="/zurp/"') }) })), /the footer's stamp is a link to "\/zurp\/", expected a link to the engine's page "\/zurp-o-matic\/"/);
  const noEngine = { ...WANT, stamp: { ...WANT.stamp, href: null } };
  assert.equal(problems(page({ foot: footer({ stamp: STAMP_PLAIN }) }), noEngine), '', 'the simulator: no page of the engine, no link');
  assert.match(problems(page(), noEngine), /the footer's stamp is a link \("\/zurp-o-matic\/"\), expected none: the catalog has no page of the engine, a link would be dead/);
  assert.match(problems(page({ foot: footer().replace(/(<\/div> )(<a class="shell-stamp"[\s\S]*?<\/a>)/, '$2$1').replace('<div class="shell-foot-id"', '<div class="shell-foot-id"') })), /the footer's stamp is not after its left side|left side \[data-shell="identity"\] does not hold/);
  assert.match(problems(page({ foot: footer().replace('</span></a>', '</span> Built with Astro</a>') })), /the footer's stamp says ".*Built with Astro", expected its three lines and nothing else/);
  // Nothing else: no credit, no joke, on either side or between them.
  assert.match(problems(page({ foot: footer().replace('</div> <a class="shell-stamp"', '</div> <p>Powered by coffee</p> <a class="shell-stamp"') })), /the footer says .*Powered by coffee.*, expected its two sides and nothing else/);
  assert.match(problems(page({ foot: footer().replace('GitHub · @zUrp-Embedded</a></p>', 'GitHub · @zUrp-Embedded</a></p><p>Made with Astro</p>') })), /the footer's left side says ".*Made with Astro", expected ".*" and nothing else/);
  // « Filed with », the footer's line before the stamp, nowhere on the page.
  assert.match(problems(page({ main: MAIN.replace('Pitch', 'Filed with zUrp Embedded') })), /the page says « filed with », the footer's line before the stamp of zurp-o-matic/);
  assert.match(productProblems(productPage({ main: '<main class="z2-container"><h1>Basilisk</h1><p>Basilisk · FILED   WITH zUrp</p></main>' })), /the page says « filed with »/);
});

test('5b. the stamp\'s date and rev (src/lib/build-stamp.mjs): GITHUB_SHA on GitHub Actions, else the repository\'s commit, else no rev — never a made-up one; the day in UTC; the engine\'s slug', () => {
  const sha = '4218de0a1b2c3d4e5f60718293a4b5c6d7e8f901';
  const head = 'abcdef0123456789abcdef0123456789abcdef01';
  const git = (value) => () => value;
  assert.equal(builtCommit({ env: { GITHUB_SHA: sha }, git: git(`${head}\n`) }), sha, 'GITHUB_SHA first');
  assert.equal(builtCommit({ env: { GITHUB_SHA: sha.toUpperCase() } }), sha, 'read in lower case');
  assert.equal(builtCommit({ env: {}, git: git(`${head}\n`) }), head, 'else the repository\'s commit');
  assert.equal(builtCommit({ env: { GITHUB_SHA: 'main' }, git: git(head) }), head, 'a GITHUB_SHA that is not a commit is not read');
  assert.equal(builtCommit({ env: {}, git: git(null) }), null, 'no git: no rev');
  assert.equal(builtCommit({ env: {}, git: git('fatal: not a git repository') }), null, 'not a repository: no rev');
  assert.equal(builtCommit({ env: { GITHUB_SHA: '' }, git: git('abc123') }), null, 'a short id is not read');
  assert.equal(builtCommit({ env: {}, git: git('a'.repeat(64)) }), 'a'.repeat(64), 'a SHA-256 repository');
  // The real git, outside any repository: no rev.
  assert.equal(builtCommit({ env: {}, cwd: '/' }), null);
  assert.equal(SHORT, 7);
  assert.equal(shortRev(sha), '4218de0');
  assert.equal(shortRev(null), null);
  assert.equal(buildDate(new Date('2026-11-30T23:59:59.999Z')), '2026-11-30');
  assert.equal(buildDate(new Date('2026-12-01T00:30:00+02:00')), '2026-11-30', 'the day in UTC');
  assert.match(buildStamp().date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(buildStamp(), buildStamp(), 'read once, the same on every page');
  assert.equal(ENGINE_SLUG, 'zurp-o-matic');
});

// The CSS of a page, as Astro minifies it: the layout's palette and page ground, the header's global
// rules (those of src/components/v2/SiteHeader.astro that the check reads), the footer's scoped ones;
// a media query written either way the minifier may write it. Every value the check reads is broken
// by a case of tests 6, 7, 8 or 12.
const CSS =
  ":root{--cream:#efe6d0;--ink:#2b1a0e;--brown:#4a2e1b;--brown-light:#7a4a26;--orange:#e8641b;--mustard:#d29a2c;--font-display:'Archivo','IBM Plex Sans',sans-serif;--font-mono:'IBM Plex Mono',monospace}" +
  'html{font-family:var(--font-body);background-color:var(--cream);background-image:url(/texture/papier-creme.webp);color:var(--ink)}' +
  '.shell-ground{position:relative;isolation:isolate;background-color:var(--brown);background-image:url(/texture/brun-rouille.webp);color:var(--cream)}' +
  '.shell-framed{border-radius:18px}' +
  '.shell-framed:after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border:22px solid transparent;border-image-source:url(/texture/cadre-use.webp);border-image-slice:55;border-image-repeat:stretch}' +
  '.shell-bands{display:flex;flex-direction:column}' +
  '.shell-band-cream{background:var(--cream)}.shell-band-orange{background:var(--orange)}.shell-band-mustard{background:var(--mustard)}.shell-band-brown-light{background:var(--brown-light)}' +
  '.shell-band-h2{height:2px}.shell-band-h4{height:4px}.shell-band-h5{height:5px}.shell-band-h10{height:10px}' +
  '.shell-home{display:block;margin:0 auto;line-height:0}' +
  '.shell-title{margin:0;color:var(--cream);font-family:var(--font-display);font-stretch:125%;font-weight:900;line-height:1;text-transform:uppercase;text-align:center}' +
  '.shell-motto{margin:0;color:var(--cream);font-family:var(--font-mono);text-transform:uppercase;border-left:2px solid var(--cream)}' +
  '.shell-full{display:block;padding:12px max(12px,env(safe-area-inset-right,0px)) 0 max(12px,env(safe-area-inset-left,0px))}' +
  '.shell-full-inner{max-width:1240px;margin:0 auto;display:grid;grid-template-columns:1fr;align-items:center;justify-items:center;gap:14px}.shell-full-inner>*{opacity:calc(1 - var(--shell-p,0))}' +
  '.shell-full-title{margin:0;width:min(100%,420px);line-height:0}' +
  '.shell-full .shell-plate{filter:drop-shadow(0 2px 1px rgba(0,0,0,.55))}' +
  '.shell-full .shell-motto{border-left:0;border-top:2px solid var(--cream);padding:8px 0 0;white-space:normal;text-align:center}.shell-full .shell-motto-line{display:inline}' +
  '.shell-full .shell-title{font-size:clamp(26px,3.5vw,52px);background-color:var(--cream);background-image:url(/texture/usure-lettres.webp);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 .8px var(--cream)) drop-shadow(2px 2px 0 var(--ink))}' +
  '.shell-compact{top:0;left:0;right:0;z-index:50}' +
  '.shell-compact .shell-home{flex:none;width:168px;margin:0}.shell-compact .shell-title{flex:1;font-size:clamp(16px,2.6vw,34px)}.shell-compact .shell-motto{font-size:12px}.shell-stick{position:sticky}' +
  '.shell-fade{position:fixed;opacity:var(--shell-p,0);transform:translateY(calc((var(--shell-p,0) - 1)*12px));visibility:hidden}' +
  '.shell-fade.is-shown{visibility:visible}' +
    '@media (width<=640px){.shell-compact .shell-home{width:120px}.shell-compact .shell-motto{display:none}}' +
  '@media (forced-colors:active){.shell-full .shell-title{background-image:none;-webkit-text-fill-color:currentColor}}' +
  '@media (prefers-reduced-motion:reduce){.shell-fade{transform:none}}' +
  '.shell-foot-bands[data-astro-cid-x7k2m],.shell-foot[data-astro-cid-x7k2m]{margin-left:max(12px,env(safe-area-inset-left,0px));margin-right:max(12px,env(safe-area-inset-right,0px))}' +
  '.shell-foot[data-astro-cid-x7k2m]{margin-bottom:12px}' +
  '.shell-foot[data-astro-cid-x7k2m] a[data-astro-cid-x7k2m]{color:var(--cream)}' +
  '.tile[data-astro-cid-t]{border:1.5px solid var(--brown)}';
const css = (more = '', base = CSS) => shellStyleProblems(base + more, 'p').join('\n');

test('6. the CSS of the shell: the page on the paper over the cream; the brown ground on the rusty tile over the brown; the frame rounded with the worn border; the worn title; each band its colour and height; the bar sticky on a product page, fixed on the home page', () => {
  assert.equal(css(), '');
  // The page's ground.
  assert.match(css('', CSS.replace('background-image:url(/texture/papier-creme.webp);', '')), /the page's ground \(`html` background-image\) is null, expected the texture \/texture\/papier-creme\.webp/);
  assert.match(css('', CSS.replace('html{font-family:var(--font-body);background-color:var(--cream)', 'html{font-family:var(--font-body);background-color:var(--paper)')), /the page's ground \(`html`\) is null, expected cream #efe6d0/);
  // The brown ground: the token under the tile.
  assert.match(css('', CSS.replace('background-image:url(/texture/brun-rouille.webp);', '')), /brown ground of the shell \(`\.shell-ground` background-image\) is null, expected the texture \/texture\/brun-rouille\.webp/);
  assert.match(css('.shell-ground{background-color:#15171c}'), /brown ground of the shell \(`\.shell-ground`\) is "#15171c", expected brown #4a2e1b/);
  assert.match(css('', CSS.replace('background-color:var(--brown);', '')), /brown ground of the shell \(`\.shell-ground`\) is null, expected brown/);
  // The frame: rounded, the worn border-image on its ::after (written `:after` or `::after`).
  assert.match(css('', CSS.replace('.shell-framed{border-radius:18px}', '')), /the frame \(`\.shell-framed`\) has the radius null, expected rounded corners/);
  assert.match(css('.shell-framed{border-radius:0}'), /the frame \(`\.shell-framed`\) has the radius "0", expected rounded corners/);
  assert.match(css('', CSS.replace('border-image-source:url(/texture/cadre-use.webp);', '')), /the worn frame \(`\.shell-framed::after` border-image-source\) is null, expected the texture \/texture\/cadre-use\.webp/);
  assert.equal(css('', CSS.replace('.shell-framed:after{', '.shell-framed::after{')), '');
  // The title's worn letters.
  assert.match(css('', CSS.replace('background-image:url(/texture/usure-lettres.webp);', '')), /full header's title \(`\.shell-full \.shell-title` background-image\) is null, expected the texture \/texture\/usure-lettres\.webp/);
  assert.match(css('', CSS.replace('-webkit-background-clip:text;background-clip:text;', '')), /full header's title .* clips its ground to null, expected its letters/);
  // The bands' colours and heights.
  assert.match(css('', CSS.replace('.shell-band-mustard{background:var(--mustard)}', '.shell-band-mustard{background:var(--orange)}')), /mustard band .* is "#e8641b", expected mustard #d29a2c/);
  assert.match(css('', CSS.replace('--brown-light:#7a4a26', '--brown-light:#4a2e1b')), /brown-light band .* is "#4a2e1b"/);
  assert.match(css('', CSS.replace('.shell-band-cream{background:var(--cream)}', '.shell-band-cream{background:transparent}')), /cream band \(`\.shell-band-cream`\) is null, expected cream #efe6d0/);
  assert.match(css('', CSS.replace('.shell-band-h10{height:10px}', '.shell-band-h10{height:6px}')), /bands of `\.shell-band-h10` are "6px" high, expected 10px/);
  assert.match(css('', CSS.replace('.shell-band-h2{height:2px}', '')), /bands of `\.shell-band-h2` are null high, expected 2px/);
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

test('8. the grounds of the shell never fade: no opacity nor filter on the full header, the brown ground (its pseudo-elements too), the bands, the footer; the plate, the title, the motto may, and the compact bar as a whole', () => {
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
  // What fades is on the ground: its plate, its title, its motto; the compact bar fades as a whole.
  assert.equal(css('.shell-full .shell-plate{opacity:.5}.shell-full>.shell-full-inner{opacity:.2}.shell-full-inner{opacity:1}header .x{opacity:0}.shell-full .shell-title{filter:drop-shadow(0 0 .8px var(--cream))}.shell-fade{opacity:.3}'), '');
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

test('12. the CSS of the shell\'s layout: 12 px of cream around the full header and the footer; the full header stacked and centred over and under 860 px, never in columns again; the title in Archivo 900 at 125 %; the compact bar\'s motto behind its cream rule; the compact bar\'s plate 168 px (120 px under 640 px), its title 16 to 34 px over its smaller motto, hidden under 640 px', () => {
  const without = (from, to = '') => {
    assert.equal(CSS.split(from).length, 2, `once in the fixture: ${from}`);
    return css('', CSS.replace(from, to));
  };
  // The margins: the full header's padding, the footer's margins, written `12px` or kept off a notch.
  assert.match(without('.shell-full{display:block;padding:12px max(12px,env(safe-area-inset-right,0px)) 0 max(12px,env(safe-area-inset-left,0px))}', '.shell-full{display:block}'), /full header \(`\.shell-full` padding-top\) is null, expected 12 px[\s\S]*padding-left[\s\S]*padding-right/);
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
  assert.equal(FULL_PLATE_MAX, 420);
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
  assert.match(css('.shell-full-inner{grid-template-areas:"plate title motto"}'), /in columns again \(grid-template-areas/);
  assert.match(css('.shell-full-inner{grid-auto-flow:column}'), /in columns again \(grid-auto-flow: column\)/);
  assert.match(css('@media (prefers-reduced-motion:reduce){.shell-full-inner{grid-template-columns:1fr auto}}'), /`\.shell-full-inner` \(@media \(prefers-reduced-motion:reduce\)\) sets the full header in columns again/);
  assert.match(without('display:grid;grid-template-columns:1fr;', 'display:flex;'), /at 375 px the full header \(`\.shell-full-inner` display\) is "flex", expected a grid[\s\S]*at 1280 px the full header \(`\.shell-full-inner` display\) is "flex"[\s\S]*in columns again \(display: flex\)/);
  assert.equal(css('.shell-full-inner{grid-template-columns:repeat(1,1fr)}@media (min-width:861px){.shell-full-inner{gap:20px;padding:20px}}'), '', 'one column, written another way; a wide screen spaced otherwise');
  // Centred, the plate at most 420 px wide.
  assert.match(without('justify-items:center;'), /at 375 px the full header's plate, title and motto \(`\.shell-full-inner` justify-items\) are null, expected centred[\s\S]*at 1280 px/);
  assert.match(css('@media (min-width:861px){.shell-full-inner{justify-items:start}}'), /at 1280 px the full header's plate, title and motto .* are "start", expected centred/);
  assert.equal(css('.shell-full-inner{place-items:center}'), '');
  assert.match(without('width:min(100%,420px);'), /at 375 px the full header's plate \(`\.shell-full-title` width\) is null, expected min\(100%, 420px\)[\s\S]*at 1280 px/);
  assert.match(css('@media (min-width:861px){.shell-full-title{width:540px}}'), /at 1280 px the full header's plate \(`\.shell-full-title` width\) is "540px"/);
  assert.doesNotMatch(css('@media (min-width:861px){.shell-full-title{width:540px}}'), /at 375 px/);
  // The title and the motto centred; the motto under its cream rule, none beside it.
  assert.match(without(';text-align:center}.shell-full .shell-motto-line', '}.shell-full .shell-motto-line'), /at 375 px the full header's motto \(`\.shell-full \.shell-motto` text-align\) is null, expected centred/);
  assert.match(css('@media (min-width:861px){.shell-full .shell-title{text-align:left}}'), /at 1280 px the full header's title \(`\.shell-full \.shell-title` text-align\) is "left"/);
  assert.match(without('border-top:2px solid var(--cream);'), /at 375 px the full header's motto .* has the border-top null, expected a cream rule over it[\s\S]*at 1280 px/);
  assert.match(css('.shell-full .shell-motto{border:0}'), /border-top "0", expected a cream rule over it/);
  assert.match(css('@media (min-width:861px){.shell-full .shell-motto{border-left:2px solid var(--cream);border-top:0}}'), /at 1280 px the full header's motto .* has the border-top "0"[\s\S]*at 1280 px the full header's motto .* has the border-left "2px solid #efe6d0", expected none/);
  assert.match(without('border-left:0;border-top', 'border-top'), /at 375 px the full header's motto .* has the border-left "2px solid #efe6d0", expected none: its rule is over it/);
  // Nothing taken out of the column or out of its order: the plate, the title, the motto.
  assert.match(css('.shell-full .shell-motto{order:-1}'), /`\.shell-full \.shell-motto` moves a part of the full header out of its column \(order: -1\)/);
  assert.match(css('.shell-full-inner>*{grid-column:2}'), /`\.shell-full-inner>\*` moves a part/);
  assert.match(css('@media (min-width:861px){.shell-full-title{justify-self:start}}'), /`\.shell-full-title` \(@media \(min-width:861px\)\) moves a part of the full header out of its column \(justify-self: start\)/);
  assert.match(css('.shell-full .shell-plate{float:left}'), /moves a part .* \(float: left\)/);
  assert.equal(css('.shell-compact .shell-title{order:2}.shell-full .shell-title{order:0}'), '', 'the compact bar keeps its row; an order of 0 is the order of the page');
  // The title: Archivo, 900, 125 % (or `expanded`, as a minifier writes it), on both headers.
  assert.match(without('font-weight:900;'), /the title \(`\.shell-full \.shell-title`, or `\.shell-title`\) has the font-weight null, expected 900[\s\S]*`\.shell-compact \.shell-title`, or `\.shell-title`\) has the font-weight null/);
  assert.match(css('.shell-compact .shell-title{font-weight:800}'), /title \(`\.shell-compact \.shell-title`, or `\.shell-title`\) has the font-weight "800", expected 900/);
  assert.match(without('font-stretch:125%;', 'font-stretch:112%;'), /has the font-stretch "112%", expected 125%/);
  assert.match(css('.shell-full .shell-title{font-family:var(--font-mono)}'), /title \(`\.shell-full \.shell-title`, or `\.shell-title`\) has the font-family "'ibm plex mono',monospace", expected Archivo/);
  assert.equal(css('', CSS.replace('font-stretch:125%;', 'font-stretch:expanded;')), '');
  // The compact bar's motto, behind its cream rule, on its left.
  assert.match(without('border-left:2px solid var(--cream)}'), /compact bar's motto \(`\.shell-compact \.shell-motto`, or `\.shell-motto`\) has the border-left null, expected a cream rule, 2px solid #efe6d0/);
  assert.match(without('border-left:2px solid var(--cream)}', 'border-left:2px solid var(--mustard)}'), /compact bar's motto .* border-left "2px solid #d29a2c", expected a cream rule/);
  assert.match(css('.shell-compact .shell-motto{border:0}'), /compact bar's motto .* border-left "0", expected a cream rule/);
  // The compact bar's plate: 168 px, 120 px under 640 px.
  assert.match(css('.shell-compact .shell-home{width:200px}'), /compact bar's plate \(`\.shell-compact \.shell-home` width\) is "200px", expected 168px/);
  assert.match(without('.shell-compact .shell-home{width:120px}'), /compact bar's plate \(`\.shell-compact \.shell-home` width\) under 640 px is null, expected 120px/);
  assert.match(css('@media (width<=640px){.shell-compact .shell-home{width:168px}}'), /under 640 px is "168px", expected 120px/);
  // Its title 16 to 34 px, larger than its motto; its motto hidden under 640 px only.
  assert.match(css('.shell-compact .shell-title{font-size:clamp(12px,2vw,28px)}'), /compact bar's title \(`\.shell-compact \.shell-title` font-size\) is "clamp\(12px,2vw,28px\)", expected 16 to 34 px/);
  assert.match(css('.shell-compact .shell-motto{font-size:18px}'), /compact bar's motto \(`\.shell-compact \.shell-motto` font-size "18px"\) is not smaller than its title/);
  assert.match(without('.shell-compact .shell-motto{display:none}'), /under 640 px the compact bar's motto \(`\.shell-compact \.shell-motto` display\) is null, expected none/);
  assert.match(css('@media (width<=640px){.shell-compact .shell-motto{display:block}}'), /under 640 px the compact bar's motto .* is "block", expected none/);
  assert.match(css('.shell-compact .shell-motto{display:none}'), /compact bar's motto \(`\.shell-compact \.shell-motto`\) is hidden on every screen/);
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
  // The brown under the tile, written again; the frame's pseudo-element is not the ground.
  assert.equal(css('.shell-compact .shell-ground{background:var(--brown) url(/texture/brun-rouille.webp)}.shell-framed{background-color:var(--brown)}'), '');
});
