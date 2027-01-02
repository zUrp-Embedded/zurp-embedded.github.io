// The languages expected of a member, English and French (src/lib/expected-languages.mjs, the
// human's decision of 2026-12-28): the one notice of a product that misses one, through the real
// chain — a temporary simulator read by the engine with the site's configuration, its interpretation
// called. One test per case of what counts and of what does not; each message is written by hand.
// Run with `npm test`; no build needed.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import yaml from 'js-yaml';

import { CONFIG_FILE, parseConfig, readConfig } from '../zurp-o-matic/config.mjs';
import { simulatorBackend } from '../zurp-o-matic/catalog/source.mjs';
import { readRepoProducts } from '../zurp-o-matic/catalog/read.mjs';
import { SNAPSHOT_FILE, readAndSnapshot } from '../zurp-o-matic/catalog/loader.mjs';
import { EXPECTED_LANGS } from '../src/lib/expected-languages.mjs';
import { withInterpretation } from '../src/lib/interpretation.mjs';
import { SITE_LANGS } from '../src/lib/languages.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG = readConfig(ROOT);
const PNG = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#123456' } }).png().toBuffer();

const MEASURES = {
  conditions: { machine: 'ESP32-S3', runs: 50, statistic: 'median', date: '2026-11-20', commit: '3f9c2e1' },
  results: [{ quantity: 'Decode time', value: 412, unit: 'µs', protocol: 'BENCHMARKS.md' }],
};
const STATUS = [{ state: 'done', text: 'Parser.' }];
const both = (en, fr = en) => ({ en, fr });
/** A sheet complete in the two languages: a name or a joke, and the command, written once. */
const COMPLETE = {
  name: 'Gizmo',
  section: 'libraries',
  status: 'wip',
  poster: 'poster.png',
  tagline: both('A gizmo.', 'Un gizmo.'),
  slogan: 'Gizmo all the things',
  category: 'Gadget',
  description: both(['A paragraph.'], ['Un paragraphe.']),
  basedOn: 'Upstream',
  posterAlt: 'Gizmo.',
  measurements: both(MEASURES),
  fileStatus: both(STATUS),
  installCommand: 'pio pkg install gizmo',
};
/** Its manual, in the two languages. */
const MANUAL = ['overview.en.md', 'overview.fr.md', 'usage.en.md', 'usage.fr.md'];

/** A temporary simulator holding one product, `gizmo`: its sheet (COMPLETE, changed by `changes`; undefined: the field absent) and its manual's files. */
function simOf(changes = {}, manual = MANUAL) {
  const dir = mkdtempSync(join(tmpdir(), 'zurp-expected-'));
  const write = (path, content) => {
    mkdirSync(dirname(join(dir, 'repos', 'gizmo', path)), { recursive: true });
    writeFileSync(join(dir, 'repos', 'gizmo', path), content);
  };
  write('9_Assets/zurp.yml', yaml.dump(JSON.parse(JSON.stringify({ ...COMPLETE, ...changes }))));
  write('9_Assets/poster.png', PNG);
  for (const f of manual) write(`9_Assets/manual/${f}`, '## A section\n');
  return simulatorBackend(dir, { org: CONFIG.org });
}
/** The product read, and every problem of it. */
async function read(changes, manual) {
  const { products, problems } = await readRepoProducts(simOf(changes, manual), { config: CONFIG });
  assert.deepEqual(products.map((p) => p.slug), ['gizmo'], 'the product is published');
  return { product: products[0], problems };
}
const messages = async (changes, manual) => (await read(changes, manual)).problems.map((p) => [p.kind, p.message]);
/** The one problem expected of a product: the notice, `said` written by hand. */
const notice = (said) => [['org-notice', `repository gizmo: English and French are expected in the sheet and the manual — ${said} — published as written`]];

test('1. a product complete in the two languages: no notice, no problem at all; the languages expected are those of the site', async () => {
  assert.deepEqual(await messages(), []);
  assert.deepEqual(Object.keys(EXPECTED_LANGS), [...SITE_LANGS]);
});

test('2. a field written by language without one of the two counts, whatever the field but the install command and `description` — `slogan`, `category`, `basedOn`, `posterAlt` too', async () => {
  const VALUES = { tagline: 'x', slogan: 'x', category: 'x', basedOn: 'x', posterAlt: 'x', measurements: MEASURES, fileStatus: STATUS };
  for (const [field, value] of Object.entries(VALUES)) {
    assert.deepEqual(await messages({ [field]: { en: value } }), notice(`no French: field \`${field}\``), `${field}, in English only`);
    assert.deepEqual(await messages({ [field]: { fr: value } }), notice(`no English: field \`${field}\``), `${field}, in French only`);
    assert.deepEqual(await messages({ [field]: { de: value } }), notice(`no English nor French: field \`${field}\``), `${field}, in German only`);
    assert.deepEqual(await messages({ [field]: both(value) }), [], `${field}, in both`);
  }
});

test('3. `tagline`, `measurements` and `fileStatus` written once count: said written once, without a language, no language guessed', async () => {
  for (const [field, value] of Object.entries({ tagline: 'x', measurements: MEASURES, fileStatus: STATUS })) {
    assert.deepEqual(await messages({ [field]: value }), notice(`written once, without a language: field \`${field}\``), field);
  }
});

test('4. what does not count: `installCommand`, written once or in one language; `slogan`, `category`, `basedOn`, `posterAlt` written once', async () => {
  assert.deepEqual(await messages({ installCommand: 'pio pkg install' }), []);
  for (const lang of ['en', 'fr', 'de']) assert.deepEqual(await messages({ installCommand: { [lang]: 'pio pkg install' } }), [], `installCommand in ${lang} only`);
  for (const field of ['slogan', 'category', 'basedOn', 'posterAlt']) assert.deepEqual(await messages({ [field]: 'x' }), [], field);
});

