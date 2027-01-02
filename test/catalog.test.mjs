// SOURCE: zurp-astronomics-site — the tests of the site: the catalog rules we wrote ourselves, and the README kit the organisation consumes
// AUTHOR: engineer
// DATE: 2026-10-06
// REVISED: 2026-10-10 (ticket #79) — one test per rule of the list the human kept, nothing else: the
//   site is a showcase the human looks at on every deployment; only what breaks invisibly is tested.
// REVISED: 2026-10-10 (ticket #83) — the product header's poster is the relative 9_Assets/<slug>.webp,
//   its block checked byte for byte; the org README keeps the absolute poster URLs
// REVISED: 2026-10-10 (ticket #92) — the products folder of content/ is gone, and with it its rules
//   (an invalid local sheet fails the build, the repository wins over the folder, the org as
//   « Source » link); test 8: the offline build publishes the eight products, Cyclops and Wraith
//   included
// REVISED: 2026-10-12 (ticket #96) — test 7: the guide's workflow extract keeps its GitHub
//   expressions `${{ … }}` (not Mustache markers); the firmware has its own file, test/firmware.test.mjs
// REVISED: 2026-10-12 (ticket #101) — test 7: the guide's § 6 gives the README sentence of the
//   contract word for word, and no ESP Launchpad link any more; what installs has its own file,
//   test/install.test.mjs
// REVISED: 2026-10-13 (ticket #101, review of PR #103) — test 4: the draft carries the latest
//   `published_at`, so the `draft` flag alone is what leaves it out
// REVISED: 2026-10-13 (ticket #102) — test 7: the ESP README sentence names Firefox, Chrome and Edge
//   (ESP Web Tools' browsers), and no « (Chrome or Edge) » is left in the rendered guide
// REVISED: 2026-10-21 (ticket #119) — test 7: the guide's § 7 table of the manual's tabs and their
//   anchors, from the vocabulary of content/site.yml
// REVISED: 2026-10-20 (ticket #115) — test 7: the footer block readme-kit/footer.md, byte for byte,
//   and the guide naming it; test 9: the signature image follows content/site.yml
// STATUS: active
//
// Run with `npm test` (needs `npm ci`). The catalog is read by the engine (zurp-o-matic/, a copy of
// zurp-o-matic's) with the site's configuration (zurp-o-matic.yml), each product then read with the
// site's interpretation (src/lib/interpretation.mjs, `withInterpretation`: what the pages read). A
// case the simulator does not hold is built in a temporary simulator (makeSim); a temporary site root
// (tempRoot) when the build's snapshot is needed: the loader empties .zurp-catalog/ of its root, never
// the repository's.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import { readConfig } from '../zurp-o-matic/config.mjs';
import { catalogSource, githubBackend, simulatorBackend } from '../zurp-o-matic/catalog/source.mjs';
import { readRepoProducts } from '../zurp-o-matic/catalog/read.mjs';
import { artifactFile, readAndSnapshot } from '../zurp-o-matic/catalog/loader.mjs';
import { loadBuiltCatalog } from '../zurp-o-matic/catalog/built.mjs';
import { catalogReport } from '../zurp-o-matic/catalog/report.mjs';
import { publishableSnapshot } from '../zurp-o-matic/publish-gate.mjs';
import { CHECK_STEP, CHECK_WORKFLOW, KIT_CHECK, MEMBER_CI, SIGNAL_EVENT, SIGNAL_SECRET, SIGNAL_WORKFLOW, watchedPaths } from '../zurp-o-matic/catalog/member-kit.mjs';
import { CUSTOM_FIELD, CUSTOM_NATURE } from '../zurp-o-matic/catalog/natures.mjs';
import { manualPath } from '../zurp-o-matic/catalog/manual.mjs';
import { licenseContent, manualContent, siteContent } from '../src/lib/content.mjs';
import { licenseStamps } from '../src/lib/license-stamp.mjs';
import { pageSheetData, withInterpretation } from '../src/lib/interpretation.mjs';
import { SIGNATURE_WIDTH, signaturePng, signatureTexts } from '../src/lib/signature-image.mjs';
import { PLACEHOLDER_IDS } from '../src/lib/placeholder-posters.mjs';
import { deducedGap, sheetDataSchema } from '../src/lib/sheet-data.mjs';
import { z } from 'astro/zod';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SIM = join(ROOT, 'catalog-simulator');
/** The engine's configuration of the site (zurp-o-matic.yml): its organisation, folders, vocabulary and fields. */
const CONFIG = readConfig(ROOT);
const { org } = CONFIG;
/** The sheet of a member: where the three data of the « Bureau of Measures » are written. */
const SHEET = CONFIG.members.sheet;
const SIMULATOR = { ZURP_CATALOG: 'simulator' };

const VALID_SHEET = `name: Gizmo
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
const gizmo = (sheet = VALID_SHEET, extra = {}) => ({ '9_Assets/zurp.yml': sheet, '9_Assets/poster.png': PNG, ...extra });

/** A temporary simulator: repos { name: { path: content } }, releases { name: [...] }, licenses { name: license }. */
function makeSim(repos, { releases = {}, licenses = {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'zurp-sim-'));
  const write = (path, content) => {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  };
  for (const [name, files] of Object.entries(repos)) {
    mkdirSync(join(dir, 'repos', name), { recursive: true });
    for (const [path, content] of Object.entries(files)) write(join(dir, 'repos', name, path), content);
  }
  for (const [name, list] of Object.entries(releases)) write(join(dir, 'releases', `${name}.json`), JSON.stringify(list));
  for (const [name, license] of Object.entries(licenses)) write(join(dir, 'licenses', `${name}.json`), JSON.stringify(license));
  return dir;
}

/**
 * The problems of `kinds` (zurp-o-matic/catalog/problems.mjs), by repository in their order, the
 * messages of each: what the old reader listed per kind (`skipped`) before the engine's one list.
 */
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

/** The products read, as the pages read them: with the site's interpretation (src/data/catalog.ts), `bytes` those of the artifacts. */
const asPages = (products, bytes) => products.map((p) => withInterpretation(p, bytes ?? ((sha256) => p.artifactFiles.get(sha256))));

/**
 * A temporary simulator read by the engine with the site's configuration: its products as the pages
 * read them, every problem, the products skipped by repository, and the problems of the three data
 * of the « Bureau of Measures » (the site's interpretation's `org-left-out` of the sheet).
 */
async function readSim(dir) {
  const { products, problems } = await readRepoProducts(simulatorBackend(dir, { org }), { config: CONFIG });
  return { products: asPages(products), problems, skipped: kindByRepo(problems, 'product-skipped'), sheetDataProblems: kindByRepo(problems.filter((p) => p.file === SHEET), 'org-left-out') };
}

/** A temporary site root: a copy of content/ and of the simulator, which `edit(simDir)` may change. */
function tempRoot(edit = () => {}) {
  const root = mkdtempSync(join(tmpdir(), 'zurp-root-'));
  cpSync(join(ROOT, 'content'), join(root, 'content'), { recursive: true });
  cpSync(SIM, join(root, 'catalog-simulator'), { recursive: true });
  edit(join(root, 'catalog-simulator'));
  return root;
}
/** The site's configuration, its simulator the one of the temporary root `root`. */
const configAt = (root) => ({ ...CONFIG, root, files: { ...CONFIG.files, simulator: join(root, 'catalog-simulator') } });

/**
 * The build's snapshot of a temporary root, and the catalog the scripts after the build assemble
 * from it (zurp-o-matic/catalog/built.mjs): `products` as the pages read them, `built` as the engine
 * gives it (the catalog report's input), the products skipped and the problems of the three data.
 */
async function built(root, env = SIMULATOR) {
  const config = configAt(root);
  await readAndSnapshot({ root, env, config });
  const snapshotFile = join(root, '.zurp-catalog', 'remote.json');
  const catalog = await loadBuiltCatalog({ snapshotFile, root, config });
  return {
    snapshotFile,
    ...catalog,
    built: catalog,
    products: asPages(catalog.products, (sha256) => readFileSync(artifactFile(root, sha256))),
    skipped: kindByRepo(catalog.problems, 'product-skipped'),
    sheetDataProblems: kindByRepo(catalog.problems.filter((p) => p.file === SHEET), 'org-left-out'),
  };
}

// 1 -------------------------------------------------------------------------------------------------
test('1. the build fails without a named catalog source; a catalog read from `simulator` is never published — built on GitHub Actions too, refused by the publication gate', async () => {
  assert.throws(() => catalogSource({}), /no source named/);
  const root = tempRoot();
  await assert.rejects(readAndSnapshot({ root, env: {}, config: configAt(root) }), /no source named/);
  const onActions = { ZURP_CATALOG: 'simulator', GITHUB_SERVER_URL: 'https://github.com' };
  assert.equal(catalogSource(onActions), 'simulator');
  const { snapshotFile } = await built(tempRoot(), onActions);
  assert.throws(() => publishableSnapshot(snapshotFile, CONFIG), /not from GitHub — not published/, 'the simulator read on GitHub Actions is never published');
  assert.equal(catalogSource({ ZURP_CATALOG: 'github', GITHUB_SERVER_URL: 'https://github.com' }), 'github');
});

// 2 -------------------------------------------------------------------------------------------------
test('2. an invalid repository sheet skips that product, the others are read; an unreadable poster skips nothing: the product is published without it', async () => {
  const sim = makeSim({
    alpha: gizmo(VALID_SHEET.replace('name: Gizmo\n', '')),
    bravo: { ...gizmo(), '9_Assets/poster.png': 'not an image' },
    charlie: gizmo(),
  });
  const { products, problems, skipped } = await readSim(sim);
  assert.deepEqual(products.map((p) => [p.slug, p.posterPath]), [['bravo', null], ['charlie', '9_Assets/poster.png']]);
  assert.deepEqual(skipped.map((s) => s.repo), ['alpha']);
  assert.match(skipped[0].problems.join('\n'), /repository alpha .*field `name`: missing/);
  assert.match(kindByRepo(problems, 'poster-left-out').find((s) => s.repo === 'bravo').problems.join('\n'), /repository bravo .*field `poster`: 9_Assets\/poster\.png does not decode as an image .* — the product is published without a poster/);
});

// 3 -------------------------------------------------------------------------------------------------
test('3. a repository without 9_Assets/zurp.yml is not in the catalog, without an error', async () => {
  const sim = makeSim({ '.github': { 'profile/README.md': '# org\n' }, docs: { 'README.md': '# docs\n', '9_Assets/notes.txt': 'x' }, charlie: gizmo() });
  const { products, problems } = await readSim(sim);
  assert.deepEqual(products.map((p) => p.slug), ['charlie']);
  // Charlie's sheet, in one language: the site's notice (src/lib/expected-languages.mjs), and nothing of the two others.
  assert.deepEqual(problems.map((p) => [p.repo, p.kind, p.message]), [
    ['charlie', 'org-notice', 'repository charlie: English and French are expected in the sheet and the manual — written once, without a language: field `tagline` — published as written'],
  ]);
});

// 4 -------------------------------------------------------------------------------------------------
test('4. the status is the sheet’s, the version is the tag of the latest release; a status out of the vocabulary publishes the product at it, as written, and says so; a status that is not a text skips the product', async () => {
  const sheet = (status) => VALID_SHEET.replace('status: wip', `status: ${status}`);
  const rel = (tag, at, more = {}) => ({ tag_name: tag, published_at: at, draft: false, prerelease: false, ...more });
  const sim = makeSim(
    { alpha: gizmo(sheet('released')), bravo: gizmo(sheet('wip')), charlie: gizmo(sheet('future')), delta: gizmo(sheet('beta')), echo: gizmo(sheet('[beta]')) },
    {
      releases: {
        bravo: [rel('v1.0', '2026-09-01T00:00:00Z'), rel('v2.0-rc1', '2026-10-01T00:00:00Z', { prerelease: true }), rel('v3', '2026-10-05T00:00:00Z', { draft: true })],
        delta: [rel('v1.0', '2026-09-01T00:00:00Z')],
      },
    },
  );
  const { products, problems, skipped } = await readSim(sim);
  const by = Object.fromEntries(products.map((p) => [p.slug, p]));
  assert.deepEqual([by.alpha.status, by.alpha.release], ['released', null], 'released by its sheet, without any release');
  assert.deepEqual([by.bravo.status, by.bravo.release?.tag], ['wip', 'v2.0-rc1'], 'a release does not change the status');
  assert.equal(by.charlie.status, 'future');
  // Out of the vocabulary (zurp-o-matic 19ef48c, the human's principle of 2026-12-03): published at
  // it, as written, never replaced, and said; not a text: skipped.
  assert.deepEqual([by.delta.status, by.delta.release?.tag], ['beta', 'v1.0'], 'a status out of the vocabulary: as written, its release read');
  assert.deepEqual(kindByRepo(problems, 'sheet-off-vocabulary').map((s) => s.repo), ['delta']);
  assert.match(kindByRepo(problems, 'sheet-off-vocabulary')[0].problems.join('\n'), /field `status`: "beta" is not a status of the vocabulary \(expected one of: wip, future, released\) — published as written/);
  assert.deepEqual(skipped.map((s) => s.repo), ['echo']);
  assert.match(skipped[0].problems.join('\n'), /field `status`: must be a non-empty text/);
});

// 5 -------------------------------------------------------------------------------------------------
test('5. licences: a recognised spdx_id gives its stamp, NOASSERTION the generic one, null none; the hardware licence is the first line of LICENSE-HARDWARE, none without the file', async () => {
  const texts = licenseContent(ROOT);
  const sim = makeSim(
    {
      alpha: gizmo(VALID_SHEET, { 'LICENSE-HARDWARE': '\n  Open Community License (OCL v1.1)\n\nThe text of the licence.\n' }),
      bravo: gizmo(),
      charlie: gizmo(),
    },
    {
      licenses: {
        alpha: { key: 'gpl-3.0', name: 'GNU General Public License v3.0', spdx_id: 'GPL-3.0', url: null, node_id: 'n' },
        bravo: { key: 'other', name: 'Other', spdx_id: 'NOASSERTION', url: null, node_id: 'o' },
        charlie: null,
      },
    },
  );
  const { products } = await readSim(sim);
  const stamps = Object.fromEntries(products.map((p) => [p.slug, { p, ...licenseStamps(p, texts) }]));
  assert.equal(stamps.alpha.software.text, 'Software · GPL-3.0');
  assert.equal(stamps.bravo.software.label, texts.software.unrecognised);
  assert.equal(stamps.charlie.p.license, null);
  assert.equal(stamps.charlie.software, null);
  assert.deepEqual(stamps.alpha.p.hardwareLicense, { title: 'Open Community License (OCL v1.1)' });
  assert.equal(stamps.alpha.hardware.text, 'Hardware · OCL v1.1');
  assert.equal(stamps.bravo.p.hardwareLicense, null, 'no LICENSE-HARDWARE: no hardware licence');
  assert.equal(stamps.bravo.hardware, null);
});

// 6 -------------------------------------------------------------------------------------------------
/** A fetch answering like api.github.com for `repos` and `files` ({ 'Repo/path': bytes }); 404 elsewhere; `fail` answers `status` to URLs holding `match`. */
function mockGitHub({ repos, files, fail }) {
  return async (url) => {
    if (fail && url.includes(fail.match)) return new Response('boom', { status: fail.status });
    const path = new URL(url).pathname;
    if (path === `/orgs/${org}/repos`) {
      return Response.json(repos.map((name) => ({ name, html_url: `https://github.com/${org}/${name}`, license: null })));
    }
    const m = path.match(new RegExp(`^/repos/${org}/([^/]+)/(contents/(.+)|releases)$`));
    if (m?.[2] === 'releases') return Response.json([]);
    const key = m && `${decodeURIComponent(m[1])}/${decodeURIComponent(m[3])}`;
    return key in files ? new Response(files[key]) : new Response('{"message":"Not Found"}', { status: 404 });
  };
}

