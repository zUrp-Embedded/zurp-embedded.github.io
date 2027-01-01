// The icon a product's sheet names (`icon`, a field of the organisation: `sheetFields` of
// zurp-o-matic.yml), shown in the projects tables of the organisation README in place of the
// thumbnail of its poster (content/readme-kit/projects-table.md), at a stable address of the site,
// brand/icons/<slug>.webp (src/pages/brand/icons/[slug].webp.ts).
//
// READ DURING THE BUILD, BESIDE THE ENGINE. The engine reads the images it knows (`poster`,
// `readmeImage`); `icon` is a text to it. `withIcons` wraps its loader (src/content.config.ts): once
// the catalog is read, each icon is read through the same backends, from the same source — the build
// is the one step of the deployment that has GitHub's token (.github/workflows/deploy.yml). A request
// that fails, but for a file absent (a 404), fails the build: a passing failure must not take the
// icons away in silence.
//
// AN ICON THAT CANNOT BE SHOWN NEVER BREAKS A ROW. The template knows the field, not the fate of its
// image: a row whose sheet has an `icon` always names the address above, so the site always serves
// it. Without a usable icon, it holds the thumbnail of the poster (the file of
// brand/posters/<slug>.webp), or, without a poster either, the provisional poster the site shows in
// its place everywhere else. What is wrong is said:
//   - a name ill-formed (out of the assets folder, not a PNG, JPEG, WebP or AVIF file) is left out by
//     the engine (the `pattern` of the field): the product has no `icon`, its row is that of a sheet
//     without one; in the catalog report and in the check of a member;
//   - an icon written by language is said by the site's interpretation (src/lib/interpretation.mjs):
//     in the catalog report;
//   - a file absent or that does not decode is said here, in the build's log only.
//
// WHAT THE BUILD KEEPS, beside the catalog's snapshot (.zurp-catalog/): the original bytes of each
// usable icon (icons/) and the fate of every one (icons.json), which scripts/check-dist.mjs reads
// after the build, without a token.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { SNAPSHOT_DIR, SNAPSHOT_FILE, readSnapshot } from '../../zurp-o-matic/catalog/loader.mjs';
import { sheetImageProblem } from '../../zurp-o-matic/catalog/read.mjs';
import { TOKEN_VAR, catalogSource, githubBackend, simulatorBackend } from '../../zurp-o-matic/catalog/source.mjs';

/** The published path of a product's icon, relative to the site's root: the README cites it, it never changes. */
export const iconPath = (slug) => `brand/icons/${slug}.webp`;

/** The box an icon is served in, in px: twice the 100 px a row shows it at, and a height no icon needs. */
export const ICON_BOX = Object.freeze({ width: 200, height: 400 });

const ICONS_DIR = `${SNAPSHOT_DIR}/icons`;
const ICONS_FILE = `${SNAPSHOT_DIR}/icons.json`;

/**
 * The icon as served: whole, at its proportions, inside ICON_BOX, never enlarged, its transparency
 * kept; without loss, so that a small drawing keeps its edges (at most 320 KB, whatever the image).
 * @param {Uint8Array} bytes the original
 * @returns {Promise<Buffer>}
 */
export const iconWebp = (bytes) =>
  sharp(bytes).autoOrient().resize({ ...ICON_BOX, fit: 'inside', withoutEnlargement: true }).webp({ lossless: true }).toBuffer();

/**
 * Reads the icon of each product of the snapshot under `root` and keeps it beside the snapshot (what
 * the build keeps, above). `warn` is given one message per icon named and not usable: the repository,
 * the field, why.
 * @param {{ root: string, config: any, warn: (message: string) => void, env?: Record<string, string | undefined>, backend?: { readFile(repo: string, path: string): Promise<Buffer | null> } }} options
 *   `config`: the engine's configuration; `backend`: where the repositories are read (default: the
 *   source ZURP_CATALOG names, as the engine reads it)
 */
export async function keepIcons({ root, config, warn, env = process.env, backend }) {
  const { assets, sheet } = config.members;
  const { products } = readSnapshot(join(root, SNAPSHOT_FILE), config);
  const kept = {};
  mkdirSync(join(root, ICONS_DIR), { recursive: true });
  for (const product of products) {
    if (product.icon === undefined) continue;
    // By language: no file is named (the interpretation says it).
    if (typeof product.icon !== 'string') {
      kept[product.slug] = { path: null, file: null };
      continue;
    }
    backend ??= catalogSource(env) === 'github' ? githubBackend({ token: env[TOKEN_VAR] || undefined, org: config.org }) : simulatorBackend(config.files.simulator, { org: config.org });
    const path = `${assets}/${product.icon}`;
    const bytes = await backend.readFile(product.repo.replace(/\/+$/, '').split('/').at(-1), path);
    const problem = bytes === null ? 'does not exist in the repository' : await sheetImageProblem(bytes);
    if (problem) {
      kept[product.slug] = { path, file: null };
      warn(`${product.origin} (${sheet}): field \`icon\`: ${path} ${problem} — the organisation README shows ${product.posterPath === null ? 'a provisional poster' : 'the poster'} in its place`);
      continue;
    }
    const file = `${product.slug}${extname(product.icon).toLowerCase()}`;
    writeFileSync(join(root, ICONS_DIR, file), bytes);
    kept[product.slug] = { path, file };
  }
  writeFileSync(join(root, ICONS_FILE), `${JSON.stringify(kept, null, 2)}\n`);
}

/**
 * The icons the last build kept under `root`, by slug: the `path` its sheet names in its repository
 * (null: written by language) and the `original` bytes, null when it is not usable.
 * @param {string} root
 * @returns {Record<string, { path: string | null, original: Buffer | null }>}
 */
export function keptIcons(root) {
  const index = join(root, ICONS_FILE);
  if (!existsSync(index)) throw new Error(`no icons kept at ${index} — build the site first (ZURP_CATALOG=simulator|github)`);
  return Object.fromEntries(
    Object.entries(JSON.parse(readFileSync(index, 'utf8'))).map(([slug, { path, file }]) => [slug, { path, original: file === null ? null : readFileSync(join(root, ICONS_DIR, file)) }]),
  );
}

/**
 * The engine's loader, then the icons (src/content.config.ts).
 * @template {{ load: (context: any) => Promise<void> }} L
 * @param {L} loader
 * @param {any} config the engine's configuration
 * @returns {L}
 */
export function withIcons(loader, config) {
  return {
    ...loader,
    async load(context) {
      await loader.load(context);
      await keepIcons({ root: fileURLToPath(context.config.root), config, warn: (message) => context.logger.warn(message) });
    },
  };
}
