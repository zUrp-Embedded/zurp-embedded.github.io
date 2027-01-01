// The icon a sheet names for the projects tables of the organisation README (`icon`,
// src/lib/product-icons.mjs; content/readme-kit/projects-table.md), from the sheet to the published
// README: a site of the cases is built offline as a deployment builds it — the build,
// scripts/check-dist.mjs, the README kit, zurp-o-matic/kit-urls.mjs —, once with the icons, once with
// the same sheets without them. Then the requests to GitHub, the names a sheet may write, and what
// scripts/check-dist.mjs refuses (scripts/lib/check-icons.mjs).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import sharp from 'sharp';

import { iconProblems } from '../scripts/lib/check-icons.mjs';
import { SAME_PICTURE, pictureDistance } from '../scripts/lib/check-page.mjs';
import { ICON_BOX, iconWebp, keptIcons, withIcons } from '../src/lib/product-icons.mjs';
import { placeholderFor } from '../src/lib/placeholder-posters.mjs';
import { readAndSnapshot } from '../zurp-o-matic/catalog/loader.mjs';
import { readSheet } from '../zurp-o-matic/catalog/schema.mjs';
import { readConfig } from '../zurp-o-matic/config.mjs';
import { DIST, ROOT, assertRefused } from './support/altered-dist.mjs';

const CONFIG = readConfig(ROOT);
const SITE = 'https://zurp-embedded.github.io';