test('6. GitHub: a failed request fails the build, except the 404 of a sheet, a poster or LICENSE-HARDWARE — a poster absent publishes its product without one', async () => {
  const repos = ['Alpha', 'Bravo', 'Charlie'];
  const files = { 'Bravo/9_Assets/zurp.yml': VALID_SHEET, 'Charlie/9_Assets/zurp.yml': VALID_SHEET, 'Charlie/9_Assets/poster.png': PNG };
  const read = (fail) => readRepoProducts(githubBackend({ org, fetchImpl: mockGitHub({ repos, files, fail }) }), { config: CONFIG });
  // Alpha: no sheet (404); Bravo: no poster (404), published without one; Charlie: no LICENSE-HARDWARE (404).
  const { products, problems } = await read();
  assert.deepEqual(asPages(products).map((p) => [p.slug, p.hardwareLicense, p.posterPath]), [['bravo', null, null], ['charlie', null, '9_Assets/poster.png']]);
  assert.deepEqual(kindByRepo(problems, 'product-skipped'), []);
  assert.deepEqual(kindByRepo(problems, 'poster-left-out').map((s) => s.repo), ['Bravo']);
  for (const fail of [
    { match: '/orgs/', status: 502 },
    { match: 'Charlie/contents/9_Assets/zurp.yml', status: 500 },
    { match: 'Charlie/contents/9_Assets/poster.png', status: 403 },
    { match: 'Charlie/contents/LICENSE-HARDWARE', status: 500 },
    { match: 'Charlie/releases', status: 502 },
  ]) {
    await assert.rejects(read(fail), new RegExp(`HTTP ${fail.status}`), fail.match);
  }
  const offline = async () => {
    throw new TypeError('fetch failed');
  };
  await assert.rejects(readRepoProducts(githubBackend({ org, fetchImpl: offline }), { config: CONFIG }), /fetch failed/);
});

// The product header of Kraken, exactly as campaign #81 fixed it (ticket #83); the others differ by the slug only.
const KRAKEN_HEADER = `<!-- zurp-readme-header:begin — paste this block once, never again: the poster and the badges update themselves at each build of the site — do not edit it -->
<div align="center">

<a href="https://zurp-embedded.github.io/kraken/"><img src="9_Assets/kraken.webp" alt="zUrp Embedded product poster" width="420"></a>

![status](https://img.shields.io/endpoint?url=https%3A%2F%2Fzurp-embedded.github.io%2Fbrand%2Fstatus%2Fkraken.json)
![software licence](https://zurp-embedded.github.io/brand/badges/kraken/software.svg)
![hardware licence](https://zurp-embedded.github.io/brand/badges/kraken/hardware.svg)

</div>

<!-- zurp-readme-header:end -->`;

// The product header of Gremlin, whose sheet names an image for its README (`readmeImage:`): that
// image in place of the poster, wider, its alt text its own; everything else of the block as Kraken's.
const GREMLIN_HEADER = `<!-- zurp-readme-header:begin — paste this block once, never again: the poster and the badges update themselves at each build of the site — do not edit it -->
<div align="center">

<a href="https://zurp-embedded.github.io/gremlin/"><img src="9_Assets/gremlin-dashboard.png" alt="zUrp Embedded product preview" width="800"></a>

![status](https://img.shields.io/endpoint?url=https%3A%2F%2Fzurp-embedded.github.io%2Fbrand%2Fstatus%2Fgremlin.json)
![software licence](https://zurp-embedded.github.io/brand/badges/gremlin/software.svg)
![hardware licence](https://zurp-embedded.github.io/brand/badges/gremlin/hardware.svg)

</div>

<!-- zurp-readme-header:end -->`;

// The header of a product without any image, Berserker: neither a poster nor an image for its README.
const BERSERKER_HEADER = `<!-- zurp-readme-header:begin — paste this block once, never again: the poster and the badges update themselves at each build of the site — do not edit it -->
<div align="center">


![status](https://img.shields.io/endpoint?url=https%3A%2F%2Fzurp-embedded.github.io%2Fbrand%2Fstatus%2Fberserker.json)
![software licence](https://zurp-embedded.github.io/brand/badges/berserker/software.svg)
![hardware licence](https://zurp-embedded.github.io/brand/badges/berserker/hardware.svg)

</div>

<!-- zurp-readme-header:end -->`;

// The footer block of every product README (ticket #115), byte for byte: the plate (a link to the
// site), the signature, the two links in text — and nothing else, no product name.
const FOOTER = `<!-- zurp-readme-footer:begin — paste this block once, at the end of the README, never again: the plate and the signature update themselves at each build of the site — do not edit it -->
<p align="center"><a href="https://zurp-embedded.github.io/"><img src="https://zurp-embedded.github.io/brand/zurp-plate.webp" alt="zUrp Embedded corporate logotype" width="400"></a></p>

<p align="center"><img src="https://zurp-embedded.github.io/brand/signature.png" alt="zUrp Embedded signature" width="400"></p>

<p align="center"><a href="https://zurp-embedded.github.io/">Website</a> · <a href="https://github.com/zUrp-Embedded">GitHub organisation</a></p>
<!-- zurp-readme-footer:end -->`;

// The table of the natures of the guide's § 5 (ticket #45), as the template says them in French
// from the view (`natures`), here from the natures the engine resolves (`natures` of a configuration):
// a requirement by its form, those of an `anyOf` one of which is enough, an `anyOf` in an `anyOf`
// said one level down — deeper, not said; `custom`, its label's field.
function requirementSaid(req, depth = 0) {
  if ('manual' in req) return `une page \`${req.manual}\` du manuel : \`${manualPath(CONFIG.members.manual, req.manual, '<lang>')}\``;
  if ('field' in req) return `le champ \`${req.field}\` de la fiche`;
  if ('repoFile' in req) return `le fichier \`${req.repoFile}\` à la racine du dépôt`;
  if (depth === 0) return `au choix, ${req.anyOf.map((r) => requirementSaid(r, 1)).join(', **ou** ')}`;
  if (depth === 1) return `l'un de ceux-ci : ${req.anyOf.map((r) => requirementSaid(r, 2)).join(', ou ')}`;
  return '';
}
const natureRows = (natures) =>
  Object.entries(natures)
    .map(([id, { requires }]) =>
      id === CUSTOM_NATURE
        ? `| \`${id}\` | aucune : la nature d'un projet que les autres ne disent pas ; la fiche porte son libellé, le champ \`${CUSTOM_FIELD}\` |`
        : `| \`${id}\` | ${requires.length ? requires.map((r) => requirementSaid(r)).join(' ; **et** ') : 'aucune'} |`,
    )
    .join('\n');

// The natures of a test configuration (ticket #45): one of the engine's given a requirement more, a
// nature of the organisation's own with every form of a requirement, an `anyOf` in an `anyOf` included.
const TEST_NATURES = `natures:
  web:
    requires:
      - field: url
      - repoFile: LICENSE-HARDWARE
  kiln:
    requires:
      - manual: usage
      - field: slogan
      - anyOf:
          - field: tagline
          - anyOf:
              - manual: overview
              - repoFile: LICENSE-HARDWARE
`;
const KILN_ROW = "| `kiln` | une page `usage` du manuel : `9_Assets/manual/usage.<lang>.md` ; **et** le champ `slogan` de la fiche ; **et** au choix, le champ `tagline` de la fiche, **ou** l'un de ceux-ci : une page `overview` du manuel : `9_Assets/manual/overview.<lang>.md`, ou le fichier `LICENSE-HARDWARE` à la racine du dépôt |";

