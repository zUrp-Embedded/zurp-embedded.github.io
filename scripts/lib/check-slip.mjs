// What the measurement slip of a product page must be in dist/: the slip of the mock-up « Bureau
// chaleureux » v11 (the human's, 2026-11-30; ticket #29), src/components/v2/MeasurementSlip.astro,
// recomposed from the pieces the human cut in the perforated panel (src/assets/matiere/fiche/, served
// at /texture/<id>.webp by src/lib/shell-textures.mjs), its strip src/components/v2/PerforatedStrip.astro.
// The home page's registration slip has the same strip, sheet and shadow sheet: scripts/lib/check-home.mjs
// (registrySlipProblems) holds them to the same rules, on the rules that reach its own elements.
//
// Pure checks, called by scripts/check-dist.mjs on every product page with a slip and tested by
// test/slip.test.mjs. Each returns the list of its problems, empty when the build keeps the rules. No
// import but scripts/lib/check-style.mjs, check-charte.mjs, check-a11y.mjs and check-reflow.mjs (none
// with a dependency): the tests run without the site's dependencies.
//
// THE PAGE (slipPageProblems): the slip ([data-slip]) holds its perforated strip ([data-slip-strip],
// hidden from a screen reader: it says nothing) before its sheet ([data-slip-sheet]), which opens on
// its title ([data-slip-title], with text); the slip lies in its wrap ([data-slip-wrap]), which draws
// the shadow sheet.
// THE STYLES (slipStyleProblems), on the CSS a page with a slip is served with, a value read on the
// rules naming exactly its selector (scope aside), outside any at-rule, the cascade's last winning
// (a `background` shorthand resets the longhands before it):
//   - THE PERFORATED STRIP: `.holes` lies on the manila (`--manila`) and lays — itself or on its
//     ::after (STRIP_CAPS) — the top piece and the bottom piece (SLIP_PIECES.top, .bottom); its run
//     (`.holes-run`, or `.holes::before`: STRIP_RUN) lays the perforation (SLIP_PIECES.step), never
//     repeated across, and, outside any at-rule, repeated `round` down — the fallback where the tiers
//     below do not reach. A strip without one of its three pieces fails, and so does a perforation
//     repeated otherwise down (`repeat`, `space`, `no-repeat`: cut, spaced, or alone);
//   - THE SHEET: `.sheet` lies on its piece (SLIP_PIECES.paper), the paper (`--paper`) under it;
//   - THE TITLE: `.slip-title` lies on its piece (SLIP_PIECES.title) stretched to its box
//     (`background-size: 100% 100%`);
//   - THE BARS: `.fill-reference` on the brown bar (SLIP_PIECES.barReference), `.fill-product` on the
//     orange one (SLIP_PIECES.barProduct), each stretched to its width;
//   - THE SHADOW SHEET: `.slip-wrap::before` on the paper's piece, edged with `--brown-light`.
// THE PERFORATION'S GEOMETRY (perforationProblems, ticket #35), computed from the CSS served and the
// sizes of the pieces (scripts/check-dist.mjs reads them in src/assets/matiere/fiche/), at the strip's
// width (`.holes` width):
//   - THE JOINS: each piece is as high as its size makes it (`100% auto`: its height × the strip's
//     width / its width; a length: that length), the top one at the top, the bottom one at the bottom;
//     the run starts at its `top` and ends at its `bottom` (or `inset`). The top piece covers the run's
//     start and the bottom one its end, by 0 to MAX_OVERLAP px each: less is a gap where the manila
//     shows (main before ticket #35: the bottom piece 31.81 px over a run ending 32 px from the
//     bottom, a gap of 0.19 px, the light seam of the linbench audit of 0a53c90); more would cut a
//     hole of the run, a perforation's ends being clear for 5 px only;
//   - THE WHOLE NUMBER, never left to `round` (WebKit does not round: a last step of 33 or 20.5 px, a
//     hole cut): the run's rules under `@container (min-height: <h>px)` (or `(height >= <h>px)`), the
//     strip a size container (`container-type: size`), in increasing order of <h>, each sizing the
//     perforation to the run divided by a whole number n (`calc(100% / n)`, or its percentage) and
//     repeating it as is (`repeat`, or `round`, a no-op on a whole number), never across. Over the
//     heights a tier holds — from its <h> to the next tier's —, n is the whole number nearest to the
//     run over one perforation (the perforation 26.99 px at 40 px, give or take half of one shared by
//     n); a last tier back to `round` closes the ladder. The tiers hold every strip from at most
//     STRIP_HEIGHTS[0] px high to at least STRIP_HEIGHTS[1].
// THE SLIP ON THE POSTER (pinnedSlipCheck, ticket #73: the linbench audit of 1e858a3 saw the slip cut
// the drawing's text — « …NOT FOR CONSTRUCTI » at 861 px, the title block's last row stacked at 320
// and 390 px — the slip pulled a fixed 46 px, or 30 px, over a frame of 14 px). The slip clipped onto
// the poster on top of a product page covers the border band of the drawing, never the drawing inside
// it: no point of its body nor of its clip, tilted, lies in the protected zone — the poster's image
// less PROTECTED_BAND of its side on each edge, the inner border of the provisional posters, inside
// which lies all their text —; it touches the image (its body or its clip, tilted, by a positive
// area: it stays clipped on), and bites it no deeper than it did when the poster had a frame (ticket
// #105, the human's decision of 2026-12-08: the poster bare, its frame gone): before its tilt, neither
// its body nor its clip lies more than MAX_BITE of its layout inside the image — 8 px side by side
// (22 px over a frame of 14 px), 6 px stacked (the clip's jaw; its body clear of the image) —, the
// depth of a part the lesser side of its overlap with the image; it is tilted, its clip at its top.
// The geometry is computed from the CSS served (pinnedSlipGeometry): the cascade of the rules that
// reach the column (`.file`), the board (`.board`, a grid: its tracks sized as CSS Grid sizes them,
// centred or not), the poster's place (`.mount`, bare: its padding read all the same), the poster
// (`.poster`, square, as wide as its place's content), the slip (`.pinned-slip`: its width and margins in its cell, its row's alignment, its
// rotate() about its centre) and its clip (`.clip`, absolute in the slip), at each width of the
// window under its media queries. The one size the CSS does not give, the slip's height, is the
// audit's (SLIP_HEIGHT) and every height of SLIP_HEIGHTS; a value it cannot read is a problem, never
// a guess. What it does not see: the real height of the slip, the fonts, a poster of its own whose
// drawing does not keep its border (the zone protects it all the same) — a browser's audit says
// those.
// THE POSTER'S `sizes` (pagePosterSizesProblems, ticket #246): on the same geometry, with the slip or
// without it, the width the product's own poster is announced at ([data-poster="own"]) holds to the one it
// is laid out at, as the catalog's (POSTER_SIZES of scripts/lib/check-home.mjs).

import { BREAKPOINTS } from '../../src/lib/breakpoints.mjs';
import { cssRules, splitTop } from './check-style.mjs';
import { PALETTE, parseColour } from './check-charte.mjs';
import { higher, selectorMatches, specificity } from './check-a11y.mjs';
import { elementsOf, mediaMatches } from './check-reflow.mjs';
import { POSTER_SIZES, announcedProblems } from './check-home.mjs';

/** The pieces of the slip, as the CSS names them (src/lib/shell-textures.mjs). */
export const SLIP_PIECES = {
  top: '/texture/fiche-perfo-haut.webp',
  step: '/texture/fiche-perfo-pas.webp',
  bottom: '/texture/fiche-perfo-bas.webp',
  title: '/texture/fiche-titre.webp',
  paper: '/texture/fiche-papier.webp',
  barReference: '/texture/fiche-barre-brune.webp',
  barProduct: '/texture/fiche-barre-orange.webp',
};

/** The rules that may lay the strip's two pieces, and its run of perforations. */
export const STRIP_CAPS = ['.holes::after', '.holes'];
export const STRIP_RUN = ['.holes-run', '.holes::before'];

/** The most a piece may cover the run, in px: a perforation's first and last 5 px have no hole. */
export const MAX_OVERLAP = 4;

/** The heights of the strip, in px, the tiers must hold: from at most the first, to at least the second. */
export const STRIP_HEIGHTS = [200, 1500];

/** A selector as the sources write it: Astro's scope dropped, `::before` with two colons, spaces normalised. */
const bare = (selector) =>
  selector
    .replace(/\[data-astro-cid-[\w-]+\]/g, '')
    .replace(/:where\(\.astro-[\w-]+\)/g, '')
    .replace(/(?<!:):(before|after)\b/g, '::$1')
    .replace(/\s+/g, ' ')
    .trim();

/** The declarations of the rules naming exactly `selector`, outside any at-rule, in the CSS's order. */
const declarationsOf = (rules, selector) => rules.filter((r) => r.at.length === 0 && r.selectors.some((s) => bare(s) === selector)).flatMap((r) => r.declarations);

/** A colour value's hex, a token's variable resolved; null when it is neither. */
function hexOf(value) {
  const t = value.trim().toLowerCase();
  const variable = t.match(/^var\(\s*--([\w-]+)\s*\)$/);
  if (variable) return PALETTE[variable[1]] ?? null;
  return /^#[0-9a-f]{6}$/.test(t) ? t : null;
}

const REPEATS = /^(repeat|no-repeat|round|space|repeat-x|repeat-y)$/i;

/** The repeat of a layer's keywords as [across, down]. */
function repeatOf(tokens) {
  const words = tokens.filter((t) => REPEATS.test(t)).map((t) => t.toLowerCase());
  if (!words.length) return ['repeat', 'repeat'];
  if (words[0] === 'repeat-x') return ['repeat', 'no-repeat'];
  if (words[0] === 'repeat-y') return ['no-repeat', 'repeat'];
  return [words[0], words[1] ?? words[0]];
}

const SIZE = /^(auto|cover|contain|[-+]?(\d+\.?\d*|\.\d+)(%|px|em|rem|vw|vh|vmin|vmax)?)$/i;

const POSITION = /^(top|bottom|left|right|center|[-+]?(\d+\.?\d*|\.\d+)(%|px|em|rem)?)$/i;

/**
 * The background of a rule's declarations, the cascade applied: its layers, each { image, repeat:
 * [across, down], size, position }, and its colour. A `background` shorthand sets every longhand; a
 * longhand after it replaces its own list; a list shorter than the layers repeats (CSS Backgrounds 3,
 * § 2.2).
 */
