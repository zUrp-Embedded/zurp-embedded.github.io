// The scroll frames of a product page: the elements that scroll across around a table or a block of
// code wider than the page — a block of code and a table of a manual (src/lib/manual.mjs), the
// tables of « Measurements » and « File status ». Each is served as a stop of the Tab key, with a role and
// a name (src/lib/frame-names.mjs): Safari lets no keyboard reach a frame that is none, and a reader
// without JavaScript reaches every one.
//
// WHAT THE SCRIPT DOES (followFrames, called by src/pages/[slug]/index.astro): it takes the stop off a
// frame whose content holds — nine tables that hold would be nine stops for nothing —, and gives it
// back when the content passes the frame again. It adds nothing a reader needs: without it, or
// without ResizeObserver, every frame stays a stop. The role and the name stay in every state.
//
// WHEN. A frame, and the table in it, are observed: the width of the window, the language chosen, the
// block a filing tab opens (a frame not displayed has no size: shown, it takes one) and a font coming
// in all change the size of one of them; the text of a <pre>, an inline box, is not observed by a
// browser, so the fonts are listened to as well.
//
// No global: the page passes its elements and its browser's parts, test/scroll-frames.test.mjs others.

/** The attribute of a scroll frame, its kind (`table`, `code`): what the script, the focus ring and the checks find it by. */
export const FRAME = 'data-scroll-frame';

/**
 * Whether a frame is a stop of the Tab key: its content passes it; or it has no size (not displayed:
 * nothing to measure, it stays as served); or it holds the focus, which a stop taken off would drop
 * on <body>.
 * @param {{ scrollWidth: number, clientWidth: number, focused: boolean }} m
 */
export const isStop = ({ scrollWidth, clientWidth, focused }) => focused || clientWidth === 0 || scrollWidth > clientWidth;

/**
 * Keeps each frame a stop of the Tab key exactly while it has something to scroll to (isStop).
 * @param {Iterable<HTMLElement>} frames
 * @param {{ ResizeObserver?: any, fonts?: any, focused?: () => unknown }} browser `focused`: the element that has the focus
 */
export function followFrames(frames, { ResizeObserver, fonts, focused = () => null }) {
  const all = [...frames];
  if (!ResizeObserver || !all.length) return;
  const follow = (frame) => {
    if (isStop({ scrollWidth: frame.scrollWidth, clientWidth: frame.clientWidth, focused: focused() === frame })) frame.setAttribute('tabindex', '0');
    else frame.removeAttribute('tabindex');
  };
  const frameOf = new Map();
  const resized = new ResizeObserver((entries) => new Set(entries.map((entry) => frameOf.get(entry.target))).forEach(follow));
  for (const frame of all) {
    for (const el of [frame, ...frame.children]) {
      frameOf.set(el, frame);
      resized.observe(el);
    }
    // Kept a stop while it had the focus: read again once it has left.
    frame.addEventListener('blur', () => follow(frame));
    follow(frame);
  }
  fonts?.addEventListener?.('loadingdone', () => all.forEach(follow));
}
