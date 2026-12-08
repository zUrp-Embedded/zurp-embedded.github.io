// What the script of a product page computes for its band of filing tabs (ticket #81,
// src/pages/[slug]/index.astro): which block the CSS shows, whether the band is stuck under the bar,
// and where the row of the tabs scrolls to show a tab whole. The choice of the block is the CSS's (the
// anchor of the address, without JavaScript): the script only reads it, marks its tab and brings it
// into view, and shows the product's name once the band is stuck.
//
// No DOM: the page's script passes the measures, and test/tabs.test.mjs calls it as is.

/** The room kept on the side of a tab brought into the row's view, px: the row's padding, where the focus ring lies (4 px). */
export const TAB_ROOM = 6;

/** How far over its stuck place the band may lie and still count as stuck, px: a rounding of the layout. */
export const STUCK_SLACK = 1;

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
 * Whether the band is stuck under the bar: its top at its sticky offset (the bar's height), or over it
 * — when the end of the last block takes it up with the page.
 * @param {number} bandTop the band's top in the window, px
 * @param {number} stickyTop the band's sticky `top`, px: the height of the bar
 * @returns {boolean}
 */
export function isStuck(bandTop, stickyTop) {
  return bandTop <= stickyTop + STUCK_SLACK;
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
