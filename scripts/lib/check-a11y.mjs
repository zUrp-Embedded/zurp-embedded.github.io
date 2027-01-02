// What the built site must hold of the charte rév. C, § 10, A11Y-01 and A11Y-02, in the part read
// without a browser: the points the linbench audit of 2026-11-30 found failing on the published site
// (ticket #24). The rendering itself — the ring drawn around a tab, the focus after `Home` — is a
// browser's to see; what is checked here is the rule that draws it.
// Pure checks, called by scripts/check-dist.mjs on the CSS and the pages of dist/ and tested by
// test/a11y.test.mjs. Each returns the list of its problems, empty when the build keeps the rules.
//
// THE RULES:
//   - THE FOCUS RING (A11Y-01, components): on the light grounds (cream, paper, even row, manila),
//     the global rule of `a:focus-visible`, `button:focus-visible` and
//     `[data-scroll-frame]:focus-visible` (src/layouts/V2Layout.astro: the links, the buttons, the frames of a
//     product page that scroll across, whose ring lies outside them: scripts/lib/check-frames.mjs)
//     draws a solid orange outline (`--orange`, 2 px) and, as a spread box-shadow without blur nor
//     offset, an ink edge (`--ink`) reaching at least 1 px beyond the orange: the orange alone is
//     2.70:1 on the cream, under the 3:1 of WCAG 1.4.11; the ink is 13.4:1. Every other rule of a
//     focus state that draws a ring (outline, box-shadow) is one of the brown grounds' (BROWN_FOCUS),
//     which keep their own colour and draw no ink edge;
//   - THE FOCUS RING ON THE BROWN (A11Y-01, ticket #28): the ring of each brown ground's rule is a
//     solid outline of at least 2 px, at least 3:1 on the brown it lies on at its lightest, not on the
//     brown token (the tile is lighter than it in places): since ticket #76 THE SHELL'S BROWN as
//     rendered (below), where the rings of the shell lie — the plate's, the footer's links', and the
//     button of the languages', whose offset puts it on the bar's brown —; the mustard was 2.56:1 on
//     the tile alone, the cream is about 4.6:1 on the rendered brown;
//   - THE FOCUS RING ON THE BAND OF A BLOCK (A11Y-01, ticket #115, bandRingProblems): the repository
//     link in the reference of a block's band lies on the band's brown — the human's asset `bandeau`,
//     a grainy brown whose lightest specks are about 2.3:1 under the cream: no ring laid straight on
//     it reads at 3:1 everywhere. Its rule (BROWN_FOCUS, `ground: 'band'`) keeps the light grounds'
//     ink edge (`edge: 'ink'`) and changes the ring's colour alone: a solid outline of at least
//     RING_WIDTH px, edged on both sides by the ink — the ink's spread shadow from the link's box to
//     1 px beyond the ring, the ring offset 1 px at least —, is read on that flat ink, at least
//     RING_CONTRAST:1; without its edge on both sides, the ring is read on the band's brown body at
//     its lightest pixel (bandBodyLightest: the centre of its 9 parts, `border-image-slice`, the
//     pixels of the band as dist/ serves it, its cream torn edge out) — and fails;
//   - THE SHELL'S BROWN (ticket #76, shellGroundLightest): the shell's brown surfaces are the rusty
//     tile under a veil and a grain (scripts/lib/check-shell.mjs, SHELL_MATTER). Their texts and rings
//     are measured on that brown AS RENDERED, at the lightest the grain can make it — never on the
//     tile alone: each pixel of the tile as dist/ serves it, under the veil (its colour at its alpha,
//     composited in sRGB as a browser does), then under the grain in `overlay` (the W3C formula) at
//     its opacity times the HIGHEST ALPHA its colour matrix can write (offset plus its positive
//     coefficients, clamped: 1 for the setting's `1.6 A − 0.3`; the noise of the setting reaches it,
//     test/a11y.test.mjs computes it by the reference algorithm of feTurbulence) and in the LIGHTEST
//     GREY it can write (its offsets read in linearRGB, the default of an SVG filter, converted to
//     sRGB: 0.5 is 188/255 — the lighter of the two readings, so a renderer that skips the conversion
//     only draws it darker); the lightest result by luminance is the ground measured. The worst
//     case, by construction: every pixel of the tile with the most opaque, lightest grain, whatever
//     the two tiles' alignment. THE LIMIT: the texts and rings that lie on a brown of their own —
//     the pills of the file status, the choices of the button of the languages, each on its own
//     tile without veil nor grain — are still measured on the tile alone, at its lightest pixel;
//   - THE FILING TABS (A11Y-02, focus visible): no rule clips a tab of a product page (`.file-tab`),
//     their row (`.file-tabs`) or their band (`.file-band`) — a clip-path or a mask, an overflow
//     cutting the band —, since it would cut the tab's ring. (The tabs are no longer trapezoids
//     clipped on their ::before: the mock-up « Bureau chaleureux » draws them edged and rounded, ticket
//     #29.) THE ROW SCROLLS (ticket #81: one row at every width, scrolling across inside the band when
//     it does not hold), so it clips what passes its box, on every side: the ring of a tab must lie
//     inside it. The ring's REACH is read from the light grounds' rule (`a:focus-visible`: the farther
//     of the outline's outer edge, its offset plus its width, and the spread of its ink shadow — 4 px
//     today); then (fileTabClipProblems):
//       - the row scrolls across (its `overflow-x`, or `overflow`, auto or scroll), never cuts
//         without scrolling (hidden, clip);
//       - its padding, on each side and under every media query, is the reach at least, and so is
//         its scroll padding on its sides (`scroll-padding-inline`, `-left`, `-right` or the
//         shorthand): a tab focused is scrolled to with its ring in view;
//       - every state of a tab — the rules naming exactly `.file-tab`, and over them each rule whose
//         subject is a tab, out of a user's state (the open tab of the block shown among them) — has
//         a fixed height, margins of 0 or more over and under it, no offset (`top`, `bottom`,
//         `inset`, `translate`, `transform`): a tab is placed by its margins alone; and holds, its
//         margins with it, in the row's height less its padding (the row's height a length, or 100 %
//         of the band's, the custom properties of the root resolved) — on the band it stands on
//         (ticket #111, the folders in a staircase): the band's height is a page's, set by its pile
//         (`--file-band-h` on `html:has(.file-band)`, and on `html:has(.file-band[data-file-pile="n"])`
//         for a band of n folders behind); a state standing on the top edge of the slice of depth d
//         (the row's bottom padding and its margin under it) is on a band of d folders behind at
//         least, and holds in each of those bands the CSS draws slices for; a state standing on no
//         slice holds in every band: the tab's box, and so its ring, inside the row's box at every
//         depth;
//   - THE GROUND OF THE BAND (ticket #96, then #102, fileBandGroundProblems): the band of the filing
//     tabs sticks over the block that scrolls under it; the tabs, and the open one's orange line, are
//     read on its ground, never on the text passing behind. Every line of the band, from its top to
//     its bottom, is opaque across its whole width, in every state of the band (stuck or not: each
//     rule whose subject is the band, out of a user's state), its layers read from its background
//     (gradients, images, their sizes, places and repeats; the shorthand too). And its ground is the
//     paper laid on as a texture (ticket #102, the human's choice: no flat colour): one of the paper
//     tiles of FILE_BAND_GROUNDS, at its own size, repeated, over its own colour — nothing else drawn
//     across it, the dark strip and the edge of ticket #96 gone. Every state of a tab lies on an opaque
//     colour of the palette under one or more of those paper tiles: no tab is a flat colour, none lets
//     the text under the stuck band through; and, the tab of a manila folder (ticket #104), its colour
//     is the manila (FOLDER_COLOUR), its papers multiplied over it — in a normal blend the opaque tile
//     alone would show. A layer, a colour or a place that cannot be read is said, never passed;
//   - THE JOIN OF THE OPEN TAB (tickets #102, #104, fileTabJoinProblems): the block shown is a loose
//     sheet in a manila folder, the open tab the folder's, one with it. The open tab (a state of a tab
//     with an orange line on its top) lies on the folder's ground (`.file-sheets`: its colour, its
//     texture and its blending), its sides are the folder's edge, its bottom border is not drawn;
//     under it, its join — an ::after or a ::before of each of its selectors, over the join every tab
//     has with its folder (`.file-tab::after`, ticket #111), and of no other closed tab's —
//     carries the same ground and the same sides, no line across, from the tab's bottom down to the
//     row's at least: the row's bottom padding (the room of the ring, which keeps the tab's box over
//     it) and the tab's margin, crossed. The row's bottom is the band's, and nothing lies between the
//     band and the folder (the gap of the sheets, the margins, the folder's top border); the sheet
//     itself (`.block`, ticket #104) lies in its folder by the folder's padding alone, no margin over
//     it under any media query (a margin would take it off its folder). Its place is
//     read from the CSS (`top`, `bottom`, `height`, `left`, `right`, against the tab's padding box).
//     The join is read with the band in the page's flow, over the folder; stuck, it opens on the
//     folder's top that covers the sheet's band (THE FOLDER);
//   - THE FOLDERS BEHIND, IN A STAIRCASE (tickets #102, #104, then #111, filePileProblems): a folder
//     per block behind the one shown, its top a slice at the band's bottom (`.file-slice` depth 1,
//     `[data-file-slice="d"]` the depth d): each on the band's bottom, on the closed tabs' ground (a
//     paper texture over an opaque colour), its top edge drawn, its bottom not; its top edge PILE_STEP
//     × d px over the top edge of the folder in front as the band draws it (FOLDER_EDGE, the band's
//     last 1.5 px; ticket #113: from edge to edge, never from the band's bottom) — 4 px over it at
//     depth 1, 4 px higher at each depth back (the human's step), never two at one level —, no wider than the one
//     before it, in from the band's sides by the card's corner at least, the depths written from 1
//     without a gap. Every closed state of a tab (the open one aside) stands on the top edge of a
//     slice: its bottom (the row's bottom padding and its margin) at the height of one; which slice,
//     by the tab open, is scripts/lib/check-tabs.mjs's. And each closed tab is one with its folder:
//     its bottom border not drawn, its join (the ::after of `.file-tab`, with a content) on its
//     ground, its brown sides on the tab's, no top nor bottom border, from its bottom (no gap) down
//     over the slice's top edge (no line) and short of the nearer folder's edge, PILE_STEP px lower;
//   - THE FOLDER (ticket #104, fileFolderProblems), at every width from 320 to 1600 px: the folder
//     (`.file-sheets`) manila under the paper's tiles multiplied, the sheet's card on its paper; a gap
//     of manila around the sheet on its four sides, 12 px at least from 860 px, smaller and never none
//     under; and, wherever the sheet's band sticks, nothing of the body scrolling under it seen: its
//     z-index over the body's positioned parts, an opaque colour under its picture (all but opaque, as
//     the stylesheet cannot read), its cover (its ::after) on the folder's ground from the band of the
//     tabs and the folder's edges down into it, under its picture; nothing it lies in cutting what
//     passes it. Whether it sticks, and where, is scripts/lib/check-shell.mjs's;
//   - THE STAMPS (A11Y-01, text): « MEASURED » ([data-stamp]) and « SPECIMEN » ([data-specimen],
//     ticket #29), each read alike: the effective colour of each text of the stamp — its
//     colour, its opacity and its ancestors', a color-mix() resolved — over the ground it lies on is
//     at least 4.5:1 (its date and commit line is 13 px, normal weight); the ground of an element of
//     its path is its own background, or the one of its ::before or ::after laid under its content
//     across its box (absolute, inset 0, a negative z-index): the card of its block, not the manila
//     folder around it (ticket #104). THE LIMIT: every rule whose
//     selector matches an element of the stamp's path — its last compound the element, the others
//     its ancestors, a child combinator read as a descendant's — counts, whatever its specificity,
//     its media or its state (:hover): the worst of them is the one measured; an opacity or a colour
//     that cannot be read (a calc(), a variable outside the 12) is said, never passed;
//   - THE TABLES (A11Y-02, semantic tables): every <table> of a product page has header cells (<th>);
//     the « File status » table ([data-file-status]) has a name of its own: a <caption> with text, an
//     `aria-label`, or an `aria-labelledby` to an element of the page that has text;
//   - THE PILLS OF THE FILE STATUS (A11Y-01, text; ticket #29): the text of each state's pill
//     (`.state-<state>`, else `.state`) is at least 4.5:1 on every ground it may lie on — the colours of
//     the backgrounds of `.state`, `.state-<state>` and its ::before (a gradient's colours each, the
//     paper of the card where it is transparent, the paper too without any background), the rusty
//     tile at its LIGHTEST pixel as dist/ serves it. A colour or a texture that cannot be read is
//     said, never passed;
//   - THE BUTTON'S TEXTS (A11Y-01, text; tickets #75, #79): the text of each choice of each button of
//     the languages ([data-langs], one in each form of the shell's header: the choice shown and the
//     others) is read as the footer's texts are (below): at least 4.5:1 on its ground in every state,
//     the rusty tile read at its lightest pixel; its opacity read from its <nav> down — an opacity
//     above it fades the whole form of the header it lies in, its brown with it (the home page's bar
//     fading in);
//   - THE FOOTER'S TEXTS (A11Y-01, text; ticket #35): every text of the footer ([data-shell="footer"]:
//     its two sides, the stamp of zurp-o-matic included) is at least 4.5:1 on its ground, in every
//     state a reader can put it in — at rest, under the pointer (:hover), focused (:focus,
//     :focus-visible, :focus-within), pressed (:active), and all at once. Unlike THE STAMPS, this is
//     the cascade: for each element of the text's path, each property (color, opacity, the
//     background) takes the value of the rule that wins — the most specific, Astro's scope attribute
//     counted as it counts in the browser, then the last —, among the rules whose selector matches
//     the element and its ancestors (tag, classes, attributes) and whose user states are the state's;
//     under any media query. The colour inherits from the nearest ancestor that sets one; the opacity
//     multiplies down the path; the ground is the nearest background, the rusty tile read at its
//     LIGHTEST — the footer on THE SHELL'S BROWN as rendered, the button on its own tile at its lightest
//     pixel as dist/ serves it — and at the brown token, the worse of the two. A colour, an
//     opacity or a ground that cannot be read is said, never passed.
//   - THE LINE OF THE BUILD (ticket #204; stampLineProblems): the line of the footer's stamp that dates
//     the build ([data-shell="stamp-line"]) can be selected, with a mouse or a finger, and does not
//     pass for a link. No rule whose selector matches it, an element in it or one of its ancestors —
//     whatever its specificity, its media or its state — takes its selection (`user-select` other than
//     auto or text) or the pointer (`pointer-events: none`) away, or gives it the hand (`cursor:
//     pointer`). And nothing of the stamp lies over it: in the stamp ([data-shell="stamp"]) no
//     ::before or ::after is drawn (a `content`), and no element is positioned — a link stretched
//     over the whole stamp by either is the link of before again. THE LIMIT: a link widened in its
//     line (a padding, a negative margin, a transform) is not measured;
//   - THE HEADER'S WORDS AND THE BUREAU'S (A11Y-01, text; ticket #174): the texts of each form of the
//     header ([data-shell="words"]: the motto, its small print) and of the head of the home page's
//     registration slip ([data-home="bureau"]) are read as the footer's texts are, on THE SHELL'S BROWN as
//     rendered; their opacity read from that element down, at rest: the full header's words fade as the bar
//     comes in (`calc(1 - var(--shell-p, 0))`, read at the top of the page, 1), and the bar fades whole,
//     its brown with its words.
// The CSS is read as Astro writes it (dist/_astro/*.css, the <style> and style="" of each page,
// minified, scoped): scripts/lib/check-style.mjs reads its rules.

import { BREAKPOINTS } from '../../src/lib/breakpoints.mjs';
import { cssRules, heightsOf, splitTop } from './check-style.mjs';
import { PALETTE, colourMix, parseColour } from './check-charte.mjs';
import { attributesOf, textOf } from './check-install.mjs';
import { FILE_BAND_HEIGHT, SHELL_MATTER, filePileOf, lengthAt } from './check-shell.mjs';
import { preludeMeets } from './check-tabs.mjs';

/** The light grounds' focus rule, by its selectors. */
export const FOCUS_SELECTORS = ['a:focus-visible', 'button:focus-visible', '[data-scroll-frame]:focus-visible'];

/**
 * The brown grounds' focus rules: their selector, the token of their ring. Their ring is drawn alone,
 * without the ink edge; brownRingProblems measures it on the lightest pixel of the rusty tile — but
 * the ring on the band of a block (`ground: 'band'`), which keeps the ink edge (`edge`), measured on
 * it by bandRingProblems.
 */
export const BROWN_FOCUS = [
  { selector: '.shell-home:focus-visible', token: 'cream', where: 'the plate of the header (SiteHeader.astro), on the shell\'s brown' },
  { selector: '.shell-foot a:focus-visible', token: 'cream', where: 'the links of the footer (Footer.astro), on the shell\'s brown' },
  { selector: '.lang-choice:focus-visible', token: 'cream', where: `the button of the languages (LangHead.astro), its ring on the shell's brown around it and, in the full header from ${BREAKPOINTS.desktop} px, on the dark top edge of its worn frame` },
  // On the band of a block (ticket #115): the ring keeps the light grounds' ink edge, read on it (bandRingProblems).
  { selector: '.block-ref-link:focus-visible', token: 'cream', ground: 'band', edge: 'ink', where: 'the repository link in the reference of a block\'s band (Block.astro), on the band\'s grainy brown, edged with ink' },
];

/** The contrast a focus indicator needs on its ground (WCAG 2.2, 1.4.11 and 2.4.13), and its width. */
export const RING_CONTRAST = 3;
export const RING_WIDTH = 2;

/** The contrast the stamp's text needs (WCAG 1.4.3, its 13 px line). */
export const STAMP_CONTRAST = 4.5;

/** The stamps of a product page: the attribute that marks each, its word for the messages. */
export const STAMPS = [
  { attribute: 'data-stamp', word: 'MEASURED' },
  { attribute: 'data-specimen', word: 'SPECIMEN' },
];

/** The four states of a file entry (src/lib/sheet-data.mjs, FILE_STATES), and the contrast of their pills' text. */
export const PILL_STATES = ['done', 'in-progress', 'not-started', 'out-of-scope'];
export const PILL_CONTRAST = 4.5;

/** The rusty tile, as the CSS names it: its ground is measured at its lightest pixel. */
export const RUST_TILE = '/texture/brun-rouille.webp';

const WIDE = /^(none|initial|unset|inherit|revert|revert-layer)$/i;

/** A selector as the sources write it: Astro's scope attribute and :where() dropped, spaces normalised. */
const unscoped = (selector) =>
  selector
    .replace(/\[data-astro-cid-[\w-]+\]/g, '')
    .replace(/:where\(\.astro-[\w-]+\)/g, '')
    .replace(/\s*([>+~])\s*/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim();

/** The colour of a value: a token's variable, a literal, a color-mix(); null when unreadable. */
function colourOf(value) {
  const t = value.trim().toLowerCase();
  const variable = t.match(/^var\(\s*--([\w-]+)\s*\)$/);
  if (variable) return Object.hasOwn(PALETTE, variable[1]) ? parseColour(PALETTE[variable[1]]) : null;
  if (t === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (/^color-mix\(/.test(t)) return colourMix(t);
  return parseColour(t);
}

/** Whether `value` names the token `name` (its variable, or its value written out). */
export const isToken = (value, name) => {
  const c = colourOf(value);
  const want = parseColour(PALETTE[name]);
  return !!c && c.a === 1 && ['r', 'g', 'b'].every((k) => Math.abs(c[k] - want[k]) < 0.5);
};

/** A length in px (`0`, `2px`, `.1rem` at 16 px), or null. */
function px(token) {
  const m = token.trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+))(px|rem|em)?$/i);
  if (!m) return null;
  if (!m[2] && parseFloat(m[1]) !== 0) return null;
  return parseFloat(m[1]) * (/r?em/i.test(m[2] ?? '') ? 16 : 1);
}

const OUTLINE_STYLES = /^(none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset|auto)$/i;
const OUTLINE_WIDTHS = { thin: 1, medium: 3, thick: 5 };

/** The outline of a rule's declarations, in the cascade's order: { color, style, width, offset }. */
export function outlineOf(declarations, start = {}) {
  const o = { ...start };
  for (const { property, value } of declarations) {
    if (property === 'outline') {
      Object.assign(o, { color: undefined, style: 'none', width: 3 });
      for (const token of splitTop(value, ' ')) {
        if (OUTLINE_STYLES.test(token)) o.style = token.toLowerCase();
        else if (px(token) !== null) o.width = px(token);
        else if (OUTLINE_WIDTHS[token.toLowerCase()]) o.width = OUTLINE_WIDTHS[token.toLowerCase()];
        else o.color = token;
      }
    } else if (property === 'outline-color') o.color = value;
    else if (property === 'outline-style') o.style = value.toLowerCase();
    else if (property === 'outline-width') o.width = px(value) ?? OUTLINE_WIDTHS[value.toLowerCase()] ?? null;
    else if (property === 'outline-offset') o.offset = px(value);
  }
  return o;
}

/** The layers of a box-shadow: each { inset, x, y, blur, spread, color }; null for `none`. */
function shadowLayers(value) {
  if (WIDE.test(value.trim())) return null;
  return splitTop(value, ',').map((layer) => {
    const tokens = splitTop(layer, ' ');
    const lengths = [];
    let color = null;
    let inset = false;
    for (const t of tokens) {
      if (/^inset$/i.test(t)) inset = true;
      else if (px(t) !== null) lengths.push(px(t));
      else color = t;
    }
    const [x = 0, y = 0, blur = 0, spread = 0] = lengths;
    return { inset, x, y, blur, spread, color };
  });
}

