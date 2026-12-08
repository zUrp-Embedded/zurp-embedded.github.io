// Stable URLs /brand/placeholders/<name>.webp: the provisional posters, « failed engineering
// drawings » a product repository copies into its 9_Assets/ until it has its own poster
// (content/readme-kit/guide.md, § 2). One file per drawing of src/lib/placeholder-posters.mjs
// (PLACEHOLDER_IDS): the human's retouched version of the drawing when src/assets/placeholders/
// holds one (`<name>.png`), else the drawing, its texts from content/placeholders.yml, rendered at
// each build. A file of that folder named by no drawing fails the build (retouchedPlaceholders).
// Never move or rename one: README and repositories take them by URL. Convention: src/lib/brand-images.ts.
import type { APIRoute } from 'astro';
import { PLACEHOLDER_IDS, placeholderContent, placeholderWebp, retouchedPlaceholders } from '../../../lib/placeholder-posters.mjs';

export function getStaticPaths() {
  retouchedPlaceholders();
  return PLACEHOLDER_IDS.map((name) => ({ params: { name } }));
}

export const GET: APIRoute = async ({ params }) =>
  new Response(await placeholderWebp(String(params.name), placeholderContent()), { headers: { 'Content-Type': 'image/webp' } });
