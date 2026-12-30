// What a scroll frame of a product page is served with (src/lib/scroll-frames.mjs says what a frame
// is): a stop of the Tab key, a role and a name.
//   - The role is `group`: announced with its name when the keyboard reaches it, and no landmark — a
//     `region` per table would drown the page's own.
//   - The name is the title of its block and what it holds (content/site.yml `product.frames`), with
//     its rank when the block has several of its kind: « Setup, table 2 ». It is the READER's, in each
//     language of the site (`data-lang-attrs`, src/lib/languages.mjs attributesOf), never the
//     language of the text around it: a tab a product writes in French only is read by everyone.

import { fill, siteContent } from './content.mjs';
import { attributesOf, inSiteLangs } from './languages.mjs';
import { FRAME } from './scroll-frames.mjs';

/** What a frame holds: a table, a block of code (the keys of content/site.yml `product.frames`). */
export const FRAME_KINDS = Object.freeze(['table', 'code']);

/**
 * The attributes of the frames of a block, by a call per frame; content/ is read once per language,
 * at the first.
 * @param {(product: any) => string} titleOf the block's title in content/site.yml `product`
 */
export function framesOf(titleOf) {
  const words = new Map();
  const wordsIn = (lang) => {
    if (!words.has(lang)) {
      const { product } = siteContent(undefined, lang);
      words.set(lang, { title: titleOf(product), frames: product.frames });
    }
    return words.get(lang);
  };
  /**
   * @param {string} kind one of FRAME_KINDS
   * @param {number | null} [n] its rank among the frames of its kind in the block; null: the only one
   * @returns {Record<string, string>}
   */
  return (kind, n = null) => ({
    [FRAME]: kind,
    role: 'group',
    tabindex: '0',
    ...attributesOf({
      'aria-label': inSiteLangs((lang) => {
        const { title, frames } = wordsIn(lang);
        return fill(frames[kind], { title, n });
      }),
    }),
  });
}
