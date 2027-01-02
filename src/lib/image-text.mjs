// What the modules that draw a text into an image share (src/lib/social-card.ts,
// src/lib/signature-image.mjs, src/lib/site-card.mjs, src/lib/placeholder-posters.mjs): the escape of
// Pango's markup, a line of text, and the palette of the engine's first theme, which the product
// cards and the signature keep. The READMEs show these images at stable URLs: a change here changes them.
//
// Plain JavaScript, so that the site and the tests share it.

import sharp from 'sharp';

/** The palette of the engine's first theme: its soot wall, its two creams, its red. */
export const SOOT = '#1b1a18';
export const CREAM_LIGHT = '#f4ead0';
export const CREAM_DIM = '#c9bb98';
export const RED = '#dc2a1c';

/** A text as Pango's markup takes it. */
export const escapeMarkup = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * A line of text as a transparent PNG, set at `size` px (72 dpi: 1 pt = 1 px); only a line wider than
 * `maxWidth` is shrunk to fit it.
 * @param {string} markup
 * @param {number} size
 * @param {number} maxWidth
 * @param {{ font: string, fontfile: string }} face the family, as Pango reads it, and its file
 */
export async function textLine(markup, size, maxWidth, { font, fontfile }) {
  /** @param {Record<string, unknown>} text */
  const render = (text) =>
    sharp({ text: { text: markup, fontfile, rgba: true, align: 'centre', ...text } })
      .png()
      .toBuffer({ resolveWithObject: true });
  let { data, info } = await render({ font: `${font} ${size}`, dpi: 72 });
  if (info.width > maxWidth) {
    ({ data, info } = await render({ font, width: maxWidth, height: info.height }));
  }
  return { data, width: info.width, height: info.height };
}
