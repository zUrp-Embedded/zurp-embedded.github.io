// What a product page of dist/ must hold so that everything wider than the page is read whole with a
// keyboard (ticket #223) — read without a browser, from the page and the CSS served. Pure checks,
// called by scripts/check-dist.mjs on every product page read in each of its languages, tested by
// test/scroll-frames.test.mjs.
//
// THE RULE, for each <table> of the page's <main> and each <pre> of a text of the manual (the install
// command's <pre> wraps, it has no frame):
//   1. IT HAS A FRAME: it, or an element around it in its block, scrolls across by itself at every
//      width read (scripts/lib/check-reflow.mjs, widthsOf);
//   2. THE KEYBOARD REACHES IT without JavaScript: the frame has `tabindex="0"` as served — Safari
//      reaches no scrolling element that has none —, and the mark the page's script and the focus
//      ring find it by (`data-scroll-frame`, src/lib/scroll-frames.mjs); a frame of the CSS, not of
//      the mark: a table added without it is caught;
//   3. IT IS ANNOUNCED: the role `group`, no landmark (a `region` per table would drown the page's
//      own), and a name that is the reader's — written in every language of the site
//      (`data-lang-attrs`), holding the title of its block as that reader reads it, no two frames of
//      a block named alike;
//   4. ITS RING IS SEEN WHOLE: nothing between it and <main> cuts what passes its box (an overflow
//      other than visible, a clip-path, a mask), nor does it cut its own; and where the sheet's band sticks
//      (THE SHEET'S BAND, src/pages/[slug]/index.astro) its scroll margin counts the folder's gap and
//      that band, as the anchors' of the body (SHEET_ANCHORS), and FRAME_ROOM px more, the ring's
//      reach; in every window, FRAME_ROOM px over and under it.
// The ring itself is scripts/lib/check-a11y.mjs's (focusRingProblems: `[data-scroll-frame]` is one of the
// light grounds' selectors). And the page's scripts hold the one that takes the stop off a frame whose
// content holds (frameScriptProblems): what it does is test/scroll-frames.test.mjs's.

import { FRAME } from '../../src/lib/scroll-frames.mjs';
import { SITE_LANGS } from '../../src/lib/languages.mjs';
import { LANG_ATTRIBUTES } from '../../zurp-o-matic/lang/page.mjs';
import { MANUAL_TEXT, cascadeOf, elementsOf, pathOf, widthsOf } from './check-reflow.mjs';
import { SHEET_STICKS_FROM } from './check-shell.mjs';

/** The room of a frame's focus ring on its sides, px: its reach is 4 (src/layouts/V2Layout.astro). */
export const FRAME_ROOM = 6;

const CLIPS = ['clip-path', '-webkit-clip-path', 'mask', 'mask-image', '-webkit-mask', '-webkit-mask-image'];
const PROPERTIES = new Set(['overflow', 'overflow-x', ...CLIPS, 'scroll-margin', 'scroll-margin-block', 'scroll-margin-top', 'scroll-margin-bottom']);

/** The languages of an attribute written by language: `{ <lang>: <value> }`, null when it is written once or does not read. */
function byLanguage(attrs, name) {
  try {
    return JSON.parse(attrs[LANG_ATTRIBUTES.values] ?? 'null')?.[name] ?? null;
  } catch {
    return null;
  }
}

/** The text of a node and of all it holds. */
const wholeText = (node, nodes) => nodes.filter((n) => pathOf(n).includes(node)).map((n) => n.text).join(' ').replace(/\s+/g, ' ').trim();

/**
 * The problems of the frames of a page (THE RULE, above), as the reader of one language sees it.
 * @param {string} html the page read in a language (scripts/lib/check-languages.mjs, pageInLanguage)
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {{ problems: string[], frames: number }}
 */
