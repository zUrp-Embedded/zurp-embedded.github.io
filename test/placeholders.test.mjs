// The tests of the provisional posters (src/lib/placeholder-posters.mjs, content/placeholders.yml):
// at least four distinct drawings, each a square WebP of at least 1000 px under the 600 KB ceiling,
// in the colours of the template and nothing else, every text from content/; the build writes them
// at their stable URLs, and scripts/check-dist.mjs fails when one is missing from dist/; a product
// without a poster gets one of them by its slug (test 6, placeholderFor); the thirteen ids, in their
// order, each render deterministic (test 7). The human's retouched versions (src/assets/placeholders/,
// tickets #92 and #98): the thirteen sources to the byte (test 8); each served at its id's URL,
// reduced whole, not the drawing (test 9); an id without one served as the drawing, to the byte, each
// id in turn on a root that lacks only its file (test 10); the same poster on a product page and in a
// social card (test 11); a file named by no drawing, or not a square, fails, naming it (test 12).
// Run with `npm test`. Tests 4, 5, 9 and 11 read the dist/ the build wrote (the `## Test` sequence of
// CLAUDE.md builds first): without dist/, they are skipped and say so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import yaml from 'js-yaml';

import {
  PLACEHOLDER_IDS,
  PLACEHOLDER_SIZE,
  RETOUCHED_DIR,
  drawnPlaceholderWebp,
  placeholderContent,
  placeholderFor,
  placeholderPath,
  placeholderWebp,
  retouchedPlaceholders,
} from '../src/lib/placeholder-posters.mjs';
import { pageOptionsIn, pagePoster } from '../src/lib/sheet-page.mjs';
import { siteContent } from '../src/lib/content.mjs';
import { assertRefused } from './support/altered-dist.mjs';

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

