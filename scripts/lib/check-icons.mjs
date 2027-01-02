// What dist/ serves for the icons of the organisation README (src/lib/brand-icon.mjs), checked by
// scripts/check-dist.mjs on every build, against the original of each the engine kept beside its snapshot.
//
// A product with an icon — its sheet names one, and the engine could read it: `iconPath`, `iconFile` —
// has a file at brand/icons/<slug>.webp: the same picture, whole, at the size its proportions give
// inside ICON_BOX. A product without one — its sheet names none, or one that cannot be used — has no
// file there. (That the file is there at all is the list of the stable URLs of scripts/check-dist.mjs.)

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { ICON_BOX, iconUrlPath } from '../../src/lib/brand-icon.mjs';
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
 * @param {Array<{ slug: string, iconPath: string | null, iconFile: string | null }>} products the built catalog's
 * @param {(iconFile: string) => Uint8Array} original the original bytes of an icon, beside the snapshot
 * @returns {Promise<string[]>}
 */
export async function iconProblems(distDir, products, original) {
  const problems = [];
  for (const { slug, iconPath, iconFile } of products) {
    const where = `dist/${iconUrlPath(slug)}`;
    const file = join(distDir, iconUrlPath(slug));
    if (!existsSync(file)) continue;
    if (iconFile === null) {
      problems.push(`${where} is served: ${slug} has no icon, its sheet names none or one that cannot be used`);
      continue;
    }
    const source = original(iconFile);
    const { autoOrient } = await sharp(source).metadata();
    const [width, height] = iconSize(autoOrient);
    const bytes = readFileSync(file);
    const served = await sharp(bytes).metadata();
    if (Math.abs(served.width - width) > 1 || Math.abs(served.height - height) > 1) {
      problems.push(`${where} is ${served.width} × ${served.height}, expected ${width} × ${height}: ${iconPath} (${autoOrient.width} × ${autoOrient.height}) whole, at its proportions`);
    }
    // The original reduced to that size first: a strip a pixel high has lost what its original shows.
    const expected = await sharp(source).autoOrient().resize(width, height, { fit: 'fill' }).webp({ lossless: true }).toBuffer();
    const distance = pictureDistance(await small(bytes), await small(expected));
    if (distance > SAME_PICTURE) problems.push(`${where} is not the picture the sheet of ${slug} names, ${iconPath} (${distance.toFixed(3)} from it, at most ${SAME_PICTURE})`);
  }
  return problems;
}
