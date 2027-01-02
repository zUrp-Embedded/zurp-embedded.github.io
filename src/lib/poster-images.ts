// The images the site makes of a product's own poster, each under the weight ceiling of
// scripts/check-dist.mjs whatever the poster (src/lib/poster-weight.mjs says how a heavy one is made
// lighter): its tile (src/components/v2/PosterTile.astro), the top of its page and its page's og:image
// (src/pages/[slug]/index.astro), its stable URL (src/pages/brand/posters/[slug].webp.ts). Its social
// card needs none of it: the card's size and quality are fixed, and the noisiest poster leaves it
// under 260 KB (src/lib/social-card.ts). One more image made of a poster goes through here too: a
// poster is any picture a project chooses, and one image over the ceiling stops the whole site.
//
// Astro writes the images of a page after the pages, from the settings the page gave: the weight is
// read before, by encoding here with the same service and the same transforms (`getImage` and the
// service's `getSrcSet`), so the bytes weighed are the bytes written.
import { readFile } from 'node:fs/promises';
import type { ImageMetadata } from 'astro';
import { getImage, imageConfig } from 'astro:assets';
import { BRAND_POSTER_WIDTH, brandWebp, localImageService, sourcePath } from './brand-images';
import { underCeiling } from './poster-weight.mjs';

/** The quality of every image of a poster, as long as it holds under the ceiling. */
const POSTER_QUALITY = 78;

/**
 * The settings of an image of `poster`, for <Image> or `getImage`: `widths` and POSTER_QUALITY as they
 * are when every file they give is under the ceiling, else lighter ones; `width`, the widest.
 *
 * ⚠ `getImage` is asked for its `options` only: reading its `src`, or giving it `widths`, would make the
 * build write the images of an encoding that is only being weighed.
 */
export async function posterImage<F extends 'webp' | 'jpg'>(poster: ImageMetadata, widths: number[], format: F) {
  const service = await localImageService();
  const fsPath = sourcePath(poster);
  const source = new Uint8Array(await readFile(fsPath));
  async function* weights(encoding: { widths: number[]; quality: number }) {
    const { options } = await getImage({ src: poster, width: encoding.widths.at(-1), format, quality: encoding.quality });
    const candidates = (await service.getSrcSet!({ ...options, widths: [...encoding.widths] }, imageConfig, console as never)).map((c) => c.transform);
    // The image of its `src`, then those of its `srcset`, the widest first: the likeliest too heavy.
    const others = candidates.filter((c) => c.width !== options.width || c.height !== options.height).reverse();
    for (const transform of [options, ...others]) {
      const { data } = await service.transform(source, { ...transform, src: fsPath } as never, imageConfig, console as never);
      yield data.length;
    }
  }
  const encoding = await underCeiling(widths, POSTER_QUALITY, weights, fsPath);
  return { src: poster, width: encoding.widths.at(-1)!, widths: encoding.widths, format, quality: encoding.quality };
}

/** The poster at its stable URL: BRAND_POSTER_WIDTH px wide, its proportions kept; lighter when it would be over the ceiling. */
export async function brandPoster(poster: ImageMetadata): Promise<Response> {
  const webp = (width: number, quality: number) => brandWebp(poster, width, quality);
  async function* weights(encoding: { widths: number[]; quality: number }) {
    yield (await (await webp(encoding.widths[0], encoding.quality)).arrayBuffer()).byteLength;
  }
  const { widths, quality } = await underCeiling([BRAND_POSTER_WIDTH], POSTER_QUALITY, weights, sourcePath(poster));
  return webp(widths[0], quality);
}
