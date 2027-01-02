// Stable URLs /brand/icons/<slug>.webp: the picture of a product in the projects tables of the
// organisation README (content/readme-kit/projects-table.md), for each product that has an icon — and
// for those only: the row of another shows brand/posters/<slug>.webp, or no image.
// The file is the one the engine kept beside its snapshot (src/lib/brand-icon.mjs), read there and not
// through the collection: src/content.config.ts says why.
// Linked by URL from the organisation README: never move or rename. Convention: src/lib/brand-images.ts.
import type { APIRoute } from 'astro';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { iconOriginal, iconWebp } from '../../../lib/brand-icon.mjs';
import { SNAPSHOT_FILE, readSnapshot } from '../../../../zurp-o-matic/catalog/loader.mjs';
import { readConfig } from '../../../../zurp-o-matic/config.mjs';

// The site's root is the working directory, as in src/content.config.ts.
const ROOT = process.cwd();

export function getStaticPaths() {
  const { products } = readSnapshot(join(ROOT, SNAPSHOT_FILE), readConfig(ROOT)) as { products: Array<{ slug: string; iconFile: string | null }> };
  return products.filter((p) => p.iconFile !== null).map((p) => ({ params: { slug: p.slug }, props: { file: p.iconFile } }));
}

export const GET: APIRoute<{ file: string }> = async ({ props }) =>
  new Response(new Uint8Array(await iconWebp(readFileSync(iconOriginal(ROOT, props.file)))), { headers: { 'Content-Type': 'image/webp' } });