/** A drawing `width` × `height`: a ground, a disc of another colour on its left, a bar at its foot. */
const drawing = (width, height, [ground, ink]) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="${ground}"/><circle cx="${width / 4}" cy="${height / 2}" r="${Math.min(width, height) / 5}" fill="${ink}"/>
    <rect y="${height * 0.85}" width="100%" height="15%" fill="${ink}"/></svg>`));
const POSTER = await drawing(400, 500, ['#e3c98f', '#2b1a0e']).png().toBuffer();
/** Wider than high, its ground transparent. */
const ICON = await drawing(300, 150, ['none', '#0050ff']).png().toBuffer();
/** A photograph laid on its side: 90 × 40 as shown, 40 × 90 as written. */
const PHOTO = await drawing(40, 90, ['#ffffff', '#d00000']).jpeg().withMetadata({ orientation: 6 }).toBuffer();

/** Each product built: whether it has a poster, the files it adds to its assets folder, its `icon` in YAML (null: none). */
const CASES = {
  own: { poster: true, files: { 'art/a&b.png': ICON }, icon: 'art/a&b.png' },
  plain: { poster: true, files: {}, icon: null },
  same: { poster: true, files: {}, icon: 'poster.png' },
  absent: { poster: true, files: {}, icon: 'none.png' },
  outside: { poster: true, files: { '../icon.png': ICON }, icon: '../icon.png' },
  format: { poster: true, files: { 'icon.svg': '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>' }, icon: 'icon.svg' },
  broken: { poster: true, files: { 'icon.png': 'not an image' }, icon: 'icon.png' },
  bylang: { poster: true, files: { 'icon.png': ICON }, icon: '{ en: icon.png, fr: icon.png }' },
  'bare-own': { poster: false, files: { 'icon.JPG': PHOTO }, icon: 'icon.JPG' },
  'bare-absent': { poster: false, files: {}, icon: 'none.png' },
  'bare-outside': { poster: false, files: { '../icon.png': ICON }, icon: '../icon.png' },
  'bare-bylang': { poster: false, files: { 'icon.png': ICON }, icon: '{ en: icon.png }' },
};
/** The products whose sheet writes an icon that cannot be shown, and why, as the build's log says it. */
const REASONS = {
  absent: '9_Assets/none.png does not exist in the repository — the organisation README shows the poster in its place',
  outside: '"../icon.png" is not the path, inside 9_Assets/',
  format: '"icon.svg" is not the path, inside 9_Assets/',
  broken: '9_Assets/icon.png does not decode as an image',
  bylang: 'written by language, when it names one file, without a language — left out, the organisation README shows the poster in its place',
  'bare-absent': '9_Assets/none.png does not exist in the repository — the organisation README shows a provisional poster in its place',
  'bare-outside': '"../icon.png" is not the path, inside 9_Assets/',
  'bare-bylang': 'written by language, when it names one file, without a language — left out, the organisation README shows a provisional poster in its place',
};

/** The simulator of CASES under `root`, with their icons or without. */
function writeCases(root, { icons }) {
  for (const [slug, { poster, files, icon }] of Object.entries(CASES)) {
    const assets = join(root, 'catalog-simulator', 'repos', slug, '9_Assets');
    const all = { ...files, ...(poster && { 'poster.png': POSTER }) };
    all['zurp.yml'] = `name: ${slug}\nsection: tools\nstatus: wip\ntagline: { en: A case, fr: Un cas }\ncategory: Test\n${poster ? 'poster: poster.png\n' : ''}${icons && icon !== null ? `icon: ${icon}\n` : ''}`;
    for (const [path, content] of Object.entries(all)) {
      mkdirSync(dirname(join(assets, path)), { recursive: true });
      writeFileSync(join(assets, path), content);
    }
  }
}

/** The site of CASES, built, checked and its kit written as a deployment does; every step must pass. */
async function deploy(root, options) {
  for (const name of ['src', 'public', 'content', 'scripts', 'zurp-o-matic', 'astro.config.mjs', 'package.json', 'zurp-o-matic.yml']) cpSync(join(ROOT, name), join(root, name), { recursive: true });
  symlinkSync(join(ROOT, 'node_modules'), join(root, 'node_modules'));
  writeCases(root, options);
  // Offline: no step after the build reads the repositories, and nothing here has a token.
  const run = (...args) => promisify(execFile)(process.execPath, args, { cwd: root, maxBuffer: 1e8, env: { ...process.env, ZURP_CATALOG: 'simulator', ASTRO_TELEMETRY_DISABLED: '1' } });
  const { stdout, stderr } = await run(join('node_modules', 'astro', 'bin', 'astro.mjs'), 'build');
  const check = await run(join('scripts', 'check-dist.mjs'));
  await run(join('zurp-o-matic', 'readme-kit.mjs'));
  await run(join('zurp-o-matic', 'kit-urls.mjs'));
  const kit = join(root, '.zurp-catalog', 'readme-kit');
  const readme = readFileSync(join(kit, 'profile', 'README.md'), 'utf8');
  const rows = Object.fromEntries([...readme.matchAll(/<tr>[\s\S]*?<\/tr>/g)].map(([row]) => [row.match(/<b><a href="[^"]*">([^<]*)</)[1], row]));
  return { root, dist: join(root, 'dist'), kit, rows, log: `${stdout}\n${stderr}`.replace(/\u001b\[\d*m/g, ''), check: check.stdout };
}

/** Every file under `dir`, by its path there. */
const tree = (dir) => Object.fromEntries(readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => [join(f.parentPath, f.name).slice(dir.length + 1), readFileSync(join(f.parentPath, f.name))]));

const row = (slug, cell) => `<tr>
<td width="112">${cell}</td>
<td><b><a href="${SITE}/${slug}/">${slug}</a></b> — A case / Un cas <a href="https://github.com/zUrp-Embedded/${slug}"><img src="https://img.shields.io/badge/-GitHub-181717?logo=github" alt="GitHub repository"></a></td>
</tr>`;
const iconRow = (slug) => row(slug, `<a href="${SITE}/${slug}/"><img src="${SITE}/brand/icons/${slug}.webp" alt="${slug}" width="100"></a>`);
const posterRow = (slug) => row(slug, `<a href="${SITE}/${slug}/"><img src="${SITE}/brand/posters/${slug}.webp" alt="${slug} poster" width="100"></a>`);

const pixels = async (image) => new Uint8Array(await sharp(image).autoOrient().flatten({ background: '#808080' }).resize(16, 16, { fit: 'fill' }).toColourspace('srgb').raw().toBuffer());

// 1 -------------------------------------------------------------------------------------------------
test('1. a site built with every case of an icon, then without: the rows of the organisation README, the pictures served, the build\'s log, and nothing else changed', async (t) => {
  const roots = [mkdtempSync(join(tmpdir(), 'zurp-icons-')), mkdtempSync(join(tmpdir(), 'zurp-no-icons-'))];
  try {
    const [site, before] = await Promise.all([deploy(roots[0], { icons: true }), deploy(roots[1], { icons: false })]);
    const served = (slug) => readFileSync(join(site.dist, 'brand', 'icons', `${slug}.webp`));
    const poster = (slug) => readFileSync(join(site.dist, 'brand', 'posters', `${slug}.webp`));

    await t.test('a usable icon, with a poster or without: its row shows it at the site\'s address, never « poster »; the file served is the one the sheet names, whole', async () => {
      for (const slug of ['own', 'same', 'bare-own']) {
        assert.equal(site.rows[slug], iconRow(slug), slug);
        assert.doesNotMatch(site.rows[slug], /poster/i, slug);
      }
      for (const [slug, source, size] of [['own', ICON, [200, 100]], ['same', POSTER, [200, 250]], ['bare-own', PHOTO, [90, 40]]]) {
        const { format, width, height, hasAlpha } = await sharp(served(slug)).metadata();
        assert.deepEqual([format, width, height], ['webp', ...size], `${slug}: at the proportions of its source, upright, never enlarged`);
        if (slug === 'own') assert.ok(hasAlpha, 'its transparency kept');
        assert.ok(pictureDistance(await pixels(served(slug)), await pixels(source)) <= SAME_PICTURE, `${slug}: the picture the sheet names`);
      }
      assert.ok(pictureDistance(await pixels(served('own')), await pixels(POSTER)) > 5 * SAME_PICTURE, 'told apart from the poster');
    });

    await t.test('without `icon`: the row of before, to the byte, and no file served', () => {
      assert.equal(site.rows.plain, posterRow('plain'));
      assert.ok(!existsSync(join(site.dist, 'brand', 'icons', 'plain.webp')));
      for (const [slug, { poster: has }] of Object.entries(CASES)) assert.equal(before.rows[slug], has ? posterRow(slug) : row(slug, ''), `${slug}, its sheet without its icon`);
    });

    await t.test('an icon that cannot be used, with a poster: the reader sees the thumbnail of the poster', () => {
      // Its name refused: the row of a sheet without the field. Its file or its form: the poster at the icon's address.
      for (const slug of ['outside', 'format']) assert.equal(site.rows[slug], posterRow(slug), slug);
      for (const slug of ['absent', 'broken', 'bylang']) {
        assert.equal(site.rows[slug], iconRow(slug), slug);
        assert.ok(served(slug).equals(poster(slug)), `${slug}: the file of its poster`);
      }
    });

    await t.test('an icon that cannot be used, without a poster: no broken image — the provisional poster the site shows in its place, or no image', () => {
      assert.equal(site.rows['bare-outside'], row('bare-outside', ''));
      for (const slug of ['bare-absent', 'bare-bylang']) {
        assert.equal(site.rows[slug], iconRow(slug), slug);
        assert.ok(served(slug).equals(readFileSync(join(site.dist, 'brand', 'placeholders', `${placeholderFor(slug)}.webp`))), slug);
      }
    });

    await t.test('the build\'s log names the repository, the field and the reason of each icon it could not use, and of no other; no notice of a language', () => {
      const said = site.log.split('\n').filter((line) => line.includes('field `icon`'));
      for (const [slug, reason] of Object.entries(REASONS)) {
        assert.ok(said.some((line) => line.includes(`repository ${slug} (9_Assets/zurp.yml): field \`icon\`: ${reason}`)), `${slug}: ${reason}\n${said.join('\n')}`);
      }
      assert.deepEqual([...new Set(said.map((line) => line.match(/repository ([\w-]+) /)[1]))].sort(), Object.keys(REASONS).sort());
      for (const { log } of [site, before]) assert.doesNotMatch(log, /are expected in the sheet and the manual|`icon`: unknown field|`icon`: missing/);
      assert.doesNotMatch(before.log, /`icon`/, 'a sheet without it: nothing said');
      assert.match(site.check, /^Icons of the organisation README: 8 compared .*not usable, a poster in their place: absent, bare-absent, bare-bylang, broken, bylang$/m);
    });

    await t.test('nothing else changes: every other file of the site and every README header, to the byte', () => {
      const [now, then] = [tree(site.dist), tree(before.dist)];
      const icons = Object.keys(now).filter((path) => path.startsWith('brand/icons/'));
      assert.deepEqual(icons.sort(), Object.keys(CASES).filter((slug) => !['plain', 'outside', 'format', 'bare-outside'].includes(slug)).map((slug) => `brand/icons/${slug}.webp`).sort());
      for (const path of icons) delete now[path];
      assert.deepEqual(Object.keys(now).sort(), Object.keys(then).sort());
      assert.deepEqual(Object.keys(now).filter((path) => !now[path].equals(then[path])), []);
      const headers = (kit) => tree(join(kit, 'readme-kit', 'repos'));
      assert.equal(Object.keys(headers(site.kit)).length, Object.keys(CASES).length);
      assert.deepEqual(headers(site.kit), headers(before.kit));
    });
  } finally {
    for (const root of roots) rmSync(root, { recursive: true, force: true });
  }
});

