// The tests of the provisional posters (src/lib/placeholder-posters.mjs, content/placeholders.yml):
// at least four distinct drawings, each a square WebP of at least 1000 px under the 600 KB ceiling,
// in the colours of the template and nothing else, every text from content/; the build writes them
// at their stable URLs, and scripts/check-dist.mjs fails when one is missing from dist/; a product
// without a poster gets one of them by its slug (test 6, placeholderFor); the thirteen ids, in their
// order, each render deterministic (test 7).
// Run with `npm test`. Tests 4 and 5 read the dist/ the build wrote (the `## Test` sequence of
// CLAUDE.md builds first): without dist/, they are skipped and say so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import yaml from 'js-yaml';

import { PLACEHOLDER_IDS, PLACEHOLDER_SIZE, placeholderContent, placeholderFor, placeholderPath, placeholderWebp } from '../src/lib/placeholder-posters.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const MAX_BYTES = 600 * 1024; // scripts/check-dist.mjs
const content = placeholderContent(ROOT);

/** A temporary root whose content/placeholders.yml is the repository's, changed by `edit`. */
function rootWith(edit) {
  const root = mkdtempSync(join(tmpdir(), 'zurp-placeholders-'));
  mkdirSync(join(root, 'content'));
  const c = yaml.load(readFileSync(join(ROOT, 'content', 'placeholders.yml'), 'utf8'));
  edit(c);
  writeFileSync(join(root, 'content', 'placeholders.yml'), yaml.dump(c));
  return root;
}

async function assertPoster(bytes, what) {
  const meta = await sharp(bytes).metadata();
  assert.equal(meta.format, 'webp', what);
  assert.equal(meta.width, meta.height, `${what}: square`);
  assert.ok(meta.width >= 1000, `${what}: ${meta.width} px, at least 1000`);
  assert.ok(bytes.length <= MAX_BYTES, `${what}: ${bytes.length} bytes, at most ${MAX_BYTES}`);
}

test('1. at least four drawings, each drawn from content/placeholders.yml as a distinct square WebP of at least 1000 px, at most 600 KB', async () => {
  assert.ok(PLACEHOLDER_IDS.length >= 4, `${PLACEHOLDER_IDS.length} drawings`);
  assert.deepEqual(content.posters.map((p) => p.id).sort(), [...PLACEHOLDER_IDS].sort(), 'one entry of the content per drawing');
  assert.equal(PLACEHOLDER_SIZE >= 1000, true);
  const seen = new Set();
  for (const id of PLACEHOLDER_IDS) {
    const bytes = await placeholderWebp(id, content);
    await assertPoster(bytes, id);
    assert.equal((await sharp(bytes).metadata()).width, PLACEHOLDER_SIZE, id);
    const key = bytes.toString('base64');
    assert.ok(!seen.has(key), `${id}: not the same image as another`);
    seen.add(key);
  }
  assert.equal(placeholderPath('half-bridge'), 'brand/placeholders/half-bridge.webp');
});

