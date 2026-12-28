// The fonts of the pages, served by the site (src/assets/fonts/pages/): the @font-face rules and the
// files, as written and as the build serves them, against the list and the sums below — written here
// by hand from what Google Fonts served on 2026-12-27 (src/assets/fonts/pages/fonts.css says how they
// are renewed); and the guards of scripts/lib/check-fonts.mjs, case by case. That scripts/check-dist.mjs
// plays them is test/texture.test.mjs's test 5, in its one pass on an altered copy of dist/. What each
// page must load, by the charte: test/charte.test.mjs, test 7.
//
// Run with `npm test`; the tests that read dist/ are skipped, and say so, without a build.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { cssHostProblems, cssUrls, fontFaces, fontFileProblems, hostProblems, pageCss } from '../scripts/lib/check-fonts.mjs';
import { DIST, ROOT } from './support/altered-dist.mjs';

const HOST = 'zurp-embedded.github.io';
const FONTS = join(ROOT, 'src', 'assets', 'fonts', 'pages');
const built = existsSync(join(DIST, 'index.html'));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

// The alphabets the files are cut into: the characters each is loaded for.
const ALPHABETS = {
  vietnamese: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB',
  'latin-ext': 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
  latin: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
  'cyrillic-ext': 'U+0460-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F',
  cyrillic: 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116',
  symbols2: 'U+2000-2001, U+2004-2008, U+200A, U+23B8-23BD, U+2500-259F',
  greek: 'U+0370-0377, U+037A-037F, U+0384-038A, U+038C, U+038E-03A1, U+03A3-03FF',
};

// The sums of the files.
const FILES = {
  'archivo-400-900-latin-ext.woff2': '5717f37059660ca5c899bad6c48ee22c3ac55cb3c484055241689d0f905a1a86',
  'archivo-400-900-latin.woff2': 'e3a28eade21a900c7155a247757f4b2834c07bb7ef07ad7efa55cebaac1e8f5e',
  'archivo-400-900-vietnamese.woff2': '332e6f66de84927cdffc60894e4e186ced783f5cb4b3e88200f45b7c1d306810',
  'ibm-plex-mono-400-cyrillic-ext.woff2': 'f8c22ec1804bd6966b70f43ac7c327025645b4c09597117fca2a5a6c750106fe',
  'ibm-plex-mono-400-cyrillic.woff2': '1431edf60f08a3d3c88c83a2919cfce1b53149939375adb2ac4f587efeed80af',
  'ibm-plex-mono-400-latin-ext.woff2': '7ba7a2b0f611cda114878d9412ed356481ee5232c7b188ac2fad4d01dd6c4263',
  'ibm-plex-mono-400-latin.woff2': '7ced53420784c93cecccb7c27237594f0e41e5a7990581565f0aef8eda9e9d2f',
  'ibm-plex-mono-400-symbols2.woff2': 'afe2b708d2857614368aaa41aff592e2eac2395ca40efc101381741f141bc5be',
  'ibm-plex-mono-400-vietnamese.woff2': 'aeaa5b49508dca08599d12f8782b5d24366418d8dfc57d391589458dbe8b0d77',
  'ibm-plex-mono-500-cyrillic-ext.woff2': '3febe5c7f22e4b07b4552738673c3dbe8bced2dc5f48b866edf7ccd9552d109a',
  'ibm-plex-mono-500-cyrillic.woff2': 'ef2d8c602770429638da4674c489da3375542ec5c9b856d0623060025831b59c',
  'ibm-plex-mono-500-latin-ext.woff2': '18f641271b1393a07e1cc09e3528b1abcf4eb7294b454c8a3561d1455abb12c6',
  'ibm-plex-mono-500-latin.woff2': '6e618344335cc436ffd25deba4f4cb5a60ca6c3a4832e67f236ca43922f74eea',
  'ibm-plex-mono-500-symbols2.woff2': 'a0e4fc6b0fbad87effb4dcf57955b5b5112ab7c7c07c3722d47cb50b4f8f32ef',
  'ibm-plex-mono-500-vietnamese.woff2': 'c634bd5a48b1b2891f1ceab494f4322229ca28a36ff2e49e75e88f0defb902be',
  'ibm-plex-mono-600-cyrillic-ext.woff2': '83109cdd4f8665b475dfc11d61bd44da328bf7e6eab3d3953d39c49b1b9f6015',
  'ibm-plex-mono-600-cyrillic.woff2': '8789b11d9afc3f686c023ed7ff411f7f3bc838be0b0933685cfb278313cf7e78',
  'ibm-plex-mono-600-latin-ext.woff2': '9203938fd230cf46d99e63f962b78fcdbe42dddf0937b64c69cb2c693916dc10',
  'ibm-plex-mono-600-latin.woff2': 'cecb8f0bc58b996a828bc0a23e2814e4acec33f0f531adf565c0248e242061e1',
  'ibm-plex-mono-600-symbols2.woff2': '5cd1570b419f46b36069f21c1bab17f4db08c25f174dcf3f0f15e9b82e4f2488',
  'ibm-plex-mono-600-vietnamese.woff2': '858d2e209a29fc620bf146a897a76d48bb16ba77804da03029fc21ad0d385912',
  'ibm-plex-sans-variable-cyrillic-ext.woff2': '7d0037a170882a49e65a45c38ef195237bb07b1cc791d078379f0ac0d7ae1935',
  'ibm-plex-sans-variable-cyrillic.woff2': '9409ee21811f0f5272b7e1d828fe8838005b0573481ef906e7e55b63f6610ab0',
  'ibm-plex-sans-variable-greek.woff2': 'f598dd0700f155e2facfaa8ecfacace397d4c2c153e9ce37ab7ad310e8505bc2',
  'ibm-plex-sans-variable-latin-ext.woff2': 'd160e20920ae4d6556518d352d3af27a74e9b0de3d8fe17b1c1044fc75aa2f81',
  'ibm-plex-sans-variable-latin.woff2': 'e2291e842cf5af167122a22881a740c7f2dda7716f1e8cd76680264f4a859470',
  'ibm-plex-sans-variable-vietnamese.woff2': '73e7f7b1c980416ae0c2461268b14c7cfcce0668e683dc43fbb11a82a227b9f2',
};
const LICENCES = {
  'Archivo-OFL.txt': '108b4e57c9c796d3d38d0428ca7ee39de47ad93187302718d9b2d8864b9b716b',
  'IBM-Plex-Mono-OFL.txt': '7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da',
  'IBM-Plex-Sans-OFL.txt': '7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da',
};