export function backgroundOf(declarations) {
  let images = [];
  let repeats = [['repeat', 'repeat']];
  let sizes = ['auto'];
  let positions = ['0% 0%'];
  let colour = null;
  for (const { property, value } of declarations) {
    if (property === 'background') {
      images = [];
      repeats = [];
      sizes = [];
      positions = [];
      colour = null;
      for (const layer of splitTop(value, ',')) {
        const [main, size] = splitTop(layer, '/');
        const tokens = [...splitTop(main, ' '), ...splitTop(size ?? '', ' ')];
        images.push(tokens.find((t) => /^(url|[\w-]*gradient)\(/i.test(t)) ?? null);
        repeats.push(repeatOf(tokens));
        const sized = splitTop(size ?? '', ' ').filter((t) => SIZE.test(t)).slice(0, 2);
        sizes.push(sized.length ? sized.join(' ') : 'auto');
        const placed = splitTop(main, ' ').filter((t) => POSITION.test(t));
        positions.push(placed.length ? placed.join(' ') : '0% 0%');
        const c = tokens.map(hexOf).find(Boolean);
        if (c) colour = c;
      }
    } else if (property === 'background-image') images = splitTop(value, ',').map((v) => (/^none$/i.test(v) ? null : v));
    else if (property === 'background-repeat') repeats = splitTop(value, ',').map((v) => repeatOf(splitTop(v, ' ')));
    else if (property === 'background-size') sizes = splitTop(value, ',').map((v) => splitTop(v, ' ').join(' '));
    else if (property === 'background-position') positions = splitTop(value, ',').map((v) => splitTop(v, ' ').join(' '));
    else if (property === 'background-color') colour = hexOf(value);
  }
  const layers = images.map((image, i) => ({ image, repeat: repeats[i % repeats.length], size: sizes[i % sizes.length], position: positions[i % positions.length] }));
  return { layers, colour };
}

/** The layer of `bg` whose image is `url`, or null. */
const layerOf = (bg, url) => bg.layers.find((l) => l.image && l.image.includes(url)) ?? null;

/** Whether a background-size stretches its piece to the box: `100% 100%`. */
const stretched = (size) => splitTop(size ?? '', ' ').join(' ') === '100% 100%';

/** The rules of a stylesheet, or those given, already read (cssRules, or a part of them). */
const rulesOf = (css) => (typeof css === 'string' ? cssRules(css) : css);

/**
 * The problems of the pieces of the perforated strip (THE PERFORATED STRIP, above).
 * @param {string | ReturnType<typeof cssRules>} css the stylesheets, or the rules to read
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function stripStyleProblems(css, where) {
  const problems = [];
  const rules = rulesOf(css);
  const bg = (selector) => backgroundOf(declarationsOf(rules, selector));
  // The perforated strip: on the manila; its top and its bottom pieces; its run, the perforation
  // repeated round down outside the tiers (perforationProblems reads them).
  const strip = bg('.holes');
  const caps = STRIP_CAPS.map(bg);
  for (const [name, url] of [['top', SLIP_PIECES.top], ['bottom', SLIP_PIECES.bottom]]) {
    if (!caps.some((c) => layerOf(c, url))) problems.push(`${where}: the perforated strip (\`.holes\`, or its ::after) has no ${name} piece ${url}: a strip is its three pieces`);
  }
  if (strip.colour !== PALETTE.manila) problems.push(`${where}: the perforated strip (\`.holes\`) lies on ${JSON.stringify(strip.colour)}, expected the manila ${PALETTE.manila}`);
  const run = STRIP_RUN.find((selector) => layerOf(bg(selector), SLIP_PIECES.step));
  const step = run && layerOf(bg(run), SLIP_PIECES.step);
  if (!step) problems.push(`${where}: the perforated strip (\`${STRIP_RUN.join('`, or `')}\`) has no perforation ${SLIP_PIECES.step}: a strip is its three pieces`);
  else {
    const [across, down] = step.repeat;
    if (down !== 'round') problems.push(`${where}: the perforation (\`${run}\`) is repeated down \`${down}\`, expected \`round\`: a whole number of perforations, never one cut`);
    if (across !== 'no-repeat') problems.push(`${where}: the perforation (\`${run}\`) is repeated across \`${across}\`, expected \`no-repeat\`: one column of perforations`);
  }
  return problems;
}

/** The problems of a slip's sheet, the rules of `selector`, on its paper (THE SHEET, above). */
export function sheetStyleProblems(css, where, selector = '.sheet') {
  const problems = [];
  const rules = rulesOf(css);
  // The sheet, on its paper.
  const sheet = backgroundOf(declarationsOf(rules, selector));
  if (!layerOf(sheet, SLIP_PIECES.paper)) problems.push(`${where}: the slip's sheet (\`${selector}\`) has no piece ${SLIP_PIECES.paper}`);
  if (sheet.colour !== PALETTE.paper) problems.push(`${where}: the slip's sheet (\`${selector}\`) lies on ${JSON.stringify(sheet.colour)}, expected the paper ${PALETTE.paper} under its piece`);
  return problems;
}

/** The problems of a slip's shadow sheet, the rules of `selector` (THE SHADOW SHEET, above). */
export function shadowSheetProblems(css, where, selector = '.slip-wrap::before') {
  const problems = [];
  const rules = rulesOf(css);
  // The shadow sheet: the paper's piece, the --brown-light edge.
  const shadow = declarationsOf(rules, selector);
  if (!layerOf(backgroundOf(shadow), SLIP_PIECES.paper)) problems.push(`${where}: the shadow sheet (\`${selector}\`) has no piece ${SLIP_PIECES.paper}`);
  const edge = shadow.filter((d) => d.property === 'border' || d.property === 'border-color').pop()?.value ?? '';
  if (!splitTop(edge, ' ').some((t) => hexOf(t) === PALETTE['brown-light'])) problems.push(`${where}: the shadow sheet (\`${selector}\`) is edged ${JSON.stringify(edge || null)}, expected --brown-light`);
  return problems;
}

/**
 * The problems of the slip's pieces in the CSS a page with a slip is served with (THE STYLES, above).
 * @param {string} css every stylesheet of the page, concatenated
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function slipStyleProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  const bg = (selector) => backgroundOf(declarationsOf(rules, selector));

  // The perforated strip, then the sheet, on its paper.
  problems.push(...stripStyleProblems(rules, where));
  problems.push(...sheetStyleProblems(rules, where));

  // The title, on its piece stretched.
  const title = layerOf(bg('.slip-title'), SLIP_PIECES.title);
  if (!title) problems.push(`${where}: the slip's title (\`.slip-title\`) has no piece ${SLIP_PIECES.title}`);
  else if (!stretched(title.size)) problems.push(`${where}: the slip's title piece (\`.slip-title\`) is sized ${JSON.stringify(title.size)}, expected stretched to the title, 100% 100%`);

  // The bars.
  for (const [selector, url] of [['.fill-reference', SLIP_PIECES.barReference], ['.fill-product', SLIP_PIECES.barProduct]]) {
    const own = backgroundOf([...declarationsOf(rules, '.fill'), ...declarationsOf(rules, selector)]);
    const bar = layerOf(own, url);
    if (!bar) problems.push(`${where}: the bar \`${selector}\` has no piece ${url}`);
    else if (!stretched(bar.size)) problems.push(`${where}: the bar \`${selector}\` is sized ${JSON.stringify(bar.size)}, expected stretched to its width, 100% 100%`);
  }

  // The shadow sheet.
  problems.push(...shadowSheetProblems(rules, where));
  return problems;
}

/** A length in px (`31px`, `0`), or null. */
function px(value) {
  const m = (value ?? '').trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+))(px)?$/i);
  if (!m || (!m[2] && parseFloat(m[1]) !== 0)) return null;
  return parseFloat(m[1]);
}

/**
 * The vertical place of a background position, in % (`top` 0, `bottom` 100, `center` 50, a
 * percentage as written, `0` 0), or null when it is a length or cannot be read.
 */
function verticalOf(position) {
  const tokens = splitTop(position ?? '', ' ').map((t) => t.toLowerCase());
  const word = { top: 0, bottom: 100, center: 50 };
  const value = (t) => (t in word ? word[t] : t === '0' ? 0 : /^-?\d+(\.\d+)?%$/.test(t) ? parseFloat(t) : null);
  if (tokens.length === 1) return tokens[0] === 'top' || tokens[0] === 'bottom' ? word[tokens[0]] : 50;
  if (tokens.length !== 2) return null;
  const [a, b] = tokens;
  // `top left` and `left top` alike: a keyword of the vertical axis first is the vertical one.
  return a === 'top' || a === 'bottom' || b === 'left' || b === 'right' ? value(a) : value(b);
}

/** The fraction of the run a perforation's height takes, from its size's height (`calc(100% / 7)`, `14.2857%`), or null. */
function fractionOf(size) {
  const h = splitTop(size ?? '', ' ')[1];
  if (!h) return null;
  const division = h.replace(/\s+/g, '').match(/^calc\(100%\/(\d+(?:\.\d+)?)\)$/i);
  if (division) return 1 / Number(division[1]);
  const percent = h.match(/^(\d+(?:\.\d+)?)%$/);
  return percent ? Number(percent[1]) / 100 : null;
}

/** The least height of a container query (`@container (min-height:75.49px)`, `@container (height>=75.49px)`), or null. */
function tierHeight(prelude) {
  const m = prelude.replace(/\s+/g, '').match(/^@container(?:[a-z][\w-]*)?\((?:min-height:([\d.]+)px|height>=([\d.]+)px)\)$/i);
  return m ? Number(m[1] ?? m[2]) : null;
}

/**
 * The problems of the perforation's geometry in the CSS a page with a slip is served with (THE
 * PERFORATION'S GEOMETRY, above).
 * @param {string | ReturnType<typeof cssRules>} css every stylesheet of the page, concatenated, or
 *   the rules to read
 * @param {string} where the page, for the messages
 * @param {{ top: { width: number, height: number }, step: { width: number, height: number }, bottom: { width: number, height: number } }} pieces
 *   the sizes of the three pieces of the strip, in px (their sources')
 * @returns {string[]}
 */