test('2. every colour the drawing code writes is a token of :root in src/layouts/V2Layout.astro', () => {
  const layout = readFileSync(join(ROOT, 'src', 'layouts', 'V2Layout.astro'), 'utf8');
  const rootBlock = layout.match(/:root\s*\{([^}]*)\}/)?.[1] ?? '';
  const tokens = new Set([...rootBlock.matchAll(/--[\w-]+:\s*(#[0-9a-fA-F]{3,8})\b/g)].map((m) => m[1].toLowerCase()));
  assert.ok(tokens.size >= 10, `the palette of V2Layout.astro is read (${tokens.size} colours)`);
  const source = readFileSync(join(ROOT, 'src', 'lib', 'placeholder-posters.mjs'), 'utf8');
  const written = [...source.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0].toLowerCase());
  assert.ok(written.length >= 10, 'the drawing code writes its colours as hex values');
  for (const c of written) assert.ok(tokens.has(c), `${c} is not a colour of :root in V2Layout.astro`);
  assert.doesNotMatch(source, /\brgba?\(|\bhsla?\(/, 'no colour written otherwise');
});

test('3. every word comes from the content: a text a drawing places but the content lacks fails, a text no drawing places fails, a drawing without its entry fails', async () => {
  const without = structuredClone(content);
  delete without.posters.find((p) => p.id === 'half-bridge').dims.built;
  await assert.rejects(placeholderWebp('half-bridge', without), /half-bridge: content\/placeholders\.yml gives no `dims\.built`/);
  const extra = structuredClone(content);
  extra.posters.find((p) => p.id === 'half-bridge').dims.troll = 'UNDER THE BRIDGE';
  await assert.rejects(placeholderWebp('half-bridge', extra), /half-bridge: .*`dims\.troll`, which its drawing does not place/);
  const missing = rootWith((c) => {
    c.posters = c.posters.filter((p) => p.id !== 'self-fed-pipe');
  });
  assert.throws(() => placeholderContent(missing), /no entry for the drawing self-fed-pipe/);
  const noSlogan = rootWith((c) => {
    delete c.slogan;
  });
  assert.throws(() => placeholderContent(noSlogan), /`slogan` is missing/);
  await assert.rejects(placeholderWebp('perpetual-motion', content), /no drawing "perpetual-motion"/);
});

const built = existsSync(join(DIST, 'brand', 'placeholders'));

test('4. the build writes each one at dist/brand/placeholders/<id>.webp, and nothing else there', { skip: !built && 'no dist/brand/placeholders/: run the build first' }, async () => {
  assert.deepEqual(readdirSync(join(DIST, 'brand', 'placeholders')).sort(), PLACEHOLDER_IDS.map((id) => `${id}.webp`).sort());
  for (const id of PLACEHOLDER_IDS) await assertPoster(readFileSync(join(DIST, placeholderPath(id))), `dist/${placeholderPath(id)}`);
});

test('5. scripts/check-dist.mjs fails when one of them is missing from dist/, and names it', { skip: !built && 'no dist/: run the build first' }, () => {
  const copy = mkdtempSync(join(tmpdir(), 'zurp-dist-'));
  cpSync(DIST, copy, { recursive: true });
  const id = PLACEHOLDER_IDS[PLACEHOLDER_IDS.length - 1];
  const file = join(copy, placeholderPath(id));
  assert.ok(statSync(file).isFile());
  const run = () => spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-dist.mjs'), copy], { cwd: ROOT, encoding: 'utf8' });
  const whole = run();
  assert.equal(whole.status, 0, `the copy of dist/ passes as it is:\n${whole.stderr}`);
  rmSync(file);
  const cut = run();
  assert.equal(cut.status, 1);
  assert.ok(cut.stderr.includes(`missing file at a stable README URL: dist/${placeholderPath(id)}`), cut.stderr);
  rmSync(copy, { recursive: true, force: true });
});

test('6. a product without a poster gets one of them by its slug: the same slug, the same drawing; a drawing added later takes only the slugs it wins', () => {
  // Written by hand: the drawing of each slug of the simulator, as placeholderFor picks it today, with
  // the thirteen drawings; and the one it had with the first five, before the eight of ticket #91.
  const SIMULATOR = {
    basilisk: ['insulated-heat-sink', 'square-wheel-bicycle'],
    berserker: ['shielded-antenna', 'square-wheel-bicycle'],
    chimera: ['locked-gear-train', 'locked-gear-train'],
    cyclops: ['rigid-robot-arm', 'self-fed-pipe'],
    golem: ['square-wheel-bicycle', 'square-wheel-bicycle'],
    gremlin: ['square-wheel-bicycle', 'square-wheel-bicycle'],
    kaiju: ['locked-gear-train', 'locked-gear-train'],
    kraken: ['half-bridge', 'half-bridge'],
    maelstrom: ['half-bridge', 'half-bridge'],
    mirage: ['double-headed-screw', 'half-bridge'],
    sphinx: ['reversible-connector', 'locked-gear-train'],
    unicorn: ['double-headed-screw', 'upside-down-rocket'],
    wraith: ['night-sundial', 'square-wheel-bicycle'],
    wyvern: ['upside-down-rocket', 'upside-down-rocket'],
  };
  assert.deepEqual(Object.keys(SIMULATOR), readdirSync(join(ROOT, 'catalog-simulator', 'repos')).sort(), 'every slug of the simulator');
  const FIRST_FIVE = PLACEHOLDER_IDS.slice(0, 5);
  for (const [slug, [id, before]] of Object.entries(SIMULATOR)) {
    assert.equal(placeholderFor(slug), id, slug);
    assert.equal(placeholderFor(slug, FIRST_FIVE), before, `${slug}, with the first five`);
    // A slug none of the eight new drawings wins keeps the drawing it had.
    assert.ok(id === before || !FIRST_FIVE.includes(id), `${slug} moved only to a new drawing`);
  }
  const slugs = Array.from({ length: 200 }, (_, i) => `product-${i}`);
  for (const slug of slugs) assert.ok(PLACEHOLDER_IDS.includes(placeholderFor(slug)), slug);
  assert.equal(new Set(slugs.map((slug) => placeholderFor(slug))).size, PLACEHOLDER_IDS.length, 'every drawing is picked by some slug');
  const more = [...PLACEHOLDER_IDS, 'perpetual-motion'];
  const moved = slugs.filter((slug) => placeholderFor(slug, more) !== placeholderFor(slug));
  assert.ok(moved.length > 0 && moved.every((slug) => placeholderFor(slug, more) === 'perpetual-motion'), 'only to the new drawing');
});

// The thirteen ids, in their order: the five first ones, then the eight of ticket #91. Each a stable
// URL that READMEs may cite: never renamed.
const IDS = [
  'square-wheel-bicycle',
  'half-bridge',
  'locked-gear-train',
  'upside-down-rocket',
  'self-fed-pipe',
  'insulated-heat-sink',
  'shielded-antenna',
  'night-sundial',
  'rigid-robot-arm',
  'welded-fuse',
  'double-headed-screw',
  'one-rung-ladder',
  'reversible-connector',
];

test('7. thirteen drawings in their order; every render is deterministic: the same content, the same bytes', async () => {
  assert.deepEqual([...PLACEHOLDER_IDS], IDS);
  for (const id of IDS) {
    const [a, b] = [await placeholderWebp(id, content), await placeholderWebp(id, structuredClone(content))];
    assert.ok(a.equals(b), `${id}: the same content gives the same bytes`);
    assert.ok(a.length <= MAX_BYTES, `${id}: ${a.length} bytes`);
  }
  const drawings = content.posters.map((p) => p.drawing);
  assert.equal(new Set(drawings).size, drawings.length, 'every drawing number is different');
});