/** Whether a selector is a focus state (:focus, :focus-visible, :focus-within). */
const focusState = (selector) => /:focus(-visible|-within)?(?![-\w])/.test(selector);

/**
 * The problems of the focus rings in the CSS a page is served with (THE FOCUS RING, above).
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function focusRingProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  // The light grounds' rule: the last value of each property, on each of its selectors.
  for (const selector of FOCUS_SELECTORS) {
    const on = rules.filter((r) => r.at.length === 0 && r.selectors.map(unscoped).includes(selector));
    if (!on.length) {
      problems.push(`${where}: no rule draws the focus ring of \`${selector}\` (the light grounds': orange, edged with ink)`);
      continue;
    }
    const declarations = on.flatMap((r) => r.declarations);
    const o = outlineOf(declarations);
    const shadow = declarations.filter((d) => d.property === 'box-shadow').pop()?.value ?? 'none';
    if (!o.color || !isToken(o.color, 'orange') || o.style !== 'solid' || !(o.width >= 2)) {
      problems.push(`${where}: \`${selector}\` has the outline ${JSON.stringify(`${o.width ?? '?'}px ${o.style ?? '?'} ${o.color ?? '?'}`)}, expected a solid orange ring of 2 px (var(--orange))`);
    }
    const reach = (o.offset ?? 0) + (o.width ?? 0);
    const edge = (shadowLayers(shadow) ?? []).find((l) => !l.inset && l.x === 0 && l.y === 0 && l.blur === 0 && l.color && isToken(l.color, 'ink'));
    if (!edge) {
      problems.push(`${where}: \`${selector}\` lost the ink edge of its ring (box-shadow ${JSON.stringify(shadow)}, expected a spread shadow in var(--ink), no blur, no offset): the orange alone is 2.70:1 on the cream, under 3:1`);
    } else if (edge.spread < reach + 1) {
      problems.push(`${where}: \`${selector}\`'s ink edge (spread ${edge.spread}px) does not reach 1 px beyond its orange ring (offset ${o.offset ?? 0}px + width ${o.width ?? 0}px): the ink is under the orange, not around it`);
    }
    if ((o.offset ?? 0) < 0) problems.push(`${where}: \`${selector}\` draws its ring inside the element (outline-offset ${o.offset}px)`);
  }
  // Every other focus rule: a brown ground's, or it draws no ring of its own.
  const brown = new Map(BROWN_FOCUS.map((b) => [b.selector, b]));
  for (const { selectors, declarations } of rules) {
    const drawn = declarations.filter((d) => /^(outline(-color|-style|-width|-offset)?|box-shadow)$/.test(d.property));
    if (!drawn.length) continue;
    for (const s of selectors.map(unscoped)) {
      if (!focusState(s) || FOCUS_SELECTORS.includes(s)) continue;
      const b = brown.get(s);
      if (!b) {
        problems.push(`${where}: \`${s}\` redraws the focus ring (${drawn.map((d) => `${d.property}: ${d.value}`).join('; ')}) — only the light grounds' rule and the brown grounds' (${BROWN_FOCUS.map((x) => `\`${x.selector}\``).join(', ')}) may`);
        continue;
      }
      const o = outlineOf(declarations);
      if (o.color !== undefined && !isToken(o.color, b.token)) problems.push(`${where}: \`${s}\` has the ring colour ${o.color}, expected var(--${b.token}) (${b.where})`);
      for (const d of declarations.filter((x) => x.property === 'box-shadow')) {
        // A ring with an edge of its own (the band's) may write it again, in its token; any other shadow is refused.
        const kept = b.edge && (shadowLayers(d.value) ?? []).every((l) => !l.inset && l.x === 0 && l.y === 0 && l.blur === 0 && l.color && isToken(l.color, b.edge));
        if (!WIDE.test(d.value) && !kept) problems.push(`${where}: \`${s}\` draws a shadow (${d.value}) on the brown: its ring is ${b.token} alone${b.edge ? `, edged with ${b.edge}` : ''} (${b.where})`);
      }
    }
  }
  for (const b of BROWN_FOCUS) {
    if (b.edge) continue; // it keeps the light grounds' edge: bandRingProblems reads it
    const on = rules.filter((r) => r.selectors.map(unscoped).includes(b.selector));
    if (!on.length) continue; // a page without that ground
    const shadow = on.flatMap((r) => r.declarations).filter((d) => d.property === 'box-shadow').pop();
    if (!shadow) problems.push(`${where}: \`${b.selector}\` does not drop the light grounds' ink edge (box-shadow: none): its ring is ${b.token} alone (${b.where})`);
  }
  return problems;
}

/**
 * The problems of the brown grounds' rings against the brown they lie on (THE FOCUS RING ON THE
 * BROWN, above): each rule of BROWN_FOCUS the CSS holds draws a solid outline at least RING_WIDTH px
 * wide whose colour is at least RING_CONTRAST:1 on `ground` — THE SHELL'S BROWN as rendered at its
 * lightest (shellGroundLightest, on the tile scripts/check-dist.mjs decodes).
 * @param {string} css the stylesheets the page links and its own styles
 * @param {{ r: number, g: number, b: number, name?: string }} ground the lightest of the brown, and
 *   its name for the messages (by default « the lightest pixel of the rusty tile »)
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function brownRingProblems(css, ground, where) {
  const problems = [];
  const rules = cssRules(css).filter((r) => r.at.length === 0);
  const groundName = `${ground.name ?? 'the lightest pixel of the rusty tile'} ${hex(ground)}`;
  for (const b of BROWN_FOCUS) {
    if (b.ground === 'band') continue; // on the band of a block: bandRingProblems
    const on = rules.filter((r) => r.selectors.map(unscoped).includes(b.selector));
    if (!on.length) continue; // a page without that ground
    // Its outline over the light grounds' rule it overrides (`a:focus-visible`: a 2 px solid ring).
    const light = rules.filter((r) => r.selectors.map(unscoped).some((s) => FOCUS_SELECTORS.includes(s))).flatMap((r) => r.declarations);
    const o = outlineOf(on.flatMap((r) => r.declarations), outlineOf(light));
    const colour = o.color === undefined ? null : colourOf(o.color);
    if (!colour || colour.a !== 1) {
      problems.push(`${where}: \`${b.selector}\` has the ring colour ${JSON.stringify(o.color ?? null)}, which cannot be read as an opaque colour: its contrast on the brown cannot be checked`);
      continue;
    }
    const ratio = contrast(colour, ground);
    if (ratio < RING_CONTRAST) {
      problems.push(`${where}: \`${b.selector}\`'s ring (${o.color}) is ${ratio.toFixed(2)}:1 on ${groundName}, expected at least ${RING_CONTRAST}:1 (${b.where})`);
    }
    if (o.style !== 'solid' || !(o.width >= RING_WIDTH)) {
      problems.push(`${where}: \`${b.selector}\`'s ring is ${JSON.stringify(`${o.width ?? '?'}px ${o.style ?? '?'}`)}, expected a solid ring of at least ${RING_WIDTH} px`);
    }
  }
  return problems;
}

/**
 * The lightest pixel of the body of the band of a block (THE FOCUS RING ON THE BAND OF A BLOCK,
 * above): the centre of its 9 parts — inside `slice`, its `border-image-slice` in the image's pixels,
 * which keeps its corners, its top and its torn cream edge out —, over its pixels of alpha at least
 * 128, by luminance.
 * @param {{ data: Uint8Array, width: number, height: number, channels: number }} image the band as dist/ serves it, raw
 * @param {{ top: number, right: number, bottom: number, left: number }} slice
 * @returns {{ r: number, g: number, b: number } | null} null when the centre holds no such pixel
 */
export function bandBodyLightest({ data, width, height, channels }, slice) {
  let best = null;
  let lightest = -1;
  for (let y = slice.top; y < height - slice.bottom; y++) {
    for (let x = slice.left; x < width - slice.right; x++) {
      const i = (y * width + x) * channels;
      if (channels === 4 && data[i + 3] < 128) continue;
      const c = { r: data[i], g: data[i + 1], b: data[i + 2] };
      const l = luminance(c);
      if (l > lightest) [best, lightest] = [c, l];
    }
  }
  return best;
}

/**
 * The problems of the ring of the repository link on the band of a block (THE FOCUS RING ON THE BAND
 * OF A BLOCK, above): each rule of BROWN_FOCUS on the band the CSS holds draws, over the light
 * grounds' rule, a solid outline at least RING_WIDTH px wide, at least RING_CONTRAST:1 on what lies on
 * both its sides — its edge, a spread shadow of its `edge` token without blur nor offset, from the
 * link's box to 1 px beyond the ring, the ring offset 1 px at least; else the band's body at its
 * lightest, `body`.
 * @param {string} css the stylesheets the page links and its own styles
 * @param {{ r: number, g: number, b: number }} body the band's body at its lightest (bandBodyLightest)
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function bandRingProblems(css, body, where) {
  const problems = [];
  const rules = cssRules(css).filter((r) => r.at.length === 0);
  const light = rules.filter((r) => r.selectors.map(unscoped).some((s) => FOCUS_SELECTORS.includes(s))).flatMap((r) => r.declarations);
  for (const b of BROWN_FOCUS.filter((x) => x.ground === 'band')) {
    const on = rules.filter((r) => r.selectors.map(unscoped).includes(b.selector));
    if (!on.length) continue; // a page without that link
    const own = on.flatMap((r) => r.declarations);
    const o = outlineOf(own, outlineOf(light));
    const colour = o.color === undefined ? null : colourOf(o.color);
    if (!colour || colour.a !== 1) {
      problems.push(`${where}: \`${b.selector}\` has the ring colour ${JSON.stringify(o.color ?? null)}, which cannot be read as an opaque colour: its contrast on the band cannot be checked`);
      continue;
    }
    if (o.style !== 'solid' || !(o.width >= RING_WIDTH)) problems.push(`${where}: \`${b.selector}\`'s ring is ${JSON.stringify(`${o.width ?? '?'}px ${o.style ?? '?'}`)}, expected a solid ring of at least ${RING_WIDTH} px (${b.where})`);
    // Its shadow: its own, else the light grounds' it keeps.
    const shadow = [...light, ...own].filter((d) => d.property === 'box-shadow').pop()?.value ?? 'none';
    const offset = o.offset ?? 0;
    const edge = b.edge ? (shadowLayers(shadow) ?? []).find((l) => !l.inset && l.x === 0 && l.y === 0 && l.blur === 0 && l.color && isToken(l.color, b.edge)) : null;
    const edged = Boolean(edge) && offset >= 1 && edge.spread >= offset + (o.width ?? 0) + 1;
    const ground = edged ? colourOf(edge.color) : body;
    const groundName = edged ? `its ${b.edge} edge` : `the band's brown body at its lightest ${hex(body)}${b.edge ? ` (no ${b.edge} edge on both its sides: box-shadow ${JSON.stringify(shadow)}, outline-offset ${offset}px)` : ''}`;
    const ratio = contrast(colour, ground);
    if (ratio < RING_CONTRAST) problems.push(`${where}: \`${b.selector}\`'s ring (${o.color}) is ${ratio.toFixed(2)}:1 on ${groundName}, expected at least ${RING_CONTRAST}:1 (${b.where})`);
  }
  return problems;
}

/** A selector's last compound (its subject), and the pseudo-element it ends on, if any. */
function subject(selector) {
  const parts = selector.split(/\s+[>+~]\s+|\s+/);
  const last = parts[parts.length - 1] ?? '';
  const pseudo = last.match(/::?(before|after|marker|placeholder|selection|backdrop|first-line|first-letter)\b/i);
  return { compound: pseudo ? last.slice(0, pseudo.index) : last, pseudo: pseudo ? pseudo[1].toLowerCase() : null };
}

const hasClass = (compound, name) => new RegExp(`\\.${name}(?![-\\w])`).test(compound);
const CLIPS = /^(-webkit-)?(clip-path|mask|mask-image|mask-border|mask-border-source)$|^clip$/;

/** The row of the filing tabs, its band, a tab (src/pages/[slug]/index.astro, ticket #81). */
export const TABS_ROW = '.file-tabs';
export const TABS_BAND = '.file-band';
export const TAB = '.file-tab';

/** A selector's subject, the tab: `.file-tab` among its classes (`.file-tabs` is the row). */
const isTab = (compound) => hasClass(compound, 'file-tab');
/** The user's states: a rule of one is not a state of the tab at rest. */
const USER_STATE = /:(hover|active|focus|focus-visible|focus-within|visited)(?![-\w])/;

/**
 * The reach of the focus ring of the light grounds, px from the element's edge: the farther of the
 * outline's outer edge (its offset plus its width) and the spread of its shadow — from the rules
 * naming exactly a selector of FOCUS_SELECTORS, outside any at-rule; null when none draws it.
 * @param {ReturnType<typeof cssRules>} rules
 */
function ringReach(rules) {
  const decls = rules.filter((r) => !r.at.length && r.selectors.some((sel) => FOCUS_SELECTORS.includes(unscoped(sel)))).flatMap((r) => r.declarations);
  if (!decls.length) return null;
  const o = outlineOf(decls);
  const outline = o.style && o.style !== 'none' ? (o.offset ?? 0) + (o.width ?? 0) : 0;
  const shadow = decls.filter((d) => d.property === 'box-shadow').map((d) => shadowLayers(d.value)).pop() ?? [];
  const spread = Math.max(0, ...shadow.filter((l) => !l.inset).map((l) => l.spread + Math.max(Math.abs(l.x), Math.abs(l.y)) + l.blur));
  return Math.max(outline, spread);
}

/** The four sides of a padding-like shorthand's value, px each (null when unreadable). */
function sides(value) {
  const t = splitTop(value, ' ').map((x) => px(x));
  return { top: t[0], right: t[1] ?? t[0], bottom: t[2] ?? t[0], left: t[3] ?? t[1] ?? t[0] };
}

/**
 * The custom properties of the root (rules of :root or of html, however qualified): their last value —
 * but those of the root of a page whose band holds n folders behind (filePileOf, ticket #111): the
 * band of every page, its pile aside (pileProperties).
 */
function rootProperties(rules) {
  const out = {};
  for (const r of rules) {
    if (!r.selectors.some((sel) => /^(:root|html)\b/.test(unscoped(sel)) && filePileOf(unscoped(sel)) === null)) continue;
    for (const d of r.declarations) if (d.property.startsWith('--')) out[d.property] = d.value;
  }
  return out;
}
/** The custom properties of the root of a page whose band holds n folders behind, by n (outside any at-rule): Map n → { property: value }. */
function pileProperties(rules) {
  const out = new Map();
  for (const r of rules) {
    if (r.at.length) continue;
    for (const sel of r.selectors) {
      const n = filePileOf(unscoped(sel));
      if (n === null) continue;
      if (!out.has(n)) out.set(n, {});
      for (const d of r.declarations) if (d.property.startsWith('--')) out.get(n)[d.property] = d.value;
    }
  }
  return out;
}
const resolveVars = (value, props, depth = 0) => {
  const next = String(value).replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g, (m, name, fallback) => props[name] ?? fallback ?? m);
  return next === value || depth > 10 ? next.trim() : resolveVars(next, props, depth + 1);
};

/**
 * The problems of the filing tabs' styles in the CSS a product page is served with (THE FILING TABS,
 * above): nothing clips a tab, the row scrolls with room for the ring of every tab in every state.
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function fileTabClipProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  const said = (r, d) => `${d.property}: ${d.value}${r.at.length ? `, ${r.at.join(' ')}` : ''}`;
  for (const r of rules) {
    for (const s of r.selectors.map(unscoped)) {
      const { compound, pseudo } = subject(s);
      if (pseudo) continue;
      const tab = isTab(compound);
      const row = hasClass(compound, 'file-tabs');
      const band = hasClass(compound, 'file-band');
      if (!tab && !row && !band) continue;
      const what = tab ? 'a filing tab' : row ? 'the row of the filing tabs' : 'the band of the filing tabs';
      for (const d of r.declarations) {
        if (CLIPS.test(d.property) && !WIDE.test(d.value) && !/^auto$/i.test(d.value)) problems.push(`${where}: \`${s}\` clips ${what} (${said(r, d)}): it cuts the tab's focus ring`);
        if (/^overflow(-x|-y|-block|-inline)?$/.test(d.property) && /\b(hidden|clip|auto|scroll)\b/.test(d.value)) {
          if (band) problems.push(`${where}: \`${s}\` cuts what passes the band of the filing tabs (${said(r, d)}): the focus ring of a tab passes it`);
          if (row && (/^overflow(-x|-inline)?$/.test(d.property) && /^(hidden|clip)$/.test(splitTop(d.value, ' ')[0]))) problems.push(`${where}: \`${s}\` cuts the row of the filing tabs without scrolling it (${said(r, d)}): a tab out of its box, and its ring, could never be seen`);
        }
      }
    }
  }

  // The row: its scroll, its room for the ring.
  const exact = (selector) => rules.filter((r) => r.selectors.some((sel) => unscoped(sel) === selector));
  const rowRules = exact(TABS_ROW);
  if (!rowRules.length) return [...problems, `${where}: no rule styles the row of the filing tabs (\`${TABS_ROW}\`)`];
  const reach = ringReach(rules);
  if (reach === null) return [...problems, `${where}: no rule draws the focus ring of \`${FOCUS_SELECTORS[0]}\`: the room of a tab's ring in the row cannot be read`];
  const lastOf = (rs, properties) => rs.filter((r) => !r.at.length).flatMap((r) => r.declarations).filter((d) => properties.includes(d.property)).pop()?.value ?? null;
  const overflow = lastOf(rowRules, ['overflow', 'overflow-x']);
  if (!overflow || !/^(auto|scroll)$/.test(splitTop(overflow, ' ')[0])) problems.push(`${where}: \`${TABS_ROW}\` has overflow-x ${JSON.stringify(overflow)}, expected auto or scroll: the row scrolls across, it never cuts a tab`);
  // Its padding and its scroll padding: the reach on each side, under every media query.
  const pad = { top: null, right: null, bottom: null, left: null };
  const scrollPad = { left: null, right: null };
  for (const r of rowRules) {
    for (const d of r.declarations) {
      const at = r.at.length ? ` (${r.at.join(' ')})` : '';
      const check = (side, value, what) => {
        if (value === null || value < reach) problems.push(`${where}: \`${TABS_ROW}\` has ${what} ${JSON.stringify(d.value)}${at}, under the ${reach} px the focus ring reaches past a tab: its ring is cut`);
      };
      if (d.property === 'padding') {
        const v = sides(d.value);
        for (const side of Object.keys(pad)) {
          check(side, v[side], `padding-${side}`);
          if (!r.at.length) pad[side] = v[side];
        }
      } else if (/^padding-(top|right|bottom|left)$/.test(d.property)) {
        const side = d.property.slice(8);
        check(side, px(d.value), d.property);
        if (!r.at.length) pad[side] = px(d.value);
      } else if (d.property === 'padding-inline' || d.property === 'padding-block') {
        const t = splitTop(d.value, ' ').map((x) => px(x));
        const [a, b] = d.property === 'padding-inline' ? ['left', 'right'] : ['top', 'bottom'];
        check(a, t[0], d.property);
        check(b, t[1] ?? t[0], d.property);
        if (!r.at.length) [pad[a], pad[b]] = [t[0], t[1] ?? t[0]];
      } else if (/^scroll-padding(-inline|-left|-right)?$/.test(d.property)) {
        const t = d.property === 'scroll-padding' ? (() => { const v = sides(d.value); return [v.left, v.right]; })() : splitTop(d.value, ' ').map((x) => px(x));
        const [left, right] = d.property === 'scroll-padding-left' ? [t[0], undefined] : d.property === 'scroll-padding-right' ? [undefined, t[0]] : [t[0], t[1] ?? t[0]];
        if (left !== undefined) check('left', left, d.property);
        if (right !== undefined) check('right', right, d.property);
        if (!r.at.length) {
          if (left !== undefined) scrollPad.left = left;
          if (right !== undefined) scrollPad.right = right;
        }
      }
    }
  }
  for (const side of Object.keys(pad)) if (pad[side] === null) problems.push(`${where}: \`${TABS_ROW}\` has no padding-${side}: the ${reach} px the focus ring reaches past a tab lie outside the row, which cuts them`);
  for (const side of Object.keys(scrollPad)) if (scrollPad[side] === null) problems.push(`${where}: \`${TABS_ROW}\` has no scroll padding on its ${side} side: a tab focused is scrolled to its edge, its ring cut`);

  // The row's height, less its padding: the room of a tab — on each band (ticket #111): the band of
  // every page, and the band of n folders behind where the root of such a page sets its own height.
  const props = rootProperties(rules);
  const piles = pileProperties(rules);
  const heightWith = (p) => {
    let v = lastOf(rowRules, ['height', 'block-size']);
    v = v === null ? null : resolveVars(v, p);
    if (v === '100%') {
      const b = lastOf(exact(TABS_BAND), ['height', 'block-size']);
      v = b === null ? null : resolveVars(b, p);
    }
    return v;
  };
  const roomOf = (h) => (h === null || px(h) === null || pad.top === null || pad.bottom === null ? null : px(h) - pad.top - pad.bottom);
  const rowHeight = heightWith(props);
  const room = roomOf(rowHeight);
  if (room === null) problems.push(`${where}: the height of the row of the filing tabs (\`${TABS_ROW}\`, or 100 % of \`${TABS_BAND}\`) is ${JSON.stringify(rowHeight)}: a fixed length is expected, so that a tab's box, and its ring, can be read inside it`);
  // The band of n folders behind: its height, said.
  const bandOf = (n) => {
    const own = piles.has(n);
    const h = own ? heightWith({ ...props, ...piles.get(n) }) : rowHeight;
    return { n, height: h, room: roomOf(h), said: `the band of ${n} folder(s) behind (${own ? `\`html:has(.file-band[data-file-pile="${n}"])\` ` : ''}${FILE_BAND_HEIGHT} ${JSON.stringify(h)})` };
  };
  for (const n of piles.keys()) if (bandOf(n).room === null) problems.push(`${where}: the height of ${bandOf(n).said} cannot be read as a fixed length: a tab's box, and its ring, cannot be read inside it`);
  // The slices the CSS draws, by depth: the top edge a state stands on tells the bands it may be on.
  const slices = sliceRules(rules, props);
  const tops = slices === null ? [] : [...slices].map(([d, decls]) => [d, px(decls.filter((x) => x.property === 'height' || x.property === 'block-size').pop()?.value ?? 'auto')]).filter(([, h]) => h !== null);
  const deepest = Math.max(0, ...tops.map(([d]) => d), ...piles.keys());

  // Each state of a tab: the base, and over it each rule whose subject is a tab, out of a user's state.
  const base = rules.filter((r) => !r.at.length && r.selectors.some((sel) => unscoped(sel) === TAB)).flatMap((r) => r.declarations);
  const states = [{ name: TAB, declarations: base }];
  for (const r of rules) {
    const sel = r.selectors.map(unscoped).find((x) => {
      const { compound, pseudo } = subject(x);
      return !pseudo && isTab(compound) && x !== TAB && !USER_STATE.test(x);
    });
    if (sel) states.push({ name: `${sel}${r.at.length ? ` (${r.at.join(' ')})` : ''}`, declarations: [...base, ...r.declarations] });
  }
  for (const state of states) {
    const value = (properties) => state.declarations.filter((d) => properties.includes(d.property)).pop()?.value ?? null;
    const margin = sides(value(['margin']) ?? '0');
    const marginTop = value(['margin-top', 'margin-block-start']);
    const marginBottom = value(['margin-bottom', 'margin-block-end']);
    const top = marginTop !== null ? px(marginTop) : margin.top;
    const bottom = marginBottom !== null ? px(marginBottom) : margin.bottom;
    const height = px(resolveVars(value(['height', 'block-size']) ?? 'auto', props));
    if (height === null) problems.push(`${where}: a filing tab (\`${state.name}\`) has no fixed height: its box, and its ring, cannot be read inside the row`);
    if (top === null || bottom === null || top < 0 || bottom < 0) problems.push(`${where}: a filing tab (\`${state.name}\`) has the margins ${JSON.stringify([marginTop ?? value(['margin']), marginBottom ?? value(['margin'])])} over and under it: a negative margin pushes the tab, and its ring, out of the row`);
    for (const d of state.declarations) {
      if ((/^(top|bottom|inset|inset-block|inset-block-start|inset-block-end)$/.test(d.property) && !/^(auto|0|0px)$/i.test(d.value)) || (/^(translate|transform)$/.test(d.property) && !WIDE.test(d.value))) {
        problems.push(`${where}: a filing tab (\`${state.name}\`) is moved (${d.property}: ${d.value}): it, and its ring, may leave the row`);
      }
    }
    if (room === null || height === null || top === null || bottom === null) continue;
    // The bands it may stand on: standing on the slice of depth d, those of d folders behind or more
    // the CSS draws slices for; standing on none, every band.
    const stands = pad.bottom + bottom;
    const depth = tops.find(([, h]) => Math.abs(h - stands) < 0.01)?.[0] ?? null;
    const bands = (depth === null ? [0, ...Array.from({ length: deepest }, (_, i) => i + 1)] : Array.from({ length: Math.max(deepest, depth) - depth + 1 }, (_, i) => depth + i)).map(bandOf);
    const cut = bands.find((b) => b.room !== null && height + top + bottom > b.room + 0.01);
    if (cut) {
      const on = depth === null ? 'on no slice' : `on the slice of depth ${depth}`;
      problems.push(`${where}: a filing tab (\`${state.name}\`) takes ${+(height + top + bottom).toFixed(2)} px of height, its margins with it, in a row that gives ${+cut.room.toFixed(2)} px inside its padding — standing ${on}, on ${cut.said}: it, and its ring, are cut`);
    }
  }
  return problems;
}

// --- The ground of the band of the filing tabs, and of its tabs (ticket #96, then #102) ---------------

/**
 * The paper textures the band of the filing tabs and its tabs may lie on (ticket #102: no flat
 * colour, the paper as a texture laid on), each with the colour it lies on: the page's paper
 * (src/layouts/V2Layout.astro, `html`) and the card's (src/components/v2/Block.astro, `.block::before`).
 */