// The rules, 45: each family's weights and widths, its alphabets, the file of each.
const CYRILLIC_TO_LATIN = ['cyrillic-ext', 'cyrillic', 'vietnamese', 'latin-ext', 'latin'];
const RULES = [
  ...['vietnamese', 'latin-ext', 'latin'].map((a) => ['Archivo', '400-900', '62-125', a, `archivo-400-900-${a}.woff2`]),
  ...['400', '500', '600'].flatMap((w) => [...CYRILLIC_TO_LATIN, 'symbols2'].map((a) => ['IBM Plex Mono', w, '100', a, `ibm-plex-mono-${w}-${a}.woff2`])),
  // One variable file per alphabet, read by the four weights.
  ...['400', '500', '600', '700'].flatMap((w) => [...CYRILLIC_TO_LATIN, 'greek'].map((a) => ['IBM Plex Sans', w, '100', a, `ibm-plex-sans-variable-${a}.woff2`])),
];
const EXPECTED = RULES.map(([family, weight, width, alphabet, file]) => `${family} | ${weight} | ${width} % | normal | swap | ${ALPHABETS[alphabet]} | ${FILES[file]}`).sort();

const span = ([lo, hi], write = String) => (lo === hi ? write(lo) : `${write(lo)}-${write(hi)}`);
const hex = (n) => n.toString(16).toUpperCase().padStart(4, '0');
/** The rules of a stylesheet, written as EXPECTED: the sum of each one's file, read by `bytes(url)`. */
const rulesOf = (css, bytes) =>
  fontFaces(css)
    .map((f) => {
      assert.equal(f.urls.length, 1, `${f.family}: one file per rule`);
      const ranges = f.unicodeRange.map((r) => `U+${span(r, hex)}`).join(', ');
      return `${f.family} | ${span(f.weight)} | ${span(f.stretch)} % | ${f.style} | ${f.display} | ${ranges} | ${sha256(bytes(f.urls[0]))}`;
    })
    .sort();

