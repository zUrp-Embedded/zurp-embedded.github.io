// SOURCE: zurp-astronomics-site — the tests of a product's manual (ticket #111): the files read in both backends, the language and its fall-back, the Markdown rendered (front matter, raw HTML, links), the images (served under 600 KB, or left out and reported), the tabs of the page with the Install block in Setup, the report, the simulator's demo manuals, the guard of the pages
// AUTHOR: engineer
// DATE: 2026-10-20
// STATUS: active
// REVISED: 2026-10-21 (ticket #117) — test 9: the guard of the GitHub link, on the row of the tabs
// REVISED: 2026-10-21 (ticket #119) — the tabs are the vocabulary of content/site.yml: test 1, the
//   folder listed in both backends and every .md outside the vocabulary reported, never read; test
//   5, the titles from the vocabulary; test 7, Basilisk's notes.en.md; tests 10 and 11, the
//   vocabulary as the one source (a tab added, reordered, as data) and a malformed one failing
// REVISED: 2026-10-21 (ticket #119, review) — test 7: Basilisk's api.en.md, Overview.md, notes.en.md
//   (one report line each), its root image and drafts/ (nothing); test 8: the marker check of
//   dist/; tests 10–11: `replacesAbout`; test 12: the closed schema of the collection; test 13: no
//   tab named in the code but MANUAL_INSTALL_TAB
//
// Run with `npm test` (needs `npm ci`). The convention is the agency's (§ 7 of
// content/readme-kit/guide.md): a project builds its manual on it. The engine reads the manual and
// delivers it as written (zurp-o-matic/catalog/manual.mjs: which files are read, which reported, the
// images delivered in their original bytes) — its own rules are tested with the engine, in
// zurp-o-matic's suite (test/manual.test.mjs there). What is tested here is the site's: the file a tab
// shows, what the site's interpretation reports of a manual (src/lib/manual.mjs), the images it
// re-encodes and serves, the tabs and their vocabulary, the guard of dist/ — and, through the engine
// with the site's configuration, the simulator's demo manuals. A case the simulator does not hold is
// built in a temporary simulator (makeSim). Since ticket #49 the page shows the manual: its rendering
// (test 15), the built pages of the simulator (tests 16 and 17: Basilisk, Chimera, the pages without
// a manual) and the guard of its blocks (test 18) — the last three read the dist/ the build wrote,
// and are skipped without it, saying so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import yaml from 'js-yaml';

import { readConfig } from '../zurp-o-matic/config.mjs';
import { simulatorBackend } from '../zurp-o-matic/catalog/source.mjs';
import { readRepoProducts } from '../zurp-o-matic/catalog/read.mjs';
import { manualFile, readAndSnapshot } from '../zurp-o-matic/catalog/loader.mjs';
import { loadBuiltCatalog } from '../zurp-o-matic/catalog/built.mjs';
import { catalogReport } from '../zurp-o-matic/catalog/report.mjs';
import { manualSchema } from '../zurp-o-matic/catalog/manual-schema.mjs';
import { productSchema } from '../zurp-o-matic/catalog/schema.mjs';
import {
  MANUAL_IMAGE_MAX_BYTES,
  MANUAL_IMAGE_WIDTH,
  encodeManualImage,
  manualFileIn,
  manualFilesOf,
  manualImageName,
  manualImageUrlPath,
  manualHtml,
  manualImages,
  manualProblems,
  manualTabs,
  pageAnchors,
} from '../src/lib/manual.mjs';
import { MANUAL_RESERVED_IDS, catalogContent, licenseContent, manualContent, manualContentOf, manualTabIds, siteContent } from '../src/lib/content.mjs';
import { ANCHORS, pageOptionsIn, productPage, productPageTexts } from '../src/lib/sheet-page.mjs';
import { pageInLanguage } from '../scripts/lib/check-languages.mjs';
import { manualDirProblems, manualOriginalProblems, manualPageProblems, UNPUBLISHED_MARKER, unpublishedProblems } from '../scripts/lib/check-manual.mjs';
import { elementsWith, productPageProblems } from '../scripts/lib/check-page.mjs';
import { textOf } from '../scripts/lib/check-install.mjs';
import { PRODUCT_INK, PRODUCT_NO_INK, inkProblems } from '../scripts/lib/check-block.mjs';
import { withInterpretation } from '../src/lib/interpretation.mjs';
import { languageProblems } from '../src/lib/expected-languages.mjs';
import { artifactFile } from '../zurp-o-matic/catalog/loader.mjs';
import { z } from 'astro/zod';
import { sourceInPx } from './support/source-css.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SIM = join(ROOT, 'catalog-simulator');
/** The engine's configuration of the site (zurp-o-matic.yml): its organisation, folders and vocabulary. */
const CONFIG = readConfig(ROOT);
const { org } = CONFIG;

const SHEET = `name: Gizmo
tagline: A gizmo.
slogan: Gizmo all the things
category: Gadget
section: libraries
status: wip
description:
  - First paragraph.
poster: poster.png
posterAlt: Gizmo poster.
accent: '#123456'
`;
const PNG = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#123456' } }).png().toBuffer();
const SMALL = await sharp({ create: { width: 40, height: 30, channels: 3, background: '#05b40e' } }).jpeg().toBuffer();
/** A valid PNG well over the 600 KB ceiling, and wider than the widest image served: noise does not compress. */
const HEAVY = await (async () => {
  const w = 1900;
  const h = 800;
  const raw = Buffer.alloc(w * h * 3);
  let seed = 7;
  for (let i = 0; i < raw.length; i++) raw[i] = (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 24;
  return sharp(raw, { raw: { width: w, height: h, channels: 3 } }).png().toBuffer();
})();
const md = (body, front = true) => (front ? `---\nDate: 2026-10-20\nStatus: test\n---\n\n${body}` : body);
const repo = (manual = {}) => ({ '9_Assets/zurp.yml': SHEET, '9_Assets/poster.png': PNG, ...manual });
const rel = (tag, at) => ({ tag_name: tag, published_at: at, draft: false, prerelease: false });

/** A temporary simulator: repos { name: { path: content } }, releases { name: [{ ...release, files }] }. */
function makeSim(repos, releases = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'zurp-manual-'));
  const write = (path, content) => {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  };
  for (const [name, files] of Object.entries(repos)) for (const [p, c] of Object.entries(files)) write(join(dir, 'repos', name, p), c);
  for (const [name, list] of Object.entries(releases)) {
    write(join(dir, 'releases', `${name}.json`), JSON.stringify(list.map(({ files, ...r }) => r)));
    for (const r of list) for (const [f, c] of Object.entries(r.files ?? {})) write(join(dir, 'releases', name, r.tag_name, f), c);
  }
  return dir;
}

/** The problems of `kinds`, by repository in their order, the messages of each. */
function kindByRepo(problems, ...kinds) {
  const out = [];
  for (const p of problems) {
    if (!kinds.includes(p.kind)) continue;
    let entry = out.find((e) => e.repo === p.repo);
    if (!entry) out.push((entry = { repo: p.repo, problems: [] }));
    entry.problems.push(p.message);
  }
  return out;
}
/** What the engine reports of a manual, and what the site's interpretation reports of it. */
const MANUAL_KINDS = ['manual-left-out'];
const SITE_KINDS = ['org-left-out', 'org-notice'];

/** The products of a temporary simulator, as the engine reads them with the site's configuration (its interpretation called), and every problem. */
const read = (dir) => readRepoProducts(simulatorBackend(dir, { org }), { config: CONFIG });
const bySlug = (products) => Object.fromEntries(products.map((p) => [p.slug, p]));
const TABS = manualTabIds(ROOT);
/** The engine's message for a .md of 9_Assets/manual/ that is not named <name>.<lang>.md (`file`: its name). */
const unknown = (r, file) =>
  `repository ${r}, 9_Assets/manual/${file}: not a file of the manual — its name is not <name>.<lang>.md with <lang> a language tag ` +
  '(a language in lower case, then optionally -Script and -REGION); not published';
/** The site's notice for a file the engine delivered under a name that is no tab of its vocabulary (`file`: its name). */
const notATab = (r, file) =>
  `repository ${r}, 9_Assets/manual/${file}: ${JSON.stringify(file.split('.')[0])} is no tab of the manual (overview, example, assembly, setup, usage) — not published`;
/** The site's notice for an in-page link of a file (`file`: its name) that leads nowhere. */
const nowhere = (r, file, anchor) =>
  `repository ${r}, 9_Assets/manual/${file}: the link to ${JSON.stringify(anchor)} leads to no heading of the file nor anchor of the page — its text is shown without a link`;
/** The site's one notice of the languages a product misses (src/lib/expected-languages.mjs), `said` written by hand. */
const languages = (r, said) => `repository ${r}: English and French are expected in the sheet and the manual — ${said} — published as written`;
/** What it says of SHEET, whose tagline is written once (its description too, which never counts). */
const SHEET_ONCE = 'written once, without a language: field `tagline`';

/** A temporary site root: a copy of content/ and of the simulator; the site's configuration, its simulator that one. */
function simRoot() {
  const root = mkdtempSync(join(tmpdir(), 'zurp-root-'));
  cpSync(join(ROOT, 'content'), join(root, 'content'), { recursive: true });
  cpSync(SIM, join(root, 'catalog-simulator'), { recursive: true });
  return { root, config: { ...CONFIG, root, files: { ...CONFIG.files, simulator: join(root, 'catalog-simulator') } } };
}

// 2 -------------------------------------------------------------------------------------------------
test('2. every file of a tab is the site\'s, in every language (zurp-o-matic 7ec8e70) — none left out for its language, those missing said in the one notice of the product; the reader of a language reads its file, else English, else the first the tab writes; an unreadable file is reported, never a skip', async () => {
  const sim = makeSim({
    alpha: repo({
      '9_Assets/manual/overview.en.md': md('English overview.'),
      '9_Assets/manual/overview.fr.md': md('Aperçu en français.'),
      '9_Assets/manual/setup.fr.md': md('Installation, en français.'),
      '9_Assets/manual/usage.en.md': Buffer.from([0xff, 0xfe, 0x00, 0x41]),
      '9_Assets/manual/usage.fr.md': md('Utilisation.'),
      '9_Assets/manual/assembly.en.md': Buffer.from([0xc3, 0x28]),
      '9_Assets/manual/assembly.de.md': md('Montage, auf Deutsch.'),
    }),
  });
  const { products, problems } = await read(sim);
  assert.deepEqual(kindByRepo(problems, 'product-skipped'), []);
  const [p] = products;
  assert.deepEqual(kindByRepo(problems, ...MANUAL_KINDS).flatMap((r) => r.problems), [
    'repository alpha, 9_Assets/manual/assembly.en.md: unreadable — not UTF-8 text; not published',
    'repository alpha, 9_Assets/manual/usage.en.md: unreadable — not UTF-8 text; not published',
  ]);
  assert.deepEqual(TABS.map((id) => [id, manualFilesOf(p.manual, id).map((f) => [f.lang, f.file])]), [
    ['overview', [['en', '9_Assets/manual/overview.en.md'], ['fr', '9_Assets/manual/overview.fr.md']]],
    ['example', []],
    ['assembly', [['de', '9_Assets/manual/assembly.de.md']]],
    ['setup', [['fr', '9_Assets/manual/setup.fr.md']]],
    ['usage', [['fr', '9_Assets/manual/usage.fr.md']]],
  ], 'every language of a tab: Assembly in German only, the site\'s too');
  // The file a reader reads: theirs, else English, else the first the tab writes; without JavaScript, English, else the first.
  assert.deepEqual(['en', 'fr', 'de', null].map((lang) => manualFileIn(p.manual, 'overview', lang).lang), ['en', 'fr', 'en', 'en']);
  assert.deepEqual(['en', 'fr', 'de', null].map((lang) => manualFileIn(p.manual, 'assembly', lang).lang), ['de', 'de', 'de', 'de']);
  assert.match(manualFileIn(p.manual, 'overview', 'en').markdown, /English overview/);
  assert.match(manualFileIn(p.manual, 'overview', 'fr').markdown, /Aperçu en français/);
  assert.equal(manualFileIn(p.manual, 'api', 'en'), null, 'no file: none');
  assert.deepEqual(
    problems.filter((x) => SITE_KINDS.includes(x.kind)).map((x) => [x.kind, x.file, x.message]),
    [['org-notice', null, languages('alpha', `no English nor French: tab \`assembly\`; no English: tab \`setup\`, tab \`usage\`; ${SHEET_ONCE}`)]],
    'the site reports nothing but the languages missing, once',
  );
});

