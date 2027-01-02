// The icon of a product in the projects tables of the organisation README
// (content/readme-kit/projects-table.md), in place of the thumbnail of its poster: its stable address,
// brand/icons/<slug>.webp (src/pages/brand/icons/[slug].webp.ts), and the size it is served in.
//
// THE ENGINE READS IT. `icon` is a field of a sheet the engine knows: it reads the file the sheet names,
// says what is wrong with it, and keeps the original bytes of a usable one beside the snapshot, in
// .zurp-catalog/icons/<iconFile> (zurp-o-matic/catalog/read.mjs, loader.mjs). A product without a usable
// icon has neither `iconPath` nor `iconFile`: its row shows its poster, or no image, and nothing is
// served at the address above.

import { join } from 'node:path';
import sharp from 'sharp';
import { SNAPSHOT_DIR } from '../../zurp-o-matic/catalog/loader.mjs';

/** The published path of a product's icon, relative to the site's root: the README cites it, it never changes. */
export const iconUrlPath = (slug) => `brand/icons/${slug}.webp`;

/** The box an icon is served in, in px: twice the 100 px a row shows it at, and a height no icon needs. */
export const ICON_BOX = Object.freeze({ width: 200, height: 400 });

/** The original bytes of an icon, beside the snapshot of the site at `root`: `file`, the `iconFile` of its product. */
export const iconOriginal = (root, file) => join(root, SNAPSHOT_DIR, 'icons', file);

/**
 * The icon as served: whole, at its proportions, inside ICON_BOX, never enlarged, its transparency
 * kept; without loss, so that a small drawing keeps its edges (at most 320 KB, whatever the image).
 * @param {Uint8Array} bytes the original
 * @returns {Promise<Buffer>}
 */
export const iconWebp = (bytes) =>
  sharp(bytes).autoOrient().resize({ ...ICON_BOX, fit: 'inside', withoutEnlargement: true }).webp({ lossless: true }).toBuffer();