test('1. the rules and the files of src/assets/fonts/pages/: the 45 rules, the 27 files byte for byte, the three licences beside them, nothing else', () => {
  assert.equal(EXPECTED.length, 45);
  assert.equal(new Set(EXPECTED).size, 45);
  assert.deepEqual(readdirSync(FONTS).sort(), [...Object.keys(FILES), ...Object.keys(LICENCES), 'fonts.css'].sort());
  for (const [file, sum] of Object.entries({ ...FILES, ...LICENCES })) assert.equal(sha256(readFileSync(join(FONTS, file))), sum, file);
  const css = readFileSync(join(FONTS, 'fonts.css'), 'utf8');
  assert.deepEqual(rulesOf(css, (url) => readFileSync(join(FONTS, url))), EXPECTED);
});

test('2. the built site: every page loads those 45 rules itself, by files of dist/ byte for byte the originals', { skip: !built && 'no dist/: run the build first' }, () => {
  const read = (path) => (existsSync(join(DIST, path)) ? readFileSync(join(DIST, path), 'utf8') : null);
  const pages = ['index.html', ...readdirSync(DIST).map((dir) => `${dir}/index.html`)].filter((f) => existsSync(join(DIST, f)));
  assert.equal(pages.length, 15, 'the home page and the 14 products of the simulator');
  for (const page of pages) {
    const html = readFileSync(join(DIST, page), 'utf8');
    const rules = pageCss(html, page, { host: HOST, read }).flatMap(({ from, css }) => rulesOf(css, (url) => readFileSync(join(DIST, new URL(url, `https://${HOST}/${from}`).pathname))));
    assert.deepEqual(rules.sort(), EXPECTED, page);
    assert.deepEqual(hostProblems(html, page, HOST), []);
  }
});

test('3. an @font-face rule as the sources write it and as a minifier does: the same; one inside an at-rule is not the page\'s at every screen', () => {
  const source = "/* latin */ @font-face { font-family: 'IBM Plex Sans'; font-style: normal; font-weight: 400; font-stretch: 100%; font-display: swap; src: url('./a.woff2') format('woff2'); unicode-range: U+0000-00FF, U+0400-04FF, U+20AC; }";
  const minified = '@import "x.css";a{color:red}@font-face{font-family:IBM Plex Sans;font-weight:400;font-display:swap;src:url(./a.woff2)format("woff2");unicode-range:U+??,U+20AC,U+4??}';
  const face = { family: 'IBM Plex Sans', style: 'normal', weight: [400, 400], stretch: [100, 100], display: 'swap', unicodeRange: [[0, 0xff], [0x400, 0x4ff], [0x20ac, 0x20ac]], urls: ['./a.woff2'] };
  assert.deepEqual(fontFaces(source), [face]);
  assert.deepEqual(fontFaces(minified), [face]);
  const [bold] = fontFaces('@font-face{font-family:"Archivo";font-weight:bold;font-stretch:condensed expanded;font-style:italic;src:local("Archivo")}');
  assert.deepEqual(bold, { family: 'Archivo', style: 'italic', weight: [700, 700], stretch: [75, 125], display: 'auto', unicodeRange: [[0, 0x10ffff]], urls: [] });
  assert.deepEqual(fontFaces(`@media print{${minified.slice(minified.indexOf('@font-face'))}}`), []);
  assert.deepEqual(cssUrls('a{b:url( "x y.png" ) url(z.png) url(\'data:image/svg+xml,<a b="url(q)">\')}/* url(no.png) */'), ['x y.png', 'z.png', 'data:image/svg+xml,<a b="url(q)">']);
});