// 3 -------------------------------------------------------------------------------------------------
test('3. the norm of writing: an H1 of a file of a tab — in every language — is a notice of its interpretation (`org-notice`), one per heading, the product published; a heading in a code block, an H2: nothing', async () => {
  const sim = makeSim({
    alpha: repo({
      '9_Assets/manual/overview.en.md': md('# Big title\n\nText.\n\n```\n# not a heading\n```\n\n## Section\n\nSecond\n======\n'),
      '9_Assets/manual/overview.fr.md': md('# Titre\n'),
      '9_Assets/manual/usage.en.md': '---\ntitle: no blank line after\n---\n## Usage\n',
    }),
  });
  const { products, problems } = await read(sim);
  assert.deepEqual(products.map((p) => p.slug), ['alpha'], 'the product is published');
  assert.deepEqual(problems.map((p) => [p.kind, p.severity, p.repo, p.file, p.message]), [
    ['org-notice', 'notice', 'alpha', '9_Assets/manual/overview.en.md', 'repository alpha, 9_Assets/manual/overview.en.md: a level-1 heading (# Big title) — the sections of a manual start at ##'],
    ['org-notice', 'notice', 'alpha', '9_Assets/manual/overview.en.md', 'repository alpha, 9_Assets/manual/overview.en.md: a level-1 heading (# Second) — the sections of a manual start at ##'],
    ['org-notice', 'notice', 'alpha', '9_Assets/manual/overview.fr.md', 'repository alpha, 9_Assets/manual/overview.fr.md: a level-1 heading (# Titre) — the sections of a manual start at ##'],
    ['org-notice', 'notice', 'alpha', null, languages('alpha', `no French: tab \`usage\`; ${SHEET_ONCE}`)],
  ], 'one notice per H1 of every file of a tab (ATX and setext), the French one\'s too; none for the code block or the H2; last, the languages the product misses');
  const LANGUAGES = { fields: Object.keys(CONFIG.sheetFields), tabs: TABS };
  assert.deepEqual([...manualProblems(products[0]), ...languageProblems(products[0], LANGUAGES)], problems.map(({ kind, file, field, message }) => ({ kind, release: null, file, field, message })), 'the same problems, the site’s own functions');
  assert.doesNotMatch(manualFileIn(products[0].manual, 'usage').markdown, /title: no blank line/, 'the engine delivers it without its front matter');
});

// 4 -------------------------------------------------------------------------------------------------
test('4. the images: those a file of a tab shows — in every language — that the engine delivered — PNG / JPEG / WebP / AVIF under 9_Assets/ — are re-encoded as WebP under 600 KB, never wider than 1600 px, and served under a name that changes with them; those the engine did not deliver are not served, the product published', async () => {
  assert.ok(HEAVY.length > 600 * 1024, `the source image weighs ${HEAVY.length} bytes, over 600 KB`);
  const body = [
    '![heavy](images/heavy.png)',
    '![again](./images/heavy.png)',
    '![small](../small.jpg)',
    '![missing](images/missing.png)',
    '![outside](../../1_Board/view.png)',
    '![svg](images/logo.svg)',
  ].join('\n\n');
  const sim = makeSim({
    alpha: repo({
      '9_Assets/manual/assembly.en.md': md(body),
      '9_Assets/manual/assembly.fr.md': md('![only in French](images/fr.png)'),
      '9_Assets/manual/images/heavy.png': HEAVY,
      '9_Assets/manual/images/fr.png': PNG,
      '9_Assets/small.jpg': SMALL,
      '9_Assets/manual/images/logo.svg': '<svg/>',
      '1_Board/view.png': PNG,
    }),
  });
  const { products, problems } = await read(sim);
  assert.deepEqual(kindByRepo(problems, 'product-skipped'), []);
  const [p] = products;
  assert.deepEqual(p.manual.images.map((i) => i.source).sort(), ['9_Assets/manual/images/fr.png', '9_Assets/manual/images/heavy.png', '9_Assets/small.jpg'], 'the engine delivers what every file shows');
  const served = manualImages(p);
  assert.deepEqual(served.map((i) => i.source).sort(), ['9_Assets/manual/images/fr.png', '9_Assets/manual/images/heavy.png', '9_Assets/small.jpg'], 'the site serves what every file of a tab shows: the heavy one once, the small one, the French file’s');
  for (const image of served) {
    assert.match(image.name, /^[0-9a-f]{16}\.webp$/);
    assert.equal(image.name, manualImageName(image.sha256), 'named after its original');
    assert.equal(manualImageUrlPath('alpha', image), `/alpha/manual/${image.name}`);
    const original = p.manualFiles.get(image.file);
    const bytes = await encodeManualImage(original, image.source);
    const meta = await sharp(bytes).metadata();
    assert.equal(meta.format, 'webp', `${image.source}: a WebP`);
    assert.ok(bytes.length <= MANUAL_IMAGE_MAX_BYTES && bytes.length < 600 * 1024, `${image.source}: ${bytes.length} bytes`);
    assert.ok(meta.width <= MANUAL_IMAGE_WIDTH, `${image.source}: ${meta.width} px wide`);
    assert.ok(!bytes.equals(original), 'never the original');
  }
  const heavy = await sharp(await encodeManualImage(HEAVY, 'heavy')).metadata();
  assert.equal(heavy.width, MANUAL_IMAGE_WIDTH, 'a wider image is narrowed to 1600 px');
  const small = await sharp(await encodeManualImage(SMALL, 'small')).metadata();
  assert.deepEqual([small.width, small.height], [40, 30], 'a smaller one is never enlarged');
  // What the engine did not deliver is reported by it — never served.
  assert.deepEqual(kindByRepo(problems, ...MANUAL_KINDS).flatMap((r) => r.problems).length, 3, 'the missing image, the one outside 9_Assets/, the SVG');
  assert.ok(!served.some((i) => /missing|view|logo/.test(i.source)));
});

// 5 -------------------------------------------------------------------------------------------------
test('5. the blocks of a manual: every file of a tab, in every language, in the order Overview, Example, Assembly, Setup, Usage; none without a file — something to install makes no Setup block (the page shows no Install block, ticket #49)', async () => {
  const install = { tag: 'v1', publishedAt: '2026-10-01T00:00:00Z', esp: null, downloads: [], bench: null };
  const f = (id, lang = 'en') => ({ lang, file: `9_Assets/manual/${id}.${lang}.md`, markdown: `## ${id}`, images: [] });
  const manual = (...tabs) => ({ tabs: tabs.map(([id, ...langs]) => ({ id, files: (langs.length ? langs : ['en']).map((l) => f(id, l)) })), images: [] });
  assert.equal(manualTabs({ manual: null, install }), null, 'no manual: no blocks');
  assert.equal(manualTabs({ manual: { tabs: [], images: [] }, install }), null);
  assert.deepEqual(manualTabs({ manual: manual(['usage', 'de']), install }), [{ id: 'usage', files: [{ lang: 'de', file: '9_Assets/manual/usage.de.md' }] }], 'a file in any language: its block');
  assert.deepEqual(manualTabs({ manual: manual(['usage'], ['overview', 'fr']), install: null }), [
    { id: 'overview', files: [{ lang: 'fr', file: '9_Assets/manual/overview.fr.md' }] },
    { id: 'usage', files: [{ lang: 'en', file: '9_Assets/manual/usage.en.md' }] },
  ]);
  assert.deepEqual(manualTabs({ manual: manual(['usage'], ['overview', 'fr', 'en']), install }).map((x) => [x.id, x.files]), [
    ['overview', [{ lang: 'fr', file: '9_Assets/manual/overview.fr.md' }, { lang: 'en', file: '9_Assets/manual/overview.en.md' }]],
    ['usage', [{ lang: 'en', file: '9_Assets/manual/usage.en.md' }]],
  ], 'every language of a tab, in the engine\'s order; a manual without setup and something to install: no Setup block');
  assert.deepEqual(manualTabs({ manual: manual(['setup', 'fr'], ['assembly']), install }).map((x) => [x.id, x.files.map((g) => g.lang)]), [
    ['assembly', ['en']],
    ['setup', ['fr']],
  ]);
  const titles = Object.fromEntries(manualContentOf(siteContent(ROOT)).tabs.map((t) => [t.id, t.title]));
  assert.deepEqual(titles, { overview: 'Overview', example: 'Example', assembly: 'Assembly', setup: 'Setup', usage: 'Usage' }, 'the titles are the site’s (content/site.yml)');
  assert.deepEqual(Object.keys(titles), TABS, 'in the order of the vocabulary');
  assert.throws(() => manualContentOf({ product: { manual: { label: 'x', tabs: { overview: 'O' } } } }), /`product\.manual\.tabs` must be a non-empty list/, 'the map of ticket #111 is not a vocabulary');
  assert.throws(() => manualContentOf({ product: { manual: { label: 'x', tabs: [{ id: 'setup', holds: 'h' }] } } }), /`product\.manual\.tabs\[0\]\.title` missing/);
  // The order is the vocabulary's: given another one, the blocks follow it.
  assert.deepEqual(manualTabs({ manual: manual(['usage'], ['overview'], ['setup']), install }, ['usage', 'setup', 'overview']).map((x) => x.id), ['usage', 'setup', 'overview']);
});

