// The not-found page the three sites of zUrp Industries share: the file of public/ and of dist/, byte
// for byte, and the guards of scripts/lib/check-not-found.mjs, case by case. That scripts/check-dist.mjs
// plays them is test/placeholders.test.mjs's test 5 and test/texture.test.mjs's test 5, in the passes
// they already make on altered copies of dist/.
//
// Run with `npm test`; the test that reads dist/ is skipped, and says so, without a build.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, sep } from 'node:path';

import { expectedHtmlFiles, htmlFileProblems, notFoundLinkProblems, notFoundPageProblems } from '../scripts/lib/check-not-found.mjs';
import { DIST, ROOT } from './support/altered-dist.mjs';

const HOST = 'zurp-embedded.github.io';
// The shared page's, written here by hand.
const SHA256 = '4bf2eea922112d4bc093f4325df6788aafe56a7517ffafd0c78a85d52856ccd8';
const PAGE = readFileSync(join(ROOT, 'public', '404.html'));
const built = existsSync(join(DIST, 'index.html'));

test('1. public/404.html is the shared page, byte for byte; missing, or one byte off, it is refused', () => {
  assert.equal(createHash('sha256').update(PAGE).digest('hex'), SHA256);
  assert.deepEqual(notFoundPageProblems(PAGE), []);
  assert.match(notFoundPageProblems(null).join('\n'), /^missing page: dist\/404\.html/);
  const flipped = Buffer.from(PAGE);
  flipped[flipped.length - 1] ^= 1;
  for (const other of [flipped, Buffer.concat([PAGE, Buffer.from('\n')]), PAGE.subarray(0, -1), Buffer.alloc(0)]) {
    assert.match(notFoundPageProblems(other).join('\n'), new RegExp(`^dist/404\\.html is not the not-found page .* expected ${SHA256}$`));
  }
});

test('2. the HTML files of dist/: the home page, a page per product, the 404.html of the root, the bench of a product that has one — any other is refused, whatever its name and its folder', () => {
  const products = [
    { slug: 'alpha', install: { bench: { id: '0123abcd', name: 'alpha_1.0.0_bench.html' } } },
    { slug: 'bravo', install: { bench: null } },
    { slug: 'charlie', install: null },
  ];
  const right = ['index.html', '404.html', 'alpha/index.html', 'bravo/index.html', 'charlie/index.html', 'alpha/bench/0123abcd/alpha_1.0.0_bench.html'];
  assert.deepEqual([...expectedHtmlFiles(products)].sort(), [...right].sort());
  assert.deepEqual(htmlFileProblems([...right, 'robots.txt', '_astro/a.css', 'brand/avatar.png'], products), []);
  const strays = [
    'stray.html',
    'alpha/404.html',
    '404/index.html',
    'delta/index.html',
    'alpha/index.htm',
    'alpha/other.HTML',
    '_astro/page.html',
    // A bench out of its place: another product's, another id, the root.
    'bravo/bench/0123abcd/alpha_1.0.0_bench.html',
    'alpha/bench/ffffffff/alpha_1.0.0_bench.html',
    'alpha_1.0.0_bench.html',
  ];
  for (const stray of strays) {
    const problems = htmlFileProblems([...right, stray], products);
    assert.equal(problems.length, 1, stray);
    assert.ok(problems[0].startsWith(`unexpected HTML file: dist/${stray} — `), problems[0]);
  }
});

test('3. a link to the page is refused however it is written; a link elsewhere, and an address that cannot be read, are not', () => {
  const problems = (body, from = 'kraken/index.html') => notFoundLinkProblems(`<!doctype html><html><body>${body}</body></html>`, from, HOST);
  const refused = [
    '<a href="/404.html">x</a>',
    '<a href="/404">x</a>',
    "<a class='b' href='/404.html#top'>x</a>",
    '<A HREF=/404?from=kraken>x</A>',
    '<a href="../404.html">x</a>',
    `<a href="https://${HOST}/404.html">x</a>`,
    `<a href="//${HOST}/404">x</a>`,
    '<a title="a > b" href="/%3404.html">x</a>',
    '<area href="/404.html">',
    '<link rel="prefetch" href="/404.html">',
    '<iframe src="/404.html"></iframe>',
    '<form action="/404.html"></form>',
    '<meta http-equiv="refresh" content="0; url=/404.html">',
    '<noscript><a href="/404.html">x</a></noscript>',
  ];
  for (const body of refused) {
    const said = problems(body);
    assert.equal(said.length, 1, body);
    assert.match(said[0], /^dist\/kraken\/index\.html: a link to the not-found page, /);
  }
  assert.equal(problems('<a href="404.html">x</a>', 'index.html').length, 1, 'relative, from the home page');
  const kept = [
    '<a href="/">x</a>',
    '<a href="404.html">x</a>', // beside a product's page: another address, kraken/404.html
    '<a href="/404-relay/">x</a>',
    '<a href="https://example.org/404.html">x</a>',
    '<a href="https://github.com/zUrp-Embedded/kraken/blob/main/404.html">x</a>',
    '<a href="/100%">x</a>',
    '<a href="http://[">x</a>',
    '<a href="mailto:404@example.org">x</a>',
    '<p>The page /404.html</p>',
    '<!-- <a href="/404.html">x</a> -->',
    '<meta name="description" content="/404.html">',
  ];
  for (const body of kept) assert.deepEqual(problems(body), [], body);
});

test('4. the built site: the page at the root, byte for byte; its HTML files the 15 pages, this one and the bench of Basilisk; none leads to it', { skip: !built && 'no dist/: run the build first' }, () => {
  assert.equal(createHash('sha256').update(readFileSync(join(DIST, '404.html'))).digest('hex'), SHA256);
  const files = readdirSync(DIST, { recursive: true }).map((f) => f.split(sep).join('/')).filter((f) => /\.html?$/i.test(f));
  const others = files.filter((f) => f !== '404.html' && !/^([^/]+\/)?index\.html$/.test(f));
  assert.equal(files.length, 17, files.join('\n'));
  assert.equal(others.length, 1, others.join('\n'));
  assert.match(others[0], /^basilisk\/bench\/[^/]+\/basilisk_0\.1\.0_bench\.html$/);
  for (const f of files.filter((x) => x !== '404.html')) assert.deepEqual(notFoundLinkProblems(readFileSync(join(DIST, f), 'utf8'), f, HOST), []);
});
