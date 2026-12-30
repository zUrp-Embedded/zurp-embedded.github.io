// SOURCE: zurp-astronomics-site — site icons (favicon, apple-touch-icon, 192 px icon) and the GitHub organisation avatar, rendered at build time from one drawing
// AUTHOR: engineer
// DATE: 2026-10-03
// STATUS: active
//
// SOURCE DRAWING. src/assets/brand/zurp-embedded-logo.png — the logo of the zUrp Embedded
// organisation, chosen by the human on 2026-12-30: an empty form box, cream, and an orange tick to its
// right, OUTSIDE the box (on purpose: it is the subject of the logo), on rusty brown. 800 × 800 PNG,
// opaque, the human's file byte for byte.
//
// ONE TREATMENT, at every size, 16 px included: the whole logo, reduced to the icon's size and nothing
// else — no crop, no white square, no border, no colour, contrast or sharpness touched. (Until then the
// icons came from the « Low-Tech & DIY » sticker: a crop on its cat in the tab, the whole on a white
// square elsewhere.)
//
// PUBLISHED FILES (static endpoints, src/pages/…; scripts/check-dist.mjs and test/icons.test.mjs mirror
// this list — change them together, or never):
//   /favicon.ico            16 + 32 px   the file browsers and tools request on their own
//   /favicon-16.png         16 × 16      <link rel="icon" sizes="16x16">
//   /favicon-32.png         32 × 32      <link rel="icon" sizes="32x32">
//   /icon-192.png           192 × 192    <link rel="icon" sizes="192x192"> (Android, pinned tabs)
//   /apple-touch-icon.png   180 × 180    <link rel="apple-touch-icon"> (iOS home screen; iOS also
//                                        requests this path on its own)
//   /brand/avatar.png       480 × 480    STABLE URL, the GitHub organisation avatar (uploaded by hand:
//                                        the guide of the kit, content/readme-kit/guide.md § 4, says
//                                        where). Never move or rename it.
// Declared in the <head> of every page by src/layouts/V2Layout.astro.
//
// HOW. sharp (the image library Astro uses, declared in package.json; see src/lib/social-card.ts),
// reading the logo by its path from the repository root, never by an `import`: Astro copies an imported
// image as is into dist/_astro, and this one (843 KB) is over the weight ceiling of
// scripts/check-dist.mjs (the shell's textures do the same: src/pages/texture/[id].webp.ts).
// No web app manifest: nothing on this site is installable, the 192 px icon is declared directly.

import sharp from 'sharp';

/** The logo, from the repository root (the build's working directory). */
const LOGO = 'src/assets/brand/zurp-embedded-logo.png';

/** Size of the avatar (/brand/avatar.png), the largest icon published. */
export const AVATAR_SIZE = 480;

/** The whole logo reduced to `size` px, as PNG bytes (RGBA, as ICO containers expect). */
export async function logoIcon(size: number): Promise<Buffer> {
  const { width, height } = await sharp(LOGO).metadata();
  if (width !== height) {
    throw new Error(`site icons: ${LOGO} is ${width} × ${height}, expected a square`);
  }
  return sharp(LOGO)
    .resize(size, size, { kernel: 'lanczos3' })
    .ensureAlpha()
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();
}

/**
 * A Windows ICO holding one PNG image per entry (PNG-in-ICO, read by every current browser and by
 * Windows since Vista). The container is 6 + 16 × n header bytes followed by the PNGs as they are.
 */
export function icoFromPngs(images: { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e); // width (0 = 256)
    header.writeUInt8(size >= 256 ? 0 : size, e + 1); // height
    header.writeUInt8(0, e + 2); // palette colours: none
    header.writeUInt8(0, e + 3); // reserved
    header.writeUInt16LE(1, e + 4); // colour planes
    header.writeUInt16LE(32, e + 6); // bits per pixel
    header.writeUInt32LE(png.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.png)]);
}

export const pngResponse = (data: Buffer) => new Response(data, { headers: { 'Content-Type': 'image/png' } });