// 6 -------------------------------------------------------------------------------------------------
test('6. the report, through the real chain (readAndSnapshot, loadBuiltCatalog, catalogReport): per product the tabs the engine read and their languages, each manual problem a warning of its own naming the repository and the file — the engine’s and the site’s; the original image bytes beside the snapshot, never in it', async () => {
  const sim = makeSim(
    {
      echo: repo({
        '9_Assets/manual/overview.en.md': md('# Title\n\n![x](gone.png)\n\n![y](img.jpg)'),
        '9_Assets/manual/usage.fr.md': md('## Utilisation'),
        '9_Assets/manual/img.jpg': SMALL,
      }),
      foxtrot: repo({ '9_Assets/manual/usage.en.md': md('## Usage') }),
      golf: repo(),
    },
    { foxtrot: [{ ...rel('v1', '2026-09-01T00:00:00Z'), files: { 'gizmo_1.0.0_stm32f411.hex': 'hex' } }] },
  );
  const { root, config } = simRoot();
  await readAndSnapshot({ root, env: { ZURP_CATALOG: 'simulator' }, config, backend: simulatorBackend(sim, { org }) });
  const snapshotFile = join(root, '.zurp-catalog', 'remote.json');
  const report = catalogReport(await loadBuiltCatalog({ snapshotFile, root, config }));
  const line = (slug) => report.lines.find((l) => l.startsWith(`  ${slug} `));
  assert.match(line('echo'), /  manual overview en, usage fr  no release artifact$/);
  assert.match(line('foxtrot'), /  manual usage en  artifacts v1: published gizmo_1\.0\.0_stm32f411\.hex$/);
  assert.match(line('golf'), /  no manual  no release artifact$/);
  assert.match(report.lines[0], / 2 with a manual, 1 manual problem\(s\), .* 4 notice\(s\) of the organisation$/);
  assert.deepEqual(report.warnings, [
    'notice of the organisation — repository echo, 9_Assets/manual/overview.en.md: a level-1 heading (# Title) — the sections of a manual start at ##',
    `notice of the organisation — ${languages('echo', `no French: tab \`overview\`; no English: tab \`usage\`; ${SHEET_ONCE}`)}`,
    `notice of the organisation — ${languages('foxtrot', `no French: tab \`usage\`; ${SHEET_ONCE}`)}`,
    `notice of the organisation — ${languages('golf', SHEET_ONCE)}`,
    'manual problem (product published) — repository echo, 9_Assets/manual/overview.en.md: image "gone.png" (9_Assets/manual/gone.png) does not exist in the repository — not shown',
  ]);
  assert.match(report.markdown, /### Manual problems \(the product is published\)\n\n- repository echo, 9_Assets\/manual\/overview\.en\.md: image "gone\.png"/);
  assert.match(report.markdown, /### Notices of the organisation\n\n- repository echo, 9_Assets\/manual\/overview\.en\.md: a level-1 heading/);

  const snapshot = JSON.parse(readFileSync(snapshotFile, 'utf8'));
  const echo = snapshot.products.find((p) => p.slug === 'echo');
  assert.equal(echo.manual.images.length, 1);
  assert.ok(!('manualFiles' in echo), 'no image bytes in the snapshot');
  const kept = readdirSync(join(root, '.zurp-catalog', 'manual'));
  assert.deepEqual(kept, [echo.manual.images[0].file], 'the original bytes, named after their SHA-256, beside the snapshot');
  assert.ok(readFileSync(manualFile(root, kept[0])).equals(SMALL), 'byte for byte the original');
  assert.equal(statSync(join(root, '.zurp-catalog', 'manual', kept[0])).size, echo.manual.images[0].size);
  rmSync(root, { recursive: true, force: true });
});

// 7 -------------------------------------------------------------------------------------------------
test('7. the simulator: Basilisk’s demo manual (an absent tab, two tabs in two languages, a tab in .fr only, an image over 600 KB, a missing image, an H1, three files outside the vocabulary, a link to no heading, the languages it misses — the eight problems of its README), Cyclops’s without setup but with an install — no Setup block —, Chimera’s five tabs; Kaiju and Maelstrom without a manual', async () => {
  const { root, config } = simRoot();
  await readAndSnapshot({ root, env: { ZURP_CATALOG: 'simulator' }, config });
  const catalog = await loadBuiltCatalog({ snapshotFile: join(root, '.zurp-catalog', 'remote.json'), root, config });
  const by = bySlug(catalog.products);
  // The install of a product is the site's interpretation of its artifacts: present or not.
  const installs = (slug) => (by[slug].artifacts?.files ?? []).some((f) => f.published);
  const withInstall = (slug) => ({ ...by[slug], install: installs(slug) });
  assert.deepEqual(manualTabs(withInstall('basilisk')).map((t) => [t.id, t.files.map((f) => f.lang)]), [
    ['overview', ['en', 'fr']],
    ['example', ['en', 'fr']],
    ['setup', ['fr']],
    ['usage', ['en']],
  ], 'no Assembly; Overview and Example in two languages; Setup in .fr only');
  const served = manualImages(by.basilisk);
  assert.equal(served.length, 1);
  const source = statSync(join(SIM, 'repos', 'basilisk', served[0].source)).size;
  assert.ok(source > 600 * 1024, `Basilisk’s image source weighs ${source} bytes, over 600 KB`);
  assert.ok((await encodeManualImage(readFileSync(manualFile(root, served[0].file)), served[0].source)).length < 600 * 1024, 'served under 600 KB');
  // The eight problems the README of the simulator describes (catalog-simulator/README.md): three of
  // the engine (Overview.md, not named <name>.<lang>.md, and the two images), five notices of the
  // site's interpretation (api.en.md and notes.en.md, names outside the vocabulary, the H1, the link
  // to no heading, and the languages it misses) — no more, no fewer; of the other products, the languages alone.
  const basilisk = catalog.problems.filter((p) => p.repo === 'basilisk');
  const outside = ['Overview.md', 'api.en.md', 'notes.en.md'];
  assert.deepEqual(basilisk.map((p) => [p.kind, p.file]), [
    ['org-notice', '9_Assets/manual/api.en.md'],
    ['org-notice', '9_Assets/manual/notes.en.md'],
    ['org-notice', '9_Assets/manual/usage.en.md'],
    ['org-notice', '9_Assets/manual/usage.en.md'],
    ['org-notice', null],
    ['manual-left-out', '9_Assets/manual/Overview.md'],
    ['manual-left-out', '9_Assets/manual/usage.en.md'],
    ['manual-left-out', '9_Assets/manual/usage.en.md'],
  ]);
  const messages = basilisk.map((p) => p.message);
  assert.deepEqual(messages.slice(0, 2), ['api.en.md', 'notes.en.md'].map((f) => notATab('basilisk', f)), 'one notice of the site per file of a name outside the vocabulary');
  assert.match(messages[2], /^repository basilisk, 9_Assets\/manual\/usage\.en\.md: a level-1 heading \(# Usage\)/);
  assert.equal(messages[3], nowhere('basilisk', 'usage.en.md', '#calibration'));
  assert.equal(messages[4], languages('basilisk', 'no English: tab `setup`; no French: tab `usage`'));
  assert.deepEqual(messages[5], unknown('basilisk', 'Overview.md'), 'one problem of the engine per .md not named <name>.<lang>.md, and no other');
  assert.match(messages[6], /^repository basilisk, 9_Assets\/manual\/usage\.en\.md: image "images\/missing-top-view\.png" .* does not exist/);
  assert.match(messages[7], /^repository basilisk, 9_Assets\/manual\/usage\.en\.md: image ".*" is not under 9_Assets\//);
  const elsewhere = catalog.problems.filter((p) => p.repo !== 'basilisk' && [...MANUAL_KINDS, 'org-notice'].includes(p.kind));
  const DATA_ONCE = `${SHEET_ONCE}, field \`measurements\``;
  assert.deepEqual(Object.fromEntries(elsewhere.map((p) => [p.repo, p.message])), {
    ...Object.fromEntries(['berserker', 'golem', 'kaiju', 'kraken', 'maelstrom', 'sphinx', 'unicorn', 'wraith'].map((r) => [r, languages(r, SHEET_ONCE)])),
    chimera: languages('chimera', `no French: tab \`overview\`, tab \`example\`, tab \`assembly\`, tab \`setup\`, tab \`usage\`; ${DATA_ONCE}, field \`fileStatus\``),
    cyclops: languages('cyclops', `no French: tab \`overview\`, tab \`usage\`; ${SHEET_ONCE}`),
    gremlin: languages('gremlin', `${DATA_ONCE}, field \`fileStatus\``),
    mirage: languages('mirage', DATA_ONCE),
  }, 'elsewhere, the languages missing alone — none of Wyvern, which writes no field of the organisation nor a manual');
  assert.equal(elsewhere.length, 12, 'one notice per product');
  const report = catalogReport(catalog);
  for (const [f, line] of [
    ['Overview.md', /^  manual problem \(product published\) — repository basilisk, .* not published$/],
    ['api.en.md', /^  notice of the organisation — repository basilisk, .* — not published$/],
    ['notes.en.md', /^  notice of the organisation — repository basilisk, .* — not published$/],
  ]) {
    const lines = report.lines.filter((l) => l.includes(`9_Assets/manual/${f}:`));
    assert.equal(lines.length, 1, `${f}: one line of the report`);
    assert.match(lines[0], line, f);
  }
  assert.ok(!report.lines.some((l) => /wiring-diagram|drafts/.test(l)), 'the image and the sub-folder are not reported');
  for (const f of ['api.en.md', 'Overview.md', 'notes.en.md', 'drafts/assembly.en.md']) {
    assert.ok(readFileSync(join(SIM, 'repos', 'basilisk', '9_Assets', 'manual', f), 'utf8').includes(UNPUBLISHED_MARKER), `${f} carries the marker check-dist looks for`);
  }
  assert.ok(existsSync(join(SIM, 'repos', 'basilisk', '9_Assets', 'manual', 'wiring-diagram.png')));
  // api.en.md and notes.en.md are delivered by the engine: none of them is a file the site shows, nor serves an image of.
  assert.deepEqual(by.basilisk.manual.tabs.filter((t) => t.files.some((x) => x.markdown.includes(UNPUBLISHED_MARKER))).map((t) => t.id), ['api', 'notes'], 'delivered by the engine');
  assert.ok(!TABS.some((id) => manualFilesOf(by.basilisk.manual, id).some((f) => f.markdown.includes(UNPUBLISHED_MARKER))), 'none of them published');
  assert.ok(!by.basilisk.manual.images.some((i) => /wiring-diagram/.test(i.source)), 'the image no file shows is not delivered');
  assert.ok(installs('basilisk'), 'Basilisk installs something');
  assert.ok(installs('cyclops'), 'Cyclops installs something');
  assert.deepEqual(manualTabs(withInstall('cyclops')).map((t) => [t.id, t.files.map((f) => f.lang)]), [
    ['overview', ['en']],
    ['usage', ['en']],
  ], 'no setup.*.md: no Setup block, whatever it installs');
  assert.deepEqual(manualTabs(by.chimera).map((t) => [t.id, t.files.map((f) => f.lang)]), [
    ['overview', ['en']],
    ['example', ['en']],
    ['assembly', ['en']],
    ['setup', ['en']],
    ['usage', ['en']],
  ], 'Chimera writes the five tabs');
  for (const slug of ['kaiju', 'maelstrom']) assert.equal(by[slug].manual, null, `${slug}: no manual, its page unchanged`);
  assert.ok(installs('maelstrom'), 'Maelstrom: no manual, something to install');
  rmSync(root, { recursive: true, force: true });
});