test('5. scripts/check-dist.mjs fails when one of them is missing from dist/, and names it; and when the not-found page is one byte off, a page links to it, or dist/ holds another HTML file; and, of the pages the site writes (ticket #197), on a script after </html>, a comment, a poster announced too small, a prompt that is a text', { skip: !built && 'no dist/: run the build first' }, async () => {
  const id = PLACEHOLDER_IDS[PLACEHOLDER_IDS.length - 1];
  await assertRefused([
    {
      what: `the provisional poster ${id} missing`,
      alter: (copy) => {
        const file = copy.path(placeholderPath(id));
        assert.ok(statSync(file).isFile());
        rmSync(file);
      },
      said: [`missing file at a stable README URL: dist/${placeholderPath(id)}`],
    },
    // The not-found page (scripts/lib/check-not-found.mjs).
    {
      what: 'the not-found page one byte off',
      alter: (copy) => copy.edit('404.html', (html) => `${html}\n`),
      said: ['dist/404.html is not the not-found page the three sites share, byte for byte'],
    },
    {
      what: 'a link to it on the home page, on a product page and in a bench',
      alter: (copy) => {
        copy.edit('index.html', (html) => html.replace('</main>', '<a href="/404.html">x</a></main>'));
        copy.edit('kraken/index.html', (html) => html.replace('</main>', '<a href="/404">x</a></main>'));
        const bench = readdirSync(copy.path('basilisk/bench'), { recursive: true }).find((f) => f.endsWith('_bench.html'));
        copy.edit(join('basilisk/bench', bench), (html) => html.replace('</body>', '<a href="/404.html">x</a></body>'));
      },
      said: [
        'dist/index.html: a link to the not-found page, /404.html',
        'dist/kraken/index.html: a link to the not-found page, /404 ',
        /dist\/basilisk\/bench\/[^ ]+_bench\.html: a link to the not-found page, \/404\.html/,
      ],
    },
    {
      what: 'any other HTML file: at the root, a second 404.html in a folder, a page of no product',
      alter: (copy) => {
        mkdirSync(copy.path('stray'));
        for (const file of ['stray.html', 'kraken/404.html', 'stray/index.html']) copyFileSync(copy.path('404.html'), copy.path(file));
      },
      said: ['stray.html', 'kraken/404.html', 'stray/index.html'].map((file) => `unexpected HTML file: dist/${file} — `),
    },
    // The pages the site writes, as they were before ticket #197: test/document.test.mjs, home, page and style.
    {
      what: 'the script of a product page after </html>',
      alter: (copy) =>
        copy.edit('wyvern/index.html', (html) => {
          const script = html.match(/<script type="module">(?=[^<]*[\s\S]*?data-file-tabs)[\s\S]*?<\/script>/)[0];
          return html.replace(script, () => '') + script;
        }),
      said: [/dist\/wyvern\/index\.html: \d+ character\(s\) after <\/html>, expected none: "<script type=\\"module\\">/],
    },
    {
      what: 'a comment in a tile of the home page',
      alter: (copy) => copy.edit('index.html', (html) => html.replace(/<a class="tile"[^>]*>/, '$&<!-- Whole poster, never cropped. -->')),
      said: ['dist/index.html: an HTML comment is served, "<!-- Whole poster, never cropped. -->"'],
    },
    {
      what: 'the posters of the catalog announced as before',
      alter: (copy) => copy.edit('index.html', (html) => html.replace(/(<img\b[^>]*\ssizes=")[^"]*("[^>]*\sdata-catalog-tile)/g, '$1(max-width: 640px) min(calc(100vw - 64px), 600px), (max-width: 845px) 45vw, 376px$2')),
      said: [/dist\/index\.html: the posters of the catalog are announced .* 288\.4 px wide at a window of 641 px, for a tile of 576\.0 px: they would show blurred/],
    },
    {
      what: 'the prompt of an install command a text again, in the page and in the CSS',
      alter: (copy) => {
        copy.edit('gremlin/index.html', (html) => html.replace(/(<span class="prompt" aria-hidden="true") data-prompt="\$ "([^>]*>)<\/span>/, '$1$2$</span> '));
        copy.editCss(/\.prompt\[[^\]]*\]:before\{/, (css) => css.replace(/\.prompt\[[^\]]*\]:before\{[^}]*\}/, ''));
      },
      said: ['dist/gremlin/index.html: the install command\'s line, selected whole, copies "$ pio pkg install', 'dist/gremlin/index.html: no rule gives the prompt of the install command its content'],
    },
  ]);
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

// --- The retouched versions (tickets #92 and #98) -------------------------------------------------

// Written by hand: the sha256 of the thirteen PNGs the human retouched (the workshop's
// design/affiches-retouchees/<id>.png), copied to the byte — the five first ones (ticket #92), then
// the eight of the drawings of ticket #91 (ticket #98).
const RETOUCHED = {
  'half-bridge': 'ddd8a3c8106f2546dab2ac7d791ca1668e51d1978d19f560218112f956059927',
  'locked-gear-train': '57d063429f59de0db3d6209d8269459dbbde35e9af80c55335852e9b8c095b21',
  'self-fed-pipe': '3cb65cd79fe6b1acd5c62e9f47f80c7233a42379feac4354392cd6776eda2103',
  'square-wheel-bicycle': '6729d07675d8a532ba3272377a041599774e716fe9460267e0b2bdc9eafc7cf2',
  'upside-down-rocket': '923f07b77a28f2419b95095c418e5b9349cb5568fcb1cb92d609edf295658c25',
  'insulated-heat-sink': 'b05b8ad699474bc61d816c732ca19e0a528d2f4a6d243fa0ba6426b14da8663c',
  'shielded-antenna': '358da909722cc28b5bfec060dfacf0183c5e58cb361e56b51b1c926c3eaa99c8',
  'night-sundial': '9e57ca53db48d2c3f4e0bed9e661b4b48bdcd8c4b67333dbaf5966b08d189f32',
  'rigid-robot-arm': '612d3383db8c41395d8e8b655984397758ca01d344321f4b663572d93d4d5d39',
  'welded-fuse': 'd5324872201fcb93107c89e5df769165194a34ecd6f4fbbe5f4b7c4f96efba46',
  'double-headed-screw': '5692490f4e92222c6528bfae03047749925a2b834b8eeb8f39db36d886693b90',
  'one-rung-ladder': '54fe4e45e1e0235dbc63a151b64706a97de7534ab4ef8a22e9d557065ce93b04',
  'reversible-connector': '994391f668f61bee8ce6b89af7735212554af7a00d4bc4ec7736ecfb97aa3437',
};
const S = PLACEHOLDER_SIZE;

/** The raw RGB pixels of an image, as a `side` px square (the whole image, reduced). */
const pixels = (input, side = S) => sharp(input).removeAlpha().resize(side, side).raw().toBuffer();

/** The mean gap of two raw images of the same size, per channel (0 to 255). */
function meanGap(a, b) {
  assert.equal(a.length, b.length, 'two images of the same size');
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
  return sum / a.length;
}

test('8. the thirteen retouched versions, one per id, are in src/assets/placeholders/, to the byte (sha256 written by hand), outside src/assets/matiere/, and nothing else is there', () => {
  assert.equal(RETOUCHED_DIR, 'src/assets/placeholders');
  assert.ok(!RETOUCHED_DIR.startsWith('src/assets/matiere'), 'not the matter of the shell');
  assert.deepEqual(Object.keys(RETOUCHED).sort(), [...PLACEHOLDER_IDS].sort(), 'one per id');
  assert.deepEqual(readdirSync(join(ROOT, RETOUCHED_DIR)).sort(), Object.keys(RETOUCHED).map((id) => `${id}.png`).sort());
  for (const [id, sha] of Object.entries(RETOUCHED)) {
    assert.equal(createHash('sha256').update(readFileSync(join(ROOT, RETOUCHED_DIR, `${id}.png`))).digest('hex'), sha, id);
  }
  assert.deepEqual([...retouchedPlaceholders(ROOT).keys()].sort(), Object.keys(RETOUCHED).sort());
  assert.equal(retouchedPlaceholders(ROOT).get('half-bridge'), join(ROOT, RETOUCHED_DIR, 'half-bridge.png'));
});

test('9. dist/brand/placeholders/<id>.webp of each retouched id is its retouched version: a square WebP of 1200 px under the ceiling, the whole source reduced, not the drawing', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  for (const id of Object.keys(RETOUCHED)) {
    const served = readFileSync(join(DIST, placeholderPath(id)));
    const meta = await sharp(served).metadata();
    assert.equal(meta.format, 'webp', id);
    assert.equal(meta.width, S, `${id}: ${meta.width} px wide`);
    assert.equal(meta.height, S, `${id}: ${meta.height} px high`);
    assert.ok(served.length <= MAX_BYTES, `${id}: ${served.length} bytes, at most ${MAX_BYTES}`);
    const got = await pixels(served);
    const source = await pixels(join(ROOT, RETOUCHED_DIR, `${id}.png`));
    const drawing = await pixels(await drawnPlaceholderWebp(id, content));
    // A crop of the source, the same side: what a cut would serve.
    const cut = await sharp(join(ROOT, RETOUCHED_DIR, `${id}.png`)).removeAlpha().extract({ left: 0, top: 0, width: S, height: S }).raw().toBuffer();
    const [toSource, toDrawing, toCut] = [meanGap(got, source), meanGap(got, drawing), meanGap(got, cut)];
    t.diagnostic(`${id}: ${served.length} bytes; mean gap to the source reduced whole ${toSource.toFixed(2)}, to the drawing ${toDrawing.toFixed(2)}, to a cut of the source ${toCut.toFixed(2)}`);
    assert.ok(toSource < 8, `${id}: the source reduced whole (mean gap ${toSource.toFixed(2)})`);
    assert.ok(toDrawing > 3 * toSource, `${id}: not the drawing (mean gap ${toDrawing.toFixed(2)} to it, ${toSource.toFixed(2)} to the source)`);
    assert.ok(toCut > 2 * toSource, `${id}: not a cut of the source (mean gap ${toCut.toFixed(2)} to its top-left ${S} px, ${toSource.toFixed(2)} to it whole)`);
  }
});

// Every id has its retouched version in the repository: the fallback is proved on a temporary root
// whose folder holds the twelve other files (links to the repository's) and not this id's.
test('10. an id without a retouched file is served as its drawing, to the byte: each id in turn, on a root that holds every other retouched version but its own', async () => {
  assert.equal(PLACEHOLDER_IDS.length, 13);
  for (const id of PLACEHOLDER_IDS) {
    const root = mkdtempSync(join(tmpdir(), 'zurp-fallback-'));
    mkdirSync(join(root, RETOUCHED_DIR), { recursive: true });
    for (const other of PLACEHOLDER_IDS.filter((o) => o !== id)) {
      symlinkSync(join(ROOT, RETOUCHED_DIR, `${other}.png`), join(root, RETOUCHED_DIR, `${other}.png`));
    }
    const found = retouchedPlaceholders(root);
    assert.equal(found.size, PLACEHOLDER_IDS.length - 1, `${id}: the twelve others are there`);
    assert.equal(found.has(id), false, id);
    const drawing = await drawnPlaceholderWebp(id, content);
    const served = await placeholderWebp(id, content, root);
    assert.ok(served.equals(drawing), `${id}: served as the drawing's render, to the byte (${served.length} bytes, the drawing ${drawing.length})`);
    // What the repository serves for it is not the drawing: the case above is not the case of the site.
    if (built) assert.ok(!readFileSync(join(DIST, placeholderPath(id))).equals(drawing), `${id}: dist/${placeholderPath(id)} is its retouched version`);
    rmSync(root, { recursive: true, force: true });
  }
});

test('11. a product without a poster whose slug picks a retouched id (kraken → half-bridge): its page and its social card show the retouched version', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  const slug = 'kraken';
  const id = placeholderFor(slug);
  assert.equal(id, 'half-bridge');
  const source = await pixels(join(ROOT, RETOUCHED_DIR, `${id}.png`));
  const drawing = await pixels(await drawnPlaceholderWebp(id, content));
  // Its page (src/lib/sheet-page.mjs, pagePoster): the poster on top is the file served at its URL.
  const poster = pagePoster({ slug, name: 'Kraken', posterPath: null }, pageOptionsIn(ROOT, 'en'));
  assert.equal(poster.own, false);
  assert.equal(poster.src, `/${placeholderPath(id)}`);
  const shown = await pixels(join(DIST, poster.src));
  assert.ok(meanGap(shown, source) < 8 && meanGap(shown, drawing) > 3 * meanGap(shown, source), `the page shows the retouched version (gap ${meanGap(shown, source).toFixed(2)} to it, ${meanGap(shown, drawing).toFixed(2)} to the drawing)`);
  // Its social card: the endpoint draws it from placeholderWebp(placeholderFor(slug), …), composed by
  // src/lib/social-card.ts, the poster's square 576 px at 32 px from the corner.
  const endpoint = readFileSync(join(ROOT, 'src', 'pages', 'brand', 'social', '[slug].jpg.ts'), 'utf8');
  assert.match(endpoint, /socialCard\(poster \?\? \(await placeholderWebp\(placeholderFor\(slug\), placeholderContent\(\)\)\)/);
  const { socialCard } = await import('../src/lib/social-card.ts');
  const card = Buffer.from(await (await socialCard(await placeholderWebp(placeholderFor(slug), content), 'Kraken', null, siteContent(ROOT).name)).arrayBuffer());
  const square = await sharp(card).extract({ left: 32, top: 32, width: 576, height: 576 }).removeAlpha().raw().toBuffer();
  const [toSource, toDrawing] = [meanGap(square, await pixels(join(ROOT, RETOUCHED_DIR, `${id}.png`), 576)), meanGap(square, await pixels(await drawnPlaceholderWebp(id, content), 576))];
  t.diagnostic(`the social card of ${slug}: mean gap of its square to the retouched version ${toSource.toFixed(2)}, to the drawing ${toDrawing.toFixed(2)}`);
  assert.ok(toSource < 10 && toDrawing > 3 * toSource, `the card shows the retouched version (gap ${toSource.toFixed(2)} to it, ${toDrawing.toFixed(2)} to the drawing)`);
});

/** A temporary root whose src/assets/placeholders/ holds `files` (name → PNG bytes). */
function retouchedRoot(files) {
  const root = mkdtempSync(join(tmpdir(), 'zurp-retouched-'));
  mkdirSync(join(root, RETOUCHED_DIR), { recursive: true });
  for (const [name, bytes] of Object.entries(files)) writeFileSync(join(root, RETOUCHED_DIR, name), bytes);
  return root;
}

test('12. a retouched file named by no drawing fails the build, naming it; so does one that is not a square of at least 1200 px', async () => {
  const png = await sharp({ create: { width: 1254, height: 1254, channels: 3, background: '#efe6d0' } }).png().toBuffer();
  const stray = retouchedRoot({ 'half-bridge.png': png, 'perpetual-motion.png': png, 'locked-gear-train.webp': png });
  const named = /src\/assets\/placeholders\/locked-gear-train\.webp, src\/assets\/placeholders\/perpetual-motion\.png: a retouched version is named <id>\.png/;
  assert.throws(() => retouchedPlaceholders(stray), named);
  await assert.rejects(placeholderWebp('half-bridge', content, stray), named);
  await assert.rejects(placeholderWebp('welded-fuse', content, stray), named, 'whichever id is asked');
  // The build: the endpoint of the stable URLs reads the folder before it lists its pages.
  const endpoint = readFileSync(join(ROOT, 'src', 'pages', 'brand', 'placeholders', '[name].webp.ts'), 'utf8');
  assert.match(endpoint, /export function getStaticPaths\(\) \{\s*retouchedPlaceholders\(\);/);
  assert.match(endpoint, /placeholderWebp\(String\(params\.name\), placeholderContent\(\)\)/);
  // The same folder without the stray files: the retouched version is served.
  const clean = retouchedRoot({ 'half-bridge.png': png });
  const served = await placeholderWebp('half-bridge', content, clean);
  assert.ok(meanGap(await pixels(served), await pixels(png)) < 1, 'the plain cream square, served');
  // Not a square, or smaller than the side: it would have to be cut, stretched or blown up.
  for (const [width, height] of [[1254, 1000], [1000, 1000]]) {
    const odd = await sharp({ create: { width, height, channels: 3, background: '#efe6d0' } }).png().toBuffer();
    await assert.rejects(placeholderWebp('half-bridge', content, retouchedRoot({ 'half-bridge.png': odd })), new RegExp(`half-bridge\\.png is ${width} × ${height} px; a retouched version is a square of at least ${S} px`));
  }
  // The content is still checked against the drawing of a retouched id.
  const without = structuredClone(content);
  delete without.posters.find((p) => p.id === 'half-bridge').dims.built;
  await assert.rejects(placeholderWebp('half-bridge', without, clean), /half-bridge: content\/placeholders\.yml gives no `dims\.built`/);
});
