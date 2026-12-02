// What the measurement slip of a product page must be in dist/: the slip of the mock-up « Bureau
// chaleureux » v11 (the human's, 2026-11-30; ticket #29), src/components/v2/MeasurementSlip.astro,
// recomposed from the pieces the human cut in the perforated panel (src/assets/matiere/fiche/, served
// at /texture/<id>.webp by src/lib/shell-textures.mjs).
//
// Pure checks, called by scripts/check-dist.mjs on every product page with a slip and tested by
// test/slip.test.mjs. Each returns the list of its problems, empty when the build keeps the rules. No
// import but scripts/lib/check-style.mjs, check-shell.mjs and check-charte.mjs (none with a
// dependency): the tests run without the site's dependencies.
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

import { cssRules, splitTop } from './check-style.mjs';
import { PALETTE } from './check-charte.mjs';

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

  // The sheet, on its paper.
  const sheet = bg('.sheet');
  if (!layerOf(sheet, SLIP_PIECES.paper)) problems.push(`${where}: the slip's sheet (\`.sheet\`) has no piece ${SLIP_PIECES.paper}`);
  if (sheet.colour !== PALETTE.paper) problems.push(`${where}: the slip's sheet (\`.sheet\`) lies on ${JSON.stringify(sheet.colour)}, expected the paper ${PALETTE.paper} under its piece`);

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

  // The shadow sheet: the paper's piece, the --brown-light edge.
  const shadow = declarationsOf(rules, '.slip-wrap::before');
  if (!layerOf(backgroundOf(shadow), SLIP_PIECES.paper)) problems.push(`${where}: the shadow sheet (\`.slip-wrap::before\`) has no piece ${SLIP_PIECES.paper}`);
  const edge = shadow.filter((d) => d.property === 'border' || d.property === 'border-color').pop()?.value ?? '';
  if (!splitTop(edge, ' ').some((t) => hexOf(t) === PALETTE['brown-light'])) problems.push(`${where}: the shadow sheet (\`.slip-wrap::before\`) is edged ${JSON.stringify(edge || null)}, expected --brown-light`);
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
 * @param {string} css every stylesheet of the page, concatenated
 * @param {string} where the page, for the messages
 * @param {{ top: { width: number, height: number }, step: { width: number, height: number }, bottom: { width: number, height: number } }} pieces
 *   the sizes of the three pieces of the strip, in px (their sources')
 * @returns {string[]}
 */
export function perforationProblems(css, where, pieces) {
  const problems = [];
  const rules = cssRules(css);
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
