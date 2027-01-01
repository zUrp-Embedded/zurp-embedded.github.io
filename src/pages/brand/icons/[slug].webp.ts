// Stable URLs /brand/icons/<slug>.webp: the picture of a product in the projects tables of the
// organisation README (content/readme-kit/projects-table.md), for each product whose sheet names an
// `icon` — and for those only: the row of another shows brand/posters/<slug>.webp.
// The icon the build read (src/lib/product-icons.mjs); when it cannot be shown, the poster as
// brand/posters/<slug>.webp serves it, else the provisional poster its slug picks: the README cites
// this address whatever became of the icon, it always holds a picture.
// Linked by URL from the organisation README: never move or rename. Convention: src/lib/brand-images.ts.
import type { APIRoute } from 'astro';
import { getCatalog, type CatalogProduct } from '../../../data/catalog';
import { placeholderContent, placeholderFor, placeholderWebp } from '../../../lib/placeholder-posters.mjs';
import { brandPoster } from '../../../lib/poster-images';
import { iconWebp, keptIcons } from '../../../lib/product-icons.mjs';

export async function getStaticPaths() {
  return (await getCatalog()).filter((p) => p.icon !== undefined).map((p) => ({ params: { slug: p.slug }, props: { product: p } }));
}

export const GET: APIRoute<{ product: CatalogProduct }> = async ({ props }) => {
  const { slug, poster } = props.product;
  // The site's root is the working directory, as in src/content.config.ts.
  const { original } = keptIcons(process.cwd())[slug];
  if (original === null && poster !== null) return brandPoster(poster);
  const picture = original === null ? await placeholderWebp(placeholderFor(slug), placeholderContent()) : await iconWebp(original);
  return new Response(new Uint8Array(picture), { headers: { 'Content-Type': 'image/webp' } });
};
