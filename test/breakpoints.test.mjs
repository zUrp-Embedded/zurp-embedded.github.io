// The widths of the window where the layout changes are written once, in src/lib/breakpoints.mjs: no other
// file of src/ writes one, the checks of scripts/ take them there, and a value changed there moves everything
// that names it. Run with `npm test`, after the build. That the elements with no media query of their own turn
// there too is test/stacking.test.mjs's.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { BREAKPOINTS, under } from '../src/lib/breakpoints.mjs';
import { DIST, ROOT } from './support/altered-dist.mjs';
import { inPx } from './support/source-css.mjs';

const TABLE = join('src', 'lib', 'breakpoints.mjs');
const built = existsSync(join(DIST, 'gremlin', 'index.html'));
const NOT_BUILT = !built && 'no dist/: run the build first';

/** The bounds of a `sizes` that describe a size going with the window, where no layout changes: the plate narrowing with it, the certificate at its widest. */
const DESCRIBED = { [join('src', 'components', 'v2', 'SiteHeader.astro')]: '(max-width: 419.98px)', [join('src', 'pages', 'index.astro')]: '(min-width: 1240px)' };

/**
 * The widths of the window `text`, the source `file`, writes by itself, `<file>: <condition>`: each media query
 * that asks the width with a figure; each condition on the width with one out of a query, that of a `sizes`, of a
 * `media`, of a matchMedia; each comparison of the window's width with one in a script. The query of a container
 * and a condition on the height are none.
 */
function writtenWidths(text, file) {
  const media = /@media\b[^{};]*/gi;
  const queries = (text.match(media) ?? []).filter((q) => {
    const rest = q.replace(/\([^()]*\bheight\b[^()]*\)/g, '').replace(/--[\w-]+/g, '');
    return /\bwidth\b/.test(rest) && /\d/.test(rest);
  });
  const rest = text.replace(media, '').replace(/@container\b[^{};]*/gi, '');
  const conditions = (rest.match(/\((?:[^()<>=]*[<>]=?)?\s*(?:min-|max-)?(?:device-)?width\s*[:<>=][^()]*\d[^()]*\)|\([^()<>=]*\d[^()<>=]*[<>]=?\s*width\s*\)/g) ?? []).filter((c) => c !== DESCRIBED[file]);
  const WINDOW = String.raw`(?:\b(?:inner|outer)Width|\bdocumentElement\.clientWidth|\b(?:screen|visualViewport)\??\.width)\b`;
  const compared = rest.match(new RegExp(String.raw`${WINDOW}\s*[<>=]=*\s*\d[\d.]*|\b\d[\d.]*\s*[<>]=?\s*(?:window\.)?${WINDOW}`, 'g')) ?? [];
  return [...queries, ...conditions, ...compared].map((c) => `${file}: ${c.trim()}`);
}

const sources = (dir) =>
  readdirSync(join(ROOT, dir), { recursive: true })
    .map((f) => join(dir, f))
    .filter((f) => /\.(astro|css|mjs|js|ts)$/.test(f) && f !== TABLE)
    .map((file) => [file, readFileSync(join(ROOT, file), 'utf8')]);

