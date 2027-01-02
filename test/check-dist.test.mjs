// scripts/check-dist.mjs as the CI runs it, on the dist/ the build wrote: it passes, and says every
// line it says of what it checked. That each check bites is the tests' of its own subject, on altered
// copies of dist/ (test/support/altered-dist.mjs: test/block.test.mjs, home, placeholders, reflow,
// slip, texture): a message they expect is the alteration's, since dist/ as it is has none. Run with
// `npm test`; without dist/ (the `## Test` sequence of CLAUDE.md builds first), it is skipped and says
// so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { DIST, checkDist } from './support/altered-dist.mjs';

const built = existsSync(join(DIST, 'index.html'));

// What each line begins with, written here by hand, in their order: a check gone with its line fails.
const LINES = [
  'Images in dist/: ',
  'Catalog source of the build: simulator (',
  'Pages: 15 found, 15 expected',
  'Not-found page: dist/404.html compared with the page the three sites share; 16 other HTML file(s) read, ',
  'Documents: 15 page(s) of the site read, nothing after </html> and no HTML comment',
  'Stable README URLs: ',
  'Without a poster, the provisional poster its slug picks on its tile: berserker (shielded-antenna)',
  'Icons of the organisation README: 2 compared with the image the sheet names (golem, sphinx), none served for another product',
  'Install: ESP Web Tools manifest: ',
  'Manual files not published: no file of dist/ hold ',
  'Manual images: ',
  'Product pages: 14 checked — ',
  'Posters on top of the product pages: ',
  'Styles: ',
  'Shell: header and footer checked on 15 page(s), ',
  'Blocks: checked on 15 page(s); ',
  'Measurement slip: ',
  'Reflow: ',
  'Side by side: the two sides of the footer on 15 page(s), the stamp and its table on 4, ',
  'Scroll frames: ',
  'Addresses of headings: ',
  'Tabs: on ',
  'Stuck on top: on 5 product page(s) with blocks, from 320 to 1920 px wide and at every height, in each language, once more than the bar sticks the whole takes 40 % of the window at most (the most: ',
  'Home page: ',
  'Charte: ',
  'Fonts: 45 @font-face rule(s), 27 file(s) of dist/; no stylesheet, no font and no connection of another host in ',
  'Accessibility: ',
  'Languages: 15 of 15 page(s) ',
  'Social cards: 15 page(s), ',
  'OK: ',
];

test('1. scripts/check-dist.mjs, without an argument, passes on dist/ as the build wrote it, and says each of its lines', { skip: !built && 'no dist/: run the build first' }, async () => {
  const { status, stdout, stderr } = await checkDist();
  assert.equal(status, 0, `dist/ passes as it is:\n${stderr}`);
  assert.equal(stderr, '');
  const lines = stdout.split('\n').filter(Boolean);
  assert.deepEqual(lines.map((line, i) => (LINES[i] && line.startsWith(LINES[i]) ? LINES[i] : line)), LINES, 'every line, in its order, and no other');
  assert.match(stdout, /^Catalog source of the build: simulator \(.*\) — 14 product\(s\): /m);
  // The tiles of the matter measured (test/texture.test.mjs).
  assert.match(stdout, /the tiles: brun-rouille R/);
  // The slips of the simulator's four sheets with measurements (test/slip.test.mjs), one of them on test data.
  assert.match(stdout, /Measurement slip: its strip, its sheet and its pieces on 4 page\(s\)/);
  assert.match(stdout, /clipped onto the poster on 4 page\(s\), outside the drawing's protected zone/);
  assert.match(stdout, /its clip drawn as the certificate's on the home page, slit and shadow, on 4 page\(s\)/);
  assert.match(stdout, /the « SPECIMEN » stamp on 1/);
  // The frames that scroll across, counted (test/scroll-frames.test.mjs).
  assert.match(stdout, /Scroll frames: 11 around the tables and the blocks of code of 14 product page\(s\)/);
  // The texts read, and the widths they are read at (test/reflow.test.mjs).
  assert.match(stdout, /Reflow: \d+ text\(s\) of the sheets read on 14 product page\(s\), [1-9]\d* of the registration slip on the home page — each to break or scroll in a frame, no flex or grid track to take its width — at 320, (\d+, )*390, /);
});
