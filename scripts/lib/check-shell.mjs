// What the shell of every page of dist/ must be: the header and the footer of the « Bureau
// chaleureux » mock-up (v11, the human's, 2026-11-30: the matter and the layout of the charte rév. C's
// board, the site's texts), the zUrp Embedded plate as the header's signature
// (src/components/v2/SiteHeader.astro and Footer.astro).
//
// Pure checks, called by scripts/check-dist.mjs on every page of the site (index.html and
// <slug>/index.html; the benches, *_bench.html, are the product repositories' pages, not the
// site's) and tested by test/shell.test.mjs. Each returns the list of its problems, empty when the
// page keeps its shell. No import but scripts/lib/check-style.mjs and scripts/lib/check-charte.mjs's
// colour reader (neither imports anything else): the tests run without the site's dependencies.
//
// THE PAGE (shellPageProblems) — found by the `data-shell` attributes, never by a class but the
// ground's, the frame's and the bands'; in the layout the human validated on 2026-12-28 (ticket #174):
//   - THE HEADER: exactly one <header data-shell="header">, the first element of <body>. In it, in
//     this order, on its brown ground (one `shell-ground` element): the plate — one link to `/`
//     (data-shell="home") holding one image, its alt text the site's name (content/site.yml `name`) —,
//     then right after it the words (data-shell="words"): the motto of the site (data-shell="devise",
//     `header.subtitle`), then its small print (data-shell="small-print", `header.smallPrint`, to the
//     character: its non-breaking space, in French, is one); then, after the ground, the bands
//     (data-shell="bands"), last. The header says nothing but
//     these: no « ZE » badge, no other text (the plate says the name) — and never the Bureau of
//     Measures, its title nor its verbs, shown, hidden or in an attribute: it heads the registration
//     slip of the home page (scripts/lib/check-home.mjs).
//       · on the HOME PAGE it is the full header: its ground framed (`shell-framed`: rounded, the worn
//         frame), the plate's link inside the page's <h1>; its bands HEADER_BANDS; right after the
//         header comes the compact bar, one
//         element data-shell="bar" with the `shell-fade` class, `inert` as the page is written
//         (invisible until the page scrolls), holding the same plate link — named `header.homeLabel`
//         —, words and bands, and saying nothing else;
//       · on a PRODUCT PAGE it is the compact bar itself (the `shell-stick` class): its plate link is
//         named `header.homeLabel`, it holds no <h1>, and there is no other bar;
//       · the compact bar, on either page: its ground square (never `shell-framed`), its bands BAR_BANDS;
//   - THE BUTTON OF THE LANGUAGES, part of the header (ticket #79, the human's of 2026-12-07): exactly
//     one <nav data-langs> in each form of the header — the full header and the home page's bar, a
//     product page's bar —, after its brown ground and before its bands, and none anywhere else (not
//     between the header and <main>, where #75 drew it fixed to the window); its words are its own,
//     outside « the header says nothing but these »; the styles place it;
//   - nowhere on the page the retired shell: the « ZE » badge (`shell-badge`, data-shell="badge") or
//     its title « ZURP EMBEDDED · BUREAU OF MEASURES », in any case;
//   - THE FOOTER: the bands again (data-shell="foot-bands"), FOOTER_BANDS, right before exactly one
//     <footer data-shell="footer">, the last element of <body> (scripts aside), itself the framed brown
//     ground (`shell-ground`, `shell-framed`), in two sides (ticket #35):
//       · on the left, who we are (data-shell="identity"), the same on every page, in this order: the
//         site's name (data-shell="name", `name`); the owner (data-shell="owner",
//         `shell.footer.owner`); the link to the organisation (data-shell="org": an <a> to `org.url`,
//         in the same tab, saying `shell.footer.orgLink`) — and nothing else: no filing line of a
//         product page (data-shell="filed", « … filed under … ») and no motto of the site
//         (data-shell="devise", or the text of `header.subtitle`), both dropped by the human on
//         2026-12-06;
//       · on the right, after it, the stamp (data-shell="stamp"): `shell.footer.stamp.by`
//         (data-shell="stamp-by"), `.engine` (data-shell="stamp-engine"), and its line
//         (data-shell="stamp-line", `.line` with the build's date and rev: one of the lines the guard
//         is given), in one piece: no tag inside it, so that a double click takes the whole rev and
//         it alone (ticket #204). Exactly when the guard is given the engine's page, one link to it (an
//         <a>, same tab), in the engine's name, its text that name alone; else no link at all. The
//         stamp itself is never a link, nor in one: the line of the build is plain text, to be
//         selected (what the CSS must leave it: scripts/lib/check-a11y.mjs, stampLineProblems) — and
//         nothing else;
//     the footer says those two sides and nothing else (no credit, no joke), « filed with » least of
//     all, in any case: its line before ticket #35. Elsewhere on the page the words are free: a project
//     may write them in its sheet or its manual.
//   Each band is one element: its colour its `shell-band-<colour>` class, its height its
//   `shell-band-h<px>` class; the cream between the bands is a band of its own, so nothing between
//   them is transparent.
// THE STYLES (shellStyleProblems), on the CSS a page is served with, the custom properties resolved
// through :root; a value is read on the rules outside any at-rule (every screen), but where a media
// query is named:
//   - the page's ground (`html`): the cream, under the paper tile (SHELL_TEXTURES.paper);
//   - the brown ground (`.shell-ground`): the brown, under the rusty tile (SHELL_TEXTURES.brown) —
//     a token, so opaque; and no rule — whatever its selector, under any media query — giving the
//     element carrying it (`.shell-ground`, `.shell-framed`, `.shell-foot`) another background colour
//     or an image but the veil over the tile;
//   - THE MATTER (matterProblems, ticket #76: SHELL_MATTER, the human's setting of 2026-12-06), on
//     the elements carrying the brown, the framed ones' frame included: the tile at its own size (no
//     `background-size` but `auto` on the carrier, under any media query, nor a size in its
//     shorthand); its background exactly two layers, the veil — a gradient whose every stop is
//     SHELL_MATTER.veil's colour at its alpha, a plain layer — over the tile; on its ::before the
//     grain: a generated box laid on the whole ground (`position: absolute`, `inset: 0`) under the
//     content (a negative z-index), its image the data: URL of GRAIN_SVG exactly (decoded), at its
//     own size, at the grain's opacity, in `overlay`; on a framed one the grain's corners rounded
//     with the frame (`.shell-framed::before` border-radius: inherit), so it never lies on the cream;
//     on the frame's ::after the filter of SHELL_MATTER.frame (saturate(0.7) brightness(0.9), in this
//     order), fully opaque, over the grain (a z-index above the grain's) and under the content
//     (negative);
//   - the frame (`.shell-framed`): rounded corners, and on its ::after the worn frame
//     (SHELL_TEXTURES.frame) as a border-image;
//   - each band's class its colour, each height class its height, at every width — but in the full
//     header under 860 px, where the same bands and rules are HEADER_BANDS_NARROW, 14 px in all
//     (ticket #156): no other rule sets a band's height, so the footer's keep theirs —; nothing between
//     the bands — no gap nor padding in a band block (`.shell-bands`, `.shell-foot-bands`), no margin on a band
//     (`.shell-band-…`), under any media query;
//   - set in the page: 12 px of cream around the full header (`.shell-full` padding: top, left,
//     right) and beside and under the footer (`.shell-foot` margin: left, right, bottom;
//     `.shell-foot-bands` margin: left, right) — `12px`, or `max(12px, env(safe-area-inset-…))`;
//   - the full header stacked and centred at every width (the human's, 2026-12-05: the narrow form
//     everywhere), as a narrow screen and a wide one draw it (STACKED_AT: the rules outside
//     any at-rule, then those of the media queries on the width alone that the screen meets): one
//     column (`.shell-full-inner`: a grid of one track, `justify-items: center`), the words one column,
//     from the top of their room down (`.shell-words`: a grid of one track, `align-content: start`), the
//     motto and its small print centred (`text-align: center`);
//     and, under any at-rule, no rule giving `.shell-full-inner` columns again
//     (more than one track, a `grid`/`grid-template` of several, columns in `grid-template-areas`,
//     a `grid-auto-flow` by column, a display but grid) nor taking a part of the full header out of
//     its column or its order (`order`, `float`, a grid placement, `justify-self`);
//   - THE MEASURES common to the three sites of zUrp Industries (headerMeasureProblems, ticket #156, the
//     human's of 2026-12-27), computed from the CSS: the full header's height, from the top of the page
//     to the bottom of its bands, at HEADER_HEIGHTS' widths, no higher under 390 px than at 390, the
//     same in every language (its words a room of their own, whatever their lines); its plate AS IT SHOWS (ticket #177,
//     the human's of 2026-12-28: its drawing, the clear margins of its picture, PLATE_CLEAR, not
//     counted) 450 px wide from 860 px, its top 50 px down, and under it 300 px, its top 30 px down (ticket
//     #180), or what the page leaves beside the button (plateShown), around the same middle; the picture whole, never cropped nor transformed; and TWO VERSIONS, nothing between them (ticket #168, the
//     human's of 2026-12-28): one from FULL_FROM (860) px, the same sizes at every width, the
//     motto's too (ticket #183), one under it — no rule of the full header under a step of its own;
//   - THE WORDS (headerWordsProblems, ticket #174, the human's of 2026-12-28), the site's texts in each
//     of its languages laid out from the CSS, at every width from 320 to 1600 px and at 1920, without
//     and with a classic scrollbar: the motto on two lines at most in either form; the small print on
//     one line in either form from 860 px, on two at most under it; both in the room
//     their form gives them, across and down; the small print smaller than the motto; in the
//     full header, at every width from 860 px and in each language, the motto DEVISE_WIDE (21) px, and in either
//     version on DEVISE_LINES, one line in English and two in French (tickets #183, #246); in the full header, off the plate as it shows and
//     over the worn frame's inner edge, and at a fixed height (tickets #177, #180): the middle of
//     the motto's line 233 px down in English (this site's own height, ticket #183), that of the small print 270 px — under 860 px 150 and 185,
//     the small print's where each holds on one line —, and in every language the
//     motto starting where the English does (WORDS_AT), the small print under its last line, from 860 px WORDS_PART px
//     at least between the two (ticket #179: closer in French, on two lines, than in English); no line of
//     either form lower than its letters, so that two lines never overlap; in the bar (ticket #188, the
//     human's of 2026-12-29), at every width and in each language, the motto BAR_DEVISE px and on BAR_LINES
//     lines: from 860 px 14 px and two lines, its small print BAR_SMALL_PRINT (12) px, the two in the middle
//     of what the plate as it shows and the button of the languages leave (langButtonProblems, ticket #213),
//     BAR_CLEAR (8) px off the plate as it shows at least, the plate
//     and the block of the words on the line of the button of the languages, their middles BAR_MIDDLE (46) px
//     down (ticket #180); the motto's tracking BAR_TRACKING's, the same at every width of a version, and its
//     two lines two with the kerning a browser counts (DEVISE_KERNING); under 860 px 10 px, on one line in English and two in French, the middle of the
//     first BAR_NARROW.first (64) px down in both, the second BAR_NARROW.step (14) px under it;
//   - the motto in Archivo, at 800, at 125 % (`expanded`), in capitals; the small print in the mono, as
//     it is written (no capitals), in either form; no rule of the Bureau's the header had
//     (HEADER_GONE) left in the styles;
//   - the compact bar in TWO VERSIONS, nothing between them (barStepProblems, ticket #188): one from
//     FULL_FROM (860) px, 860 px itself included, one under it, no rule of the bar under a step of its own;
//     its words (`.shell-compact .shell-words`) one column, the small print shown under
//     the motto; under 860 px the motto alone, the small print not displayed (wanted); its plate 170 px
//     wide as it shows (`.shell-compact .shell-home`), its picture 120 px under 860 px;
//     there it shows from 12 px down, centred on the page from 356 px of page, narrower 6 px off the
//     button of the languages (langButtonProblems, ticket #184); from 860 px it is as far
//     from the page's left edge, as it shows, as the button is from its right one (ticket #213);
//   - the product page's bar sticky (`.shell-stick`), the home page's fixed (`.shell-fade`);
//   - no rule changing the opacity, a filter or the blending of an element carrying a ground of the
//     shell — the full header (`.shell-full`), the brown ground (`.shell-ground` and `.shell-framed`,
//     their pseudo-elements included), the bands (`.shell-bands`, `.shell-band-…`), the footer (`.shell-foot`), a bare
//     `header` or `footer`: only the full header's plate and words fade, and the compact bar as
//     a whole, so the cream of the page never shows through the brown nor between the bands. The
//     three layers of THE MATTER are the only exceptions (GROUND_LAYERS), each on its own layer and
//     at its value alone: the grain's opacity and its `overlay` on `.shell-ground::before`, the
//     frame's filter on `.shell-framed::after` — they lie over the opaque tile, never instead of it.
//     Anything else, the same layer at another value, or any of them on the carrying element itself,
//     still fails;
//   - no rounded corner in the shell (a rule naming a `shell-…` class, or of a bare element the shell
//     is made of) but on the frame (a rule whose subject is `.shell-framed`): the compact bar is square;
//   - THE BUTTON OF THE LANGUAGES (langButtonProblems, tickets #75 and #79): placed against its form of
//     the header (absolute, the full header positioned), never against the window (no position fixed
//     or sticky for it, under any selector or media query), hidden without JavaScript; its two choices
//     44 × 32 px, 6 px apart; from 860 px, in either form, side by side, its right edge that of a
//     centred 1140 px column, 34 px from the window's when it is narrower (right inside the sides of
//     the full header's worn frame), and its top 30 px down (ticket #167);
//     under 860 px, in the full header, one over the other on the right of the plate, centred on it, the
//     two centred on the page together at every width, without and with a classic scrollbar, with no jump
//     (ticket #217: the plate itself is centred from 860 px alone); and
//     in the bar side by side, 12 px down (ticket #213) and 20 px from the right, the bar's plate as it shows
//     12 px down too, centred on the page from 356 px of page, under it 6 px off the button, no jump between,
//     without and with a classic scrollbar (ticket #184); and,
//     computed from the CSS at every width from 320 to 1600 px and at 1920, the full header's off its
//     plate as it shows (PLATE_CLEAR, PLATE_CORNER: the round of its corner), what lies under the plate and its worn frame — but, from 860 px,
//     0.4 px of the frame's top edge as it shows, 4 px where it thickens into the corner (FRAME_TOP) —, at any scroll, since it
//     scrolls with the header, the bar's within its brown and off its plate and words (BAR_CLEAR, 8 px,
//     off the words beside it), the bar 111 px high with its bands, 92 of brown (ticket #206) — under 860 px 100,
//     its motto on two lines, the French, 114 (barTall, ticket #188) —, a product page's anchors landing under the bar — and under the band of its filing tabs (ticket #81), which sticks
//     right under the bar, at the bar's height the CSS declares, the English one, and at the height the page's
//     script measures and writes over it; and, from 860 px, under the rusty band of the sheet shown (ticket #104),
//     which sticks under the band where it lies when the band sticks — nothing jumps. The two stick in a
//     high enough window (STICKS_AT) and may let go in a lower one, where they lie in the flow (ticket #194);
//     how much of it they may take is scripts/lib/check-stuck.mjs's.

import { BREAKPOINTS } from '../../src/lib/breakpoints.mjs';
import { cssRules, heightsOf, splitTop, windowMeets } from './check-style.mjs';
import { parseColour } from './check-charte.mjs';

/** The colours of the shell (the charte's tokens). */
export const SHELL_COLOURS = { brown: '#4a2e1b', 'brown-light': '#7a4a26', orange: '#e8641b', mustard: '#d29a2c', cream: '#efe6d0' };
/** The bands of the full header, top to bottom, [colour, height in px]: a cream rule, then the three bands parted by cream rules. */
export const HEADER_BANDS = [
  ['cream', 10],
  ['orange', 10],
  ['cream', 2],
  ['mustard', 10],
  ['cream', 2],
  ['brown-light', 10],
];
/**
 * The same bands under FULL_FROM px (ticket #156): the full header's alone, thinner by the styles (the
 * same classes: `.shell-full .shell-band-h10`, `.shell-full .shell-band-h2`), 14 px in all.
 */
export const HEADER_BANDS_NARROW = [
  ['cream', 3],
  ['orange', 3],
  ['cream', 1],
  ['mustard', 3],
  ['cream', 1],
  ['brown-light', 3],
];
/** The bands of the compact bar, top to bottom: a cream band, then the three bands touching. */
export const BAR_BANDS = [
  ['cream', 4],
  ['orange', 5],
  ['mustard', 5],
  ['brown-light', 5],
];
/** The bands over the footer, top to bottom: the full header's, reversed. */
export const FOOTER_BANDS = [...HEADER_BANDS].reverse();
/**
 * The width of the plate AS IT SHOWS, px — its drawing, the clear margins of its picture (PLATE_CLEAR) not
 * counted —, common to the three sites (the human's, 2026-12-28, ticket #177): in the full header from
 * FULL_FROM px, under it at most (plateShown), and in the bar from FULL_FROM px; PLATE_SLACK px either way.
 */
export const PLATE_SHOWN = { wide: 450, narrow: 300, bar: 170 };
/** The top of the plate as it shows in the full header from FULL_FROM px, px from the top of the page, PLATE_SLACK px either way (the same). */
export const PLATE_TOP = 50;
export const PLATE_SLACK = 1;
/**
 * Under FULL_FROM px, px from the top of the page, PLATE_SLACK px either way (the human's, 2026-12-29,
 * ticket #180): the top of the plate as it shows when it is PLATE_SHOWN.narrow px wide, and its middle,
 * the same when it is narrower.
 */
export const PLATE_NARROW = { top: 30, middle: 80.5 };
/** The width of the plate's PICTURE in the bar under FULL_FROM px, px. */
export const BAR_PICTURE_NARROW = 120;
/**
 * The plate as it shows in the bar under FULL_FROM px (the human's, 2026-12-29, ticket #184), PLATE_SLACK px
 * either way: its top, px from the bar's; its middle that of the page from `centredFrom` px of page, under
 * which it slides left, PLATE_GAP px off the button of the languages, whose top is as high (BUTTON_NARROW) and
 * whose middle is not, wanted.
 */
export const BAR_PLATE_NARROW = { top: 12, centredFrom: 356 };
/**
 * The full header's words, px from the top of the page, `slack` px either way (the human's): `wide` from
 * FULL_FROM px (the small print's 2026-12-28, ticket #179, common to the three sites; the motto's
 * 2026-12-29, ticket #183, this site's own: the two others keep 225), `narrow` under it (2026-12-29, ticket #180). The middle
 * of the motto's first line and of the small print's, in the language whose motto holds on one line,
 * English; another starts at the same height, its small print under its motto, WORDS_PART px off it at
 * least from FULL_FROM px. Under it the small print is held to its height where each holds on one line.
 */
export const WORDS_AT = { lang: 'en', wide: { devise: 233, smallPrint: 270 }, narrow: { devise: 150, smallPrint: 185 }, slack: 3 };
/** What parts the last line of the motto from the small print in the full header from FULL_FROM px, from one's line box to the other's, in every language, px at least (ticket #179). */
export const WORDS_PART = 4;
/** The full header's height by the window's width, px, from the top of the page to the bottom of its bands, HEADER_SLACK px either way (tickets #156, #179, #180). */
export const HEADER_HEIGHTS = { 320: 240, 360: 240, 390: 240, 430: 240, 460: 240, 640: 240, 720: 240, 768: 240, [BREAKPOINTS.desktop - 1]: 240, [BREAKPOINTS.desktop]: 365, [BREAKPOINTS.wide - 1]: 365, [BREAKPOINTS.wide]: 365, 1280: 365, 1920: 365 };
export const HEADER_SLACK = 5;
/** The motto of the full header from FULL_FROM px, px, at every width and in every language (the human's, 2026-12-29, ticket #183). */
export const DEVISE_WIDE = 21;
/** The lines of that motto, by language, at every width of either version (tickets #183, #246): the French whole would hold on one in a wide window, and from some 834 px in the narrow version, its max-width breaks it. */
export const DEVISE_LINES = { en: 1, fr: 2 };
/** The narrowest page from which the English one is always on one line, px: the letters grow with the window until there, and a classic scrollbar puts it on two in those of 320 to 340 px and of 485 to 492. */
export const DEVISE_ONE_FROM = 476;
/** The smallest the letters of the header's motto and of its small print are, px. */
export const LETTERS_LEAST = { devise: 10, smallPrint: 9 };
/** The motto's letters: Archivo at 800, 125 %, in capitals, their advances in em (src/assets/fonts/Archivo-Expanded-ExtraBold.ttf; test/shell.test.mjs reads them in the file). */
export const DEVISE_ADVANCES = {
  A: 0.933, B: 0.914, C: 0.942, D: 0.933, E: 0.863, F: 0.799, G: 1.012, H: 0.989, I: 0.373, J: 0.734, K: 0.951, L: 0.754, M: 1.148,
  N: 0.988, O: 1.013, P: 0.861, Q: 1.013, R: 0.932, S: 0.867, T: 0.848, U: 0.968, V: 0.904, W: 1.213, X: 0.94, Y: 0.918, Z: 0.857,
  À: 0.933, Â: 0.933, Ç: 0.942, É: 0.863, È: 0.863, Ê: 0.863, Ë: 0.863, Î: 0.373, Ï: 0.373, Ô: 1.013, Ù: 0.968, Û: 0.968, Ü: 0.968, Œ: 1.526,
  ' ': 0.304, '.': 0.349, ',': 0.349, ':': 0.344, ';': 0.349, '!': 0.358, '?': 0.715, '’': 0.305, "'": 0.278, '-': 0.416, '%': 1.132, '&': 1.001,
};
/** The small print's: every letter of IBM Plex Mono is as wide, in em. */
export const MONO_ADVANCE = 0.6;
/** What the header had of the Bureau before ticket #174, which no rule may style any more: it is in no header. */
export const HEADER_GONE = ['.shell-office', '.shell-title', '.shell-motto', '.shell-motto-line'];
/**
 * The compact bar's height, its bands included, px: `wide` from FULL_FROM px, 92 px of brown and 19 px of
 * bands (the human's, 2026-12-29, ticket #206), `narrow` under it with its motto on one line, the English —
 * what the CSS declares in each, the page being in English without JavaScript.
 */
export const BAR_TALL = { wide: 111, narrow: 100 };
/**
 * The motto of the compact bar, px and lines by language, at every width of either version (the human's,
 * 2026-12-29, ticket #188): `wide` from FULL_FROM px, `narrow` under it.
 */
export const BAR_DEVISE = { wide: 14, narrow: 10 };
export const BAR_LINES = { wide: { en: 2, fr: 2 }, narrow: { en: 1, fr: 2 } };
/** The tracking of that motto, em, at every width of either version: none from FULL_FROM px (ticket #206, kept by #213). */
export const BAR_TRACKING = { wide: 0, narrow: 0.05 };
/**
 * The most a browser's kerning takes off the motto of the site on one line, by language, em (0.203 and 0.378 in
 * the font): linesOf counts none, so that a box narrower than the motto by less than this holds it on one line
 * in a browser. test/shell.test.mjs measures it in the font.
 */
export const DEVISE_KERNING = { en: 0.21, fr: 0.39 };
/**
 * Under FULL_FROM px, the lines of that motto, px from the bar's top (ticket #188), BAR_SLACK px either way:
 * the middle of the first, the same in every language (common to the three sites), and what each line more
 * lies under it — and adds to the bar's height.
 */
export const BAR_NARROW = { first: 64, step: 14 };
/** The bar's height with its bands, its motto on `lines` lines, in either version, px. */
export const barTall = (wide, lines) => (wide ? BAR_TALL.wide : BAR_TALL.narrow + (lines - 1) * BAR_NARROW.step);
/**
 * What parts the box of the bar's words from the plate as it shows on its left and from the button of the
 * languages on its right, from FULL_FROM px, px at least. Its middle is that of what the two leave, BAR_SLACK px
 * either way (the human's, 2026-12-29, ticket #213).
 */
export const BAR_CLEAR = 8;
/**
 * The line of the compact bar from FULL_FROM px, px from its top: the middle of its button of the languages
 * (BUTTON_TOP and half of CHOICE.height), on which the plate as it shows and the block of the words have
 * theirs, BAR_SLACK px either way (the human's, 2026-12-29, ticket #180) — the middle of the brown (ticket #206).
 */
export const BAR_MIDDLE = 46;
export const BAR_SLACK = 1;
/** The letters of the bar's small print from FULL_FROM px, px, at every width (the human's, 2026-12-29, tickets #180, #188). */
export const BAR_SMALL_PRINT = 12;
/** The screens the full header is read on: a narrow one, a wide one. Stacked on both. */
export const STACKED_AT = [375, 1280];
/** The textures of the shell, as the CSS names them (src/lib/shell-textures.mjs, src/pages/texture/[id].webp.ts). */
export const SHELL_TEXTURES = {
  brown: '/texture/brun-rouille.webp',
  paper: '/texture/papier-creme.webp',
  frame: '/texture/cadre-use.webp',
};

/** The grain of the shell's brown: the SVG source of the setting of 2026-12-06 (ticket #76), as the human tuned it. */
export const GRAIN_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.6 -.3'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>";

/**
 * The matter of the shell's brown surfaces, the human's setting of 2026-12-06 (ticket #76, THE MATTER
 * below): the rusty tile at its own size; over it a plain veil of its mean colour; over the veil the
 * grain, in `overlay`; the worn frame less saturated and darker, fully opaque.
 * THE GRAIN'S OPACITY is 0.45, not the setting's 0.6 (`grain.set`): at 0.6 the lightest the grain can
 * make the brown leaves the cream text of the footer under 4.5:1 (about 4.17:1 on the tile dist/
 * serves); 0.45 is the highest step of the setting's 5 % scale that keeps 4.5:1 (about 4.56:1) —
 * scripts/lib/check-a11y.mjs, THE SHELL'S BROWN, measures it at every build, and scripts/check-dist.mjs
 * prints both.
 */
export const SHELL_MATTER = {
  tile: { url: SHELL_TEXTURES.brown },
  veil: { rgb: [62, 38, 21], alpha: 0.2 },
  grain: { svg: GRAIN_SVG, opacity: 0.45, set: 0.6, blend: 'overlay' },
  frame: { filter: [['saturate', 0.7], ['brightness', 0.9]] },
};

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** The text of an HTML fragment: tags dropped, entities decoded, white space collapsed. */
export function textOf(html) {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
      e[0] === '#' ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e.toLowerCase()] ?? m))
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The text of an HTML fragment to the character: as `textOf`, but a non-breaking space stays one (only
 * the white space of the source is collapsed).
 */
export function exactTextOf(html) {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
      e[0] === '#' ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : e.toLowerCase() === 'nbsp' ? '\u00a0' : (ENTITIES[e.toLowerCase()] ?? m))
    .replace(/[ \t\r\n\f]+/g, ' ')
    .replace(/^ | $/g, '');
}

function attributesOf(text) {
  const out = {};
  for (const [, name, , dq, sq, bare] of text.matchAll(/([^\s=/>]+)(\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    out[name.toLowerCase()] = textOf(dq ?? sq ?? bare ?? '');
  }
  return out;
}

/** Every opening tag of `html`: its name, attributes, offset and end. */
export const tags = (html) =>
  [...html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)].map((m) => ({ tag: m[1].toLowerCase(), attrs: attributesOf(m[2]), at: m.index, end: m.index + m[0].length }));

/** The element opened by `open` (a tag of `tags`): its inner HTML, up to the `</tag>` closing it. */
export function inner(html, open) {
  const re = new RegExp(`<(/?)${open.tag}\\b[^>]*>`, 'gi');
  re.lastIndex = open.end;
  let depth = 1;
  for (let m; (m = re.exec(html)); ) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return { html: html.slice(open.end, m.index), close: m.index + m[0].length };
  }
  return { html: html.slice(open.end), close: html.length };
}

/** The classes of a tag. */
const classesOf = (t) => (t.attrs.class ?? '').split(/\s+/).filter(Boolean);

/**
 * The bands of a `data-shell` band block, in order: each element's [colour, height in px], read from
 * its `shell-band-<colour>` and `shell-band-h<px>` classes (null when it has none).
 */
const bandsOf = (block) =>
  tags(block).map((t) => {
    const classes = classesOf(t);
    const colour = classes.map((c) => c.match(/^shell-band-(?!h\d+$)([a-z][a-z-]*)$/)?.[1]).find(Boolean) ?? null;
    const height = classes.map((c) => c.match(/^shell-band-h(\d+)$/)?.[1]).find(Boolean);
    return [colour, height === undefined ? null : Number(height)];
  });

/** The problems of a band block against the bands it must hold. */
function bandProblems(blockHtml, what, want) {
  const found = bandsOf(blockHtml);
  return JSON.stringify(found) === JSON.stringify(want) ? [] : [`${what} are ${JSON.stringify(found)}, expected ${JSON.stringify(want)} ([colour, height in px], top to bottom)`];
}

/** The title of the retired shell's text, which no page may show again. */
export const RETIRED_TITLE = 'ZURP EMBEDDED · BUREAU OF MEASURES';