// 8 -------------------------------------------------------------------------------------------------
test('8. the guard of dist/ (scripts/check-manual.mjs): manual/ holds exactly the images the site serves, each a WebP, never the original, none without a manual; no original anywhere in dist/; no file of dist/ holds the marker of the files not published', async () => {
  const distDir = mkdtempSync(join(tmpdir(), 'zurp-dist-'));
  const sha256 = createHash('sha256').update(SMALL).digest('hex');
  const image = { source: '9_Assets/manual/a.jpg', file: `${sha256}.jpg`, size: SMALL.length, sha256, width: 40, height: 30 };
  const product = {
    slug: 'gizmo',
    install: null,
    manual: { tabs: [{ id: 'overview', files: [{ lang: 'en', file: '9_Assets/manual/overview.en.md', markdown: '![a](a.jpg)', images: [{ src: 'a.jpg', target: image.source }] }] }], images: [image] },
  };
  const name = manualImageName(sha256);
  const served = join(distDir, 'gizmo', 'manual', name);
  mkdirSync(dirname(served), { recursive: true });
  writeFileSync(served, await encodeManualImage(SMALL, image.source));
  assert.deepEqual(manualDirProblems(distDir, product), []);
  writeFileSync(served, SMALL);
  assert.match(manualDirProblems(distDir, product).join('\n'), /is the original of 9_Assets\/manual\/a\.jpg, served as is/);
  writeFileSync(served, 'not an image');
  assert.match(manualDirProblems(distDir, product).join('\n'), /is not a WebP image/);
  writeFileSync(served, await encodeManualImage(SMALL, image.source));
  writeFileSync(join(distDir, 'gizmo', 'manual', 'stale.webp'), 'x');
  assert.match(manualDirProblems(distDir, product).join('\n'), /dist\/gizmo\/manual\/stale\.webp: not an image of the manual of gizmo in the catalog/);
  rmSync(join(distDir, 'gizmo', 'manual', 'stale.webp'));
  rmSync(served);
  assert.match(manualDirProblems(distDir, product).join('\n'), /is missing \(9_Assets\/manual\/a\.jpg\)/);
  // An image only a file the site does not show shows — a name that is no tab —: not served, no
  // folder for it. A file in another language is the site's (ticket #57): its image is served.
  const unshown = { ...product, manual: { ...product.manual, tabs: [{ id: 'api', files: [product.manual.tabs[0].files[0]] }] } };
  const german = { ...product, manual: { ...product.manual, tabs: [{ id: 'overview', files: [{ ...product.manual.tabs[0].files[0], lang: 'de' }] }] } };
  assert.match(manualDirProblems(distDir, german).join('\n'), /is missing \(9_Assets\/manual\/a\.jpg\)/, 'a German file\'s image: served, so missing here');
  rmSync(join(distDir, 'gizmo', 'manual'), { recursive: true });
  assert.deepEqual(manualDirProblems(distDir, unshown), []);
  // Without a manual: no folder.
  mkdirSync(join(distDir, 'gizmo', 'manual'), { recursive: true });
  const plain = { slug: 'gizmo', install: null, manual: null };
  assert.match(manualDirProblems(distDir, plain).join('\n'), /exists, the catalog holds no image/);
  // No original anywhere in dist/ (Astro copies an imported image's original unless it goes through its pipeline).
  const astro = join(distDir, '_astro', 'a.Xyz.jpg');
  mkdirSync(dirname(astro), { recursive: true });
  writeFileSync(astro, SMALL);
  const files = [{ rel: '_astro/a.Xyz.jpg', abs: astro }];
  assert.deepEqual(manualOriginalProblems(files, product), ['dist/_astro/a.Xyz.jpg is the original of 9_Assets/manual/a.jpg (manual of gizmo), served as is: the site serves its re-encodings only']);
  writeFileSync(astro, await encodeManualImage(SMALL, image.source));
  assert.deepEqual(manualOriginalProblems(files, product), []);
  // Ticket #119: the marker of the simulator's files that must not be published, in no file of dist/.
  const page1 = join(distDir, 'gizmo', 'index.html');
  writeFileSync(page1, '<p>clean</p>');
  const listed = [{ rel: 'gizmo/index.html', abs: page1 }];
  assert.deepEqual(unpublishedProblems(listed), []);
  writeFileSync(page1, `<p>${UNPUBLISHED_MARKER}</p>`);
  assert.deepEqual(unpublishedProblems(listed), [`dist/gizmo/index.html holds ${UNPUBLISHED_MARKER}: a file of a manual outside the vocabulary, or in a sub-folder of manual/, is published`]);
  rmSync(distDir, { recursive: true, force: true });
});

// 10 ------------------------------------------------------------------------------------------------
/**
 * A root holding content/ and zurp-o-matic.yml with `edit` applied to the parsed content/site.yml and
 * `editConfig` to the parsed zurp-o-matic.yml (comments dropped: a test copy), its simulator the
 * repository's; the site's interpretation where the configuration names it: the real one.
 */
function rootWithSite(edit, editConfig = () => {}) {
  const root = mkdtempSync(join(tmpdir(), 'zurp-root-'));
  cpSync(join(ROOT, 'content'), join(root, 'content'), { recursive: true });
  const file = join(root, 'content', 'site.yml');
  const site = yaml.load(readFileSync(file, 'utf8'));
  edit(site);
  writeFileSync(file, yaml.dump(site));
  const engine = yaml.load(readFileSync(join(ROOT, 'zurp-o-matic.yml'), 'utf8'));
  editConfig(engine);
  writeFileSync(join(root, 'zurp-o-matic.yml'), yaml.dump(engine));
  symlinkSync(join(ROOT, 'src'), join(root, 'src'));
  return root;
}

test('10. the vocabulary is data — its ids in zurp-o-matic.yml for the README kit, its titles in content/site.yml for the site: the four tabs of ticket #111 and Example after Overview (ticket #220); a tab added or the order changed there is taken, ordered and titled with no code change', async () => {
  const { tabs } = manualContent(ROOT);
  assert.deepEqual(tabs.map((t) => [t.id, t.title]), [['overview', 'Overview'], ['example', 'Example'], ['assembly', 'Assembly'], ['setup', 'Setup'], ['usage', 'Usage']], 'the ids, the titles of the English site, in their order');
  assert.deepEqual(CONFIG.vocabulary.manualTabs, tabs.map((t) => t.id), 'the same ids on both sides');
  for (const t of tabs) assert.ok(t.holds.length > 0, `${t.id}: what it holds, for the guide`);
  assert.equal(manualContent(ROOT).aboutTab, 'overview', 'Overview replaces « About », as since ticket #111 — said by the vocabulary');
  assert.equal(manualContentOf(siteContent(ROOT)).aboutTab, 'overview');

  const files = {
    '9_Assets/manual/overview.en.md': md('## Overview'),
    '9_Assets/manual/api.en.md': md('## API\n\nSee the [usage](usage.en.md).'),
    '9_Assets/manual/usage.en.md': md('## Usage'),
  };
  const sim = makeSim({ alpha: repo(files) });
  // The vocabulary of the site: api.en.md is delivered by the engine, no tab of the site, and reported by it.
  const before = await read(sim);
  assert.deepEqual(before.products[0].manual.tabs.map((t) => t.id), ['api', 'overview', 'usage'], 'the engine delivers every name');
  assert.deepEqual(manualTabs(before.products[0]).map((t) => t.id), ['overview', 'usage'], 'the tabs of the site');
  assert.deepEqual(kindByRepo(before.problems, ...MANUAL_KINDS), [], 'nothing reported by the engine');
  assert.deepEqual(kindByRepo(before.problems, 'org-notice').flatMap((r) => r.problems), [notATab('alpha', 'api.en.md'), languages('alpha', `no French: tab \`overview\`, tab \`usage\`; ${SHEET_ONCE}`)], 'the site\'s notices: api, no tab of its own, is not said to miss a language');

  // The agency adds `api` (between setup and usage) and moves usage first: an edit of the vocabulary
  // only — its ids in zurp-o-matic.yml (the engine reads them), its title in site.yml (the site's).
  const reorder = (list, added) => {
    const usage = list.pop();
    list.push(added);
    list.unshift(usage);
  };
  const root = rootWithSite(
    (site) => reorder(site.product.manual.tabs, { id: 'api', title: 'API', holds: 'l’interface de programmation' }),
    (engine) => reorder(engine.vocabulary.manualTabs, 'api'),
  );
  const ids = manualTabIds(root);
  assert.deepEqual(ids, ['usage', 'overview', 'example', 'assembly', 'setup', 'api']);
  assert.deepEqual(readConfig(root).vocabulary.manualTabs, ids, 'the same vocabulary on both sides');
  const { snapshot } = await readAndSnapshot({ root, env: { ZURP_CATALOG: 'simulator' }, backend: simulatorBackend(sim, { org }) });
  const [p] = snapshot.products;
  assert.deepEqual(p.manual.tabs.map((t) => t.id), ['api', 'overview', 'usage'], 'the engine delivers the same names, in the order of their files');
  assert.deepEqual(kindByRepo(snapshot.problems, ...MANUAL_KINDS), [], 'nothing reported by the engine');
  assert.deepEqual(manualProblems(p, ids), [], 'nothing reported by the site any more: api is a tab of its vocabulary');
  assert.deepEqual(manualTabs(p, ids).map((t) => t.id), ['usage', 'overview', 'api']);
  assert.equal(manualContentOf(yaml.load(readFileSync(join(root, 'content', 'site.yml'), 'utf8'))).tabs.find((t) => t.id === 'api').title, 'API', 'its title, from the vocabulary');
  rmSync(root, { recursive: true, force: true });
});

// 11 ------------------------------------------------------------------------------------------------
test('11. a malformed vocabulary is the site’s fault: it fails, naming the key — content/site.yml for the site, zurp-o-matic.yml for the engine', async () => {
  const site = (tabs, label = 'x') => ({ product: { manual: { label, tabs } } });
  const ok = (id) => ({ id, title: id.toUpperCase(), holds: 'h' });
  assert.deepEqual(manualContentOf(site([ok('setup')])).tabs, [{ id: 'setup', title: 'SETUP', holds: 'h' }], 'one tab is enough');
  assert.deepEqual(manualContentOf(site([ok('overview'), ok('usage')])).tabs.map((t) => t.id), ['overview', 'usage'], 'without setup: the page holds no Install block for it to hold (ticket #49)');
  assert.deepEqual(manualContentOf(site([ok('install')])).tabs.map((t) => t.id), ['install'], '#install is no anchor of the page any more');
  assert.deepEqual([...MANUAL_RESERVED_IDS], Object.values(ANCHORS), 'the reserved ids are the anchors of the sections of the sheet');
  for (const [tabs, error] of [
    [[{ id: 'setup', holds: 'h' }, ok('usage')], /`product\.manual\.tabs\[0\]\.title` missing/],
    [[ok('setup'), { id: 'usage', title: '  ', holds: 'h' }], /`product\.manual\.tabs\[1\]\.title` missing/],
    [[ok('setup'), { id: 'usage', title: 'U' }], /`product\.manual\.tabs\[1\]\.holds` missing/],
    [[ok('setup'), ok('setup')], /`product\.manual\.tabs\[1\]\.id` "setup" is listed twice/],
    [[ok('setup'), ok('Usage')], /`product\.manual\.tabs\[1\]\.id` "Usage" is not an id/],
    [[ok('setup'), ok('a.b')], /is not an id/],
    [[ok('setup'), { title: 'T', holds: 'h' }], /`product\.manual\.tabs\[1\]\.id` null is not an id/],
    [[ok('setup'), ok('status')], /`product\.manual\.tabs\[1\]\.id` "status" is reserved \(an anchor of the product page\)/],
    [[ok('measurements'), ok('setup')], /"measurements" is reserved/],
    [[ok('setup'), ok('conditions')], /"conditions" is reserved/],
    [[], /must be a non-empty list/],
    [{ setup: 'Setup' }, /must be a non-empty list/],
    [['setup'], /`product\.manual\.tabs\[0\]` is not \{ id, title, holds \}/],
    [[ok('setup'), { ...ok('usage'), replacesAbout: 'yes' }], /`product\.manual\.tabs\[1\]\.replacesAbout` is not true or false/],
    [[{ ...ok('setup'), replacesAbout: true }, { ...ok('usage'), replacesAbout: true }], /`replacesAbout` on more than one tab/],
  ]) {
    assert.throws(() => manualContentOf(site(tabs)), error, JSON.stringify(tabs));
  }
  assert.throws(() => manualContentOf(site([ok('setup')], '')), /`product\.manual\.label` missing/);
  assert.equal(manualContentOf(site([ok('setup')])).aboutTab, null, 'no tab replaces « About »: it stays');
  assert.equal(manualContentOf(site([ok('setup'), { ...ok('usage'), replacesAbout: true }])).aboutTab, 'usage');
  // Through the files of a site: a malformed content/site.yml written in a root is refused by every
  // read of it — the vocabulary (manualContent, manualTabIds), the texts of the tabs —, the file and
  // the key named.
  for (const [edit, error] of [
    [(s) => delete s.product.manual.tabs[1].title, /content\/site\.yml: `product\.manual\.tabs\[1\]\.title` missing/],
    [(s) => (s.product.manual.tabs[0].id = 'status'), /content\/site\.yml: `product\.manual\.tabs\[0\]\.id` "status" is reserved/],
  ]) {
    const root = rootWithSite(edit);
    assert.throws(() => manualContent(root), error, String(edit));
    assert.throws(() => manualTabIds(root), error, String(edit));
    assert.throws(() => manualContentOf(siteContent(root)), error, String(edit));
    rmSync(root, { recursive: true, force: true });
  }
  // Through the chain of the build: the read of the catalog fails on the engine's vocabulary
  // (zurp-o-matic.yml), its key named — an Install tab, which is the site's rule and no key of the
  // engine, a tab listed twice.
  const sim = makeSim({ alpha: repo() });
  for (const [editConfig, error] of [
    [(c) => (c.vocabulary.installTab = 'setup'), /zurp-o-matic\.yml: `vocabulary\.installTab`: unknown key \(expected one of: sections, statuses, manualTabs\)/],
    [(c) => c.vocabulary.manualTabs.push('usage'), /zurp-o-matic\.yml: `vocabulary\.manualTabs\[5\]`: "usage" is listed twice/],
  ]) {
    const root = rootWithSite(() => {}, editConfig);
    await assert.rejects(readAndSnapshot({ root, env: { ZURP_CATALOG: 'simulator' }, backend: simulatorBackend(sim, { org }) }), error);
    rmSync(root, { recursive: true, force: true });
  }
});

