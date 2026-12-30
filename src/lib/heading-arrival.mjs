// The arrival by the address of a heading of a manual (ticket #225). The anchor of a heading holds its
// language (`#usage.en.the-everyday-cycle`, src/lib/manual.mjs), and a page shows one language: an
// address shared by a reader of the other names a heading that is in the page, hidden. The CSS opens
// its tab all the same (THE MECHANISM, src/pages/[slug]/index.astro), and the browser scrolls to nothing.
// The script of the page takes the reader on, as it opens and at every change of the address — a link
// of the page to such a heading included.
//
// WHERE TO: the heading of the same place in the version shown, when the two versions have the same
// series of levels — as many headings, each of the level of its counterpart —; else the start of the
// tab. The place, never the text: no file says which heading translates which, and the engine matches
// none. Two sections of one level written in another order in the two files lead one to the other: the
// reader is in the right tab, in their language (accepted). The levels are those the page shows (h3 to
// h6: a file that starts at `#` then `##` and one that starts at `##` then `###` are alike): two files
// of the same levels as written always have the same there.
//
// HOW: the address is replaced by that of the place, so that the browser does the rest as for any link
// to it — its scroll, under what sticks on top, the tab, the keyboard's place —, and Back leads where the
// reader came from, no step added. A heading of punctuation alone has no anchor: the address stays, and
// the page scrolls to it — once loaded, when its tab is sure to be open.
//
// THE LANGUAGE follows the reader, never the link: nothing here reads nor writes their choice. A tab
// written in one language, a heading in view, a tab, the conditions, an unknown anchor: nothing to do, the
// browser's own arrival stands, as the whole does without JavaScript.
//
// No global: the page passes its window, test/heading-arrival.test.mjs and the guard of dist/
// (scripts/lib/check-arrival.mjs) a page of their own.

/** A text of a manual, in its version of the group of languages when it has several; and the block that holds it. */
export const TEXT = 'data-manual-text';
const BLOCK = 'data-manual-block';

const headingsOf = (text) => [...text.querySelectorAll('h3, h4, h5, h6')];

/** The element an address names, by its `#fragment` (as written, then percent-decoded: as the browser does), or null. */
function namedBy(doc, hash) {
  const name = hash.slice(1);
  if (!name) return null;
  try {
    return doc.getElementById(name) ?? doc.getElementById(decodeURIComponent(name));
  } catch {
    return null;
  }
}

/**
 * Where the reader who aims at `target` is to be taken: the heading of the same place in the version
 * shown, or the block of its tab; null when there is nothing to do (`target` is no heading of a
 * manual, or its version is the one shown).
 * @param {any} target the element the address names, or null
 * @param {(el: any) => string} displayOf the computed `display` of an element
 * @returns {any}
 */
export function arrivalOf(target, displayOf) {
  const text = target?.closest(`[${TEXT}]`);
  const block = text?.closest(`[${BLOCK}]`);
  // The version is the text's parent: a version hidden is, whether or not its tab is open.
  const isShown = (t) => displayOf(t.parentElement) !== 'none';
  if (!block || isShown(text)) return null;
  const shown = [...block.querySelectorAll(`[${TEXT}]`)].find(isShown);
  if (!shown) return null;
  const [from, to] = [headingsOf(text), headingsOf(shown)];
  const alike = from.length === to.length && from.every((h, i) => h.tagName === to[i].tagName);
  return (alike && to[from.indexOf(target)]) || block;
}

/**
 * Takes the reader on from the address of a hidden heading (above), now and at every change of the address.
 * @param {any} win the window of the page
 */
export function followAddress(win) {
  const { document: doc, location } = win;
  const arrive = () => {
    const to = arrivalOf(namedBy(doc, location.hash), (el) => win.getComputedStyle(el).display);
    if (!to) return;
    if (to.id) location.replace(`#${to.id}`);
    else if (doc.readyState === 'complete') to.scrollIntoView();
    else win.addEventListener('load', arrive, { once: true });
  };
  win.addEventListener('hashchange', arrive);
  arrive();
}