export function perforationProblems(css, where, pieces) {
  const problems = [];
  const rules = rulesOf(css);
  const at = (selector) => rules.filter((r) => r.at.length === 0 && r.selectors.some((s) => bare(s) === selector)).flatMap((r) => r.declarations);
  const lastOf = (declarations, property) => declarations.filter((d) => d.property === property).pop()?.value ?? null;
  const width = px(lastOf(at('.holes'), 'width'));
  if (width === null) return [`${where}: the perforated strip (\`.holes\`) has the width ${JSON.stringify(lastOf(at('.holes'), 'width'))}, which cannot be read: its joins cannot be computed`];

  // The two pieces, as high as their size makes them at the strip's width.
  const capsAt = STRIP_CAPS.find((selector) => layerOf(backgroundOf(at(selector)), SLIP_PIECES.top));
  const capsBg = capsAt ? backgroundOf(at(capsAt)) : null;
  const heightOf = (name) => {
    const layer = capsBg && layerOf(capsBg, SLIP_PIECES[name]);
    if (!layer) return null;
    const [w, h = 'auto'] = splitTop(layer.size, ' ');
    if (verticalOf(layer.position) !== (name === 'top' ? 0 : 100)) problems.push(`${where}: the ${name} piece of the strip (\`${capsAt}\`) lies at ${JSON.stringify(layer.position)}, expected at the ${name}`);
    const scale = w === '100%' ? width / pieces[name].width : px(w) !== null ? px(w) / pieces[name].width : null;
    if (h !== 'auto') return px(h);
    return scale === null ? null : pieces[name].height * scale;
  };
  const top = heightOf('top');
  const bottom = heightOf('bottom');

  // The run, between them.
  const runAt = STRIP_RUN.find((selector) => layerOf(backgroundOf(at(selector)), SLIP_PIECES.step));
  if (!runAt) return [...problems, `${where}: the perforated strip has no run of perforations (\`${STRIP_RUN.join('`, or `')}\`): its joins cannot be computed`];
  // Its top and its bottom: the last of `top` (`bottom`) and `inset`, in the order of the CSS.
  const run = at(runAt);
  const side = (name, index) =>
    px(run.filter((d) => d.property === name || d.property === 'inset').map((d) => (d.property === name ? d.value : (splitTop(d.value, ' ')[index] ?? splitTop(d.value, ' ')[0]))).pop());
  const runTop = side('top', 0);
  const runBottom = side('bottom', 2);
  for (const [name, cap, end, which] of [['top', top, runTop, 'start'], ['bottom', bottom, runBottom, 'end']]) {
    if (cap === null || end === null) {
      problems.push(`${where}: the ${name} join of the strip cannot be computed (the ${name} piece ${cap === null ? 'unread' : `${cap.toFixed(2)} px high`}, the run's ${name} ${end === null ? 'unread' : `${end} px`})`);
      continue;
    }
    const overlap = cap - end;
    if (overlap < -1e-9) problems.push(`${where}: the ${name} piece of the strip (${cap.toFixed(2)} px high at ${width} px wide) stops ${(-overlap).toFixed(2)} px short of the run's ${which} (\`${runAt}\` ${name}: ${end}px): a gap where the manila shows, a light seam`);
    else if (overlap > MAX_OVERLAP + 1e-9) problems.push(`${where}: the ${name} piece of the strip (${cap.toFixed(2)} px high) covers ${overlap.toFixed(2)} px of the run (\`${runAt}\` ${name}: ${end}px), more than ${MAX_OVERLAP} px: it cuts a hole`);
  }

  // The whole number: the tiers.
  const step = (pieces.step.height * width) / pieces.step.width;
  const edges = (runTop ?? 0) + (runBottom ?? 0);
  if (!/^size$/.test(lastOf(at('.holes'), 'container-type') ?? '')) problems.push(`${where}: the perforated strip (\`.holes\`) is not a size container (container-type: size): no tier can count its perforations, the number is left to \`round\`, which WebKit does not round`);
  const tiers = [];
  for (const r of rules) {
    if (r.at.length !== 1 || !/^@container\b/i.test(r.at[0]) || !r.selectors.some((s) => bare(s) === runAt)) continue;
    const h = tierHeight(r.at[0]);
    if (h === null) {
      problems.push(`${where}: a tier of the perforation (${r.at[0]}) is not read: a tier starts at a least height (min-height, or height >=)`);
      continue;
    }
    const size = lastOf(r.declarations, 'background-size');
    const repeat = lastOf(r.declarations, 'background-repeat');
    tiers.push({ h, size, repeat: repeat ? repeatOf(splitTop(repeat, ' ')) : null, prelude: r.at[0] });
  }
  if (!tiers.length) {
    problems.push(`${where}: the perforation (\`${runAt}\`) has no tier (@container): its number is left to \`round\`, which WebKit does not round — a last step of 33 or 20.5 px, a hole cut`);
    return problems;
  }
  let open = null; // the explicit tier whose upper bound is the next tier's start
  let reach = null;
  for (const [i, tier] of tiers.entries()) {
    if (i && tier.h <= tiers[i - 1].h) problems.push(`${where}: the tiers of the perforation are not in increasing order (${tiers[i - 1].prelude} before ${tier.prelude}): a later tier wins`);
    if (open) {
      const n = open.n;
      const high = (tier.h - edges) / step;
      if (high > n + 0.5 + 0.01) problems.push(`${where}: the tier of ${n} perforation(s) (${open.prelude}) holds up to ${tier.h} px, where ${n + 1} are nearer: a perforation stretched to ${((tier.h - edges) / n).toFixed(2)} px for ${step.toFixed(2)}`);
      reach = tier.h;
      open = null;
    }
    const fraction = fractionOf(tier.size);
    const [across, down] = tier.repeat ?? [];
    if (fraction === null) {
      // Back to the fallback: the perforation at its size, repeated round.
      // `100%` alone is `100% auto` (a minifier drops the `auto`).
      if (/^100%( auto)?$/.test(tier.size ?? '') && down === 'round') continue;
      problems.push(`${where}: the tier ${tier.prelude} sizes the perforation ${JSON.stringify(tier.size)}, expected the run divided by a whole number (calc(100% / n)), or back to the fallback (100% auto, round)`);
      continue;
    }
    const n = Math.round(1 / fraction);
    // n perforations end within 1/10 000 of the run's end (0.2 px of a 2 000 px run, under the bottom piece's cover).
    if (Math.abs(n * fraction - 1) > 1e-4) problems.push(`${where}: the tier ${tier.prelude} sizes the perforation to ${(fraction * 100).toFixed(4)} % of the run: not a whole number of perforations (${(1 / fraction).toFixed(3)}), one is cut`);
    if (!['repeat', 'round'].includes(down) || across !== 'no-repeat') problems.push(`${where}: the tier ${tier.prelude} repeats the perforation ${JSON.stringify((tier.repeat ?? []).join(' ') || null)}, expected no-repeat repeat: ${n} of them, one column`);
    const low = (tier.h - edges) / step;
    if (low < n - 0.5 - 0.01) problems.push(`${where}: the tier of ${n} perforation(s) (${tier.prelude}) starts at ${tier.h} px, where ${n - 1} are nearer: a perforation squeezed to ${((tier.h - edges) / n).toFixed(2)} px for ${step.toFixed(2)}`);
    open = { n, prelude: tier.prelude };
  }
  if (open) problems.push(`${where}: the last tier of the perforation (${open.prelude}, ${open.n} of them) holds every taller strip: close the ladder with a tier back to the fallback (100% auto, round)`);
  if (tiers[0].h > STRIP_HEIGHTS[0]) problems.push(`${where}: the tiers of the perforation start at ${tiers[0].h} px: a strip from ${STRIP_HEIGHTS[0]} px is left to \`round\``);
  if (reach !== null && reach < STRIP_HEIGHTS[1]) problems.push(`${where}: the tiers of the perforation stop at ${reach} px: a strip up to ${STRIP_HEIGHTS[1]} px is left to \`round\``);
  return problems;
}