export const FILE_BAND_GROUNDS = Object.freeze({ '/texture/papier-creme.webp': 'cream', '/texture/papier-carte.webp': 'paper' });

/** The colour of the folders (ticket #104): the folder in front, its open tab, the folders behind — their tabs, the slices of the pile. */
export const FOLDER_COLOUR = 'manila';

/** A length along an axis of `whole` px: a length, a percentage, a calc() adding and subtracting them, `auto` (the whole); null when unreadable. */
function along(value, whole) {
  const t = String(value).trim();
  if (/^auto$/i.test(t)) return whole;
  const term = (x) => {
    const pct = x.match(/^([-+]?(?:\d+\.?\d*|\.\d+))%$/);
    return pct ? (parseFloat(pct[1]) / 100) * whole : px(x);
  };
  const calc = t.match(/^calc\((.*)\)$/is);
  if (!calc) return term(t);
  const tokens = calc[1].trim().split(/\s+/);
  let total = term(tokens[0]);
  for (let i = 1; i < tokens.length && total !== null; i += 2) {
    const next = tokens[i + 1] === undefined ? null : term(tokens[i + 1]);
    if (next === null || !/^[+-]$/.test(tokens[i])) return null;
    total += tokens[i] === '+' ? next : -next;
  }
  return total;
}

/** The colour of a gradient: whether every stop is opaque, and their tokens (null for a stop that is none). Null when not a gradient or unreadable. */
function gradientOf(image) {
  const m = image.trim().match(/^(?:repeating-)?(?:linear|radial|conic)-gradient\(([\s\S]*)\)$/i);
  if (!m) return null;
  const stops = [];
  for (const [k, arg] of splitTop(m[1], ',').entries()) {
    const first = splitTop(arg.trim(), ' ')[0] ?? '';
    const colour = colourOf(first);
    if (colour) stops.push(colour);
    else if (k === 0 || along(arg, 100) !== null) continue; // the direction, the shape, a colour hint
    else return null;
  }
  if (!stops.length) return null;
  const tokens = stops.map(tokenOfColour);
  return { opaque: stops.every((c) => c.a === 1), token: tokens.every((t) => t && t === tokens[0]) ? tokens[0] : null };
}

/** The token an opaque colour is (its rgb), or null. */
function tokenOfColour(c) {
  if (!c || c.a !== 1) return null;
  return Object.keys(PALETTE).find((name) => {
    const want = parseColour(PALETTE[name]);
    return ['r', 'g', 'b'].every((ch) => Math.abs(c[ch] - want[ch]) < 0.5);
  }) ?? null;
}

/** Where a layer lies along each axis: its start, px, from its position's value, its size and the whole (both px). */
function layerStart(position, size, whole) {
  const t = splitTop(position.trim(), ' ');
  const isX = (k) => /^(left|right)$/i.test(k);
  const isY = (k) => /^(top|bottom)$/i.test(k);
  const isKey = (k) => isX(k) || isY(k) || /^center$/i.test(k);
  const out = { x: null, y: null };
  if (t.length <= 2) {
    let [a, b = 'center'] = t;
    if (isY(a) || isX(b)) [a, b] = [b, a];
    out.x = { edge: null, value: a };
    out.y = { edge: null, value: b };
  } else {
    const pending = [];
    for (let i = 0; i < t.length; i++) {
      const k = t[i];
      if (!isKey(k)) return null;
      const offset = t[i + 1] !== undefined && !isKey(t[i + 1]) ? t[++i] : null;
      if (isX(k)) out.x = { edge: k.toLowerCase(), value: offset ?? '0' };
      else if (isY(k)) out.y = { edge: k.toLowerCase(), value: offset ?? '0' };
      else pending.push({ edge: null, value: 'center' });
    }
    out.x ??= pending.shift() ?? { edge: null, value: 'center' };
    out.y ??= pending.shift() ?? { edge: null, value: 'center' };
  }
  const resolve = ({ edge, value }, size, whole) => {
    const free = whole - size;
    const keyword = { left: 0, top: 0, center: free / 2, right: free, bottom: free }[String(value).toLowerCase()];
    const offset = keyword !== undefined ? keyword : /%$/.test(value) ? (parseFloat(value) / 100) * free : px(value);
    if (offset === null || Number.isNaN(offset)) return null;
    return edge === 'right' || edge === 'bottom' ? free - offset : offset;
  };
  return { x: (width, w) => resolve(out.x, w, width), y: resolve(out.y, size, whole) };
}

/** The `index`th value of a comma-separated list of layers, the list repeated as CSS repeats it. */
const nthLayer = (list, index, fallback) => {
  const values = list === null ? [] : splitTop(list, ',');
  return values.length ? values[index % values.length].trim() : fallback;
};

/** A layer of the `background` shorthand, its `/` (between its position and its size) set apart by spaces — never one inside a function. */
function slashApart(layer) {
  let depth = 0;
  let out = '';
  for (const c of layer) {
    if (c === '(') depth++;
    else if (c === ')') depth--;
    out += c === '/' && depth === 0 ? ' / ' : c;
  }
  return out;
}