// 1 -------------------------------------------------------------------------------------------------
test('1. no file of src/ but src/lib/breakpoints.mjs writes a width of the window: one in a media query, in a `sizes`, in a script fails, with its file; the two bounds of a `sizes` that describe a size going with the window, the query of a container and the one on a height do not', () => {
  assert.deepEqual(sources('src').flatMap(([file, text]) => writtenWidths(text, file)), []);

  // Each that names one, its width written by hand in its place: read, in every file that has one.
  const naming = (re) => sources('src').filter(([, text]) => re.test(text));
  const queries = naming(/@media[^{]*--(desktop|wide)/);
  const images = naming(/\$\{under\('/);
  assert.deepEqual(queries.map(([file]) => file.split(/[\\/]/).slice(-2).join('/')).sort(), ['[slug]/index.astro', 'pages/index.astro', 'v2/Block.astro', 'v2/Footer.astro', 'v2/MeasurementSlip.astro', 'v2/MeasurementsSection.astro', 'v2/SiteHeader.astro']);
  assert.deepEqual(images.map(([file]) => file.split(/[\\/]/).slice(-2).join('/')).sort(), ['[slug]/index.astro', 'pages/index.astro', 'v2/PosterTile.astro', 'v2/SiteHeader.astro']);
  for (const [file, text] of [...queries, ...images]) assert.ok(writtenWidths(inPx(text), file).length >= 1, file);
  // The two bounds are still where they are admitted, in a `sizes` alone.
  for (const [file, bound] of Object.entries(DESCRIBED)) {
    assert.ok(readFileSync(join(ROOT, file), 'utf8').includes(bound), `${file}: ${bound}`);
    assert.equal(writtenWidths(`@media ${bound} {`, file).length, 1);
    assert.equal(writtenWidths(`sizes="${bound} 1px, 2px"`, 'f').length, 1, 'in another file');
  }

  for (const own of [
    '@media (min-width:45em) {', '@media screen and (720px <= width) {', '@media (width >= calc(700px + 20px)) {', '@media (width >= --desktop) and (width < 920px) {',
    '@media (width >= --desktop) and (min-height: 720px) and (max-width: 1100px) {',
    'sizes="(width < 720px) 1px, 2px"', 'sizes="(720px <= width) 1px, 2px"', 'sizes={`(max-width: ${720 - 1}px) 1px, 2px`}', '<source media="(min-width: 800px)">',
    "matchMedia('(min-width: 720px)')", 'if (window.innerWidth < 860) f()', 'if (860 <= window.innerWidth) f()', 'document.documentElement.clientWidth >= 1024',
  ]) assert.equal(writtenWidths(own, 'f').length, 1, own);
  for (const other of [
    '@container foot (width >= 29rem) {', '@media (prefers-reduced-motion: no-preference) {', '@media (width >= --desktop) {', '@media (width >= --desktop) and (min-height: 720px) {', '@media (min-height: 480px) {',
    'sizes="clamp(86px, 60vw - 106px, 170px)"', '.x { max-width: 76ch; width: min(var(--box-width, 360px), 3px) }', 'row.scrollWidth > row.clientWidth + 1',
  ]) assert.deepEqual(writtenWidths(other, 'f'), [], other);
});

// 2 -------------------------------------------------------------------------------------------------
test('2. the checks of scripts/ write neither breakpoint, nor the pixel before it, by itself: they take them from the table', () => {
  // The code without its comments; 1024, a number of bytes, is `* 1024`.
  const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '').replace(/\b\d+ \* 1024\b/g, '');
  const written = ([file, text]) => code(text).split('\n').filter((line) => /(?<![\d.])(859(\.\d+)?|860|1023(\.\d+)?|1024)(?![\d.]*\d)/.test(line)).map((line) => `${file}: ${line.trim()}`);
  const checks = sources('scripts');
  assert.ok(checks.length > 20);
  assert.deepEqual(checks.flatMap(written), []);
  for (const line of ['const W = [320, 859, 860];', 'if (width >= 1024) f();', "at('1023.98px')"]) assert.equal(written(['f', line]).length, 1, line);
});

// 3 -------------------------------------------------------------------------------------------------
test('3. the table: a telephone under 860 px, the certificate beside its slip from 1024, and no other width; the condition of a `sizes` is the pixel before; a name that is not one throws, an object\'s own among them', () => {
  // Written by hand.
  assert.deepEqual(BREAKPOINTS, { desktop: 860, wide: 1024 });
  assert.deepEqual([under('desktop'), under('wide')], ['(max-width: 859px)', '(max-width: 1023px)']);
  for (const name of ['nope', '--desktop', 'toString']) assert.throws(() => under(name), new RegExp(`unknown breakpoint « ${name} »: src/lib/breakpoints\\.mjs has desktop, wide$`));
});

/** The conditions on the window's width a build asks, in the CSS a page links and in its `sizes`: each once, by page. */
function askedWidths(dist, page) {
  const html = readFileSync(join(dist, page), 'utf8');
  const sheets = [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g)].map(([, href]) => readFileSync(join(dist, href), 'utf8'));
  const media = ([...sheets, html].join('\n').match(/@media[^{]*/g) ?? []).filter((m) => m.includes('width'));
  const sizes = [...html.matchAll(/\ssizes="([^"]*)"/g)].flatMap(([, s]) => (s.match(/\([^()]*width[^()]*\)/g) ?? []).map((c) => `sizes ${c}`));
  return [...new Set([...media, ...sizes])].sort();
}
const PAGES = ['index.html', join('gremlin', 'index.html')];
/** The widths a list of conditions turns at: the first px each opens or closes. */
const turns = (conditions) => [...new Set(conditions.flatMap((c) => [...c.replace(/\([^()]*height[^()]*\)/g, '').matchAll(/(max-width:\s*|<=\s*)?([\d.]+)px/g)].map(([, most, n]) => (most ? Math.floor(Number(n)) + 1 : Number(n)))))].sort((a, b) => a - b);

// 4 -------------------------------------------------------------------------------------------------
test('4. the site as built asks for these widths alone, in plain CSS: 860 px on every page, 1024 on the home page only; and the two bounds of a `sizes` that go with the window', { skip: NOT_BUILT }, () => {
  const [home, product] = PAGES.map((page) => askedWidths(DIST, page));
  // Written by hand: 420 px, where the plate stops narrowing; 1240, the certificate at its widest.
  assert.deepEqual([turns(home), turns(product)], [[420, 860, 1024, 1240], [860]]);
  assert.deepEqual(turns(home.filter((c) => c.startsWith('@media'))), [860, 1024]);
  for (const other of ['@media (width>=920px)', '@media (width<=1023.98px)', 'sizes (max-width: 919px)']) assert.notDeepEqual(turns([...product, other]), [860], other);
  const sheets = readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, '_astro', f), 'utf8'));
  assert.ok(sheets.length);
  for (const css of sheets) assert.doesNotMatch(css, /@media[^{]*--/, 'no name left');
});

// 5 -------------------------------------------------------------------------------------------------
test('5. a copy of the site whose two widths are each 7 px larger asks for 7 px more wherever this one asks for one of them, and for nothing else, and passes scripts/check-dist.mjs: its checks read the same table; a name that is not one stops the build, told with its file and the names there are, in a style and in a `sizes`', { skip: NOT_BUILT, timeout: 600_000 }, async () => {
  const root = mkdtempSync(join(tmpdir(), 'zurp-breakpoints-'));
  try {
    // The site's own code and texts, its dependencies linked, one product: it has every block and a slip.
    for (const name of ['src', 'public', 'content', 'scripts', 'zurp-o-matic', 'astro.config.mjs', 'package.json', 'zurp-o-matic.yml']) cpSync(join(ROOT, name), join(root, name), { recursive: true });
    mkdirSync(join(root, 'catalog-simulator', 'repos'), { recursive: true });
    cpSync(join(ROOT, 'catalog-simulator', 'repos', 'gremlin'), join(root, 'catalog-simulator', 'repos', 'gremlin'), { recursive: true });
    symlinkSync(join(ROOT, 'node_modules'), join(root, 'node_modules'));
    const run = (...args) =>
      new Promise((done) => {
        execFile(process.execPath, args, { cwd: root, maxBuffer: 1e8, env: { ...process.env, ZURP_CATALOG: 'simulator', ASTRO_TELEMETRY_DISABLED: '1' } }, (error, stdout, stderr) => done({ status: error ? (error.code ?? 1) : 0, output: `${stdout}\n${stderr}` }));
      });
    const build = () => run(join('node_modules', 'astro', 'bin', 'astro.mjs'), 'build');
    const edit = (file, from, to) => {
      const written = readFileSync(join(root, file), 'utf8');
      assert.ok(written.includes(from), `${file}: ${from}`);
      writeFileSync(join(root, file), written.replace(from, () => to));
      return () => writeFileSync(join(root, file), written);
    };

    // A wrong name, first: each build stops before it draws a page.
    for (const [file, from, to] of [
      ['src/components/v2/Footer.astro', '(width < --desktop)', '(width < --destkop)'],
      ['src/components/v2/PosterTile.astro', "under('desktop')", "under('destkop')"],
    ]) {
      const back = edit(file, from, to);
      const { status, output } = await build();
      back();
      assert.notEqual(status, 0, `${file}, ${to}`);
      assert.match(output, /unknown breakpoint « destkop »: src\/lib\/breakpoints\.mjs has desktop, wide/, `${file}, ${to}`);
      assert.ok(output.includes(file), `${file} is named:\n${output.slice(-3000)}`);
    }

    edit(TABLE, 'desktop: 860,', 'desktop: 867,');
    edit(TABLE, 'wide: 1024,', 'wide: 1031,');
    const { status, output } = await build();
    assert.equal(status, 0, output.slice(-3000));
    const wider = (condition) => condition.replace(/(?<![\d.])(859|860|1023|1024)(?=px)/g, (n) => Number(n) + 7);
    for (const page of PAGES) {
      const here = askedWidths(DIST, page);
      assert.deepEqual(askedWidths(join(root, 'dist'), page), here.map(wider).sort(), page);
      assert.notDeepEqual(here.map(wider), here, page);
    }
    const check = await run(join('scripts', 'check-dist.mjs'));
    assert.equal(check.status, 0, check.output.slice(-3000));
    assert.match(check.output, /one under the other under 867 px and side by side from it/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