test('4b. `description`, which the site shows nowhere, never counts: absent, written once, in one language only or in both, the product is published with it as written, without a problem of any kind', async () => {
  for (const description of [undefined, ['x'], { en: ['x'] }, { fr: ['x'] }, { de: ['x'] }, both(['x'])]) {
    const { product, problems } = await read({ description });
    const said = JSON.stringify(description) ?? 'absent';
    assert.deepEqual(problems, [], said);
    assert.deepEqual(product.description ?? undefined, description, `${said}: published as written`);
  }
  // Beside a field that counts, the notice names that one alone.
  assert.deepEqual(await messages({ tagline: 'x', description: ['x'] }), notice('written once, without a language: field `tagline`'));
  assert.deepEqual(await messages({ tagline: { en: 'x' }, description: { en: ['x'] } }), notice('no French: field `tagline`'));
});

test('4c. `icon`, a field of the engine, never counts: written once, nothing is said; by language, in one or in both, the engine leaves it out, and no language is asked for', async () => {
  assert.deepEqual(await messages({ icon: 'poster.png' }), []);
  for (const icon of [{ en: 'poster.png' }, { fr: 'poster.png' }, both('poster.png')]) {
    assert.deepEqual(await messages({ icon }), [['sheet-field-left-out', 'repository gizmo (9_Assets/zurp.yml): field `icon`: must name a file of 9_Assets/ — the field `icon` is left out, the product is published without it']]);
  }
});

test('5. a field absent does not count, nor a manual absent', async () => {
  for (const field of ['slogan', 'description', 'basedOn', 'posterAlt', 'measurements', 'fileStatus', 'installCommand']) assert.deepEqual(await messages({ [field]: undefined }), [], field);
  // The two fields the organisation expects: said missing by the engine, never of a language.
  for (const field of ['tagline', 'category']) assert.deepEqual((await messages({ [field]: undefined })).map(([kind]) => kind), ['sheet-field-missing'], field);
  assert.deepEqual(await messages({}, []), [], 'no manual');
});

test('6. a tab of the manual in one language counts, the language it misses named; a name out of the vocabulary is no tab', async () => {
  assert.deepEqual(await messages({}, ['usage.en.md']), notice('no French: tab `usage`'));
  assert.deepEqual(await messages({}, ['setup.fr.md']), notice('no English: tab `setup`'));
  assert.deepEqual(await messages({}, ['setup.de.md']), notice('no English nor French: tab `setup`'));
  assert.deepEqual(await messages({}, ['setup.de.md', 'setup.en.md']), notice('no French: tab `setup`'));
  assert.deepEqual((await messages({}, ['api.en.md'])).map(([, m]) => m), ['repository gizmo, 9_Assets/manual/api.en.md: "api" is no tab of the manual (overview, example, assembly, setup, usage) — not published']);
});

test('7. a regional tag is its language, as for the reader: `fr-CA` is French, `en-GB` English', async () => {
  assert.deepEqual(await messages({ tagline: { 'en-GB': 'x', 'fr-CA': 'x' } }, ['usage.en.md', 'usage.fr-CA.md']), []);
});

test('8. a datum one language of which is left out is read as written: that language is wrong, not missing; a datum left out whole has its own problem alone', async () => {
  const wrong = [{ state: 'finished', text: 'x' }];
  const kinds = async (fileStatus) => (await messages({ fileStatus })).map(([kind, m]) => [kind, m.match(/field `[^`]*`/)[0]]);
  assert.deepEqual(await kinds({ en: STATUS, fr: wrong }), [['org-left-out', 'field `fileStatus.fr`']]);
  assert.deepEqual(await kinds(wrong), [['org-left-out', 'field `fileStatus`']]);
});

test('9. one notice for the whole product, its fields and its tabs grouped by what they miss; nothing left out: the product published as written, and the strict mode does not fail', async () => {
  const changes = { tagline: 'x', category: { en: 'Gadget' }, description: { fr: ['x'] }, basedOn: { fr: 'x' }, fileStatus: STATUS };
  const manual = ['overview.en.md', 'overview.fr.md', 'setup.fr.md', 'usage.en.md'];
  const { product, problems } = await read(changes, manual);
  const said = 'no French: field `category`, tab `usage`; no English: field `basedOn`, tab `setup`; written once, without a language: field `tagline`, field `fileStatus`';
  assert.deepEqual(problems, [{ kind: 'org-notice', severity: 'notice', repo: 'gizmo', release: null, file: null, field: null, message: notice(said)[0][1] }]);
  const shown = withInterpretation(product, () => assert.fail('no artifact'));
  for (const [field, value] of Object.entries(changes)) assert.deepEqual(shown[field], value, `${field}, published as written`);
  assert.deepEqual(product.manual.tabs.map((t) => [t.id, t.files.map((f) => f.lang)]), [['overview', ['en', 'fr']], ['setup', ['fr']], ['usage', ['en']]]);
  // The configuration of the site as it is, but strict: the snapshot is written, the notice in it.
  const strict = parseConfig({ ...yaml.load(readFileSync(join(ROOT, CONFIG_FILE), 'utf8')), strict: true }, { root: ROOT });
  assert.equal(strict.strict, true);
  const root = mkdtempSync(join(tmpdir(), 'zurp-root-'));
  const { snapshot } = await readAndSnapshot({ root, env: { ZURP_CATALOG: 'simulator' }, config: strict, backend: simOf(changes, manual) });
  assert.deepEqual(snapshot.problems, problems);
  assert.ok(existsSync(join(root, SNAPSHOT_FILE)), 'the strict build publishes');
  rmSync(root, { recursive: true, force: true });
});
