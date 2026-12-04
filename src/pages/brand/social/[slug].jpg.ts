// SOURCE: zurp-astronomics-site — stable URLs /brand/social/<slug>.jpg: each product repository's GitHub social preview card
// AUTHOR: engineer
// DATE: 2026-10-03
// STATUS: active
//
// Published at https://zurp-embedded.github.io/brand/social/<slug>.jpg — one 1280 × 640 px JPEG
// per product of the catalog (src/data/catalog.ts; <slug> = its `slug`), composed at build time from the
// product's `poster`, `name` and `slogan`, signed with the site's name (content/site.yml;
// composition: src/lib/social-card.ts; a product published without a poster gets its card with the
// provisional poster the site shows in its place — src/lib/placeholder-posters.mjs, placeholderFor —,
// and its page names this card as its og:image). A new product gets its card
// with no change here. Uploaded by hand in each repository's Settings → Social preview (see
// readme-kit/README.md): never move or rename. Convention: src/lib/brand-images.ts.
// A slogan the sheet writes by language (src/lib/languages.mjs): an image cannot change with its
// reader, it is drawn in English, else in the first language the sheet writes.
import type { APIRoute } from 'astro';
import { getCatalog, type CatalogProduct } from '../../../data/catalog';
import { socialCard } from '../../../lib/social-card';
import { siteContent } from '../../../lib/content.mjs';
import { fixedOf } from '../../../lib/languages.mjs';
import { placeholderContent, placeholderFor, placeholderWebp } from '../../../lib/placeholder-posters.mjs';

export async function getStaticPaths() {
  return (await getCatalog()).map((p) => ({ params: { slug: p.slug }, props: { product: p } }));
}

export const GET: APIRoute<{ product: CatalogProduct }> = async ({ props }) => {
  const { poster, slug, name, slogan } = props.product;
  return socialCard(poster ?? (await placeholderWebp(placeholderFor(slug), placeholderContent())), name, fixedOf(slogan), siteContent().name);
};