// 2 -------------------------------------------------------------------------------------------------
test('2. on GitHub: the icon is read with the build\'s token; a file absent (404) is said, any other failure fails the build', async () => {
  const root = mkdtempSync(join(tmpdir(), 'zurp-icons-github-'));
  const { fetch } = globalThis;
  const saved = Object.fromEntries(['ZURP_CATALOG', 'ZURP_GITHUB_TOKEN'].map((name) => [name, process.env[name]]));
  try {
    const assets = join(root, 'catalog-simulator', 'repos', 'gizmo', '9_Assets');
    mkdirSync(assets, { recursive: true });
    writeFileSync(join(assets, 'poster.png'), POSTER);
    writeFileSync(join(assets, 'zurp.yml'), 'name: Gizmo\nsection: tools\nstatus: wip\nposter: poster.png\nicon: art/a&b.png\n');
    const config = { ...CONFIG, root, files: { ...CONFIG.files, simulator: join(root, 'catalog-simulator') } };
    await readAndSnapshot({ root, env: { ZURP_CATALOG: 'simulator' }, config });

    Object.assign(process.env, { ZURP_CATALOG: 'github', ZURP_GITHUB_TOKEN: 'the-token' });
    /** The loader of the site, the engine's part done, GitHub answering `answer`: what it warns of, what it asked. */
    const load = async (answer) => {
      const [warned, asked] = [[], []];
      globalThis.fetch = async (url, { headers }) => (asked.push([String(url), headers.Authorization]), answer());
      await withIcons({ load: async () => {} }, config).load({ config: { root: pathToFileURL(`${root}/`) }, logger: { warn: (m) => warned.push(m) } });
      return { warned, asked, kept: keptIcons(root).gizmo };
    };

    const good = await load(() => new Response(ICON));
    assert.deepEqual(good.asked, [['https://api.github.com/repos/zUrp-Embedded/gizmo/contents/9_Assets/art/a%26b.png', 'Bearer the-token']]);
    assert.deepEqual([good.warned, good.kept.path, good.kept.original.equals(ICON)], [[], '9_Assets/art/a&b.png', true]);
    const absent = await load(() => new Response('', { status: 404 }));
    assert.equal(absent.kept.original, null);
    assert.deepEqual(absent.warned, ['repository gizmo (9_Assets/zurp.yml): field `icon`: 9_Assets/art/a&b.png does not exist in the repository — the organisation README shows the poster in its place']);
    for (const status of [401, 403, 429, 500, 502]) await assert.rejects(load(() => new Response('no', { status })), new RegExp(`HTTP ${status}`), `HTTP ${status}`);
    await assert.rejects(load(() => { throw new Error('network down'); }), /network down/);
  } finally {
    globalThis.fetch = fetch;
    for (const [name, value] of Object.entries(saved)) if (value === undefined) delete process.env[name]; else process.env[name] = value;
    rmSync(root, { recursive: true, force: true });
  }
});

