// A page the site writes, as a document (ticket #197): nothing after </html>, no comment
// (scripts/lib/check-document.mjs), case by case, then on the built pages. That scripts/check-dist.mjs
// plays the guard is test/placeholders.test.mjs's test 5, in a pass it already makes.
//
// Run with `npm test`; the test that reads dist/ is skipped, and says so, without a build.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { documentProblems } from '../scripts/lib/check-document.mjs';
import { DIST, ROOT } from './support/altered-dist.mjs';

const PAGE = '<!DOCTYPE html><html lang="en"><head><title>T</title><style>a{color:red}</style></head><body><main>x</main><script type="module">f()</script></body></html>';
const said = (html) => documentProblems(html, 'p').join('\n');

test('1. nothing after </html>: a script, a text, a line break there, or no </html>, is refused', () => {
  assert.equal(said(PAGE), '');
  const script = '<script type="module">f()</script>';
  assert.equal(said(PAGE.replace(script, '') + script), `p: ${script.length} character(s) after </html>, expected none: ${JSON.stringify(script)}`);
  for (const rest of ['x', '\n', ' ', '<p>y</p></html>']) assert.match(said(PAGE + rest), new RegExp(`^p: ${rest.length} character\\(s\\) after </html>`), JSON.stringify(rest));
  assert.match(said(PAGE.replace('</html>', '')), /^p: no <\/html>$/);
  assert.equal(said(PAGE.replace('f()', 'f("</html>")')), '', 'in a script, it ends no document');
});

test('2. no HTML comment: in the head, in the body, over several lines, unclosed; what looks like one in a script, a style or an attribute is none', () => {
  assert.equal(said(PAGE.replace('<title>', '<!-- Icons:\n   the large one -->$&')), 'p: an HTML comment is served, "<!-- Icons: the large one -->": a note stays in the sources');
  const two = PAGE.replace('<main>', '<main><!----><a><!-- b --></a>');
  assert.equal(said(two).split('\n').length, 2);
  assert.match(said(PAGE.replace('x</main>', '<!-- x</main>')), /an HTML comment is served[\s\S]*no <\/html>/);
  assert.equal(said(PAGE.replace('f()', 'f("<!-- a -->")').replace('a{color:red}', '$&/*<!-- b -->*/').replace('<main>', '<main title="<!-- c -->">')), '');
});

test('3. the built pages: the home page and each product\'s hold neither; the not-found page, served as it is, would not pass', { skip: !existsSync(join(DIST, 'index.html')) && 'no dist/: run the build first' }, () => {
  const pages = ['index.html', ...readdirSync(DIST).map((dir) => join(dir, 'index.html'))].filter((f) => existsSync(join(DIST, f)));
  assert.equal(pages.length, 15);
  for (const page of pages) assert.deepEqual(documentProblems(readFileSync(join(DIST, page), 'utf8'), page), []);
  // The script of a product page, in its document.
  const product = readFileSync(join(DIST, 'basilisk', 'index.html'), 'utf8');
  assert.match(product, /<\/main>\s*<script type="module">[^<]*[\s\S]*?data-file-tabs[\s\S]*?<\/script>[\s\S]*<\/body>\s*<\/html>$/);
  assert.match(said(readFileSync(join(ROOT, 'public', '404.html'), 'utf8')), /an HTML comment is served/);
});