/**
 * The problems of one block of the header (the header itself, or the home page's bar): on its brown
 * ground, its plate link, then right after it the words (data-shell="words"), the motto of the site then
 * its small print; then its bands, last; no other text, and nothing of the Bureau of Measures.
 */
function blockProblems(html, open, what, want, { inH1, named, framed, bands: wantBands }) {
  const problems = [];
  const { html: blockHtml } = inner(html, open);
  const inBlock = tags(blockHtml);
  const of = (value) => inBlock.filter((t) => t.attrs['data-shell'] === value);
  const links = of('home');
  const words = of('words');
  const bands = of('bands');
  const navs = inBlock.filter((t) => 'data-langs' in t.attrs);
  const link = links.length === 1 && links[0].tag === 'a' ? links[0] : null;
  if (!link) problems.push(`${what}: ${links.length} plate link(s) <a data-shell="home">, expected 1`);
  let h1 = null;
  if (link) {
    if (link.attrs.href !== '/') problems.push(`${what}: the plate links to ${JSON.stringify(link.attrs.href ?? null)}, expected "/"`);
    const imgs = tags(inner(blockHtml, link).html).filter((t) => t.tag === 'img');
    if (imgs.length !== 1) problems.push(`${what}: the plate link holds ${imgs.length} image(s), expected 1, the plate`);
    else if (imgs[0].attrs.alt !== want.name) problems.push(`${what}: the plate's alt text is ${JSON.stringify(imgs[0].attrs.alt ?? null)}, expected the site's name ${JSON.stringify(want.name)}`);
    if (named && link.attrs['aria-label'] !== want.homeLabel) problems.push(`${what}: the plate link is named ${JSON.stringify(link.attrs['aria-label'] ?? null)}, expected ${JSON.stringify(want.homeLabel)}`);
    const h1s = inBlock.filter((t) => t.tag === 'h1');
    h1 = h1s.find((h) => h.at < link.at && link.at < inner(blockHtml, h).close) ?? null;
    if (inH1 && !h1) problems.push(`${what}: the plate link is not inside an <h1>, expected the page's title`);
    if (!inH1 && h1s.length) problems.push(`${what}: ${h1s.length} <h1> in it, expected none`);
  }
  // The words: the motto of the site then its small print, one block, right after the plate — after its
  // <h1> on the full header, after its link on the bar, nothing between them.
  const parts = [
    ['devise', 'motto(s) of the site', want.devise, 'the motto of the site'],
    ['small-print', 'small print(s)', want.smallPrint, 'the small print'],
  ].map(([value, count, text, name]) => {
    const found = of(value);
    if (found.length !== 1) problems.push(`${what}: ${found.length} ${count} [data-shell="${value}"], expected 1 (${JSON.stringify(text)})`);
    else {
      const said = exactTextOf(inner(blockHtml, found[0]).html);
      if (said !== text) problems.push(`${what}: ${name} says ${JSON.stringify(said)}, expected ${JSON.stringify(text)}${said.replace(/\s/g, ' ') === text.replace(/\s/g, ' ') ? ': a non-breaking space of the text is lost, or added' : ''}`);
    }
    return found.length === 1 ? found[0] : null;
  });
  const [devise, smallPrint] = parts;
  if (words.length !== 1) problems.push(`${what}: ${words.length} block(s) of words [data-shell="words"], expected 1, holding the motto of the site then its small print`);
  else {
    const close = inner(blockHtml, words[0]).close;
    if (!parts.every((t) => t && words[0].at < t.at && t.at < close)) problems.push(`${what}: its words [data-shell="words"] do not hold the motto of the site and its small print`);
    const plateEnd = h1 ? inner(blockHtml, h1).close : link ? inner(blockHtml, link).close : null;
    if (plateEnd !== null && !(words[0].at >= plateEnd && blockHtml.slice(plateEnd, words[0].at).trim() === '')) problems.push(`${what}: its words [data-shell="words"] are not right after the plate`);
  }
  // The Bureau of Measures: in no form of the header, shown or not (ticket #174).
  const gone = ['office', 'title', 'motto', 'motto-line'].filter((value) => of(value).length);
  if (gone.length) problems.push(`${what}: it holds ${gone.map((value) => `[data-shell="${value}"]`).join(', ')}, the Bureau of the header before ticket #174: the Bureau heads the registration slip of the home page, never the header`);
  const letters = (text) => text.replace(/\s+/g, ' ').toLowerCase();
  const everything = letters([textOf(blockHtml), ...inBlock.flatMap((t) => Object.values(t.attrs))].join(' | '));
  const bureau = [want.bureau.title, ...want.bureau.motto].filter((text) => everything.includes(letters(text)));
  if (bureau.length) problems.push(`${what}: it says ${bureau.map((text) => JSON.stringify(text)).join(', ')}, of the Bureau, even hidden or in an attribute: the Bureau heads the registration slip of the home page, never the header (ticket #174)`);
  if (bands.length !== 1) problems.push(`${what}: ${bands.length} band block(s) [data-shell="bands"], expected 1`);
  else {
    problems.push(...bandProblems(inner(blockHtml, bands[0]).html, `${what}: its bands`, wantBands));
    if (blockHtml.slice(inner(blockHtml, bands[0]).close).trim() !== '') problems.push(`${what}: its bands are not its last element`);
  }
  if (link && devise && smallPrint && bands.length === 1 && !(link.at < devise.at && devise.at < smallPrint.at && smallPrint.at < bands[0].at)) {
    problems.push(`${what}: not the plate, the motto of the site, its small print, then the bands, in this order`);
  }
  // The brown ground: one element, holding the plate and the words; the bands after it.
  const grounds = inBlock.filter((t) => classesOf(t).includes('shell-ground'));
  if (grounds.length !== 1) problems.push(`${what}: ${grounds.length} brown ground(s) (class shell-ground), expected 1`);
  else {
    const [ground] = grounds;
    const close = inner(blockHtml, ground).close;
    const within = (t) => t && ground.at < t.at && t.at < close;
    if (![link, devise, smallPrint].every(within)) problems.push(`${what}: its plate, its motto and its small print are not all on its brown ground (class shell-ground)`);
    if (bands[0] && within(bands[0])) problems.push(`${what}: its bands are on its brown ground, expected under it`);
    // The button of the languages (ticket #79): after the ground, before the bands — placed by the styles on the brown.
    if (navs.length === 1 && !(navs[0].at >= close && (!bands[0] || navs[0].at < bands[0].at))) problems.push(`${what}: the button of the languages is not after its brown ground and before its bands`);
    const isFramed = classesOf(ground).includes('shell-framed');
    if (framed && !isFramed) problems.push(`${what}: its brown ground is not framed (class shell-framed: rounded, the worn frame)`);
    if (!framed && isFramed) problems.push(`${what}: its brown ground is framed (class shell-framed), expected square`);
  }
  // The button of the languages: one <nav data-langs> in each form of the header (ticket #79); its
  // words are its own, the rest of the block says nothing but its texts.
  if (navs.length !== 1 || navs[0].tag !== 'nav') problems.push(`${what}: ${navs.length} button(s) of the languages <nav data-langs> in it, expected 1, after its brown ground and before its bands: the button is part of the header, never fixed to the window over the page`);
  const text = textOf(navs.reduceRight((h, nav) => h.slice(0, nav.at) + h.slice(inner(h, nav).close), blockHtml));
  const wantText = [want.devise, want.smallPrint].join(' ').replace(/\s+/g, ' ');
  if (devise && smallPrint && text !== wantText) problems.push(`${what}: it says ${JSON.stringify(text)}, expected nothing but the motto of the site and its small print`);
  return problems;
}

/**
 * The problems of the shell of one page.
 * @param {string} html the page
 * @param {string} where the page, for the messages
 * @param {{ home: boolean, name: string, homeLabel: string, devise: string, smallPrint: string, bureau: { title: string, motto: string[] }, owner: string, orgLink: string, orgUrl: string, stamp: { by: string, engine: string, lines: string[], href: string | null } }} want
 *   the page's kind (the home page, or a product page) and the texts of content/site.yml (`name`,
 *   `header.homeLabel`, `header.subtitle` as `devise` — the header's, and the footer's no more —,
 *   `header.smallPrint`, `home.bureau`, which no header says, `shell.footer`, `org.url`):
 *   `stamp.lines` the lines the stamp may say (the build's date — today's or yesterday's, a build
 *   just before midnight — and its rev), `stamp.href` the engine's page its engine's name links to,
 *   or null when it holds no link
 * @returns {string[]}
 */
export function shellPageProblems(html, where, want) {
  const problems = [];
  const all = tags(html);
  const marked = (value) => all.filter((t) => t.attrs['data-shell'] === value);
  const classed = (t, name) => (t.attrs.class ?? '').split(/\s+/).includes(name);
  const body = all.find((t) => t.tag === 'body');
  if (!body) return [`${where}: no <body>`];
  const bodyEnd = html.lastIndexOf('</body>');
  const firstInBody = all.find((t) => t.at >= body.end);

  // --- The header, and the home page's bar ---
  const headers = marked('header');
  const bars = marked('bar');
  if (headers.length !== 1 || headers[0].tag !== 'header') {
    problems.push(`${where}: ${headers.length} shell header(s) <header data-shell="header">, expected 1`);
  } else {
    const head = headers[0];
    if (firstInBody !== head) problems.push(`${where}: the shell header is not the first element of <body>`);
    const kind = want.home ? 'full header' : 'header';
    problems.push(
      ...blockProblems(html, head, `${where}: the ${kind}`, want, {
        inH1: want.home,
        named: !want.home,
        framed: want.home,
        bands: want.home ? HEADER_BANDS : BAR_BANDS,
      }),
    );
    if (want.home) {
      if (bars.length !== 1) problems.push(`${where}: ${bars.length} compact bar(s) [data-shell="bar"], expected 1 on the home page`);
      else {
        const [bar] = bars;
        if (html.slice(inner(html, head).close, bar.at).trim() !== '') problems.push(`${where}: the compact bar is not right after the full header`);
        if (!classed(bar, 'shell-fade')) problems.push(`${where}: the compact bar has not the shell-fade class (fixed, faded in as the page scrolls)`);
        if (!('inert' in bar.attrs)) problems.push(`${where}: the compact bar is not inert at the top of the page`);
        problems.push(...blockProblems(html, bar, `${where}: the compact bar`, want, { inH1: false, named: true, framed: false, bands: BAR_BANDS }));
      }
    } else {
      if (!classed(head, 'shell-stick')) problems.push(`${where}: the header has not the shell-stick class (the compact bar, sticky on top)`);
      if (bars.length) problems.push(`${where}: ${bars.length} compact bar(s) [data-shell="bar"] besides the header, expected none on a product page`);
    }
  }

  // --- The button of the languages: in the header and in the home page's bar (blockProblems), nowhere else ---
  const shellBlocks = [headers.length === 1 ? headers[0] : null, want.home && bars.length === 1 ? bars[0] : null].filter(Boolean).map((t) => [t.at, inner(html, t).close]);
  const loose = all.filter((t) => 'data-langs' in t.attrs && !shellBlocks.some(([from, to]) => from < t.at && t.at < to));
  if (loose.length) problems.push(`${where}: ${loose.length} button(s) of the languages <nav data-langs> outside the shell's header${want.home ? ' and its compact bar' : ''}: the button is part of the header (ticket #79), never fixed to the window over the page`);

  // --- The retired shell ---
  if (marked('badge').length || all.some((t) => classed(t, 'shell-badge'))) problems.push(`${where}: the retired « ZE » badge of the shell is on the page`);
  if (textOf(html.slice(body.end, bodyEnd < 0 ? html.length : bodyEnd)).toUpperCase().includes(RETIRED_TITLE)) problems.push(`${where}: the retired title ${JSON.stringify(RETIRED_TITLE)} is on the page`);

  // --- The footer ---
  const footers = marked('footer');
  if (footers.length !== 1 || footers[0].tag !== 'footer') {
    problems.push(`${where}: ${footers.length} shell footer(s) <footer data-shell="footer">, expected 1`);
  } else {
    const foot = footers[0];
    const { html: footHtml, close } = inner(html, foot);
    const after = html.slice(close, bodyEnd < 0 ? html.length : bodyEnd).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').trim();
    if (after !== '') problems.push(`${where}: the shell footer is not the last element of <body>`);
    const bands = marked('foot-bands');
    if (bands.length !== 1) problems.push(`${where}: ${bands.length} footer band block(s) [data-shell="foot-bands"], expected 1`);
    else {
      const { html: bandsHtml, close: bandsClose } = inner(html, bands[0]);
      if (html.slice(bandsClose, foot.at).trim() !== '') problems.push(`${where}: the footer's bands are not right over the footer`);
      problems.push(...bandProblems(bandsHtml, `${where}: the footer's bands`, FOOTER_BANDS));
    }
    if (!classed(foot, 'shell-ground') || !classed(foot, 'shell-framed')) problems.push(`${where}: the shell footer is not the framed brown ground (classes shell-ground and shell-framed)`);
    problems.push(...footerProblems(footHtml, where, want));
  }

  if (headers[0] && footers[0] && headers[0].at > footers[0].at) problems.push(`${where}: the shell footer comes before the header`);
  return problems;
}

/**
 * The problems of the footer's two sides (THE FOOTER, above), in its inner HTML.
 * @param {string} footHtml the footer's inner HTML
 * @param {string} where the page, for the messages
 * @param {object} want as shellPageProblems's
 * @returns {string[]}
 */
function footerProblems(footHtml, where, want) {
  const problems = [];
  const inFoot = tags(footHtml);
  const of = (value) => inFoot.filter((t) => t.attrs['data-shell'] === value);
  const one = (value, what) => {
    const found = of(value);
    if (found.length !== 1) problems.push(`${where}: ${found.length} ${what} [data-shell="${value}"] in the footer, expected 1`);
    return found.length === 1 ? found[0] : null;
  };
  const textIn = (t) => textOf(inner(footHtml, t).html);
  // What a side says, its white space aside (the lines are elements of their own: the page may or may
  // not write a space between them).
  const squash = (text) => text.replace(/\s+/g, '');
  const says = (t, what, expected) => {
    if (t && textIn(t) !== expected) problems.push(`${where}: the footer's ${what} says ${JSON.stringify(textIn(t))}, expected ${JSON.stringify(expected)}`);
  };

  // The left side: who we are, in order — no filing line and no motto of the site (ticket #75).
  const identity = one('identity', 'left side(s) (who we are)');
  const filed = of('filed');
  if (filed.length) problems.push(`${where}: the footer has a filing line [data-shell="filed"] (${JSON.stringify(textIn(filed[0]))}), expected none: the human dropped « <Product> · filed under <Section> » on 2026-12-06`);
  const devise = of('devise');
  if (devise.length) problems.push(`${where}: the footer has the motto of the site [data-shell="devise"] (${JSON.stringify(textIn(devise[0]))}), expected none: it is the header's`);
  if (want.devise && squash(textOf(footHtml)).includes(squash(want.devise))) problems.push(`${where}: the footer says the motto of the site ${JSON.stringify(want.devise)}, expected it nowhere in the footer`);
  if (/\bfiled\s+with\b/i.test(textOf(footHtml))) problems.push(`${where}: the footer says « filed with », its line before the stamp of zurp-o-matic`);
  if (/·\s*filed\s+under\b/i.test(textOf(footHtml))) problems.push(`${where}: the footer says « … filed under … », the filing line the human dropped on 2026-12-06`);
  const name = one('name', "site's name(s)");
  const owner = one('owner', 'owner(s)');
  const org = one('org', 'link(s) to the organisation');
  says(name, "site's name", want.name);
  says(owner, 'owner', want.owner);
  if (org) {
    if (org.tag !== 'a') problems.push(`${where}: the footer's link to the organisation is a <${org.tag}>, expected a link <a>`);
    if (org.attrs.href !== want.orgUrl) problems.push(`${where}: the footer's link goes to ${JSON.stringify(org.attrs.href ?? null)}, expected ${JSON.stringify(want.orgUrl)}`);
    says(org, 'link', want.orgLink);
    if ('target' in org.attrs) problems.push(`${where}: the footer's link opens elsewhere (target=${JSON.stringify(org.attrs.target)}), expected the same tab`);
  }
  const lines = [name, owner, org];
  const placed = lines.filter(Boolean);
  if (identity) {
    const close = inner(footHtml, identity).close;
    if (!placed.every((t) => identity.at < t.at && t.at < close)) problems.push(`${where}: the footer's left side [data-shell="identity"] does not hold its name, owner and link`);
    const wantText = [want.name, want.owner, want.orgLink].join(' ');
    if (squash(textIn(identity)) !== squash(wantText)) problems.push(`${where}: the footer's left side says ${JSON.stringify(textIn(identity))}, expected ${JSON.stringify(wantText)} and nothing else`);
  }
  if (placed.length === lines.length && placed.some((t, i) => i && placed[i - 1].at > t.at)) {
    problems.push(`${where}: the footer's left side is not the name, the owner, then the link, in this order`);
  }

  // The right side: the stamp.
  const stamp = one('stamp', 'stamp(s)');
  if (stamp) {
    const { html: stampHtml, close: stampClose } = inner(footHtml, stamp);
    const inStamp = tags(stampHtml);
    const part = (value, what) => {
      const found = inStamp.filter((t) => t.attrs['data-shell'] === value);
      if (found.length !== 1) problems.push(`${where}: ${found.length} ${what} [data-shell="${value}"] in the footer's stamp, expected 1`);
      return found.length === 1 ? textOf(inner(stampHtml, found[0]).html) : null;
    };
    const htmlIn = (value) => inner(stampHtml, inStamp.find((t) => t.attrs['data-shell'] === value)).html;
    const by = part('stamp-by', 'line(s) « by »');
    const engine = part('stamp-engine', "engine's name(s)");
    const line = part('stamp-line', 'line(s) of the build');
    if (by !== null && by !== want.stamp.by) problems.push(`${where}: the footer's stamp says ${JSON.stringify(by)}, expected ${JSON.stringify(want.stamp.by)}`);
    if (engine !== null && engine !== want.stamp.engine) problems.push(`${where}: the footer's stamp names ${JSON.stringify(engine)}, expected ${JSON.stringify(want.stamp.engine)}`);
    if (line !== null && !want.stamp.lines.includes(line)) problems.push(`${where}: the footer's stamp dates the build ${JSON.stringify(line)}, expected ${want.stamp.lines.map((l) => JSON.stringify(l)).join(' or ')} (the day of the build, UTC, and the commit built)`);
    if (line && !htmlIn('stamp-line').split(/<[^>]*>/).some((piece) => textOf(piece) === line)) problems.push(`${where}: the line of the build in the footer's stamp ${JSON.stringify(line)} is cut by a tag, expected one piece of text: a double click on the rev takes it whole`);
    if (by !== null && engine !== null && line !== null && squash(textOf(stampHtml)) !== squash(`${by}${engine}${line}`)) problems.push(`${where}: the footer's stamp says ${JSON.stringify(textOf(stampHtml))}, expected its three lines and nothing else`);
    if (identity && stamp.at < inner(footHtml, identity).close) problems.push(`${where}: the footer's stamp is not after its left side: it is the right side`);
    // The links: the engine's name alone, when it has a page. A link around the stamp, or the stamp
    // itself, holds the line of the build: dragging over it pulls the link, a double click follows it.
    const around = inFoot.find((t) => t.tag === 'a' && t.at <= stamp.at && inner(footHtml, t).close >= stampClose);
    const links = inStamp.filter((t) => t.tag === 'a');
    const goes = (t) => JSON.stringify(t.attrs.href ?? null);
    if (!want.stamp.href) {
      if (around || links.length) problems.push(`${where}: the footer's stamp ${around ? 'is' : 'holds'} a link (${goes(around ?? links[0])}), expected none: the catalog has no page of the engine, a link would be dead`);
    } else {
      if (around) problems.push(`${where}: the whole footer's stamp is a link (${goes(around)}), expected its engine's name alone: the line of the build is text to be selected`);
      if (links.length !== 1) problems.push(`${where}: the footer's stamp holds ${links.length} link(s), expected 1, its engine's name, to ${JSON.stringify(want.stamp.href)}`);
      for (const link of links) {
        const said = textOf(inner(stampHtml, link).html);
        if (said !== want.stamp.engine) problems.push(`${where}: the link of the footer's stamp says ${JSON.stringify(said)}, expected the engine's name alone, ${JSON.stringify(want.stamp.engine)}`);
        if (link.attrs.href !== want.stamp.href) problems.push(`${where}: the link of the footer's stamp goes to ${goes(link)}, expected the engine's page ${JSON.stringify(want.stamp.href)}`);
        if ('target' in link.attrs) problems.push(`${where}: the link of the footer's stamp opens elsewhere (target=${JSON.stringify(link.attrs.target)}), expected the same tab`);
      }
      if (links.length === 1 && engine !== null && !tags(htmlIn('stamp-engine')).some((t) => t.tag === 'a')) problems.push(`${where}: the link of the footer's stamp is not in its engine's name [data-shell="stamp-engine"]`);
    }
  }

  // Nothing else said.
  if (identity && stamp) {
    const said = textOf(footHtml);
    const sides = `${textIn(identity)} ${textOf(inner(footHtml, stamp).html)}`;
    if (squash(said) !== squash(sides)) problems.push(`${where}: the footer says ${JSON.stringify(said)}, expected its two sides and nothing else (${JSON.stringify(sides)})`);
  }
  return problems;
}

// --- The styles ------------------------------------------------------------------------------------

/** The custom properties declared on :root or html, in the order of the CSS (the last wins). */
function customProperties(rules) {
  const out = {};
  for (const { selectors, declarations } of rules) {
    if (!selectors.some((s) => /^(:root|html)$/i.test(s.replace(/\[data-astro-cid-[\w-]+\]/g, '')))) continue;
    for (const d of declarations) if (d.property.startsWith('--')) out[d.property] = d.value;
  }
  return out;
}

/** `value` with its var() replaced by the custom properties (their fallback when undeclared). */
function resolve(value, props, depth = 0) {
  if (depth > 10) return value;
  const next = value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g, (m, name, fallback) => props[name] ?? fallback ?? m);
  return next === value ? value.trim().toLowerCase() : resolve(next, props, depth + 1);
}

/**
 * A rule's selector as a class check reads it: Astro's scope attributes dropped, a pseudo-element
 * written with two colons (the minifier may write `:after`).
 */
const bare = (selector) =>
  selector
    .replace(/\[data-astro-cid-[\w-]+\]/g, '')
    .replace(/:where\(\.astro-[\w-]+\)/g, '')
    .replace(/(?<!:):(before|after)\b/g, '::$1')
    .trim();

/** The subject of a selector: its last compound, after the last combinator. */
const subjectOf = (selector) => bare(selector).split(/\s*[\s>+~]\s*/).filter(Boolean).pop() ?? '';

/** What would let the page show through a ground of the shell. */
const GROUND_FADES = new Set(['opacity', 'filter', 'backdrop-filter', 'mix-blend-mode']);

/** The number a CSS value writes (`.45`, `0.45`, `45%`), or null. */
const numberOf = (value) => {
  const m = String(value ?? '').trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+))(%?)$/);
  return m ? Number(m[1]) / (m[2] ? 100 : 1) : null;
};
const near = (got, want) => got !== null && Math.abs(got - want) < 1e-6;

/** The filter functions of a value, in order — [[name, amount]] —, or null when it is not a list of them. */
function filterList(value) {
  const out = [];
  let rest = String(value ?? '').trim().toLowerCase();
  for (let m; rest && (m = rest.match(/^([a-z-]+)\(\s*([^()]*?)\s*\)\s*/)); rest = rest.slice(m[0].length)) out.push([m[1], numberOf(m[2])]);
  return out.length && rest === '' && out.every(([, a]) => a !== null) ? out : null;
}

/** Whether a filter value is SHELL_MATTER's frame's: its functions, in order, at their amounts. */
const isFrameFilter = (value) => {
  const got = filterList(value);
  const want = SHELL_MATTER.frame.filter;
  return !!got && got.length === want.length && got.every(([f, a], i) => f === want[i][0] && near(a, want[i][1]));
};

/** The frame's filter as the CSS writes it. */
const FRAME_FILTER = SHELL_MATTER.frame.filter.map(([f, a]) => `${f}(${a})`).join(' ');

/**
 * The layers of THE MATTER, the only fades admitted on a ground of the shell: each on its own layer
 * — the subject of the selector exactly that pseudo-element —, at its value alone.
 */
const GROUND_LAYERS = [
  { subject: '.shell-ground::before', property: 'opacity', ok: (v) => near(numberOf(v), SHELL_MATTER.grain.opacity), want: `the grain's opacity ${SHELL_MATTER.grain.opacity}` },
  { subject: '.shell-ground::before', property: 'mix-blend-mode', ok: (v) => v.trim().toLowerCase() === SHELL_MATTER.grain.blend, want: `the grain's blending ${SHELL_MATTER.grain.blend}` },
  { subject: '.shell-framed::after', property: 'filter', ok: isFrameFilter, want: `the frame's filter ${FRAME_FILTER}` },
];

