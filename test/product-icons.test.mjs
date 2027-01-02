// The icon a product has in the projects tables of the organisation README (`icon` of its sheet, read by
// the engine; src/lib/brand-icon.mjs; content/readme-kit/projects-table.md), from the sheet to the
// published README: a site of the cases is built offline as a deployment builds it — the build,
// scripts/check-dist.mjs, the README kit, zurp-o-matic/kit-urls.mjs —, once with the icons, once with
// the same sheets without them. Then what scripts/check-dist.mjs refuses (scripts/lib/check-icons.mjs).
// How a sheet names an icon and how the engine reads it, on GitHub too, is the engine's suite's.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';

import { iconProblems } from '../scripts/lib/check-icons.mjs';
import { SAME_PICTURE, pictureDistance } from '../scripts/lib/check-page.mjs';
import { ICON_BOX, iconWebp } from '../src/lib/brand-icon.mjs';
import { DIST, ROOT, assertRefused } from './support/altered-dist.mjs';

const SITE = 'https://zurp-embedded.github.io';
const ORG = 'https://github.com/zUrp-Embedded';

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

/** An icon over the ceiling of an image of dist/ (600 KB) as its project wrote it: noise, which no PNG makes small. */
const HEAVY = await sharp({ create: { width: 700, height: 700, channels: 3, background: '#808080', noise: { type: 'gaussian', mean: 128, sigma: 60 } } }).png().toBuffer();

