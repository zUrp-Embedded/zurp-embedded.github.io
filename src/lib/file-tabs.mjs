// What the script of a product page computes for its band of filing tabs (ticket #81,
// src/pages/[slug]/index.astro): which block the CSS shows, where the row of the tabs scrolls to
// show a tab whole, and, for the arrows on the sides of a row that scrolls (ticket #189), whether the
// tabs hold in the band, which side has tabs hidden or cut, and where a click on an arrow takes the
// row. The choice of the block is the CSS's (the anchor of the address, without JavaScript): the script
// only reads it, marks its tab and brings it into view. The band itself it does not mark: one layout,
// stuck or not (ticket #100), the room on the row's left the CSS's, which gives way without the script,
// no label of the name in it (ticket #109); what it changes there is the arrows.
//
// No DOM: the page's script passes the measures, and test/tabs.test.mjs calls it as is.

/** The room kept on the side of a tab brought into the row's view, px: the row's padding, where the focus ring lies (4 px). */
export const TAB_ROOM = 6;

/**
 * The index of the block the CSS shows: the first whose display is not `none` (a browser without
 * :has() shows them all: the first), -1 when none is shown.
 * @param {string[]} displays the computed display of each block, in their order
 * @returns {number}
 */
export function shownIndex(displays) {
  return displays.findIndex((display) => display !== 'none');
}

/**
 * The scroll position of the row that shows a tab whole, `room` px clear on its sides: unchanged when
 * the tab is in view already, else the least move that brings it in (its left side first when the tab
 * is wider than the row), never under 0.
 * @param {{ scrollLeft: number, width: number, left: number, right: number, room: number }} m
 *   the row's scroll position and visible width, the tab's left and right in the row's content, px
 * @returns {number}
 */
export function scrollLeftShowing({ scrollLeft, width, left, right, room }) {
  if (left - room < scrollLeft) return Math.max(0, left - room);
  if (right + room > scrollLeft + width) return Math.max(0, Math.min(left - room, right + room - width));
  return scrollLeft;
}

/** What a measure may miss, px: a side of a tab passed by less is not cut (fractions of a pixel, the snap of a scroll). */
const SLACK = 0.5;

/**
 * Whether the tabs, side by side with `room` px on each side, need more than `width` px: the whole
 * inside of the band, the room on the row's left given up. Read from the tabs alone, never from the
 * row's own width, which the arrows take from: showing them never changes the answer.
 * @param {{ tabs: Array<{ left: number, right: number }>, width: number, room: number }} m
 *   the tabs' left and right in the row's content, in their order, px
 * @returns {boolean}
 */
export function rowOverflows({ tabs, width, room }) {
  if (!tabs.length) return false;
  return tabs[tabs.length - 1].right - tabs[0].left + 2 * room > width + SLACK;
}

/**
 * The sides of the row where a tab is hidden or cut.
 * @param {{ scrollLeft: number, width: number, tabs: Array<{ left: number, right: number }> }} m
 *   the row's scroll position and visible width, the tabs' left and right in the row's content, px
 * @returns {{ start: boolean, end: boolean }}
 */
export function cutSides({ scrollLeft, width, tabs }) {
  return {
    start: tabs.some((tab) => tab.left < scrollLeft - SLACK),
    end: tabs.some((tab) => tab.right > scrollLeft + width + SLACK),
  };
}

/**
 * The scroll position a click on the arrow of a side takes the row to: a rowful further. Toward the
 * end, the first tab hidden or cut there comes to the row's left side, whole, the next ones after it;
 * toward the start, the last one hidden or cut there to the row's right side, the ones before it with
 * it. Always a move when a tab is left on that side, within the row's course (0 to `max`): a tab wider
 * than the row, shown by its left side already, gives its place to the next.
 * @param {{ side: 'start' | 'end', scrollLeft: number, width: number, tabs: Array<{ left: number, right: number }>, room: number, max: number }} m
 *   `max`, the row's farthest scroll position, px
 * @returns {number}
 */
export function scrollLeftToward({ side, scrollLeft, width, tabs, room, max }) {
  const within = (x) => Math.max(0, Math.min(max, x));
  if (side === 'start') {
    const cut = tabs.filter((tab) => tab.left < scrollLeft - SLACK).pop();
    return cut ? within(Math.min(cut.left - room, cut.right + room - width)) : scrollLeft;
  }
  const cut = tabs.filter((tab) => tab.right > scrollLeft + width + SLACK);
  if (!cut.length) return scrollLeft;
  const next = cut.find((tab) => within(tab.left - room) > scrollLeft + SLACK);
  return next ? within(next.left - room) : max;
}