// 7 -------------------------------------------------------------------------------------------------
test('7. the README kit is generated from the built catalog: one header per product, no Mustache marker left empty; a product without a poster (Berserker) shows none, in its header or in the organisation README', async () => {
  const root = tempRoot();
  const { snapshotFile, products } = await built(root);
  const out = join(root, 'kit');
  execFileSync(process.execPath, [join(ROOT, 'zurp-o-matic', 'readme-kit.mjs'), '--catalog', snapshotFile, '--out', out], { stdio: 'pipe' });
  const headers = readdirSync(join(out, 'readme-kit', 'repos')).sort();
  assert.deepEqual(headers, products.map((p) => `${p.slug}.md`).sort(), 'one header per product of the built catalog');
  const files = ['profile/README.md', 'readme-kit/README.md', 'readme-kit/footer.md', ...headers.map((h) => `readme-kit/repos/${h}`)];
  // The step of the check of a member, as the kit writes it (readme-kit/member-check.yml): its line
  // holds `}}` (a program of node), text and not a marker — taken out of the guide before its markers are looked for.
  const step = readFileSync(join(out, CHECK_STEP), 'utf8').trim();
  for (const f of files) {
    // A GitHub Actions expression `${{ … }}` of a workflow extract is text, not a marker (guide, § 6).
    const text = readFileSync(join(out, f), 'utf8').replace(step, '').replace(/\$\{\{ [^{}]+ \}\}/g, '');
    assert.doesNotMatch(text, /\{\{|\}\}|<%|%>|\[object Object\]/, `${f}: a marker left as is`);
    assert.doesNotMatch(text, /="\s*"|\]\(\s*\)|!\[\s*\]|<a href="[^"]+">\s*<\/a>|<!--\s*—/, `${f}: a marker filled with nothing`);
  }
  assert.ok(products.some((p) => p.slug === 'kraken'), 'Kraken is in the built catalog (its header is checked as written)');
  // Kraken's block, byte for byte the one its README carries (campaign #81): its sheet names kraken.webp.
  assert.equal(readFileSync(join(out, 'readme-kit', 'repos', 'kraken.md'), 'utf8').trim(), KRAKEN_HEADER);
  for (const p of products) {
    const header = readFileSync(join(out, 'readme-kit', 'repos', `${p.slug}.md`), 'utf8');
    // Ticket #83: the poster by its relative path in the product repository — the file its sheet
    // names (`poster:`, the engine's posterPath: 9_Assets/<slug>.webp before, whatever the sheet
    // named); the badges stay absolute.
    assert.ok(header.includes(`/brand/badges/${p.slug}/hardware.svg`), p.slug);
    assert.ok(!header.includes('/brand/posters/'), `${p.slug}: no poster URL in the product header`);
    if (p.readmeImagePath !== null) {
      // An image named for the README: Gremlin's alone, its block as written above (test 22 has the other cases).
      assert.equal(p.slug, 'gremlin', 'one sheet of the simulator names an image for its README');
      assert.equal(header.trim(), GREMLIN_HEADER);
      continue;
    }
    if (p.posterPath === null) {
      // Without a poster (the engine publishes it so): the block without its poster line, no image of a file that is not there.
      assert.ok(!header.includes('<img'), `${p.slug}: no poster in its header\n${header}`);
      assert.equal(header.trim(), KRAKEN_HEADER.replaceAll('kraken', p.slug).replace(/<a href="[^"]*"><img src="9_Assets\/[^"]*"[^\n]*<\/a>\n/, ''), p.slug);
      continue;
    }
    assert.ok(header.includes(`<img src="${p.posterPath}"`), p.slug);
    // Byte for byte, the block of the human's decision (campaign #81): the product READMEs carry it
    // verbatim — but for the poster's path where the sheet names another file than <slug>.webp.
    assert.equal(header.trim(), KRAKEN_HEADER.replaceAll('kraken', p.slug).replace(`9_Assets/${p.slug}.webp`, p.posterPath), p.slug);
  }
  // Ticket #115: one footer block for every product, byte for byte, out of repos/ (it names no product).
  assert.equal(readFileSync(join(out, 'readme-kit', 'footer.md'), 'utf8').trim(), FOOTER);
  // The guide's § 6 (tickets #96, #101): the workflow extract keeps its expression, the dispatch names the site's repository.
  const guide = readFileSync(join(out, 'readme-kit', 'README.md'), 'utf8');
  // Ticket #115: § 2 names the footer block, where it is published, its markers, its two images, and
  // its skeleton closes on it in place of the hand-written signature.
  assert.ok(guide.includes('[`zUrp-Embedded/.github` → `readme-kit/footer.md`](https://github.com/zUrp-Embedded/.github/blob/main/readme-kit/footer.md)'));
  assert.ok(guide.includes('<!-- zurp-readme-footer:begin … -->') && guide.includes('<!-- zurp-readme-footer:end -->'));
  assert.ok(guide.includes('https://zurp-embedded.github.io/brand/zurp-plate.webp') && guide.includes('https://zurp-embedded.github.io/brand/signature.png'));
  assert.ok(!guide.includes('… la signature …'), 'the skeleton shows the footer block, not a hand-written signature');
  // Ticket #12: § 2 gives the full URL of every provisional poster, and how a repository puts one in place.
  for (const id of PLACEHOLDER_IDS) assert.ok(guide.includes(`- https://zurp-embedded.github.io/brand/placeholders/${id}.webp (`), id);
  assert.ok(guide.includes('`9_Assets/<produit>.webp`') && guide.includes('`poster: <produit>.webp`'));
  // Ticket #98: the org's real secret, no placeholder left.
  assert.ok(guide.includes('GH_TOKEN: ${{ secrets.ZURP_SITE_DISPATCH }}'), 'the GitHub expression of the workflow extract, as written');
  assert.ok(!guide.includes('<SECRET>'), 'no <SECRET> placeholder left in the guide');
  assert.ok(guide.includes('gh api repos/zUrp-Embedded/zurp-embedded.github.io/dispatches -f event_type=zurp-catalog'));
  // Ticket #52 (the human's decision of 2026-12-03): § 6 says what the page does today — the tag of
  // the latest release, the sheet's install command, no file of a release to install — and that a
  // product wanting to publish something to install says so to the site's maintainers first; the
  // contract of the release files (#101, #102, #107) is out of the guide, the README sentence that
  // promised an install from the product page with it. The workflow extract and the dispatch stay.
  assert.ok(!guide.includes('Install it from your browser'), 'no README sentence promising an install the page does not make');
  assert.ok(!guide.includes('(Chrome or Edge)'), 'no ESP Launchpad browser list left in the guide');
  assert.ok(guide.includes('## 6. Publier un logiciel'));
  assert.doesNotMatch(guide, /launchpad|zurp-firmware|flashConfigURL/i);
  const flat = guide.replace(/\s+/g, ' ');
  const section6 = flat.slice(flat.indexOf('## 6. Publier un logiciel'), flat.indexOf("## 7. Le manuel d'un produit"));
  assert.ok(section6.length > 500, '§ 6 found');
  for (const said of [
    'la page du produit montre son tag dans son cartouche',
    "La page du produit montre la commande de sa fiche, `installCommand`",
    "La page n'affiche aucun des fichiers attachés à une release",
    '**le signale aux mainteneurs du site avant de publier**',
    'Le site ajoute ce qu\'il faut',
    '### Le workflow de release',
  ]) assert.ok(section6.includes(said), `§ 6 says: ${said}`);
  for (const former of [
    'bloc **Install**',
    'bloc Install',
    '#install',
    "l'onglet **Setup**",
    'ESP Web Tools',
    'manifest.json',
    '.hex',
    '.img.xz',
    '_bench.html',
    'Banc web',
    '### La phrase du README du produit',
    '### La release retenue',
    '<produit>_<version>_<cible>.<ext>',
    'le site le vérifie à chaque build',
    'architecte',
  ]) assert.ok(!section6.includes(former), `§ 6 no longer says: ${former}`);
  // Ticket #119: § 7's table of the tabs and their anchors come from the vocabulary of
  // content/site.yml, in its order; the template lists no tab by hand; asking for a tab is said.
  const { tabs } = manualContent(ROOT);
  const rows = tabs.map((t) => `| ${t.title} | \`${t.id}.<langue>.md\` | ${t.holds} |`).join('\n');
  assert.ok(guide.includes(`| onglet | fichier | ce qu'il porte |\n|---|---|---|\n${rows}\n\n`), 'the table of § 7, row by row from the vocabulary');
  assert.ok(guide.includes(`: ${tabs.map((t) => `\`https://zurp-embedded.github.io/<slug>/#${t.id}\``).join(', ')}.\n`), 'the anchors of § 7');
  assert.ok(guide.includes('### Demander un onglet') && flat.includes("il le signale aux mainteneurs du site, en disant ce que la page porterait"), 'how to ask for a tab, or any page of a manual the site does not show');
  // Ticket #140 (the human's decisions of 2026-12-26 and 27): one rule admits a section, a tab or a
  // field of the sheet, said once, in a section of its own; the passages on each send to it by its
  // title. Read on the guide as rendered: its four conditions, who answers, where the norm is written.
  const RULE = 'Demander une section, un onglet ou un champ de fiche';
  assert.equal(guide.split(`\n## ${RULE}\n`).length, 2, 'the rule of admission has its section, once');
  const rule = flat.slice(flat.indexOf(`## ${RULE}`), flat.indexOf("## 1. README de l'organisation"));
  for (const said of [
    'une section du catalogue, un onglet du manuel, un champ de la fiche',
    'La règle est la même pour les trois : un élément est admis s\'il remplit ces quatre conditions.',
    "1. **Il n'existe pas déjà sous un autre nom.** Sinon, la réponse est d'utiliser celui qui existe.",
    "2. **Son nom est général** : il peut servir à d'autres produits que celui qui le demande.",
    '3. **Il a ses titres en anglais et en français**',
    '4. **Sa place est fixée une fois pour toutes**, la même partout.',
    'Les mainteneurs du site jugent une demande de forme',
    "Une demande de fond — un nouveau statut, le rangement d'un produit — et la contestation d'une réponse vont au responsable de l'organisation, pas aux mainteneurs du site.",
    'Dans la configuration du site (`zurp-o-matic.yml`, dans son dépôt) pour ce que la machine vérifie, dans ce guide pour le reste. Entre ce guide et un autre document, ce guide gagne.',
    // What the site does meanwhile, not the same for the three.
    "une section hors du vocabulaire est publiée telle qu'écrite, avec un avertissement, et un champ inconnu est ignoré et signalé",
    "un onglet hors du vocabulaire n'est pas publié, et il est signalé",
  ]) assert.ok(rule.includes(said), `the rule of admission says: ${said}`);
  assert.doesNotMatch(rule, /architecte|agence|@/i, 'the rule names no agent and no address');
  for (const condition of ['déjà sous un autre nom', "à d'autres produits que celui qui le demande", 'titres en anglais et en français', 'fixée une fois pour toutes']) {
    assert.equal(flat.split(condition).length, 2, `said once in the whole guide: ${condition}`);
  }
  for (const [passage, sent] of [
    ['a field the sheet does not know', `Un champ que le projet veut se demande (« ${RULE} », ci-dessous)`],
    ['a section or a status out of the vocabulary', `une section que le projet veut se demande aux mainteneurs du site, un statut au responsable de l'organisation (« ${RULE} », ci-dessous)`],
    ['« Demander un onglet »', `L'onglet est admis, ou non, selon la règle commune (« ${RULE} », avant le § 1)`],
    ['a file out of the vocabulary', `un onglet que le projet veut se demande (« ${RULE} », avant le § 1)`],
  ]) assert.ok(flat.includes(sent), `${passage}: sends to the rule`);
  assert.ok(flat.includes("Tant que l'onglet n'existe pas, son fichier est signalé au build et n'est pas publié"), 'a tab not admitted yet: reported, not published');
  // Ticket #138: the site is also rebuilt once a day; the guide's list of what triggers a build says it.
  const triggers = flat.slice(flat.indexOf('Il tourne à chaque push sur `main` du site'), flat.indexOf('## Démarrer un projet'));
  assert.ok(triggers.includes('une fois par jour (ce rebuild quotidien rattrape un signal perdu)'), 'the daily rebuild, in the list of the triggers');
  // Ticket #37: what the engine 2eff520 asks of a member and checks — its natures (a), the signal
  // workflow (b), the check in its CI (c), what the build compares with the kit (d) — read on the
  // guide as rendered, its line breaks folded (`flat`, above).
  const released = CONFIG.readmeKit.releasedStatus;
  // Ticket #49: § 7 says what the page does with the manual — one block of the page per tab written,
  // in the vocabulary's order; the anchors; a link between files leading to a block — and nothing of
  // the Install block in Setup: each former sentence fails on the former text. Ticket #81 (the human's
  // choices of 2026-12-07): one block shown at a time, by its filing tab in a band that sticks under
  // the bar — in a window high enough (ticket #194) —, the anchor choosing it without JavaScript, else the first — and no longer the manual read
  // in one go, without a tab that toggles (#49's sentence, now a former one). zurp-o-matic 7ec8e70 (ticket #57): every language of a tab
  // published, the reader's shown; a tab written in one language other than English marked; no file
  // left out for its language. French and English expected, a language missing said by the report of the
  // site's build, never a reason to leave anything out (the human's decision of 2026-12-28).
  const section7 = flat.slice(flat.indexOf("## 7. Le manuel d'un produit"), flat.indexOf('### Ce que le site signale'));
  assert.ok(section7.length > 1000, '§ 7 found');
  for (const said of [
    'Chaque onglet que le projet écrit est **un bloc de la page du produit**, numéroté comme les sections de sa fiche',
    "Les blocs se suivent dans l'ordre du vocabulaire",
    '**La page montre un bloc à la fois** : chaque bloc a son onglet de classement, dans une bande qui reste collée sous la barre du site pendant la lecture (dans une fenêtre peu haute, comme un téléphone couché, elle défile avec la page pour laisser la place au texte), et l\'onglet ouvert est celui du bloc affiché',
    "Le bloc affiché est celui que nomme l'ancre de l'adresse (plus bas), ou celui qui contient la cible de l'ancre ; à défaut, le premier bloc de la page",
    'Le choix marche sans JavaScript (seul le choix de la langue en demande, plus bas)',
    'la recherche du navigateur ne trouve que le texte du bloc affiché',
    "Elle mène à son bloc sur la page du produit et l'affiche",
    "une ancre posée dans un bloc (`#conditions`, la phrase des conditions de mesure) affiche ce bloc",
    '**Le site publie toutes les langues livrées** : aucun fichier n\'est écarté pour sa langue',
    "celle qu'il a choisie avec le bouton des langues, sinon celle de son navigateur, sinon l'anglais",
    "Écrit dans une autre langue que l'anglais, une ligne en tête de son bloc le dit",
    "**Le français et l'anglais sont attendus** : écris chaque onglet dans les deux. Une langue absente n'arrête rien : l'onglet est publié dans la langue qui existe, et le rapport du build du site le signale",
    'mène au bloc de son onglet, sur la même page',
    '### Les ancres',
    'Elle mène à son bloc sur la page du produit',
    "n'a pas de bloc Setup pour autant : seul un fichier `setup.*.md` en fait un",
    // Ticket #52: what the build does with each file, said as it does it.
    '**Un sous-dossier de `9_Assets/manual/` n\'est pas lu** : ses fichiers ne sont ni publiés ni signalés',
    'le premier titre du fichier prend le niveau juste en dessous',
    'Un `#` est rangé de la même façon, sous le titre du bloc, jamais au niveau du nom du produit',
    "**Seules les images d'un fichier d'un onglet sont servies**, dans toutes ses langues",
    'tenu par les mainteneurs du site',
  ]) {
    assert.ok(section7.includes(said), `§ 7 says: ${said}`);
  }
  for (const former of [
    "d'utilisation**, en onglets",
    '### Le bloc Install dans Setup',
    "L'ancre `#install` de la page ouvre l'onglet Setup",
    'a un onglet Setup même sans `setup.*.md`',
    "Sans ancre, la page s'ouvre sur son premier onglet",
    'garde sa page sans onglets',
    'puis son bloc Install',
    'mène à son onglet sur la page',
    'le bloc Install du site y est ajouté',
    '#install',
    // Ticket #52: an H1 is not shown as written, it is ranked under the block's title; no agent named.
    'Un `#` est affiché tel quel',
    // Ticket #81: the manual read in one go, no tab that toggles — before the tabs of 2026-12-07.
    "Tout le manuel se lit d'un trait",
    'sans onglet qui bascule',
    'les onglets de classement en haut de la page mènent à chaque bloc',
    // Ticket #57: no language left out.
    'une page dans une autre langue n\'est pas montrée',
    'un `.fr.md` seul est un repli',
    'un fichier dans une langue que le site ne montre pas',
    'architecte',
    "l'agence",
  ]) {
    assert.ok(!section7.includes(former), `§ 7 no longer says: ${former}`);
  }
  // (a) The natures (ticket #45): the table of § 5 is the view's `natures` — the configuration's,
  // resolved by the engine (CONFIG.natures) —, one row per nature in its order, each requirement said
  // in French from its form; the template writes none of them by hand (below).
  assert.ok(flat.includes('### Les natures du projet (`kinds`)'), '(a) the natures have their section');
  assert.ok(guide.includes(`| nature | exigence |\n|---|---|\n${natureRows(CONFIG.natures)}\n\n`), '(a) the table of § 5, row by row from the natures of the engine');
  for (const field of [`**\`${CUSTOM_FIELD}\`** — un texte non vide, le libellé de la nature \`${CUSTOM_NATURE}\``, '**`url`** — une adresse `https://`', '**`docs`** — une adresse `https://`']) assert.ok(flat.includes(field), `(a) ${field}`);
  // The rules of the engine b794a6e (« blocking by danger only », catalog/natures.mjs, member-check/check.mjs):
  // nothing of the natures fails the check or leaves the product out, at any status — the status from the view.
  assert.ok(flat.includes(`**Une faute de déclaration n'écarte pas le produit, et ne fait pas échouer le contrôle, quel que soit le statut du projet** : une nature inconnue, une nature écrite deux fois, \`${CUSTOM_NATURE}\` dans \`kinds\` sans le champ \`${CUSTOM_FIELD}\`, ou le champ \`${CUSTOM_FIELD}\` sans \`${CUSTOM_NATURE}\` dans \`kinds\`.`), '(a) a fault of declaration never fails the check');
  assert.ok(flat.includes("Le build publie le produit avec ses natures telles qu'écrites, son rapport signale la faute, et le contrôle l'écrit en avertissement."), '(a) the build publishes the product despite it, the check warns');
  assert.ok(flat.includes(`**Une exigence non remplie n'écarte jamais le produit, et ne fait jamais échouer le contrôle, quel que soit le statut du projet** : le contrôle l'écrit en avertissement, et le build publie le produit quand même, son rapport signalant l'exigence non remplie — au statut publié, \`${released}\`, il la range à part.`), '(a) a requirement not met never blocks, at any status');
  assert.ok(flat.includes('**Aucune nature déclarée** (`kinds` absent ou vide) : un avertissement du contrôle, jamais un échec.'), '(a) no nature declared is a warning');
  assert.ok(flat.includes('**Un champ mal formé est retiré**, comme tout champ facultatif de la fiche') && flat.includes('Le build publie le produit sans ce champ, et son rapport le nomme ; le contrôle l\'écrit en avertissement.'), '(a) an ill-typed field of the natures is left out, the product published');
  // What the guide said before the engine b794a6e, now false: none of it is left (each fails on the former text).
  for (const former of [
    'Un champ mal formé écarte le produit',
    'mais fait échouer le contrôle',
    "ne bloque qu'au statut publié",
    'le contrôle échoue pour un projet',
    'la dit bloquante pour le contrôle',
    'Le build saute le produit et son rapport nomme le champ ; le contrôle échoue',
    "La fiche d'un produit exige une affiche",
    '(sa fiche, son slug, son affiche)',
    "une affiche dont l'extension n'est pas le format de ses octets, une faute de déclaration des natures quel que soit le statut",
    'ou le workflow lui-même',
  ]) assert.ok(!flat.includes(former), `no longer said: ${former}`);
  // The poster is optional (#120 of the engine): a product without one is published, the site shows
  // a provisional poster in its place, the header of its README none.
  assert.ok(flat.includes("**L'affiche, facultative.** La fiche d'un produit peut nommer son affiche"), 'the poster, optional');
  assert.ok(flat.includes("**est publié quand même** : le site lui donne l'un de ses plans d'ingénieur (ci-dessous), choisi d'après son nom (`<produit>`), toujours le même, sur sa tuile de l'accueil, en haut de sa page et dans sa carte d'aperçu ; l'en-tête de son README n'en montre aucune"), 'without a poster: published, an engineering drawing on the site — its tile, the top of its page (ticket #65), its social card —, none in the README');
  // None declared is a notice, no fault; one declared that cannot be shown is a fault; neither stops anything (ticket #233).
  for (const said of [
    "**la fiche n'a pas de `poster:`** : un simple avis. Ce n'est pas une faute",
    "**la fiche déclare une affiche dont le fichier est absent ou illisible**, hors de `9_Assets/` ou d'un format refusé : c'est une faute.",
    "Aucun des deux n'empêche la publication, ni ne fait échouer le contrôle",
  ]) assert.ok(flat.includes(said), `the poster: ${said}`);
  // The images of a manual left out, each case (ticket #233; zurp-o-matic/catalog/manual.mjs, readManual).
  const manualImages = flat.slice(flat.indexOf('### Les images'), flat.indexOf('### Les ancres'));
  for (const said of ['**Une image est écartée**', 'elle est absente du dépôt', 'elle est hors de `9_Assets/`', 'elle est donnée par une adresse du web, `https://…` : un badge', "elle est d'un autre format", 'elle est illisible']) assert.ok(manualImages.includes(said), `an image of a manual: ${said}`);
  assert.ok(flat.includes("**Un produit publié sans l'une ni l'autre n'a pas d'image dans son bloc**"), 'the header block without a poster nor an image for the README');
  // The image of the README (ticket #219): what it shows and where, optional, the rules of `poster`,
  // what an image missing does, when the block is pasted again and when it is not.
  const section2 = flat.slice(flat.indexOf('## 2. En-tête et pied de page'), flat.indexOf('## 3. Carte d\'aperçu'));
  for (const said of [
    "**L'image du README, facultative.** La fiche peut nommer une autre image pour l'en-tête du README du produit, une capture de son interface par exemple : l'en-tête la montre **à la place de l'affiche**, et plus large.",
    "La page du produit, sa tuile de l'accueil et sa carte d'aperçu montrent toujours l'affiche ; le README de l'organisation, l'icône si la fiche en nomme une (plus bas), sinon l'affiche.",
    "**Ses règles sont celles de `poster:`** : un fichier de `9_Assets/`, par son chemin dans ce dossier (sans `/` en tête ni `..`), d'un de ces formats : `.png`, `.jpg`, `.jpeg`, `.webp`, `.avif`, et dont le contenu est bien une image.",
    "**Une fiche qui n'en nomme pas** garde l'affiche dans son en-tête, et rien n'est signalé.",
    "le produit est publié quand même, et son bloc est celui d'une fiche sans `readmeImage:` : il montre l'affiche, ou aucune image si le produit n'a pas d'affiche.",
    'quand `readmeImage:` est **ajouté, changé ou retiré**',
    '**Une image remplacée sous le même nom ne demande rien**',
    // Every case in one place (ticket #226): the image, the repository renamed, an old block, one edited.
    '**le dépôt a changé de nom**',
    "**le bloc collé est d'une version ancienne**",
    '**le bloc collé a été retouché**',
    "Hors de ces cas, le « never again » de son commentaire d'ouverture vaut toujours.",
  ]) assert.ok(section2.includes(said), `the image of the README: ${said}`);
  for (const former of ['la seule exception', 'dans un seul cas', 'Un bloc collé avant cette version', 'Lui ne se recolle jamais']) assert.ok(!section2.includes(former), `no longer said: ${former}`);
  // The norm of a product's README (ticket #226, the human's decision of 2026-12-30): a short list
  // everyone owes, all the rest free; one file or two; the sections, an example for a device.
  const part = (from, to) => {
    const start = section2.indexOf(from);
    const end = section2.indexOf(to, start);
    assert.ok(start !== -1 && end > start, `§ 2 holds « ${from} », then « ${to} »`);
    return section2.slice(start, end);
  };
  const owed = part('**Obligatoire pour tous**', '**Libre pour chaque projet**');
  assert.equal(owed.match(/ \d\. \*\*/g)?.length, 6, 'what every README owes: six items, no more');
  for (const said of [
    '**Les deux blocs, tels quels**',
    "**puis une ligne qui dit ce que c'est**",
    "**Le français et l'anglais, avec le même contenu.**",
    '**Rien qui se périme dans le texte** : ni date relative (« cette semaine »), ni numéro de version écrit dans la prose.',
    '**Les images en chemin relatif vers `9_Assets/`.**',
    'la licence logicielle dans `LICENSE` ; la licence matérielle, quand le projet a du matériel, dans `LICENSE-HARDWARE`',
  ]) assert.ok(owed.includes(said), `owed by every README: ${said}`);
  const free = part('**Libre pour chaque projet**', '**Qui écrit quoi.**');
  for (const said of ['les sections, leur ordre et leurs titres', 'le ton', 'la mise en page du titre', 'un seul fichier, ou deux', "**Un README déjà écrit n'est pas à refaire.**"]) assert.ok(free.includes(said), `free: ${said}`);
  // The icon of the organisation README (ticket #236).
  const icon = part("**L'icône, facultative.**", '**Le pied de page**');
  for (const said of [
    "dans les tableaux de projets du README de l'organisation, **à la place de la miniature de l'affiche**",
    'icon: <icône>.png',
    'un fichier de `9_Assets/`, par son chemin dans ce dossier (sans `/` en tête ni `..`), d\'un de ces formats : `.png`, `.jpg`, `.jpeg`, `.webp`, `.avif`, et dont le contenu est bien une image',
    '**Elle ne sert que là.**',
    "**Elle peut être le fichier de l'affiche**, ou celui de `readmeImage:`",
    "**Une fiche qui n'en nomme pas** garde la miniature de l'affiche dans ce tableau, et rien n'est signalé.",
    '**Elle s\'écrit une seule fois, jamais par langue**',
    "**Une icône déclarée mais inutilisable est une faute** : le fichier est absent du dépôt, hors de `9_Assets/`, d'un autre format ou illisible, ou le champ est écrit par langue. Le produit est publié quand même, sans elle.",
    'Le rapport du build du site et le contrôle en CI du dépôt la signalent, dans les mêmes mots ; le contrôle l\'écrit en avertissement, et passe.',
    "**Le tableau montre alors l'affiche**, comme pour une fiche sans `icon:` ; si le produit n'a pas d'affiche non plus, sa ligne n'a pas d'image.",
  ]) assert.ok(icon.includes(said), `the icon: ${said}`);
  // Before the engine read it (v1.2.0), the check in CI did not see these, and a drawing stood in.
  for (const former of ['ne voit pas', "plan d'ingénieur", 'Le journal du build']) assert.ok(!icon.includes(former), `the icon, no longer said: ${former}`);
  // What each of the three images of a sheet is for, side by side.
  const three = part('**Les trois images de la fiche.**', "**L'affiche, facultative.**");
  for (const said of [
    "Deux d'entre elles, ou les trois, peuvent nommer le même fichier.",
    "| `poster:` | l'affiche, sur le site :",
    "| `readmeImage:` | l'image de l'en-tête du README du produit | l'affiche, sinon aucune image |",
    "| `icon:` | l'image du produit dans les tableaux de projets du README de l'organisation | l'affiche, sinon aucune image |",
  ]) assert.ok(three.includes(said), `the three images: ${said}`);
  const layout = part('### Un seul fichier, ou deux', '### Un exemple pour un appareil');
  for (const said of [
    "par l'ancre du titre qui ouvre cette partie, quel que soit ce titre",
    '`README.md` en anglais, celui que GitHub affiche, et `README.fr.md` en français',
    '**Chacun porte les deux blocs**',
    "**Chacun a un lien vers l'autre**",
    '**Le build ne compare que les blocs de `README.md`**',
  ]) assert.ok(layout.includes(said), `one file or two: ${said}`);
  const example = section2.slice(section2.indexOf('### Un exemple pour un appareil'));
  assert.ok(example.includes("**Tout ce qui suit est un conseil, rien n'est obligatoire**"), 'the example: an advice');
  // The skeleton and the sections are in the example, nowhere before it.
  for (const said of ['<h1 align="center">Basilisk</h1>', '| `## Hardware` | `## Matériel` |', '| `## License` | `## Licence` |']) {
    assert.ok(example.includes(said) && section2.split(said).length === 2, `in the example only: ${said}`);
  }
  assert.doesNotMatch(section2, /une seule voix|promet de ridiculiser|Deux langues : le français, puis l'anglais/, 'no tone, no paragraph, no order imposed any more');
  assert.ok(flat.includes('Les champs du moteur (`name`, `section`, `status`, `poster`, `readmeImage`, `icon`) s\'écrivent une fois.'), 'the fields of the engine, `readmeImage` and `icon` among them, never by language');
  assert.ok(flat.includes("une affiche, une image du README ou une icône absente, illisible ou dont l'extension n'est pas le format de ses octets"), 'what the check of a member says of the images');
  assert.ok(flat.includes('**La casse ne compte pas dans `section:` et `status:`**'), 'the case of a section and of a status');
  for (const former of ['Ne le recolle pas', 'ne le recolle pas', "n'en a pas dans son bloc", 'sa fiche, son affiche, son manuel']) assert.ok(!flat.includes(former), `no longer said: ${former}`);
  // The human's decision of 2026-12-28: the engineering drawing of a tool or of a library is its
  // poster, chosen by the member; nothing awaits a definitive one any more.
  for (const said of [
    "**Le plan d'ingénieur est l'affiche.** Chez zUrp Embedded, un outil ou une bibliothèque se montre par son **plan d'ingénieur**, et ce plan est son affiche, pour de bon.",
    "**Choisis le tien dans la liste** ; un produit qui n'en déclare pas en reçoit un d'après son nom, et il est publié quand même",
    'Ces adresses sont stables, elles ne changent pas de nom.',
    "l'affiche, le plan d'ingénieur choisi dans la liste du site : § 2",
  ]) assert.ok(flat.includes(said), `the posters: ${said}`);
  assert.doesNotMatch(flat, /affiches? provisoires?|style des affiches|en attendant la sienne|affiche définitive/i, 'no poster awaited');
  // The same day's: French and English expected of the sheet and of the manual, a language missing
  // said by the report of the site's build — not by the check in the member's CI.
  const byLanguage = flat.slice(flat.indexOf('### Une fiche en plusieurs langues'), flat.indexOf('### Le workflow de signal'));
  for (const said of [
    "**Le français et l'anglais sont attendus**, dans la fiche comme dans le manuel",
    "Une langue absente n'arrête rien : le produit est publié en entier, le lecteur voit la langue qui existe, et le rapport du build du site (résumé du job `build` de son déploiement, onglet **Actions**) le signale, en un seul avis par produit",
    "un champ écrit par langue, sans le français ou sans l'anglais",
    '`tagline`, `measurements` et `fileStatus` écrits une seule fois, sans langue',
    // The human's decision of 2026-12-29: `description`, shown nowhere, is asked of nobody.
    "Le site n'affiche `description` nulle part : il est inutile de l'écrire",
    'Il ne compte jamais `installCommand`, une commande, ni `description`, ni un champ absent',
    '**Le contrôle en CI du dépôt ne donne pas cet avis** : seul le rapport du build du site le porte.',
  ]) assert.ok(byLanguage.includes(said), `the languages of a sheet: ${said}`);
  assert.ok(flat.slice(flat.indexOf('### Ce que le site signale')).includes('un onglet sans fichier en français ou sans fichier en anglais'), 'the languages of a manual, in what the site reports');
  assert.doesNotMatch(flat, /aucune traduction|rien ne signale/i, 'no longer said: no translation expected');
  // The fields (#118 and #125 of the engine): a field ill-formed is left out, an unknown one ignored,
  // an expected one missing said, the product published; a section or a status out of the vocabulary
  // published as written, shown under its value after the known ones, a warning of the member's CI —
  // no fallback value any more (zurp-o-matic 19ef48c); name, section, status that are no text still
  // leave the product out.
  assert.ok(flat.includes('**un champ mal formé est retiré**') && flat.includes('**un champ que la fiche ne connaît pas est ignoré**'), 'the fields left out or ignored, the product published');
  assert.ok(flat.includes('**un autre champ obligatoire absent est signalé**') && flat.includes('le produit est publié sans lui'), 'an expected field missing: said, the product published');
  // The fields of the organisation it expects (ticket #58: `tagline` and `category`, the theme's
  // baseline), named by the guide as the configuration declares them; the old « none today » gone.
  const expected = Object.entries(CONFIG.sheetFields).filter(([, f]) => !f.optional).map(([k]) => k);
  assert.deepEqual(expected, ['tagline', 'category'], 'zurp-o-matic.yml: the organisation expects `tagline` and `category`, nothing else');
  assert.ok(flat.includes("l'exemple de fiche marque `required` : `tagline`, l'accroche de la tuile, et `category`, la case CLASS de la page, que chaque projet remplit ; absent ou écrit vide, le rapport du build le nomme et le contrôle en CI du dépôt l'écrit en avertissement, et passe ; écrit par langue, il est présent) : le produit est publié sans lui"), 'the guide names the two expected fields: said, the product published');
  assert.ok(!flat.includes("aucun aujourd'hui, ils sont tous facultatifs"), 'no « none today, all optional » left in the guide');
  assert.ok(flat.includes(`**une section ou un statut écrit hors du vocabulaire est publié tel qu'écrit**, jamais remplacé par une autre valeur : un \`status:\` qui n'est aucun de ${CONFIG.vocabulary.statuses.map((x) => `\`${x}\``).join(', ')}, une \`section:\` qui n'est aucune de ${CONFIG.vocabulary.sections.map((x) => `\`${x}\``).join(', ')}. Le site l'affiche sous son nom, après les valeurs connues`), 'a section or a status out of the vocabulary: published as written, shown under its name');
  assert.ok(flat.includes('une `section:` qui n\'est aucune de `libraries`, `tools`, `homologation`, `future`. Le site'), 'the guide lists the four sections (ticket #145), written out here');
  assert.ok(flat.includes("Le contrôle en CI du dépôt l'écrit en avertissement, et passe."), 'a warning of the member\'s CI');
  assert.ok(flat.includes("Une section ou un statut absent, ou qui n'est pas un texte, laisse toujours le projet hors du catalogue."), 'absent or not a text: still out');
  assert.doesNotMatch(flat, /fallback|valeur de repli|publiée? (au statut|en `)/i, 'no fallback value');
  // No nature requires anything (no `natures` in zurp-o-matic.yml): the guide says so, and its table « aucune » for each.
  assert.ok(Object.values(CONFIG.natures).every((n) => n.requires.length === 0), 'zurp-o-matic.yml declares no requirement of a nature');
  assert.ok(flat.includes("**Aucune nature n'a d'exigence aujourd'hui**"), 'the guide: no nature requires anything');
  for (const id of Object.keys(CONFIG.natures).filter((n) => n !== CUSTOM_NATURE)) assert.ok(flat.includes(`| \`${id}\` | aucune |`), `${id}: « aucune » in the table`);
  // Ticket #45: a new member starts from the example of a sheet and the skeleton of a README the kit
  // publishes — the guide links each by its path in the kit, in its section « Démarrer un projet ».
  const sheetExample = `${SHEET}.example`;
  assert.ok(existsSync(join(out, 'readme-kit', sheetExample)) && existsSync(join(out, 'readme-kit', 'member-readme.md')), 'the kit writes the example of a sheet and the skeleton of a README');
  const start = flat.slice(flat.indexOf('## Démarrer un projet'), flat.indexOf('## 1. README de l\'organisation'));
  assert.ok(start.includes(`[\`${sheetExample}\`](${sheetExample}) (ce dossier) est l'**exemple de fiche**`) && start.includes(`Copie-le en \`${SHEET}\` du dépôt`), 'the example of a sheet, where a project starts');
  assert.ok(start.includes("[`member-readme.md`](member-readme.md) (ce dossier) est le **squelette de README**") && start.includes('Copie-le en `README.md`'), 'the skeleton of a README, where a project starts');
  // (b) The signal workflow: copied as is, once, never edited; its event, the site's repository, the secret — the view's.
  assert.ok(existsSync(join(out, 'readme-kit', basename(SIGNAL_WORKFLOW))), '(b) the kit writes the signal workflow');
  const file = basename(SIGNAL_WORKFLOW);
  assert.ok(flat.includes(`Copie [\`${file}\`](${file}) (ce dossier) **tel quel** en \`${SIGNAL_WORKFLOW}\` du dépôt produit, **une seule fois**, et ne l'édite pas`), '(b) copy the signal workflow as is, once');
  assert.ok(flat.includes(`il envoie l'événement \`${SIGNAL_EVENT}\` au dépôt du site, [zUrp-Embedded/zurp-embedded.github.io](https://github.com/zUrp-Embedded/zurp-embedded.github.io), avec le secret de l'organisation \`${SIGNAL_SECRET}\``), '(b) its event, the site\'s repository, its secret');
  // The paths a push must touch to send the signal (#113 of the engine): the view's `signal.watched`, in its order, never a list of the template.
  const watched = watchedPaths(CONFIG);
  assert.ok(watched.includes('README.md') && watched.some((path) => path.startsWith('LICEN')), 'the engine watches the licence and the README too');
  assert.ok(guide.includes(`des caractères listés) :\n\n${watched.map((path) => `- \`${path}\``).join('\n')}\n`), '(b) the paths that send the signal, from the view');
  // § 6 sends to the passage on the signal workflow.
  assert.ok(flat.includes("le secret de l'org qu'utilise déjà le workflow de signal du dépôt (§ 5, « Le workflow de signal »)"), '§ 6 sends to the signal workflow');
  // (c) The check in CI: the step of the kit, byte for byte, rendered from the view; where, when it fails or passes, no check ran, 5 minutes.
  assert.ok(guide.includes('```yaml\n' + step + '\n```\n'), '(c) the guide holds the step of readme-kit/member-check.yml, byte for byte');
  // The whole workflow of the check (ticket #233, zurp-o-matic v1.1.0): the kit writes it, with the
  // line of the step; a project copies it once, as is, or pastes the step in the CI it has. The names
  // and the folders are written out here: the guide as published names them, whatever the engine calls them.
  const line = step.split('\n').at(-1).trim();
  assert.match(line, /^node --input-type=module -e '/, 'the line of the check, the last of the step');
  assert.ok(readFileSync(join(out, KIT_CHECK), 'utf8').includes(line), '(c) the kit writes the whole workflow, the line of the check in it');
  const starting = start.slice(start.indexOf('3. **Ses workflows**'), start.indexOf('**Ce que le site fait'));
  assert.ok(starting.includes('[`zurp-check.yml`](zurp-check.yml), le workflow du contrôle, en `.github/workflows/zurp-check.yml`') && starting.includes("Un projet qui a déjà une CI peut y coller l'étape de [`member-check.yml`](member-check.yml)"), '(c) the workflow of the check, or the step, where a project starts');
  const checkPart = flat.slice(flat.indexOf('### Le contrôle en CI'), flat.indexOf('### Ce que le build compare au kit'));
  for (const said of [
    '**Un projet sur GitHub** copie [`zurp-check.yml`](zurp-check.yml) (ce dossier) **une seule fois**, **tel quel**, en `.github/workflows/zurp-check.yml`',
    "**Un projet qui a déjà une CI** peut y coller l'étape de [`member-check.yml`](member-check.yml) à la place, **une seule fois**, sous les `steps:` d'un job qui a récupéré le dépôt",
    'Le build la cherche, telle quelle, dans les fichiers `.yml` et `.yaml` de `.github/workflows/` et de `.gitea/workflows/`, placés directement dans ces dossiers',
    'Il ne signale un projet que si aucun de ces fichiers ne la porte',
    'une fiche sans `poster:` (un simple avis',
  ]) assert.ok(checkPart.includes(said), `(c) ${said}`);
  assert.equal(flat.split(MEMBER_CI).length, 2, `(c) ${MEMBER_CI}: named once, among the paths of the signal, never as the place of the line`);
  assert.ok(flat.includes('**elle échoue** quand le contrôle trouve une erreur') && flat.includes('**elle passe** sinon'), '(c) when the step fails, when it passes');
  assert.ok(flat.includes("ce pour quoi le build écarterait le produit — sa fiche (illisible, ou son `name`, sa `section` ou son `status` absent ou qui n'est pas un texte), son slug —, et rien d'autre"), '(c) it fails on what the build leaves out, and nothing else');
  assert.ok(flat.includes('ce que le build publierait sans, ou tel qu\'écrit (un champ obligatoire absent, un champ mal formé, un champ inconnu, une section ou un statut hors du vocabulaire'), '(c) it passes, warning, on what the build publishes without or as written');
  assert.ok(flat.includes("elle avertit que **no check ran** (`NO CHECK RAN` dans son journal), et passe : aucun contrôle n'a tourné"), '(c) no check ran, and the step passes');
  assert.ok(flat.includes('**Un changement des règles met jusqu\'à 5 minutes**'), '(c) 5 minutes');
  // (d) What the build compares with the kit: never a reason to leave the product out.
  assert.ok(flat.includes("**Un écart n'empêche jamais la publication du produit**"), '(d) a gap never stops the publication');
  for (const gap of [
    '`README.md` absent, ou sans le bloc d\'en-tête de son produit (§ 2), ou avec ce bloc retouché',
    'de même pour le bloc de pied de page',
    `\`${SIGNAL_WORKFLOW}\` absent, ou différent de [\`${file}\`](${file})`,
    'la ligne du contrôle absente de tous les fichiers `.yml` et `.yaml` placés directement dans `.github/workflows/` et `.gitea/workflows/`',
    '**Les blocs du README et le workflow de signal sont comparés tels quels** : une différence est un écart, même dans un commentaire',
    '**Du workflow du contrôle, seule la ligne est comparée**',
  ]) assert.ok(flat.includes(gap), `(d) ${gap}`);
  assert.ok(guide.includes('**signalé\n  au build**'), 'a name outside the vocabulary is reported');
  const template = readFileSync(join(ROOT, 'content', 'readme-kit', 'guide.md'), 'utf8');
  for (const t of tabs) assert.ok(!template.includes(`\`${t.id}.en.md\``) && !template.includes(`#${t.id}\``), `${t.id}: not written by hand in the template`);
  // Ticket #45: the template writes none of the values of the signal (its event, its secret, its
  // workflow) nor of the check (its workflow, its step, a folder it is looked for in), nor the host of GitHub's raw files — each comes from the view —, and its section on
  // the natures (its table, its rules, its example) names no nature by hand, its Mustache tags aside.
  for (const value of [SIGNAL_EVENT, SIGNAL_SECRET, SIGNAL_WORKFLOW, basename(SIGNAL_WORKFLOW), MEMBER_CI, dirname(MEMBER_CI), CHECK_WORKFLOW, basename(CHECK_WORKFLOW), basename(CHECK_STEP), 'raw.githubusercontent.com', 'LICENSE.md', 'COPYING']) {
    assert.ok(!template.includes(value), `${value}: not written by hand in the template`);
  }
  const naturesSection = template.slice(template.indexOf('### Les natures du projet'), template.indexOf('### Les données facultatives'));
  assert.ok(naturesSection.includes('{{#natures}}'), 'the section on the natures walks the view');
  const naturesText = naturesSection.replace(/\{\{[^{}]*\}\}\}?/g, '');
  for (const id of Object.keys(CONFIG.natures)) assert.doesNotMatch(naturesText, new RegExp(`\\b${id}\\b`), `${id}: no nature written by hand in the section on the natures`);
  // Ticket #45: the natures are the configuration's — one of the engine's given a requirement more and
  // a nature added, in the configuration of a test site, change the rendered guide, its template the same.
  writeFileSync(join(root, 'zurp-o-matic.yml'), `${readFileSync(join(ROOT, 'zurp-o-matic.yml'), 'utf8')}\n${TEST_NATURES}`);
  symlinkSync(join(ROOT, 'src'), join(root, 'src'));
  const testNatures = readConfig(root).natures;
  assert.deepEqual(Object.keys(testNatures), [...Object.keys(CONFIG.natures), 'kiln'], 'the test configuration adds a nature');
  const outNatures = join(root, 'kit-natures');
  execFileSync(process.execPath, [join(ROOT, 'zurp-o-matic', 'readme-kit.mjs'), '--root', root, '--catalog', snapshotFile, '--out', outNatures], { stdio: 'pipe' });
  const guideNatures = readFileSync(join(outNatures, 'readme-kit', 'README.md'), 'utf8');
  assert.ok(guideNatures.includes(`| nature | exigence |\n|---|---|\n${natureRows(testNatures)}\n\n`), 'the table of § 5 follows the natures of the configuration');
  assert.ok(guideNatures.includes(KILN_ROW) && guideNatures.includes('| `web` | le champ `url` de la fiche ; **et** le fichier `LICENSE-HARDWARE` à la racine du dépôt |'), 'the nature added and the requirement added, said');
  assert.ok(!guide.includes('`kiln`') && !guide.includes('`web` | le champ `url` de la fiche ;'), 'the site\'s guide is not the test configuration\'s');
  const org = readFileSync(join(out, 'profile', 'README.md'), 'utf8');
  for (const p of products) assert.ok(org.includes(`>${p.name}</a>`), `${p.name} in the organisation README`);
  // Its picture, when its row has one, and its name lead to its repository; the « Website » badge, and
  // it alone, to its page on the site (ticket #239).
  const projectRows = org.match(/<tr>[\s\S]*?<\/tr>/g);
  assert.equal(projectRows.length, products.length, 'one row per product');
  for (const p of products) {
    const row = projectRows.find((r) => r.includes(`>${p.name}</a></b>`));
    const links = [...row.matchAll(/<a href="([^"]*)">(.*?)<\/a>/g)].map(([, href, shown]) => [href, shown.replace(/^<img src="([^"]*)".*$/, '$1')]);
    const picture = p.iconPath !== null ? 'icons' : p.posterPath !== null ? 'posters' : null;
    assert.deepEqual(links, [
      ...(picture ? [[p.repo, `https://zurp-embedded.github.io/brand/${picture}/${p.slug}.webp`]] : []),
      [p.repo, p.name],
      [`https://zurp-embedded.github.io/${p.slug}/`, 'https://img.shields.io/badge/-Website-181717'],
    ], `${p.slug}: where its picture, its name and its badge lead`);
    assert.ok(row.includes('-Website-181717" alt="Website"></a>'), `${p.slug}: the badge names the site`);
    assert.doesNotMatch(row, /GitHub repository|logo=github/, p.slug);
  }
  assert.ok(flat.includes("et le nom mènent tous deux au dépôt du produit. Le petit badge **Website** placé en fin de ligne (après l'accroche, quand le produit en a une), et lui seul, mène à la page du produit sur le site"), 'the guide, § 1: where the links lead');
  // HTML in Markdown: a blank line would end the table.
  for (const table of org.match(/<table>[\s\S]*?<\/table>/g)) assert.doesNotMatch(table, /\n[ \t]*\n/, 'no blank line in a projects table');
  // Its picture: the icon its sheet names (Golem, Sphinx: test/product-icons.test.mjs), else its poster.
  // The org README lives in another repository: its posters keep their absolute URLs (ticket #83) —
  // none for a product without a poster, whose URL the site does not serve.
  assert.deepEqual(products.filter((p) => p.posterPath === null).map((p) => p.slug), ['berserker'], 'Berserker, without a poster in the built catalog');
  for (const p of products) assert.equal(org.includes(`/brand/posters/${p.slug}.webp`), p.posterPath !== null && p.iconPath === null, `${p.slug}: poster URL in the organisation README, only with a poster and no icon`);
  assert.deepEqual(products.filter((p) => org.includes(`/brand/icons/${p.slug}.webp`)).map((p) => p.slug).sort(), ['golem', 'sphinx'], 'icon URL, for the two sheets that name one');
});