export function framesCheck(html, css, where) {
  const nodes = elementsOf(html);
  const { winner, overflowX, scrolls } = cascadeOf(css, PROPERTIES);
  const widths = widthsOf(css);
  const said = new Set();
  const say = (text) => said.add(`${where}: ${text}`);
  const frames = new Map();

  for (const node of nodes) {
    const path = pathOf(node);
    const main = path.findIndex((n) => n.tag === 'main');
    if (main < 0 || !(node.tag === 'table' || (node.tag === 'pre' && path.some((n) => MANUAL_TEXT in n.attrs)))) continue;
    const block = path.findLastIndex((n) => n.attrs['data-block'] === 'block');
    const title = nodes.find((n) => 'data-section-title' in n.attrs && pathOf(n).includes(path[block]));
    const what = `a ${node.tag === 'pre' ? 'block of code' : 'table'}${title ? ` of the block ${JSON.stringify(wholeText(title, nodes))}` : ''}`;
    // 1. Its frame, the nearest element that scrolls, the same at every width.
    const at = widths.map((width) => path.findLastIndex((n, i) => i > Math.max(main, block) && scrolls(n, width)));
    if (at.some((i) => i < 0 || i !== at[0])) {
      say(`${what} has no frame that scrolls across at every width (overflow-x: auto on it or around it, in its block)`);
      continue;
    }
    const frame = path[at[0]];
    if (frames.has(frame)) continue;
    const { attrs } = frame;
    const name = (attrs['aria-label'] ?? '').trim();
    frames.set(frame, { block: path[block], name, what });
    // 2. Reached without JavaScript.
    if (attrs.tabindex !== '0') say(`the frame of ${what} has the tabindex ${JSON.stringify(attrs.tabindex ?? null)} as served, expected "0": without JavaScript, no keyboard reaches it in Safari, nor the end of its lines`);
    if (!(FRAME in attrs)) say(`the frame of ${what} has no ${FRAME}: neither the script nor the focus ring finds it`);
    // 3. Announced.
    if (attrs.role !== 'group') say(`the frame of ${what} has the role ${JSON.stringify(attrs.role ?? null)}, expected "group": announced, and no landmark of the page`);
    if (!name) say(`the frame of ${what} has no name (aria-label): a screen reader reaches it and says nothing`);
    else {
      const names = byLanguage(attrs, 'aria-label');
      const missing = SITE_LANGS.filter((lang) => !names?.[lang]?.trim());
      if (missing.length) say(`the name of the frame of ${what}, ${JSON.stringify(name)}, is not written in ${missing.join(', ')} (${LANG_ATTRIBUTES.values})`);
      if (title && !name.includes(wholeText(title, nodes))) say(`the name of the frame of ${what}, ${JSON.stringify(name)}, does not say the title of its block in the reader's language`);
    }
    // 4. Its ring seen whole.
    for (const width of widths) {
      for (const n of path.slice(main, at[0])) if (overflowX(n, width) !== 'visible') say(`the ring of the frame of ${what} is cut by an element around it (<${n.tag}>, overflow ${overflowX(n, width)})`);
      for (const n of path.slice(main, at[0] + 1)) {
        const clip = winner(n, CLIPS, width);
        if (clip && !/^none$/i.test(clip.value)) say(`the ring of the frame of ${what} is cut by \`${clip.selector}\` (${clip.property}: ${clip.value})`);
      }
      const margin = Object.fromEntries(['top', 'bottom'].map((side) => [side, winner(frame, [`scroll-margin-${side}`, 'scroll-margin-block', 'scroll-margin'], width)?.value.replace(/\s+/g, '') ?? null]));
      const stuck = width >= SHEET_STICKS_FROM;
      const room = (value) => parseFloat(value?.match(/^calc\(.*\+([\d.]+)px\)$/)?.[1] ?? value?.match(/^([\d.]+)px$/)?.[1] ?? 0);
      if (stuck && !(margin.top?.includes('var(--sheet-gap)') && margin.top.includes('var(--sheet-band-h)'))) say(`the frame of ${what} would land behind the sheet's band stuck, reached backwards: its scroll-margin-top is ${JSON.stringify(margin.top)} at ${width} px, expected the folder's gap and the band's height (var(--sheet-gap), var(--sheet-band-h)), as the anchors of the body`);
      for (const side of ['top', 'bottom']) if (room(margin[side]) < FRAME_ROOM) say(`the ring of the frame of ${what} would be cut at the ${side} of what the reader sees: its scroll-margin-${side} is ${JSON.stringify(margin[side])} at ${width} px, expected ${FRAME_ROOM} px for the ring${side === 'top' ? ', beside what sticks' : ''}`);
    }
  }
  const all = [...frames.values()];
  for (const [i, f] of all.entries()) if (f.name && all.slice(0, i).some((g) => g.block === f.block && g.name === f.name)) say(`two frames of a block have the same name, ${JSON.stringify(f.name)}`);
  return { problems: [...said], frames: all.length };
}

/**
 * The problem of a page with frames none of whose scripts, `scripts` (the text of each), names their
 * mark: the stops of the frames whose content holds would never be taken off.
 */
export const frameScriptProblems = (html, scripts, where) =>
  new RegExp(`\\s${FRAME}[\\s=>]`).test(html) && !scripts.some((text) => text.includes(FRAME)) ? [`${where}: no script of the page names ${FRAME} (src/lib/scroll-frames.mjs): every frame is a stop of the Tab key, those whose content holds too`] : [];