// 3 -------------------------------------------------------------------------------------------------
test('3. the names `icon` takes are those `poster` takes (zurp-o-matic.yml, its `pattern`); absent, nothing is said', () => {
  const said = (fields) => readSheet({ name: 'Gizmo', section: 'tools', status: 'wip', tagline: 'x', category: 'x', ...fields }, CONFIG);
  for (const name of ['a.png', 'A.PNG', 'a.jpg', 'a.jpeg', 'a.webp', 'a.avif', 'art/deep/a&b.png', 'a..b.png', '..a.png', 'd/.png', '/a.png', '../a.png', 'a/../b.png', './a.png', 'a//b.png', 'a.svg', 'a.gif', 'png', 'a.png/', 'a.png?x', '', 3]) {
    const [icon, poster] = ['icon', 'poster'].map((field) => said({ [field]: name }).leftOut.map((l) => l.field).length);
    assert.equal(icon, poster, `${JSON.stringify(name)}: ${poster ? 'refused' : 'taken'}`);
  }
  assert.equal(said({ icon: '../a.png' }).leftOut.length, 1);
  const none = said({});
  assert.deepEqual([none.leftOut, none.missing, none.ignored], [[], [], []]);
});

// 4 -------------------------------------------------------------------------------------------------
test('4. what is served of an image, whatever its form: grey, 16 bits, CMYK, very high or very wide — inside the box, and scripts/lib/check-icons.mjs takes it; another picture, one cropped, one the sheet does not name are refused', async () => {
  const dist = mkdtempSync(join(tmpdir(), 'zurp-icons-dist-'));
  try {
    mkdirSync(join(dist, 'brand', 'icons'), { recursive: true });
    mkdirSync(join(dist, 'brand', 'posters'), { recursive: true });
    const PRODUCT = [{ slug: 'gizmo', icon: 'a.png', posterPath: '9_Assets/poster.png' }];
    const problems = async (webp, kept, products = PRODUCT) => {
      writeFileSync(join(dist, 'brand', 'icons', 'gizmo.webp'), webp);
      return iconProblems(dist, products, { gizmo: { path: '9_Assets/a.png', original: null, ...kept } }, '9_Assets');
    };
    const grounds = ['#e3c98f', '#0050ff'];
    const forms = {
      grey: await drawing(300, 300, grounds).greyscale().png().toBuffer(),
      '16 bits': await drawing(300, 300, grounds).toColourspace('rgb16').png().toBuffer(),
      CMYK: await drawing(300, 300, grounds).toColourspace('cmyk').jpeg().toBuffer(),
      high: await drawing(30, 9000, grounds).png().toBuffer(),
      wide: await drawing(9000, 30, grounds).png().toBuffer(),
      'one pixel': await drawing(1, 1, grounds).png().toBuffer(),
    };
    const EIGHT_BITS = await pixels(await drawing(300, 300, grounds).png().toBuffer());
    assert.ok(pictureDistance(await pixels(await iconWebp(forms['16 bits'])), EIGHT_BITS) <= SAME_PICTURE, 'an image of 16 bits keeps its colours');
    for (const [what, original] of Object.entries(forms)) {
      const webp = await iconWebp(original);
      const { width, height } = await sharp(webp).metadata();
      assert.ok(width <= ICON_BOX.width && height <= ICON_BOX.height, `${what}: ${width} × ${height}`);
      assert.deepEqual(await problems(webp, { original }), [], what);
    }
    const webp = await iconWebp(ICON);
    const one = async (list, message) => assert.ok(list.length === 1 && message.test(list[0]), `${message}: ${list.join('\n')}`);
    await one(await problems(await sharp(webp).negate({ alpha: false }).webp().toBuffer(), { original: ICON }), /gizmo\.webp is not the picture the sheet of gizmo names, 9_Assets\/a\.png/);
    assert.match((await problems(await sharp(ICON).resize(200, 200).webp().toBuffer(), { original: ICON })).join('\n'), /is 200 × 200, expected 200 × 100/);
    await one(await problems(webp, { path: '9_Assets/b.png', original: ICON }), /the sheet names 9_Assets\/a\.png, the build read 9_Assets\/b\.png/);
    writeFileSync(join(dist, 'brand', 'posters', 'gizmo.webp'), 'the poster');
    assert.deepEqual(await problems('the poster', {}), []);
    await one(await problems(webp, {}), /not usable, expected the picture of dist\/brand\/posters\/gizmo\.webp/);
    await one(await problems(webp, {}, [{ ...PRODUCT[0], icon: undefined }]), /is served: the sheet of gizmo names no icon/);
  } finally {
    rmSync(dist, { recursive: true, force: true });
  }
});

// 5 -------------------------------------------------------------------------------------------------
test('5. scripts/check-dist.mjs refuses a site whose icon is another picture, is missing, or is served for a sheet that names none', { skip: !existsSync(join(DIST, 'brand', 'icons')) && 'no dist/brand/icons/: run the build first' }, async () => {
  const icon = (slug) => join('brand', 'icons', `${slug}.webp`);
  await assertRefused([
    { what: 'Golem\'s icon, its poster', alter: (copy) => cpSync(copy.path('brand/posters/golem.webp'), copy.path(icon('golem'))), said: ['dist/brand/icons/golem.webp is not the picture the sheet of golem names, 9_Assets/golem-icon.png'] },
    { what: 'an icon for Kraken', alter: (copy) => cpSync(copy.path('brand/posters/kraken.webp'), copy.path(icon('kraken'))), said: ['dist/brand/icons/kraken.webp is served: the sheet of kraken names no icon'] },
    { what: 'Sphinx\'s icon gone', alter: (copy) => rmSync(copy.path(icon('sphinx'))), said: ['missing file at a stable README URL: dist/brand/icons/sphinx.webp'] },
  ]);
});
