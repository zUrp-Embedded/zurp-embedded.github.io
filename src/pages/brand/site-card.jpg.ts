// Published at https://zurp-embedded.github.io/brand/site-card.jpg — the social card of the home page,
// and of any page that passes none (src/layouts/V2Layout.astro's default): the whole zUrp Embedded
// plate on the rusty brown of the site's header, the site's motto (`header.subtitle` of
// content/site.yml, in English: one card for every reader) under it, the header's three bands along
// the bottom edge, 1200 × 630 px JPEG. Product pages keep their poster's card.
// Drawing: src/lib/site-card.mjs; convention: src/lib/brand-images.ts.
import type { APIRoute } from 'astro';
import { siteContent } from '../../lib/content.mjs';
import { siteCardJpeg } from '../../lib/site-card.mjs';

export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await siteCardJpeg(siteContent().header.subtitle)), { headers: { 'Content-Type': 'image/jpeg' } });
