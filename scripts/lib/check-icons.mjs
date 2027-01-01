// What dist/ serves for the icons of the organisation README (src/lib/product-icons.mjs), checked by
// scripts/check-dist.mjs on every build, against what the build kept of each icon beside its snapshot.
//
// A product whose sheet has an `icon` has a file at brand/icons/<slug>.webp:
//   - its icon, when the build could read it: the file its sheet names, by its path in the assets
//     folder; the same picture, whole, at the size its proportions give inside ICON_BOX;
//   - else, byte for byte, what the site shows in its place: brand/posters/<slug>.webp, or without a
//     poster the provisional poster its slug picks.
// A product whose sheet has none has no file there. (That the file is there at all is the list of the
// stable URLs of scripts/check-dist.mjs.)

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { ICON_BOX, iconPath } from '../../src/lib/product-icons.mjs';
import { placeholderFor, placeholderPath } from '../../src/lib/placeholder-posters.mjs';
import { PICTURE_SIDE, SAME_PICTURE, pictureDistance } from './check-page.mjs';

/** The picture small, upright, its transparency on a grey neither a white nor a black drawing is lost on. */
const small = async (image) =>
  new Uint8Array(await sharp(image).autoOrient().flatten({ background: '#808080' }).resize(PICTURE_SIDE, PICTURE_SIDE, { fit: 'fill' }).toColourspace('srgb').raw().toBuffer());

/** The size an image of `width` × `height` is served at: inside ICON_BOX, its proportions kept, never enlarged. */
export function iconSize({ width, height }) {
  const scale = Math.min(ICON_BOX.width / width, ICON_BOX.height / height, 1);
  return [width, height].map((side) => Math.max(1, Math.round(side * scale)));
}

/**
 * @param {string} distDir
 * @param {Array<{ slug: string, icon?: unknown, posterPath: string | null }>} products the built catalog's
 * @param {Record<string, { path: string | null, original: Uint8Array | null }>} kept what the build kept (keptIcons)
 * @param {string} assets the assets folder of a member (`members.assets` of the configuration)
 * @returns {Promise<string[]>}
 */
export async function iconProblems(distDir, products, kept, assets) {
  const problems = [];
  for (const { slug, icon, posterPath } of products) {
    const where = `dist/${iconPath(slug)}`;
    const file = join(distDir, iconPath(slug));
    if (icon === undefined) {
      if (existsSync(file)) problems.push(`${where} is served: the sheet of ${slug} names no icon`);
      continue;
    }
    if (!existsSync(file)) continue;
    const named = typeof icon === 'string' ? `${assets}/${icon}` : null;
    const read = kept[slug];
    if (read === undefined || read.path !== named) {
      problems.push(`${where}: the sheet names ${named ?? 'no file (an icon by language)'}, the build read ${read?.path ?? 'none'}`);
      continue;
    }
    if (read.original === null) {
      const instead = posterPath === null ? placeholderPath(placeholderFor(slug)) : `brand/posters/${slug}.webp`;
      const shown = join(distDir, instead);
      if (!existsSync(shown) || !readFileSync(file).equals(readFileSync(shown))) problems.push(`${where}: the icon of ${slug} is not usable, expected the picture of dist/${instead}`);
      continue;
    }
    const { autoOrient } = await sharp(read.original).metadata();
    const [width, height] = iconSize(autoOrient);
    const bytes = readFileSync(file);
    const served = await sharp(bytes).metadata();
    if (Math.abs(served.width - width) > 1 || Math.abs(served.height - height) > 1) {
      problems.push(`${where} is ${served.width} × ${served.height}, expected ${width} × ${height}: ${named} (${autoOrient.width} × ${autoOrient.height}) whole, at its proportions`);
    }
    // The original reduced to that size first: a strip a pixel high has lost what its original shows.
    const expected = await sharp(read.original).autoOrient().resize(width, height, { fit: 'fill' }).webp({ lossless: true }).toBuffer();
    const distance = pictureDistance(await small(bytes), await small(expected));
    if (distance > SAME_PICTURE) problems.push(`${where} is not the picture the sheet of ${slug} names, ${named} (${distance.toFixed(3)} from it, at most ${SAME_PICTURE})`);
  }
  return problems;
}
