// The textures of the shell (src/components/v2/SiteHeader.astro, Footer.astro, src/layouts/V2Layout.astro):
// the matter of the « Bureau chaleureux » mock-up the human validated on 2026-11-30, four files of the
// workshop (design/matiere/) kept in src/assets/matiere/ byte for byte — never retouched; their
// sha256 are written in test/shell.test.mjs.
//   - brun-rouille: the repeatable tile of the brown surfaces (the headers' and the footer's ground);
//   - papier-creme: the repeatable tile of the page's ground;
//   - cadre-use: the worn frame, in 9 parts (`border-image`), its centre transparent;
//   - usure-lettres: the pits of the letters of the full header's title, on transparency.
// src/pages/texture/[id].webp.ts serves each one re-encoded as a WebP at `texture/<id>.webp`, at its own
// size (nothing cropped nor scaled), its transparency kept, its PNG read by its path, never imported:
// the brown tile's PNG (615 125 bytes) is over the weight ceiling of scripts/check-dist.mjs, which
// checks every one of them in dist/ (present, the size of its source, with an alpha channel exactly
// when its source has one). The CSS names them by these URLs (scripts/lib/check-shell.mjs,
// SHELL_TEXTURES).
//
// No import: scripts/check-dist.mjs reads it.

/** The textures, by id: the file name in src/assets/matiere/ (PNG) and in dist/texture/ (WebP). */
export const SHELL_TEXTURES = [
  { id: 'brun-rouille', quality: 80 },
  { id: 'papier-creme', quality: 80 },
  { id: 'cadre-use', quality: 90 },
  { id: 'usure-lettres', quality: 90 },
];

/** The source of a texture, relative to the repository. */
export const textureSource = (id) => `src/assets/matiere/${id}.png`;

/** The published path of a texture, relative to the site root. */
export const texturePath = (id) => `texture/${id}.webp`;