test('4. another host: a stylesheet, a preload, a preconnection of a page, an import or a file of its CSS fail; the site\'s own, its links and its og:* do not', () => {
  const page = (head, body = '') => hostProblems(`<!doctype html><html><head>${head}</head><body>${body}</body></html>`, 'kraken/index.html', HOST).join('\n');
  assert.equal(
    page(
      `<link rel="stylesheet" href="/_astro/a.css"><link rel="preload" as="font" href="https://${HOST}/_astro/a.woff2" crossorigin><link rel="canonical" href="https://example.org/"><meta property="og:image" content="https://example.org/a.jpg"><style>a{background:url(/texture/a.webp),url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>")}</style><!-- <link rel="stylesheet" href="https://example.org/a.css"> -->`,
      '<a href="https://github.com/zUrp-Embedded">GitHub</a><p style="background:url(&quot;/a.png&quot;)"></p>',
    ),
    '',
  );
  const GOOGLE = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&amp;display=swap';
  for (const [head, message] of [
    // The three lines the pages had.
    [`<link href="${GOOGLE}" rel="stylesheet">`, /<link rel="stylesheet"> goes to another host, https:\/\/fonts\.googleapis\.com\/css2\?/],
    ['<link rel="preconnect" href="https://fonts.googleapis.com">', /<link rel="preconnect"> goes to another host, https:\/\/fonts\.googleapis\.com/],
    ['<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', /<link rel="preconnect"> goes to another host, https:\/\/fonts\.gstatic\.com/],
    // And their other ways in.
    ["<LINK REL='StyleSheet' HREF='//fonts.googleapis.com/css2?family=Archivo'>", /goes to another host, \/\/fonts\.googleapis\.com/],
    ['<link rel=stylesheet href=https://example.org/a.css>', /goes to another host, https:\/\/example\.org\/a\.css/],
    ['<link rel="dns-prefetch" href="//fonts.gstatic.com">', /<link rel="dns-prefetch">/],
    ['<link rel="preload" as="style" href="https://example.org/a.css" onload="this.rel=\'stylesheet\'">', /<link rel="preload">/],
    ['<link rel="alternate stylesheet" href="https://example.org/a.css">', /<link rel="stylesheet">/],
    ['<noscript><link rel="stylesheet" href="https://example.org/a.css"></noscript>', /<link rel="stylesheet">/],
    ['<style>@import url(https://example.org/a.css);</style>', /its CSS loads https:\/\/example\.org\/a\.css/],
    ['<style>@font-face{font-family:Archivo;src:url(https://fonts.gstatic.com/s/a.woff2)}</style>', /its CSS loads https:\/\/fonts\.gstatic\.com\/s\/a\.woff2/],
  ]) assert.match(page(head), message, head);
  assert.match(page('', '<p style="background:url(&quot;https://example.org/a.png&quot;)"></p>'), /its CSS loads https:\/\/example\.org\/a\.png/);

  const sheet = (css) => cssHostProblems(css, '_astro/a.css', HOST).join('\n');
  assert.equal(sheet('/* https://fonts.googleapis.com */@import "b.css";@font-face{src:url(/_astro/a.woff2)}a{background:url(../texture/a.webp)}'), '');
  assert.match(sheet('@import "https://example.org/a.css";'), /dist\/_astro\/a\.css: its CSS loads https:\/\/example\.org\/a\.css/);
  assert.match(sheet("@media screen{@font-face{src:url( '//fonts.gstatic.com/a.woff2' )}}"), /its CSS loads \/\/fonts\.gstatic\.com\/a\.woff2/);
});

test('5. the files: a font no file of dist/ answers for, or that is no WOFF2, fails; its address read from the stylesheet or from the root', () => {
  const files = { '_astro/a.woff2': Buffer.from('wOF2....'), '_astro/b.woff2': Buffer.from('<!doctype html>') };
  const problems = (url) => fontFileProblems(`@font-face{font-family:Archivo;src:url(${url})format("woff2")}`, '_astro/a.css', { host: HOST, bytes: (path) => files[path] ?? null }).join('\n');
  assert.equal(problems('/_astro/a.woff2'), '');
  assert.equal(problems('a.woff2'), '');
  assert.match(problems('/_astro/c.woff2'), /the font \/_astro\/c\.woff2 is not a file of dist\//);
  assert.match(problems('_astro/a.woff2'), /is not a file of dist\//);
  assert.match(problems('https://fonts.gstatic.com/_astro/a.woff2'), /is not a file of dist\//);
  assert.match(problems('b.woff2'), /dist\/_astro\/b\.woff2, a font of dist\/_astro\/a\.css, is not a WOFF2/);
});