/** The opening tags of `html`: each { tag, attrs, at }. */
function openings(html) {
  return [...html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)].map((m) => ({
    tag: m[1].toLowerCase(),
    attrs: Object.fromEntries([...m[2].matchAll(/([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)].map((a) => [a[1].toLowerCase(), a[2] ?? a[3] ?? a[4] ?? ''])),
    at: m.index,
  }));
}

/**
 * The problems of the slip of a page (THE PAGE, above). A page without a slip has none.
 * @param {string} html the page
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function slipPageProblems(html, where) {
  const problems = [];
  const tags = openings(html);
  const slips = tags.filter((t) => 'data-slip' in t.attrs);
  if (!slips.length) return problems;
  const of = (name) => tags.filter((t) => name in t.attrs);
  const [wraps, strips, sheets, titles] = [of('data-slip-wrap'), of('data-slip-strip'), of('data-slip-sheet'), of('data-slip-title')];
  if (wraps.length !== 1 || !(wraps[0].at < slips[0].at)) problems.push(`${where}: the slip is not in its wrap [data-slip-wrap] (${wraps.length} wrap(s)): the wrap draws the shadow sheet`);
  if (strips.length !== 1) problems.push(`${where}: ${strips.length} perforated strip(s) [data-slip-strip], expected 1`);
  else if (strips[0].attrs['aria-hidden'] !== 'true') problems.push(`${where}: the perforated strip is not hidden from a screen reader (aria-hidden="true"): it says nothing`);
  if (sheets.length !== 1) problems.push(`${where}: ${sheets.length} sheet(s) [data-slip-sheet], expected 1`);
  if (strips.length === 1 && sheets.length === 1 && !(strips[0].at < sheets[0].at)) problems.push(`${where}: the perforated strip is not on the left of the sheet (before it)`);
  if (titles.length !== 1 || (sheets.length === 1 && !(sheets[0].at < titles[0].at))) problems.push(`${where}: the slip's title [data-slip-title] is not the first thing on its sheet (${titles.length} title(s))`);
  return problems;
}

// --- The slip clipped onto the poster (ticket #73) -------------------------------------------------

/**
 * The band of the poster's drawing the slip may cover, as a share of its side: the inner border of
 * the provisional posters (src/lib/placeholder-posters.mjs: `IN = 44` on PLACEHOLDER_SIZE 1200),
 * outside which they hold their zone markers only. Inside it lies every text of the drawing.
 */
export const PROTECTED_BAND = 44 / 1200;

/**
 * The deepest the slip — its body or its clip, before its tilt — may lie inside the poster's image,
 * by layout, px (ticket #105): what it bit when the poster had its frame of 14 px — 22 px over the
 * frame side by side, 8 px on the image; stacked, its body 8 px under the image, its clip's top 6 px
 * into it. The tilt adds to it what it adds (the protected zone bounds it).
 */
export const MAX_BITE = Object.freeze({ side: 8, stacked: 6 });

/** The widths of the window the criteria of ticket #73 name, in px, and both sides of the site's step (ticket #246). */
export const SLIP_WIDTHS = [320, 390, 600, BREAKPOINTS.desktop - 1, BREAKPOINTS.desktop, 900, 960, 1011, 1280];

/** The widths swept besides, every pixel, and the classic scrollbars a window may lose to them. */
export const SLIP_SWEEP = [320, 1300];
export const SCROLLBARS = [0, 17];

/**
 * The slip's height, which the CSS does not declare (its content gives it): the linbench audit of
 * 1e858a3 measured about 490 px at 861 px; it changes with the language and the slip's width. The
 * geometry is held at that height and over the whole range below: every 10 px at the widths of
 * SLIP_WIDTHS, every 50 px over the sweep.
 */
export const SLIP_HEIGHT = 490;
export const SLIP_HEIGHTS = [200, 900];

/** The rules of a state are not the page's layout. */
const STATE = /:(hover|active|focus-visible|focus-within|focus|visited|target)(?![-\w])/;

/** A length of a CSS value, in px: px, %, vw, em and rem (16 px), calc(), min(), max(), clamp(), env() at its fallback; null otherwise. */
export function lengthOf(text, { basis = null, vw = null } = {}) {
  const s = String(text).trim();
  // A plain number of px, the most of what is read: no expression to walk.
  if (/^[-+]?(?:\d+\.?\d*|\.\d+)px$/i.test(s)) return parseFloat(s);
  let i = 0;
  const ws = () => {
    while (i < s.length && /\s/.test(s[i])) i++;
  };
  const fail = () => {
    throw new Error('unreadable');
  };
  // A value: { px } a length, { n } a number.
  const factor = () => {
    ws();
    const num = s.slice(i).match(/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?(%|[a-z]+)?/i);
    if (num) {
      i += num[0].length;
      const n = parseFloat(num[0]);
      const unit = (num[1] ?? '').toLowerCase();
      if (!unit) return { n };
      if (unit === 'px') return { px: n };
      if (unit === 'em' || unit === 'rem') return { px: n * 16 };
      if (unit === '%') return basis === null ? fail() : { px: (basis * n) / 100 };
      if (unit === 'vw') return vw === null ? fail() : { px: (vw * n) / 100 };
      return fail();
    }
    const fn = s.slice(i).match(/^([a-z-]*)\(/i);
    if (!fn) return fail();
    i += fn[0].length;
    const name = fn[1].toLowerCase();
    if (name === 'env') {
      const comma = s.indexOf(',', i);
      const close = s.indexOf(')', i);
      if (comma < 0 || comma > close) return fail();
      i = comma + 1;
    }
    const args = [expression()];
    ws();
    while (s[i] === ',') {
      i++;
      args.push(expression());
      ws();
    }
    if (s[i] !== ')') return fail();
    i++;
    const px = args.map((a) => (a.px !== undefined ? a.px : a.n === 0 ? 0 : fail()));
    if (name === '' || name === 'calc' || name === 'env') return args.length === 1 ? args[0] : fail();
    if (name === 'min') return { px: Math.min(...px) };
    if (name === 'max') return { px: Math.max(...px) };
    if (name === 'clamp') return args.length === 3 ? { px: Math.max(px[0], Math.min(px[1], px[2])) } : fail();
    return fail();
  };
  const term = () => {
    let a = factor();
    for (ws(); s[i] === '*' || s[i] === '/'; ws()) {
      const op = s[i++];
      const b = factor();
      if (op === '*') a = a.n !== undefined ? (b.n !== undefined ? { n: a.n * b.n } : { px: a.n * b.px }) : b.n !== undefined ? { px: a.px * b.n } : fail();
      else a = b.n !== undefined && b.n !== 0 ? (a.n !== undefined ? { n: a.n / b.n } : { px: a.px / b.n }) : fail();
    }
    return a;
  };
  const expression = () => {
    let a = term();
    for (ws(); (s[i] === '+' || s[i] === '-') && /\s/.test(s[i + 1] ?? ''); ws()) {
      const sign = s[i++] === '+' ? 1 : -1;
      const b = term();
      const pa = a.px ?? (a.n === 0 ? 0 : fail());
      const pb = b.px ?? (b.n === 0 ? 0 : fail());
      a = { px: pa + sign * pb };
    }
    return a;
  };
  try {
    const v = expression();
    ws();
    if (i !== s.length) return null;
    return v.px ?? (v.n === 0 ? 0 : null);
  } catch {
    return null;
  }
}

/** An angle of `rotate()`, in degrees; null when unreadable. */
function angleOf(text) {
  const m = String(text).trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+))(deg|rad|turn|grad)?$/i);
  if (!m || (!m[2] && parseFloat(m[1]) !== 0)) return null;
  const n = parseFloat(m[1]);
  return { deg: n, rad: (n * 180) / Math.PI, turn: n * 360, grad: n * 0.9 }[(m[2] ?? 'deg').toLowerCase()];
}

/** The longhands a declaration sets, among those the geometry reads: [property, value][]. */
function longhands({ property, value }) {
  const v = splitTop(value, ' ');
  const box = (name, [t, r = t, b = t, l = r]) => [[`${name}-top`, t], [`${name}-right`, r], [`${name}-bottom`, b], [`${name}-left`, l]];
  if (property === 'padding' || property === 'margin') return box(property, v);
  if (property === 'padding-inline' || property === 'margin-inline') {
    const base = property.split('-')[0];
    return [[`${base}-left`, v[0]], [`${base}-right`, v[1] ?? v[0]]];
  }
  if (property === 'padding-block' || property === 'margin-block') {
    const base = property.split('-')[0];
    return [[`${base}-top`, v[0]], [`${base}-bottom`, v[1] ?? v[0]]];
  }
  const logical = property.match(/^(padding|margin|inset)-(inline|block)-(start|end)$/);
  if (logical) return [[`${logical[1] === 'inset' ? '' : `${logical[1]}-`}${{ 'inline-start': 'left', 'inline-end': 'right', 'block-start': 'top', 'block-end': 'bottom' }[`${logical[2]}-${logical[3]}`]}`, value]];
  if (property === 'inset') return box('', v).map(([p, x]) => [p.slice(1), x]);
  if (property === 'gap') return [['row-gap', v[0]], ['column-gap', v[1] ?? v[0]]];
  if (property === 'grid-gap') return [['row-gap', v[0]], ['column-gap', v[1] ?? v[0]]];
  if (property === 'place-items') return [['align-items', v[0]], ['justify-items', v[1] ?? v[0]]];
  if (property === 'place-self') return [['align-self', v[0]], ['justify-self', v[1] ?? v[0]]];
  return [[property, value]];
}

/** What the geometry reads of each element, the others left. */
const READ = new Set([
  'box-sizing', 'display', 'position', 'width', 'max-width', 'height', 'aspect-ratio', 'object-fit', 'transform', 'transform-origin', 'rotate', 'translate', 'scale',
  'grid-template-columns', 'grid-template', 'grid', 'grid-column', 'grid-row', 'grid-area', 'grid-auto-flow', 'justify-content', 'justify-items', 'justify-self', 'align-items', 'align-self', 'row-gap', 'column-gap',
  'top', 'left', 'right', 'bottom', 'border-width', 'border', 'border-top', 'border-left', 'border-right', 'border-bottom',
  ...['padding', 'margin'].flatMap((b) => ['top', 'right', 'bottom', 'left'].map((side) => `${b}-${side}`)),
]);

/**
 * The elements of the top of a product page the geometry lays out, from <html> down, each { tag,
 * classes, attrs }, `scope` (Astro's scope attribute of the page, `data-astro-cid-…`) on the page's own;
 * `slipped`, whether the page has a slip.
 */
function topPath(scope, slipped) {
  const own = scope ? { [scope]: '' } : {};
  const el = (tag, classes, attrs = {}) => ({ tag, classes, attrs: { ...own, ...attrs } });
  const html = { tag: 'html', classes: [], attrs: {} };
  const body = { tag: 'body', classes: [], attrs: {} };
  const file = el('main', ['file']);
  const top = el('section', ['top']);
  const board = el('div', slipped ? ['board', 'with-slip'] : ['board'], { 'data-page-board': '' });
  return {
    file: [html, body, file],
    board: [html, body, file, top, board],
    mount: [html, body, file, top, board, el('div', ['mount'], { 'data-poster-mount': '' })],
    poster: [html, body, file, top, board, el('div', ['mount'], { 'data-poster-mount': '' }), el('img', ['poster'], { 'data-poster': '' })],
    slip: [html, body, file, top, board, el('div', ['pinned-slip'], { 'data-slip-pinned': '' })],
    clip: [html, body, file, top, board, el('div', ['pinned-slip'], { 'data-slip-pinned': '' }), el('span', ['clip', 'z2-brass-clip'], { 'aria-hidden': 'true', 'data-slip-clip': '' })],
  };
}

/** The values of the properties READ an element is given at a window `width` px wide: the cascade's winner of each. */
function computedAt(rules, path, width) {
  const out = {};
  const rank = {};
  rules.forEach((r) => {
    if (!r.at.every((a) => !/^@media\b/i.test(a) || mediaMatches(a.replace(/^@media\s*/i, ''), width))) return;
    const matching = r.selectors.filter((s) => !STATE.test(s) && selectorMatches(s, path, path.length - 1));
    if (!matching.length) return;
    const spec = matching.map(specificity).sort((a, b) => higher(b, a))[0];
    for (const d of r.declarations) {
      for (const [p, v] of longhands(d)) {
        if (!READ.has(p)) continue;
        if (rank[p] && higher(spec, rank[p]) < 0) continue;
        out[p] = v;
        rank[p] = spec;
      }
    }
  });
  return out;
}

/** The values the elements of the top are given at a window `width` px wide, by element. */
function stylesAt(rules, scope, width, slipped = true) {
  const path = topPath(scope, slipped);
  return Object.fromEntries(Object.keys(path).map((name) => [name, computedAt(rules, path[name], width)]));
}

/** A memo of stylesAt: one cascade per set of media queries a width matches. */
function stylesMemo(rules, scope, slipped = true) {
  const media = [...new Set(rules.flatMap((r) => r.at.filter((a) => /^@media\b/i.test(a))))];
  const memo = new Map();
  return (width) => {
    const key = media.map((a) => (mediaMatches(a.replace(/^@media\s*/i, ''), width) ? 1 : 0)).join('');
    if (!memo.has(key)) memo.set(key, stylesAt(rules, scope, width, slipped));
    return memo.get(key);
  };
}