// 12 ------------------------------------------------------------------------------------------------
test('12. the schema of the collection (src/content.config.ts → zurp-o-matic/catalog/schema.mjs → manual-schema.mjs) is the engine\'s, open to any name of a file of the manual: the vocabulary of the site is its own, never the schema\'s', () => {
  const source = readFileSync(join(ROOT, 'src', 'content.config.ts'), 'utf8');
  assert.match(source, /import \{ collectionSchema \} from '\.\.\/zurp-o-matic\/catalog\/schema\.mjs';/);
  assert.match(source, /\n {2}schema: \(\{ image \}\) => collectionSchema\(zurpConfig, image\(\)\)\.omit\(\{ icon: true \}\),\n/, 'the collection’s schema is the engine’s, but for the icon (src/content.config.ts says why)');
  const manual = (id, lang = 'en') => ({ tabs: [{ id, files: [{ lang, file: `9_Assets/manual/${id}.${lang}.md`, markdown: 'x', images: [] }] }], images: [] });
  assert.deepEqual(CONFIG.vocabulary.manualTabs, TABS, 'the vocabulary of zurp-o-matic.yml is the one of content/site.yml');
  const product = productSchema(CONFIG).shape.manual;
  for (const schema of [manualSchema(z), product]) {
    for (const id of [...TABS, 'api', 'notes', 'Overview', 'install']) assert.ok(schema.safeParse(manual(id)).success, `${id}: accepted, a tab of the site or not`);
    assert.ok(schema.safeParse(null).success, 'no manual');
    for (const id of ['', 'usage.en', 'a/b']) assert.equal(schema.safeParse(manual(id)).success, false, `${JSON.stringify(id)}: refused, no <name> of <name>.<lang>.md`);
  }
});

// 13 ------------------------------------------------------------------------------------------------
test('13. no tab of the vocabulary is named in the code (src/, scripts/): the tabs are data — their order on the page among the sections of the sheet too (`replacesAbout`)', () => {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
  const code = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'scripts'))].filter((f) => /\.(mjs|js|ts|astro)$/.test(f));
  assert.ok(code.length > 20, `${code.length} files of code read`);
  const found = [];
  for (const file of code) {
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      for (const id of TABS) {
        if (!new RegExp(`(['"])${id}\\1`).test(line)) continue;
        found.push(`${file.slice(ROOT.length + 1)}:${i + 1}: ${line.trim()}`);
      }
    });
  }
  assert.deepEqual(found, [], 'a tab named in the code');
});

// 14 ------------------------------------------------------------------------------------------------
test('14. a file the engine delivers under a name that is no tab of the vocabulary (`flash.en.md`, `api.de.md`) is no file of the site: not published, its images not served, reported by the site (`org-notice`) naming the repository and the file — its H1 and its language none of the site\'s business; the product published', async () => {
  const sim = makeSim({
    kilo: repo({
      '9_Assets/manual/overview.en.md': md('## Overview\n\n![front](front.jpg)'),
      '9_Assets/manual/flash.en.md': md('# Flash\n\n![board](board.png)\n\n![front](front.jpg)'),
      '9_Assets/manual/api.de.md': md('## API'),
      '9_Assets/manual/board.png': PNG,
      '9_Assets/manual/front.jpg': SMALL,
    }),
  });
  const { products, problems } = await read(sim);
  const [p] = products;
  assert.deepEqual(products.map((x) => x.slug), ['kilo'], 'published');
  assert.deepEqual(p.manual.tabs.map((t) => t.id), ['api', 'flash', 'overview'], 'the engine delivers every name');
  assert.deepEqual(p.manual.images.map((i) => i.source).sort(), ['9_Assets/manual/board.png', '9_Assets/manual/front.jpg'], 'and the images of each');
  // The site: its tabs only, the images of the files it shows only.
  assert.deepEqual(manualTabs(p).map((t) => [t.id, t.files.map((f) => f.lang)]), [['overview', ['en']]]);
  assert.deepEqual(manualImages(p).map((i) => i.source), ['9_Assets/manual/front.jpg'], 'board.png, shown by flash.en.md only, is not served');
  assert.deepEqual(manualImages(p, [...TABS, 'flash']).map((i) => i.source).sort(), ['9_Assets/manual/board.png', '9_Assets/manual/front.jpg'], 'served once flash is a tab of the vocabulary');
  // One notice per file of a name outside the vocabulary — not its language (`org-left-out`), not its H1.
  assert.deepEqual(
    problems.map((x) => [x.kind, x.severity, x.repo, x.file, x.message]),
    [
      ['org-notice', 'notice', 'kilo', '9_Assets/manual/api.de.md', notATab('kilo', 'api.de.md')],
      ['org-notice', 'notice', 'kilo', '9_Assets/manual/flash.en.md', notATab('kilo', 'flash.en.md')],
      ['org-notice', 'notice', 'kilo', null, languages('kilo', `no French: tab \`overview\`; ${SHEET_ONCE}`)],
    ],
  );
  assert.deepEqual(manualProblems(p).map((x) => x.file), ['9_Assets/manual/api.de.md', '9_Assets/manual/flash.en.md'], 'the same function, on the product');
});

// 15 ------------------------------------------------------------------------------------------------
test('15. the rendering of a file of the manual (manualHtml, ticket #49): no front matter, no HTML interpreted, the headings under the block\'s <h2> without a skipped level, the links to a block, to GitHub or as written, the images served or left out, a table in its frame; an image neither delivered nor reported fails', async () => {
  const sim = makeSim({
    lima: repo({
      '9_Assets/manual/overview.en.md': md(
        [
          '# Big',
          '',
          'Text with <b>bold</b> and <script>alert(1)</script>.',
          '',
          '## Section',
          '',
          '#### Deep',
          '',
          'See the [setup](setup.en.md), the [usage in French](usage.fr.md#x), the [API](api.en.md), the [assembly](assembly.en.md), the [schematics](../../1_Board/a%20b.pdf#page=2), the [root](../../..), the [site](https://example.org/x), the [top](#top).',
          '',
          '![front](front.jpg)',
          '',
          '![gone](gone.png)',
          '',
          '| a | b |',
          '|---|---|',
          '| 1 | 2 |',
        ].join('\n'),
      ),
      '9_Assets/manual/setup.en.md': md('## Setup'),
      '9_Assets/manual/usage.fr.md': md('## Utilisation'),
      '9_Assets/manual/api.en.md': md('## API'),
      '9_Assets/manual/front.jpg': SMALL,
    }),
  });
  const { products } = await read(sim);
  const [p] = products;
  assert.equal(p.repo, 'https://github.com/zUrp-Embedded/lima');
  const blocks = manualTabs(p).map((t) => t.id);
  assert.deepEqual(blocks, ['overview', 'setup', 'usage']);
  const html = manualHtml(p, 'overview', blocks);
  // No front matter; no HTML interpreted.
  assert.ok(!html.includes('Date: 2026-10-20') && !html.includes('Status: test'), html);
  assert.ok(html.includes('Text with &lt;b&gt;bold&lt;/b&gt; and &lt;script&gt;alert(1)&lt;/script&gt;.'), html);
  assert.doesNotMatch(html, /<b>|<script/);
  // The headings: # → h3, ## → h4, #### → h5 (one level under the ##, none skipped).
  assert.deepEqual([...html.matchAll(/<(h[1-6]) id="([^"]*)">([^<]*)<\/\1>/g)].map((m) => m.slice(1)), [
    ['h3', 'overview.en.big', 'Big'],
    ['h4', 'overview.en.section', 'Section'],
    ['h5', 'overview.en.deep', 'Deep'],
  ]);
  // The links.
  assert.deepEqual([...html.matchAll(/<a href="([^"]*)">/g)].map((m) => m[1]), [
    '#setup',
    '#usage',
    'https://github.com/zUrp-Embedded/lima/blob/HEAD/9_Assets/manual/api.en.md',
    'https://github.com/zUrp-Embedded/lima/blob/HEAD/9_Assets/manual/assembly.en.md',
    'https://github.com/zUrp-Embedded/lima/blob/HEAD/1_Board/a%20b.pdf#page=2',
    'https://github.com/zUrp-Embedded/lima',
    'https://example.org/x',
  ], 'the link to #top, no heading nor anchor of the page: its text alone');
  assert.ok(html.includes('>site</a>, the top.</p>'), html);
  // The image delivered, at its served path; the one left out by the engine, gone with its paragraph.
  const name = `${createHash('sha256').update(SMALL).digest('hex').slice(0, 16)}.webp`;
  assert.ok(html.includes(`<p><img src="/lima/manual/${name}" alt="front" width="40" height="30" loading="lazy" decoding="async"></p>`), html);
  assert.ok(!html.includes('gone') && !html.includes('<p></p>'), html);
  // A table in its frame, its cells of their class.
  assert.match(html, /<div class="manual-frame" [^>]*>\n<table class="manual-table">\n<thead>\n<tr>\n<th class="manual-cell">a<\/th>/);
  assert.match(html, /<td class="manual-cell">2<\/td>\n<\/tr>\n<\/tbody>\n<\/table>\n<\/div>/);
  // The French file of a block: rendered as written.
  assert.equal(manualHtml(p, 'usage', blocks), '<h3 id="usage.fr.utilisation">Utilisation</h3>\n');
  // An image the engine neither delivered nor reported: the build fails, naming it.
  const unknownImage = { ...p, manual: { ...p.manual, tabs: p.manual.tabs.map((t) => (t.id === 'setup' ? { ...t, files: t.files.map((f) => ({ ...f, markdown: '![x](x.png)' })) } : t)) } };
  assert.throws(() => manualHtml(unknownImage, 'setup', blocks), /manual: lima, 9_Assets\/manual\/setup\.en\.md: the image "x\.png" is neither delivered nor reported by the engine/);
  assert.throws(() => manualHtml(p, 'assembly', blocks), /lima shows no file of the tab "assembly"/);
});

