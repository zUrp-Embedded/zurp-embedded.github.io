// The textures of the shell at `/texture/<id>.webp` (src/lib/shell-textures.mjs): each PNG of
// src/assets/matiere/ re-encoded as a WebP at its own size — not scaled, not cropped, not retouched —,
// its alpha channel kept (the frame's centre and the pits' ground stay transparent). The PNG is read
// by its path from the repository root (the build's working directory, as content/ and the fonts of
// src/lib/placeholder-posters.mjs are), never imported: an imported image is copied to dist/_astro as
// it is, and the brown tile's PNG is over the weight ceiling of scripts/check-dist.mjs.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { SHELL_TEXTURES, textureSource } from '../../lib/shell-textures.mjs';

export function getStaticPaths() {
  return SHELL_TEXTURES.map(({ id }) => ({ params: { id } }));
}

export const GET: APIRoute = async ({ params }) => {
  const texture = SHELL_TEXTURES.find((t) => t.id === params.id);
  if (!texture) throw new Error(`texture: no texture ${JSON.stringify(params.id)}`);
  const data = await sharp(await readFile(resolve(process.cwd(), textureSource(texture.id))))
    .webp({ quality: texture.quality, alphaQuality: 100 })
    .toBuffer();
  return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/webp' } });
};