/** The layers of a background, top first, from the declarations of a rule set in order (its shorthand too): { color, layers: [{ image, size, position, repeat }], clip }. */
function backgroundOf(declarations) {
  const b = { color: null, image: null, size: null, position: null, repeat: null, clip: null, unread: [] };
  for (const d of declarations) {
    if (d.property === 'background') {
      if (WIDE.test(d.value)) {
        Object.assign(b, { color: null, image: null, size: null, position: null, repeat: null, clip: null });
        continue;
      }
      const layers = splitTop(d.value, ',');
      const parts = { image: [], size: [], position: [], repeat: [], clip: [] };
      b.color = null;
      layers.forEach((layer, k) => {
        const tokens = splitTop(slashApart(layer), ' ').filter(Boolean);
        let image = 'none';
        const position = [];
        const size = [];
        const repeat = [];
        const boxes = [];
        let afterSlash = false;
        for (const token of tokens) {
          if (token === '/') afterSlash = true;
          else if (/^(none|url\(|(repeating-)?(linear|radial|conic)-gradient\()/i.test(token)) image = token;
          else if (/^(repeat|no-repeat|repeat-x|repeat-y|space|round)$/i.test(token)) repeat.push(token);
          else if (/^(border-box|padding-box|content-box|text)$/i.test(token)) boxes.push(token);
          else if (/^(scroll|fixed|local)$/i.test(token)) continue;
          else if (afterSlash && size.length < 2 && (along(token, 100) !== null || /^(cover|contain)$/i.test(token))) size.push(token);
          else if (!afterSlash && position.length < 4 && (along(token, 100) !== null || /^(left|right|top|bottom|center)$/i.test(token))) position.push(token);
          else if (k === layers.length - 1 && colourOf(token)) b.color = token;
          else b.unread.push(`background: ${d.value}`);
        }
        parts.image.push(image);
        parts.size.push(size.join(' ') || 'auto');
        parts.position.push(position.join(' ') || '0% 0%');
        parts.repeat.push(repeat.join(' ') || 'repeat');
        parts.clip.push(boxes[boxes.length - 1] ?? 'border-box');
      });
      for (const key of Object.keys(parts)) b[key] = parts[key].join(', ');
    } else if (d.property === 'background-color') b.color = d.value;
    else if (d.property === 'background-image') b.image = d.value;
    else if (d.property === 'background-size') b.size = d.value;
    else if (d.property === 'background-position') b.position = d.value;
    else if (d.property === 'background-position-y' || d.property === 'background-position-x') b.unread.push(`${d.property}: ${d.value}`);
    else if (d.property === 'background-repeat') b.repeat = d.value;
    else if (d.property === 'background-clip') b.clip = d.value;
  }
  const images = b.image === null || /^none$/i.test(b.image.trim()) ? [] : splitTop(b.image, ',').map((x) => x.trim());
  const layers = images.map((image, k) => ({ image, size: nthLayer(b.size, k, 'auto'), position: nthLayer(b.position, k, '0% 0%'), repeat: nthLayer(b.repeat, k, 'repeat'), clip: nthLayer(b.clip, k, 'border-box') }));
  return { color: b.color, layers, clip: nthLayer(b.clip, Math.max(0, images.length - 1), 'border-box'), unread: b.unread };
}

/**
 * What paints the band at the depth `y` px from its top, across its whole width — { opaque, token,
 * what }: opaque when a layer covering that line is (a gradient whose every stop is opaque) or its
 * background colour is; its token the one of what is seen there, the topmost layer covering it, else
 * the colour. A layer whose place cannot be read never counts as covering, and leaves the colour seen
 * unknown.
 */
function groundAt(background, y, height) {
  let opaque = false;
  let token;
  let what = null;
  const see = (t, w) => {
    if (token === undefined) [token, what] = [t, w];
  };
  for (const layer of background.layers) {
    const [wv, hv = 'auto'] = /^(cover|contain)$/i.test(layer.size) ? ['100%', '100%'] : splitTop(layer.size, ' ');
    const h = along(hv, height);
    const place = h === null ? null : layerStart(layer.position, h, height);
    const [rx, ry = rx] = splitTop(layer.repeat.replace(/^repeat-x$/i, 'repeat no-repeat').replace(/^repeat-y$/i, 'no-repeat repeat'), ' ');
    const repeats = (r) => !/^no-repeat$/i.test(r);
    const gradient = gradientOf(layer.image);
    const named = `the layer ${layer.image} (${layer.size}, ${layer.position}, ${layer.repeat})`;
    if (!/^(border-box|padding-box)$/i.test(layer.clip) || place === null || place.y === null) {
      see(null, `${named}, ${place === null || place.y === null ? 'whose place cannot be read' : `clipped to its ${layer.clip}`}`);
      continue;
    }
    if (!(repeats(ry) ? h > 0 : y >= place.y && y < place.y + h)) continue;
    // Across: the whole width, at the narrowest and the widest band; a narrower layer leaves the
    // rest of its line to the layers under it.
    const across = [320, 1600].every((width) => {
      const w = along(wv, width);
      const x = w === null ? null : place.x(width, w);
      return w !== null && (repeats(rx) ? w > 0 : x !== null && x <= 0 && x + w >= width);
    });
    if (!across) continue;
    if (gradient === null) {
      see(null, `${named}, not a gradient whose colours can be read`);
      continue;
    }
    see(gradient.opaque ? gradient.token : null, named);
    if (gradient.opaque) opaque = true;
  }
  const colour = background.color === null ? null : colourOf(background.color);
  const colourWhat = background.color === null ? 'no layer and no background colour' : `the background colour ${background.color}`;
  if (colour && colour.a === 1) opaque = true;
  see(tokenOfColour(colour), colourWhat);
  return { opaque, token, what: opaque ? what : what === colourWhat ? what : `${what}, over ${colourWhat}` };
}

/** A value as compared: its spaces and quotes evened out; null stays null. */
const norm = (v) => (v === null || v === undefined ? null : String(v).replace(/\s+/g, ' ').replace(/(['"])(.*?)\1/g, '$2').trim().toLowerCase());

/** The URL of a `url()` image, its quotes off; null for anything else. */
function urlOf(image) {
  const m = String(image).trim().match(/^url\(\s*(['"]?)(.*?)\1\s*\)$/i);
  return m ? m[2] : null;
}

/** The states of the filing tabs: their base (the rules naming exactly `.file-tab`), and over it each rule whose subject is a tab, out of a user's state — { name, rule, declarations }. */
function tabStates(rules) {
  const base = rules.filter((r) => !r.at.length && r.selectors.some((sel) => unscoped(sel) === TAB)).flatMap((r) => r.declarations);
  const states = [{ name: TAB, rule: null, declarations: base }];
  for (const r of rules) {
    const sel = r.selectors.map(unscoped).find((x) => {
      const { compound, pseudo } = subject(x);
      return !pseudo && isTab(compound) && x !== TAB && !USER_STATE.test(x);
    });
    if (sel) states.push({ name: `${sel}${r.at.length ? ` (${r.at.join(' ')})` : ''}`, rule: r, declarations: [...base, ...r.declarations] });
  }
  return states;
}

/** Whether a set of declarations draws an orange line on the top of its box (the open tab's). */
const orangeTop = (decls) => {
  const v = decls.filter((d) => d.property === 'border-top' || d.property === 'border-top-color').pop();
  return !!v && splitTop(v.value, ' ').some((t) => isToken(t, 'orange'));
};

/**
 * The problems of the ground of the band of the filing tabs and of its tabs in the CSS a product page
 * is served with (THE GROUND OF THE BAND, above; tickets #96, #102): the band, in every state (the
 * rules whose subject is the band, out of a user's state, over its own), is opaque at every line of
 * its height across its whole width — nothing of the block scrolling under the stuck band shows
 * through —, and its ground is one of the paper textures of FILE_BAND_GROUNDS over its own colour,
 * nothing else: no flat colour, no gradient (the dark strip and the edge of ticket #96 are gone);
 * every state of a tab (THE FILING TABS) lies on an opaque colour of the palette under a paper texture
 * of FILE_BAND_GROUNDS — never a flat colour alone, never translucent. A layer, a colour or a place
 * that cannot be read is said, never passed.
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function fileBandGroundProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  const props = rootProperties(rules);
  const exact = (selector) => rules.filter((r) => !r.at.length && r.selectors.some((sel) => unscoped(sel) === selector));
  const lastOf = (decls, properties) => decls.filter((d) => properties.includes(d.property)).pop()?.value ?? null;
  const bandBase = exact(TABS_BAND).flatMap((r) => r.declarations);
  if (!bandBase.length) return [`${where}: no rule styles the band of the filing tabs (\`${TABS_BAND}\`)`];
  const height = px(resolveVars(lastOf(bandBase, ['height', 'block-size']) ?? 'auto', props));
  if (height === null) return [`${where}: the band of the filing tabs (\`${TABS_BAND}\`) has the height ${JSON.stringify(lastOf(bandBase, ['height', 'block-size']))}: a fixed length is expected, so that its ground can be read`];
  const textures = Object.keys(FILE_BAND_GROUNDS);
  const grounds = textures.map((t) => `url(${t}) over --${FILE_BAND_GROUNDS[t]}`).join(' or ');

  // Each state of the band: its own rules, and over them each rule whose subject is the band.
  const states = [{ name: TABS_BAND, declarations: bandBase }];
  for (const r of rules) {
    const sel = r.selectors.map(unscoped).find((x) => {
      const { compound, pseudo } = subject(x);
      return !pseudo && hasClass(compound.replace(/\([^()]*\)/g, ''), 'file-band') && !USER_STATE.test(x) && (x !== TABS_BAND || r.at.length);
    });
    if (sel) states.push({ name: `${sel}${r.at.length ? ` (${r.at.join(' ')})` : ''}`, declarations: [...bandBase, ...r.declarations] });
  }
  for (const state of states) {
    const opacity = lastOf(state.declarations, ['opacity']);
    if (opacity !== null && !(parseFloat(opacity) >= 1 || /^100%$/.test(opacity.trim()))) problems.push(`${where}: the band of the filing tabs (\`${state.name}\`) has the opacity ${opacity}: what scrolls under it shows through`);
    const background = backgroundOf(state.declarations.map((d) => ({ ...d, value: resolveVars(d.value, props) })));
    for (const u of background.unread) problems.push(`${where}: the ground of the band of the filing tabs (\`${state.name}\`) cannot be read (${u}): its opacity is not passed`);
    // Its lines, every quarter of a pixel, read in their middle; the failures said as runs.
    const runs = [];
    for (let y = 0; y < height - 1e-9; y += 0.25) {
      const g = groundAt(background, y + 0.125, height);
      const fault = g.opaque ? null : `not opaque (${g.what})`;
      const last = runs[runs.length - 1];
      if (fault && last && last.fault === fault && Math.abs(last.to - y) < 1e-9) last.to = y + 0.25;
      else if (fault) runs.push({ from: y, to: y + 0.25, fault });
    }
    for (const run of runs) {
      problems.push(`${where}: the band of the filing tabs (\`${state.name}\`) is ${run.fault} from ${+run.from.toFixed(2)} to ${+run.to.toFixed(2)} px under its top: expected opaque from its top to its bottom (${height} px) — nothing scrolling under the stuck band shows through`);
    }
    // Its ground: a paper texture over its colour, nothing else.
    const others = background.layers.filter((l) => !textures.includes(urlOf(l.image)));
    for (const l of others) problems.push(`${where}: the band of the filing tabs (\`${state.name}\`) carries the layer ${l.image}: its ground is the paper's texture alone (${grounds}) — no flat colour, no strip, no edge drawn across it (ticket #102)`);
    const papers = background.layers.filter((l) => textures.includes(urlOf(l.image)));
    if (!papers.length) problems.push(`${where}: the band of the filing tabs (\`${state.name}\`) has no paper texture, a flat colour: expected ${grounds} (ticket #102)`);
    for (const l of papers) {
      const want = FILE_BAND_GROUNDS[urlOf(l.image)];
      if (/^no-repeat$/i.test(l.repeat.trim()) || !/^auto(\s+auto)?$/i.test(l.size.trim())) problems.push(`${where}: the paper texture of the band of the filing tabs (\`${state.name}\`) is laid ${l.size}, ${l.repeat}: expected the tile at its own size, repeated over the whole band`);
      if (background.color === null || !isToken(background.color, want)) problems.push(`${where}: the paper texture ${l.image} of the band of the filing tabs (\`${state.name}\`) lies on ${JSON.stringify(background.color)}, expected var(--${want}), opaque, its own paper`);
    }
  }

  // Each state of a tab: an opaque colour of the palette under a paper texture.
  for (const state of tabStates(rules)) {
    const opacity = lastOf(state.declarations, ['opacity']);
    if (opacity !== null && !(parseFloat(opacity) >= 1 || /^100%$/.test(opacity.trim()))) problems.push(`${where}: a filing tab (\`${state.name}\`) has the opacity ${opacity}: what scrolls under the band shows through it`);
    const background = backgroundOf(state.declarations.map((d) => ({ ...d, value: resolveVars(d.value, props) })));
    for (const u of background.unread) problems.push(`${where}: the ground of a filing tab (\`${state.name}\`) cannot be read (${u})`);
    const colour = background.color === null ? null : colourOf(background.color);
    if (!colour || colour.a !== 1 || tokenOfColour(colour) === null) problems.push(`${where}: a filing tab (\`${state.name}\`) lies on ${JSON.stringify(background.color)}: expected an opaque colour of the palette, under a paper texture`);
    const layers = background.layers.map((l) => urlOf(l.image));
    if (!layers.length || layers.some((u) => !textures.includes(u))) problems.push(`${where}: a filing tab (\`${state.name}\`) has the ground ${JSON.stringify(background.layers.map((l) => l.image).join(', ') || 'none')}: expected a paper texture (${textures.join(' or ')}) over its colour — never a flat colour (ticket #102)`);
    // A folder's tab: on the manila (ticket #104), the paper's tiles multiplied over it — in a normal
    // blend the opaque tile alone would show, never the manila.
    if (colour && colour.a === 1 && !isToken(background.color, FOLDER_COLOUR)) problems.push(`${where}: a filing tab (\`${state.name}\`) lies on ${JSON.stringify(background.color)}: expected var(--${FOLDER_COLOUR}), the tab of a manila folder (ticket #104)`);
    const blend = lastOf(state.declarations, ['background-blend-mode']);
    if (layers.length && (blend === null || splitTop(blend, ',').some((b) => !/^multiply$/i.test(b.trim())))) problems.push(`${where}: a filing tab (\`${state.name}\`) lays its paper ${blend === null ? 'in a normal blend' : `in the blend ${blend}`} over its colour: expected multiply — the paper's tile is opaque, and alone it hides the ${FOLDER_COLOUR} (ticket #104)`);
  }
  return problems;
}

// --- The join of the open tab with the folder (ticket #102, then #104) ------------------------------

/** The sheets: their column (the band, then the folder), and the folder, the parent of the blocks (src/pages/[slug]/index.astro). */
export const SHEETS = '.sheets';
export const FILE_SHEETS = '.file-sheets';
/** The card of a block: its ground and its edge (src/components/v2/Block.astro). */
export const CARD = '.block::before';
/** The sheet, the block shown in the folder (src/components/v2/Block.astro): its class. */
export const SHEET_CLASS = 'block';

const BORDER_STYLES = /^(none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset)$/i;
const BORDER_WIDTHS = { thin: 1, medium: 3, thick: 5 };
const SIDES = ['top', 'right', 'bottom', 'left'];

/** The four sides of a box's border from declarations in the cascade's order: { top: { width, style, color }, … } (the initial: medium, none, currentcolor). */
function bordersOf(declarations) {
  const b = Object.fromEntries(SIDES.map((s) => [s, { width: 3, style: 'none', color: 'currentcolor' }]));
  const line = (value) => {
    const out = { width: 3, style: 'none', color: 'currentcolor' };
    for (const t of splitTop(value, ' ')) {
      if (BORDER_STYLES.test(t)) out.style = t.toLowerCase();
      else if (px(t) !== null) out.width = px(t);
      else if (BORDER_WIDTHS[t.toLowerCase()]) out.width = BORDER_WIDTHS[t.toLowerCase()];
      else out.color = t;
    }
    return out;
  };
  const four = (value) => {
    const t = splitTop(value, ' ');
    return { top: t[0], right: t[1] ?? t[0], bottom: t[2] ?? t[0], left: t[3] ?? t[1] ?? t[0] };
  };
  const two = (value) => {
    const t = splitTop(value, ' ');
    return [t[0], t[1] ?? t[0]];
  };
  const part = { width: (v) => px(v) ?? BORDER_WIDTHS[v.toLowerCase()] ?? null, style: (v) => v.toLowerCase(), color: (v) => v };
  const logical = { 'inline-start': 'left', 'inline-end': 'right', 'block-start': 'top', 'block-end': 'bottom' };
  for (const { property, value } of declarations) {
    const v = value.trim();
    let m;
    if (property === 'border') {
      if (WIDE.test(v)) for (const s of SIDES) b[s] = { width: 0, style: 'none', color: 'currentcolor' };
      else for (const s of SIDES) b[s] = line(v);
    } else if ((m = property.match(/^border-(top|right|bottom|left|inline-start|inline-end|block-start|block-end)$/))) {
      b[logical[m[1]] ?? m[1]] = WIDE.test(v) ? { width: 0, style: 'none', color: 'currentcolor' } : line(v);
    } else if ((m = property.match(/^border-(inline|block)$/))) {
      const [a, c] = m[1] === 'inline' ? ['left', 'right'] : ['top', 'bottom'];
      b[a] = b[c] = WIDE.test(v) ? { width: 0, style: 'none', color: 'currentcolor' } : line(v);
    } else if ((m = property.match(/^border-(width|style|color)$/))) {
      const sides = four(v);
      for (const s of SIDES) b[s][m[1]] = part[m[1]](sides[s]);
    } else if ((m = property.match(/^border-(top|right|bottom|left|inline-start|inline-end|block-start|block-end)-(width|style|color)$/))) {
      b[logical[m[1]] ?? m[1]][m[2]] = part[m[2]](v);
    } else if ((m = property.match(/^border-(inline|block)-(width|style|color)$/))) {
      const [a, c] = m[1] === 'inline' ? ['left', 'right'] : ['top', 'bottom'];
      [b[a][m[2]], b[c][m[2]]] = two(v).map(part[m[2]]);
    }
  }
  return b;
}

/** Whether a side of a border is drawn: a width over 0, a style that draws, a colour that is not transparent. */
const drawn = (side) => side.width !== 0 && !/^(none|hidden)$/.test(side.style) && !(colourOf(side.color)?.a === 0);
/** A side of a border said. */
const sideSaid = (side) => (drawn(side) ? `${side.width}px ${side.style} ${side.color}` : 'none');
/** Two sides of a border alike: both not drawn, or the same width and the same colour. */
const sameSide = (a, b) => (!drawn(a) && !drawn(b)) || (drawn(a) && drawn(b) && Math.abs(a.width - b.width) < 0.01 && a.style === b.style && colourOf(a.color) !== null && JSON.stringify(colourOf(a.color)) === JSON.stringify(colourOf(b.color)));

/** A ground as compared: its colour, its image and its blending, each normalised (the blending `normal` when none is written). */
const groundOf = (decls) => {
  const last = (p) => decls.filter((d) => d.property === p).pop()?.value ?? null;
  return { color: norm(last('background-color')), image: norm(last('background-image')), blend: norm(last('background-blend-mode')) ?? 'normal' };
};
const groundSaid = (g) => `${g.color} under ${g.image}${g.blend === 'normal' ? '' : `, ${g.blend}`}`;
const sameGround = (a, b) => a.color === b.color && a.image === b.image && a.blend === b.blend;

/**
 * The problems of the join of the open filing tab with the folder in front, in the CSS a product page
 * is served with (THE JOIN OF THE OPEN TAB, above; tickets #102, #104): the open tab (each rule whose
 * subject is a tab, out of a user's state, that draws an orange line on its top) lies on the folder's
 * ground — the colour, the texture and the blending of `.file-sheets` —, its side borders are the
 * folder's edge, its bottom border is not drawn; its join (an ::after or a ::before of each of its
 * selectors, over the join of every tab with its folder, `.file-tab::after` (ticket #111, filePileProblems), and of no other
 * tab's) carries the same ground and the same sides, no top nor bottom
 * border, its sides on the tab's, from the tab's bottom (no gap) down to the bottom of the row, which
 * is the band's (its height 100 %, the band without bottom padding), at least; and between the band
 * and the folder nothing: the sheets without gap, the band without margin under it, the folder without
 * margin nor border over it — or its top edge slid under the band, which is over it, by a margin of
 * exactly minus its width (ticket #109: the band draws it, fileFolderEdgeProblems); and the sheet
 * (`.block`, each rule whose subject it is, under any media query) without a margin over it: it lies
 * in its folder by the folder's padding alone. The geometry is read from the CSS: the tab's height and borders, its
 * margin under it, the row's bottom padding, the join's `top`, `bottom`, `height`, `left`, `right`
 * (lengths, percentages of the tab's padding box). What cannot be read is said, never passed.
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function fileTabJoinProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  const props = rootProperties(rules);
  const resolved = (decls) => decls.map((d) => ({ ...d, value: resolveVars(d.value, props) }));
  const exact = (selector) => rules.filter((r) => !r.at.length && r.selectors.some((sel) => unscoped(sel) === selector));
  const declarationsOf = (rs) => resolved(rs.flatMap((r) => r.declarations));
  const lastOf = (decls, properties) => decls.filter((d) => properties.includes(d.property)).pop()?.value ?? null;

  // The folder's ground and edge.
  const folder = declarationsOf(exact(FILE_SHEETS));
  const folderGround = groundOf(folder);
  const folderEdge = bordersOf(folder);
  if (folderGround.color === null || folderGround.image === null || !drawn(folderEdge.left)) return [`${where}: the folder (\`${FILE_SHEETS}\`) has the ground ${JSON.stringify([folderGround.color, folderGround.image])} and the edge ${sideSaid(folderEdge.left)}: the ground and the edge the open tab joins cannot be read`];
  const groundProblems = (decls, what) => {
    const out = [];
    const g = groundOf(decls);
    if (!sameGround(g, folderGround)) out.push(`${where}: ${what} lies on ${groundSaid(g)}, expected the folder's ground (${groundSaid(folderGround)}): the open tab is one with the folder in front`);
    if (decls.some((d) => d.property === 'background')) out.push(`${where}: ${what} writes its ground with the shorthand \`background\`: expected background-color and background-image, as the folder's`);
    return out;
  };

  // The open tab.
  const base = declarationsOf(exact(TAB));
  const open = tabStates(rules).filter((s) => s.rule && orangeTop(s.rule.declarations));
  if (!open.length) return [`${where}: no rule opens a filing tab (an orange line on its top): its join with the folder cannot be read`];
  const openSelectors = new Set(open.flatMap((s) => s.rule.selectors.map(unscoped).filter((x) => !subject(x).pseudo && isTab(subject(x).compound))));

  // The row's bottom: the band's.
  const band = declarationsOf(exact(TABS_BAND));
  const row = declarationsOf(exact(TABS_ROW));
  const rowHeight = lastOf(row, ['height', 'block-size']);
  const bandHeight = px(lastOf(band, ['height', 'block-size']) ?? 'auto');
  const sideOf = (decls, side, shorthand, longhands) => {
    const d = decls.filter((x) => x.property === shorthand || longhands.includes(x.property)).pop();
    if (!d) return 0;
    if (d.property === shorthand) return sides(d.value)[side];
    if (/-(block|inline)$/.test(d.property)) {
      const t = splitTop(d.value, ' ').map((x) => px(x));
      return /^(top|left)$/.test(side) ? t[0] : t[1] ?? t[0];
    }
    return px(d.value);
  };
  const bandPadBottom = sideOf(band, 'bottom', 'padding', ['padding-bottom', 'padding-block', 'padding-block-end']);
  const rowPadBottom = sideOf(row, 'bottom', 'padding', ['padding-bottom', 'padding-block', 'padding-block-end']);
  if (!(rowHeight === '100%' || (px(rowHeight ?? 'auto') !== null && bandHeight !== null && Math.abs(px(rowHeight) - bandHeight) < 0.01))) problems.push(`${where}: the row of the filing tabs (\`${TABS_ROW}\`) has the height ${JSON.stringify(rowHeight)}: expected the band's (100 %), so that its bottom is the band's, the top of the folder`);
  if (bandPadBottom === null || bandPadBottom > 0.01) problems.push(`${where}: the band of the filing tabs (\`${TABS_BAND}\`) has ${JSON.stringify(bandPadBottom)} px of padding under the row: a gap the open tab's join cannot cross (the row clips it) between the tab and the folder`);
  if (rowPadBottom === null) problems.push(`${where}: the bottom padding of the row of the filing tabs (\`${TABS_ROW}\`) cannot be read`);

  // Between the band and the folder: nothing.
  const sheets = declarationsOf(exact(SHEETS));
  const fileSheets = folder;
  const gap = (() => {
    const d = sheets.filter((x) => ['gap', 'row-gap', 'grid-gap', 'grid-row-gap'].includes(x.property)).pop();
    if (!d || /^normal$/i.test(d.value.trim())) return 0;
    return px(splitTop(d.value, ' ')[0]);
  })();
  const between = [
    [`the gap of the sheets (\`${SHEETS}\`)`, gap],
    [`the margin under the band (\`${TABS_BAND}\`)`, sideOf(band, 'bottom', 'margin', ['margin-bottom', 'margin-block', 'margin-block-end'])],
  ];
  for (const [what, value] of between) if (value === null || Math.abs(value) > 0.01) problems.push(`${where}: ${what} is ${JSON.stringify(value)} px: expected nothing between the band and the folder in front — the open tab comes down onto it, no line across`);
  // The folder's top: on the band's bottom, nothing over it — or its top edge (ticket #109: the folder
  // edged all around) slid under the band by its margin, exactly its width, the band painting over it
  // (positioned, a positive z-index; opaque: fileBandGroundProblems): its edge never shows under the
  // open tab, whose join cannot pass the band's bottom (the row clips it). The band draws that edge in
  // its place, the join over it: fileFolderEdgeProblems.
  const folderMargin = sideOf(fileSheets, 'top', 'margin', ['margin-top', 'margin-block', 'margin-block-start']);
  const folderTop = drawn(folderEdge.top) ? folderEdge.top.width : 0;
  if (folderMargin === null || Math.abs(folderMargin + folderTop) > 0.01) {
    problems.push(`${where}: the folder (\`${FILE_SHEETS}\`) has ${JSON.stringify(folderMargin)} px of margin over it and a top edge of ${folderTop} px: expected its top on the band's bottom — no margin, no edge, or its edge slid under the band by a margin of minus its width — else ${folderMargin !== null && folderMargin + folderTop > 0 ? 'a line or a gap across, under the open tab' : 'the folder runs under the band'}`);
  } else if (folderTop > 0.01) {
    const position = lastOf(band, ['position']);
    const z = lastOf(band, ['z-index']);
    if (!/^(relative|absolute|sticky|fixed)$/i.test(position ?? '') || z === null || !/^\d+$/.test(z.trim()) || Number(z) <= 0) problems.push(`${where}: the folder's top edge (\`${FILE_SHEETS}\`, ${folderTop} px) lies under the band, which has the position ${JSON.stringify(position)} and the z-index ${JSON.stringify(z)}: expected the band positioned over it (a positive z-index), or its edge shows across, under the open tab`);
  }

  // The sheet in the folder (ticket #104): `--sheet-gap` under the folder's top, by the folder's
  // padding alone — a margin over it, under any media query, would take it off its folder (or, below
  // zero, pull it up under the band), and THE SHEET'S BAND, stuck at the gap under the band, would no
  // longer lie where the sheet starts.
  for (const r of rules) {
    for (const s of r.selectors.map(unscoped)) {
      const { compound, pseudo } = subject(s);
      if (pseudo || !hasClass(compound, SHEET_CLASS)) continue;
      const margin = sideOf(resolved(r.declarations), 'top', 'margin', ['margin-top', 'margin-block', 'margin-block-start']);
      if (margin === null || Math.abs(margin) > 0.01) problems.push(`${where}: \`${s}\`${r.at.length ? ` (${r.at.join(' ')})` : ''} gives the sheet (\`.${SHEET_CLASS}\`) ${JSON.stringify(margin)} px of margin over it: expected none — the sheet lies in its folder by the folder's padding alone, else it comes off its folder, under the open tab`);
    }
  }

  // The joins: on the open tab's selectors — over the join every tab has with its folder (ticket
  // #111: the ::after of \`.file-tab\` itself, a closed tab's, filePileProblems'), which they replace —,
  // and on no other tab's.
  const joins = new Map();
  const tabJoin = [];
  for (const r of rules) {
    for (const s of r.selectors.map(unscoped)) {
      const { compound, pseudo } = subject(s);
      if (!isTab(compound) || (pseudo !== 'after' && pseudo !== 'before') || USER_STATE.test(s)) continue;
      const content = lastOf(r.declarations, ['content']);
      if (content === null || /^(none|normal)$/i.test(content.trim())) continue;
      const of = s.replace(/::?(before|after)$/i, '');
      if (of === TAB && !r.at.length) {
        tabJoin.push(...resolved(r.declarations));
        continue;
      }
      if (!openSelectors.has(of)) {
        problems.push(`${where}: \`${s}\`${r.at.length ? ` (${r.at.join(' ')})` : ''} draws on a filing tab that is not open: only the open tab is one with the folder in front; a closed tab is a folder behind, its join with its folder the one of every tab (\`${TAB}::after\`)`);
        continue;
      }
      if (!joins.has(of)) joins.set(of, []);
      joins.get(of).push(...resolved(r.declarations));
    }
  }
  for (const [of, decls] of joins) joins.set(of, [...tabJoin, ...decls]);
  const said = new Set();
  const say = (text) => {
    if (!said.has(text)) {
      said.add(text);
      problems.push(text);
    }
  };
  for (const state of open) {
    const sel = state.rule.selectors.map(unscoped).find((x) => openSelectors.has(x));
    const decls = resolved(state.declarations);
    const what = `the open filing tab (\`${state.name}\`)`;
    for (const p of groundProblems(decls, what)) say(p);
    const edge = bordersOf(decls);
    for (const side of ['left', 'right']) if (!sameSide(edge[side], folderEdge.left)) say(`${where}: ${what} has the ${side} border ${sideSaid(edge[side])}, expected the folder's edge (${sideSaid(folderEdge.left)}): its brown edge continues the folder's`);
    const clip = lastOf(decls, ['background-clip']);
    if (drawn(edge.bottom)) say(`${where}: ${what} draws its bottom border (${sideSaid(edge.bottom)}): a line between the tab and the folder, expected its bottom open`);
    else if (edge.bottom.width > 0 && !/^(none|hidden)$/.test(edge.bottom.style) && clip !== null && !/^border-box$/i.test(clip.trim())) say(`${where}: ${what} has a transparent bottom border its ground does not cover (background-clip: ${clip}): a gap between the tab and the folder`);
    const position = lastOf(decls, ['position']);
    if (!/^(relative|absolute|sticky|fixed)$/i.test(position ?? '')) say(`${where}: ${what} has the position ${JSON.stringify(position)}: its join is laid against it, expected relative`);
    const height = px(lastOf(decls, ['height', 'block-size']) ?? 'auto');
    const margin = sideOf(decls, 'bottom', 'margin', ['margin-bottom', 'margin-block', 'margin-block-end']);
    const bottomWidth = /^(none|hidden)$/.test(edge.bottom.style) ? 0 : edge.bottom.width;
    const topWidth = /^(none|hidden)$/.test(edge.top.style) ? 0 : edge.top.width;
    const join = joins.get(sel);
    if (!join) {
      say(`${where}: ${what} has no join (an ::after or a ::before of its own, with a content): between its bottom and the folder, the row's ${rowPadBottom} px and its margin are left open`);
      continue;
    }
    const jwhat = `the join of the open filing tab (\`${sel}::after\`)`;
    for (const p of groundProblems(join, jwhat)) say(p);
    if (!/^absolute$/i.test(lastOf(join, ['position']) ?? '')) say(`${where}: ${jwhat} has the position ${JSON.stringify(lastOf(join, ['position']))}, expected absolute: laid under the tab`);
    const jEdge = bordersOf(join);
    for (const side of ['left', 'right']) if (!sameSide(jEdge[side], folderEdge.left)) say(`${where}: ${jwhat} has the ${side} border ${sideSaid(jEdge[side])}, expected the folder's edge (${sideSaid(folderEdge.left)}), the tab's sides continued`);
    for (const side of ['top', 'bottom']) if (drawn(jEdge[side])) say(`${where}: ${jwhat} draws its ${side} border (${sideSaid(jEdge[side])}): a line between the tab and the folder`);
    // Across: its sides on the tab's.
    for (const side of ['left', 'right']) {
      const v = lastOf(join, [side, side === 'left' ? 'inset-inline-start' : 'inset-inline-end']);
      const want = drawn(edge[side]) ? -edge[side].width : 0;
      if (v === null || px(v) === null || Math.abs(px(v) - want) > 0.01) say(`${where}: ${jwhat} has ${side} ${JSON.stringify(v)}, expected ${want}px: its brown sides on the tab's`);
    }
    // Down: from the tab's bottom to the row's, in px from the tab's bottom (its border box), downwards.
    if (height === null || margin === null || rowPadBottom === null) {
      say(`${where}: ${what} has the height ${JSON.stringify(lastOf(decls, ['height', 'block-size']))} and the margin under it ${JSON.stringify(margin)}: its join cannot be read`);
      continue;
    }
    const padTop = -height + topWidth;
    const padBottom = -bottomWidth;
    const padHeight = padBottom - padTop;
    const jTop = lastOf(join, ['top', 'inset-block-start']);
    const jBottom = lastOf(join, ['bottom', 'inset-block-end']);
    const jHeight = lastOf(join, ['height', 'block-size']);
    const vertical = ['top', 'bottom'].reduce((sum, side) => sum + (/^(none|hidden)$/.test(jEdge[side].style) ? 0 : jEdge[side].width), 0);
    const hgt = jHeight === null || /^auto$/i.test(jHeight) ? null : along(jHeight, padHeight);
    let top = jTop === null || /^auto$/i.test(jTop) ? null : along(jTop, padHeight);
    let bottom = jBottom === null || /^auto$/i.test(jBottom) ? null : along(jBottom, padHeight);
    top = top === null ? null : padTop + top;
    bottom = bottom === null ? null : padBottom - bottom;
    if (top === null && bottom !== null && hgt !== null) top = bottom - hgt - vertical;
    if (bottom === null && top !== null && hgt !== null) bottom = top + hgt + vertical;
    if (top === null || bottom === null) {
      say(`${where}: ${jwhat} is laid at top ${JSON.stringify(jTop)}, bottom ${JSON.stringify(jBottom)}, height ${JSON.stringify(jHeight)}: its place under the tab cannot be read`);
      continue;
    }
    const reach = margin + rowPadBottom;
    if (top > 0.01) say(`${where}: ${jwhat} starts ${+top.toFixed(2)} px under the tab: a gap between the tab and its join`);
    if (bottom < reach - 0.01) say(`${where}: ${jwhat} comes down ${+bottom.toFixed(2)} px under the tab, the folder is ${+reach.toFixed(2)} px under it (its margin ${margin} px, the row's bottom padding ${rowPadBottom} px): a gap of ${+(reach - bottom).toFixed(2)} px between the open tab and the folder`);
  }
  return problems;
}

// --- The folders behind, in a staircase (tickets #102, #104, then #111) ------------------------------

/** A slice: the top of a folder behind the one shown (`[data-file-slice="d"]` its depth, 1 the nearest; src/pages/[slug]/index.astro). */
export const SLICE = '.file-slice';
/**
 * The step of the staircase of the folders behind, px (the human's, 2026-12-08, ticket #111): the top
 * edge of the slice of depth d is PILE_STEP × d px over the top edge of the folder in front, from edge
 * to edge as they are drawn (ticket #113) — 4 px over it at depth 1, 4 px higher at each depth back.
 */
export const PILE_STEP = 4;

/** A selector as the slices' rules are read: scope aside, attribute values in double quotes, a pseudo-element with two colons. */
const sliceBare = (sel) => unscoped(sel).replace(/(\[[\w-]+=)'([^']*)'\]/g, '$1"$2"]').replace(/(\[[\w-]+=)([\w-]+)\]/g, '$1"$2"]').replace(/(?<!:):(before|after)\b/g, '::$1');

/**
 * The slices the CSS draws, by depth (ticket #111): `.file-slice` is the depth 1, and over it
 * `.file-slice[data-file-slice="d"]` the depth d — the rules outside any at-rule, the root's custom
 * properties resolved. A Map depth → declarations, in the order of the depths; null when no rule
 * styles a slice.
 */
function sliceRules(rules, props) {
  const of = (test) => rules.filter((r) => !r.at.length && r.selectors.some((sel) => test(sliceBare(sel)))).flatMap((r) => r.declarations).map((d) => ({ ...d, value: resolveVars(d.value, props) }));
  const base = of((sel) => sel === SLICE);
  if (!base.length) return null;
  const depths = new Set([1]);
  for (const r of rules) {
    if (r.at.length) continue;
    for (const sel of r.selectors) {
      const m = sliceBare(sel).match(/^\.file-slice\[data-file-slice="(\d+)"\]$/);
      if (m && Number(m[1]) > 0) depths.add(Number(m[1]));
    }
  }
  return new Map([...depths].sort((a, b) => a - b).map((d) => [d, [...base, ...of((sel) => sel === `${SLICE}[data-file-slice="${d}"]`)]]));
}

/**
 * The problems of the folders behind the one shown in the CSS a product page is served with (THE
 * FOLDERS BEHIND, IN A STAIRCASE, above; tickets #102, #104, then #111, the human's decisions of
 * 2026-12-08: a real folder per block, each tab on its own folder, a staircase, a step of 4 px):
 *   - THE SLICES, each the top of a folder (sliceRules: the depth 1 and each depth the CSS writes,
 *     from 1 without a gap): absolute on the band's bottom, a paper texture over an opaque colour —
 *     the closed tabs' ground —, its top edge drawn, its bottom not; in from the band's sides by the
 *     card's corner (`.block` border-radius) at least, past the card's rounded corners, and no wider
 *     than the nearer one; its height — its top edge over the band's bottom — less the height the
 *     band draws the top edge of the folder in front at (FOLDER_EDGE, its `top` against the band's
 *     height, read at a fixed distance over its bottom, else said), PILE_STEP × d px: the staircase
 *     from edge to edge as they are seen (ticket #113), another step or two slices at one level fail;
 *   - THE CLOSED TABS ON THEM: every state of a tab that is not the open one (no orange line on its
 *     top) stands on the top edge of a slice — its bottom, the row's bottom padding and its margin
 *     over the band's bottom, at the height of a slice: neither floating over its folder nor sunk
 *     into it (which slice, by the tab open, is scripts/lib/check-tabs.mjs's);
 *   - EACH CLOSED TAB ONE WITH ITS FOLDER: its bottom border not drawn; its join — the ::after (or
 *     ::before) of `.file-tab` itself, with a content: no closed tab without it — absolute, on the
 *     closed tab's ground, written in long hand, its sides the tab's edge (the slices' edge, which
 *     turns into them) laid on the tab's (left and right minus its side borders), no top nor bottom
 *     border; from the tab's bottom (its `top`, `bottom`, `height` against the tab's padding box: no
 *     gap) down over the slice's top edge at least (no line under the tab) and PILE_STEP px at most
 *     (short of the nearer folder's edge, which it would cut).
 * What cannot be read is said, never passed.
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function filePileProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  const props = rootProperties(rules);
  const resolved = (decls) => decls.map((d) => ({ ...d, value: resolveVars(d.value, props) }));
  const of = (selector) => resolved(rules.filter((r) => !r.at.length && r.selectors.some((sel) => sliceBare(sel) === selector)).flatMap((r) => r.declarations));
  const lastOf = (decls, properties) => decls.filter((d) => properties.includes(d.property)).pop()?.value ?? null;
  const slices = sliceRules(rules, props);
  if (!slices) return [`${where}: no rule styles a slice of the pile (\`${SLICE}\`)`];
  const corner = px(String(lastOf(of('.block'), ['border-radius']) ?? '').split(/\s+/)[0] || 'none');
  if (corner === null) problems.push(`${where}: the corner of the card (\`.block\` border-radius) cannot be read: how far in a slice must stand from the card's sides is not known`);
  const tabGround = (decls) => ['background-color', 'background-image', 'background-blend-mode'].map((p) => norm(lastOf(decls, [p]))).join(' | ');
  const closed = of(TAB);
  const row = of(TABS_ROW);
  const padBottom = (() => {
    const v = row.filter((d) => ['padding', 'padding-bottom', 'padding-block'].includes(d.property)).pop();
    if (!v) return 0;
    if (v.property === 'padding') return sides(v.value).bottom;
    if (v.property === 'padding-block') return px(splitTop(v.value, ' ')[1] ?? splitTop(v.value, ' ')[0]);
    return px(v.value);
  })();
  const marginUnder = (decls) => {
    const v = decls.filter((d) => ['margin', 'margin-bottom', 'margin-block', 'margin-block-end'].includes(d.property)).pop();
    if (!v) return 0;
    if (v.property === 'margin') return sides(v.value).bottom;
    if (v.property === 'margin-block') return px(splitTop(v.value, ' ')[1] ?? splitTop(v.value, ' ')[0]);
    return px(v.value);
  };

  // Where the staircase starts (ticket #113): the top edge of the folder in front as the band draws it
  // (FOLDER_EDGE, its top line over the band's bottom), never the band's bottom itself — the steps are
  // measured from edge to edge, as they are seen.
  const edgeDecls = of(FOLDER_EDGE);
  const edgeTop = lastOf(edgeDecls, ['top', 'inset-block-start']);
  const folderTop = (() => {
    const content = lastOf(edgeDecls, ['content']);
    if (!edgeDecls.length || content === null || /^(none|normal)$/i.test(content.trim()) || edgeTop === null || !drawn(bordersOf(edgeDecls).top)) return null;
    // Its top against the band's height: the same distance over the band's bottom whatever that height.
    const over = (h) => {
      try {
        const v = lengthAt(edgeTop, 1280, h);
        return typeof v === 'number' ? h - v : null;
      } catch {
        return null;
      }
    };
    const [a, b] = [over(54), over(108)];
    return a === null || b === null || Math.abs(a - b) > 0.01 ? null : a;
  })();
  if (folderTop === null) problems.push(`${where}: the top edge of the folder in front, drawn by the band (\`${FOLDER_EDGE}\`: content ${JSON.stringify(lastOf(edgeDecls, ['content']))}, top ${JSON.stringify(edgeTop)}, its top border drawn or not), cannot be read at a fixed distance over the band's bottom: where the staircase starts is not known`);

  // The slices: the staircase.
  const deepest = Math.max(...slices.keys());
  for (let d = 1; d <= deepest; d++) if (!slices.has(d)) problems.push(`${where}: no rule writes the slice of depth ${d} (\`${SLICE}[data-file-slice="${d}"]\`), the CSS writing ${deepest}: it stands at the level of the nearest one — the folders behind written from 1 without a gap`);
  const read = [];
  for (const [d, decls] of slices) {
    const sel = `${SLICE}${d > 1 ? `[data-file-slice="${d}"]` : ''}`;
    const what = `the slice ${d} of the pile (\`${sel}\`)`;
    const height = px(lastOf(decls, ['height', 'block-size']) ?? 'auto');
    const bottom = lastOf(decls, ['bottom', 'inset-block-end']);
    const left = px(lastOf(decls, ['left', 'inset-inline-start']) ?? 'auto');
    const right = px(lastOf(decls, ['right', 'inset-inline-end']) ?? 'auto');
    if (!/^absolute$/i.test(lastOf(decls, ['position']) ?? '')) problems.push(`${where}: ${what} has the position ${JSON.stringify(lastOf(decls, ['position']))}, expected absolute, laid in the band`);
    if (bottom === null || px(bottom) !== 0) problems.push(`${where}: ${what} has bottom ${JSON.stringify(bottom)}, expected 0: it stands on the band's bottom, the top of the folder in front`);
    if (height === null || left === null || right === null) {
      problems.push(`${where}: ${what} has the height ${JSON.stringify(lastOf(decls, ['height', 'block-size']))}, left ${JSON.stringify(lastOf(decls, ['left']))} and right ${JSON.stringify(lastOf(decls, ['right']))}: fixed lengths are expected`);
      continue;
    }
    if (corner !== null && (left < corner - 0.01 || right < corner - 0.01)) problems.push(`${where}: ${what} stands ${left} px and ${right} px in from the band's sides, under the card's corner (${corner} px): it hangs over the card's rounded corner, on the page`);
    const background = backgroundOf(decls);
    const colour = background.color === null ? null : colourOf(background.color);
    const layers = background.layers.map((l) => urlOf(l.image));
    if (!colour || colour.a !== 1 || !layers.length || layers.some((u) => !Object.keys(FILE_BAND_GROUNDS).includes(u))) problems.push(`${where}: ${what} lies on ${JSON.stringify(background.color)} under ${JSON.stringify(background.layers.map((l) => l.image).join(', ') || 'none')}: expected a paper texture over an opaque colour, the folder behind`);
    else if (tabGround(decls) !== tabGround(closed)) problems.push(`${where}: ${what} lies on ${tabGround(decls)}, the closed tabs on ${tabGround(closed)}: a closed tab and its folder are one, on one ground`);
    const edge = bordersOf(decls);
    if (!drawn(edge.top)) problems.push(`${where}: ${what} draws no top edge: the folders behind read as one`);
    if (drawn(edge.bottom)) problems.push(`${where}: ${what} draws its bottom border (${sideSaid(edge.bottom)}): a line on the top of the folder in front`);
    // The staircase: its top edge PILE_STEP × d px over the folder in front's top edge, as drawn.
    const prev = read[read.length - 1];
    if (prev && Math.abs(height - prev.height) < 0.01) problems.push(`${where}: ${what} is ${height} px high, the slice ${prev.d} too: two folders at one level — the staircase, ${PILE_STEP} px higher at each depth back`);
    else if (folderTop !== null && Math.abs(height - folderTop - PILE_STEP * d) > 0.01) problems.push(`${where}: ${what} has its top edge ${+(height - folderTop).toFixed(2)} px over the top edge of the folder in front (its height, ${height} px over the band's bottom, less the ${folderTop} px the band draws that edge over it, \`${FOLDER_EDGE}\`), expected ${PILE_STEP * d} px: the staircase, from edge to edge — ${PILE_STEP} px over it at depth 1, ${PILE_STEP} px higher at each depth back`);
    if (prev && !(left >= prev.left - 0.01 && right >= prev.right - 0.01)) problems.push(`${where}: ${what} stands ${left} and ${right} px in, the slice ${prev.d} ${prev.left} and ${prev.right} px: a folder farther behind is no wider`);
    read.push({ d, height, left, right, edge: drawn(edge.top) ? edge.top : null });
  }

  // Every closed state of a tab on a slice's top edge.
  if (padBottom === null) problems.push(`${where}: the bottom padding of the row of the filing tabs (\`${TABS_ROW}\`) cannot be read: where the closed tabs stand is not known`);
  else {
    const levels = read.map((s) => s.height);
    for (const state of tabStates(rules)) {
      if (state.rule && orangeTop(state.rule.declarations)) continue;
      const margin = marginUnder(resolved(state.declarations));
      if (margin === null) {
        problems.push(`${where}: the margin under a closed tab (\`${state.name}\`) cannot be read`);
        continue;
      }
      const stands = padBottom + margin;
      if (!levels.some((h) => Math.abs(h - stands) < 0.01)) problems.push(`${where}: a closed tab (\`${state.name}\`) stands ${+stands.toFixed(2)} px over the band's bottom (the row's ${padBottom} px and its margin, ${margin} px), on no slice's top edge (${levels.map((h) => `${h} px`).join(', ')}): it ${read.length && stands > Math.max(...levels) ? 'floats over the folders behind' : 'floats over its folder or sinks into it'} — expected standing on its own`);
    }
  }

  // Each closed tab one with its folder: its join over the slice's top edge.
  const sliceEdge = read.find((s) => s.edge)?.edge ?? null;
  const tab = closed;
  const tEdge = bordersOf(tab);
  const what = `a closed filing tab (\`${TAB}\`)`;
  if (drawn(tEdge.bottom)) problems.push(`${where}: ${what} draws its bottom border (${sideSaid(tEdge.bottom)}): a line between the tab and its folder, expected its bottom open`);
  const joinOf = (pseudo) => of(`${TAB}::${pseudo}`);
  const join = [...joinOf('before'), ...joinOf('after')];
  const content = lastOf(join, ['content']);
  const jwhat = `the join of a closed filing tab with its folder (\`${TAB}::after\`)`;
  if (!join.length || content === null || /^(none|normal)$/i.test(content.trim())) {
    problems.push(`${where}: ${what} has no join (an ::after or a ::before of its own, with a content): the slice's top edge runs under the tab — a line between the tab and its folder`);
    return problems;
  }
  if (!/^absolute$/i.test(lastOf(join, ['position']) ?? '')) problems.push(`${where}: ${jwhat} has the position ${JSON.stringify(lastOf(join, ['position']))}, expected absolute: laid under the tab`);
  const g = groundOf(join);
  const tg = groundOf(tab);
  if (!sameGround(g, tg)) problems.push(`${where}: ${jwhat} lies on ${groundSaid(g)}, expected the closed tab's ground (${groundSaid(tg)}): the tab and its folder are one`);
  if (join.some((d) => d.property === 'background')) problems.push(`${where}: ${jwhat} writes its ground with the shorthand \`background\`: expected background-color and background-image, as the tab's`);
  const jEdge = bordersOf(join);
  for (const side of ['left', 'right']) {
    if (!sameSide(jEdge[side], tEdge[side]) || (sliceEdge && !sameSide(jEdge[side], sliceEdge))) problems.push(`${where}: ${jwhat} has the ${side} border ${sideSaid(jEdge[side])}, expected the tab's edge (${sideSaid(tEdge[side])}), the slice's${sliceEdge ? ` (${sideSaid(sliceEdge)})` : ''}: the tab's brown flanks carried down to the slice's edge`);
    const v = lastOf(join, [side, side === 'left' ? 'inset-inline-start' : 'inset-inline-end']);
    const wantSide = drawn(tEdge[side]) ? -tEdge[side].width : 0;
    if (v === null || px(v) === null || Math.abs(px(v) - wantSide) > 0.01) problems.push(`${where}: ${jwhat} has ${side} ${JSON.stringify(v)}, expected ${wantSide}px: its brown sides on the tab's`);
  }
  for (const side of ['top', 'bottom']) if (drawn(jEdge[side])) problems.push(`${where}: ${jwhat} draws its ${side} border (${sideSaid(jEdge[side])}): a line between the tab and its folder`);
  // Down: from the tab's bottom, over the slice's top edge, short of the nearer folder's.
  const height = px(lastOf(tab, ['height', 'block-size']) ?? 'auto');
  if (height === null) {
    problems.push(`${where}: ${what} has the height ${JSON.stringify(lastOf(tab, ['height', 'block-size']))}: its join cannot be read`);
    return problems;
  }
  const bottomWidth = /^(none|hidden)$/.test(tEdge.bottom.style) ? 0 : tEdge.bottom.width;
  const topWidth = /^(none|hidden)$/.test(tEdge.top.style) ? 0 : tEdge.top.width;
  const padTop = -height + topWidth;
  const padBottomEdge = -bottomWidth;
  const padHeight = padBottomEdge - padTop;
  const jTop = lastOf(join, ['top', 'inset-block-start']);
  const jBottom = lastOf(join, ['bottom', 'inset-block-end']);
  const jHeight = lastOf(join, ['height', 'block-size']);
  const vertical = ['top', 'bottom'].reduce((sum, side) => sum + (/^(none|hidden)$/.test(jEdge[side].style) ? 0 : jEdge[side].width), 0);
  const hgt = jHeight === null || /^auto$/i.test(jHeight) ? null : along(jHeight, padHeight);
  let top = jTop === null || /^auto$/i.test(jTop) ? null : along(jTop, padHeight);
  let bottom = jBottom === null || /^auto$/i.test(jBottom) ? null : along(jBottom, padHeight);
  top = top === null ? null : padTop + top;
  bottom = bottom === null ? null : padBottomEdge - bottom;
  if (top === null && bottom !== null && hgt !== null) top = bottom - hgt - vertical;
  if (bottom === null && top !== null && hgt !== null) bottom = top + hgt + vertical;
  if (top === null || bottom === null) {
    problems.push(`${where}: ${jwhat} is laid at top ${JSON.stringify(jTop)}, bottom ${JSON.stringify(jBottom)}, height ${JSON.stringify(jHeight)}: its place under the tab cannot be read`);
    return problems;
  }
  if (top > 0.01) problems.push(`${where}: ${jwhat} starts ${+top.toFixed(2)} px under the tab: a gap between the tab and its folder`);
  const edgeWidth = sliceEdge ? sliceEdge.width : null;
  if (edgeWidth !== null && bottom < edgeWidth - 0.01) problems.push(`${where}: ${jwhat} comes down ${+bottom.toFixed(2)} px under the tab, the slice's top edge is ${edgeWidth} px: a line under the tab — the edge of its folder runs on under it`);
  if (bottom > PILE_STEP + 0.01) problems.push(`${where}: ${jwhat} comes down ${+bottom.toFixed(2)} px under the tab, past the ${PILE_STEP} px of its folder's step: it cuts the edge of the nearer folder`);
  return problems;
}

// --- The folder and the loose sheet, the sheet's band stuck over its body (ticket #104) ----------------

/** The rusty band of the sheet shown, as the product page names it (src/pages/[slug]/index.astro, THE SHEET'S BAND), and the band's own rules (Block.astro). */
export const SHEET_BAND = '.file-sheets > .block > .block-band';
const BLOCK_BAND = '.block-band';
/** From this width up the gap around the sheet is FOLDER_GAP px at least (that width itself included); under it, smaller, never none. */
export const FOLDER_WIDE_FROM = BREAKPOINTS.desktop;
export const FOLDER_GAP = 12;
/** The parts a sticky band lies in: none of them may cut what passes it (an overflow other than visible), or the band would stick to it, not to the window. */
const STICK_ANCESTORS = ['.file', SHEETS, FILE_SHEETS, '.block'];

/** Widths, as their runs: `320–859, 1000`. */
function widthRuns(widths) {
  const out = [];
  for (const w of [...widths].sort((a, b) => a - b)) {
    const last = out[out.length - 1];
    if (last && w === last[1] + 1) last[1] = w;
    else out.push([w, w]);
  }
  return out.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');
}

/**
 * The problems of the folder and of the loose sheet in it, in the CSS a product page is served with
 * (ticket #104, the human's choice of 2026-12-08), at every width the media queries tell apart (each
 * width a query names, the pixel on each side, 320 and 1600 px), in the windows they tell apart by their
 * height (heightsOf, ticket #194: the sheet's band sticks in a tall one alone), a problem of a lower
 * window said when a higher one has not it:
 *   - THE FOLDER (`.file-sheets`): its ground the manila (FOLDER_COLOUR, opaque) under the paper's
 *     tiles (FILE_BAND_GROUNDS), multiplied — never the tile in a normal blend, opaque, which would
 *     hide the manila; the sheet's card keeps its paper (`.block::before` on --paper), so the sheet
 *     and the folder differ;
 *   - THE GAP: the folder's padding on each of its four sides, the manila seen around the sheet:
 *     FOLDER_GAP px at least from FOLDER_WIDE_FROM px up; under it more than 0 and less than the
 *     smallest it is at FOLDER_WIDE_FROM px — on a narrow screen it would eat the text;
 *   - THE SHEET'S BAND, wherever it sticks (SHEET_BAND position sticky — where it sticks is
 *     scripts/lib/check-shell.mjs's): nothing of the body scrolling under it shows through, nor over
 *     it — its z-index positive (over the positioned parts of the body: the pills, the stamp); an
 *     opaque colour under its picture (the picture's middle is all but opaque, which a stylesheet
 *     cannot read: the colour makes it opaque); and its cover (its ::after, with a content): absolute,
 *     the folder's ground, from the band of the tabs — the folder's padding over the sheet — and from
 *     the folder's edge on each side — its padding on the left and the right — down into the band at
 *     least, under the picture (a z-index under the one of `.block-band::before`); no part the band
 *     lies in (STICK_ANCESTORS) cutting what passes it.
 * What cannot be read is said, never passed.
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function fileFolderProblems(css, where) {
  const rules = cssRules(css);
  const failing = new Map();
  let widths = [];
  // The height of the window read, px, and the lower ones said as such: the highest is any tall window.
  let high = null;
  const fail = (text) => {
    const known = heights.filter((h) => h > high).map((h) => failing.get(`${h}|${text}`)?.widths ?? []);
    const mine = widths.filter((w) => !known.some((ws) => ws.includes(w)));
    if (!mine.length) return;
    const key = `${high}|${text}`;
    if (!failing.has(key)) failing.set(key, { text: high === heights[0] ? text : `${text} — in a window ${high} px high`, widths: [] });
    failing.get(key).widths.push(...mine);
  };
  // Every width from 320 to 1600 px, played once per set of the at-rules it meets (a run of widths
  // the media queries do not tell apart reads the same rules): its failures said at every width of it.
  const preludes = [...new Set(rules.flatMap((r) => r.at))];
  const heights = heightsOf(preludes);
  const groups = new Map();
  for (const h of heights) for (let w = 320; w <= 1600; w++) {
    const signature = `${h}|${preludes.map((p) => (preludeMeets(p, w, h) ? 1 : 0)).join('')}${w >= FOLDER_WIDE_FROM ? 'w' : 'n'}`;
    if (!groups.has(signature)) groups.set(signature, { height: h, group: [] });
    groups.get(signature).group.push(w);
  }
  const sidesOf = (decls, property) => {
    const out = { top: null, right: null, bottom: null, left: null };
    for (const d of decls) {
      if (d.property === property) Object.assign(out, (() => {
        const t = splitTop(d.value, ' ');
        return { top: t[0], right: t[1] ?? t[0], bottom: t[2] ?? t[0], left: t[3] ?? t[1] ?? t[0] };
      })());
      else if (d.property.startsWith(`${property}-`) && SIDES.includes(d.property.slice(property.length + 1))) out[d.property.slice(property.length + 1)] = d.value;
    }
    return out;
  };
  const readAt = (width) => {
    const met = rules.filter((r) => r.at.every((p) => preludeMeets(p, width, high)));
    const props = {};
    for (const r of met) {
      if (!r.selectors.some((sel) => /^(:root|html)\b/.test(unscoped(sel)))) continue;
      for (const d of r.declarations) if (d.property.startsWith('--')) props[d.property] = d.value;
    }
    const of = (selector) => met.filter((r) => r.selectors.some((sel) => unscoped(sel).replace(/(?<!:):(before|after)\b/g, '::$1') === selector)).flatMap((r) => r.declarations).map((d) => ({ ...d, value: resolveVars(d.value, props) }));
    const length = (v) => (v === null || v === undefined ? null : lengthAt(v, width, 0));
    return { of, length };
  };
  const lastOf = (decls, properties) => decls.filter((d) => properties.includes(d.property)).pop()?.value ?? null;
  const textures = Object.keys(FILE_BAND_GROUNDS);
  const wideAt = () => {
    const { of, length } = readAt(FOLDER_WIDE_FROM);
    const v = Object.values(sidesOf(of(FILE_SHEETS), 'padding')).map(length);
    return v.some((x) => x === null) ? null : Math.min(...v);
  };

  for (const { height, group } of groups.values()) {
    widths = group;
    high = height;
    const width = group[0];
    const wide = wideAt();
    const { of, length } = readAt(width);
    // The folder: its ground, and the sheet's paper.
    const folder = of(FILE_SHEETS);
    if (!folder.length) {
      fail(`${where}: no rule styles the folder (\`${FILE_SHEETS}\`): the sheet shown lies in nothing`);
      continue;
    }
    const background = backgroundOf(folder);
    const colour = background.color === null ? null : colourOf(background.color);
    const layers = background.layers.map((l) => urlOf(l.image));
    const blend = lastOf(folder, ['background-blend-mode']);
    if (!colour || colour.a !== 1 || !isToken(background.color, FOLDER_COLOUR)) fail(`${where}: the folder (\`${FILE_SHEETS}\`) lies on ${JSON.stringify(background.color)}: expected var(--${FOLDER_COLOUR}), opaque — a manila folder (ticket #104)`);
    if (!layers.length || layers.some((u) => !textures.includes(u))) fail(`${where}: the folder (\`${FILE_SHEETS}\`) has the ground ${JSON.stringify(background.layers.map((l) => l.image).join(', ') || 'none')}: expected a paper texture (${textures.join(' or ')}) over its manila — never a flat colour`);
    else if (blend === null || splitTop(blend, ',').some((b) => !/^multiply$/i.test(b.trim()))) fail(`${where}: the folder (\`${FILE_SHEETS}\`) lays its paper ${blend === null ? 'in a normal blend' : `in the blend ${blend}`}: expected multiply — the paper's tile is opaque, and alone it hides the ${FOLDER_COLOUR}`);
    for (const u of background.unread) fail(`${where}: the ground of the folder (\`${FILE_SHEETS}\`) cannot be read (${u})`);
    const card = of(CARD);
    const cardColour = lastOf(card, ['background-color']);
    if (cardColour === null || !isToken(cardColour, 'paper') || lastOf(card, ['background-image']) === null) fail(`${where}: the card of the sheet (\`${CARD}\`) lies on ${JSON.stringify([cardColour, lastOf(card, ['background-image'])])}: expected its paper (var(--paper) under its tile), against the folder's manila`);

    // The gap: the manila around the sheet, on each side.
    const pad = sidesOf(folder, 'padding');
    for (const side of SIDES) {
      const v = length(pad[side]);
      if (v === null) fail(`${where}: the folder's padding-${side} (\`${FILE_SHEETS}\`) is ${JSON.stringify(pad[side])}, which cannot be read as a length: the gap around the sheet is not known`);
      else if (width >= FOLDER_WIDE_FROM && v < FOLDER_GAP - 0.01) fail(`${where}: the gap ${side === 'top' || side === 'bottom' ? `at the ${side}` : `on the ${side}`} of the sheet (\`${FILE_SHEETS}\` padding-${side}) is ${+v.toFixed(2)} px: expected ${FOLDER_GAP} px at least from ${FOLDER_WIDE_FROM} px — the folder seen around the loose sheet`);
      else if (width < FOLDER_WIDE_FROM && (v <= 0.01 || (wide !== null && v >= wide - 0.01))) fail(`${where}: the gap ${side === 'top' || side === 'bottom' ? `at the ${side}` : `on the ${side}`} of the sheet (\`${FILE_SHEETS}\` padding-${side}) is ${+v.toFixed(2)} px under ${FOLDER_WIDE_FROM} px: expected more than 0 and less than the ${wide} px of ${FOLDER_WIDE_FROM} px — on a narrow screen it would eat the text`);
    }

    // The sheet's band, where it sticks: nothing of the body seen through it nor over it.
    const band = [...of(BLOCK_BAND), ...of(SHEET_BAND)];
    if (!/^sticky$/i.test(lastOf(band, ['position']) ?? '')) continue;
    for (const selector of STICK_ANCESTORS) {
      const o = of(selector).filter((d) => /^overflow(-x|-y|-block|-inline)?$/.test(d.property) && !/^visible(\s+visible)?$/i.test(d.value.trim()));
      for (const d of o) fail(`${where}: \`${selector}\` has ${d.property}: ${d.value}: the sheet's band, which lies in it, would stick to it, never under the band of the tabs`);
    }
    const z = lastOf(of(SHEET_BAND), ['z-index']);
    if (z === null || !/^\d+$/.test(z.trim()) || Number(z) <= 0) fail(`${where}: the sheet's band stuck (\`${SHEET_BAND}\`) has the z-index ${JSON.stringify(z)}: expected a positive one — the positioned parts of the body (the pills, the stamp) would pass over it`);
    const ground = lastOf(band, ['background-color']);
    if (ground === null || colourOf(ground)?.a !== 1) fail(`${where}: the sheet's band stuck (\`${SHEET_BAND}\`) has the background colour ${JSON.stringify(ground)}: expected an opaque colour under its picture, whose middle is all but opaque — the text scrolling under it would show through`);
    const cover = of(`${SHEET_BAND}::after`);
    const content = lastOf(cover, ['content']);
    if (!cover.length || content === null || /^(none|normal)$/i.test(content.trim())) {
      fail(`${where}: the sheet's band stuck (\`${SHEET_BAND}\`) has no cover (its ::after, with a content): between the band of the tabs and it, over the gap, the text scrolling up shows`);
      continue;
    }
    const what = `the cover over the sheet's band (\`${SHEET_BAND}::after\`)`;
    if (!/^absolute$/i.test(lastOf(cover, ['position']) ?? '')) fail(`${where}: ${what} has the position ${JSON.stringify(lastOf(cover, ['position']))}, expected absolute, laid against the band`);
    const g = groundOf(cover);
    const fg = groundOf(folder);
    if (!sameGround(g, fg) || colourOf(lastOf(cover, ['background-color']) ?? 'transparent')?.a !== 1) fail(`${where}: ${what} lies on ${groundSaid(g)}, expected the folder's ground (${groundSaid(fg)}), opaque: the top of the folder over the sheet`);
    const cz = lastOf(cover, ['z-index']);
    const pz = lastOf(of(`${BLOCK_BAND}::before`), ['z-index']);
    if (cz === null || pz === null || !(Number(cz) < Number(pz))) fail(`${where}: ${what} has the z-index ${JSON.stringify(cz)}, the band's picture (\`${BLOCK_BAND}::before\`) ${JSON.stringify(pz)}: expected the cover under the picture, never over the band's drawing`);
    const at = Object.fromEntries(['top', 'left', 'right', 'height'].map((p) => [p, length(lastOf(cover, [p]))]));
    const want = { top: length(pad.top), left: length(pad.left), right: length(pad.right) };
    for (const side of ['top', 'left', 'right']) {
      if (at[side] === null || want[side] === null || Math.abs(at[side] + want[side]) > 0.01) fail(`${where}: ${what} has ${side} ${JSON.stringify(lastOf(cover, [side]))}, expected the folder's padding-${side} out (${want[side] === null ? '?' : `-${want[side]}px`}): ${side === 'top' ? 'from the band of the tabs, the folder\'s top' : 'to the folder\'s edge'}`);
    }
    if (at.top !== null && (at.height === null || at.top + at.height < -0.01)) fail(`${where}: ${what} is laid at top ${JSON.stringify(lastOf(cover, ['top']))}, height ${JSON.stringify(lastOf(cover, ['height']))}: expected it down to the band's top at least — a strip over the band left open`);
  }
  return [...failing.values()].map(({ text, widths: ws }) => `${text} — at ${widthRuns(ws)} px`);
}

// --- The open folder edged and rounded, in the flow and stuck (ticket #109) ------------------------

/** What draws the top of the folder in front on the band, and the page's paper outside its corners (src/pages/[slug]/index.astro). */
export const FOLDER_EDGE = '.file-band::before';
export const FOLDER_CORNERS = '.file-band::after';
/** The page's paper (src/layouts/V2Layout.astro, `html`): the ground outside the folder's corners. */
const PAGE_PAPER = { color: 'cream', image: '/texture/papier-creme.webp' };

/** The four radii of a box's corners, px, from declarations in the cascade's order (`border-radius`, its longhands): { tl, tr, br, bl }, null when unreadable. */
export function radiiOf(declarations) {
  const r = { tl: 0, tr: 0, br: 0, bl: 0 };
  const corner = { 'border-top-left-radius': 'tl', 'border-top-right-radius': 'tr', 'border-bottom-right-radius': 'br', 'border-bottom-left-radius': 'bl' };
  const one = (v) => px(splitTop(String(v), ' ')[0] ?? '');
  for (const { property, value } of declarations) {
    if (property === 'border-radius') {
      const t = splitTop(value.split('/')[0], ' ').map((x) => px(x));
      [r.tl, r.tr, r.br, r.bl] = [t[0], t[1] ?? t[0], t[2] ?? t[0], t[3] ?? t[1] ?? t[0]];
    } else if (corner[property]) r[corner[property]] = one(value);
  }
  return r;
}

/** The layers of a radial gradient of a mask: its centre and its stops — `radial-gradient(circle at <x> <y>, transparent <a>, <colour> <b>)` —, null when it is not one. */
function maskCircle(layer) {
  const m = String(layer).trim().match(/^radial-gradient\((.*)\)$/is);
  if (!m) return null;
  const [shape, ...stops] = splitTop(m[1], ',');
  const at = shape.match(/^circle\s+at\s+(\S+)\s+(\S+)$/i);
  if (!at || stops.length !== 2) return null;
  const stop = (t) => {
    const parts = splitTop(t, ' ');
    return parts.length === 2 ? { colour: parts[0], at: px(parts[1]) } : null;
  };
  const [inner, outer] = stops.map(stop);
  if (!inner || !outer) return null;
  return { x: at[1], y: at[2], inner, outer };
}

/**
 * The problems of the edge and the corners of the folder in front in the CSS a product page is served
 * with (ticket #109, the human's remark of 2026-12-08: « les coins du dossier ouvert sont coupés et
 * carrés, à la différence des dossiers derrière, et il manque un liseré pour les détourer »). The edge
 * is the slices' (`.file-slice` top border: its width, its colour) and the corners their radius (its
 * top-left corner), the folders behind; read on the rules naming exactly each selector (scope aside),
 * outside any at-rule:
 *   - IN THE FLOW (`.file-sheets`): the folder edged on its sides and its bottom with the edge, its top
 *     corners rounded with the radius — its top edge, under the band, is fileTabJoinProblems';
 *   - THE TOP OF THE FOLDER, DRAWN BY THE BAND (FOLDER_EDGE, with a content), the same in the flow and
 *     once the band is stuck — what lies under the stuck band is then the cover over the sheet's band,
 *     not the folder's top —: absolute, from the band's left to its right (0, 0: the folder's width,
 *     the sheets' column), its top the band's last line (top: 100 % less the edge's width), its top
 *     and side borders the edge, no bottom border, its top corners rounded with the radius, and down
 *     to where the corners meet the folder's sides at least (its height the radius); and under the
 *     open tab's join, which covers it — no line under the open tab: no z-index of its own (the join,
 *     later in the band, paints over it), the edge no wider than the row's bottom padding, which the
 *     join crosses; the slices under it (a negative z-index: they stand on it);
 *   - OUTSIDE THE CORNERS (FOLDER_CORNERS, with a content): the page's paper (PAGE_PAPER) under the
 *     band, from its bottom (top 100 %), across it (left, right 0), down to where the arc meets the
 *     sides at least (the radius less the edge), under the edge (a negative z-index), masked to two
 *     corners — two radial gradients, each a circle at the corner of the edge above (the radius in,
 *     the radius less the edge down, from its own corner), transparent inside the arc's inner edge at
 *     least and opaque from its outer edge at most, laid at the left top and the right top, the
 *     radius wide and the radius less the edge high, not repeated: once the band is stuck, the
 *     folder's straight sides, still under it, never show past the rounded corners.
 * What cannot be read is said, never passed.
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function fileFolderEdgeProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  const props = rootProperties(rules);
  const bare = (sel) => unscoped(sel).replace(/(?<!:):(before|after)\b/g, '::$1');
  const of = (selector) => rules.filter((r) => !r.at.length && r.selectors.some((sel) => bare(sel) === selector)).flatMap((r) => r.declarations).map((d) => ({ ...d, value: resolveVars(d.value, props) }));
  const lastOf = (decls, properties) => decls.filter((d) => properties.includes(d.property)).pop()?.value ?? null;
  const content = (decls) => {
    const c = lastOf(decls, ['content']);
    return c !== null && !/^(none|normal)$/i.test(c.trim());
  };

  // The folders behind: their edge and their corners.
  const slice = of(SLICE);
  const edge = bordersOf(slice).top;
  const radius = radiiOf(slice).tl;
  if (!drawn(edge) || radius === null || !(radius > 0)) return [`${where}: the slices of the pile (\`${SLICE}\`) have the top edge ${sideSaid(edge)} and the corner ${JSON.stringify(radius)}: the edge and the corners of the folders, which the folder in front takes, cannot be read`];
  const W = edge.width;
  const edgeSaid = `${sideSaid(edge)}, the slices' and the tabs'`;
  const tabEdge = bordersOf(of(TAB)).left;
  if (!sameSide(tabEdge, edge)) problems.push(`${where}: a filing tab (\`${TAB}\`) is edged ${sideSaid(tabEdge)}, the slices ${sideSaid(edge)}: the folders have one edge`);

  // In the flow: the folder's sides, its bottom, its top corners.
  const folder = of(FILE_SHEETS);
  const fEdge = bordersOf(folder);
  for (const side of ['left', 'right', 'bottom']) if (!sameSide(fEdge[side], edge)) problems.push(`${where}: the folder in front (\`${FILE_SHEETS}\`) has the ${side} edge ${sideSaid(fEdge[side])}, expected ${edgeSaid}: the open folder edged as the folders behind`);
  const fRadii = radiiOf(folder);
  for (const [k, name] of [['tl', 'top-left'], ['tr', 'top-right']]) if (fRadii[k] === null || Math.abs(fRadii[k] - radius) > 0.01) problems.push(`${where}: the folder in front (\`${FILE_SHEETS}\`) has its ${name} corner ${JSON.stringify(fRadii[k])} px, expected ${radius} px, the slices': square, it is cut, unlike the folders behind`);

  // The band's measures: its height, the row's bottom padding (the join's reach under the open tab).
  const band = of(TABS_BAND);
  const bandHeight = px(lastOf(band, ['height', 'block-size']) ?? 'auto');
  const row = of(TABS_ROW);
  const rowPad = (() => {
    const v = row.filter((d) => ['padding', 'padding-bottom', 'padding-block'].includes(d.property)).pop();
    if (!v) return 0;
    if (v.property === 'padding') return sides(v.value).bottom;
    if (v.property === 'padding-block') return px(splitTop(v.value, ' ')[1] ?? splitTop(v.value, ' ')[0]);
    return px(v.value);
  })();
  if (bandHeight === null) return [...problems, `${where}: the height of the band of the filing tabs (\`${TABS_BAND}\`) cannot be read: where the folder's top lies is not known`];

  // The top of the folder, drawn by the band.
  const top = of(FOLDER_EDGE);
  const twhat = `the top of the folder in front drawn by the band (\`${FOLDER_EDGE}\`)`;
  if (!top.length || !content(top)) problems.push(`${where}: the band draws no top of the folder in front (\`${FOLDER_EDGE}\`, with a content): its top has no edge — in the flow under the open tab's sides, and once the band is stuck over the sheet's band`);
  else {
    if (!/^absolute$/i.test(lastOf(top, ['position']) ?? '')) problems.push(`${where}: ${twhat} has the position ${JSON.stringify(lastOf(top, ['position']))}, expected absolute, laid on the band's bottom`);
    for (const side of ['left', 'right']) {
      const v = lastOf(top, [side]);
      if (v === null || px(v) !== 0) problems.push(`${where}: ${twhat} has ${side} ${JSON.stringify(v)}, expected 0: as wide as the band, the folder's width`);
    }
    const at = lastOf(top, ['top']);
    const y = at === null ? null : along(at, bandHeight);
    if (y === null || Math.abs(y - (bandHeight - W)) > 0.01) problems.push(`${where}: ${twhat} has top ${JSON.stringify(at)}, expected the band's last ${W} px (calc(100% - ${W}px)): the folder's top edge, where the open tab's join meets it`);
    const h = lastOf(top, ['height', 'block-size']);
    const hh = h === null ? null : along(h, bandHeight);
    if (hh === null || hh < radius - 0.01) problems.push(`${where}: ${twhat} is ${JSON.stringify(h)} high, expected ${radius} px at least: down to where its rounded corners meet the folder's sides`);
    const tEdge = bordersOf(top);
    for (const side of ['top', 'left', 'right']) if (!sameSide(tEdge[side], edge)) problems.push(`${where}: ${twhat} has the ${side} edge ${sideSaid(tEdge[side])}, expected ${edgeSaid}${side === 'top' ? ': the folder unedged on its top, beside the open tab' : ': its sides, the folder\'s, continued'}`);
    if (drawn(tEdge.bottom)) problems.push(`${where}: ${twhat} draws its bottom edge (${sideSaid(tEdge.bottom)}): a line across the folder`);
    const tRadii = radiiOf(top);
    for (const [k, name] of [['tl', 'top-left'], ['tr', 'top-right']]) if (tRadii[k] === null || Math.abs(tRadii[k] - radius) > 0.01) problems.push(`${where}: ${twhat} has its ${name} corner ${JSON.stringify(tRadii[k])} px, expected ${radius} px, the slices': square, once the band is stuck`);
    const z = lastOf(top, ['z-index']);
    if (z !== null && !/^(auto|0)$/i.test(z.trim())) problems.push(`${where}: ${twhat} has the z-index ${z}: over the open tab's join, its top edge runs under the open tab — a line between the tab and the folder; expected none, the join later in the band painting over it`);
    if (rowPad === null || W > rowPad + 0.01) problems.push(`${where}: the folder's top edge (${W} px) is wider than the row's bottom padding (${JSON.stringify(rowPad)} px), which the open tab's join crosses: a line under the open tab`);
    const sz = lastOf(slice, ['z-index']);
    if (sz === null || !/^-\d+$/.test(sz.trim())) problems.push(`${where}: the slices of the pile (\`${SLICE}\`) have the z-index ${JSON.stringify(sz)}: later in the band than its top of the folder, they cover it — expected a negative one, under it: the folders behind stand on the folder in front`);
  }

  // Outside the corners: the page's paper, masked to the two corners.
  const out = of(FOLDER_CORNERS);
  const cwhat = `the page's paper outside the folder's corners (\`${FOLDER_CORNERS}\`)`;
  const below = radius - W;
  if (!out.length || !content(out)) problems.push(`${where}: nothing lays the page's paper outside the folder's rounded corners under the band (\`${FOLDER_CORNERS}\`, with a content): once the band is stuck, the folder's straight sides show past them — square corners`);
  else {
    if (!/^absolute$/i.test(lastOf(out, ['position']) ?? '')) problems.push(`${where}: ${cwhat} has the position ${JSON.stringify(lastOf(out, ['position']))}, expected absolute, laid under the band`);
    const at = lastOf(out, ['top']);
    if (at === null || along(at, bandHeight) === null || Math.abs(along(at, bandHeight) - bandHeight) > 0.01) problems.push(`${where}: ${cwhat} has top ${JSON.stringify(at)}, expected 100%: from the band's bottom`);
    for (const side of ['left', 'right']) {
      const v = lastOf(out, [side]);
      if (v === null || px(v) !== 0) problems.push(`${where}: ${cwhat} has ${side} ${JSON.stringify(v)}, expected 0: at the folder's corners`);
    }
    const h = lastOf(out, ['height', 'block-size']);
    if (h === null || along(h, bandHeight) === null || along(h, bandHeight) < below - 0.01) problems.push(`${where}: ${cwhat} is ${JSON.stringify(h)} high, expected ${below} px at least: down to where the arc meets the folder's sides`);
    const g = groundOf(out);
    if (!isToken(lastOf(out, ['background-color']) ?? '', PAGE_PAPER.color) || urlOf(lastOf(out, ['background-image']) ?? '') !== PAGE_PAPER.image) problems.push(`${where}: ${cwhat} lies on ${groundSaid(g)}, expected the page's paper (var(--${PAGE_PAPER.color}) under url(${PAGE_PAPER.image}))`);
    const z = lastOf(out, ['z-index']);
    if (z === null || !/^-\d+$/.test(z.trim())) problems.push(`${where}: ${cwhat} has the z-index ${JSON.stringify(z)}: expected a negative one, under the folder's edge, which draws the arc over its rim`);
    const image = lastOf(out, ['mask-image', 'mask']);
    const layers = image === null ? [] : splitTop(image, ',').map(maskCircle);
    const [left, right] = layers;
    const circleProblems = (c, x, side) => {
      if (!c) return [`its ${side} corner is not a circle's radial gradient`];
      const o = [];
      if (px(c.x) === null || Math.abs(px(c.x) - x) > 0.01 || px(c.y) === null || Math.abs(px(c.y) - below) > 0.01) o.push(`its ${side} circle is at ${c.x} ${c.y}, expected ${x}px ${below}px (the corner of the edge above)`);
      if (!/^transparent$/i.test(c.inner.colour) || c.inner.at === null || c.inner.at < below - 0.01) o.push(`its ${side} circle is ${c.inner.colour} to ${JSON.stringify(c.inner.at)} px, expected transparent to ${below} px at least: the arc's inside open`);
      if (/^transparent$/i.test(c.outer.colour) || c.outer.at === null || c.outer.at > radius + 0.01) o.push(`its ${side} circle is ${c.outer.colour} from ${JSON.stringify(c.outer.at)} px, expected opaque from ${radius} px at most: no gap outside the arc`);
      return o;
    };
    const maskSaid = [];
    if (layers.length !== 2) maskSaid.push(`${layers.length} layer(s), expected two, a corner each`);
    else maskSaid.push(...circleProblems(left, radius, 'left'), ...circleProblems(right, 0, 'right'));
    const size = lastOf(out, ['mask-size']);
    const sizes = size === null ? [] : splitTop(size, ',').map((x) => splitTop(x, ' ').map(px));
    if (!sizes.length || sizes.some(([w, hh]) => w === null || Math.abs(w - radius) > 0.01 || (hh ?? w) === null || Math.abs((hh ?? w) - below) > 0.01)) maskSaid.push(`its size ${JSON.stringify(size)}, expected ${radius}px ${below}px`);
    const position = lastOf(out, ['mask-position']);
    const positions = position === null ? [] : splitTop(position, ',').map((x) => x.replace(/\s+/g, ' ').trim().toLowerCase());
    const leftTop = /^(left top|top left|0 0|0px 0px|0% 0%|left|0)$/;
    const rightTop = /^(right top|top right|100% 0|100% 0px|100% 0%|right)$/;
    if (positions.length !== 2 || !leftTop.test(positions[0]) || !rightTop.test(positions[1])) maskSaid.push(`its positions ${JSON.stringify(position)}, expected the left top and the right top`);
    if (!/^no-repeat(\s*,\s*no-repeat)?$/i.test((lastOf(out, ['mask-repeat']) ?? '').trim())) maskSaid.push(`its repeat ${JSON.stringify(lastOf(out, ['mask-repeat']))}, expected no-repeat`);
    if (maskSaid.length) problems.push(`${where}: ${cwhat} is not masked to the two corners outside the arc — ${maskSaid.join('; ')}: the folder's square corners show, or the paper covers the folder`);
  }
  return problems;
}

// --- The stamp's contrast ------------------------------------------------------------------------

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/**
 * The elements of `html` inside (and including) every element carrying `attribute`, each with the
 * path of its ancestors from <html>: [{ tag, classes }], the element last. Text of its own: `text`.
 */
function pathsWithin(html, attribute) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const out = [];
  const stack = [];
  let inside = -1; // the depth of the open element carrying `attribute`, -1 outside
  const tags = /<(\/?)([a-z][a-z0-9-]*)\b([^>]*)>/gi;
  let at = 0;
  for (const m of clean.matchAll(tags)) {
    const text = clean.slice(at, m.index);
    at = m.index + m[0].length;
    if (inside >= 0 && stack.length && textOf(text)) stack[stack.length - 1].text = true;
    const tag = m[2].toLowerCase();
    if (m[1]) {
      const i = stack.map((e) => e.tag).lastIndexOf(tag);
      if (i < 0) continue;
      for (const closed of stack.splice(i)) if (inside >= 0 && closed.depth >= inside) out.push(closed);
      if (inside >= 0 && i <= inside) inside = -1;
      continue;
    }
    const attrs = attributesOf(m[3]);
    const node = { tag, classes: (attrs.class ?? '').split(/\s+/).filter(Boolean), depth: stack.length, text: false };
    node.path = [...stack.map((e) => ({ tag: e.tag, classes: e.classes })), { tag, classes: node.classes }];
    if (VOID.has(tag) || /\/\s*$/.test(m[3])) continue;
    if (inside < 0 && attribute in attrs) inside = stack.length;
    stack.push(node);
  }
  return out.filter((n) => n.text);
}

/** Whether a compound selector (no combinator) can match the element { tag, classes }. */
function matches(compound, el) {
  const bare = compound.replace(/\[[^\]]*\]/g, '').replace(/::?[-\w]+(\([^)]*\))?/g, '');
  const tag = bare.match(/^[a-z][a-z0-9-]*|^\*/i)?.[0];
  if (tag && tag !== '*' && tag.toLowerCase() !== el.tag) return false;
  const classes = [...bare.matchAll(/\.([-\w]+)/g)].map((c) => c[1]);
  const ids = /#[-\w]/.test(bare);
  if (!tag && !classes.length && !/^\*/.test(compound) && !/^:root/.test(compound)) return false;
  if (/^:root/.test(compound) && el.tag !== 'html') return false;
  return !ids && classes.every((c) => el.classes.includes(c));
}

/** WCAG relative luminance of { r, g, b } 0–255. */
const luminance = ({ r, g, b }) => {
  const lin = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

/** The WCAG contrast of two opaque colours. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** A channel of linear light (0–1) in sRGB (0–1). */
const srgbOf = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/**
 * The bounds of what a grain's SVG can write (THE SHELL'S BROWN, above), read from its colour matrix
 * (feColorMatrix, type matrix, its 20 values): its lightest grey per channel, in sRGB (0–1) — each
 * channel's offset plus its positive coefficients (the noise is 0 to 1), clamped, read in linearRGB
 * unless the SVG asks for sRGB, the lighter reading —, and its highest alpha; null when it cannot
 * be read.
 * @param {string} svg
 * @returns {{ grey: number[], alpha: number } | null}
 */
export function grainBounds(svg) {
  const matrix = svg.match(/<feColorMatrix\b([^>]*)>/i)?.[1] ?? null;
  if (matrix === null) return null;
  const type = matrix.match(/\btype=(['"])([^'"]*)\1/)?.[2] ?? 'matrix';
  const values = (matrix.match(/\bvalues=(['"])([^'"]*)\1/)?.[2] ?? '').trim().split(/[\s,]+/).map(Number);
  if (type !== 'matrix' || values.length !== 20 || values.some((v) => !Number.isFinite(v))) return null;
  const highest = (row) => Math.min(1, Math.max(0, values[row * 5 + 4] + [0, 1, 2, 3].reduce((sum, i) => sum + Math.max(0, values[row * 5 + i]), 0)));
  const asSrgb = /color-interpolation-filters=(['"])srgb\1/i.test(svg);
  return { grey: [0, 1, 2].map((row) => (asSrgb ? highest(row) : srgbOf(highest(row)))), alpha: highest(3) };
}

/** The blending of `overlay` (W3C Compositing, separable): the backdrop `cb`, the source `cs`, 0–1. */
const overlay = (cb, cs) => (cb <= 0.5 ? 2 * cb * cs : 1 - 2 * (1 - cb) * (1 - cs));

/**
 * The lightest of THE SHELL'S BROWN as rendered (above): every pixel of the rusty tile under the veil
 * then under the grain at its most opaque and lightest, the lightest result by luminance.
 * @param {{ data: Uint8Array, width: number, height: number, channels: number }} tile the rusty tile, decoded
 * @param {typeof SHELL_MATTER} [matter] the veil and the grain (SHELL_MATTER of scripts/lib/check-shell.mjs)
 * @returns {{ r: number, g: number, b: number, grain: number } | null} the colour (0–255) and the
 *   alpha the grain is laid with (its opacity times its highest alpha); null when the grain cannot be read
 */
export function shellGroundLightest({ data, width, height, channels }, matter = SHELL_MATTER) {
  const bounds = grainBounds(matter.grain.svg);
  if (!bounds) return null;
  const grain = matter.grain.opacity * bounds.alpha;
  const veil = matter.veil.rgb.map((c) => c / 255);
  const v = matter.veil.alpha;
  let best = null;
  let most = -1;
  for (let p = 0; p < width * height * channels; p += channels) {
    const [r, g, b] = [0, 1, 2].map((k) => {
      const cb = (data[p + k] / 255) * (1 - v) + veil[k] * v;
      return 255 * ((1 - grain) * cb + grain * overlay(cb, bounds.grey[k]));
    });
    const l = luminance({ r, g, b });
    if (l > most) [best, most] = [{ r, g, b, grain }, l];
  }
  return best;
}

/** `top` with the alpha `alpha` over the opaque `ground`. */
const over = (top, alpha, ground) => Object.fromEntries(['r', 'g', 'b'].map((k) => [k, top[k] * alpha + ground[k] * (1 - alpha)]));

const hex = (c) => `#${['r', 'g', 'b'].map((k) => Math.round(c[k]).toString(16).padStart(2, '0')).join('')}`;

/** An opacity (`.9`, `90%`), or null. */
const opacityOf = (value) => {
  const m = value.trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+))(%)?$/);
  return m ? Math.min(1, Math.max(0, parseFloat(m[1]) / (m[2] ? 100 : 1))) : null;
};

/**
 * The problems of the stamps' contrast on a product page (THE STAMPS, above): « MEASURED »
 * ([data-stamp]) and « SPECIMEN » ([data-specimen]). Without a stamp on the page, none.
 * @param {string} html the page
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function stampContrastProblems(html, css, where) {
  const problems = [];
  const rules = cssRules(css);
  // The declarations that may apply to the element at `i` of `path`: every rule with a selector
  // whose subject compound matches it and whose other compounds match its ancestors, in order (a
  // sibling's compound, `+` or `~`, is not known here: taken as matching).
  const on = (el, i, path, wanted = null) =>
    rules.flatMap((r) =>
      r.selectors.some((s) => {
        const { compound, pseudo } = subject(unscoped(s));
        if ((wanted ? !wanted.includes(pseudo) : pseudo) || !matches(compound, el)) return false;
        const parts = unscoped(s).split(/\s+/);
        parts.pop();
        let at = i - 1;
        let sibling = false;
        for (let k = parts.length - 1; k >= 0; k--) {
          const part = parts[k];
          if (part === '+' || part === '~') {
            sibling = true;
            continue;
          }
          if (part === '>') continue;
          if (sibling) {
            sibling = false;
            continue;
          }
          while (at >= 0 && !matches(part, path[at])) at--;
          if (at < 0) return false;
          at--;
        }
        return true;
      })
        ? r.declarations
        : [],
    );
  const unreadable = new Set();
  const read = (value, what) => {
    const c = colourOf(value);
    if (!c) unreadable.add(`${what} ${value}`);
    return c;
  };
  for (const { attribute, word } of STAMPS) {
    for (const el of pathsWithin(html, attribute)) {
      const declared = el.path.map(on);
      // The text's colours: the element's own, else the nearest ancestor's (inherited), the page's ink by default.
      let colours = [];
      for (let i = declared.length - 1; i >= 0 && !colours.length; i--) {
        colours = declared[i].filter((d) => d.property === 'color' && !/^(inherit|currentcolor|unset)$/i.test(d.value)).map((d) => read(d.value, 'colour'));
      }
      if (!colours.length) colours = [parseColour(PALETTE.ink)];
      // The opacity: the product along the path, each element at its lowest.
      let alpha = 1;
      for (const ds of declared) {
        const opacities = ds.flatMap((d) => {
          const opacity = (value) => {
            const o = opacityOf(value);
            if (o === null) unreadable.add(`opacity ${value}`);
            return o ?? 1;
          };
          if (d.property === 'opacity') return [opacity(d.value)];
          if (d.property === 'filter') return [...d.value.matchAll(/opacity\(([^)]*)\)/gi)].map((f) => opacity(f[1]));
          return [];
        });
        if (opacities.length) alpha *= Math.min(...opacities);
      }
      // The ground: the nearest opaque background along the path, the translucent ones over it; the cream by default.
      // An element's ground is its own background, or — over it — the one of its ::before or ::after laid
      // under its content across its whole box (absolute, inset 0, a negative z-index): the card of a
      // block (Block.astro, `.block::before`), on which the stamp lies inside the manila folder (ticket #104).
      const cards = el.path.map((e, i, path) => {
        const ds = on(e, i, path, ['before', 'after']);
        const last = (p) => ds.filter((d) => d.property === p).pop()?.value?.trim() ?? null;
        const z = Number(last('z-index'));
        const inset = last('inset');
        const whole = (inset !== null && /^0(px)?$/i.test(inset)) || ['top', 'right', 'bottom', 'left'].every((side) => /^0(px)?$/i.test(last(side) ?? ''));
        return /^absolute$/i.test(last('position') ?? '') && whole && z < 0 ? ds.filter((d) => /^background(-color)?$/.test(d.property) && !WIDE.test(d.value)) : [];
      });
      let ground = parseColour(PALETTE.cream);
      const layers = [];
      for (let i = declared.length - 1; i >= 0; i--) {
        const grounds = (cards[i].length ? cards[i] : declared[i].filter((d) => /^background(-color)?$/.test(d.property) && !WIDE.test(d.value))).map((d) => read(d.value, 'background'));
        if (!grounds.length) continue;
        const c = grounds[grounds.length - 1];
        if (!c) break;
        if (c.a === 0) continue;
        layers.unshift(c);
        if (c.a === 1) break;
      }
      if (layers[0]?.a === 1) ground = layers.shift();
      for (const l of layers) ground = over(l, l.a, ground);
      for (const c of colours.filter(Boolean)) {
        const seen = over(c, c.a * alpha, ground);
        const ratio = contrast(seen, ground);
        if (ratio < STAMP_CONTRAST - 1e-9) {
          const name = el.classes.length ? `.${el.classes.join('.')}` : `<${el.tag}>`;
          problems.push(`${where}: the « ${word} » stamp's text (${name}) is ${hex(seen)} on ${hex(ground)}, ${ratio.toFixed(2)}:1 — under ${STAMP_CONTRAST}:1 (its colour ${hex(c)}${alpha < 1 ? ` at opacity ${+alpha.toFixed(3)}` : ''}${c.a < 1 ? ` with alpha ${+c.a.toFixed(3)}` : ''})`);
        }
      }
    }
    for (const u of unreadable) problems.push(`${where}: the « ${word} » stamp's ${u} cannot be read: its contrast cannot be checked`);
    unreadable.clear();
  }
  return problems;
}

// --- The pills of the file status ----------------------------------------------------------------

/** The declarations of the rules naming exactly `selector` (scope dropped, `::before` with two colons), outside any at-rule. */
const declarationsOf = (rules, selector) =>
  rules.filter((r) => r.at.length === 0 && r.selectors.some((s) => unscoped(s).replace(/(?<!:):(before|after)\b/g, '::$1') === selector)).flatMap((r) => r.declarations);

/**
 * The problems of the pills' contrast in the CSS a product page with a file status is served with
 * (THE PILLS OF THE FILE STATUS, above).
 * @param {string} css the stylesheets the page links and its own styles
 * @param {{ r: number, g: number, b: number }} rust the lightest pixel of the rusty tile as dist/ serves it
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function pillContrastProblems(css, rust, where) {
  const problems = [];
  const rules = cssRules(css);
  const base = declarationsOf(rules, '.state');
  const paper = parseColour(PALETTE.paper);
  for (const state of PILL_STATES) {
    const own = declarationsOf(rules, `.state-${state}`);
    const before = declarationsOf(rules, `.state-${state}::before`);
    const colourValue = [...base, ...own].filter((d) => d.property === 'color').pop()?.value ?? null;
    const text = colourValue === null ? parseColour(PALETTE.ink) : colourOf(colourValue);
    if (!text || text.a !== 1) {
      problems.push(`${where}: the « ${state} » pill's text colour ${colourValue} cannot be read as an opaque colour: its contrast cannot be checked`);
      continue;
    }
    // Its grounds: every colour of its backgrounds, the rusty tile at its lightest pixel, the paper
    // where they leave it (a transparent stop, no background at all).
    const grounds = [];
    let bare = true;
    for (const d of [...base, ...own, ...before]) {
      if (!/^background(-color|-image)?$/.test(d.property) || WIDE.test(d.value)) continue;
      bare = false;
      const urls = [...d.value.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)].map((u) => u[1]);
      for (const url of urls) {
        if (url === RUST_TILE) grounds.push({ name: `the rusty tile's lightest pixel ${hex(rust)}`, colour: rust });
        else problems.push(`${where}: the « ${state} » pill lies on the texture ${url}, which cannot be read: its contrast cannot be checked`);
      }
      const rest = d.value.replace(/url\([^)]*\)/gi, ' ');
      for (const token of rest.match(/var\(\s*--[\w-]+\s*\)|#[0-9a-f]{3,8}\b|\btransparent\b|(?:rgba?|hsla?)\([^)]*\)/gi) ?? []) {
        const c = colourOf(token);
        if (!c) problems.push(`${where}: the « ${state} » pill's ground ${token} cannot be read: its contrast cannot be checked`);
        else if (c.a === 0) grounds.push({ name: 'the paper of the card, where its ground is transparent', colour: paper });
        else if (c.a < 1) problems.push(`${where}: the « ${state} » pill's ground ${token} is translucent: its contrast cannot be checked`);
        else grounds.push({ name: hex(c), colour: c });
      }
    }
    if (bare) grounds.push({ name: 'the paper of the card', colour: paper });
    for (const g of grounds) {
      const ratio = contrast(text, g.colour);
      if (ratio < PILL_CONTRAST - 1e-9) problems.push(`${where}: the « ${state} » pill's text ${colourValue ?? 'ink'} is ${ratio.toFixed(2)}:1 on ${g.name}, under ${PILL_CONTRAST}:1`);
    }
  }
  return problems;
}

// --- The tables ----------------------------------------------------------------------------------

/**
 * The problems of the tables of a product page (THE TABLES, above).
 * @param {string} html the page
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function tableProblems(html, where) {
  const problems = [];
  const tables = [...html.matchAll(/<table\b([^>]*)>([\s\S]*?)<\/table>/gi)];
  for (const [, attrText, inner] of tables) {
    const attrs = attributesOf(attrText);
    if (!/<th\b/i.test(inner)) problems.push(`${where}: a table${attrs.id ? ` (#${attrs.id})` : ''} has no header cell (<th>): a screen reader reads its columns unnamed`);
  }
  // The « File status » table: a name of its own.
  const section = html.match(/<section\b[^>]*\bdata-file-status\b[^>]*>([\s\S]*?)<\/section>/i);
  if (section) {
    const table = section[1].match(/<table\b([^>]*)>([\s\S]*?)<\/table>/i);
    if (!table) problems.push(`${where}: the « File status » section holds no <table>`);
    else {
      const attrs = attributesOf(table[1]);
      const caption = table[2].match(/<caption\b[^>]*>([\s\S]*?)<\/caption>/i);
      const labelled = (attrs['aria-labelledby'] ?? '')
        .split(/\s+/)
        .filter(Boolean)
        .map((id) => html.match(new RegExp(`<([a-z][a-z0-9-]*)\\b[^>]*\\sid="${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>([\\s\\S]*?)</\\1>`, 'i')))
        .some((m) => m && textOf(m[2]));
      const named = (caption && textOf(caption[1])) || (attrs['aria-label'] ?? '').trim() || labelled;
      if (!named) problems.push(`${where}: the « File status » table has no name of its own (a <caption>, an aria-label, or an aria-labelledby to an element with text): a screen reader announces an unnamed table`);
    }
  }
  return problems;
}

// --- The footer's texts ---------------------------------------------------------------------------

/** The user states a text is measured in: at rest, then each state a reader can put it in, then all. */
const STATES = [
  { name: 'at rest', allows: [] },
  { name: 'under the pointer', allows: ['hover'] },
  { name: 'focused', allows: ['focus', 'focus-visible', 'focus-within'] },
  { name: 'pressed', allows: ['hover', 'active'] },
  { name: 'hovered, focused and pressed', allows: ['hover', 'active', 'focus', 'focus-visible', 'focus-within'] },
];
const USER_STATES = /:(hover|active|focus-visible|focus-within|focus)(?![-\w])/g;
/** The properties the contrast of a text is read from (shellTextProblems). */
const TEXT_PROPERTIES = new Set(['color', 'opacity', 'background', 'background-color', 'background-image']);

/**
 * The elements inside the first element `isRoot` accepts (itself included) that carry text of their
 * own: each { path: [{ tag, classes, attrs }], text }, from <html> to the element.
 */
export function textElements(html, isRoot) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const out = [];
  const stack = [];
  let inside = -1;
  let at = 0;
  for (const m of clean.matchAll(/<(\/?)([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
    const text = textOf(clean.slice(at, m.index));
    at = m.index + m[0].length;
    if (inside >= 0 && stack.length && text) out.push({ path: stack.map(({ tag, classes, attrs }) => ({ tag, classes, attrs })), text });
    const tag = m[2].toLowerCase();
    if (m[1]) {
      const i = stack.map((e) => e.tag).lastIndexOf(tag);
      if (i < 0) continue;
      stack.splice(i);
      if (inside >= 0 && i <= inside) inside = -1;
      continue;
    }
    if (VOID.has(tag) || /\/\s*$/.test(m[3])) continue;
    const attrs = attributesOf(m[3]);
    const node = { tag, classes: (attrs.class ?? '').split(/\s+/).filter(Boolean), attrs };
    if (inside < 0 && isRoot(node)) inside = stack.length;
    stack.push(node);
  }
  return out;
}

const splitSelectors = new Map();
/** A selector split into its compounds and combinators: ['a', ' ', 'b', '>', 'c'] — split once per selector. */
function compounds(selector) {
  if (!splitSelectors.has(selector)) splitSelectors.set(selector, compoundsOf(selector));
  return splitSelectors.get(selector);
}
function compoundsOf(selector) {
  const out = [];
  let current = '';
  let depth = 0;
  const s = selector.trim();
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[') depth++;
    if (c === ')' || c === ']') depth--;
    if (depth === 0 && /[\s>+~]/.test(c)) {
      let j = i;
      let comb = ' ';
      while (j < s.length && /[\s>+~]/.test(s[j])) {
        if (s[j] !== ' ') comb = s[j];
        j++;
      }
      if (current) out.push(current, comb);
      current = '';
      i = j - 1;
      continue;
    }
    current += c;
  }
  if (current) out.push(current);
  return out;
}

const readCompounds = new Map();
/** What a compound asks of an element, read once per compound: null when it matches none, else { tag, root, classes, attrs }. */
function askedBy(compound) {
  if (readCompounds.has(compound)) return readCompounds.get(compound);
  const c = compound.replace(/:where\(([^()]*)\)/g, '$1').replace(/:not\([^()]*\)/g, '').replace(/::?[-\w]+(\([^()]*\))?/g, '');
  const tag = c.match(/^[a-z][a-z0-9-]*/i)?.[0].toLowerCase() ?? null;
  const classes = [...c.matchAll(/\.([-\w]+)/g)].map((m) => m[1]);
  const attrs = [...c.matchAll(/\[\s*([-\w]+)\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]*)))?\s*\]/g)].map(([, name, op, dq, sq, bare]) => ({ name: name.toLowerCase(), op, want: dq ?? sq ?? bare ?? '' }));
  const nothing = !tag && !classes.length && !attrs.length && !/^(\*|:root)/.test(compound);
  const asked = /#/.test(c) || nothing ? null : { tag, root: /^:root/.test(compound), classes, attrs };
  readCompounds.set(compound, asked);
  return asked;
}

/** Whether a compound matches the element { tag, classes, attrs }: tag, classes, attributes (`:where(.x)` read as `.x`; other pseudo-classes passed). */
function compoundMatches(compound, el) {
  const asked = askedBy(compound);
  if (!asked) return false;
  if (asked.tag && asked.tag !== el.tag) return false;
  if (asked.root && el.tag !== 'html') return false;
  if (!asked.classes.every((k) => el.classes.includes(k))) return false;
  return asked.attrs.every(({ name, op, want }) => {
    if (!Object.hasOwn(el.attrs, name)) return false;
    if (!op) return true;
    const got = el.attrs[name];
    return op === '=' ? got === want : op === '~=' ? got.split(/\s+/).includes(want) : true;
  });
}

/** Whether a selector matches the element at `i` of `path`, its ancestors before it (siblings `+` `~` taken as matching). */
export function selectorMatches(selector, path, i) {
  const parts = compounds(selector);
  if (/::?(before|after|marker|placeholder|selection|backdrop|first-line|first-letter)\b/i.test(parts[parts.length - 1] ?? '')) return false;
  if (!compoundMatches(parts[parts.length - 1], path[i])) return false;
  let at = i;
  for (let k = parts.length - 2; k >= 1; k -= 2) {
    const comb = parts[k];
    const part = parts[k - 1];
    if (comb === '+' || comb === '~') continue; // a sibling: not known here, taken as matching
    if (comb === '>') {
      at--;
      if (at < 0 || !compoundMatches(part, path[at])) return false;
    } else {
      at--;
      while (at >= 0 && !compoundMatches(part, path[at])) at--;
      if (at < 0) return false;
    }
  }
  return true;
}

/** The specificity of a selector, as [ids, classes + attributes + pseudo-classes, types + pseudo-elements]; :where() counts nothing. */
export function specificity(selector) {
  const s = selector.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, '').replace(/:(not|is|has)\(((?:[^()]|\([^()]*\))*)\)/g, ' $2');
  const ids = (s.match(/#[-\w]+/g) ?? []).length;
  const attrs = (s.match(/\[[^\]]*\]/g) ?? []).length;
  const rest = s.replace(/\[[^\]]*\]/g, '');
  const classes = (rest.match(/\.[-\w]+/g) ?? []).length;
  const pseudoElements = (rest.match(/::[-\w]+|:(before|after|first-line|first-letter)\b/g) ?? []).length;
  const pseudoClasses = (rest.replace(/::[-\w]+|:(before|after|first-line|first-letter)\b/g, '').match(/:[-\w]+/g) ?? []).length;
  const types = (rest.replace(/[.#:][-\w]+(\([^()]*\))?/g, ' ').match(/(^|[\s>+~])[a-z][a-z0-9-]*/gi) ?? []).length;
  return [ids, classes + attrs + pseudoClasses, types + pseudoElements];
}

export const higher = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/**
 * The problems of the contrast of the footer's texts (THE FOOTER'S TEXTS, above).
 * @param {string} html the page
 * @param {string} css the stylesheets the page links and its own styles
 * @param {{ r: number, g: number, b: number, name?: string }} rust the lightest of the brown under the
 *   footer — THE SHELL'S BROWN as rendered (shellGroundLightest) —, and its name for the messages (by
 *   default « the rusty tile's lightest pixel »)
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function footerContrastProblems(html, css, rust, where) {
  return shellTextProblems(html, css, rust, where, { root: (el) => el.attrs['data-shell'] === 'footer', what: 'the footer', named: 'the footer [data-shell="footer"]' });
}

/** What the line of the build keeps: the values each property may have on it and around it. */
const LINE_KEEPS = [
  { properties: ['user-select', '-webkit-user-select', '-moz-user-select', '-ms-user-select'], ok: (v) => /^(auto|text|initial|unset|inherit|revert|revert-layer)$/.test(v), loses: 'its selection' },
  { properties: ['pointer-events'], ok: (v) => v !== 'none', loses: 'the pointer' },
  { properties: ['cursor'], ok: (v) => !/\bpointer$/.test(v), loses: "the text's cursor, as if it were a link" },
];
const DRAWN_PSEUDO = /::?(before|after)$/i;

/**
 * The problems of the line of the build in the footer's stamp, to be selected (THE LINE OF THE BUILD, above).
 * @param {string} html the page
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function stampLineProblems(html, css, where) {
  const texts = textElements(html, (el) => el.attrs['data-shell'] === 'stamp');
  const isLine = (el) => el.attrs['data-shell'] === 'stamp-line';
  const lines = texts.filter(({ path }) => path.some(isLine));
  if (!lines.length) return [`${where}: the footer's stamp has no line of the build [data-shell="stamp-line"] that holds a text`];
  const problems = new Set();
  // Whether a selector matches an element of the paths of `among`, from its first element `from` accepts.
  const reaches = (selector, among, from) => among.some(({ path }) => path.some((_, i) => i >= path.findIndex(from) && selectorMatches(selector, path, i)));
  const inStamp = (el) => el.attrs['data-shell'] === 'stamp';
  for (const { selectors, declarations } of cssRules(css)) {
    const kept = declarations.flatMap((d) => LINE_KEEPS.filter((k) => k.properties.includes(d.property) && !k.ok(d.value.toLowerCase())).map((k) => ({ ...d, loses: k.loses })));
    const draws = declarations.find((d) => d.property === 'content' && !/^(none|normal)$/i.test(d.value));
    const placed = declarations.find((d) => d.property === 'position' && !/^(static|initial|unset|revert|revert-layer)$/i.test(d.value));
    if (!kept.length && !draws && !placed) continue;
    for (const s of selectors) {
      if (DRAWN_PSEUDO.test(s)) {
        // A pseudo-element alone (`::before`) is every element's.
        if (draws && reaches(s.replace(DRAWN_PSEUDO, '').replace(/(^|[\s>+~])$/, '$1*'), texts, inStamp)) problems.add(`${where}: \`${s}\` draws a pseudo-element in the footer's stamp (content: ${draws.value}), expected none: it may lie over the line of the build, to be selected`);
        continue;
      }
      for (const d of kept) if (reaches(s, lines, () => true)) problems.add(`${where}: \`${s}\` takes from the line of the build, in the footer's stamp, ${d.loses} (${d.property}: ${d.value}): it is text to be selected`);
      if (placed && texts.some(({ path }) => path.some((_, i) => i > path.findIndex(inStamp) && selectorMatches(s, path, i)))) problems.add(`${where}: \`${s}\` positions a part of the footer's stamp (position: ${placed.value}), expected it in its line: it may lie over the line of the build, to be selected`);
    }
  }
  return [...problems];
}

/**
 * The problems of the contrast of the button of the languages (THE BUTTON'S TEXTS, above): its
 * choices, the one shown and the others, read as the footer's texts are.
 * @param {string} html the page
 * @param {string} css the stylesheets the page links and its own styles
 * @param {{ r: number, g: number, b: number, name?: string }} rust the lightest pixel of the rusty tile
 *   as dist/ serves it: each choice lies on its own tile, without the shell's veil and grain
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function langChoiceContrastProblems(html, css, rust, where) {
  return shellTextProblems(html, css, rust, where, { root: (el) => 'data-langs' in el.attrs, what: 'the language button', named: 'the button of the languages [data-langs]', fadesFromRoot: true });
}

/**
 * The problems of the contrast of the cream texts the header and the registration slip's head lay on the
 * shell's brown (THE HEADER'S WORDS AND THE BUREAU'S, above).
 * @param {string} html the page
 * @param {string} css the stylesheets the page links and its own styles
 * @param {{ r: number, g: number, b: number, name?: string }} rust THE SHELL'S BROWN as rendered, at its lightest
 * @param {string} where the page, for the messages
 * @param {{ bureau?: boolean }} [page] whether the page has the head of the registration slip (the home page)
 * @returns {string[]}
 */
export function shellWordsContrastProblems(html, css, rust, where, { bureau = false } = {}) {
  return [
    ...shellTextProblems(html, css, rust, where, { root: (el) => el.attrs['data-shell'] === 'words', what: 'the header', named: "the header's words [data-shell=\"words\"]", fadesFromRoot: true }),
    ...(bureau ? shellTextProblems(html, css, rust, where, { root: (el) => el.attrs['data-home'] === 'bureau', what: 'the Bureau', named: 'the head of the registration slip [data-home="bureau"]' }) : []),
  ];
}

/** The fade of the full header's words as the bar comes in, at rest, at the top of the page: opaque. */
const FADE_AT_REST = /^calc\(\s*1\s*-\s*var\(\s*--shell-p\s*,\s*0\s*\)\s*\)$/i;

/** The contrast of the texts under the element `root` accepts, on the brown of the shell (THE FOOTER'S TEXTS). */
function shellTextProblems(html, css, rust, where, { root, what, named, fadesFromRoot = false }) {
  const problems = [];
  const said = new Set();
  const say = (text) => {
    if (!said.has(text)) problems.push(text);
    said.add(text);
  };
  // The rules that set a property read below; each selector without its states, those it asks beside it.
  const rules = cssRules(css)
    .map((r, order) => ({ ...r, order }))
    .filter((r) => r.declarations.some((d) => TEXT_PROPERTIES.has(d.property)))
    .flatMap((r) =>
      r.selectors.map((selector) => ({ selector, bare: selector.replace(USER_STATES, ''), declarations: r.declarations, order: r.order, spec: specificity(selector), states: [...selector.matchAll(USER_STATES)].map((m) => m[1]) })),
    );
  // The rules whose selector matches an element, whatever the state: read once per element (its
  // `attrs`, one object per element of the page, whatever the text whose path it is on). The selector
  // as written: Astro's scope is an attribute (or a :where() class) the element must carry.
  const matching = new Map();
  const rulesOn = (path, i) => {
    const element = path[i].attrs;
    if (!matching.has(element)) matching.set(element, rules.filter((r) => selectorMatches(r.bare, path, i)));
    return matching.get(element);
  };
  const texts = textElements(html, root);
  if (!texts.length) return [`${where}: ${named} holds no text: its contrast cannot be checked`];
  const brown = parseColour(PALETTE.brown);
  for (const state of STATES) {
    // The value the cascade gives `property` (one of `properties`) on the element at `i`, or null.
    const winner = (path, i, properties) => {
      let best = null;
      for (const r of rulesOn(path, i)) {
        if (!r.states.every((x) => state.allows.includes(x))) continue;
        r.declarations.forEach((d, k) => {
          if (!properties.includes(d.property)) return;
          const later = !best || higher(r.spec, best.spec) > 0 || (higher(r.spec, best.spec) === 0 && (r.order > best.order || (r.order === best.order && k > best.k)));
          if (later) best = { ...d, spec: r.spec, order: r.order, k, selector: r.selector };
        });
      }
      return best;
    };
    for (const { path, text } of texts) {
      const leaf = path.length - 1;
      const name = path[leaf].classes.length ? `.${path[leaf].classes.join('.')}` : `<${path[leaf].tag}>${path[leaf].attrs['data-shell'] ? `[data-shell="${path[leaf].attrs['data-shell']}"]` : ''}`;
      // The colour: the nearest that sets one, inherited.
      let colour = null;
      let colourValue = null;
      for (let i = leaf; i >= 0 && colourValue === null; i--) {
        const w = winner(path, i, ['color']);
        if (w && !/^(inherit|currentcolor|unset)$/i.test(w.value)) colourValue = w.value;
      }
      colour = colourValue === null ? parseColour(PALETTE.ink) : colourOf(colourValue);
      if (!colour) {
        say(`${where}: ${what}'s text « ${text} » (${name}) has the colour ${colourValue}, which cannot be read: its contrast cannot be checked`);
        continue;
      }
      // The opacity, down the path — for the button, from its <nav> down (`fadesFromRoot`): above it is
      // the form of the header it lies in, whose opacity fades the whole form, its brown and its button
      // together (the home page's bar fading in, its own guard scripts/lib/check-shell.mjs's).
      let alpha = 1;
      for (let i = fadesFromRoot ? Math.max(0, path.findIndex(root)) : 0; i <= leaf; i++) {
        const w = winner(path, i, ['opacity']);
        if (!w) continue;
        const o = FADE_AT_REST.test(w.value.trim()) ? 1 : opacityOf(w.value);
        if (o === null) say(`${where}: ${what}'s text « ${text} » (${name}) lies under the opacity ${w.value}, which cannot be read: its contrast cannot be checked`);
        else alpha *= o;
      }
      // The ground: the nearest background, the rusty tile at its lightest pixel and at the brown token.
      let grounds = null;
      for (let i = leaf; i >= 0 && !grounds; i--) {
        const w = winner(path, i, ['background', 'background-color', 'background-image']);
        if (!w || WIDE.test(w.value)) continue;
        if (w.value.includes(RUST_TILE)) {
          grounds = [
            { name: `${rust.name ?? "the rusty tile's lightest pixel"} ${hex(rust)}`, colour: rust },
            { name: `the brown ${PALETTE.brown}`, colour: brown },
          ];
          break;
        }
        if (/url\(/i.test(w.value)) {
          say(`${where}: ${what}'s text « ${text} » (${name}) lies on ${w.value}, which cannot be read: its contrast cannot be checked`);
          grounds = [];
          break;
        }
        const c = colourOf(w.value);
        if (!c) {
          say(`${where}: ${what}'s text « ${text} » (${name}) lies on the ground ${w.value}, which cannot be read: its contrast cannot be checked`);
          grounds = [];
          break;
        }
        if (c.a === 0) continue;
        if (c.a < 1) {
          say(`${where}: ${what}'s text « ${text} » (${name}) lies on the translucent ground ${w.value}: its contrast cannot be checked`);
          grounds = [];
          break;
        }
        grounds = [{ name: hex(c), colour: c }];
      }
      if (!grounds) grounds = [{ name: `the cream ${PALETTE.cream}`, colour: parseColour(PALETTE.cream) }];
      for (const g of grounds) {
        const seen = over(colour, colour.a * alpha, g.colour);
        const ratio = contrast(seen, g.colour);
        if (ratio < STAMP_CONTRAST - 1e-9) say(`${where}: ${what}'s text « ${text} » (${name}) is ${hex(seen)} on ${g.name}, ${ratio.toFixed(2)}:1 ${state.name} — under ${STAMP_CONTRAST}:1 (its colour ${colourValue ?? 'ink'}${alpha < 1 ? ` at opacity ${+alpha.toFixed(3)}` : ''})`);
      }
    }
  }
  return problems;
}