test('15b. no empty link (ticket #223): a link left with neither a text nor an image goes — its image left out, a formatting around nothing, its author\'s own —, its paragraph too when nothing is left in it; a link that says something, or shows an image, keeps its target; the image is still reported', async () => {
  const lines = [
    '[![view](gone.png)](https://example.org/1)',
    'Before [![view](gone.png)](https://example.org/2) after.',
    '[See ![view](gone.png)](https://example.org/3)',
    '[**![view](gone.png)**](https://example.org/4)',
    '[](https://example.org/5)',
    'a [ ](https://example.org/6)b [&#8203;](https://example.org/7)c',
    '[![](front.jpg)](https://example.org/8)',
    '[`x`](https://example.org/9)',
    '[&amp;#8203;](https://example.org/10)',
    '- [![view](gone.png)](setup.en.md) in a list',
    '| a |\n|---|\n| [![view](gone.png)](https://example.org/11) |',
  ];
  const sim = makeSim({ november: repo({ '9_Assets/manual/overview.en.md': md(lines.join('\n\n')), '9_Assets/manual/setup.en.md': md('## Setup'), '9_Assets/manual/front.jpg': SMALL }) });
  const { products: [p], problems } = await read(sim);
  const html = manualHtml(p, 'overview', ['overview', 'setup']);
  assert.deepEqual([...html.matchAll(/<a href="([^"]*)">([\s\S]*?)<\/a>/g)].map((m) => [m[1], m[2].replace(/<img [^>]*>/, 'IMAGE')]), [
    ['https://example.org/3', 'See '],
    ['https://example.org/8', 'IMAGE'],
    ['https://example.org/9', '<code>x</code>'],
    ['https://example.org/10', '&amp;#8203;'],
  ]);
  assert.ok(html.startsWith('<p>Before  after.</p>\n<p><a href="https://example.org/3">See </a></p>\n<p>a  b \u200bc</p>\n<p><a'), html);
  assert.doesNotMatch(html, /<p>\s*<\/p>|<strong>/);
  assert.match(html, /<li> in a list<\/li>/);
  assert.match(html, /<td class="manual-cell"><\/td>/);
  // Reported as before, by the engine.
  assert.ok(problems.some((x) => x.kind === 'manual-left-out' && x.message.includes('gone.png')), JSON.stringify(problems));
});

// 16 ------------------------------------------------------------------------------------------------
// The pages the build wrote (the `## Test` sequence of CLAUDE.md builds first): without dist/, the
// tests below are skipped, saying so. Their catalog is the built one, read with the site's
// interpretation, as scripts/check-dist.mjs reads it.
const DIST = join(ROOT, 'dist');
const builtPages = existsSync(join(DIST, 'basilisk', 'index.html')) && existsSync(join(DIST, 'chimera', 'index.html'));
const page = (slug) => readFileSync(join(DIST, slug, 'index.html'), 'utf8');
/** A built page as a reader of `lang` sees it (scripts/lib/check-languages.mjs): the site's texts in that language. */
const pageIn = (slug, lang) => pageInLanguage(page(slug), lang);
const OPTIONS = { texts: productPageTexts(siteContent(ROOT)), statuses: catalogContent(ROOT).statuses, licences: licenseContent(ROOT) };
/** The options in each language of the site: the guards read a built page in each. */
const OPTIONS_IN = (lang) => pageOptionsIn(ROOT, lang);
const builtCatalog = async () => {
  const { products } = await loadBuiltCatalog({ root: ROOT });
  return Object.fromEntries(products.map((p) => [p.slug, withInterpretation(p, (sha256) => readFileSync(artifactFile(ROOT, sha256)))]));
};
/** The blocks of a page, in its order: [anchor, number, title]. */
const blocksOf = (html) =>
  elementsWith(html, 'data-block', 'block').map((b) => [b.attrs.id ?? null, elementsWith(b.inner, 'data-block', 'number').map((n) => textOf(n.inner)).join(''), textOf(elementsWith(b.inner, 'data-block', 'title')[0]?.inner ?? '')]);