// 8 -------------------------------------------------------------------------------------------------
test('8. the offline build publishes every product of the simulator — the eight of the organisation, Cyclops and Wraith included, Gremlin, the library of the sheet data, Mirage, the library of the test data, Chimera, the library of the long words, Wyvern, the sheet without the organisation\'s fields, Golem and Sphinx, a status and a section out of the vocabulary — each with its repository as « Source » link', async () => {
  const orgUrl = siteContent(ROOT).org.url.replace(/\/+$/, '');
  const { products, skipped } = await built(tempRoot());
  assert.deepEqual(skipped, [], 'no sheet of the simulator is skipped');
  const repos = readdirSync(join(SIM, 'repos'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  assert.deepEqual(products.map((p) => p.slug).sort(), repos.map((r) => r.toLowerCase()).sort(), 'one product per repository of the simulator');
  assert.equal(products.length, 14, 'the eight products of the organisation, Gremlin, Mirage, Chimera, Wyvern, Golem and Sphinx');
  for (const slug of ['cyclops', 'wraith', 'gremlin', 'mirage', 'chimera', 'wyvern', 'golem', 'sphinx']) assert.ok(products.some((p) => p.slug === slug), `${slug} is published`);
  for (const p of products) assert.equal(p.repo, `${orgUrl}/${p.slug}`, `${p.slug}: its « Source » link is its repository`);
});

// 9 -------------------------------------------------------------------------------------------------
test('9. the signature image of the README footer is drawn from content/site.yml — `signature` (name, affiliation) and `header.subtitle`: change one, the image changes; an opaque PNG, 800 px wide', async () => {
  const fontFile = join(ROOT, 'src', 'assets', 'fonts', 'BlackOpsOne-Regular.ttf');
  const image = (root) => signaturePng(signatureTexts(siteContent(root)), { fontFile });
  /** A temporary root whose content/site.yml has `from` replaced by `to`. */
  const editedSite = (from, to) => {
    const root = tempRoot();
    const file = join(root, 'content', 'site.yml');
    const yml = readFileSync(file, 'utf8');
    assert.ok(yml.includes(from), `site.yml holds ${from}`);
    writeFileSync(file, yml.replace(from, to));
    return root;
  };
  const site = siteContent(ROOT);
  assert.deepEqual(signatureTexts(site), { signature: 'zUrp Embedded — a division of zUrp Industries.', subtitle: 'Talent optional. Quitting isn’t.' });
  const original = await image(ROOT);
  assert.ok(original.equals(await image(tempRoot())), 'the same texts draw the same bytes');
  const meta = await sharp(original).metadata();
  assert.equal(meta.format, 'png');
  assert.equal(meta.width, SIGNATURE_WIDTH);
  // Opaque: its own soot background carries the contrast on GitHub's light and dark backgrounds.
  assert.equal(meta.hasAlpha, false, 'no transparency');
  for (const [from, to] of [
    ['affiliation: a division of zUrp Industries', 'affiliation: a division of zUrp Holdings'],
    ['name: zUrp Embedded', 'name: zUrp Optics'],
    ['subtitle: Talent optional. Quitting isn’t.', 'subtitle: Talent optional. Quitting is.'],
  ]) {
    assert.ok(!original.equals(await image(editedSite(from, to))), `${to}: the image changes`);
  }
});

// 10 ------------------------------------------------------------------------------------------------
// The organisation README as it was before the engine (zUrp-Embedded/.github → profile/README.md,
// main@beab68d), byte for byte. The engine regenerates it at each deployment: everything but the list
// of the projects must come out as written here (the human's decision) — but for two things. The
// header's image: the zUrp Embedded plate served by the site, its alt text the site's name, in place
// of the old Low-Tech & DIY image (charte rév. C: the plate is the public signature, no third-party
// character). The affiliation of the signature at its foot: « a division of », the words of the
// site's footer, in place of the old formula.
const ORG_README_BEFORE = `<div align="center">

<img src="https://zurp-embedded.github.io/brand/zurp-plate.webp" alt="zUrp Embedded" width="400">

# zUrp Embedded

*Talent optional. Quitting isn’t.*

![status](https://img.shields.io/badge/status-work_in_progress-orange)
![license](https://img.shields.io/badge/license-GPL--3.0-blue)
![tech](https://img.shields.io/badge/tech-1MB_of_bash-informational)

[**🌐 zurp-embedded.github.io**](https://zurp-embedded.github.io)

</div>

---

## 👋 Hi here

Welcome to metrology hell. Please take a number. We build embedded systems with the discipline of a space agency and the headcount of one developer. Someone else gets the box.

## 🚀 Projects

### Work in Progress ⚠ private repo ⚠

- **[LCARS-fleet](https://github.com/zurp-embedded/LCARS-fleet)** — *Lightweight Contained Agent Resilient System.* Multi-agent **fleet runtime** for Claude Code. ~1 MB of bash, zero framework, NASA-grade corpus discipline. The agent is **contained** (a wall, not a prompt) and the system is **resilient** (automatic recovery on failure). Low-tech agentic orchestration, moon-shot quality, built solo.

### Released ✅

*Soon ©️*

---

<div align="center">

*zUrp Embedded — a division of zUrp Industries.*

</div>
`;

test('10. the organisation README comes out as it was before the engine, but for the list of projects (from the catalog), the qualifier of its WiP title, the generation comment, the plate in its header, and the affiliation of its signature', async () => {
  const root = tempRoot();
  const { snapshotFile, products } = await built(root);
  const out = join(root, 'kit');
  execFileSync(process.execPath, [join(ROOT, 'zurp-o-matic', 'readme-kit.mjs'), '--catalog', snapshotFile, '--out', out], { stdio: 'pipe' });
  const generated = readFileSync(join(out, 'profile', 'README.md'), 'utf8');
  // The one line of its own: the generation comment, first.
  const [comment, ...rest] = generated.split('\n');
  assert.match(comment, /^<!-- zUrp-Embedded\/\.github → profile\/README\.md — generated by zurp-o-matic\/readme-kit\.mjs .* -->$/);
  const body = rest.join('\n');
  // Header, image, badges, « Hi here »: identical up to the projects.
  const projects = '## 🚀 Projects\n\n';
  const head = ORG_README_BEFORE.slice(0, ORG_README_BEFORE.indexOf(projects) + projects.length);
  assert.equal(body.slice(0, head.length), head, 'header, image, three badges and « Hi here » as before');
  // The header's image is the plate the site serves, named by the site's name; the old image is gone.
  const images = [...body.slice(0, head.length).matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  assert.deepEqual(images, ['<img src="https://zurp-embedded.github.io/brand/zurp-plate.webp" alt="zUrp Embedded" width="400">'], 'one image in the header: the plate');
  assert.doesNotMatch(generated, /Low_tech_DIY|low-tech-diy|Nyan/i, 'nothing left of the Low-Tech & DIY image');
  // The WiP title, with the qualifier of the architect's decision.
  assert.ok(body.startsWith(`${head}### Work in Progress ⚠ NOT YET VALIDATED ⚠\n\n`), 'the WiP title');
  // The released part and the footer: identical (the simulator holds no released product).
  assert.ok(!products.some((p) => p.status === 'released'), 'no released product in the simulator');
  const tail = ORG_README_BEFORE.slice(ORG_README_BEFORE.indexOf('### Released ✅'));
  assert.ok(body.endsWith(tail), 'Released, « Soon », the signature and the footer as before');
  // Between the two: only the list of projects, from the catalog — one entry per product.
  const list = body.slice(head.length, body.length - tail.length);
  for (const p of products) assert.ok(list.includes(`>${p.name}</a>`), `${p.name} listed`);
  assert.doesNotMatch(list, /LCARS/, 'LCARS-fleet has no 9_Assets/: it leaves the README');
});

// The optional data of a sheet: its measurements, its file status, its install command — opaque for
// the engine (zurp-o-matic.yml), judged by the site's interpretation (src/lib/sheet-data.mjs through
// src/lib/interpretation.mjs). A wrong one never skips the product: it is left out, and reported.
const DATA = `measurements:
  conditions:
    machine: Bench box
    runs: 7
    statistic: median
    date: 2026-11-20
    commit: 'abcdef1'
  results:
    - quantity: Decode
      value: 400
      unit: µs
      protocol: BENCHMARKS.md#decode
      reference: { name: Upstream, value: 1000, better: lower }
    - quantity: Size
      value: 12
      unit: KB
      protocol: https://example.org/size
fileStatus:
  - { state: done, text: Parser. }
installCommand: pio pkg install gizmo
`;
const NEW_KEYS = ['measurements', 'fileStatus', 'installCommand'];
/**
 * The keys of a product without the sheet data, as the pages read it: the engine's product (its base
 * and the organisation's fields, zurp-o-matic/catalog/schema.mjs) and what the site's interpretation
 * adds (`hardwareLicense`, `install`); `basedOn` only when its sheet has one.
 */
const KEYS_BEFORE = ['slug', 'origin', 'name', 'section', 'status', 'tagline', 'slogan', 'category', 'description', 'posterAlt', 'accent', 'repo', 'release', 'license', 'artifacts', 'repoFiles', 'manual', 'posterPath', 'posterFile', 'readmeImagePath', 'iconPath', 'iconFile', 'hardwareLicense', 'install'];
/** A sheet carrying `results` (YAML items) under valid conditions. */
const withResults = (results) => `${VALID_SHEET}measurements:
  conditions: { machine: m, runs: 1, statistic: median, date: 2026-11-20, commit: 'abcdef1' }
  results:
${results}`;
/** A product's problems of sheet data, flattened. */
const dataProblems = (r, repo) => r.sheetDataProblems.filter((d) => d.repo === repo).flatMap((d) => d.problems);

// 11 ------------------------------------------------------------------------------------------------
test('11. a sheet without measurements, file status or install command stays valid and reads as before; the three data change nothing else of the product; every product of the simulator but Gremlin, Mirage, Chimera, Basilisk and Wyvern (test 20) is published as before', async () => {
  const read = await readSim(makeSim({ plain: gizmo(), full: gizmo(VALID_SHEET + DATA) }));
  assert.deepEqual(read.skipped, [], 'neither sheet is skipped: the three fields are allowed');
  assert.deepEqual(read.sheetDataProblems, []);
  const by = Object.fromEntries(read.products.map((p) => [p.slug, p]));
  assert.deepEqual(NEW_KEYS.map((k) => by.plain[k]), [null, null, null], 'none declared: none published');
  const rest = ({ slug, origin, repo, posterFile, measurements, fileStatus, installCommand, ...others }) => others;
  assert.deepEqual(rest(by.full), rest(by.plain), 'the data change no other key of the product');

  const { products } = await built(tempRoot());
  // Basilisk writes its three data by language (ticket #57).
  const old = products.filter((p) => !['gremlin', 'mirage', 'chimera', 'wyvern', 'golem', 'sphinx', 'basilisk'].includes(p.slug));
  assert.equal(old.length, 7);
  for (const p of old) {
    const expected = [...KEYS_BEFORE, ...('basedOn' in p ? ['basedOn'] : []), ...NEW_KEYS].sort();
    assert.deepEqual(Object.keys(p).sort(), expected, `${p.slug}: the keys of before, and the three new ones`);
    assert.deepEqual(NEW_KEYS.map((k) => p[k]), [null, null, null], `${p.slug}: no sheet data`);
  }
});

// 12 ------------------------------------------------------------------------------------------------
test('12. a sheet carrying the three, valid, gets them in the built catalog and through the schema the pages read them with — Gremlin, the library of the simulator, exercises every case', async () => {
  const { products, sheetDataProblems } = await built(tempRoot());
  const g = products.find((p) => p.slug === 'gremlin');
  assert.ok(g, 'Gremlin is published');
  assert.equal(g.section, 'libraries');
  assert.notEqual(g.status, 'released', 'the organisation README expects no released product (test 10)');
  const repo = `${siteContent(ROOT).org.url.replace(/\/+$/, '')}/gremlin`;
  assert.equal(g.measurements.illustrative, false, 'its sheet does not say: measurements, not test data');
  assert.deepEqual(g.measurements.conditions, { machine: 'ESP32-S3 at 240 MHz, ESP-IDF 5.3', runs: 50, statistic: 'median', date: '2026-11-20', commit: '3f9c2e1' });
  const rows = g.measurements.results;
  assert.deepEqual(rows.map((r) => r.quantity), ['Decode time, 1 KB document', 'Throughput, streamed document', 'Flash footprint', 'Peak RAM, 1 KB document'], 'the measurement without a protocol is not published');
  assert.deepEqual(rows[0], {
    quantity: 'Decode time, 1 KB document',
    value: 412,
    unit: 'µs',
    protocol: { ref: 'BENCHMARKS.md#decode', url: `${repo}/blob/HEAD/BENCHMARKS.md#decode` },
    comparison: { name: 'ArduinoJson 7', value: 1030, better: 'lower', factor: 2.5, winner: 'product' },
  });
  assert.deepEqual([rows[1].comparison.better, rows[1].comparison.factor, rows[1].comparison.winner], ['higher', 2, 'product'], 'higher is better, the product wins');
  assert.deepEqual([rows[2].comparison.better, rows[2].comparison.winner], ['lower', 'reference'], 'the reference wins');
  assert.ok(Math.abs(rows[2].comparison.factor - 1.44898) < 1e-5, `14.2 KB against 9.8 KB: ${rows[2].comparison.factor}`);
  assert.equal(rows[2].protocol.url, `${repo}/blob/HEAD/7_Docs/footprint.md`);
  assert.equal(rows[3].comparison, null, 'no comparison: neither factor nor winner');
  assert.equal(rows[3].protocol.url, 'https://github.com/zUrp-Embedded/gremlin/blob/main/BENCHMARKS.md#ram', 'an https:// protocol is kept as is');
  assert.deepEqual(g.fileStatus.map((e) => e.state), ['done', 'in-progress', 'not-started', 'out-of-scope'], 'the four states of the file');
  assert.ok(g.fileStatus.every((e) => e.text.length > 0));
  assert.equal(g.installCommand, 'pio pkg install --library "zurp-embedded/gremlin"');
  assert.deepEqual(sheetDataProblems.map((r) => r.repo), ['gremlin'], 'only Gremlin has a datum left out: its measurement without a protocol');

  // zod drops in silence every key it does not declare: what the schema returns is all the page gets.
  const data = Object.fromEntries(NEW_KEYS.map((k) => [k, g[k]]));
  assert.deepEqual(z.object(sheetDataSchema(z)).parse(data), data, 'every key of the three data passes the schema');
  for (const p of products) assert.doesNotThrow(() => z.object(sheetDataSchema(z)).parse(Object.fromEntries(NEW_KEYS.map((k) => [k, p[k]]))), p.slug);
  // The collection of the engine carries them as written (opaque): the pages read them once the site
  // has judged them, through this schema (src/lib/interpretation.mjs, withInterpretation — what
  // src/data/catalog.ts and scripts/check-dist.mjs call).
  assert.deepEqual(['measurements', 'fileStatus', 'installCommand'].map((k) => CONFIG.sheetFields[k]?.type), ['opaque', 'opaque', 'opaque'], 'the engine passes the three on as written');
  assert.deepEqual(pageSheetData(g, 'gremlin'), data, 'what the pages read: the three data, through the schema');
  const off = { ...data, measurements: { ...data.measurements, illustrative: undefined } };
  assert.throws(() => pageSheetData(off, 'gremlin'), /gremlin: .*measurements\.illustrative/, 'a datum off the schema fails, naming the product and the key');
  const interpretation = readFileSync(join(ROOT, 'src', 'lib', 'interpretation.mjs'), 'utf8');
  const withInterpretationCode = interpretation.slice(interpretation.indexOf('export function withInterpretation('), interpretation.indexOf('export function pageSheetData('));
  assert.match(withInterpretationCode, /\.\.\.pageSheetData\(fields, product\.slug\)/, 'withInterpretation gives the pages the three data through the schema');
  for (const file of ['src/data/catalog.ts', 'scripts/check-dist.mjs']) assert.match(readFileSync(join(ROOT, file), 'utf8'), /withInterpretation\(product|withInterpretation\(p,/, `${file} reads the catalog through withInterpretation`);
});

// 13 ------------------------------------------------------------------------------------------------
test('13. no protocol, no line: a measurement without one is left out, the catalog report names it with its repository — through the real chain (readAndSnapshot, loadBuiltCatalog, catalogReport); the product and its other measurements are published', async () => {
  const root = tempRoot();
  const catalog = await built(root);
  const g = catalog.products.find((p) => p.slug === 'gremlin');
  assert.equal(g.measurements.results.length, 4);
  assert.ok(!g.measurements.results.some((r) => r.quantity.startsWith('Encode time')), 'absent from the built catalog');
  // The report of the engine (E12: it no longer sums up the data of each product): what the site's
  // interpretation left out is a part left out by the organisation, its message the site's, the
  // repository named — and Gremlin is published, with that part left out.
  const report = catalogReport(catalog.built);
  const left = report.warnings.filter((w) => w.startsWith('left out by the organisation (product published) — ') && w.includes(`(${SHEET})`));
  assert.deepEqual(left, ['left out by the organisation (product published) — repository gremlin (9_Assets/zurp.yml): field `measurements`, result 5 ("Encode time, 1 KB document"): `protocol`: missing — no protocol, no line — not published']);
  assert.deepEqual(
    // Golem and Sphinx aside, their sheet out of the vocabulary on purpose (test 19).
    catalog.problems.filter((p) => p.file === SHEET && !['golem', 'sphinx'].includes(p.repo)).map((p) => [p.kind, p.repo, p.field]),
    [['poster-left-out', 'berserker', 'poster'], ['org-left-out', 'gremlin', 'measurements'], ['sheet-field-missing', 'wyvern', 'tagline'], ['sheet-field-missing', 'wyvern', 'category']],
    'one part of a sheet left out by the organisation, of Gremlin, its field named — beside Berserker, the simulator\'s product without a poster, and Wyvern, whose sheet writes neither of the two fields the organisation expects (test 20)',
  );
  assert.match(report.lines[0], / 14 product\(s\) published, 0 skipped, .* 1 part\(s\) left out /, 'every product published, one part left out');
  assert.match(report.lines.find((l) => l.startsWith('  gremlin ')), /a part LEFT OUT \(problems below\)$/);
  assert.match(report.markdown, /### Parts left out by the organisation \(the product is published\)\n\n- repository gremlin \(9_Assets\/zurp\.yml\): field `measurements`, result 5 \("Encode time, 1 KB document"\): `protocol`: missing/);

  const sim = makeSim({ alpha: gizmo(withResults(`    - { quantity: With, value: 1, unit: s, protocol: P.md }
    - { quantity: Without, value: 2, unit: s }
    - { quantity: Empty, value: 3, unit: s, protocol: '' }
`)) });
  const r = await readSim(sim);
  assert.deepEqual(r.products.map((p) => p.slug), ['alpha'], 'the product is published');
  assert.deepEqual(r.products[0].measurements.results.map((m) => m.quantity), ['With']);
  assert.deepEqual(dataProblems(r, 'alpha').map((p) => p.match(/^repository alpha .*result \d \("(\w+)"\): `protocol`: missing/)?.[1]), ['Without', 'Empty']);
});

// 14 ------------------------------------------------------------------------------------------------
test('14. a malformed measurement (value not a number, incomplete comparison, protocol out of form, unknown field) or file status entry (state outside the four) is left out and reported; wrong conditions leave out the whole set; the product is always published', async () => {
  const sheet = withResults(`    - { quantity: Good, value: 1, unit: s, protocol: P.md }
    - { quantity: Text, value: fast, unit: s, protocol: P.md }
    - { quantity: NoBetter, value: 1, unit: s, protocol: P.md, reference: { name: R, value: 2 } }
    - { quantity: NoValue, value: 1, unit: s, protocol: P.md, reference: { name: R, better: lower } }
    - { quantity: NoName, value: 1, unit: s, protocol: P.md, reference: { value: 2, better: lower } }
    - { quantity: Sideways, value: 1, unit: s, protocol: P.md, reference: { name: R, value: 2, better: sideways } }
    - { quantity: Absolute, value: 1, unit: s, protocol: /P.md }
    - { quantity: Parent, value: 1, unit: s, protocol: ../P.md }
    - { quantity: Http, value: 1, unit: s, protocol: 'http://example.org/p' }
    - { quantity: Script, value: 1, unit: s, protocol: 'javascript:alert(1)' }
    - { quantity: Typo, value: 1, unit: s, protocol: P.md, unti: s }
    - { quantity: Zero, value: 0, unit: s, protocol: P.md, reference: { name: R, value: 2, better: lower } }
fileStatus:
  - { state: done, text: Kept. }
  - { state: wip, text: Not a state. }
  - { state: done }
installCommand: [not, a, text]
`);
  const r = await readSim(makeSim({ alpha: gizmo(sheet) }));
  assert.deepEqual(r.products.map((p) => p.slug), ['alpha'], 'the product is published');
  assert.deepEqual(r.skipped, []);
  const p = r.products[0];
  assert.deepEqual(p.measurements.results.map((m) => m.quantity), ['Good']);
  assert.deepEqual(p.fileStatus, [{ state: 'done', text: 'Kept.' }]);
  assert.equal(p.installCommand, null);
  const problems = dataProblems(r, 'alpha');
  const about = (label) => problems.filter((x) => x.includes(`("${label}")`));
  for (const [label, why] of [
    ['Text', /`value`: "fast" is not a number/],
    ['NoBetter', /`reference\.better`: \(missing\) is not one of: lower, higher/],
    ['NoValue', /`reference\.value`: \(missing\) is not a number/],
    ['NoName', /`reference\.name`: missing/],
    ['Sideways', /`reference\.better`: "sideways"/],
    ['Absolute', /`protocol`: "\/P\.md" must be a path inside the repository/],
    ['Parent', /`protocol`: "\.\.\/P\.md" must be a path inside the repository/],
    ['Http', /`protocol`: "http:\/\/example\.org\/p" is not an https:\/\/ URL/],
    ['Script', /`protocol`: "javascript:alert\(1\)" is not an https:\/\/ URL/],
    ['Typo', /`unti`: unknown field/],
    ['Zero', /a comparison needs two values > 0/],
  ]) {
    assert.equal(about(label).length, 1, `${label}: one problem reported`);
    assert.match(about(label)[0], new RegExp(`^repository alpha \\(9_Assets/zurp\\.yml\\): field \`measurements\`, result \\d+ .*${why.source}.* — not published$`), label);
  }
  assert.ok(problems.some((x) => /^repository alpha .*field `fileStatus`, entry 2: `state`: "wip" is not one of: done, in-progress, not-started, out-of-scope — not published$/.test(x)));
  assert.ok(problems.some((x) => /field `fileStatus`, entry 3: `text`: must be a non-empty text/.test(x)));
  assert.ok(problems.some((x) => /field `installCommand`: must be a non-empty text — not published$/.test(x)));
  assert.equal(problems.length, 14, problems.join('\n'));

  // Conditions: all five, of their form — or no measurement is published.
  const conditions = (c) => `${VALID_SHEET}measurements:\n  conditions: ${c}\n  results:\n    - { quantity: Q, value: 1, unit: s, protocol: P.md }\n`;
  const bad = {
    noMachine: conditions(`{ runs: 1, statistic: median, date: 2026-11-20, commit: 'abcdef1' }`),
    zeroRuns: conditions(`{ machine: m, runs: 0, statistic: median, date: 2026-11-20, commit: 'abcdef1' }`),
    badDate: conditions(`{ machine: m, runs: 1, statistic: median, date: 'yesterday', commit: 'abcdef1' }`),
    badCommit: conditions(`{ machine: m, runs: 1, statistic: median, date: 2026-11-20, commit: 1234567 }`),
    noConditions: `${VALID_SHEET}measurements:\n  results:\n    - { quantity: Q, value: 1, unit: s, protocol: P.md }\n`,
    good: conditions(`{ machine: m, runs: 1, statistic: median, date: '2026-11-20', commit: 'abcdef1' }`),
  };
  const c = await readSim(makeSim(Object.fromEntries(Object.entries(bad).map(([k, v]) => [k.toLowerCase(), gizmo(v)]))));
  assert.deepEqual(c.products.map((p) => p.slug).sort(), Object.keys(bad).map((k) => k.toLowerCase()).sort(), 'every product is published');
  for (const p of c.products) {
    if (p.slug === 'good') assert.equal(p.measurements.conditions.date, '2026-11-20', 'a quoted date is read as a date');
    else {
      assert.equal(p.measurements, null, `${p.slug}: no measurement without its conditions`);
      assert.match(dataProblems(c, p.slug).join('\n'), new RegExp(`^repository ${p.slug} .*field \`measurements\`: .*conditions.* — no measurement published$`), p.slug);
    }
  }
});

// 15 ------------------------------------------------------------------------------------------------
test('15. the gap is deduced, never declared: a factor ≥ 1 and the side that wins, right whichever way wins and when the reference wins; none without a comparison; a declared gap is refused', async () => {
  // The four ways, in figures written by hand (factor = the larger value over the smaller).
  assert.deepEqual(deducedGap(400, 1000, 'lower'), { factor: 2.5, winner: 'product' });
  assert.deepEqual(deducedGap(1000, 400, 'higher'), { factor: 2.5, winner: 'product' });
  assert.deepEqual(deducedGap(1000, 400, 'lower'), { factor: 2.5, winner: 'reference' });
  assert.deepEqual(deducedGap(400, 1000, 'higher'), { factor: 2.5, winner: 'reference' });
  assert.deepEqual(deducedGap(7, 7, 'lower'), { factor: 1, winner: 'tie' });
  // A factor the page writes 1.0 is a tie, the factor kept unrounded (ticket #196); written 1.1, one wins.
  for (const better of ['lower', 'higher']) {
    assert.deepEqual(deducedGap(10, 10.2, better), { factor: 10.2 / 10, winner: 'tie' }, better);
    assert.deepEqual(deducedGap(10.2, 10, better), { factor: 10.2 / 10, winner: 'tie' }, better);
  }
  assert.deepEqual(deducedGap(10, 11, 'lower'), { factor: 1.1, winner: 'product' });
  assert.deepEqual(deducedGap(10, 11, 'higher'), { factor: 1.1, winner: 'reference' });

  const sheet = withResults(`    - { quantity: LowWins, value: 400, unit: s, protocol: P.md, reference: { name: R, value: 1000, better: lower } }
    - { quantity: HighWins, value: 30, unit: s, protocol: P.md, reference: { name: R, value: 10, better: higher } }
    - { quantity: RefWins, value: 10, unit: s, protocol: P.md, reference: { name: R, value: 40, better: higher } }
    - { quantity: Alone, value: 5, unit: s, protocol: P.md }
    - { quantity: Declared, value: 400, unit: s, protocol: P.md, factor: 9, reference: { name: R, value: 1000, better: lower } }
    - { quantity: DeclaredInRef, value: 400, unit: s, protocol: P.md, reference: { name: R, value: 1000, better: lower, winner: reference } }
`);
  const r = await readSim(makeSim({ alpha: gizmo(sheet), bravo: gizmo(`${VALID_SHEET}factor: 2\n`) }));
  const p = r.products.find((x) => x.slug === 'alpha');
  const by = Object.fromEntries(p.measurements.results.map((m) => [m.quantity, m.comparison]));
  assert.deepEqual(Object.keys(by), ['LowWins', 'HighWins', 'RefWins', 'Alone'], 'a measurement that declares its gap is not published');
  assert.deepEqual([by.LowWins.factor, by.LowWins.winner], [2.5, 'product']);
  assert.deepEqual([by.HighWins.factor, by.HighWins.winner], [3, 'product']);
  assert.deepEqual([by.RefWins.factor, by.RefWins.winner], [4, 'reference']);
  for (const m of Object.values(by).filter(Boolean)) assert.ok(m.factor >= 1);
  assert.equal(by.Alone, null, 'no comparison: neither factor nor winner');
  const problems = dataProblems(r, 'alpha');
  assert.match(problems.find((x) => x.includes('("Declared")')), /`factor`: not allowed \(the factor is deduced from the two values\) — not published$/);
  assert.match(problems.find((x) => x.includes('("DeclaredInRef")')), /`reference`: `winner`: not allowed \(the side that wins is deduced/);
  assert.equal(problems.length, 2);
  // At the root of the sheet, a gap is a field the sheet does not know: ignored by the engine, the
  // product published without it, and said (the engine's doctrine « blocking by danger only »).
  assert.deepEqual(r.skipped, []);
  assert.ok(!('factor' in r.products.find((x) => x.slug === 'bravo')), 'never published');
  assert.deepEqual(kindByRepo(r.problems, 'sheet-field-ignored'), [{ repo: 'bravo', problems: [`repository bravo (${SHEET}): field \`factor\`: unknown field — ignored, the product is published without it`] }]);
});

// 16 ------------------------------------------------------------------------------------------------
test('16. test data (ticket #19): `measurements.illustrative` is an optional boolean, false when absent; anything else leaves out the whole set, named in the catalog report, the product published — Mirage, the library of the simulator, declares it', async () => {
  const set = (line) => `${VALID_SHEET}measurements:
${line}  conditions: { machine: m, runs: 1, statistic: median, date: 2026-11-20, commit: 'abcdef1' }
  results:
    - { quantity: Q, value: 1, unit: s, protocol: P.md, reference: { name: R, value: 2, better: lower } }
`;
  const sheets = {
    yes: set('  illustrative: true\n'),
    no: set('  illustrative: false\n'),
    absent: set(''),
    text: set("  illustrative: 'yes'\n"),
    yaml11: set('  illustrative: yes\n'),
    number: set('  illustrative: 1\n'),
    empty: set('  illustrative:\n'),
  };
  const r = await readSim(makeSim(Object.fromEntries(Object.entries(sheets).map(([k, v]) => [k, gizmo(v)]))));
  assert.deepEqual(r.skipped, [], 'the field is allowed');
  assert.deepEqual(r.products.map((p) => p.slug).sort(), Object.keys(sheets).sort(), 'every product is published');
  const by = Object.fromEntries(r.products.map((p) => [p.slug, p]));
  assert.equal(by.yes.measurements.illustrative, true);
  assert.equal(by.no.measurements.illustrative, false);
  assert.equal(by.absent.measurements.illustrative, false, 'absent: false');
  // Apart from the field, the three sets read the same: the gap deduced, the conditions, the results
  // (each protocol linked in its own repository, the one difference of the three products).
  const rest = (slug) => {
    const { illustrative, ...others } = by[slug].measurements;
    return JSON.parse(JSON.stringify(others).replaceAll(`/zUrp-Embedded/${slug}/`, '/zUrp-Embedded/<repo>/'));
  };
  assert.match(by.yes.measurements.results[0].protocol.url, /\/zUrp-Embedded\/yes\/blob\/HEAD\/P\.md$/);
  assert.deepEqual(rest('yes'), rest('absent'));
  assert.deepEqual(rest('no'), rest('absent'));
  assert.deepEqual(by.yes.measurements.results[0].comparison, { name: 'R', value: 2, better: 'lower', factor: 2, winner: 'product' }, 'test data keep their deduced gap');
  for (const slug of ['yes', 'no', 'absent']) assert.deepEqual(dataProblems(r, slug), [], slug);
  for (const [slug, shown] of [['text', '"yes"'], ['yaml11', '"yes"'], ['number', '1'], ['empty', 'null']]) {
    assert.equal(by[slug].measurements, null, `${slug}: never published, not as test data nor as measurements`);
    assert.deepEqual(dataProblems(r, slug), [`repository ${slug} (9_Assets/zurp.yml): field \`measurements\`: \`illustrative\`: ${shown} is not true or false — no measurement published`], slug);
  }
  // Through the schema of the content collection: zod would drop an undeclared key in silence.
  const data = (p) => ({ measurements: p.measurements, fileStatus: p.fileStatus, installCommand: p.installCommand });
  assert.equal(z.object(sheetDataSchema(z)).parse(data(by.yes)).measurements.illustrative, true);
  assert.throws(() => z.object(sheetDataSchema(z)).parse({ ...data(by.yes), measurements: { ...by.yes.measurements, illustrative: undefined } }), /illustrative/, 'a published set always says');

  // The simulator: Mirage declares it, Gremlin does not; the report names the bad value with its repository.
  const catalog = await built(tempRoot());
  const mirage = catalog.products.find((p) => p.slug === 'mirage');
  assert.equal(mirage.measurements.illustrative, true);
  assert.deepEqual(mirage.measurements.results.map((m) => m.comparison && [m.comparison.name, m.comparison.winner]), [['Lorem Stack 1.0', 'product'], ['Ipsum Coadd 2.3', 'reference'], null]);
  assert.equal(catalog.products.find((p) => p.slug === 'gremlin').measurements.illustrative, false);
  const bad = await built(tempRoot((sim) => {
    const file = join(sim, 'repos', 'mirage', '9_Assets', 'zurp.yml');
    writeFileSync(file, readFileSync(file, 'utf8').replace('  illustrative: true', '  illustrative: "true"'));
  }));
  assert.equal(bad.products.find((p) => p.slug === 'mirage').measurements, null);
  assert.ok(catalogReport(bad.built).warnings.includes('left out by the organisation (product published) — repository mirage (9_Assets/zurp.yml): field `measurements`: `illustrative`: "true" is not true or false — no measurement published'));
});

// 17 ------------------------------------------------------------------------------------------------
test('17. MET-03: a zero or negative value, a reference at zero, a value that is not a finite number publish no comparison and no division; a measurement without a reference publishes no verdict', async () => {
  const sheet = withResults(`    - { quantity: Good, value: 3, unit: s, protocol: P.md, reference: { name: R, value: 6, better: lower } }
    - { quantity: ZeroValue, value: 0, unit: s, protocol: P.md, reference: { name: R, value: 2, better: lower } }
    - { quantity: ZeroRef, value: 2, unit: s, protocol: P.md, reference: { name: R, value: 0, better: higher } }
    - { quantity: Negative, value: 2, unit: s, protocol: P.md, reference: { name: R, value: -4, better: lower } }
    - { quantity: InfValue, value: .inf, unit: s, protocol: P.md }
    - { quantity: NanRef, value: 2, unit: s, protocol: P.md, reference: { name: R, value: .nan, better: lower } }
    - { quantity: TextRef, value: 2, unit: s, protocol: P.md, reference: { name: R, value: '4', better: lower } }
    - { quantity: NoRef, value: 0, unit: s, protocol: P.md }
`);
  const r = await readSim(makeSim({ alpha: gizmo(sheet) }));
  const p = r.products[0];
  assert.deepEqual(p.measurements.results.map((m) => m.quantity), ['Good', 'NoRef'], 'only the measurements that can be read are published');
  assert.deepEqual(p.measurements.results[0].comparison, { name: 'R', value: 6, better: 'lower', factor: 2, winner: 'product' });
  assert.equal(p.measurements.results[1].comparison, null, 'no reference: a value alone, no verdict');
  assert.equal(p.measurements.results[1].value, 0, 'a value of zero alone is shown as a value, never as a gain or a loss');
  for (const m of p.measurements.results) if (m.comparison) assert.ok(Number.isFinite(m.comparison.factor) && m.comparison.factor >= 1);
  const problems = dataProblems(r, 'alpha');
  const about = (label) => problems.filter((x) => x.includes(`("${label}")`));
  for (const [label, why] of [
    ['ZeroValue', /a comparison needs two values > 0 \(the factor is a ratio\), not 0 and 2/],
    ['ZeroRef', /a comparison needs two values > 0 \(the factor is a ratio\), not 2 and 0/],
    ['Negative', /a comparison needs two values > 0 \(the factor is a ratio\), not 2 and -4/],
    // An unquoted `.inf` or `.nan` is the text written (the engine reads a sheet without YAML's
    // numbers that are not finite): named as written, left out like any text where a number is due.
    ['InfValue', /`value`: "\.inf" is not a number/],
    ['NanRef', /`reference\.value`: "\.nan" is not a number/],
    ['TextRef', /`reference\.value`: "4" is not a number/],
  ]) {
    assert.equal(about(label).length, 1, `${label}: one problem reported\n${problems.join('\n')}`);
    assert.match(about(label)[0], why, label);
    assert.match(about(label)[0], / — not published$/, label);
  }
  assert.equal(problems.length, 6, problems.join('\n'));
});

// 18 ------------------------------------------------------------------------------------------------
test('18. Mustache is pinned to the exact version of the lockfile: the guard of the README kit leans on its internals (zurp-o-matic/readme-kit.mjs: Context.lookup, Writer.renderPartial)', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  const lock = JSON.parse(readFileSync(join(ROOT, 'package-lock.json'), 'utf8'));
  const locked = lock.packages['node_modules/mustache'].version;
  assert.match(locked, /^\d+\.\d+\.\d+$/);
  assert.equal(pkg.dependencies.mustache, locked, 'package.json: an exact version, the lockfile’s — no range');
  assert.equal(lock.packages[''].dependencies.mustache, locked, 'package-lock.json: the root’s declaration, the same');
  assert.equal(JSON.parse(readFileSync(join(ROOT, 'node_modules', 'mustache', 'package.json'), 'utf8')).version, locked, 'the version installed by npm ci');
});

// 19 ------------------------------------------------------------------------------------------------
test('19. a section and a status out of the vocabulary are published as written, each said by a notice `sheet-off-vocabulary` of the catalog report, no product skipped (zurp-o-matic 19ef48c; the simulator\'s Sphinx and Golem); zurp-o-matic.yml declares no fallback and no requirement of a nature — through the real chain', async () => {
  const raw = readFileSync(join(ROOT, 'zurp-o-matic.yml'), 'utf8');
  assert.doesNotMatch(raw, /^\s*(fallbackSection|fallbackStatus|natures)\s*:/m, 'zurp-o-matic.yml: neither `fallbackSection`, `fallbackStatus` nor a section `natures`');
  assert.deepEqual(Object.keys(CONFIG.vocabulary), ['sections', 'statuses', 'manualTabs']);
  assert.equal(CONFIG.strict, false, 'the strict mode stays off');
  for (const [repo, field, value] of [['sphinx', 'section', 'observatories'], ['golem', 'status', 'retired']]) {
    const sheet = readFileSync(join(SIM, 'repos', repo, '9_Assets', 'zurp.yml'), 'utf8');
    assert.match(sheet, new RegExp(`^${field}: ${value}\\b`, 'm'), `${repo} writes \`${field}: ${value}\``);
    assert.ok(!CONFIG.vocabulary[`${field === 'section' ? 'sections' : 'statuses'}`].includes(value), `${value}: out of the vocabulary`);
  }

  const catalog = await built(tempRoot());
  const by = Object.fromEntries(catalog.products.map((p) => [p.slug, p]));
  assert.deepEqual([by.sphinx?.section, by.golem?.status], ['observatories', 'retired'], `each published, its value as written\n${catalog.problems.map((p) => p.message).join('\n')}`);
  assert.deepEqual(catalog.skipped, [], 'no product skipped');
  assert.deepEqual(catalog.problems.filter((p) => p.kind === 'product-skipped'), []);
  assert.deepEqual(
    catalog.problems.filter((p) => p.kind === 'sheet-off-vocabulary').map((p) => [p.repo, p.field]).sort(),
    [['golem', 'status'], ['sphinx', 'section']],
    'one notice each, its field named',
  );
  // The catalog's order: the known sections in their order, then Sphinx's.
  assert.deepEqual([...new Set(catalog.products.map((p) => p.section))], [...CONFIG.vocabulary.sections.filter((id) => catalog.products.some((p) => p.section === id)), 'observatories']);
  assert.deepEqual(catalog.sections.map((s) => s.id), [...CONFIG.vocabulary.sections, 'observatories'], 'the sections of the built catalog: the vocabulary\'s, then the one out of it');
  const report = catalogReport(catalog.built);
  const off = report.warnings.filter((w) => w.startsWith('section or status out of the vocabulary (product published as written) — '));
  assert.equal(off.length, 2, report.warnings.join('\n'));
  assert.ok(off.some((w) => /repository golem \(9_Assets\/zurp\.yml\): field `status`: "retired" is not a status of the vocabulary/.test(w)), off.join('\n'));
  assert.ok(off.some((w) => /repository sphinx \(9_Assets\/zurp\.yml\): field `section`: "observatories" is not a section of the vocabulary/.test(w)), off.join('\n'));
  assert.match(report.markdown, /### Sections or statuses out of the vocabulary \(the product is published with them as written\)\n\n- repository (golem|sphinx) /);
  assert.match(report.lines[0], / 0 skipped,/, report.lines[0]);
});

// 20 ------------------------------------------------------------------------------------------------
/** The fields of a sheet that are the organisation's own (zurp-o-matic.yml `sheetFields`) before the three data of the Bureau. */
const ORG_FIELDS = ['tagline', 'slogan', 'category', 'description', 'posterAlt', 'accent'];
/** The fields of the organisation it expects (ticket #58, the theme's baseline): said missing when not written, the product published. */
const EXPECTED_FIELDS = ['tagline', 'category'];
test('20. the organisation expects `tagline` and `category`, and only them (ticket #58); every other field of the organisation is optional (the human\'s decision, 2026-12-03): Wyvern, a sheet writing none of them, with a poster, is published — no product skipped, each expected field said missing once in the report, no other product said missing anything (Basilisk writing both by language), its README line without a tagline nor the « — » that introduces it, the example sheet asking for the two and showing the others optional, the check of a member warning of the two and passing', async () => {
  for (const k of ORG_FIELDS) {
    const expected = EXPECTED_FIELDS.includes(k);
    assert.equal(CONFIG.sheetFields[k]?.optional ?? false, !expected, `zurp-o-matic.yml: \`sheetFields.${k}\` is declared, ${expected ? 'expected (not optional)' : 'optional'}`);
  }
  const sheet = readFileSync(join(SIM, 'repos', 'wyvern', '9_Assets', 'zurp.yml'), 'utf8');
  for (const k of Object.keys(CONFIG.sheetFields)) assert.doesNotMatch(sheet, new RegExp(`^${k}:`, 'm'), `Wyvern's sheet writes no \`${k}\``);

  // Through the real chain: published, with its poster, and no `product-skipped` in the report.
  const root = tempRoot();
  const catalog = await built(root);
  const { products, snapshotFile } = catalog;
  const wyvern = products.find((p) => p.slug === 'wyvern');
  assert.ok(wyvern, `Wyvern is published\n${catalog.problems.map((p) => p.message).join('\n')}`);
  assert.equal(wyvern.posterPath, '9_Assets/wyvern.png', 'with its poster');
  for (const k of ORG_FIELDS) assert.equal(wyvern[k] ?? null, null, `no \`${k}\` in the built catalog, nothing in its place`);
  assert.deepEqual(catalog.problems.filter((p) => p.repo === 'wyvern' && p.kind === 'product-skipped'), []);
  const report = catalogReport(catalog.built);
  assert.match(report.lines[0], / 0 skipped,/, report.lines[0]);

  // Each expected field it does not write: said once, `sheet-field-missing`, the product published
  // without it — the field that would be optional said by nothing (schema.mjs of the engine).
  const missing = catalog.problems.filter((p) => p.kind === 'sheet-field-missing');
  assert.deepEqual(missing.map((p) => [p.repo, p.field]), EXPECTED_FIELDS.map((k) => ['wyvern', k]), `the expected fields Wyvern does not write, and nothing else\n${missing.map((p) => p.message).join('\n')}`);
  for (const k of EXPECTED_FIELDS) {
    const said = report.warnings.filter((w) => w.startsWith('field of the sheet expected, missing (product published without it) — repository wyvern (9_Assets/zurp.yml): ') && w.includes(`field \`${k}\`: missing — expected by the organisation, the product is published without it`));
    assert.equal(said.length, 1, `the report says Wyvern's \`${k}\` missing, once\n${report.warnings.join('\n')}`);
  }
  assert.match(report.markdown, /### Fields of a sheet expected and missing \(the product is published without them\)\n\n- repository wyvern /);
  // A product writing both — Basilisk, by language — is said missing nothing.
  const basilisk = products.find((p) => p.slug === 'basilisk');
  for (const k of EXPECTED_FIELDS) assert.ok(basilisk[k] && typeof basilisk[k] === 'object' && basilisk[k].en, `Basilisk writes \`${k}\` by language`);
  assert.deepEqual(catalog.problems.filter((p) => p.kind === 'sheet-field-missing' && p.repo !== 'wyvern'), [], 'no product writing both is said missing either');

  // The projects table of the organisation README: its line has no tagline and no « — »; a product
  // with one keeps it, as before.
  const out = join(root, 'kit');
  execFileSync(process.execPath, [join(ROOT, 'zurp-o-matic', 'readme-kit.mjs'), '--catalog', snapshotFile, '--out', out], { stdio: 'pipe' });
  const org = readFileSync(join(out, 'profile', 'README.md'), 'utf8');
  const line = (slug) => org.split('\n').find((l) => l.startsWith(`<td><b><a href="https://github.com/zUrp-Embedded/${slug}">`));
  assert.equal(line('wyvern'), '<td><b><a href="https://github.com/zUrp-Embedded/wyvern">Wyvern</a></b> <a href="https://zurp-embedded.github.io/wyvern/"><img src="https://img.shields.io/badge/-Website-181717" alt="Website"></a></td>');
  const kraken = products.find((p) => p.slug === 'kraken');
  assert.equal(line('kraken'), `<td><b><a href="https://github.com/zUrp-Embedded/kraken">Kraken</a></b> — ${kraken.tagline} <a href="https://zurp-embedded.github.io/kraken/"><img src="https://img.shields.io/badge/-Website-181717" alt="Website"></a><br><sub>Based on NAFAbox / Astralim</sub></td>`);
  assert.doesNotMatch(org, /\bundefined\b|\bnull\b/, 'no « undefined » nor « null » in the organisation README');

  // The example sheet the kit publishes (generated by the engine from the configuration): the two
  // expected fields required, written empty; every other optional, commented out.
  const example = readFileSync(join(out, 'readme-kit', '9_Assets', 'zurp.yml.example'), 'utf8');
  assert.match(example, /^# section — required;.*: one of `libraries`, `tools`, `homologation`, `future`\.$/m, 'the example lists the four sections (ticket #145)');
  for (const k of ORG_FIELDS) {
    if (EXPECTED_FIELDS.includes(k)) {
      assert.match(example, new RegExp(`^# ${k} — required;`, 'm'), `the example says \`${k}\` required`);
      assert.match(example, new RegExp(`^${k}:$`, 'm'), `the example asks for \`${k}\`, written empty`);
      assert.doesNotMatch(example, new RegExp(`^# ${k}:`, 'm'), `the example does not leave \`${k}\` commented out`);
    } else {
      assert.match(example, new RegExp(`^# ${k} — optional;`, 'm'), `the example says \`${k}\` optional`);
      assert.match(example, new RegExp(`^# ${k}:`, 'm'), `the example leaves \`${k}\` commented out`);
      assert.doesNotMatch(example, new RegExp(`^${k}:`, 'm'), `the example does not ask for \`${k}\``);
    }
  }

  // The check of a member, run with the site's configuration on Wyvern's repository: no error, a
  // warning for each expected field it does not write, word for word the build's, and it passes (no
  // kit compared: a folder that does not exist, never the network).
  const check = spawnSync(process.execPath, [join(ROOT, 'zurp-o-matic', 'member-check', 'check.mjs'), '--config', join(ROOT, 'zurp-o-matic.yml'), '--root', join(SIM, 'repos', 'wyvern'), '--kit', join(root, 'no-kit')], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ZURP_MEMBER_KIT: '' } });
  const said = `${check.stdout}${check.stderr}`;
  assert.equal(check.status, 0, said);
  assert.doesNotMatch(said, /^error:/m, said);
  for (const k of EXPECTED_FIELDS) {
    const line = missing.find((p) => p.field === k).message;
    assert.ok(said.split('\n').includes(`warning: ${line}`), `the check warns of Wyvern's \`${k}\`, the build's words\n${said}`);
  }
  assert.match(said, /the check passes$/m, said);
});

test('21. `section: homologation` is of the vocabulary (ticket #145): published at it, without a problem of its section; a misspelt one is still published as written, with its notice `sheet-off-vocabulary`', async () => {
  const sheet = (section) => VALID_SHEET.replace('section: libraries', `section: ${section}`);
  const { products, problems, skipped } = await readSim(makeSim({ alpha: gizmo(sheet('homologation')), bravo: gizmo(sheet('homologations')) }));
  assert.deepEqual(products.map((p) => [p.slug, p.section]).sort(), [['alpha', 'homologation'], ['bravo', 'homologations']]);
  assert.deepEqual(skipped, []);
  assert.deepEqual(problems.map((p) => [p.repo, p.kind, p.field]), [
    ['alpha', 'org-notice', null],
    ['bravo', 'sheet-off-vocabulary', 'section'],
    ['bravo', 'org-notice', null],
  ], 'nothing said of the section of alpha; of each, its sheet in one language (src/lib/expected-languages.mjs)');
});

// 22 ------------------------------------------------------------------------------------------------
test('22. the image a sheet names for its README (`readmeImage`): its block shows it in place of the poster, with or without a poster; absent from the repository, unreadable or out of 9_Assets/, the block is the one of a sheet without the field — the poster, else no image —, the product published and the report saying it; the organisation README shows none of these images', async () => {
  const PREVIEW = readFileSync(join(SIM, 'repos', 'gremlin', '9_Assets', 'gremlin-dashboard.png'));
  const root = tempRoot((sim) => {
    const assets = (repo) => join(sim, 'repos', repo, '9_Assets');
    const name = (repo, image) => writeFileSync(join(assets(repo), 'zurp.yml'), `${readFileSync(join(assets(repo), 'zurp.yml'), 'utf8').trimEnd()}\nreadmeImage: ${image}\n`);
    name('kraken', 'no-such-image.png'); // absent, its poster there
    name('kaiju', 'broken.png'); // there, not an image, its poster there
    writeFileSync(join(assets('kaiju'), 'broken.png'), 'not an image');
    name('unicorn', '../outside.png'); // out of the assets folder, though there
    writeFileSync(join(sim, 'repos', 'unicorn', 'outside.png'), PREVIEW);
    name('berserker', 'no-such-image.png'); // absent, and no poster either
    // A repository without a poster whose sheet names a good image, in a folder of its own.
    mkdirSync(join(sim, 'repos', 'gizmo', '9_Assets', 'shots'), { recursive: true });
    writeFileSync(join(assets('gizmo'), 'zurp.yml'), `${VALID_SHEET.replace('poster: poster.png\n', '')}readmeImage: shots/a&b.png\n`);
    writeFileSync(join(assets('gizmo'), 'shots', 'a&b.png'), PREVIEW);
  });
  const { snapshotFile, products, problems, skipped } = await built(root);
  assert.deepEqual(skipped, [], 'every product published');
  const by = Object.fromEntries(products.map((p) => [p.slug, p]));
  assert.deepEqual(
    ['gremlin', 'gizmo', 'kraken', 'kaiju', 'unicorn', 'berserker'].map((slug) => [slug, by[slug].readmeImagePath, by[slug].posterPath]),
    [
      ['gremlin', '9_Assets/gremlin-dashboard.png', '9_Assets/gremlin.png'],
      ['gizmo', '9_Assets/shots/a&b.png', null],
      ['kraken', null, '9_Assets/kraken.webp'],
      ['kaiju', null, '9_Assets/kaiju.webp'],
      ['unicorn', null, '9_Assets/unicorn.png'],
      ['berserker', null, null],
    ],
  );
  // Each image left out, said by a notice that names the field.
  assert.deepEqual(problems.filter((p) => p.field === 'readmeImage').map((p) => [p.repo, p.kind]).sort(), [
    ['berserker', 'readme-image-left-out'],
    ['kaiju', 'readme-image-left-out'],
    ['kraken', 'readme-image-left-out'],
    ['unicorn', 'sheet-field-left-out'],
  ]);

  const out = join(root, 'kit');
  execFileSync(process.execPath, [join(ROOT, 'zurp-o-matic', 'readme-kit.mjs'), '--catalog', snapshotFile, '--out', out], { stdio: 'pipe' });
  const header = (slug) => readFileSync(join(out, 'readme-kit', 'repos', `${slug}.md`), 'utf8').trim();
  // The image, in place of the poster: Gremlin has one, Gizmo has none; a name is escaped in the HTML.
  assert.equal(header('gremlin'), GREMLIN_HEADER);
  assert.equal(header('gizmo'), GREMLIN_HEADER.replaceAll('9_Assets/gremlin-dashboard.png', '9_Assets/shots/a&amp;b.png').replaceAll('gremlin', 'gizmo'));
  // Left out: byte for byte the block of a sheet without the field.
  assert.equal(header('kraken'), KRAKEN_HEADER, 'absent: the poster');
  assert.equal(header('kaiju'), KRAKEN_HEADER.replaceAll('kraken', 'kaiju'), 'unreadable: the poster');
  assert.equal(header('unicorn'), KRAKEN_HEADER.replaceAll('kraken', 'unicorn').replace('unicorn.webp', 'unicorn.png'), 'out of 9_Assets/: the poster');
  assert.equal(header('berserker'), BERSERKER_HEADER, 'absent, without a poster: no image');

  // The organisation README: the icon a sheet names for it, else the poster of a product that has one, at the site's address, and no other picture of a product.
  const orgReadme = readFileSync(join(out, 'profile', 'README.md'), 'utf8');
  const pictures = [...orgReadme.matchAll(/<img src="([^"]*)"/g)].map((m) => m[1]).filter((src) => !/^https:\/\/img\.shields\.io\/|\/brand\/zurp-plate\.webp$/.test(src));
  assert.deepEqual(pictures.sort(), products.filter((p) => p.iconPath !== null || p.posterPath !== null).map((p) => `https://zurp-embedded.github.io/brand/${p.iconPath === null ? 'posters' : 'icons'}/${p.slug}.webp`).sort());
  assert.doesNotMatch(orgReadme, /gremlin-dashboard|shots\/|9_Assets/, 'nothing of an image named for a README');
});

// 23 ------------------------------------------------------------------------------------------------
test('23. the case does not count in `section:` and `status:` (zurp-o-matic v1.0.0): written `Libraries` and `WIP`, the product carries the values of the vocabulary, nothing said of them; an accent does count', async () => {
  const sheet = (section, status) => VALID_SHEET.replace('section: libraries', `section: ${section}`).replace('status: wip', `status: ${status}`);
  const { products, problems } = await readSim(makeSim({ alpha: gizmo(sheet('Libraries', 'WIP')), bravo: gizmo(sheet('Librariés', 'Future')) }));
  assert.deepEqual(products.map((p) => [p.slug, p.section, p.status]).sort(), [['alpha', 'libraries', 'wip'], ['bravo', 'Librariés', 'future']]);
  assert.deepEqual(problems.filter((p) => p.kind === 'sheet-off-vocabulary').map((p) => [p.repo, p.field]), [['bravo', 'section']]);
});