/** Each product built: whether it has a poster, the files it adds to its assets folder, its `icon` in YAML (null: none). */
const CASES = {
  own: { poster: true, files: { 'art/a&b.png': ICON }, icon: 'art/a&b.png' },
  heavy: { poster: true, files: { 'icon.png': HEAVY }, icon: 'icon.png' },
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
/** The products whose sheet writes an icon that cannot be used: the kind and the words of the engine, in the catalog report. */
const leftOut = (why) => ['sheet-field-left-out', `${why} — the field \`icon\` is left out, the product is published without it`];
const unusable = (why) => ['icon-left-out', `${why} — the product is published without an icon`];
const OUTSIDE = leftOut('"../icon.png" must be a path inside 9_Assets/ (no leading /, no ..)');
const BY_LANGUAGE = leftOut('must name a file of 9_Assets/');
const ABSENT = unusable('9_Assets/none.png does not exist in the repository');
const FAULTS = {
  absent: ABSENT,
  outside: OUTSIDE,
  format: leftOut('"icon.svg" is not a PNG, JPEG, WebP or AVIF file'),
  broken: ['icon-left-out', /^9_Assets\/icon\.png does not decode as an image \(.+\) — the product is published without an icon$/],
  bylang: BY_LANGUAGE,
  'bare-absent': ABSENT,
  'bare-outside': OUTSIDE,
  'bare-bylang': BY_LANGUAGE,
};
/** The products with a usable icon. */
const WITH_ICON = Object.keys(CASES).filter((slug) => CASES[slug].icon !== null && !(slug in FAULTS));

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
  await run(join('node_modules', 'astro', 'bin', 'astro.mjs'), 'build');
  const check = await run(join('scripts', 'check-dist.mjs'));
  await run(join('zurp-o-matic', 'readme-kit.mjs'));
  await run(join('zurp-o-matic', 'kit-urls.mjs'));
  const kit = join(root, '.zurp-catalog', 'readme-kit');
  const readme = readFileSync(join(kit, 'profile', 'README.md'), 'utf8');
  const rows = Object.fromEntries([...readme.matchAll(/<tr>[\s\S]*?<\/tr>/g)].map(([row]) => [row.match(/<b><a href="[^"]*">([^<]*)</)[1], row]));
  const catalog = join(root, '.zurp-catalog');
  const { products, problems } = JSON.parse(readFileSync(join(catalog, 'remote.json'), 'utf8'));
  const report = readFileSync(join(catalog, 'report.md'), 'utf8');
  return { dist: join(root, 'dist'), kit, rows, products: products.map((p) => p.slug), problems, report, check: check.stdout };
}

/** Every file under `dir`, by its path there. */
const tree = (dir) => Object.fromEntries(readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => [join(f.parentPath, f.name).slice(dir.length + 1), readFileSync(join(f.parentPath, f.name))]));

const row = (slug, cell) => `<tr>
<td width="112">${cell}</td>
<td><b><a href="${ORG}/${slug}">${slug}</a></b> — A case / Un cas <a href="${SITE}/${slug}/"><img src="https://img.shields.io/badge/-Website-181717" alt="Website"></a></td>
</tr>`;
const iconRow = (slug) => row(slug, `<a href="${ORG}/${slug}"><img src="${SITE}/brand/icons/${slug}.webp" alt="${slug}" width="100"></a>`);
const posterRow = (slug) => row(slug, `<a href="${ORG}/${slug}"><img src="${SITE}/brand/posters/${slug}.webp" alt="${slug} poster" width="100"></a>`);

const pixels = async (image) => new Uint8Array(await sharp(image).autoOrient().flatten({ background: '#808080' }).resize(16, 16, { fit: 'fill' }).toColourspace('srgb').raw().toBuffer());

// 1 -------------------------------------------------------------------------------------------------
test('1. a site built with every case of an icon, then without: the rows of the organisation README, the pictures served, the catalog report, and nothing else changed', async (t) => {
  const roots = [mkdtempSync(join(tmpdir(), 'zurp-icons-')), mkdtempSync(join(tmpdir(), 'zurp-no-icons-'))];
  try {
    // Every step of a deployment passes, in both: deploy() throws on the first that does not.
    const [site, before] = await Promise.all([deploy(roots[0], { icons: true }), deploy(roots[1], { icons: false })]);
    const served = (slug) => readFileSync(join(site.dist, 'brand', 'icons', `${slug}.webp`));

    await t.test('a usable icon, with a poster or without: its row shows it at the site\'s address, never « poster »; the file served is the one the sheet names, whole', async () => {
      for (const slug of WITH_ICON) assert.equal(site.rows[slug], iconRow(slug), slug);
      for (const [slug, source, size] of [['own', ICON, [200, 100]], ['same', POSTER, [200, 250]], ['bare-own', PHOTO, [90, 40]], ['heavy', HEAVY, [200, 200]]]) {
        const { format, width, height, hasAlpha } = await sharp(served(slug)).metadata();
        assert.deepEqual([format, width, height], ['webp', ...size], `${slug}: at the proportions of its source, upright, never enlarged`);
        if (slug === 'own') assert.ok(hasAlpha, 'its transparency kept');
        assert.ok(pictureDistance(await pixels(served(slug)), await pixels(source)) <= SAME_PICTURE, `${slug}: the picture the sheet names`);
      }
      assert.ok(pictureDistance(await pixels(served('own')), await pixels(POSTER)) > 5 * SAME_PICTURE, 'told apart from the poster');
    });

    await t.test('no icon, or one that cannot be used: the row shows the poster, or no image without a poster — the row of a sheet without `icon`, to the byte', () => {
      for (const [slug, { poster }] of Object.entries(CASES)) {
        const without = poster ? posterRow(slug) : row(slug, '');
        assert.equal(before.rows[slug], without, `${slug}, its sheet without its icon`);
        if (!WITH_ICON.includes(slug)) assert.equal(site.rows[slug], without, slug);
      }
    });

    await t.test('every product is published, and the catalog report says what is wrong with an icon, in the engine\'s words: of each that cannot be used, and of no other', () => {
      assert.deepEqual(site.products.toSorted(), Object.keys(CASES).sort());
      const said = site.problems.filter((p) => p.field === 'icon');
      assert.deepEqual(said.map((p) => p.repo).sort(), Object.keys(FAULTS).sort());
      for (const { repo, kind, message } of said) {
        const [expected, why] = FAULTS[repo];
        const prefix = `repository ${repo} (9_Assets/zurp.yml): field \`icon\`: `;
        assert.equal(kind, expected, repo);
        assert.ok(message.startsWith(prefix), message);
        if (typeof why === 'string') assert.equal(message.slice(prefix.length), why, repo);
        else assert.match(message.slice(prefix.length), why, repo);
        assert.ok(site.report.includes(prefix), `${repo}, in the report`);
      }
      assert.match(site.report, /Icons declared and left out/);
      assert.deepEqual(before.problems.filter((p) => p.field === 'icon'), [], 'a sheet without it: nothing said');
      for (const { problems } of [site, before]) assert.deepEqual(problems.filter((p) => p.kind === 'org-notice'), [], 'no language asked for');
      assert.match(site.check, new RegExp(`^Icons of the organisation README: ${WITH_ICON.length} compared with the image the sheet names \\((?:(?:${WITH_ICON.join('|')})(?:, )?){${WITH_ICON.length}}\\), none served for another product$`, 'm'));
    });

    await t.test('nothing else changes: an icon served for the products that have one and no other, no original of an icon in dist/, every other file of the site and every README header to the byte', () => {
      const [now, then] = [tree(site.dist), tree(before.dist)];
      const icons = Object.keys(now).filter((path) => path.startsWith('brand/icons/'));
      assert.deepEqual(icons.sort(), WITH_ICON.map((slug) => `brand/icons/${slug}.webp`).sort());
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
test('2. what is served of an image, whatever its form: grey, 16 bits, CMYK, very high or very wide — inside the box, and scripts/lib/check-icons.mjs takes it; another picture, one cropped, one served for a product without an icon are refused', async () => {
  const dist = mkdtempSync(join(tmpdir(), 'zurp-icons-dist-'));
  try {
    mkdirSync(join(dist, 'brand', 'icons'), { recursive: true });
    const problems = async (webp, original) => {
      writeFileSync(join(dist, 'brand', 'icons', 'gizmo.webp'), webp);
      const product = original === null ? { iconPath: null, iconFile: null } : { iconPath: '9_Assets/a.png', iconFile: 'gizmo.png' };
      return iconProblems(dist, [{ slug: 'gizmo', ...product }], (file) => (assert.equal(file, 'gizmo.png'), original));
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
      assert.deepEqual(await problems(webp, original), [], what);
    }
    const webp = await iconWebp(ICON);
    const one = async (list, message) => assert.ok(list.length === 1 && message.test(list[0]), `${message}: ${list.join('\n')}`);
    await one(await problems(await sharp(webp).negate({ alpha: false }).webp().toBuffer(), ICON), /gizmo\.webp is not the picture the sheet of gizmo names, 9_Assets\/a\.png/);
    assert.match((await problems(await sharp(ICON).resize(200, 200).webp().toBuffer(), ICON)).join('\n'), /is 200 × 200, expected 200 × 100/);
    await one(await problems(webp, null), /is served: gizmo has no icon, its sheet names none or one that cannot be used/);
  } finally {
    rmSync(dist, { recursive: true, force: true });
  }
});

// 3 -------------------------------------------------------------------------------------------------
test('3. scripts/check-dist.mjs refuses a site whose icon is another picture, is missing, or is served for a product without one', { skip: !existsSync(join(DIST, 'brand', 'icons')) && 'no dist/brand/icons/: run the build first' }, async () => {
  const icon = (slug) => join('brand', 'icons', `${slug}.webp`);
  await assertRefused([
    { what: 'Golem\'s icon, its poster', alter: (copy) => cpSync(copy.path('brand/posters/golem.webp'), copy.path(icon('golem'))), said: ['dist/brand/icons/golem.webp is not the picture the sheet of golem names, 9_Assets/golem-icon.png'] },
    { what: 'an icon for Kraken', alter: (copy) => cpSync(copy.path('brand/posters/kraken.webp'), copy.path(icon('kraken'))), said: ['dist/brand/icons/kraken.webp is served: kraken has no icon'] },
    { what: 'Sphinx\'s icon gone', alter: (copy) => rmSync(copy.path(icon('sphinx'))), said: ['missing file at a stable README URL: dist/brand/icons/sphinx.webp'] },
  ]);
});