/** The text of a CSS url(): its quotes and escapes undone; null when the value is not one url(). */
function urlOf(value) {
  const m = String(value ?? '').trim().match(/^url\(\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^\s"')]*))\s*\)$/i);
  if (!m) return null;
  return m[3] ?? (m[1] ?? m[2]).replace(/\\(.)/g, '$1');
}

/** The SVG a data: URL holds (percent-encoded or base64), or null. */
export function svgOfUrl(value) {
  const url = urlOf(value);
  const d = url?.match(/^data:image\/svg\+xml((?:;[\w-]+=[\w-]+)*)(;base64)?,([\s\S]*)$/i);
  if (!d) return null;
  try {
    return d[2] ? Buffer.from(d[3], 'base64').toString('utf8') : decodeURIComponent(d[3]);
  } catch {
    return null;
  }
}

/** Whether a background layer is the veil: a gradient whose every stop is SHELL_MATTER.veil's colour at its alpha — a plain layer. */
function isVeil(layer) {
  const m = layer.trim().match(/^linear-gradient\(([\s\S]*)\)$/i);
  if (!m) return false;
  const args = splitTop(m[1], ',');
  if (args.length && /^(to\s|[-+]?[\d.]+(deg|turn|g?rad)$)/i.test(args[0])) args.shift();
  const [r, g, b] = SHELL_MATTER.veil.rgb;
  return (
    args.length >= 2 &&
    args.every((stop) => {
      const c = parseColour(splitTop(stop, ' ')[0] ?? '');
      return !!c && Math.abs(c.r - r) < 0.5 && Math.abs(c.g - g) < 0.5 && Math.abs(c.b - b) < 0.5 && Math.abs(c.a - SHELL_MATTER.veil.alpha) < 0.005;
    })
  );
}

/**
 * Whether a background (`background-image`, or the `background` shorthand) is the shell's brown:
 * exactly two layers, the veil over the tile, the tile with no size of its own (`/ …` in the shorthand).
 */
function veiledTile(value) {
  const layers = splitTop(value, ',');
  const size = layers[1]?.replace(/url\([^)]*\)/gi, ' ').split('/')[1];
  return layers.length === 2 && isVeil(layers[0]) && layers[1].includes(SHELL_MATTER.tile.url) && (size === undefined || /^\s*auto(\s+auto)?\s*$/.test(size));
}

/** The veil as the messages say it. */
const VEIL = `rgba(${SHELL_MATTER.veil.rgb.join(', ')}, ${SHELL_MATTER.veil.alpha})`;

/**
 * A selector whose subject is an element carrying a ground of the shell, or one of its
 * pseudo-elements: the full header (`.shell-full`), the brown ground (`.shell-ground`, and
 * `.shell-framed`, the other class of the framed one), the bands (`.shell-bands`, `.shell-band-…`),
 * the footer (`.shell-foot`), a bare `header` or `footer`.
 * `.shell-full .shell-plate` is the plate, not the ground; `.shell-fade` is the compact bar, which
 * fades as a whole.
 */
function onGround(selector) {
  const subject = subjectOf(selector);
  return /\.shell-(full|ground|framed|bands|foot-bands|band-[\w-]+|foot)(?![\w-])/.test(subject) || /^(header|footer)(?![\w-])(?!.*\.)/.test(subject);
}

/** A length of nothing — `0` in any unit, or `normal` (a gap's) —, as many times as written. */
const NOTHING = /^(normal|0(px|%|em|rem)?)(\s+(normal|0(px|%|em|rem)?))*$/;

/** A band block (`.shell-bands`, `.shell-foot-bands`), the subject of a selector. */
const BAND_BLOCK = /\.shell-(bands|foot-bands)(?![\w-])/;
/** One band (`.shell-band-<colour>`, `.shell-band-h<px>`). */
const BAND = /\.shell-band-[\w-]+(?![\w-])/;
/** The element carrying the brown ground — `.shell-ground`, `.shell-framed` (the full header's and the footer's), `.shell-foot` —, not its pseudo-elements. */
const BROWN_CARRIER = /\.shell-(ground|framed|foot)(?![\w-])/;

/** The bare elements the shell is made of: a rounded corner on one of them rounds the shell. */
const SHELL_ELEMENTS = /^(\*|html|body|header|footer|div|span|p|a|a:[\w-]+)$/i;

/** A radius of nothing: `0`, in any unit, as many times as the corners. */
const SQUARE = /^0(px|%|em|rem)?(\s+0(px|%|em|rem)?)*(\s*\/\s*0(px|%|em|rem)?(\s+0(px|%|em|rem)?)*)?$/;

/** The sides of a box. */
const SIDES = ['top', 'right', 'bottom', 'left'];

/** 12 px of the page's cream, white space dropped: `12px`, or 12 px kept clear of a notch. */
const TWELVE = /^(12px|max\(12px,env\(safe-area-inset-(top|right|bottom|left)(,0(px)?)?\)\))$/;

/**
 * Whether a screen `width` px wide — and `height` px high, when it is given — meets an at-rule's
 * prelude: a media query on the width, and on that height (windowMeets: `min-`, `max-` or the range
 * syntax, in px), joined by `and`, a `screen` or `all` type allowed. Any other at-rule or feature (a
 * preference, forced colours, print), and a condition on the height when none is given, is not every
 * screen of that width: it is not met.
 */
function widthMeets(prelude, width, height = null) {
  const m = prelude.trim().toLowerCase().match(/^@media\s+(.*)$/);
  if (!m) return false;
  return m[1].split(/\s+and\s+/).every((part, i) => (i === 0 && /^(only\s+)?(screen|all)$/.test(part.trim())) || windowMeets(part, width, height) === true);
}

/** The number of columns a `grid-template-columns` value makes (`repeat(<n>, …)` counted out; any auto-repeat counted as more than one), 0 for none. */
function tracksOf(value) {
  if (!value || /^none$/i.test(value.trim())) return 0;
  let n = 0;
  for (const token of splitTop(value.trim(), ' ')) {
    if (/^\[.*\]$/.test(token)) continue;
    const repeat = token.replace(/\s+/g, '').match(/^repeat\(([^,]+),(.*)\)$/i);
    if (!repeat) n += 1;
    else if (/^\d+$/.test(repeat[1])) n += Number(repeat[1]) * Math.max(1, tracksOf(repeat[2].replace(/,/g, ' ')));
    else n += 2;
  }
  return n;
}

/**
 * The problems of the words (`.shell-words`): the motto over its small print, one column, centred — a grid
 * of one track, not flowing by column —, as a screen `width` px wide draws it.
 */
function wordsProblems(valueAt, selector, width, what, hang = 'center') {
  const read = (properties) => valueAt(selector, properties, width) ?? valueAt('.shell-words', properties, width);
  const [display, columns, flow, across, down] = [read(['display']), read(['grid-template-columns']), read(['grid-auto-flow']), read(['justify-items', 'place-items']), read(['align-content', 'place-content'])];
  const problems = [];
  if (display !== 'grid' || tracksOf(columns) !== 1 || /column/.test(flow ?? '')) problems.push(`${what} (\`${selector}\`, or \`.shell-words\`) are display ${JSON.stringify(display)} with the columns ${JSON.stringify(columns)}${flow ? `, flowing ${JSON.stringify(flow)}` : ''}, expected a grid of one column: the small print under the motto, not beside it`);
  if (!across || splitTop(across, ' ').at(-1) !== 'center' || (down ?? '').split(' ')[0] !== hang) problems.push(`${what} (\`${selector}\`, or \`.shell-words\`) are laid ${JSON.stringify(across)} across (justify-items) and ${JSON.stringify(down)} down (align-content), expected centred${hang === 'center' ? '' : ` across, from the top of their room down (${hang})`}, the two together`);
  return problems;
}

/** What would take a part of the full header out of its column, or out of its order. */
const PLACES = new Set(['order', 'float', 'grid-column', 'grid-column-start', 'grid-column-end', 'grid-row', 'grid-row-start', 'grid-row-end', 'grid-area', 'justify-self', 'place-self']);

/**
 * The problems of THE MATTER of the shell's brown (above; SHELL_MATTER): the rules outside any
 * at-rule, as every screen draws it — a media query that changes it is caught by the rules on the
 * carrier and on the fades, which read every rule.
 * @param {Array<{ selectors: string[], declarations: Array<{ property: string, value: string }>, at: string[] }>} rules
 * @param {Record<string, string>} props the custom properties
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
function matterProblems(rules, props, where) {
  const problems = [];
  // The last value, as written, of `property` on the rules whose selector is exactly `selector`.
  const rawOf = (selector, property) => {
    let found = null;
    for (const r of rules) {
      if (r.at.length || !r.selectors.some((s) => bare(s) === selector)) continue;
      for (const d of r.declarations) if (d.property === property) found = d.value;
    }
    return found;
  };
  const valueOf = (selector, property) => {
    const raw = rawOf(selector, property);
    return raw === null ? null : resolve(raw, props);
  };
  const say = (text) => problems.push(`${where}: ${text}`);

  // The veil over the tile, at its size.
  const ground = valueOf('.shell-ground', 'background-image') ?? valueOf('.shell-ground', 'background');
  if (!ground || !veiledTile(ground)) say(`the brown of the shell (\`.shell-ground\` background-image) is ${JSON.stringify(ground)}, expected two layers: the veil ${VEIL} (a plain gradient) over the tile ${SHELL_MATTER.tile.url} at its own size`);

  // The grain, on the ground's ::before.
  const GRAIN = '.shell-ground::before';
  const content = valueOf(GRAIN, 'content');
  if (content === null || /^(none|normal)$/.test(content)) say(`the grain (\`${GRAIN}\`) has the content ${JSON.stringify(content)}, expected a generated box (content: '')`);
  const position = valueOf(GRAIN, 'position');
  if (position !== 'absolute') say(`the grain (\`${GRAIN}\` position) is ${JSON.stringify(position)}, expected absolute, laid on the whole ground`);
  const inset = valueOf(GRAIN, 'inset');
  const [t, r = t, b = t, l = r] = inset === null ? [] : splitTop(inset, ' ');
  const sides = SIDES.map((side) => valueOf(GRAIN, side) ?? { top: t, right: r, bottom: b, left: l }[side] ?? null);
  if (!sides.every((v) => v !== null && /^0(px|%)?$/.test(v))) say(`the grain (\`${GRAIN}\` inset) is ${JSON.stringify(inset)}, expected 0 on every side: the whole ground`);
  const grainZ = numberOf(valueOf(GRAIN, 'z-index'));
  if (grainZ === null || !(grainZ < 0)) say(`the grain (\`${GRAIN}\` z-index) is ${JSON.stringify(valueOf(GRAIN, 'z-index'))}, expected negative: over the veil, under the content`);
  const image = rawOf(GRAIN, 'background-image') ?? rawOf(GRAIN, 'background');
  const svg = image === null ? null : svgOfUrl(image);
  if (svg !== SHELL_MATTER.grain.svg) say(`the grain (\`${GRAIN}\` background-image) is ${svg === null ? JSON.stringify(image) : `the SVG ${JSON.stringify(svg)}`}, expected the data: URL of the setting's SVG ${JSON.stringify(SHELL_MATTER.grain.svg)}`);
  const grainSize = valueOf(GRAIN, 'background-size');
  if (grainSize !== null && !/^auto(\s+auto)?$/.test(grainSize)) say(`the grain (\`${GRAIN}\` background-size) is ${JSON.stringify(grainSize)}, expected the SVG tile at its own size (no background-size)`);
  const opacity = valueOf(GRAIN, 'opacity');
  if (!near(numberOf(opacity), SHELL_MATTER.grain.opacity)) say(`the grain (\`${GRAIN}\` opacity) is ${JSON.stringify(opacity)}, expected ${SHELL_MATTER.grain.opacity}`);
  const blend = valueOf(GRAIN, 'mix-blend-mode');
  if (blend !== SHELL_MATTER.grain.blend) say(`the grain (\`${GRAIN}\` mix-blend-mode) is ${JSON.stringify(blend)}, expected ${SHELL_MATTER.grain.blend}`);
  const corners = valueOf('.shell-framed::before', 'border-radius');
  if (corners !== 'inherit') say(`the grain of a framed ground (\`.shell-framed::before\` border-radius) is ${JSON.stringify(corners)}, expected inherit: rounded with the frame, never on the cream of the page`);

  // The frame, on the framed ground's ::after: its filter, fully opaque, over the grain, under the content.
  const FRAME = '.shell-framed::after';
  const filter = valueOf(FRAME, 'filter');
  if (!isFrameFilter(filter)) say(`the worn frame (\`${FRAME}\` filter) is ${JSON.stringify(filter)}, expected ${FRAME_FILTER}`);
  const frameOpacity = valueOf(FRAME, 'opacity');
  if (frameOpacity !== null && !near(numberOf(frameOpacity), 1)) say(`the worn frame (\`${FRAME}\` opacity) is ${JSON.stringify(frameOpacity)}, expected fully opaque`);
  const frameZ = numberOf(valueOf(FRAME, 'z-index'));
  if (frameZ === null || !(frameZ < 0) || !(grainZ === null || frameZ > grainZ)) say(`the worn frame (\`${FRAME}\` z-index) is ${JSON.stringify(valueOf(FRAME, 'z-index'))}, expected negative and above the grain's (${grainZ}): over the veil and the grain, under the content`);
  return problems;
}

/**
 * The problems of the CSS a page is served with, for its shell.
 * @param {string} css every stylesheet of the page, concatenated, its own <style> with them
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function shellStyleProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  const props = customProperties(rules);
  // The last value a rule whose selector is exactly `selector` (scope aside) gives `properties`,
  // outside any at-rule: the shell as every screen draws it (a media query adapts it, a
  // forced-colours one lets the system draw it).
  const valueOf = (selector, properties) => {
    let found = null;
    for (const r of rules) {
      if (r.at.length || !r.selectors.some((s) => bare(s) === selector)) continue;
      for (const d of r.declarations) if (properties.includes(d.property)) found = resolve(d.value, props);
    }
    return found;
  };
  // The same, as a screen `width` px wide draws it: the rules outside any at-rule, then those of the
  // media queries on the width alone that this screen meets, in the order of the CSS.
  const valueAt = (selector, properties, width) => {
    let found = null;
    for (const r of rules) {
      if (!r.at.every((prelude) => widthMeets(prelude, width)) || !r.selectors.some((s) => bare(s) === selector)) continue;
      for (const d of r.declarations) if (properties.includes(d.property)) found = resolve(d.value, props);
    }
    return found;
  };
  // The four sides of a box property (`padding`, `margin`) as the rules naming exactly `selector`
  // give them, outside any at-rule, in the order of the CSS: its shorthand, its sides, its
  // -inline and -block pairs.
  const boxSides = (selector, property) => {
    const out = {};
    for (const r of rules) {
      if (r.at.length || !r.selectors.some((s) => bare(s) === selector)) continue;
      for (const d of r.declarations) {
        const v = splitTop(resolve(d.value, props), ' ');
        if (d.property === property) [out.top, out.right, out.bottom, out.left] = [v[0], v[1] ?? v[0], v[2] ?? v[0], v[3] ?? v[1] ?? v[0]];
        else if (d.property === `${property}-inline`) [out.left, out.right] = [v[0], v[1] ?? v[0]];
        else if (d.property === `${property}-block`) [out.top, out.bottom] = [v[0], v[1] ?? v[0]];
        else if (SIDES.some((side) => d.property === `${property}-${side}`)) out[d.property.slice(property.length + 1)] = v[0];
      }
    }
    return out;
  };
  const colourOf = (selector) => {
    const v = valueOf(selector, ['background', 'background-color']);
    return v && v.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/)?.[0];
  };
  const expect = (selector, what, colour) => {
    const got = colourOf(selector);
    if (got !== SHELL_COLOURS[colour]) problems.push(`${where}: ${what} (\`${selector}\`) is ${JSON.stringify(got ?? null)}, expected ${colour} ${SHELL_COLOURS[colour]}`);
  };
  const textured = (selector, properties, what, url) => {
    const got = valueOf(selector, properties);
    if (!got || !got.includes(url)) problems.push(`${where}: ${what} (\`${selector}\` ${properties.at(-1)}) is ${JSON.stringify(got)}, expected the texture ${url}`);
  };

  // The grounds: the page's cream under the paper, the shell's brown under the rusty tile.
  expect('html', "the page's ground", 'cream');
  textured('html', ['background', 'background-image'], "the page's ground", SHELL_TEXTURES.paper);
  expect('.shell-ground', 'the brown ground of the shell', 'brown');
  textured('.shell-ground', ['background', 'background-image'], 'the brown ground of the shell', SHELL_TEXTURES.brown);

  // The frame of the full header and the footer: rounded, the worn frame on its edge.
  const radius = valueOf('.shell-framed', ['border-radius']);
  if (!radius || SQUARE.test(radius)) problems.push(`${where}: the frame (\`.shell-framed\`) has the radius ${JSON.stringify(radius)}, expected rounded corners`);
  textured('.shell-framed::after', ['border-image', 'border-image-source'], 'the worn frame', SHELL_TEXTURES.frame);

  // The bands: each colour, each height.
  const colours = new Set([...HEADER_BANDS, ...BAR_BANDS].map(([c]) => c));
  for (const colour of colours) expect(`.shell-band-${colour}`, `the ${colour} band`, colour);
  const heights = new Set([...HEADER_BANDS, ...BAR_BANDS].map(([, h]) => h));
  for (const h of heights) {
    const got = valueOf(`.shell-band-h${h}`, ['height']);
    if (got !== `${h}px`) problems.push(`${where}: the bands of \`.shell-band-h${h}\` are ${JSON.stringify(got)} high, expected ${h}px`);
  }
  // Thinner in the full header alone, under FULL_FROM px (headerMeasureProblems reads how much): any
  // other rule of a band's height would be the footer's, or the bar's, too.
  for (const { selectors, declarations, at } of rules) {
    for (const s of selectors) {
      const h = subjectOf(s).match(/\.shell-band-h(\d+)(?![\w-])/)?.[1];
      if (h === undefined || /^\.shell-full[\s>]/.test(bare(s))) continue;
      for (const d of declarations) {
        if (/^(min-|max-)?(height|block-size)$/.test(d.property) && resolve(d.value, props) !== `${h}px`) problems.push(`${where}: \`${s}\`${at.length ? ` (${at.join(' ')})` : ''} sets a band's height (${d.property}: ${d.value}), expected ${h}px at every width: only the full header's bands (\`.shell-full .shell-band-h${h}\`) are thinner on a narrow screen, the footer's keep their height`);
      }
    }
  }

  // In the page: 12 px of the page's cream around the full header (its padding) and beside and
  // under the footer and its bands (their margins), the safe areas of a notched screen kept.
  for (const [selector, property, sides, what] of [
    ['.shell-full', 'padding', ['top', 'left', 'right'], 'the full header'],
    ['.shell-foot', 'margin', ['left', 'right', 'bottom'], 'the footer'],
    ['.shell-foot-bands', 'margin', ['left', 'right'], "the footer's bands"],
  ]) {
    const got = boxSides(selector, property);
    for (const side of sides) {
      if (!TWELVE.test((got[side] ?? '').replace(/\s+/g, ''))) problems.push(`${where}: ${what} (\`${selector}\` ${property}-${side}) is ${JSON.stringify(got[side] ?? null)}, expected 12 px of the page's cream (12px, or max(12px, env(safe-area-inset-…)))`);
    }
  }

  // The full header, stacked and centred at every width (the human's, 2026-12-05): read as a narrow
  // screen and a wide one draw it (STACKED_AT), the plate, the motto and its small print are one
  // column, centred; and no
  // rule, under any at-rule, gives it columns again or moves one of them out of the column.
  for (const width of STACKED_AT) {
    const at = `at ${width} px`;
    const display = valueAt('.shell-full-inner', ['display'], width);
    if (display !== 'grid') problems.push(`${where}: ${at} the full header (\`.shell-full-inner\` display) is ${JSON.stringify(display)}, expected a grid of one column, stacked`);
    const columns = valueAt('.shell-full-inner', ['grid-template-columns'], width);
    if (tracksOf(columns) !== 1) problems.push(`${where}: ${at} the full header's columns (\`.shell-full-inner\` grid-template-columns) are ${JSON.stringify(columns)}, expected one, the plate and the words stacked`);
    const centred = valueAt('.shell-full-inner', ['justify-items', 'place-items'], width);
    if (!centred || splitTop(centred, ' ').at(-1) !== 'center') problems.push(`${where}: ${at} the full header's plate and words (\`.shell-full-inner\` justify-items) are ${JSON.stringify(centred)}, expected centred (center)`);
    problems.push(...wordsProblems(valueAt, '.shell-full .shell-words', width, `${where}: ${at} the full header's words`, 'start'));
  }
  for (const { selectors, declarations, at } of rules) {
    const media = at.length ? ` (${at.join(' ')})` : '';
    for (const s of selectors) {
      const subject = subjectOf(s);
      if (bare(s) === '.shell-full-inner') {
        for (const d of declarations) {
          const v = resolve(d.value, props);
          const columns =
            (d.property === 'grid-template-columns' && tracksOf(v) > 1) ||
            ((d.property === 'grid-template' || d.property === 'grid') && v.includes('/') && tracksOf(v.slice(v.lastIndexOf('/') + 1).trim()) > 1) ||
            (d.property === 'grid-template-areas' && /"[^"]*\S\s+\S[^"]*"/.test(v)) ||
            (d.property === 'grid-auto-flow' && /column/.test(v)) ||
            (d.property === 'display' && v !== 'grid');
          if (columns) problems.push(`${where}: \`${s}\`${media} sets the full header in columns again (${d.property}: ${d.value}): the plate and the words stay stacked at every width`);
        }
      } else if (/\.shell-full(-inner|-title)?(?![-\w])/.test(bare(s)) && subject !== '.shell-full') {
        for (const d of declarations) {
          if (PLACES.has(d.property) && !/^(auto|initial|unset|none|0)$/.test(d.value.trim())) problems.push(`${where}: \`${s}\`${media} moves a part of the full header out of its column (${d.property}: ${d.value}): the plate, the motto and its small print stay stacked, in this order, centred`);
        }
      }
    }
  }

  // The motto, in Archivo 800, extended (125 %), in capitals; its small print in the mono, as written; both
  // centred — in the full header as in the bar, at every width the media queries tell apart.
  for (const [cls, name, wanted] of [
    ['.shell-devise', 'the motto of the site', [
      ['font-family', (v) => /^['"]?archivo['"]?(,|$)/.test(v), 'Archivo'],
      ['font-weight', (v) => v === '800', '800'],
      ['font-stretch', (v) => v === '125%' || v === 'expanded', '125%'],
      ['text-transform', (v) => v === 'uppercase', 'uppercase'],
      ['text-align', (v) => v === 'center', 'center'],
    ]],
    ['.shell-small-print', 'the small print', [
      ['font-family', (v) => /^['"]?ibm plex mono['"]?(,|$)/.test(v), 'the mono, IBM Plex Mono'],
      ['text-transform', (v) => v === 'none', 'none: as it is written', 'none'],
      ['text-align', (v) => v === 'center', 'center'],
    ]],
  ]) {
    for (const form of ['.shell-full', '.shell-compact']) {
      for (const [property, ok, want, initial = null] of wanted) {
        for (const width of [320, FULL_FROM - 1, FULL_FROM, 1280]) {
          const got = valueAt(`${form} ${cls}`, [property], width) ?? valueAt(cls, [property], width) ?? initial;
          if (got && ok(got)) continue;
          problems.push(`${where}: at ${width} px ${name} (\`${form} ${cls}\`, or \`${cls}\`) has the ${property} ${JSON.stringify(got)}, expected ${want}`);
          break;
        }
      }
    }
  }
  // Nothing left of the Bureau in the header's styles (ticket #174).
  for (const { selectors } of rules) {
    for (const s of selectors) {
      const gone = HEADER_GONE.find((cls) => new RegExp(`\\${cls}(?![\\w-])`).test(bare(s)));
      if (gone) problems.push(`${where}: \`${s}\` styles ${gone}, the Bureau of the header before ticket #174: no header has it`);
    }
  }

  // The compact bar, two versions and nothing between them (ticket #188). From FULL_FROM px up (860 px
  // itself a wide screen) its words one column, the small print shown under the motto; under it the motto
  // alone (wanted); its plate PLATE_SHOWN.bar px wide as it shows, its picture BAR_PICTURE_NARROW px under
  // it — where it lies there is langButtonProblems'.
  problems.push(...barStepProblems(rules, where));
  for (const width of [320, FULL_FROM - 1, FULL_FROM, 1280]) {
    const at = `at ${width} px`;
    problems.push(...wordsProblems(valueAt, '.shell-compact .shell-words', width, `${where}: ${at} the compact bar's words`));
    const shown = (valueAt('.shell-compact .shell-small-print', ['display'], width) ?? valueAt('.shell-small-print', ['display'], width)) !== 'none';
    if (shown !== width >= FULL_FROM) problems.push(`${where}: ${at} the compact bar's small print (\`.shell-compact .shell-small-print\` display) is ${shown ? 'shown' : 'hidden'}, expected shown from ${FULL_FROM} px, the motto alone under it`);
  }
  for (const width of [320, FULL_FROM - 1, FULL_FROM, 1280, 1920]) {
    const written = valueAt('.shell-compact .shell-home', ['width'], width);
    const picture = lengthAt(written, width);
    const said = `${where}: at ${width} px the compact bar's plate (\`.shell-compact .shell-home\` width) is ${JSON.stringify(written)}`;
    if (width < FULL_FROM) {
      if (picture !== BAR_PICTURE_NARROW) problems.push(`${said}, expected ${BAR_PICTURE_NARROW}px, its picture whole`);
    } else {
      const shown = picture === null ? null : picture * PLATE_DRAWN;
      if (shown === null || Math.abs(shown - PLATE_SHOWN.bar) > PLATE_SLACK) problems.push(`${said}${shown === null ? '' : `: it shows ${+shown.toFixed(1)} px wide, the clear margins of its picture not counted`}, expected ${PLATE_SHOWN.bar} px as it shows, ${PLATE_SLACK} px either way`);
    }
  }

  // The compact bar: sticky on a product page, fixed on the home page.
  for (const [selector, position] of [
    ['.shell-stick', 'sticky'],
    ['.shell-fade', 'fixed'],
  ]) {
    const got = valueOf(selector, ['position']);
    if (got !== position) problems.push(`${where}: the compact bar (\`${selector}\`) is ${JSON.stringify(got)}, expected position ${position}`);
  }

  // The grounds of the shell never fade: no opacity, no filter on the elements carrying them — but
  // the layers of THE MATTER, each on its own layer, at its value alone (GROUND_LAYERS).
  for (const { selectors, declarations } of rules) {
    const fading = declarations.filter((d) => GROUND_FADES.has(d.property));
    if (!fading.length) continue;
    for (const s of selectors) {
      if (!onGround(s)) continue;
      const subject = subjectOf(s);
      for (const d of fading) {
        const layer = GROUND_LAYERS.find((l) => l.subject === subject && l.property === d.property);
        if (layer?.ok(d.value)) continue;
        problems.push(
          `${where}: \`${s}\` changes a ground of the shell (${d.property}: ${d.value}): ${layer ? `on this layer only ${layer.want} is admitted (THE MATTER, the human's setting)` : "only the full header's plate and words may fade, and the compact bar as a whole; on the brown, only the grain's opacity and blending on `.shell-ground::before` and the frame's filter on `.shell-framed::after`"}`,
        );
      }
    }
  }

  // The matter of the brown: the veil over the tile at its size, the grain, the frame (ticket #76).
  problems.push(...matterProblems(rules, props, where));

  // Nothing between the bands: no gap nor padding in a band block, no margin on a band — the page
  // would show between them. Under any media query too.
  for (const { selectors, declarations } of rules) {
    for (const s of selectors) {
      const subject = subjectOf(s);
      const block = BAND_BLOCK.test(subject);
      const band = !block && BAND.test(subject);
      if (!block && !band) continue;
      for (const d of declarations) {
        const spacing = block ? /^((row-|grid-|grid-row-)?gap|padding(-[a-z]+)*)$/.test(d.property) : /^margin(-[a-z]+)*$/.test(d.property);
        if (spacing && !NOTHING.test(resolve(d.value, props))) problems.push(`${where}: \`${s}\` parts the bands (${d.property}: ${d.value}): the page would show between them, the cream between them is a band of its own`);
      }
    }
  }

  // The brown ground stays the brown under the rusty tile, whatever rule or media query names its
  // element: a background colour but the brown, an image without the tile, is refused.
  for (const { selectors, declarations, at } of rules) {
    for (const s of selectors) {
      const subject = subjectOf(s);
      if (!BROWN_CARRIER.test(subject) || /::?(before|after)\b/.test(bare(s))) continue;
      for (const d of declarations) {
        const v = resolve(d.value, props);
        const colourOk = v.includes(SHELL_COLOURS.brown);
        const tileOk = veiledTile(v);
        const ok = d.property === 'background-color' ? colourOk : d.property === 'background-image' ? tileOk : d.property === 'background' ? colourOk && tileOk : true;
        if (!ok) problems.push(`${where}: \`${s}\`${at.length ? ` (${at.join(' ')})` : ''} changes the brown ground (${d.property}: ${d.value}), expected the brown ${SHELL_COLOURS.brown} under the tile ${SHELL_TEXTURES.brown}, under the veil ${VEIL}`);
        // The tile at its own size: no size of its own, under any media query (THE MATTER).
        if (d.property === 'background-size' && !/^auto(\s+auto)?$/.test(v)) problems.push(`${where}: \`${s}\`${at.length ? ` (${at.join(' ')})` : ''} sizes the brown ground's tile (${d.property}: ${d.value}), expected the tile at its own size (no background-size)`);
      }
    }
  }

  // No rounded corner in the shell but on the frame: the compact bar is square.
  for (const { selectors, declarations } of rules) {
    const round = declarations.filter((d) => /^border(-[a-z]+)*-radius$/.test(d.property) && !SQUARE.test(resolve(d.value, props)));
    if (!round.length) continue;
    for (const s of selectors) {
      const b = bare(s);
      if (/\.shell-framed(?![\w-])/.test(subjectOf(s))) continue;
      if (/\.shell-[\w-]/.test(b) || SHELL_ELEMENTS.test(b)) {
        for (const d of round) problems.push(`${where}: \`${s}\` rounds a corner of the shell (${d.property}: ${d.value}): only the frame (\`.shell-framed\`) is rounded`);
      }
    }
  }

  // The measures of the full header, common to the three sites (ticket #156).
  problems.push(...headerMeasureProblems(css, where));
  // The button of the languages: its size, its place, covering nothing of the shell.
  problems.push(...langButtonProblems(css, where));
  return problems;
}

/**
 * How wide the full header's plate is to show in a window `width` px wide on a page of `page` px (the
 * window, less a classic scrollbar), px (ticket #177): PLATE_SHOWN.wide from FULL_FROM px; under it
 * PLATE_SHOWN.narrow as soon as the page has the room of it, of the button, of what parts them and of
 * NARROW_EDGE px on either side, else that room.
 */
export function plateShown(width, page = width) {
  return width >= FULL_FROM ? PLATE_SHOWN.wide : Math.min(PLATE_SHOWN.narrow, page - 2 * NARROW_EDGE - CHOICE.width - PLATE_GAP);
}

/**
 * Where the plate shows to on its right, from its top down to `bottom` px: the edge of its drawing, or in
 * the round of its top right corner (PLATE_CORNER) what is drawn there.
 */
function plateReach({ picture }, bottom) {
  const row = ((bottom - picture.top) / picture.height) * PLATE_CLEAR.down;
  const clear = PLATE_CORNER.find(([to]) => row <= to)?.[1] ?? PLATE_CLEAR.right;
  return picture.right - (picture.width * clear) / PLATE_CLEAR.across;
}

/**
 * What the full header's height and its plate's place are computed from, as a window `width` px wide
 * draws them on a page of `page` px (the window, less a classic scrollbar): each length in px, null when
 * it is not written or cannot be read. The box is the plate's AS IT SHOWS, its drawing; `picture` its
 * picture's, which the CSS lays out: its width and its margin-left on the link's, the row's.
 * @param {(selector: string, properties: string[]) => string | null} value the value, resolved, the CSS gives there
 * @param {(selector: string, property: string) => Record<string, string>} sides the sides of a box property there
 * @param {number} width
 * @param {number} [page]
 */
function plateAt(value, sides, width, page = width) {
  const inner = sides('.shell-full-inner', 'padding');
  const [padTop, padLeft, padRight] = [inner.top, inner.left, inner.right].map((v) => lengthAt(v ?? '0', width));
  // The column of the full header: the window less its cream, 1240 px at most, less its paddings.
  const maxWidth = lengthAt(value('.shell-full-inner', ['max-width']) ?? `${page}px`, width);
  if ([padTop, padLeft, padRight, maxWidth].includes(null)) return null;
  const column = Math.min(page - 2 * FRAME.cream, maxWidth) - padLeft - padRight;
  // The plate's row (`.shell-full-title`, the <h1>), centred in it: its width, its paddings beside the plate, its height.
  const rowWidth = lengthAt(value('.shell-full-title', ['width']), width, column);
  const row = sides('.shell-full-title', 'padding');
  const [rowLeft, rowRight, rowTop, rowBottom] = [row.left, row.right, row.top, row.bottom].map((v) => lengthAt(v ?? '0', width, column));
  if ([rowWidth, rowLeft, rowRight, rowTop, rowBottom].includes(null)) return null;
  const link = Math.min(rowWidth, column) - rowLeft - rowRight;
  // The picture on the link's width: its own width, cut back to it unless `max-width: none` (the page's `img` rule), and its margin.
  const written = lengthAt(value('.shell-full .shell-plate', ['width']) ?? value('.shell-plate', ['width']) ?? '100%', width, link);
  const margin = lengthAt(sides('.shell-full .shell-plate', 'margin').left ?? '0', width, link);
  if (written === null || margin === null) return null;
  const pictureWidth = value('.shell-full .shell-plate', ['max-width']) === 'none' ? written : Math.min(written, link);
  const pictureHeight = pictureWidth / PLATE_RATIO;
  const height = lengthAt(value('.shell-full-title', ['height']) ?? `${pictureHeight + rowTop + rowBottom}px`, width);
  // In a row of a height of its own, the plate is centred: a grid, `align-items: center`.
  const centred = value('.shell-full-title', ['height']) === null || (value('.shell-full-title', ['display']) === 'grid' && value('.shell-full-title', ['align-items', 'place-items'])?.split(' ')[0] === 'center');
  if (height === null) return null;
  const x = page / 2 - Math.min(rowWidth, column) / 2 + rowLeft + margin;
  const y = FRAME.cream + padTop + rowTop + (height - rowTop - rowBottom - pictureHeight) / 2;
  const picture = { left: x, right: x + pictureWidth, top: y, bottom: y + pictureHeight, width: pictureWidth, height: pictureHeight };
  const [across, down] = [pictureWidth / PLATE_CLEAR.across, pictureHeight / PLATE_CLEAR.down];
  const box = { left: x + PLATE_CLEAR.left * across, right: picture.right - PLATE_CLEAR.right * across, top: y + PLATE_CLEAR.top * down, bottom: picture.bottom - PLATE_CLEAR.bottom * down };
  return { ...box, width: box.right - box.left, height: box.bottom - box.top, picture, rowBottom: FRAME.cream + padTop + height, centred };
}

/** What would crop the plate's picture, or draw it elsewhere or at another size than its box: on no rule of it. */
const PICTURE_ALTERED = new Set(['object-fit', 'object-position', 'object-view-box', 'clip', 'clip-path', 'mask', 'mask-image', 'transform', 'scale', 'translate', 'rotate', 'zoom', 'aspect-ratio', 'position', 'max-height', 'min-height', 'min-width']);

/** Every width the steps of the full header are looked for at, px. */
const STEP_WIDTHS = Array.from({ length: 1920 - 320 + 1 }, (_, i) => 320 + i);
/** A selector of the full header, or of what it shares with the bar (`.shell-words`, `.lang-choices`…) — not the bar's own, nor the footer's. */
const OF_FULL_HEADER = /\.shell-(full|words|devise|small-print|home|plate|ground|framed|bands?)(?![a-z])|\.lang-choices?(?![\w-])|\[data-(shell|home-plate|langs?)(?![a-z])/;
const NOT_FULL_HEADER = /\.shell-(compact|stick|fade|foot|inner)(?![a-z])/;
/** A selector of the compact bar, on a product page or on the home page, its height declared on the root included. */
const OF_BAR = /\.shell-(compact|stick|fade)(?![a-z])/;
/** An at-rule that depends on the room there is, whatever it is written in. */
const OF_SIZE = /width|height|inline-size|block-size|aspect-ratio|orientation|@container/i;

/**
 * A form of the header has two versions and nothing between them (the full header, ticket #168; the compact
 * bar, ticket #188): a rule of it under a media
 * query on the width holds at every width from FULL_FROM px or at none, and at every width under it or
 * at none. A query on the size that cannot be read as one on the width, in px, is refused: whether it is
 * a step more cannot be told.
 * @param {ReturnType<typeof cssRules>} rules
 * @param {string} where
 * @param {string} name the form, for the messages
 * @param {(selector: string) => boolean} isOf whether a selector, bare, is one of the form's
 */
function stepProblems(rules, where, name, isOf) {
  const problems = [];
  for (const { selectors, at } of rules) {
    const sized = at.filter((prelude) => OF_SIZE.test(prelude));
    if (!sized.length) continue;
    const mine = selectors.map(bare).filter(isOf);
    if (!mine.length) continue;
    const said = `${where}: \`${mine.join(', ')}\` (${at.join(' ')})`;
    const held = STEP_WIDTHS.filter((w) => sized.every((prelude) => widthMeets(prelude, w)));
    if (!held.length) {
      problems.push(`${said} gives ${name} a step that cannot be read as a width in px met from 320 to 1920 px: expected two versions, the step at ${FULL_FROM} px`);
      continue;
    }
    const [under, from] = [held.filter((w) => w < FULL_FROM).length, held.filter((w) => w >= FULL_FROM).length];
    const all = STEP_WIDTHS.filter((w) => w < FULL_FROM).length;
    if ((under && under !== all) || (from && from !== STEP_WIDTHS.length - all)) problems.push(`${said} gives ${name} a step more, held at ${spans(held)} px: expected two versions, one from ${FULL_FROM} px, one under it, and nothing between them`);
  }
  return problems;
}

const headerStepProblems = (rules, where) => stepProblems(rules, where, 'the full header', (s) => OF_FULL_HEADER.test(s) && !NOT_FULL_HEADER.test(s));
const barStepProblems = (rules, where) => stepProblems(rules, where, 'the compact bar', (s) => OF_BAR.test(s));

/**
 * The problems of the measures common to the three sites of zUrp Industries on the full header (ticket
 * #156, the human's of 2026-12-27; THE MEASURES, above), computed from the CSS a page is served with:
 *   - its height, from the top of the page to the bottom of its bands — 12 px of cream, its paddings,
 *     its plate's row, the room of its words, its gap, its bands —, is
 *     HEADER_HEIGHTS' at those widths, HEADER_SLACK px either way, and no more at 320 and 360 px than
 *     at 390. The words' room has a height of its own (`.shell-words` min-height), whatever their lines:
 *     the same in every language (headerWordsProblems holds them in it);
 *   - its plate AS IT SHOWS (ticket #177: its drawing, not its picture, plateAt) is plateShown's wide,
 *     PLATE_SLACK px either way, and narrower at 320 and 360 px than at 390, centred in its row; from
 *     FULL_FROM px its top is PLATE_TOP px down, PLATE_SLACK px either way; under it PLATE_NARROW.top
 *     when it is PLATE_SHOWN.narrow px wide, and its middle PLATE_NARROW.middle at every width, as much
 *     either way (ticket #180); its picture keeps its
 *     proportions (`height: auto`) and no rule crops, moves nor transforms it (PICTURE_ALTERED);
 *   - from FULL_FROM px it is one version (ticket #168): every length read — the heights, the plate, the
 *     letters of the motto (ticket #183) and of the small print — is at 860 px (with a classic scrollbar too), 1023, 1024 and 1920 px what it is at
 *     1280; and no rule of the full header is under a step of its own, at any width from 320 to 1920 px
 *     (headerStepProblems);
 *   - its bands are HEADER_BANDS from FULL_FROM px, HEADER_BANDS_NARROW under it;
 *   - the letters of the site's motto are LETTERS_LEAST.devise px at least, those of its small print
 *     LETTERS_LEAST.smallPrint; the motto's DEVISE_WIDE px at each of those widths from FULL_FROM px
 *     (headerWordsProblems reads them at every width, in each language).
 * @param {string} css every stylesheet of the page, concatenated
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function headerMeasureProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  const props = customProperties(rules);
  const say = (text) => problems.push(`${where}: ${text}`);
  const readerAt = (width) => {
    const met = rules.filter((r) => r.at.every((prelude) => widthMeets(prelude, width)));
    const value = (selector, properties) => {
      let found = null;
      for (const r of met) {
        if (!r.selectors.some((s) => bare(s) === selector)) continue;
        for (const d of r.declarations) if (properties.includes(d.property)) found = resolve(d.value, props);
      }
      return found;
    };
    const sides = (selector, property) => {
      const out = {};
      for (const r of met) {
        if (!r.selectors.some((s) => bare(s) === selector)) continue;
        for (const d of r.declarations) {
          const v = splitTop(resolve(d.value, props), ' ');
          if (d.property === property) [out.top, out.right, out.bottom, out.left] = [v[0], v[1] ?? v[0], v[2] ?? v[0], v[3] ?? v[1] ?? v[0]];
          else if (SIDES.some((side) => d.property === `${property}-${side}`)) out[d.property.slice(property.length + 1)] = v[0];
        }
      }
      return out;
    };
    return { value, sides };
  };
  const bandsAt = (value) => HEADER_BANDS.map(([colour, h]) => [colour, lengthAt(value(`.shell-full .shell-band-h${h}`, ['height']) ?? value(`.shell-band-h${h}`, ['height']), 0)]);
  problems.push(...headerStepProblems(rules, where));
  for (const width of [320, 640, FULL_FROM - 1, FULL_FROM, 1280]) {
    const { value } = readerAt(width);
    const [got, want] = [bandsAt(value), width < FULL_FROM ? HEADER_BANDS_NARROW : HEADER_BANDS];
    if (JSON.stringify(got) !== JSON.stringify(want)) say(`at ${width} px the full header's bands are ${JSON.stringify(got)}, expected ${JSON.stringify(want)} ([colour, height in px], top to bottom)`);
    const small = value('.shell-full .shell-small-print', ['display']) ?? value('.shell-small-print', ['display']);
    if (small === 'none') say(`at ${width} px the full header's small print (\`.shell-full .shell-small-print\` display) is hidden, expected shown at every width`);
    for (const [cls, name, least] of [['.shell-devise', 'the motto of the site', LETTERS_LEAST.devise], ['.shell-small-print', 'the small print', LETTERS_LEAST.smallPrint]]) {
      const written = value(`.shell-full ${cls}`, ['font-size']) ?? value(cls, ['font-size']);
      const letters = lengthAt(written, width);
      if (letters === null || letters < least) say(`at ${width} px the letters of ${name} (\`.shell-full ${cls}\` font-size) are ${JSON.stringify(written)}, expected ${least} px at least`);
    }
  }
  for (const { selectors, declarations, at } of rules) {
    const mine = selectors.map(bare).filter((s) => subjectOf(s).includes('.shell-plate'));
    if (!mine.length) continue;
    for (const d of declarations) {
      if (PICTURE_ALTERED.has(d.property) || (d.property === 'height' && d.value.trim() !== 'auto')) say(`\`${mine.join(', ')}\`${at.length ? ` (${at.join(' ')})` : ''} alters the plate's picture (${d.property}: ${d.value}): expected whole, in its proportions (height: auto), at the size and place its box has`);
    }
  }

  const measured = {};
  // 390 px first, what the narrower ones are held against; 1280 px before the widths of its version.
  for (const [width, page] of [390, 320, 360, 430, 460, 640, 720, 768, FULL_FROM - 1, 1280, FULL_FROM, [FULL_FROM, FULL_FROM - SCROLLBAR], BREAKPOINTS.wide - 1, BREAKPOINTS.wide, 1920].map((w) => (Array.isArray(w) ? w : [w, w]))) {
    const { value, sides } = readerAt(width);
    const at = `at ${width} px${page === width ? '' : ` with a ${width - page} px scrollbar`}`;
    const plate = plateAt(value, sides, width, page);
    if (!plate) {
      say(`${at} the full header's plate cannot be measured (\`.shell-full-title\` width ${JSON.stringify(value('.shell-full-title', ['width']))}, its paddings and \`.shell-full-inner\`'s): expected lengths`);
      continue;
    }
    if (!plate.centred) say(`${at} the full header's plate is not centred in its row (\`.shell-full-title\`, a height of its own): expected a grid, align-items: center`);
    // The heights, top to bottom.
    const inner = sides('.shell-full-inner', 'padding');
    const gap = lengthAt(splitTop(value('.shell-full-inner', ['gap', 'row-gap']) ?? '0', ' ')[0], width);
    const [room, bottom] = [value('.shell-full .shell-words', ['min-height', 'height']), inner.bottom ?? '0'].map((v) => lengthAt(v, width));
    const parts = [gap, room, bottom];
    if (parts.includes(null)) {
      say(`${at} the full header's height cannot be computed from its CSS (its paddings and gap, \`.shell-full .shell-words\` min-height — a height of its own, whatever the lines of its words)`);
      continue;
    }
    const height = plate.rowBottom + gap + room + bottom + bandsAt(value).reduce((n, [, h]) => n + (h ?? 0), 0);
    // The sizes of the version: what it is read from, and the letters of the motto and of the small print.
    const motto = lengthAt(value('.shell-full .shell-devise', ['font-size']), width);
    if (width >= FULL_FROM && motto !== DEVISE_WIDE) say(`${at} the motto of the site (\`.shell-full .shell-devise\` font-size) is ${motto === null ? JSON.stringify(value('.shell-full .shell-devise', ['font-size'])) : `${+motto.toFixed(2)} px`}, expected ${DEVISE_WIDE} px at every width from ${FULL_FROM} px`);
    const sizes = { height, plate: +plate.width.toFixed(2), 'top of the plate': +plate.top.toFixed(2), 'gap, words and padding': parts, 'letters of the motto': motto, 'letters of the small print': lengthAt(value('.shell-full .shell-small-print', ['font-size']), width) };
    measured[width] ??= sizes;
    if (width >= FULL_FROM && measured[1280]) {
      const off = Object.keys(sizes).filter((k) => JSON.stringify(sizes[k]) !== JSON.stringify(measured[1280][k]));
      if (off.length) say(`${at} the full header has not the sizes it has at 1280 px (${off.map((k) => `${k}: ${JSON.stringify(sizes[k])}, at 1280 px ${JSON.stringify(measured[1280][k])}`).join('; ')}): expected one version, the same at every width from ${FULL_FROM} px`);
    }
    const want = HEADER_HEIGHTS[width];
    if (want !== undefined && Math.abs(height - want) > HEADER_SLACK + 0.01) say(`${at} the full header is ${+height.toFixed(1)} px high, from the top of the page to the bottom of its bands, expected ${want} px, ${HEADER_SLACK} px either way (the measures common to the three sites)`);
    const shown = plateShown(width, page);
    if (Math.abs(plate.width - shown) > PLATE_SLACK) say(`${at} the full header's plate (\`.shell-full-title\` width ${JSON.stringify(value('.shell-full-title', ['width']))}) shows ${+plate.width.toFixed(1)} px wide, the clear margins of its picture (${+plate.picture.width.toFixed(1)} px) not counted, expected ${shown} px, ${PLATE_SLACK} px either way`);
    if (width >= FULL_FROM && Math.abs(plate.top - PLATE_TOP) > PLATE_SLACK) say(`${at} the full header's plate shows from ${+plate.top.toFixed(1)} px down, expected ${PLATE_TOP} px, ${PLATE_SLACK} px either way (common to the three sites)`);
    if (width < FULL_FROM) {
      const middle = (plate.top + plate.bottom) / 2;
      if (shown === PLATE_SHOWN.narrow && Math.abs(plate.top - PLATE_NARROW.top) > PLATE_SLACK) say(`${at} the full header's plate shows from ${+plate.top.toFixed(1)} px down, expected ${PLATE_NARROW.top} px, ${PLATE_SLACK} px either way, when it is ${PLATE_SHOWN.narrow} px wide`);
      if (Math.abs(middle - PLATE_NARROW.middle) > PLATE_SLACK) say(`${at} the middle of the full header's plate as it shows is ${+middle.toFixed(1)} px down, expected ${PLATE_NARROW.middle} px, ${PLATE_SLACK} px either way, whatever its width`);
    }
    if (width < 390 && measured[390]) {
      if (height > measured[390].height + 0.01) say(`${at} the full header is ${+height.toFixed(1)} px high, more than at 390 px (${+measured[390].height.toFixed(1)} px)`);
      if (plate.width >= measured[390].plate) say(`${at} the full header's plate is ${+plate.width.toFixed(1)} px wide, no narrower than at 390 px: it narrows with the screen`);
    }
  }
  return problems;
}

/**
 * How many lines a text takes in `room` px, its words broken at its spaces (a non-breaking space breaks
 * nothing), each letter `advance(letter)` em wide at `size` px, `tracking` px after each: null when a
 * letter is not known. No kerning counted, nor `text-wrap: balance`, which changes no count.
 */
export function linesOf(text, { size, tracking = 0, room, advance }) {
  const widthOf = (part) => [...part].reduce((sum, c) => (sum === null || advance(c) === undefined ? null : sum + advance(c) * size + tracking), 0);
  const space = widthOf(' ');
  let [lines, line] = [1, null];
  for (const word of text.split(' ')) {
    const w = widthOf(word);
    if (w === null) return null;
    if (line === null) line = w;
    else if (line + space + w <= room) line += space + w;
    else [lines, line] = [lines + 1, w];
    // A word wider than the room, on a line of its own, comes out of it.
    if (line > room) return Infinity;
  }
  return lines;
}

/**
 * Where the box of the bar's words lies across, beside the plate, px from the page's left edge: after the
 * plate's picture, the gap and its own margin-left; of its own width when it is `flex: none`, else, when it
 * grows, up to the end of the row. Null when it cannot be read.
 * @param {{ flex: string | null, width: string | null, margin: Record<string, string> }} css its flex, its width, its margins
 * @param {{ start: number, end: number, plate: number, gap: number }} row the row's edges, the plate's right one, the gap after it
 * @param {number} width the window's width
 */
function wordsBox({ flex, width: own, margin }, { start, end, plate, gap }, width) {
  const [before, after] = [margin.left, margin.right].map((v) => lengthAt(v ?? '0', width, end - start));
  if (before === null || after === null) return null;
  const left = plate + gap + before;
  if (/^(none|0 0 auto)$/.test(flex ?? '')) {
    const w = lengthAt(own, width, end - start);
    return w === null ? null : { left, right: left + w };
  }
  return /^(1|auto|1 1( (0(px|%)?|auto))?)$/.test(flex ?? '') ? { left, right: end - after } : null;
}

/** The windows the header's words are laid out at, px, each as wide as its page and with a classic scrollbar. */
export const WORDS_WIDTHS = [...Array.from({ length: 1600 - 320 + 1 }, (_, i) => 320 + i), 1920];

/**
 * The problems of the header's words (THE WORDS, above; ticket #174): the site's own texts, in each of its
 * languages, laid out from the CSS in each form of the header, at every width of WORDS_WIDTHS — by the
 * letters' advances (DEVISE_ADVANCES, MONO_ADVANCE), the tracking counted after each. In the full header the
 * room is its column, the motto's max-width at most, and the height its words' own; in the bar, beside the
 * plate, the words' box (wordsBox), the motto's max-width at most, and the height the paddings leave of the
 * brown's min-height; under FULL_FROM px the row under the plate, the motto alone, as high as its lines.
 *   - the motto on two lines at most, in the full header from FULL_FROM px DEVISE_WIDE px and, in either
 *     version, on DEVISE_LINES exactly, in each language (tickets #183, #246: one line where the page is
 *     DEVISE_ONE_FROM px at least), a browser's kerning (DEVISE_KERNING) counted; the small print on one in either form from FULL_FROM px, on two
 *     at most under it; neither wider nor higher, together, than their room; no line lower than its
 *     letters: two lines never overlap;
 *   - the small print smaller than the motto wherever both show;
 *   - in the bar (ticket #188) the motto BAR_DEVISE px and on BAR_LINES exactly, in each language, at every width
 *     of either version; from FULL_FROM px the small print BAR_SMALL_PRINT px, and the box of the two BAR_CLEAR px
 *     off the plate as it shows at least (its middle is langButtonProblems's, ticket #213); the motto's tracking
 *     BAR_TRACKING, and its lines as many when a browser's kerning (DEVISE_KERNING) narrows it; under it the middle of the motto's first line BAR_NARROW.first px down
 *     in every language and that of the second BAR_NARROW.step px lower, BAR_SLACK px either way — the rows from
 *     the top of the brown (`align-content: flex-start`);
 *   - in the full header (ticket #177), neither on the plate as it shows (plateAt) nor in the worn frame,
 *     whose inner edge is FRAME.band px over the bottom of the brown; and their lines at a fixed height:
 *     WORDS_AT's in English — under FULL_FROM px the small print's where the two hold on one line each —,
 *     and in every language the motto's first line starting where the English one's does, the small print
 *     from FULL_FROM px WORDS_PART px at least under the motto's last;
 *   - in the bar from FULL_FROM px, beside each other (ticket #180): the middle of the plate as it shows and
 *     that of the block of the words BAR_MIDDLE px down, BAR_SLACK px either way — the row centred between
 *     the paddings (`align-items: center`), neither of the two placed otherwise in it.
 * The motto's own min-height is counted: past its lines, it is what puts the small print lower.
 * A size a language has of its own (`.shell-compact .shell-devise [lang=en]`) is read, a font-size in em
 * alone. A value or a letter it cannot read is a problem, never a guess.
 * @param {string} css every stylesheet of the page, concatenated
 * @param {string} where the page, for the messages
 * @param {Record<string, { devise: string, smallPrint: string }>} words the texts, by language of the site
 * @returns {string[]}
 */
export function headerWordsProblems(css, where, words) {
  const problems = [];
  const all = cssRules(css);
  const props = customProperties(all);
  const tidy = (s) => bare(s).replace(/\[lang=["']?([\w-]+)["']?\]/g, '[lang=$1]');
  const rules = all.filter((r) => r.selectors.some((s) => /\.shell-(full|compact|words|devise|small-print|plate)(?![a-z])/.test(s))).map((r) => ({ ...r, names: new Set(r.selectors.map(tidy)) }));
  // A language's own size, and nothing else of its own.
  for (const r of rules) {
    for (const s of r.names) {
      if (!/\.shell-(devise|small-print)\b.*\[lang=/.test(s)) continue;
      for (const d of r.declarations) if (d.property !== 'font-size' || !/^[\d.]+em$/.test(d.value.trim())) problems.push(`${where}: \`${s}\` gives the header's words in one language ${d.property}: ${d.value}, expected a font-size in em alone: what else it changes cannot be laid out`);
    }
  }
  const preludes = [...new Set(rules.flatMap((r) => r.at))];
  const readers = new Map();
  const readerAt = (width) => {
    const key = preludes.map((p) => (widthMeets(p, width) ? 1 : 0)).join('');
    if (!readers.has(key)) {
      const met = rules.filter((r) => r.at.every((p) => widthMeets(p, width)));
      const known = new Map();
      readers.set(key, (selector, properties) => {
        const id = `${selector}|${properties}`;
        if (!known.has(id)) {
          let found = null;
          for (const r of met) if (r.names.has(selector)) for (const d of r.declarations) if (properties.includes(d.property)) found = resolve(d.value, props);
          known.set(id, found);
        }
        return known.get(id);
      });
    }
    return readers.get(key);
  };
  // A failure at some widths: said once, with every width it holds at.
  const failing = new Map();
  const fail = (kind, width, text) => {
    if (!failing.has(kind)) failing.set(kind, { text, widths: [] });
    const { widths } = failing.get(kind);
    if (!widths.includes(width)) widths.push(width);
  };
  for (const scrollbar of [0, SCROLLBAR]) {
    for (const width of WORDS_WIDTHS) {
      const page = width - scrollbar;
      const at = `at ${width} px${scrollbar ? ` with a ${scrollbar} px scrollbar` : ''}`;
      const value = readerAt(width);
      const px = (v, basis = width) => lengthAt(v, width, basis);
      const side = (selector, name, i) => {
        const [t, r = t, b = t, l = r] = splitTop(value(selector, ['padding']) ?? '0', ' ');
        return px(value(selector, [`padding-${name}`]) ?? [t, r, b, l][i]);
      };
      const sides = (selector, property) => Object.fromEntries(SIDES.map((n, i) => {
        const [t, r = t, b = t, l = r] = splitTop(value(selector, [property]) ?? '0', ' ');
        return [n, value(selector, [`${property}-${n}`]) ?? [t, r, b, l][i]];
      }));
      const wide = width >= FULL_FROM;
      for (const form of ['full', 'bar']) {
        const [root, inner, name] = form === 'full' ? ['.shell-full', '.shell-full-inner', "the full header's"] : ['.shell-compact', '.shell-compact-inner', "the compact bar's"];
        const [top, right, bottom, left] = ['top', 'right', 'bottom', 'left'].map((n, i) => side(inner, n, i));
        const max = px(value(inner, ['max-width']) ?? `${page}px`);
        const gaps = [splitTop(value(inner, ['gap', 'row-gap']) ?? '0', ' ')[0], splitTop(value(inner, ['gap', 'column-gap']) ?? '0', ' ').at(-1)].map((g) => px(g));
        const own = splitTop(value(`${root} .shell-words`, ['gap', 'row-gap']) ?? '0', ' ').map((g) => px(g))[0];
        const min = px(value(`${root} .shell-words`, ['min-height']) ?? '0');
        const under = form === 'bar' && !wide;
        const plate = form === 'bar' ? px(value('.shell-compact .shell-home', ['width'])) : 0;
        const brown = form === 'bar' ? px(value(inner, ['min-height'])) : 0;
        const [padTop, padBottom] = [side(`${root} .shell-words`, 'top', 0), side(`${root} .shell-words`, 'bottom', 2)];
        if ([top, right, bottom, left, max, own, min, plate, brown, padTop, padBottom, ...gaps].includes(null)) {
          fail(`read ${form}`, width, `${where}: ${at} the room of ${name} words cannot be computed from its CSS`);
          continue;
        }
        const outer = Math.min(form === 'full' ? page - 2 * FRAME.cream : page, max);
        const column = outer - left - right;
        // The bar: its plate's margins, and beside the plate the box of the words, from the page's left edge.
        const beside = form === 'bar' ? sides('.shell-compact .shell-home', 'margin') : {};
        const [over, before, below] = [beside.top, beside.left, beside.bottom].map((v) => px(v ?? '0', column));
        const start = (page - outer) / 2 + left;
        const box = form === 'bar' && wide ? wordsBox({ flex: value('.shell-compact .shell-words', ['flex']), width: value('.shell-compact .shell-words', ['width']), margin: sides('.shell-compact .shell-words', 'margin') }, { start, end: start + column, plate: start + before + plate, gap: gaps[1] }, width) : null;
        if ([over, before, below].includes(null) || (form === 'bar' && wide && !box)) {
          fail(`read box ${form}`, width, `${where}: ${at} the place of ${name} plate or of its words cannot be computed from its CSS (\`.shell-compact .shell-home\` margin, \`.shell-compact .shell-words\` flex, width, margin)`);
          continue;
        }
        const room = box ? box.right - box.left : column;
        const high = under ? Infinity : form === 'full' ? min - padTop - padBottom : brown - top - bottom;
        // Off the plate; in the middle of what the plate and the button leave: langButtonProblems.
        if (box) {
          const after = box.left - (start + before + (plate * (PLATE_CLEAR.across - PLATE_CLEAR.right)) / PLATE_CLEAR.across);
          if (after < BAR_CLEAR - 0.01) fail(`after ${scrollbar}`, width, `${where}: ${at} ${name} words begin ${+after.toFixed(1)} px after the plate as it shows, expected ${BAR_CLEAR} px at least`);
        }
        // The text's size, its tracking, its line, in a language.
        const textOfCls = (cls, lang) => {
          const read = (properties) => value(`${root} ${cls}`, properties) ?? value(cls, properties);
          const base = px(read(['font-size']));
          const scale = parseFloat(value(`${root} ${cls} [lang=${lang}]`, ['font-size']) ?? '1em');
          const [spacing, line] = [read(['letter-spacing']) ?? '0', read(['line-height'])];
          if (base === null || line === null || Number.isNaN(scale)) return null;
          // `em`, in what the paragraph sets, is the paragraph's size: the language's own size inherits the length.
          const tracking = /^normal$/.test(spacing) ? 0 : px(spacing.replace(/([\d.]+)em/g, (_, n) => `${Number(n) * base}px`));
          const size = base * scale;
          const height = /^[\d.]+$/.test(line) ? size * Number(line) : px(line);
          const least = px(read(['min-height']) ?? '0');
          return tracking === null || height === null || least === null ? null : { size, tracking, least, height: Math.max(height, /^[\d.]+$/.test(line) ? base * Number(line) : 0) };
        };
        const most = value(`${root} .shell-devise`, ['max-width']) ?? 'none';
        const cap = most === 'none' ? room : px(most);
        // In the full header: the top of the words' room, how they lie in it, the plate over it, the frame under it.
        let place = null;
        if (form === 'full') {
          const over = plateAt(value, sides, width, page);
          if (!over) {
            fail('read plate', width, `${where}: ${at} the full header's plate cannot be measured: the height of its words cannot be computed`);
            continue;
          }
          const start = over.rowBottom + gaps[0];
          const hung = (value('.shell-full .shell-words', ['align-content', 'place-content']) ?? value('.shell-words', ['align-content', 'place-content']) ?? '').split(' ')[0];
          place = { start: start + padTop, hung, plate: over.bottom, edge: start + min + bottom - FRAME.band, lines: {} };
        }
        for (const [lang, { devise, smallPrint }] of Object.entries(words)) {
          const big = textOfCls('.shell-devise', lang);
          const small = textOfCls('.shell-small-print', lang);
          if (!big || !small || cap === null) {
            fail(`read ${form} ${lang}`, width, `${where}: ${at} the letters of ${name} words cannot be read (\`${root} .shell-devise\`, \`${root} .shell-small-print\`: font-size, line-height, letter-spacing, min-height)`);
            continue;
          }
          for (const [what, t] of [['motto', big], ...(under ? [] : [['small print', small]])]) {
            if (t.height < t.size - 0.01) fail(`line ${what} ${form} ${lang}`, width, `${where}: ${at} a line of ${name} ${what} (${lang}) is ${+t.height.toFixed(2)} px high, its letters ${+t.size.toFixed(2)} px: expected as high at least, or two lines would overlap`);
          }
          const two = linesOf(devise.toUpperCase(), { ...big, room: Math.min(room, cap), advance: (c) => DEVISE_ADVANCES[c] });
          const one = under ? 0 : linesOf(smallPrint, { ...small, room, advance: () => MONO_ADVANCE });
          const key = `${form} ${lang} ${scrollbar}`;
          if (two === null) {
            fail(`letter ${lang}`, width, `${where}: the motto of the site ${JSON.stringify(devise)} (${lang}) holds a letter whose width is not known (DEVISE_ADVANCES of scripts/lib/check-shell.mjs): its lines cannot be counted`);
            continue;
          }
          if (two > 2) fail(`devise ${key}`, width, `${where}: ${at} ${name} motto ${JSON.stringify(devise)} (${lang}), ${+big.size.toFixed(2)} px, does not hold on two lines in the ${+Math.min(room, cap).toFixed(1)} px it has`);
          if (form === 'full') {
            if (wide && Math.abs(big.size - DEVISE_WIDE) > 0.01) fail(`wide ${key}`, width, `${where}: ${at} ${name} motto (${lang}) is ${+big.size.toFixed(2)} px, expected ${DEVISE_WIDE} px at every width from ${FULL_FROM} px`);
            const lines = lang in DEVISE_LINES && (DEVISE_LINES[lang] > 1 || wide || page >= DEVISE_ONE_FROM) ? DEVISE_LINES[lang] : undefined;
            const held = wide ? `from ${FULL_FROM} px` : `under ${FULL_FROM} px`;
            if (two <= 2 && lines !== undefined && two !== lines) fail(`lines ${held} ${key}`, width, `${where}: ${at} ${name} motto ${JSON.stringify(devise)} (${lang}) is on ${two === 1 ? 'one line' : 'two lines'} in the ${+Math.min(room, cap).toFixed(1)} px it has, expected on ${lines === 1 ? 'one' : 'two'} ${held}`);
            const kerning = (DEVISE_KERNING[lang] ?? Math.max(...Object.values(DEVISE_KERNING))) * big.size;
            if (two === 2 && lines === 2 && linesOf(devise.toUpperCase(), { ...big, room: Math.min(room, cap) + kerning, advance: (c) => DEVISE_ADVANCES[c] }) === 1) fail(`kerned ${held} ${key}`, width, `${where}: ${at} ${name} motto ${JSON.stringify(devise)} (${lang}) is on two lines in the ${+Math.min(room, cap).toFixed(1)} px it has by its letters' advances alone: a browser's kerning takes up to ${+kerning.toFixed(1)} px off it, and would put it on one`);
          }
          // The bar's: its size and its lines, in either version (ticket #188).
          if (form === 'bar') {
            const [version, held] = wide ? ['wide', `from ${FULL_FROM} px`] : ['narrow', `under ${FULL_FROM} px`];
            if (Math.abs(big.size - BAR_DEVISE[version]) > 0.01) fail(`${version} ${key}`, width, `${where}: ${at} ${name} motto (${lang}) is ${+big.size.toFixed(2)} px, expected ${BAR_DEVISE[version]} px at every width ${held}`);
            const lines = BAR_LINES[version][lang];
            if (two <= 2 && lines !== undefined && two !== lines) fail(`lines ${version} ${key}`, width, `${where}: ${at} ${name} motto ${JSON.stringify(devise)} (${lang}) is on ${two === 1 ? 'one line' : 'two lines'} in the ${+Math.min(room, cap).toFixed(1)} px it has, expected on ${lines === 1 ? 'one' : 'two'} at every width ${held}`);
            // A browser counts the kerning, which narrows the motto: on one line in a box it is hardly wider than. The box of the wide version is that thin.
            const kerning = (DEVISE_KERNING[lang] ?? Math.max(...Object.values(DEVISE_KERNING))) * big.size;
            const kerned = !wide ? two : linesOf(devise.toUpperCase(), { ...big, room: Math.min(room, cap) + kerning, advance: (c) => DEVISE_ADVANCES[c] });
            if (two === 2 && kerned === 1 && lines === 2) fail(`kerned ${version} ${key}`, width, `${where}: ${at} ${name} motto ${JSON.stringify(devise)} (${lang}) is on two lines in the ${+Math.min(room, cap).toFixed(1)} px it has by its letters' advances alone: a browser's kerning takes up to ${+kerning.toFixed(1)} px off it, and would put it on one`);
            if (Math.abs(big.tracking - BAR_TRACKING[version] * big.size) > 0.01) fail(`tracking ${version} ${key}`, width, `${where}: ${at} the tracking of ${name} motto (${lang}) is ${+big.tracking.toFixed(2)} px, expected ${+(BAR_TRACKING[version] * big.size).toFixed(2)} px (${BAR_TRACKING[version]} em) at every width ${held}`);
          }
          const most = width >= FULL_FROM ? 1 : 2;
          if (one > most) fail(`small ${key}`, width, `${where}: ${at} ${name} small print ${JSON.stringify(smallPrint)} (${lang}), ${+small.size.toFixed(2)} px, does not hold on ${most === 1 ? 'one line' : 'two lines'} in the ${+room.toFixed(1)} px it has`);
          // The motto's box: its lines, or its min-height when they do not fill it.
          const motto = Math.max(two * big.height, big.least);
          const height = motto + (under ? 0 : own + Math.max(one * small.height, small.least));
          if (Number.isFinite(height) && height > high + 0.01) fail(`high ${key}`, width, `${where}: ${at} ${name} words (${lang}) are ${+height.toFixed(1)} px high, over the ${+high.toFixed(1)} px of their room`);
          if (place && Number.isFinite(height)) {
            const first = place.start + (place.hung === 'center' ? (high - height) / 2 : 0);
            place.lines[lang] = { first, motto: first + big.height / 2, print: first + motto + own + small.height / 2, single: two === 1 && one === 1, part: motto + own - two * big.height };
            if (first < place.plate) fail(`on plate ${key}`, width, `${where}: ${at} ${name} words (${lang}) begin ${+first.toFixed(1)} px down, on the plate, which shows to ${+place.plate.toFixed(1)} px`);
            if (first + height > place.edge + 0.01) fail(`in frame ${key}`, width, `${where}: ${at} ${name} words (${lang}) end ${+(first + height).toFixed(1)} px down, in the worn frame, whose inner edge is ${+place.edge.toFixed(1)} px down`);
          }
          if (!under && small.size >= Math.min(big.size, px(value(`${root} .shell-devise`, ['font-size']))) - 0.01) fail(`size ${key}`, width, `${where}: ${at} ${name} small print is ${+small.size.toFixed(2)} px, its motto ${+big.size.toFixed(2)} px (${lang}): expected the small print smaller`);
          if (form === 'bar' && wide && Math.abs(small.size - BAR_SMALL_PRINT) > 0.01) fail(`small size ${key}`, width, `${where}: ${at} ${name} small print is ${+small.size.toFixed(2)} px (${lang}), expected ${BAR_SMALL_PRINT} px at every width from ${FULL_FROM} px`);
          // Under the plate: the motto's lines from the top of the brown, in the middle of a room higher than they are.
          if (under && Number.isFinite(height)) {
            const first = top + over + plate / PLATE_RATIO + below + gaps[0] + padTop + Math.max(0, min - padTop - padBottom - height) / 2 + big.height / 2;
            for (let i = 0; i < two; i++) {
              const [got, want] = [first + i * big.height, BAR_NARROW.first + i * BAR_NARROW.step];
              if (Math.abs(got - want) > BAR_SLACK + 0.01) fail(`line ${i} ${key}`, width, `${where}: ${at} the middle of the ${i ? 'second' : 'first'} line of ${name} motto (${lang}) is ${+got.toFixed(1)} px down, expected ${want} px, ${BAR_SLACK} px either way, under ${FULL_FROM} px`);
            }
          }
          // Beside the plate: the block of the words on the line of the button. The row is as high as the highest of the two, the paddings' room at least.
          if (form === 'bar' && !under && Number.isFinite(height)) {
            const row = Math.max(high, plate / PLATE_RATIO, height + padTop + padBottom);
            const middle = top + (row + padTop - padBottom) / 2;
            if (Math.abs(middle - BAR_MIDDLE) > BAR_SLACK) fail(`middle words ${key}`, width, `${where}: ${at} the middle of ${name} words (${lang}) is ${+middle.toFixed(1)} px down, expected ${BAR_MIDDLE} px, ${BAR_SLACK} px either way: on the line of the button of the languages`);
            const shown = top + row / 2 + (plate / PLATE_CLEAR.across) * ((PLATE_CLEAR.top - PLATE_CLEAR.bottom) / 2);
            if (Math.abs(shown - BAR_MIDDLE) > BAR_SLACK) fail(`middle plate ${scrollbar}`, width, `${where}: ${at} the middle of ${name} plate as it shows is ${+shown.toFixed(1)} px down, expected ${BAR_MIDDLE} px, ${BAR_SLACK} px either way: on the line of the button of the languages`);
          }
        }
        if (form === 'bar') {
          const align = value(inner, ['align-items', 'place-items'])?.split(' ')[0] ?? null;
          const rows = value(inner, ['align-content', 'place-content'])?.split(' ')[0] ?? null;
          if (under && !['flex-start', 'start'].includes(rows)) fail('rows', width, `${where}: ${at} the compact bar's rows (\`${inner}\` align-content) are ${JSON.stringify(rows)}, expected flex-start: from the top of the brown, whatever the lines of the motto`);
          if (!under && align !== 'center') fail('row', width, `${where}: ${at} the compact bar's row (\`${inner}\` align-items) is ${JSON.stringify(align)}, expected center: the plate and the words on one line`);
          for (const [what, selector] of [...(under ? [] : [['plate', '.shell-compact .shell-home']]), ['words', '.shell-compact .shell-words']]) {
            const self = value(selector, ['align-self', 'place-self'])?.split(' ')[0] ?? 'auto';
            const margins = ['top', 'bottom'].map((n) => {
              const [t, , b = t] = splitTop(value(selector, ['margin']) ?? '0', ' ');
              return px(value(selector, [`margin-${n}`]) ?? (n === 'top' ? t : b));
            });
            if (!['auto', 'center'].includes(self) || margins.some((m) => m !== 0)) fail(`placed ${what}`, width, `${where}: ${at} the compact bar's ${what} (\`${selector}\`) is placed on its own in the row (align-self ${self}, margins over and under ${JSON.stringify(margins)}): expected on the line of the row, no margin`);
          }
        }
        // At a fixed height, the same in every language.
        const base1 = place?.lines[WORDS_AT.lang];
        if (base1) {
          const want = wide ? WORDS_AT.wide : WORDS_AT.narrow;
          for (const [what, got, wanted, whose] of [['motto', base1.motto, want.devise, "this site's own, not the 225 px of the two others"], ...(wide || base1.single ? [['small print', base1.print, want.smallPrint, 'common to the three sites']] : [])]) {
            if (Math.abs(got - wanted) > WORDS_AT.slack) fail(`at ${what} ${wide} ${scrollbar}`, width, `${where}: ${at} the middle of ${name} ${what} (${WORDS_AT.lang}) is ${+got.toFixed(1)} px down, expected ${wanted} px, ${WORDS_AT.slack} px either way${wide ? ` (${whose})` : ''}`);
          }
          for (const [lang, line] of Object.entries(place.lines)) {
            if (Math.abs(line.first - base1.first) > 0.5) fail(`first ${lang} ${wide} ${scrollbar}`, width, `${where}: ${at} ${name} motto (${lang}) begins ${+line.first.toFixed(1)} px down, in ${WORDS_AT.lang} ${+base1.first.toFixed(1)} px: expected the same height`);
            if (wide && line.part < WORDS_PART - 0.01) fail(`part ${lang} ${scrollbar}`, width, `${where}: ${at} ${name} small print (${lang}) is ${+line.part.toFixed(1)} px under the last line of the motto, from one's line box to the other's: expected ${WORDS_PART} px at least`);
          }
        }
      }
    }
  }
  for (const { text, widths } of failing.values()) problems.push(widths.length > 1 ? `${text} — and so at ${spans(widths)} px` : text);
  return problems;
}

// --- The button of the languages, and what it must never cover (ticket #75) -----------------------

/** From this width up, either form of the header is in its wide version, under it in its narrow one, and nothing between (FULL_FROM itself is wide; the human's: the full header 2026-12-28, ticket #168, the compact bar 2026-12-29, ticket #188; the whole site's step since ticket #246). */
export const FULL_FROM = BREAKPOINTS.desktop;
/** What parts the plate as it shows from the button on its right under FULL_FROM px, px. */
export const PLATE_GAP = 6;
/** What parts the button from the page's right edge there, and the plate from its left one when the page is narrow, px: 1 px clear of the worn frame. */
export const NARROW_EDGE = 35;
/**
 * The clear margin of the plate's picture (src/assets/brand/zurp-embedded-plaque.png), in columns of its
 * `across` and in rows of its `down`: no pixel of them is drawn, on any side. The plate AS IT SHOWS is
 * what is left, its drawing. The button may lie over the margin, never over the drawing.
 * test/shell.test.mjs reads these measures in the picture.
 */
export const PLATE_CLEAR = { left: 41, right: 39, top: 11, bottom: 9, across: 2172, down: 724 };
/** The width of the plate as it shows over its picture's. */
export const PLATE_DRAWN = (PLATE_CLEAR.across - PLATE_CLEAR.left - PLATE_CLEAR.right) / PLATE_CLEAR.across;
/**
 * The round of the plate's top right corner, by steps, in the same rows and columns: [row, clear], from the
 * top of the picture down to this row, that many columns are clear on the right at least; under the last,
 * PLATE_CLEAR.right. test/shell.test.mjs reads them in the picture.
 */
export const PLATE_CORNER = [[20, 134], [30, 113], [40, 98], [50, 85], [60, 78], [70, 67], [80, 62], [100, 51], [120, 44]];
/** The centred column whose right edge is the button's, in the wide version of each form, px (the human's, 2026-12-27, common to the three sites). */
export const BUTTON_COLUMN = 1140;
/** The button's right edge from the window's when that column is wider, px: the smallest over the 32 asked that clears the sides of the full header's worn frame (12 px of cream, 22 px of frame). */
export const BUTTON_EDGE = 34;
/** The button's top in the wide version of either form of the header, px from the window's (the human's, 2026-12-28, common to the three sites: ticket #167). */
export const BUTTON_TOP = 30;
/** The button's place in the bar under FULL_FROM px: from the top, that of the plate as it shows (the human's, 2026-12-30, ticket #213), and from the window's right edge, px. */
export const BUTTON_NARROW = { top: BAR_PLATE_NARROW.top, right: 20 };
/** The button: its two choices, EN then FR, their size and what parts them, px (the human's, 2026-12-27, common to the three sites). */
export const CHOICE = { count: 2, width: 44, height: 32, gap: 6 };
/** The width of the compact bar's column (`.shell-compact-inner` max-width), px. */
export const BAR_COLUMN = 1240;
/** The full header's frame: the page's cream around it, then the worn frame drawn on its edge, px. */
export const FRAME = { cream: 12, band: 22 };
/**
 * The top edge of the worn frame as it shows (src/assets/matiere/cadre-use.png, its 55 px slice drawn
 * FRAME.band px high, stretched across): the drawing stops before the band does. `plain`: the lowest its
 * inner edge comes (a quarter opaque at least), px from the top of the page, but where it
 * thickens into the right corner, on the last `thick` of the `across` columns stretched between the
 * corners, where it comes down to `corner`.
 * `bite`: what the button of the languages may cover of each from FULL_FROM px, px (ticket #167).
 * test/shell.test.mjs reads these measures in the picture.
 */
export const FRAME_TOP = { plain: 30.4, corner: 34, thick: 17, across: 758, bite: { plain: 0.4, corner: 4 } };
/** The plate's width over its height: src/assets/brand/zurp-embedded-plaque.png is 2172 × 724. */
export const PLATE_RATIO = 3;
/** The screens the geometry is computed on: every width from 320 to 1600 px, and 1920. */
export const BUTTON_WIDTHS = [...Array.from({ length: 1600 - 320 + 1 }, (_, i) => 320 + i), 1920];
/** The selectors that place the button in each form of the header (ticket #79): the full header's, and the compact bar's — on a product page, and on the home page once shown. */
export const BUTTON_IN = { full: '.shell-full .lang-choices', bar: '.shell-compact .lang-choices' };
/** The rule that hides the button without JavaScript: the root not marked by the engine's script (zurp-o-matic/lang/page.mjs, LANG_ATTRIBUTES.root). */
export const BUTTON_NO_SCRIPT = 'html:not([data-lang-shown]) .lang-choices';
/** What would place the bar's plate, or its words, elsewhere than their row and their margins do, and so than it is computed. */
const BAR_PLATE_PLACED = ['position', 'float', 'order', 'transform', 'translate', 'scale', 'zoom'];
/** The boxes of the bar, whose height is their content's (ticket #188). */
const BAR_BOXES = ['.shell-compact', '.shell-compact .shell-ground', '.shell-compact-inner', '.shell-compact .shell-words', '.shell-compact .shell-devise'];
/** The positions that would place the button against the window, not against its form of the header. */
const WINDOW_PLACED = new Set(['fixed', 'sticky']);
/** The root of a page with the sticky bar, and the custom property of the bar's height it holds (ticket #81). */
export const STICK_ROOT = 'html:has(.shell-stick)';
export const BAR_HEIGHT = '--shell-bar-h';
/** The band of a product page's filing tabs, the root of a page that has it, and the custom property of its height (ticket #81). */
export const FILE_BAND = '.file-band';
export const FILE_BAND_ROOT = 'html:has(.file-band)';
export const FILE_BAND_HEIGHT = '--file-band-h';
/**
 * The root of a page whose band holds n folders behind the one shown (ticket #111, the folders in a
 * staircase: the band's height is the page's, set by its number of blocks), and the reader of it: the
 * n of a selector `html:has(.file-band[data-file-pile="n"])` (its quotes and spaces as written), else
 * null.
 */
export const FILE_BAND_PILE_ROOT = (n) => `html:has(.file-band[data-file-pile="${n}"])`;
export function filePileOf(selector) {
  const m = String(selector).replace(/\s+/g, '').match(/^html:has\(\.file-band\[data-file-pile=(?:"(\d+)"|'(\d+)'|(\d+))\]\)$/);
  return m ? Number(m[1] ?? m[2] ?? m[3]) : null;
}
/**
 * The folder of a product page (ticket #104), the rusty band of its sheet shown, which sticks under the
 * band of the filing tabs from SHEET_STICKS_FROM px of width up, the whole site's step (under it, at 320 × 568, the bar, the
 * band and the sheet's band would take more than 40 % of the screen: it does not stick, whatever the
 * height) in a window STICKS_AT high, the anchors in the
 * sheet's body, and the custom property of the sheet's band's height they count (its CSS value, which
 * the page's script overwrites with the band measured), as the minifier writes their selectors.
 */
export const FOLDER = '.file-sheets';
export const SHEET_BAND = '.file-sheets>.block>.block-band';
export const SHEET_ANCHORS = '.file-sheets>.block>.block-body [id]';
export const SHEET_BAND_HEIGHT = '--sheet-band-h';
export const SHEET_STICKS_FROM = BREAKPOINTS.desktop;
/**
 * The height of a window, px, from which what sticks under the bar must stick (ticket #194, the human's
 * of 2026-12-29): the band of the filing tabs and the sheet's band from `wide`, in a window
 * SHEET_STICKS_FROM px wide or more; the band of the tabs from `narrow`, in a narrower one. In a lower
 * window either may let go, and must before the whole takes more than 40 % of it (scripts/lib/check-stuck.mjs).
 */
export const STICKS_AT = Object.freeze({ wide: 720, narrow: 568 });
/**
 * The parts of the sheet's band whose CSS gives its smallest height (src/components/v2/Block.astro):
 * its box, its number, its title, its reference — and the product's name in it, set apart, larger
 * (ticket #109), an inline box of the reference's line, and the repository link in it (ticket #115):
 * the line is the tallest of the three. The link's size and line-height are the reference's unless it
 * writes its own (inherited); its padding counts only when it is no inline box.
 */
const SHEET_BAND_PARTS = { band: '.block-band', number: '.block-n', title: '.block-title', ref: '.block-ref', name: '.block-ref-name', link: '.block-ref-link' };

/**
 * The value of a CSS length for a screen `width` px wide, in px: `<n>px`, `0`, a percentage of
 * `basis`, `calc()`, `max()`, `min()`, `clamp()`, `env(<name>, <fallback>)` (the fallback, else 0: no
 * notch), their sums, differences, products and quotients. Null when it cannot be read.
 */
export function lengthAt(value, width, basis = width) {
  if (value === null || value === undefined) return null;
  const src = String(value).trim().toLowerCase();
  let i = 0;
  const ws = () => {
    while (/\s/.test(src[i] ?? '')) i++;
  };
  const fail = () => {
    throw new Error(`unreadable length ${JSON.stringify(value)}`);
  };
  const args = () => {
    const out = [];
    ws();
    if (src[i] !== '(') fail();
    i++;
    for (;;) {
      out.push(sum());
      ws();
      if (src[i] === ',') {
        i++;
        continue;
      }
      if (src[i] === ')') {
        i++;
        return out;
      }
      fail();
    }
  };
  const atom = () => {
    ws();
    if (src[i] === '(') {
      i++;
      const v = sum();
      ws();
      if (src[i] !== ')') fail();
      i++;
      return v;
    }
    const fn = src.slice(i).match(/^(calc|max|min|clamp|env)(?=\()/);
    if (fn) {
      i += fn[1].length;
      if (fn[1] === 'env') {
        const close = src.indexOf(')', i);
        const inside = src.slice(i + 1, close);
        i = close + 1;
        const comma = inside.indexOf(',');
        return comma < 0 ? 0 : lengthAt(inside.slice(comma + 1), width, basis);
      }
      const a = args();
      if (fn[1] === 'calc') return a[0];
      if (fn[1] === 'max') return Math.max(...a);
      if (fn[1] === 'min') return Math.min(...a);
      return Math.min(Math.max(a[1], a[0]), a[2]);
    }
    const num = src.slice(i).match(/^([-+]?(?:\d+\.?\d*|\.\d+))(px|%|vw)?/);
    if (!num) fail();
    i += num[0].length;
    const n = parseFloat(num[1]);
    if (num[2] === '%') return (n / 100) * basis;
    if (num[2] === 'vw') return (n / 100) * width;
    if (!num[2] && n !== 0) return { unitless: n };
    return n;
  };
  const term = () => {
    let v = atom();
    for (;;) {
      ws();
      const op = src[i];
      if (op !== '*' && op !== '/') return v;
      i++;
      const w = atom();
      const a = typeof v === 'object' ? v.unitless : v;
      const b = typeof w === 'object' ? w.unitless : w;
      v = op === '*' ? a * b : a / b;
    }
  };
  const sum = () => {
    let v = term();
    for (;;) {
      ws();
      const op = src[i];
      if (op !== '+' && op !== '-') return v;
      i++;
      v = op === '+' ? v + term() : v - term();
    }
  };
  try {
    const v = sum();
    ws();
    return i === src.length && typeof v === 'number' && Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

/** Whether two boxes { left, right, top, bottom } overlap (touching is not overlapping). */
const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
/** A box, for the messages. */
const boxText = (b) => `x ${+b.left.toFixed(1)}–${+b.right.toFixed(1)}, y ${+b.top.toFixed(1)}–${+b.bottom.toFixed(1)}`;

/**
 * The problems of the button of the languages, computed from the CSS a page is served with
 * (THE BUTTON, in shellStyleProblems's comment):
 *   - it is part of the header (ticket #79): placed against its form of the header — `.lang-choices`
 *     position: absolute on every screen, the full header (`.shell-full`) positioned, the bar fixed or
 *     sticky (shellStyleProblems) —, never against the window: no rule, whatever its selector or its
 *     media query, gives `.lang-choices` a position fixed or sticky; its z-index positive, over the
 *     brown ground it follows; without JavaScript, not displayed (BUTTON_NO_SCRIPT, outside any at-rule:
 *     the mechanism's root not marked);
 *   - its choices are CHOICE's (ticket #156): two of 44 × 32 px, 6 px apart, side by side (a flex row
 *     sharing its width) — but in the full header under FULL_FROM px, where they are one over the other
 *     (a flex column, its choices `flex: none`: a basis of 0 would drop their height);
 *   - from FULL_FROM px up, in either form, its right edge is that of a
 *     centred BUTTON_COLUMN px column, BUTTON_EDGE px from the window's at least: both forms are as wide
 *     as the window, so `right` reads the same in each; its top is BUTTON_TOP px down (ticket #167); under
 *     FULL_FROM px, in the bar, it is at BUTTON_NARROW; on every screen, inside the window (no scroll across);
 *   - computed at every width of BUTTON_WIDTHS, from the CSS's values — the full header's 12 px of
 *     cream and its 22 px worn frame, its plate (plateAt: PLATE_RATIO, centred in its row) under its
 *     paddings, the words under the plate's row, after its gap; the
 *     compact bar's paddings, min-height, gap, plate, and its words beside the plate or, when it
 *     wraps, on a row of its own —, the FULL HEADER'S button (BUTTON_IN.full top) covers neither the
 *     plate as it shows (its box less PLATE_CLEAR, its corner round, PLATE_CORNER: touching is covering),
 *     nor what lies under the plate, nor the frame's band —
 *     but, from FULL_FROM px, on its top edge, counted as it shows, FRAME_TOP.bite at most — the same at
 *     any scroll: it scrolls with the header; the plate is centred on the page from FULL_FROM px;
 *     under FULL_FROM px the button is centred on the plate, whose height headerMeasureProblems holds
 *     (PLATE_NARROW), inside the frame, PLATE_GAP px on its right; the plate shows plateShown's wide, PLATE_SLACK px either way, at
 *     every one of these widths; under FULL_FROM px the two are centred on the page together (ticket
 *     #217), the plate as far from its left edge as the button from its right one, 1 px either way, and
 *     neither moves by more than 1 px from a width to the next. With a classic scrollbar (SCROLLBAR px),
 *     the full header is computed in every window under FULL_FROM px (pages of 303 to 842 px), and in its
 *     wide version on the pages no other window shows — 843 to 859 px, in windows of 860 to 876 —, the
 *     bar in every window; and the BAR'S (BUTTON_IN.bar) lies
 *     within the bar's brown, and covers neither its plate nor its words (the motto and its small print),
 *     BAR_CLEAR px off the words' box (wordsBox) beside it at least;
 *   - from FULL_FROM px (ticket #213), in every window without and with a classic scrollbar, the bar's plate as
 *     it shows is as far from the page's left edge as the button is from its right one, PLATE_SLACK px either
 *     way, and the middle of the words' box is that of what the two leave, BAR_SLACK px either way; neither the
 *     plate nor the box moves by more than 1 px from a width to the next; under it, in every window without
 *     and with a classic scrollbar (pages of 303 to 859 px),
 *     the bar's plate as it shows (PLATE_CLEAR; ticket #184) begins BAR_PLATE_NARROW.top px down; it is
 *     centred on the page from BAR_PLATE_NARROW.centredFrom px of page, and on a narrower one lies
 *     PLATE_GAP px off the button on its right, never out of the page — each PLATE_SLACK px either way —,
 *     and moves by no more than 1 px from a width to the next. It is read where its row and its margins put
 *     it: nothing else may place it there, nor the words, at any width (BAR_PLATE_PLACED, a `justify-content` of the row);
 *   - the bar is barTall px high with its bands (tickets #188, #206): BAR_TALL.wide from FULL_FROM px, beside the plate, where
 *     headerWordsProblems holds the words in the brown's height; under it BAR_TALL.narrow with one line of motto and
 *     BAR_NARROW.step px more with two — each computed, whichever language has it. Its height is its
 *     content's: none written, no most (`height`, `max-height`), or its second line would come out of it;
 *   - a product page's sections land under the bar: `html:has(.shell-stick)` scroll-padding-top at
 *     least the bar's height (its brown, at least, and its 19 px of bands) — and, when the CSS has the
 *     band of a product page's filing tabs (FILE_BAND, ticket #81), the band's height too;
 *   - the bar's height the CSS declares (BAR_HEIGHT on STICK_ROOT, when it declares one: 111 px, 100 under
 *     FULL_FROM px) is the bar's, computed, at every width, with one line of motto under FULL_FROM px: the page without
 *     JavaScript, in English. The page's script writes the measured one over it: under FULL_FROM px, what
 *     follows — the anchors, the band of the tabs, the sheet's band — is computed at the height it
 *     measures with two lines too, the French one, whatever the CSS declares;
 *   - what follows is computed at every height of a window the media queries tell apart, 568 and 720 px
 *     among them (heightsOf, ticket #194); a lower window's failure is said when a higher one has not it;
 *   - the band of the filing tabs (FILE_BAND, when the CSS has it) is sticky in a window STICKS_AT high,
 *     its `top` the bar's height at every width and height it sticks at (no gap under the bar, no
 *     overlap); where it does not stick, in a lower one, it lies in the flow as if it did: `relative`
 *     (its drawing is laid against it), with no offset; and its height the one the anchors count
 *     (FILE_BAND_HEIGHT on FILE_BAND_ROOT) — on the band of every page, and on the band of n folders
 *     behind wherever the root of such a page sets its own (FILE_BAND_PILE_ROOT, ticket #111): what
 *     follows of the band, the anchors and the sheet's band is computed on each;
 *   - the rusty band of the sheet shown (SHEET_BAND, when the CSS has the page's rule of it, ticket
 *     #104) is sticky from SHEET_STICKS_FROM px in a window STICKS_AT.wide px high — in a lower one, or a
 *     narrower, it may lie in the flow, as the band of the tabs —, its `top` the place it has when the band of the tabs
 *     sticks — the bar's height, the band's and the folder's padding-top (FOLDER) —, so that nothing
 *     jumps; where it sticks, the anchors in the sheet's body (SHEET_ANCHORS) land under it: their
 *     scroll margin the folder's gap and the sheet's band's height, the height measured
 *     (SHEET_BAND_HEIGHT, which the page's script overwrites: played at its CSS value and 100 px over)
 *     counted, the CSS value at least the band's smallest — its padding, one line of its title (its
 *     number's and its title's font-size × line-height), its row gap and its reference's line (the
 *     tallest of the reference's, the name's and the repository link's, SHEET_BAND_PARTS): the
 *     reference on a line of its own, as a long product name puts it at any width.
 * The words' box is the room the bar leaves them: headerWordsProblems lays their texts out in it.
 * @param {string} css every stylesheet of the page, concatenated
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function langButtonProblems(css, where) {
  const problems = [];
  const said = new Set();
  const say = (text) => {
    if (!said.has(text)) problems.push(text);
    said.add(text);
  };
  // A failure at some widths: said once, at the first width it holds, with every width it holds at.
  const failing = new Map();
  const fail = (kind, width, text) => {
    if (!failing.has(kind)) failing.set(kind, { text, widths: [] });
    const { widths } = failing.get(kind);
    if (!widths.includes(width)) widths.push(width);
  };
  const all = cssRules(css);
  const props = customProperties(all);
  // Only the rules naming what is measured: read at every width, the rest of the CSS would be read for nothing.
  const read = new Set(['.lang-choices', '.lang-choice', '.shell-full .lang-choice', '.shell-compact .lang-choice', '.shell-full', '.shell-compact', '.shell-compact-inner', '.shell-home', '.shell-compact .shell-home', '.shell-compact .shell-ground', '.shell-compact .shell-words', '.shell-devise', '.shell-compact .shell-devise', '.shell-full-inner', '.shell-full-title', '.shell-plate', '.shell-full .shell-plate', '.shell-framed::after', STICK_ROOT, FILE_BAND_ROOT, FILE_BAND, BUTTON_IN.full, BUTTON_IN.bar, FOLDER, SHEET_BAND, SHEET_ANCHORS, ...Object.values(SHEET_BAND_PARTS)]);
  // A selector as read: bare, its child combinators without spaces (as the minifier writes them).
  const tight = (s) => bare(s).replace(/\s*>\s*/g, '>');
  // The roots of the pages whose band holds n folders behind (ticket #111) are read too: each its
  // band's height.
  const rules = all.filter((r) => r.selectors.some((s) => read.has(tight(s)) || filePileOf(tight(s)) !== null)).map((r) => ({ ...r, bare: new Set(r.selectors.map(tight)), piles: new Set(r.selectors.map((s) => filePileOf(tight(s))).filter((n) => n !== null)) }));
  // The bands a product page may have: the band of every page (null), and the band of n folders behind
  // for each n whose root the CSS sets (outside any at-rule or within).
  const piles = [null, ...[...new Set(rules.flatMap((r) => [...r.piles]))].sort((a, b) => a - b)];
  // The band of a product page's filing tabs (ticket #81): only when the CSS has it; the sheet's band
  // stuck under it (ticket #104): only when the CSS has the page's rule of it.
  const banded = rules.some((r) => r.bare.has(FILE_BAND));
  const sheeted = banded && rules.some((r) => r.bare.has(SHEET_BAND));
  // The rules a screen meets, by width: the same set for a run of widths, its values read once.
  const preludes = [...new Set(rules.flatMap((r) => r.at))];
  const signatures = new Map();
  // The height of the window every reading below is made at, px: none for the header and its button, the
  // same in every window of a width; each of `heights` for what sticks under the bar (ticket #194).
  let high = null;
  const heights = heightsOf(preludes, Object.values(STICKS_AT));
  const signatureOf = (width) => {
    const key = `${width}|${high}`;
    if (!signatures.has(key)) signatures.set(key, preludes.map((p) => (widthMeets(p, width, high) ? 1 : 0)).join(''));
    return signatures.get(key);
  };
  const metAt = (r, width) => r.at.every((prelude) => signatureOf(width)[preludes.indexOf(prelude)] === '1');
  // The custom properties the root holds at a width: those of the page's root rules (STICK_ROOT,
  // FILE_BAND_ROOT — the heights of the bar and of the band) under the media queries the width meets, over
  // those of :root.
  // On the band of n folders behind (`pile`), the root of such a page over them (ticket #111).
  // Over them all, the bar's height the page's script measures (`measured`, px), when it is given.
  const propsAt = (width, pile = null, measured = null) => {
    const out = { ...props };
    for (const r of rules) {
      if (!(r.bare.has(STICK_ROOT) || r.bare.has(FILE_BAND_ROOT) || (pile !== null && r.piles.has(pile))) || !metAt(r, width)) continue;
      for (const d of r.declarations) if (d.property.startsWith('--')) out[d.property] = d.value;
    }
    if (measured !== null) out[BAR_HEIGHT] = `${measured}px`;
    return out;
  };
  const rawAt = (selector, properties, width) => {
    let found = null;
    for (const r of rules) {
      if (!r.bare.has(selector) || !metAt(r, width)) continue;
      for (const d of r.declarations) if (properties.includes(d.property)) found = d.value;
    }
    return found;
  };
  const valueAt = (selector, properties, width, pile = null, measured = null) => {
    const raw = rawAt(selector, properties, width);
    return raw === null ? null : resolve(raw, propsAt(width, pile, measured));
  };
  // A property the root of a page whose band holds `pile` folders behind declares, resolved; null when it does not.
  const pileValueAt = (pile, property, width) => {
    let found = null;
    for (const r of rules) {
      if (!r.piles.has(pile) || !metAt(r, width)) continue;
      for (const d of r.declarations) if (d.property === property) found = d.value;
    }
    return found === null ? null : resolve(found, propsAt(width, pile));
  };
  const sidesAt = (selector, property, width, pile = null) => {
    const out = {};
    for (const r of rules) {
      if (!r.bare.has(selector) || !metAt(r, width)) continue;
      for (const d of r.declarations) {
        const v = splitTop(resolve(d.value, propsAt(width, pile)), ' ');
        if (d.property === property) [out.top, out.right, out.bottom, out.left] = [v[0], v[1] ?? v[0], v[2] ?? v[0], v[3] ?? v[1] ?? v[0]];
        else if (SIDES.some((side) => d.property === `${property}-${side}`)) out[d.property.slice(property.length + 1)] = v[0];
      }
    }
    return out;
  };
  // What the computation reads, once per set of rules a width meets.
  const bySignature = new Map();
  const valuesAt = (width, pile = null, measured = null) => {
    const signature = `${signatureOf(width)}|${pile}|${measured}`;
    if (!bySignature.has(signature)) {
      // Each form's button: its own rule (more specific) where it sets the property, else the button's.
      const inForm = (form, property) => valueAt(BUTTON_IN[form], [property], width) ?? valueAt('.lang-choices', [property], width);
      const formOf = (form) => {
        const choice = `${BUTTON_IN[form].split(' ')[0]} .lang-choice`;
        const ofChoice = (properties) => valueAt(choice, properties, width) ?? valueAt('.lang-choice', properties, width);
        return {
          ...Object.fromEntries(['right', 'width', 'top', 'gap', 'display'].map((p) => [p, inForm(form, p)])),
          column: /^column\b/.test(inForm(form, 'flex-direction') ?? 'row'),
          height: ofChoice(['height']),
          rigid: /^(none|0 0 auto)$/.test(ofChoice(['flex']) ?? ''),
        };
      };
      bySignature.set(signature, {
        full: formOf('full'),
        bar: formOf('bar'),
        fullPad: sidesAt('.shell-full-inner', 'padding', width),
        fullGap: valueAt('.shell-full-inner', ['gap', 'row-gap'], width),
        barPad: sidesAt('.shell-compact-inner', 'padding', width),
        plate: valueAt('.shell-compact .shell-home', ['width'], width),
        plateMargin: { ...sidesAt('.shell-home', 'margin', width), ...sidesAt('.shell-compact .shell-home', 'margin', width) },
        platePlaced: Object.fromEntries(BAR_PLATE_PLACED.map((p) => [p, valueAt('.shell-compact .shell-home', [p], width) ?? valueAt('.shell-home', [p], width)])),
        justify: valueAt('.shell-compact-inner', ['justify-content', 'place-content'], width),
        minHeight: valueAt('.shell-compact-inner', ['min-height'], width),
        gaps: [splitTop(valueAt('.shell-compact-inner', ['gap', 'row-gap'], width) ?? '0', ' ')[0], splitTop(valueAt('.shell-compact-inner', ['gap', 'column-gap'], width) ?? '0', ' ').at(-1)],
        deviseLine: ['font-size', 'line-height'].map((p) => valueAt('.shell-compact .shell-devise', [p], width) ?? valueAt('.shell-devise', [p], width)),
        deviseMin: valueAt('.shell-compact .shell-devise', ['min-height'], width),
        words: valueAt('.shell-compact .shell-words', ['flex', 'flex-basis'], width),
        wordsWidth: valueAt('.shell-compact .shell-words', ['width'], width),
        wordsMargin: sidesAt('.shell-compact .shell-words', 'margin', width),
        wordsPad: sidesAt('.shell-compact .shell-words', 'padding', width),
        wordsPlaced: Object.fromEntries([...BAR_PLATE_PLACED, 'top', 'right', 'bottom', 'left', 'inset'].map((p) => [p, valueAt('.shell-compact .shell-words', [p], width)])),
        held: BAR_BOXES.flatMap((selector) => ['height', 'max-height', 'block-size', 'max-block-size'].map((p) => [`\`${selector}\` ${p}`, valueAt(selector, [p], width)])).filter(([, value]) => value !== null && !/^(auto|none)$/.test(value)),
        wordsMin: valueAt('.shell-compact .shell-words', ['min-height'], width),
        wrap: valueAt('.shell-compact-inner', ['flex-wrap'], width),
        anchor: valueAt(STICK_ROOT, ['scroll-padding-top', 'scroll-padding-block-start'], width, pile, measured),
        barVar: valueAt(STICK_ROOT, [BAR_HEIGHT], width),
        bandVar: (pile === null ? null : pileValueAt(pile, FILE_BAND_HEIGHT, width)) ?? valueAt(FILE_BAND_ROOT, [FILE_BAND_HEIGHT], width, pile),
        bandPosition: valueAt(FILE_BAND, ['position'], width),
        bandTop: valueAt(FILE_BAND, ['top', 'inset-block-start'], width, pile, measured),
        bandHeight: valueAt(FILE_BAND, ['height', 'block-size'], width, pile),
        folderPad: sidesAt(FOLDER, 'padding', width),
        sheetPosition: valueAt(SHEET_BAND, ['position'], width) ?? valueAt(SHEET_BAND_PARTS.band, ['position'], width),
        sheetTop: valueAt(SHEET_BAND, ['top', 'inset-block-start'], width, pile, measured),
        sheetVar: valueAt(FILE_BAND_ROOT, [SHEET_BAND_HEIGHT], width),
        sheetMargin: rawAt(SHEET_ANCHORS, ['scroll-margin-top', 'scroll-margin-block-start'], width),
        sheetPad: sidesAt(SHEET_BAND_PARTS.band, 'padding', width),
        sheetGap: valueAt(SHEET_BAND_PARTS.band, ['gap', 'row-gap'], width),
        lines: Object.fromEntries(['number', 'title', 'ref', 'name', 'link'].map((part) => [part, [valueAt(SHEET_BAND_PARTS[part], ['font-size'], width), valueAt(SHEET_BAND_PARTS[part], ['line-height'], width)]])),
        linkDisplay: valueAt(SHEET_BAND_PARTS.link, ['display'], width),
        linkPad: sidesAt(SHEET_BAND_PARTS.link, 'padding', width),
        propsAt: propsAt(width, pile, measured),
      });
    }
    return bySignature.get(signature);
  };
  // A length, read once: by value when it does not depend on the width.
  const lengths = new Map();
  const lengthOf = (value, width, basis = width) => {
    if (/%|vw/.test(value ?? '')) return lengthAt(value, width, basis);
    if (!lengths.has(value)) lengths.set(value, lengthAt(value, width, basis));
    return lengths.get(value);
  };
  const px = (value, width, what, basis) => {
    const v = lengthOf(value, width, basis);
    if (v === null) fail(`read ${what}`, width, `${where}: at ${width} px ${what} is ${JSON.stringify(value ?? null)}, which cannot be read as a length: the button's place cannot be computed`);
    return v;
  };

  // Placed against its form of the header, never against the window.
  for (const r of all) {
    for (const sel of r.selectors) {
      if (subjectOf(sel) !== '.lang-choices') continue;
      for (const d of r.declarations) {
        if (d.property === 'position' && WINDOW_PLACED.has(d.value.trim().toLowerCase())) {
          say(`${where}: \`${bare(sel)}\`${r.at.length ? ` (${r.at.join(' ')})` : ''} gives the button of the languages the position ${d.value}: placed against the window, over the page — the button is part of the header (ticket #79), placed against its form`);
        }
      }
    }
  }
  for (const width of [320, FULL_FROM - 1, FULL_FROM, 1280]) {
    for (const form of ['full', 'bar']) {
      const position = valueAt(BUTTON_IN[form], ['position'], width) ?? valueAt('.lang-choices', ['position'], width);
      if (position !== 'absolute') say(`${where}: at ${width} px the button of the ${form === 'full' ? 'full header' : 'compact bar'} (\`${BUTTON_IN[form]}\` position) is ${JSON.stringify(position)}, expected absolute: placed against its form of the header, never in the flow of the page nor against the window`);
    }
    const full = valueAt('.shell-full', ['position'], width);
    if (!['relative', 'absolute', 'sticky'].includes(full)) say(`${where}: at ${width} px the full header (\`.shell-full\` position) is ${JSON.stringify(full)}: not positioned, its button would be placed against the page, not against it`);
  }
  const z = Number(valueAt('.lang-choices', ['z-index'], 1280));
  if (!(z > 0)) say(`${where}: the button of the languages (\`.lang-choices\` z-index ${JSON.stringify(valueAt('.lang-choices', ['z-index'], 1280))}) is not over the brown ground it follows: expected a positive z-index`);
  const hidden = all.some((r) => !r.at.length && r.selectors.some((sel) => bare(sel) === BUTTON_NO_SCRIPT) && r.declarations.some((d) => d.property === 'display' && d.value.trim().toLowerCase() === 'none'));
  if (!hidden) say(`${where}: no rule \`${BUTTON_NO_SCRIPT} { display: none }\`: without JavaScript the button of the languages, which does nothing then, would show`);
  const column = valueAt('.shell-compact-inner', ['max-width'], 1280);
  if (column !== `${BAR_COLUMN}px`) say(`${where}: the compact bar's column (\`.shell-compact-inner\` max-width) is ${JSON.stringify(column)}, expected ${BAR_COLUMN}px`);
  const frameBorder = valueAt('.shell-framed::after', ['border', 'border-width'], 1280);
  if (lengthAt(splitTop(frameBorder ?? '', ' ')[0], 1280) !== FRAME.band) say(`${where}: the worn frame (\`.shell-framed::after\` border) is ${JSON.stringify(frameBorder)}, expected ${FRAME.band}px wide`);

  // Each window, the page as wide; then, with a classic scrollbar, the bar in every window, its plate and its words going with the page, and the full header in every window of its narrow version and in those of the wide one whose page is narrower than any of theirs, up to the first as wide.
  const screens = [
    ...BUTTON_WIDTHS.map((w) => [w, w, ['full', 'bar']]),
    ...BUTTON_WIDTHS.map((w) => [w, w - SCROLLBAR, w <= FULL_FROM + SCROLLBAR ? ['full', 'bar'] : ['bar']]),
  ];
  // The plate and the button at the window before, under FULL_FROM px; the bar's plate, in either version.
  let before = null;
  let barBefore = null;
  for (const [width, page, forms] of screens) {
    const barred = page !== width;
    const at = barred ? `at ${width} px with a ${width - page} px scrollbar` : `at ${width} px`;
    const edge = Math.max(0, (page - BAR_COLUMN) / 2);
    // The failures of either form, said apart with a scrollbar.
    const failForm = (kind, text) => fail(barred ? `${kind} scrollbar` : kind, width, text);
    // The button, in each form.
    const v = valuesAt(width);
    const wide = width >= FULL_FROM;
    const boxes = {};
    for (const form of forms) {
      const right = px(v[form].right, width, `the button's right (\`${BUTTON_IN[form]}\`)`, page);
      const navWidth = px(v[form].width, width, `the button's width (\`${BUTTON_IN[form]}\`)`, page);
      const top = px(v[form].top, width, `the button's top (\`${BUTTON_IN[form]}\`)`, 0);
      const choice = px(v[form].height, width, `the height of a choice (\`.lang-choice\`)`);
      const gap = px(v[form].gap, width, `what parts the choices (\`${BUTTON_IN[form]}\` gap)`);
      if ([right, navWidth, choice, gap, top].some((x) => x === null)) continue;
      const name = form === 'full' ? "the full header's button of the languages" : "the compact bar's button of the languages";
      // Its choices: their size, side by side or one over the other.
      const { column: stacked } = v[form];
      const size = [stacked ? navWidth : (navWidth - (CHOICE.count - 1) * gap) / CHOICE.count, choice];
      const wantStacked = form === 'full' && !wide;
      if (v[form].display !== 'flex' || stacked !== wantStacked) failForm(`stack-${form}`, `${where}: ${at} ${name}: its choices are ${v[form].display !== 'flex' ? `display ${JSON.stringify(v[form].display)}` : stacked ? 'one over the other' : 'side by side'}, expected ${wantStacked ? 'one over the other, beside the plate' : 'side by side'} (a flex ${wantStacked ? 'column' : 'row'})`);
      if (stacked && !v[form].rigid) failForm(`rigid-${form}`, `${where}: ${at} ${name}: its choices, one over the other, are not \`flex: none\`: their basis of 0 would drop their ${CHOICE.height} px of height`);
      if (Math.abs(size[0] - CHOICE.width) > 0.01 || Math.abs(size[1] - CHOICE.height) > 0.01 || Math.abs(gap - CHOICE.gap) > 0.01) failForm(`size-${form}`, `${where}: ${at} ${name}: its choices are ${+size[0].toFixed(2)} × ${+size[1].toFixed(2)} px, ${gap} px apart, expected ${CHOICE.width} × ${CHOICE.height} px, ${CHOICE.gap} px apart`);
      const navHeight = stacked ? CHOICE.count * choice + (CHOICE.count - 1) * gap : choice;
      const wantRight = Math.max(BUTTON_EDGE, (page - BUTTON_COLUMN) / 2);
      if (wide && Math.abs(right - wantRight) > 0.01) {
        failForm(`edge-${form}`, `${where}: ${at} ${name}: its right edge is ${+right.toFixed(2)} px from the window's, expected ${wantRight} px (${wantRight > BUTTON_EDGE ? `the edge of a centred ${BUTTON_COLUMN} px column` : `right inside the full header's worn frame`})`);
      }
      if (wide && Math.abs(top - BUTTON_TOP) > 0.01) failForm(`top-${form}`, `${where}: ${at} ${name} lies ${+top.toFixed(2)} px down, expected ${BUTTON_TOP} px, in either form of the header (the height common to the three sites)`);
      if (!wide && form === 'bar' && (Math.abs(right - BUTTON_NARROW.right) > 0.01 || Math.abs(top - BUTTON_NARROW.top) > 0.01)) failForm('narrow-bar', `${where}: ${at} ${name} lies ${+top.toFixed(2)} px down and ${+right.toFixed(2)} px from the window's right edge, expected ${BUTTON_NARROW.top} px and ${BUTTON_NARROW.right} px`);
      boxes[form] = { left: page - right - navWidth, right: page - right, top, bottom: top + navHeight };
      if (boxes[form].left < 0 || boxes[form].right > page) failForm(`out-${form}`, `${where}: ${at} ${name} (${boxText(boxes[form])}) goes out of the window: the page would scroll across`);
    }
    const rest = boxes.full;
    const shown = boxes.bar;

    // At the top of the home page: the full header's frame and plate.
    const { fullPad } = v;
    px(fullPad.top, width, `the full header's padding-top (\`.shell-full-inner\`)`);
    const fullGap = lengthOf(splitTop(v.fullGap ?? '0', ' ')[0], width) ?? 0;
    const plate = !forms.includes('full') ? null : plateAt((selector, properties) => valueAt(selector, properties, width), (selector, property) => sidesAt(selector, property, width), width, page);
    if (!plate && forms.includes('full')) fail('read plate', width, `${where}: ${at} the full header's plate cannot be placed (\`.shell-full-title\` width ${JSON.stringify(valueAt('.shell-full-title', ['width'], width))}, its paddings and \`.shell-full-inner\`'s): the button's place cannot be computed`);
    if (rest && plate) {
      const wanted = plateShown(width, page);
      if (Math.abs(plate.width - wanted) > PLATE_SLACK) failForm('platewidth', `${where}: ${at} the full header's plate shows ${+plate.width.toFixed(1)} px wide, expected ${wanted} px beside the button of the languages, ${PLATE_SLACK} px either way`);
      const band = FRAME.cream + FRAME.band;
      // Its top edge: the whole band under FULL_FROM px; from there what shows of it, less what the
      // button may cover — thicker on its last columns, before the right corner.
      const thickFrom = page - band - ((page - 2 * band) * FRAME_TOP.thick) / FRAME_TOP.across;
      const topEdge = wide
        ? [
            { left: FRAME.cream, right: thickFrom, top: FRAME.cream, bottom: FRAME_TOP.plain - FRAME_TOP.bite.plain },
            { left: thickFrom, right: page - FRAME.cream, top: FRAME.cream, bottom: FRAME_TOP.corner - FRAME_TOP.bite.corner },
          ]
        : [{ left: FRAME.cream, right: page - FRAME.cream, top: FRAME.cream, bottom: band }];
      const bands = [
        ...topEdge,
        { left: FRAME.cream, right: band, top: FRAME.cream, bottom: Infinity },
        { left: page - band, right: page - FRAME.cream, top: FRAME.cream, bottom: Infinity },
      ];
      if (bands.some((b) => overlap(rest, b))) failForm('frame', `${where}: ${at}, at the top of the home page, the button of the languages (${boxText(rest)}) lies on the full header's worn frame (its ${FRAME.band} px band, ${FRAME.cream} px from the window's edge)`);
      if (rest.left <= plateReach(plate, rest.bottom) && plate.left <= rest.right && rest.top <= plate.bottom && plate.top <= rest.bottom) failForm('plate', `${where}: ${at}, at the top of the home page, the button of the languages (${boxText(rest)}) touches or covers the full header's plate (${boxText(plate)}, the clear margin of its picture not counted)`);
      // Under the plate, in its one column: the words.
      const under = plate.rowBottom + fullGap;
      if (rest.bottom > under) failForm('under', `${where}: ${at}, at the top of the home page, the button of the languages (${boxText(rest)}) reaches under the full header's plate, where its words lie (from y ${+under.toFixed(1)})`);
      // The plate alone, centred on the page: from FULL_FROM px.
      const aside = (plate.left + plate.right - page) / 2;
      if (wide && Math.abs(aside) > 1.01) failForm('centred', `${where}: ${at} the full header's plate (${boxText(plate)}) is ${+Math.abs(aside).toFixed(1)} px ${aside < 0 ? 'left' : 'right'} of the middle of the page, expected centred on it from ${FULL_FROM} px`);
      // Under FULL_FROM px: the button centred on the plate, on its right; the two centred on the page
      // together, at every width, and no jump.
      if (!wide) {
        const off = (rest.top + rest.bottom - plate.top - plate.bottom) / 2;
        if (Math.abs(off) > 1.01) failForm('beside', `${where}: ${at} the full header's button of the languages (${boxText(rest)}) is ${+Math.abs(off).toFixed(1)} px ${off < 0 ? 'over' : 'under'} the middle of the plate (${boxText(plate)}): expected centred on it`);
        const gap = rest.left - plate.right;
        if (Math.abs(gap - PLATE_GAP) > 1.01) failForm('gap', `${where}: ${at} the full header's button of the languages (${boxText(rest)}) is ${+gap.toFixed(1)} px from the plate (${boxText(plate)}), expected ${PLATE_GAP} px on its right`);
        const sides = [plate.left, page - rest.right];
        if (Math.abs(sides[0] - sides[1]) > 1.01) failForm('group', `${where}: ${at} the full header's plate (${boxText(plate)}) and its button of the languages (${boxText(rest)}) are not centred on the page together: ${+sides[0].toFixed(1)} px on the left of the plate, ${+sides[1].toFixed(1)} px on the right of the button, expected as much, 1 px either way`);
        if (before && before.width === width - 1) {
          const moved = Math.max(...['left', 'right'].flatMap((side) => [Math.abs(plate[side] - before.plate[side]), Math.abs(rest[side] - before.rest[side])]));
          if (moved > 1.01) failForm('jump', `${where}: ${at} the full header's plate or its button of the languages is ${+moved.toFixed(1)} px from its place at ${width - 1} px (the plate ${boxText(before.plate)}, then ${boxText(plate)}): expected no jump, 1 px at most`);
        }
        before = { width, plate, rest };
      }
    }
    if (!forms.includes('bar')) continue;

    // Once the bar is there: within its brown, off its plate and its words.
    const { barPad } = v;
    const [bt, br, bb, bl] = ['top', 'right', 'bottom', 'left'].map((side) => px(barPad[side], width, `the compact bar's padding-${side} (\`.shell-compact-inner\`)`, page));
    const plateWidth = px(v.plate, width, `the compact bar's plate (\`.shell-compact .shell-home\` width)`);
    const minHeight = lengthOf(v.minHeight ?? '0', width) ?? 0;
    const [rowGap, columnGap] = v.gaps.map((g) => lengthOf(g, width) ?? 0);
    if (!shown || [bt, br, bb, bl, plateWidth].some((v) => v === null)) continue;
    const plateHeight = plateWidth / PLATE_RATIO;
    // One line of the motto; two of them, on a row of their own.
    const [deviseSize, deviseHeight] = v.deviseLine;
    const line = /^[\d.]+$/.test(deviseHeight ?? '') ? (lengthOf(deviseSize, width) ?? NaN) * Number(deviseHeight) : lengthOf(deviseHeight, width);
    const wordsMin = lengthOf(v.wordsMin ?? '0', width);
    if (line === null || Number.isNaN(line) || wordsMin === null) {
      fail('read words', width, `${where}: at ${width} px a line of the compact bar's motto (\`.shell-compact .shell-devise\` font-size ${JSON.stringify(deviseSize)}, line-height ${JSON.stringify(deviseHeight)}) or its room (\`.shell-compact .shell-words\` min-height ${JSON.stringify(v.wordsMin)}) cannot be read: the bar's height cannot be computed`);
      continue;
    }
    const rows = v.wrap === 'wrap' && /(^|\s)100%(\s|$)/.test(v.words ?? '');
    const left = edge + bl;
    const end = page - edge - br;
    // The plate in its row, its margins in it, a percentage of the column.
    const [over, beside, below] = ['top', 'left', 'bottom'].map((side) => px(v.plateMargin[side] ?? '0', width, `the margin-${side} of the compact bar's plate (\`.shell-compact .shell-home\`)`, end - left));
    const [wordsTop, wordsBottom, deviseMin] = [v.wordsPad.top, v.wordsPad.bottom, v.deviseMin].map((value) => lengthOf(value ?? '0', width));
    if ([over, beside, below, wordsTop, wordsBottom, deviseMin].includes(null)) continue;
    if (v.held.length) failForm('barheld', `${where}: ${at} the compact bar's height is held (${v.held.map(([what, value]) => `${what}: ${value}`).join(', ')}): expected its content's, or the motto's second line would come out of its brown`);
    const barPlate = { left: left + beside, right: left + beside + plateWidth, top: bt + over, bottom: bt + over + plateHeight };
    // The brown, with one line of motto and with two; the words, with the most of them.
    let brown;
    let words;
    if (rows) {
      const from = barPlate.bottom + below + rowGap;
      brown = [1, 2].map((n) => Math.max(minHeight, from + Math.max(wordsMin, wordsTop + Math.max(n * line, deviseMin) + wordsBottom) + bb));
      words = { left, right: end, top: from, bottom: brown[1] - bb };
    } else {
      const one = Math.max(minHeight, bt + Math.max(over + plateHeight + below, wordsMin, line) + bb);
      brown = [one, one];
      barPlate.bottom = one - bb;
      const box = wordsBox({ flex: v.words, width: v.wordsWidth, margin: v.wordsMargin }, { start: left, end, plate: barPlate.right, gap: columnGap }, width);
      if (!box) {
        failForm('read box', `${where}: ${at} where the compact bar's words lie cannot be computed (\`.shell-compact .shell-words\` flex ${JSON.stringify(v.words)}, width ${JSON.stringify(v.wordsWidth)}, its margins): expected \`flex: none\` and a width, or a flex that grows`);
        continue;
      }
      words = { ...box, top: bt, bottom: one - bb };
    }
    if (shown.top < 0 || shown.bottom > brown[0]) failForm('brown', `${where}: ${at}, the compact bar there, the button of the languages (y ${shown.top}–${shown.bottom}) is not within the bar's brown (0–${+brown[0].toFixed(1)} px at least)`);
    if (overlap(shown, barPlate)) failForm('barplate', `${where}: ${at}, the compact bar there, the button of the languages (${boxText(shown)}) covers the bar's plate (${boxText(barPlate)})`);
    if (overlap(shown, words)) failForm('words', `${where}: ${at}, the compact bar there, the button of the languages (${boxText(shown)}) covers the bar's words (${boxText(words)}): the bar keeps no room for it`);
    else if (!rows && shown.left - words.right < BAR_CLEAR - 0.01) failForm('wordsnear', `${where}: ${at}, the compact bar there, the button of the languages (${boxText(shown)}) is ${+(shown.left - words.right).toFixed(1)} px off the bar's words (${boxText(words)}), expected ${BAR_CLEAR} px at least`);
    // Nothing but its margin and its row places the plate, nor the words: or where they show cannot be computed.
    for (const [name, selector, own] of [['plate', '.shell-compact .shell-home', { ...v.platePlaced, 'justify-content': /^(normal|start|flex-start|left)$/.test(v.justify ?? 'normal') ? null : v.justify }], ['words', '.shell-compact .shell-words', v.wordsPlaced]]) {
      const placed = Object.entries(own).filter(([p, value]) => value !== null && !(p === 'position' ? value === 'static' || (name === 'words' && value === 'relative') : p === 'order' && name === 'words' ? Number(value) >= 0 : /^(none|auto|0(px)?|1)$/.test(value)));
      if (placed.length) failForm(`placed-${name}`, `${where}: ${at} the compact bar's ${name} ${name === 'plate' ? 'is' : 'are'} placed by ${placed.map(([p, value]) => `${p}: ${value}`).join(', ')} (\`${selector}\`${name === 'plate' ? ', or its row `.shell-compact-inner`' : ''}): expected by its margin alone, or where it shows cannot be computed`);
    }
    // The plate as it shows: in its place in either version, with no jump from a window to the next.
    const [across, down] = [plateWidth / PLATE_CLEAR.across, plateHeight / PLATE_CLEAR.down];
    const drawn = { left: barPlate.left + PLATE_CLEAR.left * across, right: barPlate.right - PLATE_CLEAR.right * across, top: barPlate.top + PLATE_CLEAR.top * down, bottom: barPlate.bottom - PLATE_CLEAR.bottom * down };
    if (barBefore?.width === width - 1 && barBefore.wide === wide) {
      for (const [name, was, now] of [['plate is', barBefore.drawn, drawn], ...(wide && barBefore.words && !rows ? [['words are', barBefore.words, words]] : [])]) {
        const moved = Math.max(...['left', 'right'].map((side) => Math.abs(now[side] - was[side])));
        if (moved > 1.01) failForm(`barjump ${name}`, `${where}: ${at} the compact bar's ${name} ${+moved.toFixed(1)} px from ${name === 'plate is' ? 'its' : 'their'} place at ${width - 1} px (${boxText(was)}, then ${boxText(now)}): expected no jump, 1 px at most`);
      }
    }
    barBefore = { width, wide, drawn, words: rows ? null : words };
    // From FULL_FROM px, the plate as far from its edge as the button from its own, the words in the middle of what the two leave (ticket #213).
    if (wide) {
      const [plateEdge, buttonEdge] = [drawn.left, page - shown.right];
      if (Math.abs(plateEdge - buttonEdge) > PLATE_SLACK + 0.01) failForm('baredges', `${where}: ${at} the compact bar's plate as it shows is ${+plateEdge.toFixed(1)} px from the page's left edge, its button of the languages ${+buttonEdge.toFixed(1)} px from the right one: expected as far, ${PLATE_SLACK} px either way, at every width from ${FULL_FROM} px`);
      const aside = (words.left + words.right - drawn.right - shown.left) / 2;
      if (!rows && Math.abs(aside) > BAR_SLACK + 0.01) failForm('baraxis', `${where}: ${at} the middle of the compact bar's words is ${+Math.abs(aside).toFixed(1)} px ${aside < 0 ? 'left' : 'right'} of the middle of what the plate as it shows and the button of the languages leave, expected on it, ${BAR_SLACK} px either way, at every width from ${FULL_FROM} px: between the two, not in the middle of the page`);
    }
    // Under it, centred (ticket #184).
    if (!wide) {
      if (Math.abs(drawn.top - BAR_PLATE_NARROW.top) > PLATE_SLACK) failForm('bartop', `${where}: ${at} the compact bar's plate shows from ${+drawn.top.toFixed(1)} px down, expected ${BAR_PLATE_NARROW.top} px, ${PLATE_SLACK} px either way, under ${FULL_FROM} px`);
      if (page >= BAR_PLATE_NARROW.centredFrom) {
        const aside = (drawn.left + drawn.right - page) / 2;
        if (Math.abs(aside) > PLATE_SLACK) failForm('barcentred', `${where}: ${at} the compact bar's plate as it shows (${boxText(drawn)}) is ${+Math.abs(aside).toFixed(1)} px ${aside < 0 ? 'left' : 'right'} of the middle of the page, expected centred on it, ${PLATE_SLACK} px either way, from ${BAR_PLATE_NARROW.centredFrom} px of page`);
      } else {
        const gap = shown.left - drawn.right;
        if (Math.abs(gap - PLATE_GAP) > PLATE_SLACK) failForm('bargap', `${where}: ${at} the compact bar's plate as it shows (${boxText(drawn)}) is ${+gap.toFixed(1)} px from the button of the languages (${boxText(shown)}), expected ${PLATE_GAP} px, ${PLATE_SLACK} px either way, on a page under ${BAR_PLATE_NARROW.centredFrom} px`);
      }
      if (drawn.left < 0 || drawn.right > page) failForm('barout', `${where}: ${at} the compact bar's plate as it shows (${boxText(drawn)}) goes out of the page`);
    }
    // Its height with its bands: one from FULL_FROM px; under it one by the lines of its motto, the French one's higher.
    const bands = BAR_BANDS.reduce((sum, [, h]) => sum + h, 0);
    const bars = (wide ? [1] : [1, 2]).map((n) => brown[n - 1] + bands);
    bars.forEach((height, i) => {
      const want = barTall(wide, i + 1);
      if (Math.abs(height - want) > 0.01) failForm(`bartall ${i}`, `${where}: ${at} the compact bar is ${+height.toFixed(1)} px high with its bands${wide ? '' : i ? ', its motto on two lines, the French' : ', its motto on one line'}, expected ${want} px${i ? ': as much more as its second line' : `: ${want - bands} px of brown, then its bands`}`);
    });
    // What lies under the bar does not go with the page's width: read on the windows alone.
    if (barred) continue;
    // The bar's height the CSS declares (its script writes the measured one over it): the bar's.
    const [barHeight] = bars;
    if (v.barVar !== null) {
      const declared = lengthOf(v.barVar, width, 0);
      if (declared === null || Math.abs(declared - barHeight) > 0.01) fail('barvar', width, `${where}: ${at} the bar's height the CSS declares (\`${STICK_ROOT}\` ${BAR_HEIGHT}) is ${JSON.stringify(v.barVar)}, the bar is ${+barHeight.toFixed(1)} px high: the band of the filing tabs would leave a gap under it or slide under it`);
    }
    // On every band a product page may have (ticket #111: the band of every page, and the band of n
    // folders behind where its root sets its own height): the band, the anchors, the sheet's band.
    // And, under FULL_FROM px, with the bar on two lines of motto: its height measured, which the script writes.
    // In each window the media queries tell apart by their height, from the highest down (ticket #194).
    // A window that meets the rules of a higher one reads as it does, and less must stick in it.
    const met = new Set();
    const windows = heights.filter((h) => {
      high = h;
      const signature = signatureOf(width);
      return met.has(signature) ? false : met.add(signature);
    });
    for (const tall of windows) for (const [barHeight, measured] of bars.map((h, i) => [h, i ? h : null])) for (const pile of banded ? piles : [null]) {
      high = tall;
      const p = valuesAt(width, pile, measured);
      const here = tall === heights[0] ? at : `${at} in a window ${tall} px high`;
      const failHere = (kind, text) => {
        if (!heights.some((h) => h > tall && failing.get(`${kind}|${h}`)?.widths.includes(width))) fail(`${kind}|${tall}`, width, text);
      };
      // What must stick there; what does not lies in the flow where it would if it did.
      const must = tall >= (width >= SHEET_STICKS_FROM ? STICKS_AT.wide : STICKS_AT.narrow);
      const rests = (position, top) => position === 'relative' && [null, 'auto', '0', '0px'].includes(top);
      const on = `${measured === null ? '' : `, the bar measured with its motto on two lines (${BAR_HEIGHT} ${+measured.toFixed(1)}px),`}${pile === null ? '' : ` on the band of ${pile} folder(s) behind (\`${FILE_BAND_PILE_ROOT(pile)}\`)`}`;
      const key = (kind) => `${kind}${pile === null ? '' : ` ${pile}`}${measured === null ? '' : ' measured'}`;
      const bandRoot = pile !== null && pileValueAt(pile, FILE_BAND_HEIGHT, width) !== null ? FILE_BAND_PILE_ROOT(pile) : FILE_BAND_ROOT;
      const padding = lengthOf(p.anchor, width, 0);
      // The band of the filing tabs: sticky right under the bar, its height the one the anchors count.
      let band = 0;
      if (banded) {
        band = lengthOf(p.bandVar, width, 0);
        const height = lengthOf(p.bandHeight, width, 0);
        const top = lengthOf(p.bandTop, width, 0);
        if (band === null || height === null || Math.abs(height - band) > 0.01) failHere(key('bandheight'), `${where}: ${here}${on} the band of the filing tabs (\`${FILE_BAND}\` height) is ${JSON.stringify(p.bandHeight)}, the height the anchors count (\`${bandRoot}\` ${FILE_BAND_HEIGHT}) ${JSON.stringify(p.bandVar)}: expected one length, the same`);
        if (p.bandPosition !== 'sticky' && must) failHere(key('bandsticky'), `${where}: ${here}${on} the band of the filing tabs (\`${FILE_BAND}\` position) is ${JSON.stringify(p.bandPosition)}, expected sticky: it stays under the bar to the bottom of the block shown`);
        else if (p.bandPosition !== 'sticky') {
          if (!rests(p.bandPosition, p.bandTop)) failHere(key('bandrests'), `${where}: ${here}${on} the band of the filing tabs (\`${FILE_BAND}\`), which does not stick there, has the position ${JSON.stringify(p.bandPosition)} and the top ${JSON.stringify(p.bandTop)}: expected relative, with no top — its drawing is laid against it, and it lies in the page where it would if it stuck`);
        } else if (top === null || Math.abs(top - barHeight) > 0.01) failHere(key('bandtop'), `${where}: ${here}${on} the band of the filing tabs sticks at ${top === null ? JSON.stringify(p.bandTop) : `${+top.toFixed(2)} px`} (\`${FILE_BAND}\` top), the bar is ${+barHeight.toFixed(1)} px high: expected right under it, no gap, no overlap`);
        band ??= 0;
      }
      if (padding === null || padding < barHeight + band) {
        failHere(key('anchor'), `${where}: ${here}${on} a product page's sections would land behind the bar${banded ? ' and the band of the filing tabs' : ''}: \`html:has(.shell-stick)\` scroll-padding-top is ${padding === null ? 'not set' : `${+padding.toFixed(2)} px`}, the bar ${+barHeight.toFixed(1)} px high at least${banded ? `, the band ${band} px` : ''}`);
      }
      // The sheet's band (ticket #104): stuck from SHEET_STICKS_FROM px up, right where it lies when the
      // band of the tabs sticks — the bar, the band, the folder's gap over the sheet —, so that the two
      // stick at once; the anchors in the sheet's body land under it, its height counted — the CSS's
      // value at least its smallest (one line of title, the reference on a line of its own), and the
      // height measured whatever it is.
      if (sheeted) {
        const gap = lengthOf(p.folderPad.top ?? null, width, 0);
        const sticky = p.sheetPosition === 'sticky';
        if (width >= SHEET_STICKS_FROM && must && !sticky) failHere(key('sheetsticky'), `${where}: ${here}${on} the sheet's band (\`${SHEET_BAND}\` position) is ${JSON.stringify(p.sheetPosition)}, expected sticky from ${SHEET_STICKS_FROM} px: it stays under the band of the filing tabs to the bottom of the sheet`);
        else if (!sticky && !rests(p.sheetPosition, p.sheetTop)) failHere(key('sheetrests'), `${where}: ${here}${on} the sheet's band (\`${SHEET_BAND}\`), which does not stick there, has the position ${JSON.stringify(p.sheetPosition)} and the top ${JSON.stringify(p.sheetTop)}: expected relative, with no top — it lies in its sheet where it would if it stuck`);
        if (sticky) {
          const top = lengthOf(p.sheetTop, width, 0);
          if (gap === null) failHere(key('sheetgap'), `${where}: ${here}${on} the folder's padding-top (\`${FOLDER}\`) is ${JSON.stringify(p.folderPad.top ?? null)}, which cannot be read as a length: where the sheet's band lies under the band of the tabs is not known`);
          else if (top === null || Math.abs(top - (barHeight + band + gap)) > 0.01) failHere(key('sheettop'), `${where}: ${here}${on} the sheet's band sticks at ${top === null ? JSON.stringify(p.sheetTop) : `${+top.toFixed(2)} px`} (\`${SHEET_BAND}\` top), where it lies when the band of the tabs sticks is ${+(barHeight + band + gap).toFixed(2)} px (the bar ${+barHeight.toFixed(1)} px, the band ${band} px, the folder's gap ${gap} px): it would jump when they stick`);
          const [padTop, padBottom] = ['top', 'bottom'].map((side) => lengthOf(p.sheetPad[side] ?? null, width, 0));
          const lineOf = ([size, height]) => {
            const fs = lengthOf(size, width, 0);
            if (fs === null || height === null) return null;
            return /^[\d.]+$/.test(height.trim()) ? fs * Number(height) : lengthOf(height, width, 0);
          };
          const [number, title, ref, name] = ['number', 'title', 'ref', 'name'].map((part) => lineOf(p.lines[part]));
          const rowGap = lengthOf(splitTop(p.sheetGap ?? '0', ' ')[0], width, 0);
          // The reference's line: its own, the name's in it (ticket #109) and the repository link's
          // (ticket #115), the tallest — the link's size and line-height the reference's unless it
          // writes its own, its padding counted when it is no inline box.
          const link = lineOf([p.lines.link[0] ?? p.lines.ref[0], p.lines.link[1] ?? p.lines.ref[1]]);
          const boxed = p.linkDisplay !== null && !/^(inline|contents|none)$/i.test(p.linkDisplay.trim());
          const linkPad = boxed ? ['top', 'bottom'].map((side) => lengthOf(p.linkPad[side] ?? '0', width, 0)) : [0, 0];
          const linkLine = link === null || linkPad.some((x) => x === null) ? null : link + linkPad[0] + linkPad[1];
          const refLine = ref === null || name === null || linkLine === null ? null : Math.max(ref, name, linkLine);
          const smallest = [padTop, padBottom, number, title, refLine, rowGap].some((x) => x === null) ? null : padTop + padBottom + Math.max(number, title) + rowGap + refLine;
          const declared = lengthOf(p.sheetVar, width, 0);
          if (smallest === null) failHere(key('sheetread'), `${where}: ${here}${on} the smallest height of the sheet's band cannot be read from its CSS (\`${SHEET_BAND_PARTS.band}\` padding and gap, the font-size and line-height of \`${SHEET_BAND_PARTS.number}\`, \`${SHEET_BAND_PARTS.title}\`, \`${SHEET_BAND_PARTS.ref}\`, \`${SHEET_BAND_PARTS.name}\`, \`${SHEET_BAND_PARTS.link}\`)`);
          else if (declared === null || declared < smallest - 0.01) failHere(key('sheetvar'), `${where}: ${here}${on} the height of the sheet's band the CSS declares (\`${FILE_BAND_ROOT}\` ${SHEET_BAND_HEIGHT}) is ${JSON.stringify(p.sheetVar)}, under the ${+smallest.toFixed(2)} px of the band with one line of title and its reference on a line of its own: without JavaScript an anchor would land under it`);
          if (declared !== null && gap !== null) {
            for (const measured of [declared, declared + 100]) {
              const margin = p.sheetMargin === null ? null : lengthAt(resolve(p.sheetMargin, { ...p.propsAt, [SHEET_BAND_HEIGHT]: `${measured}px` }), width, 0);
              if (margin === null || margin < gap + measured - 0.01) {
                failHere(key('sheetanchor'), `${where}: ${here}${on} an anchor in the sheet's body would land behind the sheet's band stuck: its scroll margin (\`${SHEET_ANCHORS}\` scroll-margin-top) is ${margin === null ? JSON.stringify(p.sheetMargin) : `${+margin.toFixed(2)} px`} with the sheet's band ${measured} px high (${SHEET_BAND_HEIGHT}), expected the folder's gap (${gap} px) and the band's height at least`);
                break;
              }
            }
          }
        }
      }
    }
    high = null;
  }
  for (const { text, widths } of failing.values()) problems.push(widths.length > 1 ? `${text} — and so at ${spans(widths)} px` : text);
  return problems;
}

/** Widths, as their runs: `320–859, 1000`. */
export function spans(widths) {
  const out = [];
  for (const w of widths) {
    const last = out[out.length - 1];
    if (last && w === last[1] + 1) last[1] = w;
    else out.push([w, w]);
  }
  return out.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');
}

// --- The paper (ticket #116) -------------------------------------------------------------------------

/**
 * The page's paper as one sheet (THE PAPER of src/layouts/V2Layout.astro, ticket #116): the first
 * layer of each place that shows it — the page's ground, the band of a product page's filing tabs, the
 * paper outside its folder's corners —, and the copy over its seams in each (src/pages/[slug]/index.astro,
 * THE BAND'S COPY OF THE PAPER), as the CSS names them.
 */
export const PAPER_FIRST = Object.freeze({ page: 'html', band: '.file-band', corners: '.file-band::after' });
export const PAPER_COPY = Object.freeze({ page: 'body::before', layer: '.file-band-paper', band: '.file-band-paper::before', corners: '.file-band-paper::after' });
/** The custom properties of the tile's size, which the layout reads at its source and writes on the root. */
export const PAPER_TILE = Object.freeze({ width: '--paper-tile-w', height: '--paper-tile-h' });
/** The column of a product page, the band's width and place in the window (src/pages/[slug]/index.astro). */
export const FILE_COLUMN = '.file';
/** A classic scrollbar, px: `100vw` counts it, the window's grid does not. */
export const SCROLLBAR = 17;
/** The widths of the window the band's columns are computed at. */
export const PAPER_WIDTHS = Array.from({ length: 2560 - 320 + 1 }, (_, i) => 320 + i);
/** What would blur or blend a layer of the paper. */
const PAPER_BLENDS = ['filter', '-webkit-filter', 'backdrop-filter', '-webkit-backdrop-filter', 'mix-blend-mode', 'background-blend-mode'];
/** The mask's compositing operators (the prefixed ones by their standard names), as (layer, what lies under it) → alpha. */
const MASK_OPS = {
  add: (a, b) => a + b * (1 - a),
  intersect: (a, b) => a * b,
  subtract: (a, b) => a * (1 - b),
  exclude: (a, b) => a * (1 - b) + b * (1 - a),
};
const WEBKIT_OPS = { 'source-over': 'add', 'source-in': 'intersect', 'source-out': 'subtract', xor: 'exclude' };
/** The directions of a linear gradient that run along an axis: [axis, reversed]. */
const AXES = { 'to right': ['x', false], '90deg': ['x', false], '.25turn': ['x', false], '0.25turn': ['x', false], 'to left': ['x', true], '270deg': ['x', true], '-90deg': ['x', true], 'to bottom': ['y', false], '180deg': ['y', false], '.5turn': ['y', false], '0.5turn': ['y', false], 'to top': ['y', true], '0deg': ['y', true], '0': ['y', true], '360deg': ['y', true] };

/** The alpha of a colour of a mask's gradient (`transparent` 0), null when unreadable. */
function maskColourAlpha(text) {
  const t = String(text).trim().toLowerCase();
  if (t === 'transparent') return 0;
  const c = parseColour(t);
  return c ? c.a : null;
}

/** A linear gradient along an axis — { axis, reversed, stops: [{ alpha, at }] }, `at` a length or a percentage, null where unwritten —, null when it is anything else. */
export function axisGradient(image) {
  const m = String(image).trim().match(/^linear-gradient\(([\s\S]*)\)$/i);
  if (!m) return null;
  const args = splitTop(m[1], ',').map((a) => a.trim());
  let [axis, reversed] = ['y', false];
  const dir = args[0].toLowerCase().replace(/\s+/g, ' ');
  if (AXES[dir]) {
    [axis, reversed] = AXES[dir];
    args.shift();
  } else if (/^(to |[-+.\d]+(deg|turn|rad|grad)$)/.test(dir)) return null;
  const stops = [];
  for (const arg of args) {
    const [colour, ...at] = splitTop(arg, ' ');
    const alpha = maskColourAlpha(colour);
    if (alpha === null || at.length > 2) return null;
    if (!at.length) stops.push({ alpha, at: null });
    for (const a of at) stops.push({ alpha, at: a });
  }
  return stops.length >= 2 ? { axis, reversed, stops } : null;
}

/** The stops of a gradient `g` laid along a line of `length` px (CSS's fix-up of their places): [{ alpha, at }] in px, null when a place cannot be read. */
function stopsAlong(g, length) {
  const pos = g.stops.map((s) => (s.at === null ? null : lengthAt(s.at, 0, length)));
  if (g.stops.some((s, k) => s.at !== null && pos[k] === null)) return null;
  if (pos[0] === null) pos[0] = 0;
  if (pos[pos.length - 1] === null) pos[pos.length - 1] = length;
  let most = pos[0];
  for (let k = 1; k < pos.length; k++) if (pos[k] !== null) pos[k] = most = Math.max(most, pos[k]);
  for (let k = 1; k < pos.length; k++) {
    if (pos[k] !== null) continue;
    let j = k;
    while (pos[j] === null) j++;
    for (let n = k; n < j; n++) pos[n] = pos[k - 1] + ((pos[j] - pos[k - 1]) * (n - k + 1)) / (j - k + 1);
  }
  return g.stops.map((s, k) => ({ alpha: s.alpha, at: pos[k] }));
}

/** The alpha of laid stops at `t` px along their line. */
function alphaAlong(stops, t) {
  if (t <= stops[0].at) return stops[0].alpha;
  for (let k = 0; k < stops.length - 1; k++) {
    if (t > stops[k + 1].at) continue;
    if (stops[k + 1].at - stops[k].at < 1e-9) return stops[k + 1].alpha;
    return stops[k].alpha + ((stops[k + 1].alpha - stops[k].alpha) * (t - stops[k].at)) / (stops[k + 1].at - stops[k].at);
  }
  return stops[stops.length - 1].alpha;
}

/** A position's two components, x then y, from its one or two values (keywords or lengths); null for a form with offsets from an edge. */
function positionPair(value) {
  const t = splitTop(String(value).trim(), ' ').filter(Boolean);
  if (t.length === 1) return /^(top|bottom)$/i.test(t[0]) ? ['center', t[0]] : [t[0], 'center'];
  if (t.length !== 2) return null;
  return /^(top|bottom)$/i.test(t[0]) || /^(left|right)$/i.test(t[1]) ? [t[1], t[0]] : t;
}

/** A position, evened out for comparing: each component a keyword's percentage, `0` for every zero. */
function positionSaid(value) {
  const pair = positionPair(value);
  if (!pair) return String(value).replace(/\s+/g, ' ').trim().toLowerCase();
  const KEY = { left: '0', top: '0', center: '50%', right: '100%', bottom: '100%' };
  return pair.map((c) => KEY[c.toLowerCase()] ?? (/^[-+]?0*\.?0+(px|%)?$/.test(c) ? '0' : c.toLowerCase())).join(' ');
}

/** A size, evened out for comparing: `auto` for an unwritten one or `auto auto`. */
const sizeSaid = (value) => (value === null || /^auto(\s+auto)?$/i.test(value.trim()) ? 'auto' : value.replace(/\s+/g, ' ').trim().toLowerCase());

/** The `index`th value of a list of layers, repeated as CSS repeats it. */
const layerOf = (list, index, fallback) => {
  const values = list === null ? [] : splitTop(list, ',').map((x) => x.trim());
  return values.length ? values[index % values.length] : fallback;
};

/** The layers of a mask from resolved declarations — `-webkit-` read too when `prefix` — : [{ image, size, position, repeat, composite }], top first. */
function maskLayersOf(val, prefix = '') {
  const image = val([`${prefix}mask-image`]);
  const images = image === null || /^none$/i.test(image) ? [] : splitTop(image, ',').map((x) => x.trim());
  const composite = val([`${prefix}mask-composite`]);
  const composites = composite === null ? null : splitTop(composite, ',').map((x) => x.trim().toLowerCase()).map((x) => WEBKIT_OPS[x] ?? x).join(', ');
  return images.map((img, k) => ({
    image: img,
    size: layerOf(val([`${prefix}mask-size`]), k, 'auto'),
    position: positionSaid(layerOf(val([`${prefix}mask-position`]), k, '0% 0%')),
    repeat: layerOf(val([`${prefix}mask-repeat`]), k, 'repeat'),
    composite: layerOf(composites, k, 'add'),
  }));
}

/**
 * A mask laid on a box { w, h } px, the window `vw` px wide (its `vw` units): its alpha at a point
 * (x, y) of the box, its layers — each a linear gradient along an axis (axisGradient) — composited
 * bottom up; null when a layer cannot be read.
 * @returns {((x: number, y: number) => number) | null}
 */
export function maskOn(layers, box, vw) {
  const laid = [];
  const KEY = { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 };
  const REPEATS = { repeat: ['repeat', 'repeat'], 'repeat-x': ['repeat', 'no-repeat'], 'repeat-y': ['no-repeat', 'repeat'], 'no-repeat': ['no-repeat', 'no-repeat'] };
  for (const layer of layers) {
    const g = axisGradient(layer.image);
    const [sx, sy = 'auto'] = splitTop(layer.size, ' ');
    const w = /^auto$/i.test(sx) ? box.w : lengthAt(sx, vw, box.w);
    const h = /^auto$/i.test(sy) ? box.h : lengthAt(sy, vw, box.h);
    const pair = positionPair(layer.position);
    const op = MASK_OPS[layer.composite];
    const rep = REPEATS[layer.repeat.toLowerCase()] ?? splitTop(layer.repeat.toLowerCase(), ' ');
    if (!g || w === null || h === null || !(w > 0) || !(h > 0) || !pair || !op || rep.length !== 2 || rep.some((r) => !/^(repeat|no-repeat)$/.test(r))) return null;
    const offset = (c, free) => (KEY[c.toLowerCase()] !== undefined ? KEY[c.toLowerCase()] * free : lengthAt(c, vw, free));
    const [ox, oy] = [offset(pair[0], box.w - w), offset(pair[1], box.h - h)];
    const stops = stopsAlong(g, g.axis === 'x' ? w : h);
    if (ox === null || oy === null || stops === null) return null;
    laid.push({ g, w, h, ox, oy, rep, op, stops });
  }
  const along = (p, o, size, repeats) => (repeats === 'repeat' ? (((p - o) % size) + size) % size : p - o >= 0 && p - o < size ? p - o : null);
  return (x, y) => {
    let acc = null;
    for (let k = laid.length - 1; k >= 0; k--) {
      const l = laid[k];
      const [u, v] = [along(x, l.ox, l.w, l.rep[0]), along(y, l.oy, l.h, l.rep[1])];
      const t = l.g.axis === 'x' ? u : v;
      const a = u === null || v === null ? 0 : alphaAlong(l.stops, l.g.reversed ? (l.g.axis === 'x' ? l.w : l.h) - t : t);
      acc = acc === null ? a : l.op(a, acc);
    }
    return acc ?? 1;
  };
}

/** The four sides of a box's place, from declarations in the cascade's order (`inset`, `top`, `right`, `bottom`, `left`), as written; null where unwritten. */
function insetOf(decls) {
  const out = { top: null, right: null, bottom: null, left: null };
  for (const { property, value } of decls) {
    if (property === 'inset') {
      const t = splitTop(value, ' ');
      [out.top, out.right, out.bottom, out.left] = [t[0], t[1] ?? t[0], t[2] ?? t[0], t[3] ?? t[1] ?? t[0]];
    } else if (property in out) out[property] = value;
  }
  return out;
}

/**
 * The problems of the page's paper in the CSS a page is served with (THE PAPER of
 * src/layouts/V2Layout.astro, ticket #116), read on the rules naming exactly each selector (scope
 * aside), outside any at-rule — and no rule, in any state or at-rule, laying the first layer otherwise:
 *   - THE TILE: the root declares its size (PAPER_TILE), which is `tile`, the source's as served;
 *   - ONE GRID (C1): each first layer (PAPER_FIRST: the page's ground, and on a product page the band
 *     and the paper outside its corners) is the paper alone, in longhands, `fixed` to the window, at
 *     the page's size and position;
 *   - THE COPY (C2): each copy (PAPER_COPY: the page's `body::before`, and on a product page the
 *     band's first child's ::before and ::after) is the paper alone, on no colour, `fixed`, at the
 *     page's size, half a tile off on both axes (written from PAPER_TILE, never by hand), nothing
 *     blurring or blending it, masked — the page's mask, over a window of three tiles: full on every
 *     seam of the first layer, nothing on the copy's, but within the reach of the fade around a
 *     crossing (where the two cannot both hold), that reach under a quarter of a tile; the band's, at
 *     every width of PAPER_WIDTHS, with and without a classic scrollbar (SCROLLBAR) in `100vw`: full
 *     on the first layer's columns crossing the band as `.file` places it, nothing on the copy's —
 *     and, stuck, the band (the tallest bar, its tallest height, its corners) above the first row
 *     seam of the copy, so that no row seam of either layer passes under it; the corners' copy the
 *     band's columns intersected with the corners' own mask, as `.file-band::after` lays it;
 *   - NOTHING OVER THE CONTENT (C3): each copy under everything (a negative z-index, the page's fixed
 *     over the window, the band's under its slices and over its corners' paper), catching no pointer.
 * What cannot be read is said, never passed.
 * @param {string} css every stylesheet of the page, concatenated, its own <style> with them
 * @param {string} where the page, for the messages
 * @param {{ width: number, height: number }} tile the paper tile's size, px, read at its source (src/lib/shell-textures.mjs, servedSize)
 * @returns {string[]}
 */
export function paperProblems(css, where, tile) {
  const problems = [];
  const say = (text) => problems.push(`${where}: ${text}`);
  const rules = cssRules(css);
  const props = customProperties(rules);
  const named = (selector) => rules.filter((r) => r.selectors.some((s) => bare(s) === selector));
  const declsOf = (selector) => named(selector).filter((r) => !r.at.length).flatMap((r) => r.declarations);
  const rawOf = (decls, properties) => decls.filter((d) => properties.includes(d.property)).pop()?.value ?? null;
  const valOf = (decls, properties) => {
    const v = rawOf(decls, properties);
    return v === null ? null : resolve(v, props);
  };
  const isPaper = (v) => v !== null && /^url\(\s*(['"]?)\/texture\/papier-creme\.webp\1\s*\)$/i.test(v.trim());
  const [W, H] = [tile.width, tile.height];
  const px = (v) => (v === null ? null : lengthAt(v, 0));

  // The tile's size, as the page declares it.
  const declared = [PAPER_TILE.width, PAPER_TILE.height].map((p) => (props[p] === undefined ? null : px(resolve(props[p], props))));
  if (declared[0] === null || declared[1] === null || Math.abs(declared[0] - W) > 0.01 || Math.abs(declared[1] - H) > 0.01) {
    say(`the paper's tile is declared ${JSON.stringify(props[PAPER_TILE.width] ?? null)} × ${JSON.stringify(props[PAPER_TILE.height] ?? null)} on the root (${PAPER_TILE.width}, ${PAPER_TILE.height}), its source is ${W} × ${H} px: the period of the copy and of its mask is the tile's, read at its source by src/layouts/V2Layout.astro, never written by hand`);
  }
  const productPage = named(PAPER_FIRST.band).length > 0;
  const LABEL = {
    page: "the page's ground",
    band: 'the band of the filing tabs',
    corners: "the paper outside the folder's corners",
  };

  // ONE GRID: each first layer.
  const pageDecls = declsOf(PAPER_FIRST.page);
  const ref = { size: sizeSaid(valOf(pageDecls, ['background-size'])), position: positionSaid(valOf(pageDecls, ['background-position']) ?? '0% 0%') };
  const TOUCHES = {
    page: (s) => /^(html|:root)(?![-\w])/.test(s) && !/::/.test(s),
    band: (s) => /\.file-band(?![-\w])/.test(s) && !/::/.test(s),
    corners: (s) => /\.file-band(?![-\w])[^\s>+~]*::after$/.test(s),
  };
  const subjectBare = (sel) => subjectOf(sel.replace(/\((?:[^()]|\([^()]*\))*\)/g, '()'));
  const firsts = Object.entries(PAPER_FIRST).filter(([what]) => what === 'page' || productPage);
  for (const [what, selector] of firsts) {
    const label = `${LABEL[what]} (\`${selector}\`)`;
    const decls = declsOf(selector);
    if (!decls.length) {
      say(`${label} is styled by no rule: its paper cannot be read`);
      continue;
    }
    const image = valOf(decls, ['background-image']);
    if (!isPaper(image)) say(`${label} lays ${JSON.stringify(image)} (background-image), expected the paper alone, url(${SHELL_TEXTURES.paper})`);
    const attachment = valOf(decls, ['background-attachment']);
    if (attachment !== 'fixed') say(`${label} lays its paper ${attachment ?? 'scroll'} (background-attachment), expected fixed: on the window's grid, the page's — laid from its own box, its seams fall elsewhere than the page's and its edge shows`);
    const size = sizeSaid(valOf(decls, ['background-size']));
    if (size !== ref.size) say(`${label} lays its paper at the size ${size}, the page's ground at ${ref.size}: one grid, one size`);
    const position = positionSaid(valOf(decls, ['background-position']) ?? '0% 0%');
    if (position !== ref.position) say(`${label} lays its paper at ${position}, the page's ground at ${ref.position}: one grid, one place`);
    // No other rule — a state, an at-rule — lays it otherwise.
    for (const r of rules) {
      if (!r.selectors.some((sel) => TOUCHES[what](subjectBare(sel)))) continue;
      const exact = !r.at.length && r.selectors.some((sel) => bare(sel) === selector);
      const said = `\`${r.selectors.map((s) => bare(s)).join(', ')}\`${r.at.length ? ` (${r.at.join(' ')})` : ''}`;
      for (const d of r.declarations) {
        const v = resolve(d.value, props);
        if (d.property === 'background' && /url\(/i.test(v)) say(`${said} writes the paper with the \`background\` shorthand (${d.value}): its layers are written in longhands, background-color and background-image`);
        else if (d.property === 'background' && !exact) say(`${said} resets ${LABEL[what]} with the \`background\` shorthand (${d.value}): its paper laid in scroll, off the page's grid`);
        else if (/^background-position-[xy]$/.test(d.property)) say(`${said} lays ${LABEL[what]} with ${d.property} (${d.value}): written as background-position, or it cannot be read`);
        else if (exact) continue;
        else if (d.property === 'background-attachment' && v !== 'fixed') say(`${said} lays ${LABEL[what]} ${v}: expected fixed, on the window's grid`);
        else if (d.property === 'background-size' && sizeSaid(v) !== ref.size) say(`${said} lays ${LABEL[what]} at the size ${v}, the page's ground at ${ref.size}`);
        else if (d.property === 'background-position' && positionSaid(v) !== ref.position) say(`${said} lays ${LABEL[what]} at ${v}, the page's ground at ${ref.position}`);
        else if (d.property === 'background-image' && !isPaper(v) && !/^none$/i.test(v)) say(`${said} lays ${LABEL[what]} with ${v}, expected the paper alone`);
      }
    }
  }

  // THE COPY: each one, its layer, its mask.
  const half = { x: W / 2, y: H / 2 };
  const copyLayer = (what, selector, parents) => {
    const label = `the copy of the paper over the seams of ${LABEL[what]} (\`${selector}\`)`;
    const decls = declsOf(selector);
    const content = rawOf(decls, ['content']);
    if (!decls.length || content === null || /^(none|normal)$/i.test(content)) {
      say(`${label} is drawn by no rule with a content: the seams of the tile show, a straight line every ${W} px across and every ${H} px down`);
      return null;
    }
    const val = (properties) => valOf(decls, properties);
    for (const d of decls) if (d.property === 'background' || d.property === 'mask' || d.property === '-webkit-mask') say(`${label} is written with the \`${d.property}\` shorthand (${d.value}): its layers are written in longhands, or they cannot be read`);
    if (!isPaper(val(['background-image']))) say(`${label} lays ${JSON.stringify(val(['background-image']))} (background-image), expected the paper alone, url(${SHELL_TEXTURES.paper}): the same tile`);
    const colour = val(['background-color']);
    if (colour !== null && maskColourAlpha(colour) !== 0) say(`${label} lies on ${colour}: expected no colour, the copy alone over the first layer`);
    if (val(['background-attachment']) !== 'fixed') say(`${label} lays its paper ${val(['background-attachment']) ?? 'scroll'} (background-attachment), expected fixed: on the window's grid, the page's`);
    if (sizeSaid(val(['background-size'])) !== ref.size) say(`${label} lays its paper at the size ${sizeSaid(val(['background-size']))}, the page's ground at ${ref.size}: the same tile`);
    const rawPosition = rawOf(decls, ['background-position']);
    const pair = positionPair(val(['background-position']) ?? '0% 0%');
    const at = pair ? pair.map((c) => lengthAt(c, 0)) : [null, null];
    if (at[0] === null || at[1] === null || Math.abs(at[0] - half.x) > 0.01 || Math.abs(at[1] - half.y) > 0.01) {
      say(`${label} is laid at ${JSON.stringify(val(['background-position']) ?? '0% 0%')}, expected half a tile off on both axes (${half.x}px ${half.y}px, calc(var(${PAPER_TILE.width}) / 2) calc(var(${PAPER_TILE.height}) / 2)): where its seams lie in the middle of the first layer's tiles, and the first layer's in the middle of its own`);
    } else if (!rawPosition.includes(PAPER_TILE.width) || !rawPosition.includes(PAPER_TILE.height)) {
      say(`${label} is laid at ${rawPosition}, written by hand: expected half the tile's size as the root declares it (${PAPER_TILE.width}, ${PAPER_TILE.height}), read at its source`);
    }
    for (const sel of [selector, ...parents]) {
      const ds = declsOf(sel);
      for (const p of PAPER_BLENDS) {
        const v = valOf(ds, [p]);
        if (v !== null && !/^(none|normal|initial|unset|revert)$/i.test(v) && !splitTop(v, ',').every((x) => /^normal$/i.test(x.trim()))) say(`${label}${sel === selector ? '' : `, in \`${sel}\`,`} is given ${p}: ${v} — nothing blurs or blends the copy: the grain is the tile's`);
      }
      const opacity = valOf(ds, ['opacity']);
      if (opacity !== null && !(parseFloat(opacity) >= 1 || /^100%$/.test(opacity))) say(`${label}${sel === selector ? '' : `, in \`${sel}\`,`} has the opacity ${opacity}: the copy is the tile itself, where its mask shows it, never faded into the first layer`);
    }
    const layers = maskLayersOf(val);
    const webkit = maskLayersOf(val, '-webkit-');
    if (!layers.length) say(`${label} has no mask (mask-image): the copy covers the first layer, and its own seams show half a tile off`);
    else if (webkit.length && JSON.stringify(webkit) !== JSON.stringify(layers)) say(`${label} is masked by ${JSON.stringify(webkit.map((l) => Object.values(l).join(' ')))} with the prefix -webkit-, ${JSON.stringify(layers.map((l) => Object.values(l).join(' ')))} without: one mask, in every browser`);
    return { label, decls, val, layers };
  };
  const near = (a, b, d) => Math.abs(a - b) <= d;
  const seams = (from, to, period, offset) => {
    const out = [];
    for (let k = Math.ceil((from - offset) / period); offset + k * period <= to; k++) out.push(offset + k * period);
    return out;
  };

  // The page's copy: fixed over the window, under everything, its mask on the window's grid.
  const page = copyLayer('page', PAPER_COPY.page, []);
  if (page) {
    const { label, val, layers } = page;
    if (!/^fixed$/i.test(val(['position']) ?? '')) say(`${label} has the position ${JSON.stringify(val(['position']))}, expected fixed: over the window, its mask on the window's grid`);
    const sides = Object.values(insetOf(page.decls)).map((v) => (v === null ? null : resolve(v, props)));
    if (sides.some((v) => v === null || lengthAt(v, 1000, 1000) !== 0)) say(`${label} is laid at ${JSON.stringify(sides)} (top, right, bottom, left), expected 0 on every side: the whole window`);
    const z = val(['z-index']);
    if (z === null || !/^-\d+$/.test(z)) say(`${label} has the z-index ${JSON.stringify(z)}: expected a negative one, under every box of the page, over the root's ground`);
    if (val(['pointer-events']) !== 'none') say(`${label} catches the pointer (pointer-events ${JSON.stringify(val(['pointer-events']))}): expected none`);
    if (layers.length) {
      const big = { w: 3 * W, h: 3 * H };
      const boxes = [big, { w: 320, h: 568 }, { w: 1280, h: 800 }, { w: 2560, h: 1440 }].map((box) => ({ box, mask: maskOn(layers, box, box.w) }));
      const alpha = boxes[0].mask;
      if (boxes.some((b) => b.mask === null)) say(`${label} is masked by ${JSON.stringify(val(['mask-image']))}, which cannot be read: each layer a linear gradient along an axis, its size, its place and its repeat lengths`);
      else {
        // The reach of the fade around the first layer's seams, on the lines farthest from the other axis's.
        let [rx, ry] = [0, 0];
        for (let x = 0; x <= W; x += 0.25) if (alpha(x, H / 4) > 0.001) rx = Math.max(rx, Math.min(x, W - x) + 0.25);
        for (let y = 0; y <= H; y += 0.25) if (alpha(W / 4, y) > 0.001) ry = Math.max(ry, Math.min(y, H - y) + 0.25);
        if (rx >= W / 4 || ry >= H / 4) say(`${label} shows the copy ${rx} px across and ${ry} px down around the first layer's seams, a quarter of a tile (${W / 4} × ${H / 4} px) at least: on the copy's own seams`);
        else {
          const faults = new Map();
          const fault = (key, text) => faults.has(key) || faults.set(key, text);
          for (const { box, mask: a } of boxes) {
            const xs = seams(0, box.w, W, 0);
            const ys = seams(0, box.h, H, 0);
            const cxs = seams(0, box.w, W, half.x);
            const cys = seams(0, box.h, H, half.y);
            // The crossings, those just outside the box too: the fade reaches into it.
            const [xsNear, ysNear] = [seams(-W, box.w + W, W, 0), seams(-H, box.h + H, H, 0)];
            for (let t = 0; t <= Math.max(box.w, box.h); t += 2) {
              for (const x of xs) for (const s of [x - 0.5, x + 0.5]) if (t <= box.h && a(s, t) < 0.999) fault(`col ${x}`, `the first layer's seam at x ${x} px shows (the copy's mask ${+a(s, t).toFixed(3)} at y ${t} px), expected full on it`);
              for (const y of ys) for (const s of [y - 0.5, y + 0.5]) if (t <= box.w && a(t, s) < 0.999) fault(`row ${y}`, `the first layer's seam at y ${y} px shows (the copy's mask ${+a(t, s).toFixed(3)} at x ${t} px), expected full on it`);
              for (const x of cxs) for (const s of [x - 0.5, x + 0.5]) if (t <= box.h && !ysNear.some((y) => near(t, y, ry + 0.5)) && a(s, t) > 0.001) fault(`copy col ${x}`, `the copy's own seam at x ${x} px shows (its mask ${+a(s, t).toFixed(3)} at y ${t} px, out of the fade's reach of a crossing, ${ry} px), expected nothing on it`);
              for (const y of cys) for (const s of [y - 0.5, y + 0.5]) if (t <= box.w && !xsNear.some((x) => near(t, x, rx + 0.5)) && a(t, s) > 0.001) fault(`copy row ${y}`, `the copy's own seam at y ${y} px shows (its mask ${+a(t, s).toFixed(3)} at x ${t} px, out of the fade's reach of a crossing, ${rx} px), expected nothing on it`);
            }
          }
          for (const text of [...faults.values()].slice(0, 6)) say(`${label}: ${text}`);
        }
      }
    }
  }
  if (!productPage) return problems;

  // The band's copy: its first child, under its slices, over its corners' paper; the band's ::before
  // and ::after its copy of the band and of the corners.
  const layerLabel = `the band's copy of the paper (\`${PAPER_COPY.layer}\`)`;
  const layerDecls = declsOf(PAPER_COPY.layer);
  const lv = (properties) => valOf(layerDecls, properties);
  if (!/^absolute$/i.test(lv(['position']) ?? '')) say(`${layerLabel} has the position ${JSON.stringify(lv(['position']))}, expected absolute, over the band`);
  const lz = lv(['z-index']);
  if (lz === null || !/^-\d+$/.test(lz)) say(`${layerLabel} has the z-index ${JSON.stringify(lz)}: expected a negative one, over the band's ground, under its row of tabs and its edge`);
  else {
    const cz = valOf(declsOf(PAPER_FIRST.corners), ['z-index']);
    if (cz === null || !/^-?\d+$/.test(cz) || Number(cz) >= Number(lz)) say(`the paper outside the folder's corners (\`${PAPER_FIRST.corners}\`) has the z-index ${JSON.stringify(cz)}, ${layerLabel} ${lz}: expected under it — later in the band, at the same level, it covers the copy over the corners`);
    const sz = valOf(declsOf('.file-slice'), ['z-index']);
    if (sz !== null && /^-?\d+$/.test(sz) && Number(sz) < Number(lz)) say(`the slices of the pile (\`.file-slice\`) have the z-index ${sz}, ${layerLabel} ${lz}: the copy of the paper covers the folders behind`);
  }
  if (lv(['pointer-events']) !== 'none') say(`${layerLabel} catches the pointer (pointer-events ${JSON.stringify(lv(['pointer-events']))}): expected none, the tabs under the pointer`);
  for (const p of ['mask-image', '-webkit-mask-image', 'clip-path', '-webkit-clip-path']) if (lv([p]) !== null && !/^none$/i.test(lv([p]))) say(`${layerLabel} is given ${p}: it would cut its ::after, the copy under the corners, below its box`);

  const bandCopy = copyLayer('band', PAPER_COPY.band, [PAPER_COPY.layer]);
  const cornersCopy = copyLayer('corners', PAPER_COPY.corners, [PAPER_COPY.layer]);
  const bandDecls = declsOf(PAPER_FIRST.band);
  const cornersDecls = declsOf(PAPER_FIRST.corners);
  // The heights of the bar and of the band, wherever the CSS declares them (the root of a page with
  // the bar, of a page with the band, of a page of n folders behind, in their media queries).
  const lengths = (name) => rules.flatMap((r) => r.declarations.filter((d) => d.property === name).map((d) => lengthAt(resolve(d.value, props), 1000)));
  const bars = lengths(BAR_HEIGHT);
  const bands = lengths(FILE_BAND_HEIGHT);
  const bandHeight = px(valOf(bandDecls, ['height'])) ?? (bands.length && bands.every((v) => v !== null) ? Math.max(...bands) : null);
  if (bandCopy) {
    const { label, val, layers } = bandCopy;
    const sides = Object.values(insetOf(bandCopy.decls)).map((v) => (v === null ? null : resolve(v, props)));
    if (!/^absolute$/i.test(val(['position']) ?? '') || sides.some((v) => v === null || lengthAt(v, 1000, 1000) !== 0)) say(`${label} is laid ${JSON.stringify(val(['position']))} at ${JSON.stringify(sides)} (top, right, bottom, left): expected absolute, 0 on every side, the whole band`);
    // The band in the window: the column of the page, its padding.
    const column = declsOf(FILE_COLUMN);
    const maxWidth = valOf(column, ['max-width']);
    const padLeft = (() => {
      let v = null;
      for (const d of column) {
        const r = resolve(d.value, props);
        if (d.property === 'padding') {
          const t = splitTop(r, ' ');
          v = t[3] ?? t[1] ?? t[0];
        } else if (d.property === 'padding-left') v = r;
        else if (d.property === 'padding-inline') v = splitTop(r, ' ')[0];
      }
      return v ?? '0';
    })();
    const padRight = (() => {
      let v = null;
      for (const d of column) {
        const r = resolve(d.value, props);
        if (d.property === 'padding') v = splitTop(r, ' ')[1] ?? splitTop(r, ' ')[0];
        else if (d.property === 'padding-right') v = r;
        else if (d.property === 'padding-inline') v = splitTop(r, ' ')[1] ?? splitTop(r, ' ')[0];
      }
      return v ?? '0';
    })();
    if (bandHeight === null || lengthAt(maxWidth ?? 'none', 1000) === null || lengthAt(padLeft, 1000) === null || lengthAt(padRight, 1000) === null) {
      say(`${label}: where the band lies in the window cannot be read (\`${FILE_COLUMN}\` max-width ${JSON.stringify(maxWidth)}, padding ${JSON.stringify(padLeft)} ${JSON.stringify(padRight)}; the band's height ${JSON.stringify(valOf(bandDecls, ['height']))})`);
    } else if (layers.length && maskOn(layers, { w: 1000, h: bandHeight }, 1000) === null) {
      say(`${label} is masked by ${JSON.stringify(val(['mask-image']))}, which cannot be read: each layer a linear gradient along an axis, its size, its place and its repeat lengths`);
    } else if (layers.length) {
      const failing = new Map();
      for (const width of PAPER_WIDTHS) {
        const col = Math.min(width, lengthAt(maxWidth, width));
        const left = (width - col) / 2 + lengthAt(padLeft, width);
        const box = { w: col - lengthAt(padLeft, width) - lengthAt(padRight, width), h: bandHeight };
        for (const bar of [0, SCROLLBAR]) {
          const mask = maskOn(layers, box, width + bar);
          const a = (x, y) => mask(x - left, y);
          const sb = bar ? ` (\`100vw\` counting a scrollbar of ${bar} px)` : '';
          for (const y of [0.5, box.h / 2, box.h - 0.5]) {
            for (const x of seams(left, left + box.w, W, 0)) for (const s of [x - 0.5, x + 0.5]) if (s > left && s < left + box.w && a(s, y) < 0.999) {
              const key = `col ${bar}`;
              if (!failing.has(key)) failing.set(key, { text: `the first layer's seam at x ${x} px of the window crosses the band, the copy's mask ${+a(s, y).toFixed(3)} on it${sb}, expected full`, widths: [] });
              if (failing.get(key).widths.at(-1) !== width) failing.get(key).widths.push(width);
            }
            for (const x of seams(left, left + box.w, W, half.x)) for (const s of [x - 0.5, x + 0.5]) if (s > left && s < left + box.w && a(s, y) > 0.001) {
              const key = `copy ${bar}`;
              if (!failing.has(key)) failing.set(key, { text: `the copy's own seam at x ${x} px of the window crosses the band, its mask ${+a(s, y).toFixed(3)} on it${sb}, expected nothing`, widths: [] });
              if (failing.get(key).widths.at(-1) !== width) failing.get(key).widths.push(width);
            }
          }
        }
      }
      for (const { text, widths } of failing.values()) say(`${label}: ${text} — at ${spans(widths)} px: its mask is laid from the band's box, off the window's grid`);
    }
    // Stuck, no row seam under the band: the mask has no rows.
    const cornersHeight = px(valOf(cornersDecls, ['height'])) ?? 0;
    if ([...bars, ...bands].some((v) => v === null) || !bands.length) say(`${label}: the heights of the bar (${BAR_HEIGHT}) and of the band (${FILE_BAND_HEIGHT}) cannot all be read: where the stuck band lies in the window is not known`);
    else {
      const bar = Math.max(barTall(false, 2), ...bars);
      const bottom = bar + Math.max(...bands) + cornersHeight;
      if (bottom > half.y - 0.5) say(`${label}: stuck, the band reaches ${bottom} px down the window (the bar, ${bar} px, the band, ${Math.max(...bands)} px, its corners, ${cornersHeight} px), past the copy's first row seam (${half.y} px): its mask, laid from its box, has no rows to hide it`);
    }
  }
  if (cornersCopy) {
    const { label, val, layers } = cornersCopy;
    for (const p of ['top', 'left', 'right', 'height']) {
      const [mine, theirs] = [val([p]), valOf(cornersDecls, [p])];
      if (mine === null || mine !== theirs) say(`${label} has ${p} ${JSON.stringify(mine)}, the paper outside the corners (\`${PAPER_FIRST.corners}\`) ${JSON.stringify(theirs)}: expected the same box`);
    }
    if (!/^absolute$/i.test(val(['position']) ?? '')) say(`${label} has the position ${JSON.stringify(val(['position']))}, expected absolute, under the band as its corners are`);
    const columns = bandCopy?.layers?.[0] ?? null;
    const theirs = maskLayersOf((properties) => valOf(cornersDecls, properties));
    const [first, ...rest] = layers;
    const same = (a, b) => a && b && a.image === b.image && a.size.replace(/\s+/g, ' ') === b.size.replace(/\s+/g, ' ') && a.position === b.position && a.repeat === b.repeat;
    if (layers.length && (!columns || !same(first, columns) || first.composite !== 'intersect')) say(`${label} lays first ${JSON.stringify(first ? Object.values(first).join(' ') : null)}, expected the band's copy's columns (${JSON.stringify(columns ? Object.values(columns).slice(0, 4).join(' ') : null)}) intersected with what lies under it: the copy only around the first layer's seams`);
    if (layers.length && (rest.length !== theirs.length || rest.some((l, k) => !same(l, theirs[k]) || (k < rest.length - 1 && l.composite !== 'add')))) say(`${label} lays under its columns ${JSON.stringify(rest.map((l) => Object.values(l).join(' ')))}, expected the mask of \`${PAPER_FIRST.corners}\`, its corners added (${JSON.stringify(theirs.map((l) => Object.values(l).slice(0, 4).join(' ')))}): the copy where the paper of the corners shows, and nowhere else`);
  }
  return problems;
}

/**
 * The problems of a page's markup for its paper (ticket #116): on a product page, the band of the
 * filing tabs holds the copy of the paper (PAPER_COPY.layer) as its first child, empty and hidden from
 * screen readers — first, so that at its level it lies under the slices that follow it —, once; no
 * page holds one elsewhere.
 * @param {string} html
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function paperPageProblems(html, where) {
  const problems = [];
  const name = PAPER_COPY.layer.slice(1);
  const copies = [...html.matchAll(/<[a-z][\w-]*\b[^>]*\sclass\s*=\s*"([^"]*)"[^>]*>/gi)].filter((m) => m[1].split(/\s+/).includes(name));
  const band = [...html.matchAll(/<nav\b([^>]*)>/gi)].find((m) => /\sdata-file-tabs(?=[\s=>]|$)/.test(m[1]));
  if (!band) {
    if (copies.length) problems.push(`${where}: ${copies.length} copy(ies) of the paper (\`${PAPER_COPY.layer}\`) and no band of the filing tabs: it is the band's`);
    return problems;
  }
  if (copies.length !== 1) problems.push(`${where}: ${copies.length} copy(ies) of the paper (\`${PAPER_COPY.layer}\`) on the page, expected one, in the band of the filing tabs`);
  const first = html.slice(band.index + band[0].length).match(/^\s*<([a-z][\w-]*)\b([^>]*)>([\s\S]*?)<\/\1>/i);
  const attrs = first ? attributesOf(first[2]) : {};
  if (!first || !(attrs.class ?? '').split(/\s+/).includes(name)) problems.push(`${where}: the band of the filing tabs begins with ${first ? `<${first[1]}${first[2]}>` : 'no element'}, expected the copy of the paper (\`${PAPER_COPY.layer}\`): first in the band, under the slices at its level`);
  else {
    if (attrs['aria-hidden'] !== 'true') problems.push(`${where}: the copy of the paper (\`${PAPER_COPY.layer}\`) has aria-hidden ${JSON.stringify(attrs['aria-hidden'] ?? null)}, expected "true": a texture, nothing to read`);
    if (first[3].trim()) problems.push(`${where}: the copy of the paper (\`${PAPER_COPY.layer}\`) holds ${JSON.stringify(first[3].trim().slice(0, 80))}, expected nothing`);
  }
  return problems;
}