/** The tracks of a `grid-template-columns`: each { min, max } in px, or { min, fr }; null when unreadable. */
function tracksOf(value, basis) {
  if (!value || value === 'none') return null;
  const tracks = [];
  for (const t of splitTop(value, ' ')) {
    const mm = t.match(/^minmax\((.*)\)$/i);
    const [lo, hi] = mm ? splitTop(mm[1], ',') : [t, t];
    const fr = hi?.match(/^(\d+\.?\d*|\.\d+)fr$/i);
    const min = /^(\d+\.?\d*|\.\d+)fr$/i.test(lo) ? null : lengthOf(lo, { basis });
    if (min === null) return null;
    if (fr) tracks.push({ min, fr: parseFloat(fr[1]) });
    else {
      const max = lengthOf(hi, { basis });
      if (max === null) return null;
      tracks.push({ min, max: Math.max(min, max) });
    }
  }
  return tracks;
}

/** The sizes of the tracks in `space` px (CSS Grid 1, § 12: free space shared equally up to each track's limit, then to the fr). */
function sizeTracks(tracks, space) {
  const sizes = tracks.map((t) => t.min);
  if (tracks.some((t) => t.fr !== undefined)) {
    if (tracks.some((t) => t.fr === undefined && t.max > t.min)) return null;
    const free = Math.max(0, space - sizes.reduce((a, b) => a + b, 0));
    const frs = tracks.reduce((a, t) => a + (t.fr ?? 0), 0);
    return tracks.map((t, k) => (t.fr !== undefined ? Math.max(t.min, sizes[k] + (free * t.fr) / frs) : sizes[k]));
  }
  let free = space - sizes.reduce((a, b) => a + b, 0);
  while (free > 1e-9) {
    const open = tracks.map((t, k) => k).filter((k) => sizes[k] < tracks[k].max - 1e-9);
    if (!open.length) break;
    const share = Math.min(free / open.length, ...open.map((k) => tracks[k].max - sizes[k]));
    for (const k of open) sizes[k] += share;
    free -= share * open.length;
  }
  return sizes;
}