/** The filing tabs of a page: [href, text] (none without a band). */
const tabsOf = (html) => elementsWith(elementsWith(html, 'data-file-tabs')[0]?.inner ?? '', 'data-file-tab').map((a) => [a.attrs.href, textOf(a.inner)]);
/** The text of the manual of the block `id` of a page. */
const manualTextOf = (html, id) => elementsWith(elementsWith(html, 'data-manual-block', id)[0].inner, 'data-manual-text')[0];
const hrefsOf = (inner) => [...inner.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map((m) => m[1]);
const headingsOf = (html) => [...html.matchAll(/<(h[1-6])\b/g)].map((m) => m[1]);

test('16. the built page of Basilisk (dist/): its manual in four blocks, Overview and Example in English and in French — one text per language in a group of the mechanism, English shown without JavaScript —, Setup in French only — marked —, Usage, among the sections of its three data; no front matter, the tag and the <script> of the manual as text, its image served by the site, its links to a block, to GitHub or as written; its headings under the blocks\', one <h1>', { skip: !builtPages && 'no dist/basilisk/index.html: run the build first' }, () => {
  const html = page('basilisk');
  assert.deepEqual(blocksOf(pageIn('basilisk', 'en')), [
    ['overview', '1', 'Overview'],
    ['measurements', '2', 'Measurements'],
    ['example', '3', 'Example'],
    ['setup', '4', 'Setup'],
    ['usage', '5', 'Usage'],
    ['status', '6', 'File status'],
  ]);
  // The French reader: the titles of the vocabulary in French (content/fr/site.yml).
  assert.deepEqual(blocksOf(pageIn('basilisk', 'fr')), [
    ['overview', '1', 'Vue d’ensemble'],
    ['measurements', '2', 'Mesures'],
    ['example', '3', 'Exemple'],
    ['setup', '4', 'Mise en route'],
    ['usage', '5', 'Utilisation'],
    ['status', '6', 'État du dossier'],
  ]);
  assert.deepEqual(tabsOf(pageIn('basilisk', 'en')), [
    ['#overview', 'Overview'],
    ['#measurements', 'Measurements'],
    ['#example', 'Example'],
    ['#setup', 'Setup'],
    ['#usage', 'Usage'],
    ['#status', 'Status'],
  ]);
  assert.deepEqual(tabsOf(pageIn('basilisk', 'fr'))[2], ['#example', 'Exemple'], 'its tab in French');
  const [overview, setup, usage] = ['overview', 'setup', 'usage'].map((id) => manualTextOf(html, id));
  assert.deepEqual([overview, setup, usage].map((t) => t.attrs.lang), ['en', 'fr', 'en'], 'each text in its language');
  // Overview in two languages: a group of the engine's mechanism, a version per file, English shown without JavaScript.
  const overviewBlock = elementsWith(html, 'data-manual-block', 'overview')[0].inner;
  // (Its title is a group too: the site's word in each language of the site.)
  const groups = elementsWith(overviewBlock, 'data-lang-group').filter((g) => g.inner.includes('data-manual-text'));
  assert.equal(groups.length, 1, 'one group of its texts');
  assert.equal(groups[0].attrs['data-lang-group'], 'en fr');
  const versions = elementsWith(groups[0].inner, 'lang').filter((v) => 'data-lang-off' in v.attrs || v.attrs.class === 'lang-version');
  assert.deepEqual(versions.map((v) => [v.attrs.lang, 'data-lang-off' in v.attrs]), [['en', false], ['fr', true]]);
  const texts = elementsWith(overviewBlock, 'data-manual-text');
  assert.deepEqual(texts.map((t) => t.attrs.lang), ['en', 'fr'], 'both files, each in its language');
  assert.match(textOf(texts[1].inner), /Basilisk monte un objectif Sony E/, 'the French file, as written');
  // Example too (ticket #220): each reader reads theirs, under the anchor #example.
  const exampleBlock = elementsWith(html, 'data-manual-block', 'example')[0];
  assert.equal(exampleBlock.attrs.id, 'example');
  assert.deepEqual(elementsWith(exampleBlock.inner, 'data-manual-text').map((t) => t.attrs.lang), ['en', 'fr']);
  for (const [lang, theirs, other] of [['en', /One night with Basilisk/, /Une nuit avec Basilisk/], ['fr', /Une nuit avec Basilisk/, /One night with Basilisk/]]) {
    const read = textOf(elementsWith(pageIn('basilisk', lang), 'data-manual-block', 'example')[0].inner);
    assert.match(read, theirs, lang);
    assert.doesNotMatch(read, other, lang);
  }
  assert.equal(elementsWith(html, 'data-manual-text').length, 6, 'Overview and Example twice, Setup, Usage');
  // The French fall-back, marked — its line in the reader's language —; the English ones not.
  for (const [lang, line] of [['en', 'In French — this page of the manual is not written in English yet.'], ['fr', 'Écrite en français seulement — cette page du manuel n’a pas encore sa version anglaise.']]) {
    const fallbacks = elementsWith(pageIn('basilisk', lang), 'data-manual-fallback');
    assert.deepEqual(fallbacks.map((f) => [f.attrs['data-manual-fallback'], textOf(f.inner)]), [['fr', line]], lang);
  }
  assert.equal(elementsWith(elementsWith(html, 'data-manual-block', 'setup')[0].inner, 'data-manual-fallback').length, 1, 'in the Setup block');
  assert.ok(textOf(setup.inner).startsWith('Avant d\'installer'), textOf(setup.inner));
  // No front matter; the HTML of the manual as text.
  assert.ok(!html.includes('demo manual of the catalog simulator') && !html.includes('manuel de démonstration'), 'no front matter');
  assert.ok(overview.inner.includes('&lt;b&gt;this is not bold&lt;/b&gt;'), 'the tag, escaped');
  assert.ok(overview.inner.includes('&lt;script&gt;document.title = '), 'the <script>, escaped');
  assert.ok(!html.includes('<b>this is not bold') && !/<script>document\.title/.test(html), 'neither interpreted');
  // Its image, served by the site; the two left out by the engine, not shown.
  const images = [...overview.inner.matchAll(/<img\b[^>]*\ssrc="([^"]*)"/g)].map((m) => m[1]);
  assert.equal(images.length, 1);
  assert.match(images[0], /^\/basilisk\/manual\/[0-9a-f]{16}\.webp$/);
  assert.ok(existsSync(join(DIST, images[0])), `${images[0]} is a file of dist/`);
  assert.doesNotMatch(usage.inner, /<img\b/, 'the missing image and the one outside 9_Assets/');
  // The links.
  // The relative `../..` to the repository's root: the repository's URL itself (ticket #120).
  assert.deepEqual(hrefsOf(overview.inner), ['#usage', 'https://github.com/zUrp-Embedded/basilisk/blob/HEAD/1_Board/Basilisk-v1.0b_1-Schematics.pdf', '#overview.en.firmware', '#setup.fr.câblage', 'https://www.pinefeat.co.uk/', 'https://github.com/zUrp-Embedded/basilisk']);
  assert.deepEqual(hrefsOf(texts[1].inner), ['https://github.com/zUrp-Embedded/basilisk', '#overview.fr.firmware'], 'the French file links the root by its URL, as written (ticket #120)');
  assert.deepEqual(hrefsOf(setup.inner), ['#setup.fr.câblage', '#setup.fr.cest-branché-', '#setup.fr.cest-branché--1']);
  assert.deepEqual(hrefsOf(usage.inner), ['#overview', '#setup', '#overview.fr.firmware'], '#calibration, no heading of the file: no link');
  assert.match(textOf(usage.inner), /The calibration has no heading in this file/, 'its text stays');
  // The headings: one <h1>, the product's name; the H1 of usage.en.md an <h3> under its block's <h2>.
  assert.deepEqual(headingsOf(usage.inner), ['h3', 'h4', 'h4']);
  assert.deepEqual(headingsOf(overview.inner), ['h3', 'h3', 'h3']);
  assert.equal(headingsOf(html).filter((h) => h === 'h1').length, 1);
  assert.match(html, /<h1\b[^>]*>Basilisk<\/h1>/);
  assert.ok(!html.includes(UNPUBLISHED_MARKER));
});

// 17 ------------------------------------------------------------------------------------------------
test('17. the order of the blocks (dist/): Chimera\'s page — a manual, measurements and a file status — Overview, Measurements, Example, Assembly, Setup, Usage, File status, numbered 1 to 7, a filing tab each and no other; a page without example.<lang>.md has no Example (Cyclops), a page without a manual unchanged: Gremlin\'s Measurements and File status, Kraken\'s none; every heading of every product page one level at most under the one before it, one <h1>', { skip: !builtPages && 'no dist/chimera/index.html: run the build first' }, async () => {
  const chimera = pageIn('chimera', 'en');
  assert.deepEqual(blocksOf(chimera), [
    ['overview', '1', 'Overview'],
    ['measurements', '2', 'Measurements'],
    ['example', '3', 'Example'],
    ['assembly', '4', 'Assembly'],
    ['setup', '5', 'Setup'],
    ['usage', '6', 'Usage'],
    ['status', '7', 'File status'],
  ]);
  assert.deepEqual(tabsOf(chimera), [
    ['#overview', 'Overview'],
    ['#measurements', 'Measurements'],
    ['#example', 'Example'],
    ['#assembly', 'Assembly'],
    ['#setup', 'Setup'],
    ['#usage', 'Usage'],
    ['#status', 'Status'],
  ]);
  assert.deepEqual(hrefsOf(manualTextOf(chimera, 'overview').inner), ['#setup', '#usage.en.loremipsum', 'https://github.com/zUrp-Embedded/chimera/blob/HEAD/9_Assets/zurp.yml']);
  // Without example.<lang>.md, neither its block nor its tab (ticket #220).
  const cyclops = pageIn('cyclops', 'en');
  assert.deepEqual(blocksOf(cyclops), [
    ['overview', '1', 'Overview'],
    ['usage', '2', 'Usage'],
  ]);
  assert.deepEqual(tabsOf(cyclops), [
    ['#overview', 'Overview'],
    ['#usage', 'Usage'],
  ]);
  assert.doesNotMatch(page('cyclops'), /#example|"example"/);
  // Without a manual, the page is as it was: Gremlin's two sections and their two tabs, Kraken's none.
  const gremlin = pageIn('gremlin', 'en');
  assert.deepEqual(blocksOf(gremlin), [
    ['measurements', '1', 'Measurements'],
    ['status', '2', 'File status'],
  ]);
  assert.deepEqual(tabsOf(gremlin), [
    ['#measurements', 'Measurements'],
    ['#status', 'Status'],
  ]);
  for (const slug of ['gremlin', 'kraken', 'maelstrom']) {
    assert.equal(elementsWith(page(slug), 'data-manual-block').length, 0, `${slug}: no block of a manual`);
    assert.equal(elementsWith(page(slug), 'data-manual-text').length, 0, slug);
  }
  assert.deepEqual(blocksOf(pageIn('kraken', 'en')), []);
  assert.deepEqual(tabsOf(pageIn('kraken', 'en')), []);
  // Every product page: one <h1>, then no heading more than one level under the one before it.
  const catalog = await builtCatalog();
  for (const slug of Object.keys(catalog)) {
    const levels = headingsOf(page(slug)).map((h) => Number(h[1]));
    assert.equal(levels.filter((l) => l === 1).length, 1, `${slug}: one <h1>`);
    levels.slice(levels.indexOf(1)).forEach((l, i, all) => assert.ok(i === 0 || l <= all[i - 1] + 1, `${slug}: h${all[i - 1]} then h${l}`));
  }
  // The model says the same order: the blocks of the manual up to Overview (`replacesAbout`) first.
  assert.deepEqual(productPage(catalog.chimera, OPTIONS).blocks.map((b) => [b.kind, b.id, b.n]), [
    ['manual', 'overview', 1],
    ['measurements', 'measurements', 2],
    ['manual', 'example', 3],
    ['manual', 'assembly', 4],
    ['manual', 'setup', 5],
    ['manual', 'usage', 6],
    ['fileStatus', 'status', 7],
  ]);
  // Without a tab that took the place of « About », every block of the manual after « Measurements ».
  const texts = structuredClone(OPTIONS.texts);
  for (const t of texts.manual.tabs) delete t.replacesAbout;
  assert.deepEqual(productPage(catalog.chimera, { ...OPTIONS, texts }).blocks.map((b) => b.id), ['measurements', 'overview', 'example', 'assembly', 'setup', 'usage', 'status']);
});

// 18 ------------------------------------------------------------------------------------------------
test('18. the guard of the blocks of the manual (scripts/lib/check-manual.mjs, manualPageProblems): the built pages pass; a block missing, a block on a page without a manual, a block hidden, its text hidden, its language, its fall-back line, its text, a language of a tab written in two missing, a heading skipping a level or an in-page link to nowhere fails; scripts/lib/check-page.mjs fails a filing tab or a title of a block missing', { skip: !builtPages && 'no dist/basilisk/index.html: run the build first' }, async () => {
  const catalog = await builtCatalog();
  for (const p of Object.values(catalog)) {
    assert.deepEqual(manualPageProblems(page(p.slug), p, OPTIONS_IN), [], p.slug);
    assert.deepEqual(productPageProblems(page(p.slug), p, OPTIONS_IN), [], p.slug);
  }
  const html = page('basilisk');
  const b = catalog.basilisk;
  const fails = (h, re, product = b) => assert.match(manualPageProblems(h, product, OPTIONS_IN).join('\n'), re);
  /** The opening tag of an element found by elementsWith, as the page writes it. */
  const openTag = (el) => html.slice(el.at, html.indexOf('>', el.at) + 1);
  /** `html` with the opening tag of `el` edited by `edit`. */
  const retag = (el, edit) => `${html.slice(0, el.at)}${edit(openTag(el))}${html.slice(el.at + openTag(el).length)}`;
  const setupBlock = elementsWith(html, 'data-manual-block', 'setup')[0];
  // The texts of the four blocks, found on the page (their offsets the page's).
  const [overviewText, overviewFr, exampleText, exampleFr, setupText, usageText] = elementsWith(html, 'data-manual-text');
  const setupHtml = html.slice(setupBlock.at, setupBlock.at + openTag(setupBlock).length + setupBlock.inner.length + '</section>'.length);
  assert.ok(setupHtml.startsWith('<section') && setupHtml.endsWith('</section>') && setupHtml.includes('data-manual-text'), setupHtml.slice(0, 200));
  // A block expected, missing; a block on a page without a manual.
  fails(html.replace(setupHtml, ''), /dist\/basilisk\/index\.html: blocks of the manual \["overview","example","usage"\] \[data-manual-block\], expected \["overview","example","setup","usage"\] \(the catalog gives/);
  const kraken = page('kraken');
  fails(kraken.replace('</main>', `${setupHtml}</main>`), /blocks of the manual \["setup"\] \[data-manual-block\], expected \[\] \(the catalog shows no file of a manual for it\)/, catalog.kraken);
  // Hidden: the block, or its text.
  fails(retag(setupBlock, (t) => t.replace('<section', '<section hidden')), /the block "setup" of the manual hides 1 element/);
  fails(retag(overviewText, (t) => t.replace('<div', '<div aria-hidden="true"')), /the block "overview" of the manual hides 1 element/);
  fails(retag(usageText, (t) => t.replace('<div', '<div style="display: none"')), /the block "usage" of the manual hides 1 element/);
  assert.deepEqual([overviewText, overviewFr, exampleText, exampleFr, setupText, usageText].map((t) => t.attrs.lang), ['en', 'fr', 'en', 'fr', 'fr', 'en']);
  // Its language, its fall-back line, its text.
  fails(retag(setupText, (t) => t.replace('lang="fr"', 'lang="en"')), /the block "setup" of the manual is marked lang="en", its file read in "en" is in "fr"/);
  fails(html.replace(/<p\b[^>]*data-manual-fallback[^>]*>[\s\S]*?<\/p>/, ''), /the block "setup" of the manual is written in "fr" only, and does not say so once/);
  // Its line in French gone, the French reader is caught, the English one not.
  const lineFr = manualPageProblems(html.replace(/<span class="lang-version" lang="fr" data-lang-off>Écrite en français seulement[^<]*<\/span>/, ''), b, OPTIONS_IN).join('\n');
  assert.match(lineFr, /the block "setup" of the manual is written in "fr" only, and does not say so once: "Écrite en français seulement .*" \(read in fr\)/);
  assert.doesNotMatch(lineFr, /\(read in en\)/);
  fails(html.replace('this is not bold', 'this is bold'), /the block "overview" of the manual does not say what its file in "en" says, rendered .* \(read in en\)/);
  // A tab written in two languages: the French reader reads the French file — its text replaced by
  // the English one, or its version gone, is caught in French; the English reader is not concerned.
  const frenchGone = html.slice(0, overviewFr.at) + html.slice(overviewFr.at).replace(/Basilisk monte un objectif Sony E/, 'Basilisk mounts a Sony E lens');
  const said = manualPageProblems(frenchGone, b, OPTIONS_IN).join('\n');
  assert.match(said, /the block "overview" of the manual does not say what its file in "fr" says, rendered .* \(read in fr\)/);
  assert.doesNotMatch(said, /\(read in en\)/, 'the English reader reads the English file, intact');
  fails(html.replaceAll(/data-lang-group="[^"]*"/g, 'data-lang-group="en"'), /the page holds no version of the files overview\.fr, example\.fr of the manual/);
  // A heading skipping a level; an in-page link to nowhere.
  fails(html.replace(/<h4( id="[^"]*")>Focus<\/h4>/, '<h6$1>Focus</h6>'), /the block "usage" of the manual: its headings are \["h3","h4","h6"\]/);
  fails(html.replace('href="#setup">Setup</a>', 'href="#nowhere">Setup</a>'), /the block "usage" of the manual links #nowhere, which is not on the page/);
  // An empty link (ticket #223): the simulator's, on the page again, each way — not one whose image has no alt text, nor one with a text.
  const linked = (link) => html.replace('Neither image above is shown', `${link} Neither image above is shown`);
  fails(linked('<a href="https://example.org/basilisk/view"></a>'), /the block "usage" of the manual holds an empty link, to "https:\/\/example\.org\/basilisk\/view": neither a text nor an image/);
  fails(linked('<a href="#setup"><strong> &#8203;</strong></a>'), /holds an empty link, to "#setup"/);
  for (const link of ['<a href="https://example.org/"><img src="/x.webp" alt=""></a>', '<a href="https://example.org/">x</a>']) assert.doesNotMatch(manualPageProblems(linked(link), b, OPTIONS_IN).join('\n'), /empty link/, link);
  assert.doesNotMatch(usageText.inner, /basilisk\/(view|empty)/, 'the link of the missing image, the one its author left empty');
  // A link of a text everyone reads to a heading only the French reader sees (ticket #195): it passes
  // in each language; to a heading no version of the page has, it is refused in each.
  assert.ok(usageText.inner.includes('href="#overview.fr.firmware"'), 'Usage, in English only, links the French Overview');
  for (const [lang, seen] of [['en', 0], ['fr', 1]]) assert.equal(elementsWith(pageIn('basilisk', lang), 'id', 'overview.fr.firmware').length, seen, lang);
  const gone = manualPageProblems(html.replaceAll('id="overview.fr.firmware"', 'id="overview.fr.moved"'), b, OPTIONS_IN);
  for (const lang of ['en', 'fr']) assert.ok(gone.includes(`dist/basilisk/index.html: the block "usage" of the manual links #overview.fr.firmware, which is not on the page (read in ${lang})`), gone.join('\n'));
  // The page's guard: a filing tab of a block, or its title, missing.
  const page5 = (h) => productPageProblems(h, b, OPTIONS_IN).join('\n');
  assert.match(page5(html.replace(/<a\b[^>]*href="#setup"[^>]*data-file-tab[^>]*>[\s\S]*?<\/a>/, '')), /filing tabs .*, expected .*one per block present/);
  assert.match(page5(html.replace(setupHtml, '')), /section titles \["Overview","Measurements","Example","Usage","File status"\]/);
  // The text of a manual is running text: no spread of the ink.
  const css = [...sourceInPx('src/components/v2/ManualSection.astro').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  assert.ok(PRODUCT_NO_INK.includes('.manual-text') && PRODUCT_NO_INK.includes('.manual-fallback'));
  assert.equal(inkProblems(css, 'p', { ink: {}, none: PRODUCT_NO_INK }).join('\n'), '');
  assert.match(inkProblems(`${css}.manual-text[data-astro-cid-x]{text-shadow:0 0 .25px currentColor}`, 'p', { ink: {}, none: PRODUCT_NO_INK }).join('\n'), /`\.manual-text` spreads the ink of running text/);
  assert.ok(Object.keys(PRODUCT_INK).length > 0);
});

// 19 ------------------------------------------------------------------------------------------------
/** A product as the site renders it, its manual the files `{ '<name>.<lang>': <Markdown> }`. */
const written = (files, data = {}) => {
  const tabs = [];
  for (const [name, markdown] of Object.entries(files)) {
    const [id, lang] = name.split('.');
    let tab = tabs.find((t) => t.id === id);
    if (!tab) tabs.push((tab = { id, files: [] }));
    tab.files.push({ lang, file: `9_Assets/manual/${name}.md`, markdown, images: [] });
  }
  return { slug: 'mike', origin: 'repository mike', repo: 'https://github.com/zUrp-Embedded/mike', manual: { tabs, images: [] }, ...data };
};
/** The file of `id` a reader of `lang` reads, rendered; its links' targets, the ids of its headings. */
const rendered = (p, id, lang = null) => manualHtml(p, id, manualTabs(p).map((t) => t.id), lang);
const idsOf = (html) => [...html.matchAll(/\sid="([^"]*)"/g)].map((m) => m[1]);

test('19. a link to a heading of the manual (ticket #195), written with the anchor GitHub gives it: accents, punctuation, code, a link, a tag, an emoji, headings of the same text; percent-encoded or not; its id the file\'s own, `<tab>.<lang>.<anchor>`', () => {
  // The anchors of GitHub, written by hand.
  const HEADINGS = [
    ['## Câblage', 'câblage'],
    ['## Étape 2 : l\'écran (3,3 V) !', 'étape-2--lécran-33-v-'],
    ['### Why Iron Maiden?', 'why-iron-maiden'],
    ['### Câblage', 'câblage-1'],
    ['Câblage\n---', 'câblage-2'],
    ['## `setup()` & _loop_, see [the **docs**](https://example.org/a_b)', 'setup--loop-see-the-docs'],
    ['## snake_case - and-dash', 'snake_case---and-dash'],
    ['## Pins <a name="pins"></a>', 'pins-'],
    ['## 🚀 Launch', '-launch'],
    ['## 配線', '配線'],
    ['## A [reference][r]', 'a-reference'],
  ];
  const links = HEADINGS.flatMap(([, a]) => [`[x](#${a})`, `[x](#${encodeURIComponent(a)})`]).join(' ');
  const p = written({ 'setup.fr': `${links}\n\n${HEADINGS.map(([h]) => h).join('\n\n')}\n\n[r]: https://example.org/r\n` });
  const html = rendered(p, 'setup');
  assert.deepEqual(idsOf(html), HEADINGS.map(([, a]) => `setup.fr.${a}`));
  assert.deepEqual(hrefsOf(html).slice(0, 2 * HEADINGS.length), HEADINGS.flatMap(([, a]) => [`#setup.fr.${a}`, `#setup.fr.${a}`]), 'written as the id is, so that every check reads one name');
  assert.deepEqual(manualProblems(p), []);
  assert.ok(html.includes('Pins &lt;a name=&quot;pins&quot;&gt;&lt;/a&gt;</h3>'), 'the tag of a heading: text, never interpreted');
});

test('20. each text leads to the heading of its own file; a link to a heading of another file of the manual leads to it, else to its block; the ids are unique, the public anchors of the blocks unchanged (ticket #195)', () => {
  const p = written(
    {
      'overview.en': '## Firmware\n\n[a](#firmware) [b](setup.en.md#wiring) [c](setup.en.md#nothing) [d](setup.en.md) [e](setup.fr.md#câblage) [f](usage.fr.md#r%C3%A9glage) [g](usage.en.md#tuning) [h](overview.en.md#firmware) [i](../../README.md#wiring)',
      'overview.fr': '## Firmware\n\n[a](#firmware) [b](setup.fr.md#câblage) [c](setup.en.md#wiring)',
      'setup.en': '## Setup\n\n## Wiring\n\n## Measurements\n\n[a](#setup) [b](#conditions) [c](#status) [d](#measurements)',
      'setup.fr': '## Setup\n\n## Câblage\n\n[a](#setup) [b](#usage)',
      'usage.fr': '## Réglage',
    },
    { measurements: {}, fileStatus: [] },
  );
  assert.deepEqual(hrefsOf(rendered(p, 'overview', 'en')), [
    '#overview.en.firmware',
    '#setup.en.wiring',
    '#setup',
    '#setup',
    '#setup', // The French Setup is hidden from whoever reads the English Overview: the block, as before.
    '#usage.fr.réglage', // Usage is in French only: the English reader sees it.
    '#usage',
    '#overview.en.firmware',
    'https://github.com/zUrp-Embedded/mike/blob/HEAD/README.md#wiring',
  ]);
  assert.deepEqual(hrefsOf(rendered(p, 'overview', 'fr')), ['#overview.fr.firmware', '#setup.fr.câblage', '#setup']);
  // A heading of the name of a block primes in its file; without one, the anchor of the page.
  assert.deepEqual(hrefsOf(rendered(p, 'setup', 'en')), ['#setup.en.setup', '#conditions', '#status', '#setup.en.measurements']);
  assert.deepEqual(hrefsOf(rendered(p, 'setup', 'fr')), ['#setup.fr.setup', '#usage']);
  const ids = manualTabs(p).flatMap((t) => t.files.flatMap((f) => idsOf(rendered(p, t.id, f.lang))));
  assert.equal(new Set(ids).size, ids.length, 'unique, every language of every tab together');
  assert.ok(ids.every((id) => id.includes('.')), 'and none a public anchor: no tab, no section has a `.`');
  assert.deepEqual(manualProblems(p), []);
});

test('20b. a text written in one language, read by everyone, linking a heading of a tab written in two (ticket #195): its reader who sees the heading goes to it, the page passes the guard in every language — a French Usage with Setup in both, an English one', () => {
  const p = written({ 'setup.en': '## Wiring', 'setup.fr': '## Câblage', 'usage.fr': '[a](setup.fr.md#câblage) [b](setup.en.md#wiring) [c](setup.fr.md#rien)' }, { name: 'Mike', status: 'wip', section: 'tools' });
  assert.deepEqual(hrefsOf(rendered(p, 'usage')), ['#setup.fr.câblage', '#setup.en.wiring', '#setup']);
  const text = (id, lang) => `<div data-manual-text lang="${lang}">${rendered(p, id, lang)}</div>`;
  const titles = (id) => ['en', 'fr'].map((lang) => `<span lang="${lang}"${lang === 'fr' ? ' data-lang-off' : ''}>${productPage(p, OPTIONS_IN(lang)).manual.find((m) => m.id === id).title}</span>`).join('');
  const block = (id, body) => `<section id="${id}" data-manual-block="${id}"><h2 id="${id}-title" data-section-title><span data-lang-group="en fr">${titles(id)}</span></h2>${body}</section>`;
  const fallback = ['en', 'fr'].map((lang) => `<span lang="${lang}"${lang === 'fr' ? ' data-lang-off' : ''}>${productPage(p, OPTIONS_IN(lang)).manual.find((m) => m.id === 'usage').fallback}</span>`).join('');
  const html =
    block('setup', `<div data-lang-group="en fr"><div lang="en">${text('setup', 'en')}</div><div lang="fr" data-lang-off>${text('setup', 'fr')}</div></div>`) +
    block('usage', `<p data-manual-fallback="fr"><span data-lang-group="en fr">${fallback}</span></p>${text('usage', 'fr')}`);
  assert.deepEqual(manualPageProblems(html, p, OPTIONS_IN), []);
  assert.deepEqual(
    manualPageProblems(html.replace('href="#setup.fr.câblage"', 'href="#setup.fr.rien"'), p, OPTIONS_IN),
    ['en', 'fr'].map((lang) => `dist/mike/index.html: the block "usage" of the manual links #setup.fr.rien, which is not on the page (read in ${lang})`),
  );
});

test('21. an in-page link to neither a heading of its file nor an anchor of the page (ticket #195): its text without a link, the product published, one `org-notice` per anchor of the file naming the repository, the file and the anchor — through the engine\'s read too', async () => {
  const body = '## Start\n\nSee [the *wiring*](#wiring), [again](#wiring), [up](#), [the status](#status), [bad](#a%zz) and [start](#start).\n\n[](#gone)\n';
  const p = written({ 'overview.en': body, 'overview.fr': '## Wiring' });
  const html = rendered(p, 'overview', 'en');
  assert.equal(html, '<h3 id="overview.en.start">Start</h3>\n<p>See the <em>wiring</em>, again, up, the status, bad and <a href="#overview.en.start">start</a>.</p>\n');
  const messages = ['#wiring', '#', '#status', '#a%zz', '#gone'].map((a) => nowhere('mike', 'overview.en.md', a));
  assert.deepEqual(manualProblems(p), messages.map((message) => ({ kind: 'org-notice', release: null, file: '9_Assets/manual/overview.en.md', field: null, message })));
  // With a file status, its anchor is one of the page.
  assert.ok(!manualProblems({ ...p, fileStatus: [{}] }).some((x) => x.message.includes('#status')));
  // Through the engine: a datum the site leaves out whole has no section, hence no anchor.
  const sheet = `${SHEET}fileStatus: nonsense\n`;
  const { products, problems } = await read(makeSim({ mike: { ...repo({ '9_Assets/manual/overview.en.md': md('[the status](#status) and [none](#none)') }), '9_Assets/zurp.yml': sheet } }));
  assert.deepEqual(products.map((x) => x.slug), ['mike'], 'published');
  assert.deepEqual(problems.filter((x) => x.kind === 'org-notice' && x.file).map((x) => [x.severity, x.repo, x.message]), ['#status', '#none'].map((a) => ['notice', 'mike', nowhere('mike', 'overview.en.md', a)]));
});

test('22. the built pages (dist/, ticket #195): every id once, every anchor of the page the model gives there (pageAnchors), the public anchors of the blocks theirs — Chimera\'s heading « Setup » beside its block #setup —, each in-page link of a manual to an element of the block it names', { skip: !builtPages && 'no dist/basilisk/index.html: run the build first' }, async () => {
  const catalog = await builtCatalog();
  for (const p of Object.values(catalog)) {
    const html = page(p.slug);
    const ids = elementsWith(html, 'id').map((el) => el.attrs.id);
    assert.equal(new Set(ids).size, ids.length, `${p.slug}: ${ids.filter((id, i) => ids.indexOf(id) !== i)}`);
    const blocks = (manualTabs(p) ?? []).map((t) => t.id);
    assert.deepEqual(ids.filter((id) => !id.includes('.')).sort(), [...pageAnchors(p, blocks)].sort(), p.slug);
    for (const id of blocks) assert.equal(elementsWith(html, 'id', id)[0].tag, 'section', `${p.slug}: #${id} is its block`);
    for (const href of elementsWith(html, 'data-manual-text').flatMap((t) => hrefsOf(t.inner)).filter((h) => /^#.*\./.test(h))) {
      const block = elementsWith(html, 'data-manual-block', href.slice(1).split('.')[0])[0];
      assert.match(elementsWith(block.inner, 'id', href.slice(1))[0]?.tag ?? 'none', /^h[3-6]$/, `${p.slug}: ${href}`);
    }
  }
  const chimera = elementsWith(page('chimera'), 'data-manual-block', 'setup')[0];
  assert.deepEqual(hrefsOf(elementsWith(chimera.inner, 'data-manual-text')[0].inner), ['#setup.en.setup', '#overview']);
});