/** A convex polygon clipped to the rectangle { x0, y0, x1, y1 } (Sutherland–Hodgman). */
function clipTo(points, r) {
  const edges = [
    [(p) => p[0] >= r.x0, (a, b) => [r.x0, a[1] + ((b[1] - a[1]) * (r.x0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= r.x1, (a, b) => [r.x1, a[1] + ((b[1] - a[1]) * (r.x1 - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= r.y0, (a, b) => [a[0] + ((b[0] - a[0]) * (r.y0 - a[1])) / (b[1] - a[1]), r.y0]],
    [(p) => p[1] <= r.y1, (a, b) => [a[0] + ((b[0] - a[0]) * (r.y1 - a[1])) / (b[1] - a[1]), r.y1]],
  ];
  let out = points;
  for (const [inside, cut] of edges) {
    const input = out;
    out = [];
    input.forEach((p, k) => {
      const q = input[(k + 1) % input.length];
      if (inside(p)) {
        out.push(p);
        if (!inside(q)) out.push(cut(p, q));
      } else if (inside(q)) out.push(cut(p, q));
    });
    if (!out.length) break;
  }
  return out;
}

/** The area of a polygon (shoelace). */
const areaOf = (points) => Math.abs(points.reduce((a, p, k) => a + p[0] * points[(k + 1) % points.length][1] - points[(k + 1) % points.length][0] * p[1], 0)) / 2;

/** The distance from a point to a segment. */
function toSegment(p, a, b) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

/** The gap between a convex polygon and a rectangle it does not enter. */
function gapTo(points, r) {
  const corners = [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]];
  const pairs = (ps, qs) => ps.flatMap((p) => qs.map((q, k) => toSegment(p, q, qs[(k + 1) % qs.length])));
  return Math.min(...pairs(points, corners), ...pairs(corners, points));
}

const round1 = (n) => Math.round(n * 10) / 10;

/**
 * The top of a product page with a slip laid out at a window `width` px wide, from the CSS it is
 * served with (THE SLIP ON THE POSTER, below): the poster's place (`place`), its image and its protected zone
 * (rectangles { x0, y0, x1, y1 }), the slip's body and its clip (polygons, tilted), the layout
 * (`side` or `stacked`) — or `problem`, what of the CSS the geometry cannot read.
 * @param {string} css the stylesheets the page links and its own styles
 * @param {number} width the window's width, in px (its media queries)
 * @param {{ height?: number, scrollbar?: number, scope?: string | null, styled?: object | null }} [options]
 *   the slip's height (SLIP_HEIGHT), the width a classic scrollbar takes from the layout (0), the
 *   page's scope; `styled`, the cascade already computed at that width (pinnedSlipCheck's memo);
 *   `slipped` false, a page without a slip: the poster's width alone, `{ poster }`
 */
export function pinnedSlipGeometry(css, width, { height = SLIP_HEIGHT, scrollbar = 0, scope = null, styled = null, slipped = true } = {}) {
  const { file, board, mount, poster, slip, clip } = styled ?? stylesAt(cssRules(css), scope, width, slipped);
  const unread = (what) => ({ problem: what });
  const len = (v, basis = null, dflt = null) => (v === undefined ? dflt : lengthOf(v, { basis, vw: width }));
  const borderBox = (c) => c['box-sizing'] === 'border-box';
  const side = (c, box, s) => len(c[`${box}-${s}`], null, 0);

  // The column: <main class="file">, as wide as the window less its scrollbar, up to its max-width.
  const viewport = width - scrollbar;
  const fileWidth = Math.min(len(file.width ?? 'auto', viewport) ?? viewport, len(file['max-width'], viewport, Infinity) ?? Infinity);
  const [fpl, fpr] = [len(file['padding-left'], viewport, 0), len(file['padding-right'], viewport, 0)];
  if (fpl === null || fpr === null) return unread('the column\'s padding (`.file`)');
  const column = borderBox(file) ? fileWidth - fpl - fpr : fileWidth;

  // The board: a grid; its tracks, centred or not.
  if (board.display !== 'grid') return unread(`the board's display (\`.board\` ${board.display ?? 'none given'}, expected grid)`);
  const [bpl, bpr] = [len(board['padding-left'], column, 0), len(board['padding-right'], column, 0)];
  if (bpl === null || bpr === null) return unread('the board\'s padding (`.board`)');
  const space = column - bpl - bpr;
  const tracks = tracksOf(board['grid-template-columns'], space);
  if (!tracks || tracks.length > 2) return unread(`the board's columns (\`.board\` grid-template-columns: ${board['grid-template-columns'] ?? 'none'})`);
  const colGap = len(board['column-gap'] ?? '0', space) ?? 0;
  const rowGap = len(board['row-gap'] ?? '0', space) ?? 0;
  const sizes = sizeTracks(tracks, space - colGap * (tracks.length - 1));
  if (!sizes) return unread('the board\'s columns (a fixed track beside an fr)');
  const used = sizes.reduce((a, b) => a + b, 0) + colGap * (sizes.length - 1);
  const jc = board['justify-content'] ?? 'normal';
  const offset = /^(center|safe center|unsafe center)$/.test(jc) ? (space - used) / 2 : /^(end|flex-end)$/.test(jc) ? space - used : /^(normal|start|flex-start|stretch|left)$/.test(jc) ? 0 : null;
  if (offset === null) return unread(`the board's justify-content (${jc})`);
  const cellX = (k) => bpl + offset + sizes.slice(0, k).reduce((a, b) => a + b, 0) + colGap * k;
  const layout = tracks.length === 2 ? 'side' : 'stacked';
  const slipCell = layout === 'side' ? 1 : 0;

  // An item placed across its cell: its width and its x (justify-self, else justify-items).
  const across = (c, cell, cellWidth, own) => {
    const [ml, mr] = [len(c['margin-left'], cellWidth, 0), len(c['margin-right'], cellWidth, 0)];
    if (ml === null || mr === null) return null;
    const justify = c['justify-self'] && c['justify-self'] !== 'auto' ? c['justify-self'] : (board['justify-items'] ?? 'normal');
    const declared = c.width === undefined || c.width === 'auto' ? null : len(c.width, cellWidth);
    if (c.width !== undefined && c.width !== 'auto' && declared === null) return null;
    const pad = len(c['padding-left'], cellWidth, 0) + len(c['padding-right'], cellWidth, 0);
    let w = declared === null ? null : borderBox(c) ? declared : declared + pad;
    if (w === null) {
      if (!/^(normal|stretch)$/.test(justify)) return null; // a width shrunk to its content: not in the CSS
      w = cellWidth - ml - mr;
    }
    const x = /^(center|safe center)$/.test(justify) ? cellX(cell) + (cellWidth - (w + ml + mr)) / 2 + ml : /^(end|right|flex-end)$/.test(justify) ? cellX(cell) + cellWidth - mr - w : cellX(cell) + ml;
    return { x, w, ml, mr };
  };

  // The poster's place and the poster: the poster as wide as its place's content, square (aspect-ratio 1 / 1).
  const m = across(mount, 0, sizes[0], 'mount');
  if (!m) return unread('the poster\'s place: its width or margins (`.mount`)');
  const [mpt, mpr, mpb, mpl] = ['top', 'right', 'bottom', 'left'].map((s) => len(mount[`padding-${s}`], m.w, 0));
  if ([mpt, mpr, mpb, mpl].includes(null)) return unread('the poster\'s place: its padding (`.mount`)');
  const inner = borderBox(mount) ? m.w - mpl - mpr : m.w;
  if (!/^1(\s*\/\s*1)?$/.test(poster['aspect-ratio'] ?? '')) return unread(`the poster's aspect-ratio (\`.poster\` ${poster['aspect-ratio'] ?? 'none'}, expected 1 / 1)`);
  if (poster['object-fit'] !== 'contain') return unread(`the poster's object-fit (\`.poster\` ${poster['object-fit'] ?? 'none'}, expected contain: the poster whole)`);
  const P = len(poster.width ?? 'auto', inner);
  if (P === null || Math.abs(P - inner) > 1e-6) return unread(`the poster's width (\`.poster\` ${poster.width ?? 'auto'}, expected its place's width)`);
  if (!slipped) return { poster: P };
  const mountHeight = P + mpt + mpb;
  const [mmt, mmb] = [len(mount['margin-top'], sizes[0], 0), len(mount['margin-bottom'], sizes[0], 0)];

  // The slip: its width, its margins, its tilt about its centre.
  const s = across(slip, slipCell, sizes[slipCell], 'slip');
  if (!s) return unread('the slip\'s width or margins (`.pinned-slip`): a width the CSS does not give');
  const [smt, smb] = [len(slip['margin-top'], sizes[slipCell], 0), len(slip['margin-bottom'], sizes[slipCell], 0)];
  if (smt === null || smb === null || mmt === null || mmb === null) return unread('the vertical margins of the poster\'s place or the slip');
  if (slip.translate || slip.scale) return unread('the slip\'s translate or scale');
  const rotation = (slip.transform ?? 'none').match(/^rotate\(([^()]*)\)$/i);
  if (slip.transform && slip.transform !== 'none' && !rotation) return unread(`the slip's transform (${slip.transform}, expected rotate(<angle>))`);
  const tilt = (rotation ? angleOf(rotation[1]) : 0) + (slip.rotate ? angleOf(slip.rotate) ?? NaN : 0);
  if (!Number.isFinite(tilt)) return unread('the slip\'s angle');
  if (slip['transform-origin'] && !/^(center|center center|50% 50%|50% 50% 0(px)?)$/.test(slip['transform-origin'])) return unread(`the slip's transform-origin (${slip['transform-origin']})`);

  // The rows: side by side, one row, each item aligned in it; stacked, the poster's row then the slip's.
  const align = (c) => (c['align-self'] && c['align-self'] !== 'auto' ? c['align-self'] : (board['align-items'] ?? 'normal'));
  const yIn = (c, rowTop, rowHeight, boxHeight, mt, mb) => {
    const a = align(c);
    if (/^(center|safe center)$/.test(a)) return rowTop + (rowHeight - (boxHeight + mt + mb)) / 2 + mt;
    if (/^(start|flex-start|self-start|normal|stretch|baseline)$/.test(a)) return rowTop + mt;
    if (/^(end|flex-end|self-end)$/.test(a)) return rowTop + rowHeight - mb - boxHeight;
    return null;
  };
  let mountY;
  let slipY;
  if (layout === 'side') {
    const row = Math.max(mountHeight + mmt + mmb, height + smt + smb);
    mountY = yIn(mount, 0, row, mountHeight, mmt, mmb);
    slipY = yIn(slip, 0, row, height, smt, smb);
  } else {
    const first = mountHeight + mmt + mmb;
    mountY = yIn(mount, 0, first, mountHeight, mmt, mmb);
    slipY = yIn(slip, first + rowGap, height + smt + smb, height, smt, smb);
  }
  if (mountY === null || slipY === null) return unread('the alignment of the poster\'s place or the slip in their row');

  // The clip: absolute in the slip (its containing block), above its top edge.
  if (clip.position !== 'absolute') return unread(`the clip's position (\`.clip\` ${clip.position ?? 'static'}, expected absolute)`);
  if (!/^(relative|absolute|sticky)$/.test(slip.position ?? '')) return unread('the slip\'s position (`.pinned-slip`, expected relative: the clip\'s containing block)');
  const cw = len(clip.width, s.w);
  const ch = len(clip.height, height);
  const cl = clip.left !== undefined ? len(clip.left, s.w) : clip.right !== undefined && cw !== null ? s.w - len(clip.right, s.w) - cw : null;
  const ct = clip.top !== undefined ? len(clip.top, height) : clip.bottom !== undefined && ch !== null ? height - len(clip.bottom, height) - ch : null;
  if ([cw, ch, cl, ct].some((v) => v === null || Number.isNaN(v))) return unread('the clip\'s place or size (`.clip`: top, left, width, height)');
  const bw = (p) => {
    const v = clip[`border-${p}`] ?? clip.border;
    if (!v) return 0;
    const n = splitTop(v, ' ').map((t) => lengthOf(t)).find((x) => x !== null);
    return /\b(none|hidden)\b/.test(v) ? 0 : (n ?? 0);
  };
  const [clipW, clipH] = borderBox(clip) ? [cw, ch] : [cw + bw('left') + bw('right'), ch + bw('top') + bw('bottom')];

  // The shapes, in the board's coordinates.
  const place = { x0: m.x, y0: mountY, x1: m.x + m.w, y1: mountY + mountHeight };
  const image = { x0: m.x + mpl, y0: mountY + mpt, x1: m.x + mpl + P, y1: mountY + mpt + P };
  const band = P * PROTECTED_BAND;
  const zone = { x0: image.x0 + band, y0: image.y0 + band, x1: image.x1 - band, y1: image.y1 - band };
  const centre = [s.x + s.w / 2, slipY + height / 2];
  const rad = (tilt * Math.PI) / 180;
  const turn = ([x, y]) => {
    const [dx, dy] = [x - centre[0], y - centre[1]];
    return [centre[0] + dx * Math.cos(rad) - dy * Math.sin(rad), centre[1] + dx * Math.sin(rad) + dy * Math.cos(rad)];
  };
  const flat = (x, y, w, h) => ({ x0: x, y0: y, x1: x + w, y1: y + h });
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(turn);
  const body = rect(s.x, slipY, s.w, height);
  const clipShape = rect(s.x + cl, slipY + ct, clipW, clipH);
  // Before the tilt: the slip's body and its clip as the layout places them.
  const straight = { body: flat(s.x, slipY, s.w, height), clip: flat(s.x + cl, slipY + ct, clipW, clipH) };
  return { layout, width, scrollbar, height, tilt, poster: P, band, place, image, zone, body, clip: clipShape, straight, clipTop: ct, clipHeight: clipH };
}

/**
 * How the slip lies on the poster in one geometry: how deep it enters the protected zone (0 when it
 * does not), its gap to the zone, how much of the poster's image its body and its clip cover, tilted
 * (`onImage`, px²), and how deep they lie inside the image before the tilt (`depth`, px: the lesser
 * side of each part's overlap with the image, the deeper part's; 0 when neither overlaps it).
 */
export function slipBite(g) {
  const parts = [['the slip', g.body], ['its clip', g.clip]];
  const entering = parts
    .map(([what, shape]) => {
      const cut = clipTo(shape, g.zone);
      if (areaOf(cut) <= 1e-6) return null;
      const xs = cut.map((p) => p[0]);
      const ys = cut.map((p) => p[1]);
      return { what, across: Math.max(...xs) - Math.min(...xs), down: Math.max(...ys) - Math.min(...ys) };
    })
    .filter(Boolean);
  const onImage = parts.reduce((a, [, shape]) => a + areaOf(clipTo(shape, g.image)), 0);
  const depth = Math.max(
    0,
    ...[g.straight.body, g.straight.clip].map((r) => Math.min(Math.min(r.x1, g.image.x1) - Math.max(r.x0, g.image.x0), Math.min(r.y1, g.image.y1) - Math.max(r.y0, g.image.y0))),
  );
  const gap = entering.length ? 0 : Math.min(...parts.map(([, shape]) => gapTo(shape, g.zone)));
  return { entering, onImage, depth, gap };
}

/**
 * The problems of the slip clipped onto the poster, in the CSS a product page with a slip is served
 * with (THE SLIP ON THE POSTER, ticket #73): at each width of SLIP_WIDTHS, and of the sweep
 * (SLIP_SWEEP, without and with a classic scrollbar), at the slip's audited height and over
 * SLIP_HEIGHTS:
 *   - the slip — its body and its clip, tilted — has no point in the poster's protected zone (the
 *     image less PROTECTED_BAND of its side on each edge): the drawing's text is never covered;
 *   - its body or its clip, tilted, covers part of the poster's image, by a positive area: it stays
 *     clipped on; before its tilt, neither lies deeper inside the image than MAX_BITE of its layout
 *     (ticket #105: no more than when the poster had its frame);
 *   - it is tilted (a non-zero angle), its clip at its top (above its top edge).
 * The geometry is the CSS's (pinnedSlipGeometry): a value it cannot read is a problem, never a guess.
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @param {{ scope?: string | null }} [options] the page's scope attribute (`data-astro-cid-…`)
 * @returns {{ problems: string[], gap: number, onImage: number, depth: number, layouts: Set<string> }}
 */
export function pinnedSlipCheck(css, where, { scope = null } = {}) {
  const { problems, gap, onImage, depth, layouts } = laidOutOnce(stylesMemo(cssRules(css), scope));
  return { problems: problems.map((p) => `${where}: ${p}`), gap, onImage, depth, layouts: new Set(layouts) };
}

/**
 * The problems of the width a product page's own poster is announced at (THE POSTER'S `sizes`, above):
 * the wider of the page with a classic scrollbar and without, which a `sizes` cannot tell apart.
 * @param {string} html the product page; none on a page that shows a provisional poster, one file
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @param {{ scope?: string | null }} [options] the page's scope attribute (`data-astro-cid-…`)
 * @returns {string[]}
 */
export function pagePosterSizesProblems(html, css, where, { scope = null } = {}) {
  const nodes = elementsOf(html);
  const img = nodes.find((n) => n.attrs['data-poster'] === 'own');
  if (!img) return [];
  const slipped = nodes.some((n) => 'data-slip-pinned' in n.attrs);
  const shown = postersShown(css, scope, slipped);
  if (shown.problem) return [`${where}: the poster on top of the page cannot be measured from the CSS: ${shown.problem}`];
  return announcedProblems(img.attrs.sizes ?? '', (width) => shown[width], `${where}: the poster on top of the page is`, 'a place');
}

const postersLaid = new Map();
/** The width of the poster by the window's, px, or { problem }: laid out once per CSS, which the product pages share. */
function postersShown(css, scope, slipped) {
  const key = `${slipped} ${scope} ${css}`;
  if (!postersLaid.has(key)) postersLaid.set(key, layPosters(css, scope, slipped));
  return postersLaid.get(key);
}

function layPosters(css, scope, slipped) {
  const styledAt = stylesMemo(cssRules(css), scope, slipped);
  const shown = [];
  for (let width = POSTER_SIZES.from; width <= POSTER_SIZES.to; width++) {
    const laid = SCROLLBARS.map((scrollbar) => pinnedSlipGeometry(null, width, { scrollbar, styled: styledAt(width), slipped }));
    const unread = laid.find((g) => g.problem);
    if (unread) return unread;
    shown[width] = Math.max(...laid.map((g) => g.poster));
  }
  return shown;
}

const laidOut = new Map();
/**
 * pinnedSlipLayouts, computed once per cascade: the geometry reads nothing of the CSS but the values
 * the elements of the top are given at each width, and the pages with a slip are given the same ones.
 */
function laidOutOnce(styledAt) {
  const written = new Map(); // the values given at a width (one object per set of media queries) → as text
  const text = (styles) => {
    if (!written.has(styles)) written.set(styles, JSON.stringify(styles));
    return written.get(styles);
  };
  const runs = []; // the widths in order, each run of them given the same values
  const add = (width) => {
    const given = text(styledAt(width));
    if (runs.at(-1)?.[1] !== given) runs.push([width, given]);
  };
  for (const width of SLIP_WIDTHS) add(width);
  for (let width = SLIP_SWEEP[0]; width <= SLIP_SWEEP[1]; width++) add(width);
  const key = JSON.stringify(runs);
  if (!laidOut.has(key)) laidOut.set(key, pinnedSlipLayouts(styledAt));
  return laidOut.get(key);
}

/** What pinnedSlipCheck finds with the values `styledAt` gives at each width, its problems without the page they are said of. */
function pinnedSlipLayouts(styledAt) {
  const problems = [];
  const every = (step) => {
    const out = [SLIP_HEIGHT];
    for (let h = SLIP_HEIGHTS[0]; h <= SLIP_HEIGHTS[1]; h += step) if (h !== SLIP_HEIGHT) out.push(h);
    return out;
  };
  const [namedHeights, sweptHeights] = [every(10), every(50)];
  let gap = Infinity;
  let onImage = Infinity;
  let depth = 0;
  const layouts = new Set();
  const failed = new Map(); // a kind of failure → the widths it shows at, from the sweep
  const unreadable = new Set();
  const look = (width, scrollbar, named) => {
    for (const height of named ? namedHeights : sweptHeights) {
      const g = pinnedSlipGeometry(null, width, { height, scrollbar, styled: styledAt(width) });
      if (g.problem) {
        unreadable.add(g.problem);
        return;
      }
      layouts.add(g.layout);
      const b = slipBite(g);
      const at = `at ${width} px${scrollbar ? ` (a scrollbar of ${scrollbar} px)` : ''}, ${g.layout === 'side' ? 'side by side' : 'stacked'}, the poster ${round1(g.poster)} px, the slip ${height} px high`;
      const say = [];
      const ENTERS = 'enters the poster\'s protected zone (the drawing\'s text lies there)';
      for (const e of b.entering) say.push([e.what, `${e.what} ${ENTERS} over ${round1(e.across)} × ${round1(e.down)} px, where it may cover a band of ${round1(g.band)} px`, `${e.what} ${ENTERS}`]);
      const UNCLIPPED = 'the slip — its body and its clip — touches none of the poster\'s image: it is no longer clipped on';
      if (!(b.onImage > 1e-6)) say.push(['touch', UNCLIPPED, UNCLIPPED]);
      const max = MAX_BITE[g.layout];
      const DEEP = `the slip lies deeper inside the poster's image than before its frame left (before its tilt, ${max} px at most ${g.layout === 'side' ? 'side by side' : 'stacked'})`;
      if (b.depth > max + 1e-6) say.push(['deep', `${DEEP}: ${round1(b.depth)} px`, DEEP]);
      if (!(Math.abs(g.tilt) > 0)) say.push(['tilt', 'the slip is not tilted', 'the slip is not tilted']);
      if (!(g.clipTop < 0)) say.push(['clip', `its clip is not at its top (\`.clip\` top ${round1(g.clipTop)} px)`, 'its clip is not at its top']);
      for (const [kind, text, generic] of say) {
        if (named) problems.push(`${at}: ${text}`);
        else {
          const key = `${kind}|${scrollbar}`;
          if (!failed.has(key)) failed.set(key, { text: generic, scrollbar, widths: new Set() });
          failed.get(key).widths.add(width);
        }
      }
      if (named && !say.length) {
        gap = Math.min(gap, b.gap);
        onImage = Math.min(onImage, b.onImage);
        depth = Math.max(depth, b.depth);
      }
      if (named && say.length) return;
    }
  };
  for (const width of SLIP_WIDTHS) look(width, 0, true);
  for (const scrollbar of SCROLLBARS) for (let width = SLIP_SWEEP[0]; width <= SLIP_SWEEP[1]; width++) look(width, scrollbar, false);
  for (const what of unreadable) problems.push(`the slip on the poster cannot be laid out from the CSS: ${what}`);
  for (const { text, scrollbar, widths } of failed.values()) {
    const sorted = [...widths].sort((a, b) => a - b);
    const ranges = [];
    for (const w of sorted) {
      const last = ranges[ranges.length - 1];
      if (last && last[1] === w - 1) last[1] = w;
      else ranges.push([w, w]);
    }
    problems.push(`at ${ranges.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ')} px${scrollbar ? ` (a scrollbar of ${scrollbar} px)` : ''}, at one height of the slip at least: ${text}`);
  }
  return { problems, gap, onImage, depth, layouts };
}

// --- The brass clip (ticket #117) -------------------------------------------------------------------

// THE BRASS CLIP (brassClipProblems, ticket #117, the human on 2026-12-09: « pas la même pince : on
// reprend celle de la home »): the site has one brass clip, the certificate's on the home page
// ([data-home-clip]); the measurement slip's on a product page ([data-slip-clip]) has its drawing. On
// each, at each width of CLIP_DRAWING_WIDTHS, the cascade of the CSS it is served with (the rules
// whose selector matches it among its ancestors, by specificity then order, under the media queries
// that width matches, every var() resolved by the custom properties it inherits) gives:
//   - THE SAME DRAWING: its four borders (width, style, colour), its four corners, its background
//     (image and colour), its shadow, and its slit's content, position and ground (CLIP_DRAWING),
//     the same as the certificate's clip's; a border drawn on its top, a gradient for its background;
//   - ITS SHADOW: an inner shadow along its bottom (`inset 0 -<d>px 0 <colour>`, d > 0, the colour
//     not transparent);
//   - ITS SLIT: its ::before drawn (`content` set, not `none` or `normal`), absolute in the clip
//     (itself positioned), a ground that is not transparent, a size of its own (width and height
//     above 0), centred across the clip's inside (its border-box less its borders) within half a
//     pixel, inside it, and above its shadow;
//   - SCALED: the slit's share of the clip's inside width and its own aspect (width over height) those
//     of the certificate's clip's slit, within SLIT_SCALE_TOLERANCE of each.
// A value it cannot read is a problem, never a guess.

/** The widths of the window the drawing of the brass clips is read at: the layouts of the slip and of the home page's exhibit. */
export const CLIP_DRAWING_WIDTHS = [320, 640, BREAKPOINTS.desktop - 1, BREAKPOINTS.desktop, BREAKPOINTS.wide, 1280];

/** How far a scaled slit may stray, relatively, from the proportions of the certificate's clip's slit. */
export const SLIT_SCALE_TOLERANCE = 0.1;

const SIDES = ['top', 'right', 'bottom', 'left'];
const CORNERS = ['top-left', 'top-right', 'bottom-right', 'bottom-left'];

/** The drawing the two clips share: the properties of the clip, then of its slit (`::before`). */
export const CLIP_DRAWING = Object.freeze({
  clip: [...SIDES.flatMap((s) => ['width', 'style', 'color'].map((c) => `border-${s}-${c}`)), ...CORNERS.map((c) => `border-${c}-radius`), 'background-image', 'background-color', 'box-shadow'],
  slit: ['content', 'position', 'background-image', 'background-color'],
});

const BORDER_STYLES = /^(none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset)$/i;
const BORDER_WIDTHS = /^(thin|medium|thick)$/i;

/** A border's value split into its width, its style and its colour (their initial values where unsaid). */
function borderParts(value) {
  const parts = { width: 'medium', style: 'none', color: 'currentcolor' };
  const colour = [];
  for (const t of splitTop(value, ' ')) {
    if (BORDER_STYLES.test(t)) parts.style = t.toLowerCase();
    else if (BORDER_WIDTHS.test(t) || lengthOf(t) !== null) parts.width = t;
    else colour.push(t);
  }
  if (colour.length) parts.color = colour.join(' ');
  return parts;
}

/** A declaration as the longhands of the drawing and of the slit's place it sets: [[property, value]]. */
function drawingLonghands({ property, value }) {
  const v = splitTop(value, ' ');
  const sides = ([t, r = t, b = t, l = r]) => [t, r, b, l];
  if (property === 'border') return SIDES.flatMap((s) => Object.entries(borderParts(value)).map(([c, x]) => [`border-${s}-${c}`, x]));
  const side = property.match(/^border-(top|right|bottom|left)$/);
  if (side) return Object.entries(borderParts(value)).map(([c, x]) => [`border-${side[1]}-${c}`, x]);
  const part = property.match(/^border-(width|style|color)$/);
  if (part) return sides(v).map((x, k) => [`border-${SIDES[k]}-${part[1]}`, x]);
  if (property === 'border-radius') return sides(splitTop(value.split('/')[0].trim(), ' ')).map((x, k) => [`border-${CORNERS[k]}-radius`, x]);
  if (property === 'inset') return sides(v).map((x, k) => [SIDES[k], x]);
  // A `background` shorthand resets the image and the colour: what it says of each, else their initial values.
  if (property === 'background') {
    const layers = splitTop(value, ',');
    const images = layers.map((l) => splitTop(l, ' ').find((t) => /^(url|(repeating-)?(linear|radial|conic)-gradient|image-set)\(/i.test(t)) ?? 'none');
    const last = splitTop(layers[layers.length - 1], ' ').filter((t) => !/^(url|(repeating-)?(linear|radial|conic)-gradient|image-set)\(/i.test(t));
    const colour = last.find((t) => /^(#|rgba?\(|hsla?\(|var\(|transparent$|currentcolor$)/i.test(t) || parseColour(t) !== null);
    return [['background-image', images.join(', ')], ['background-color', colour ?? 'transparent']];
  }
  return [[property, value]];
}

/** The custom properties (`--…`) in `props` resolved in `value`, a fallback where one is unset. */
function withVars(value, props, depth = 0) {
  const next = String(value).replace(/var\(\s*(--[\w-]+)\s*(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g, (m, name, fallback) => props[name] ?? fallback ?? m);
  return next === value || depth > 10 ? next.trim() : withVars(next, props, depth + 1);
}

/** The cascade's winners on the element `path` ends with (its `::before` with `before`) at `width`: { property: value }. */
function cascadeOn(rules, path, width, before) {
  const out = {};
  const rank = {};
  for (const r of rules) {
    if (!r.at.every((a) => !/^@media\b/i.test(a) || mediaMatches(a.replace(/^@media\s*/i, ''), width))) continue;
    const matching = r.selectors.filter((s) => {
      if (STATE.test(s)) return false;
      const pseudo = /::?before\s*$/i.test(s);
      if (pseudo !== before) return false;
      // `::before` alone, or after a combinator, is `*::before`.
      const subject = pseudo ? s.replace(/::?before\s*$/i, '').trim().replace(/(^|[\s>+~])$/, '$1*') : s.trim();
      return subject !== '' && selectorMatches(subject, path, path.length - 1);
    });
    if (!matching.length) continue;
    const spec = matching.map(specificity).sort((a, b) => higher(b, a))[0];
    for (const d of r.declarations) {
      for (const [p, v] of d.property.startsWith('--') ? [[d.property, d.value]] : drawingLonghands(d)) {
        if (rank[p] && higher(spec, rank[p]) < 0) continue;
        out[p] = v;
        rank[p] = spec;
      }
    }
  }
  return out;
}

/** The clip at the end of `path` and its slit as the cascade draws them at `width`, every var() resolved: { clip, slit }. */
export function brassClipAt(rules, path, width) {
  const inherited = {};
  const own = path.map((_, i) => cascadeOn(rules, path.slice(0, i + 1), width, false));
  for (const declared of own) for (const [p, v] of Object.entries(declared)) if (p.startsWith('--')) inherited[p] = v;
  const slitDeclared = cascadeOn(rules, path, width, true);
  const slitProps = { ...inherited };
  for (const [p, v] of Object.entries(slitDeclared)) if (p.startsWith('--')) slitProps[p] = v;
  const resolve = (declared, props) => Object.fromEntries(Object.entries(declared).filter(([p]) => !p.startsWith('--')).map(([p, v]) => [p, withVars(v, props)]));
  return { clip: resolve(own[own.length - 1], inherited), slit: resolve(slitDeclared, slitProps) };
}

/** The element of `html` whose opening tag `accept` takes ({ tag, classes, attrs }), with its ancestors from <html> before it; null without one. */
export function elementPath(html, accept) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const stack = [];
  for (const m of clean.matchAll(/<(\/?)([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
    const tag = m[2].toLowerCase();
    if (m[1]) {
      const i = stack.map((e) => e.tag).lastIndexOf(tag);
      if (i >= 0) stack.splice(i);
      continue;
    }
    const attrs = {};
    for (const a of m[3].matchAll(/([^\s=/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
    const el = { tag, classes: (attrs.class ?? '').split(/\s+/).filter(Boolean), attrs };
    if (accept(el)) return [...stack, el];
    if (/^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/.test(tag) || /\/\s*$/.test(m[3])) continue;
    stack.push(el);
  }
  return null;
}

const said = (v) => (v === undefined ? 'unset' : v.replace(/\s+/g, ' ').trim());
const same = (a, b) => (a === undefined && b === undefined) || (a !== undefined && b !== undefined && said(a).toLowerCase() === said(b).toLowerCase());
const transparent = (c) => c === undefined || /^transparent$/i.test(c.trim()) || parseColour(c)?.a === 0;

/** The inner shadow along the bottom of a `box-shadow`: its depth and colour, or null. */
function bottomShadow(value) {
  if (!value) return null;
  for (const layer of splitTop(value, ',')) {
    const t = splitTop(layer, ' ');
    if (!t.some((x) => /^inset$/i.test(x))) continue;
    const lengths = t.filter((x) => !/^inset$/i.test(x) && lengthOf(x) !== null).map((x) => lengthOf(x));
    const colour = t.filter((x) => !/^inset$/i.test(x) && lengthOf(x) === null).join(' ');
    const [x, y, blur = 0, spread = 0] = lengths;
    if (x === 0 && y < 0 && blur === 0 && spread === 0 && colour && !transparent(colour)) return { depth: -y, colour };
  }
  return null;
}

/** The size, the borders and the slit of a clip in px, from its cascade: { inside: { w, h }, slit: { x, y, w, h }, shadow } — or { problem }. */
function clipMeasures({ clip, slit }) {
  const w = lengthOf(clip.width ?? '');
  const h = lengthOf(clip.height ?? '');
  if (w === null || h === null) return { problem: 'its width or its height (in px)' };
  const bw = (s) => (/^(none|hidden)$/i.test(clip[`border-${s}-style`] ?? 'none') ? 0 : (lengthOf(clip[`border-${s}-width`] ?? '') ?? { thin: 1, medium: 3, thick: 5 }[clip[`border-${s}-width`]] ?? null));
  if (SIDES.some((s) => bw(s) === null)) return { problem: 'its border widths' };
  // The global `* { box-sizing: border-box }` (src/layouts/V2Layout.astro): width and height are the border-box's.
  const borderBox = (clip['box-sizing'] ?? 'border-box') === 'border-box';
  const inside = borderBox ? { w: w - bw('left') - bw('right'), h: h - bw('top') - bw('bottom') } : { w, h };
  const sw = lengthOf(slit.width ?? '', { basis: inside.w });
  const sh = lengthOf(slit.height ?? '', { basis: inside.h });
  const sx = slit.left !== undefined ? lengthOf(slit.left, { basis: inside.w }) : slit.right !== undefined && sw !== null ? inside.w - lengthOf(slit.right, { basis: inside.w }) - sw : null;
  const sy = slit.top !== undefined ? lengthOf(slit.top, { basis: inside.h }) : slit.bottom !== undefined && sh !== null ? inside.h - lengthOf(slit.bottom, { basis: inside.h }) - sh : null;
  return { inside, slit: { x: sx, y: sy, w: sw, h: sh }, shadow: bottomShadow(clip['box-shadow']) };
}

/**
 * The problems of the drawing of the site's brass clips (THE BRASS CLIP, above): the certificate's
 * on the home page and the measurement slip's on a product page.
 * @param {{ html: string, css: string, where: string }} home the home page, the CSS it is served with, its name
 * @param {{ html: string, css: string, where: string }} product a product page with a slip, its CSS, its name
 * @returns {string[]}
 */
export function brassClipProblems(home, product) {
  const problems = [];
  const clips = [
    { name: 'the certificate\'s clip ([data-home-clip])', where: home.where, rules: cssRules(home.css), path: elementPath(home.html, (el) => 'data-home-clip' in el.attrs) },
    { name: 'the slip\'s clip ([data-slip-clip])', where: product.where, rules: cssRules(product.css), path: elementPath(product.html, (el) => 'data-slip-clip' in el.attrs) },
  ];
  for (const c of clips) if (!c.path) problems.push(`${c.where}: no ${c.name.replace(/^the /, '')} on the page`);
  if (problems.length) return problems;
  const slip = clips[1];
  for (const width of CLIP_DRAWING_WIDTHS) {
    const before = problems.length;
    const at = `at a window of ${width} px`;
    const drawn = clips.map((c) => ({ ...c, drawing: brassClipAt(c.rules, c.path, width) }));
    const measures = drawn.map((c) => clipMeasures(c.drawing));
    drawn.forEach((c, k) => {
      const { clip, slit } = c.drawing;
      const m = measures[k];
      const say = (text) => problems.push(`${c.where}: ${c.name} ${text} ${at}`);
      if (!/^(absolute|relative|fixed|sticky)$/.test(clip.position ?? '')) say(`is position ${clip.position ?? 'static'}: its slit is not placed in it, expected the clip positioned`);
      if (/^(none|hidden)$/i.test(clip['border-top-style'] ?? 'none')) say('draws no border on its top, expected the brass clip\'s border');
      if (!/gradient\(/i.test(clip['background-image'] ?? '')) say(`has the background ${said(clip['background-image'])}, expected the brass clip's gradient`);
      if (m.problem) return say(`cannot be measured: ${m.problem}`);
      if (!m.shadow) say(`has no inner shadow along its bottom (box-shadow ${said(clip['box-shadow'])}), expected \`inset 0 -<d>px 0 <colour>\``);
      if (!slit.content || /^(none|normal)$/i.test(slit.content.trim())) return say(`has no slit: its ::before is not drawn (content ${said(slit.content)})`);
      if (slit.position !== 'absolute') say(`has its slit position ${said(slit.position)}, expected absolute in the clip`);
      if (transparent(slit['background-color']) && !/(gradient|url)\(/i.test(slit['background-image'] ?? '')) say('has a slit with no ground: it does not show');
      const s = m.slit;
      if ([s.x, s.y, s.w, s.h].some((v) => v === null || Number.isNaN(v))) return say('has a slit whose place or size cannot be read (::before: top, left, width, height)');
      if (!(s.w > 0 && s.h > 0)) return say(`has a slit of ${round1(s.w)} × ${round1(s.h)} px: it does not show`);
      if (Math.abs(s.x + s.w / 2 - m.inside.w / 2) > 0.5) say(`has its slit off centre: from ${round1(s.x)} to ${round1(s.x + s.w)} px across an inside of ${round1(m.inside.w)} px`);
      if (s.x < 0 || s.y < 0 || s.x + s.w > m.inside.w + 1e-6) say(`has its slit out of the clip (${round1(s.x)}, ${round1(s.y)}, ${round1(s.w)} × ${round1(s.h)} px in an inside of ${round1(m.inside.w)} × ${round1(m.inside.h)} px)`);
      else if (m.shadow && s.y + s.h > m.inside.h - m.shadow.depth + 1e-6) say(`has its slit down to ${round1(s.y + s.h)} px, into its shadow (from ${round1(m.inside.h - m.shadow.depth)} px)`);
    });
    // The same drawing on both: what the slip's clip says against the certificate's.
    for (const [part, props] of [['clip', CLIP_DRAWING.clip], ['slit', CLIP_DRAWING.slit]]) {
      for (const p of props) {
        const [a, b] = drawn.map((d) => d.drawing[part][p]);
        if (!same(a, b)) problems.push(`${slip.where}: ${slip.name} ${part === 'slit' ? 'has its slit\'s' : 'has its'} ${p} ${said(b)} ${at}, the certificate's clip ${said(a)}: not the same brass clip`);
      }
    }
    // Scaled: the slit's share of the inside width, and its aspect.
    const [ma, mb] = measures;
    if (!ma.problem && !mb.problem && [ma, mb].every((m) => m.slit.w > 0 && m.slit.h > 0)) {
      const share = [ma, mb].map((m) => m.slit.w / m.inside.w);
      const aspect = [ma, mb].map((m) => m.slit.w / m.slit.h);
      const off = (x, y) => Math.abs(y / x - 1) > SLIT_SCALE_TOLERANCE;
      if (off(share[0], share[1]) || off(aspect[0], aspect[1])) problems.push(`${slip.where}: ${slip.name} has a slit of ${round1(mb.slit.w)} × ${round1(mb.slit.h)} px in an inside ${round1(mb.inside.w)} px wide ${at}, not the certificate's clip's (${round1(ma.slit.w)} × ${round1(ma.slit.h)} px in ${round1(ma.inside.w)} px) scaled: its share of the width ${share[1].toFixed(2)} for ${share[0].toFixed(2)}, its aspect ${aspect[1].toFixed(2)} for ${aspect[0].toFixed(2)}`);
    }
    // One width that fails says it: the others would repeat it.
    if (problems.length > before) break;
  }
  return [...new Set(problems)];
}
