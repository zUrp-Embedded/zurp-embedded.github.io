// What is beside what on a page of dist/, at every width of the window, read without a browser from the page
// and the CSS served: the two elements of the site laid beside another by a flex or a grid whose place no other
// check holds (STACKS) —
//   - THE STAMP of a product page's « Measurements » section, beside its table;
//   - THE STAMP OF THE FOOTER, beside who we are.
//
// Pure checks, called by scripts/check-dist.mjs on every page, in each language, and tested by
// test/stacking.test.mjs. They return the list of their problems, empty when the page holds.
//
// THE RULE:
//   1. ONE STEP: at every width of WINDOWS, without and with a classic scrollbar, the two are one under the
//      other under BREAKPOINTS.desktop (src/lib/breakpoints.mjs) and side by side from it. A flex that wraps
//      has no media query, and turns where its contents no longer fit: a check of the media queries does not
//      see it. So the place of the two is computed: the direction of the flex, or the columns of the grid;
//      and, where a flex wraps, whether the bases of its items, or the width of their contents, and what
//      parts them hold in the room the page leaves it.
//   2. THE STAMP IS WHOLE, at every one of these widths: its word holds between the two sides of its rule,
//      STAMP_CLEAR px from each at least, and its line of the date and the commit too, or breaks there;
//      under the table, it is in the middle of the column.
// A value that cannot be read is a problem too: a layout written otherwise is to be read here first.
//
// The cascade is scripts/lib/check-reflow.mjs's (cascadeOf). The widths of the texts are those of the fonts
// served, by letter, without their kerning, which only narrows these words (test/stacking.test.mjs). No text of a
// sheet is refused: a table too wide scrolls in its frame.

import { BREAKPOINTS } from '../../src/lib/breakpoints.mjs';
import { cascadeOf, elementsOf, mediaMatches, pathOf } from './check-reflow.mjs';
import { MONO_ADVANCE, SCROLLBAR, lengthAt, spans } from './check-shell.mjs';
import { cssRules, flexOf, splitTop } from './check-style.mjs';

/** The two elements beside another, by the class of what holds them, and that of an element around it. */
export const STACKS = Object.freeze([
  { what: 'the stamp of the « Measurements » section and its table', box: 'measures', inside: 'block-body' },
  { what: 'the two sides of the footer', box: 'shell-inner', inside: 'shell-foot' },
]);
/** The stamps of the section, by their class, in their place. */
export const STAMP_PLACE = 'stamp-place';
export const SECTION_STAMPS = Object.freeze(['measured-stamp', 'specimen-stamp']);
/** What parts the word of the stamp from each side of its rule, px at least. */
export const STAMP_CLEAR = 8;
/** The widths of the window the page is read at, px, each without a scrollbar and with a classic one. */
export const WINDOWS = Object.freeze({ from: 320, to: 1920 });
const SCROLLBARS = [0, SCROLLBAR];

/** The letters of Archivo at 900, 125 %, their advances in em, in the font served (src/assets/fonts/pages/archivo-400-900-latin.woff2; test/stacking.test.mjs reads them in the file). */
export const STAMP_ADVANCES = Object.freeze({
  A: 0.954, B: 0.93, C: 0.939, D: 0.933, E: 0.86, F: 0.807, G: 1.012, H: 1.009, I: 0.395, J: 0.764, K: 0.988, L: 0.786, M: 1.178,
  N: 1.007, O: 1.008, P: 0.865, Q: 1.008, R: 0.943, S: 0.882, T: 0.877, U: 0.989, V: 0.938, W: 1.23, X: 0.961, Y: 0.966, Z: 0.877,
  À: 0.954, Â: 0.954, Ç: 0.939, É: 0.86, È: 0.86, Ê: 0.86, Ë: 0.86, Î: 0.395, Ï: 0.395, Ô: 1.008, Ù: 0.989, Û: 0.989, Ü: 0.989, Œ: 1.494,
  a: 0.808, b: 0.795, c: 0.809, d: 0.795, e: 0.811, f: 0.526, g: 0.798, h: 0.788, i: 0.344, j: 0.342, k: 0.773, l: 0.344, m: 1.201,
  n: 0.788, o: 0.81, p: 0.795, q: 0.795, r: 0.515, s: 0.747, t: 0.545, u: 0.788, v: 0.75, w: 1.167, x: 0.831, y: 0.75, z: 0.685,
  0: 0.811, 1: 0.731, 2: 0.809, 3: 0.813, 4: 0.819, 5: 0.813, 6: 0.815, 7: 0.755, 8: 0.828, 9: 0.815,
  ' ': 0.29, '.': 0.381, ',': 0.381, '-': 0.416, '·': 0.418, '&': 1.065, '’': 0.324,
});

const SIDES = ['left', 'right'];
/** The properties read; the custom ones with them. */
const READ = new Set([
  'display', 'position', 'float', 'width', 'max-width', 'min-width', 'flex', 'flex-grow', 'flex-shrink', 'flex-basis', 'flex-flow', 'flex-direction', 'flex-wrap',
  'grid', 'grid-template', 'grid-template-columns', 'grid-auto-flow', 'gap', 'column-gap', 'justify-content', 'align-items', 'align-self',
  'font', 'font-family', 'font-size', 'letter-spacing', 'text-transform', 'overflow-wrap',
  ...['padding', 'margin'].flatMap((box) => [box, `${box}-inline`, ...SIDES.map((side) => `${box}-${side}`)]),
  'border', 'border-width', ...SIDES.flatMap((side) => [`border-${side}`, `border-${side}-width`]),
]);
/** The properties that set one thing together: each list is one, and the reads are kept by it. */
const FLEX = ['flex'];
const FLEX_PARTS = Object.fromEntries(['grow', 'shrink', 'basis'].map((name) => [name, ['flex', `flex-${name}`]]));
const DIRECTION = ['flex-direction', 'flex-flow'];
const WRAP = ['flex-wrap', 'flex-flow'];
const COLUMNS = ['grid-template-columns', 'grid-template', 'grid'];
const GAP = ['gap', 'column-gap'];
const BOX = Object.fromEntries(['padding', 'margin'].map((box) => [box, Object.fromEntries(SIDES.map((side) => [side, [box, `${box}-inline`, `${box}-${side}`]]))]));
const BORDER = Object.fromEntries(SIDES.map((side) => [side, ['border', 'border-width', `border-${side}`, `border-${side}-width`]]));
const ALONE = Object.fromEntries([...READ].map((property) => [property, [property]]));
const INLINE = new Set(['a', 'abbr', 'b', 'em', 'i', 'small', 'span', 'strong', 'time']);

const runsOf = new Map();
/** The media queries each window meets, as one text a window, by stylesheet: every page shares a few. */
function metBy(css) {
  if (!runsOf.has(css)) {
    const queries = [...new Set(cssRules(css).flatMap((r) => r.at.filter((a) => /^@media\b/i.test(a))))].map((a) => a.replace(/^@media\s*/i, ''));
    runsOf.set(css, Array.from({ length: WINDOWS.to - WINDOWS.from + 1 }, (_, i) => queries.map((q) => (mediaMatches(q, WINDOWS.from + i) ? 1 : 0)).join('')));
  }
  return runsOf.get(css);
}

/** What cannot be read, said as a problem. */
class Unread extends Error {}

/** The elements of a page laid out in a window: their boxes, across, and their texts. */
class Layout {
  constructor(html, css) {
    this.nodes = elementsOf(html);
    this.children = Map.groupBy(this.nodes, (n) => n.parent);
    this.cascade = cascadeOf(css, { has: (p) => READ.has(p) || p.startsWith('--') });
    this.met = metBy(css);
    this.known = new Map();
  }

  /** The window the next reads are made in, px, one of WINDOWS, and the page in it. */
  at(window, scrollbar) {
    this.window = window;
    this.page = window - scrollbar;
    // The widths that meet the same media queries have the same cascade: it is read once for them all.
    const met = this.met[window - WINDOWS.from];
    if (!this.known.has(met)) this.known.set(met, new Map());
    this.won = this.known.get(met);
  }

  /** The declaration the cascade gives one of `properties`, a list above, on an element, its custom properties resolved; null when none is. */
  given(node, properties) {
    if (!this.won.has(node)) this.won.set(node, new Map());
    const won = this.won.get(node);
    if (!won.has(properties)) {
      const d = this.cascade.winner(node, properties, this.window);
      won.set(properties, d && { property: d.property, value: this.resolved(node, d.value) });
    }
    return won.get(properties);
  }

  resolved(node, value, depth = 0) {
    const next = value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g, (whole, name, fallback) => {
      // The fonts and the colours are read by their token.
      if (/^--(font|cream|ink|brown|vermilion)/.test(name)) return whole;
      return this.cascade.inherited(node, [name], this.window)?.value ?? fallback ?? whole;
    });
    return next === value || depth > 10 ? next : this.resolved(node, next, depth + 1);
  }

  value(node, property, initial) {
    return this.given(node, ALONE[property])?.value.toLowerCase() ?? initial;
  }

  length(value, basis, what) {
    const v = lengthAt(value, this.window, basis);
    if (v === null) throw new Unread(`${what} ${JSON.stringify(value)}`);
    return v;
  }

  /** The margin or the padding of a side of an element, px. */
  side(node, box, side, basis) {
    const d = this.given(node, BOX[box][side]);
    if (!d) return 0;
    const t = splitTop(d.value, ' ');
    const own = d.property === `${box}-${side}` ? t[0] : d.property === box ? (side === 'right' ? (t[1] ?? t[0]) : (t[3] ?? t[1] ?? t[0])) : side === 'right' ? (t[1] ?? t[0]) : t[0];
    return own === 'auto' ? 0 : this.length(own, basis, `${nameOf(node)} ${box}-${side}`);
  }

  border(node, side) {
    const d = this.given(node, BORDER[side]);
    if (!d || /^(0|none)$/.test(d.value)) return 0;
    const width = splitTop(d.value, ' ').find((t) => /^[\d.]+px$/.test(t));
    if (!width || (d.property === 'border-width' && splitTop(d.value, ' ').length > 1)) throw new Unread(`${nameOf(node)} ${d.property} ${JSON.stringify(d.value)}`);
    return parseFloat(width);
  }

  /** What the padding and the border of an element take across, px. */
  frame(node, basis) {
    return SIDES.reduce((sum, side) => sum + this.side(node, 'padding', side, basis) + this.border(node, side), 0);
  }

  /** The width inside an element that takes all its parent leaves it, its max-width apart. */
  inside(node) {
    if (!node.parent) return this.page - this.frame(node, this.page);
    const around = this.inside(node.parent);
    let outer = around - SIDES.reduce((sum, side) => sum + this.side(node, 'margin', side, around), 0);
    for (const property of ['width', 'max-width']) {
      const value = this.value(node, property, 'none');
      if (!/^(none|auto)$/.test(value)) outer = Math.min(outer, this.length(value, around, `${nameOf(node)} ${property}`));
    }
    return outer - this.frame(node, around);
  }

  /** An inherited property: its value, and the element that sets it. */
  inherited(node, property) {
    for (const from of [...pathOf(node)].reverse()) {
      const d = this.given(from, ALONE[property]);
      if (d && d.value !== 'inherit') return { from, value: d.value };
    }
    return null;
  }

  fontSize(node) {
    const d = this.inherited(node, 'font-size');
    return d ? this.length(d.value, NaN, `${nameOf(node)} font-size`) : 16;
  }

  /** The width of the text of an element on one line, px, the tracking counted after each letter. */
  textWidth(node) {
    const own = this.value(node, 'text-transform', null) ?? this.inherited(node, 'text-transform')?.value;
    const text = own === 'uppercase' ? node.text.toUpperCase() : node.text;
    const size = this.fontSize(node);
    const family = this.inherited(node, 'font-family')?.value ?? '';
    const spacing = this.inherited(node, 'letter-spacing');
    const em = spacing?.value.match(/^(-?[\d.]+)em$/);
    const tracking = !spacing || spacing.value === 'normal' ? 0 : em ? parseFloat(em[1]) * this.fontSize(spacing.from) : this.length(spacing.value, NaN, `${nameOf(node)} letter-spacing`);
    return [...text].reduce((sum, c) => {
      const advance = family === 'var(--font-mono)' ? MONO_ADVANCE : family === 'var(--font-display)' ? STAMP_ADVANCES[c] : undefined;
      if (advance === undefined) throw new Unread(`the letter ${JSON.stringify(c)} of ${JSON.stringify(text)} in ${family}, whose width is not known (STAMP_ADVANCES)`);
      return sum + advance * size + tracking;
    }, 0);
  }

  /** The width of the contents of an element, each text on one line, its own frame counted. */
  natural(node) {
    const children = this.children.get(node) ?? [];
    const display = this.value(node, 'display', null);
    const boxes = /^(flex|grid)$/.test(display ?? '') || children.some((c) => !INLINE.has(c.tag));
    const widths = children.map((c) => this.natural(c));
    if (display === 'flex' && this.direction(node) === 'row' && children.length > 1) throw new Unread(`${nameOf(node)}, a row of flex inside`);
    const text = node.text ? this.textWidth(node) : 0;
    return (boxes ? Math.max(text, ...widths, 0) : widths.reduce((a, b) => a + b, text)) + this.frame(node, 0);
  }

  direction(node) {
    const d = this.given(node, DIRECTION);
    return d?.value.match(/\b(row|column)(-reverse)?\b/)?.[0] ?? 'row';
  }

  wraps(node) {
    return /(^|\s)wrap/.test(this.given(node, WRAP)?.value ?? 'nowrap');
  }

  gap(node, room) {
    const d = this.given(node, GAP);
    const t = d ? splitTop(d.value, ' ') : ['0'];
    return this.length(t[1] ?? t[0], room, `${nameOf(node)} gap`);
  }

  /** An item of a row of flex: its grow, its shrink, and its basis in px, within its least and most. */
  item(node, room) {
    const d = this.given(node, FLEX);
    const flex = d ? flexOf(d.value) : { grow: 0, shrink: 1, basis: 'auto' };
    if (!flex) throw new Unread(`${nameOf(node)} flex ${JSON.stringify(d.value)}`);
    for (const name of ['grow', 'shrink', 'basis']) {
      const own = this.given(node, FLEX_PARTS[name]);
      if (own?.property === `flex-${name}`) flex[name] = name === 'basis' ? own.value : parseFloat(own.value);
    }
    let basis = /^(auto|content|max-content)$/.test(flex.basis) ? this.natural(node) : this.length(flex.basis, room, `${nameOf(node)} flex-basis`);
    const most = this.value(node, 'max-width', 'none');
    if (most !== 'none') basis = Math.min(basis, this.length(most, room, `${nameOf(node)} max-width`));
    return { ...flex, basis };
  }

  /**
   * How the two elements `box` holds lie: `side`, side by side; `under`, the second under the first; and the
   * width of each, px, where it is read: beside or under a table, the stamp's.
   */
  pair(box) {
    const items = this.children.get(box) ?? [];
    if (items.length !== 2) throw new Unread(`${nameOf(box)} holds ${items.length} elements, expected 2`);
    for (const item of items) {
      for (const [property, free] of [['display', /^(block|flex|grid|flow-root)$/], ['position', /^(static|relative)$/], ['float', /^none$/]]) {
        const value = this.value(item, property, null);
        if (value !== null && !free.test(value)) throw new Unread(`${nameOf(item)} ${property} ${JSON.stringify(value)}`);
      }
    }
    const room = this.inside(box);
    const display = this.value(box, 'display', 'block');
    const whole = { place: 'under', widths: [room, room] };
    if (display === 'block') return whole;
    if (display === 'grid') {
      const columns = this.given(box, COLUMNS)?.value ?? 'none';
      const flow = this.value(box, 'grid-auto-flow', 'row');
      if (/\/|repeat\(/.test(columns) || flow !== 'row') throw new Unread(`${nameOf(box)} grid-template-columns ${JSON.stringify(columns)}, grid-auto-flow ${flow}`);
      return splitTop(columns, ' ').length > 1 ? { place: 'side', widths: null } : whole;
    }
    if (display !== 'flex') throw new Unread(`${nameOf(box)} display ${JSON.stringify(display)}`);
    const direction = this.direction(box);
    if (direction === 'column') {
      const align = this.value(box, 'align-items', 'stretch');
      return { place: 'under', widths: /^(stretch|normal)$/.test(align) ? whole.widths : this.stamped(items) ? [null, Math.min(room, this.natural(items[1]))] : null };
    }
    if (direction !== 'row') throw new Unread(`${nameOf(box)} flex-direction ${direction}`);
    if (!this.wraps(box) && !this.stamped(items)) return { place: 'side', widths: null };
    const gap = this.gap(box, room);
    const last = this.item(items[1], room);
    // A stamp that neither grows nor shrinks is as wide as it asks, whatever lies beside it, which has the rest.
    if (!this.wraps(box) && !last.grow && !last.shrink) return { place: 'side', widths: [room - gap - last.basis, last.basis] };
    const sizes = [this.item(items[0], room), last];
    const spread = (line, free) => {
      const shares = line.map((i) => (free > 0 ? i.grow : i.shrink * i.basis));
      const sum = shares.reduce((a, b) => a + b, 0);
      return line.map((i, k) => Math.max(0, i.basis + (sum > 0 ? (free * shares[k]) / (free > 0 ? Math.max(1, sum) : sum) : 0)));
    };
    const free = room - gap - sizes[0].basis - sizes[1].basis;
    if (this.wraps(box) && free < -0.01) return { place: 'under', widths: sizes.flatMap((i) => spread([i], room - i.basis)) };
    return { place: 'side', widths: spread(sizes, free) };
  }

  /** Whether the second of two elements is the place of a stamp, whose width is read. */
  stamped(items) {
    return items[1].classes.includes(STAMP_PLACE);
  }
}

/** How an element is named in a message: by its first class of the site. */
const nameOf = (node) => (node.classes.length ? `\`.${node.classes[0]}\`` : `<${node.tag}>`);
const px = (v) => `${+v.toFixed(1)} px`;

/**
 * The problems of what lies beside what on a page (THE RULE, above), read in one language
 * (scripts/lib/check-languages.mjs, pageInLanguage).
 * @param {string} html the page
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function stackingProblems(html, css, where) {
  const layout = new Layout(html, css);
  const failing = new Map();
  for (const { what, box, inside } of STACKS) {
    const nodes = layout.nodes.filter((n) => n.classes.includes(box) && pathOf(n).some((p) => p.classes.includes(inside)));
    for (const node of nodes) {
      for (const scrollbar of SCROLLBARS) {
        const fail = (key, text) => {
          const id = `${what}|${scrollbar}|${key}`;
          if (!failing.has(id)) failing.set(id, { text: `${where}: ${text}`, widths: [], scrollbar });
          failing.get(id).widths.push(layout.window);
        };
        for (let window = WINDOWS.from; window <= WINDOWS.to; window++) {
          layout.at(window, scrollbar);
          try {
            const { place, widths } = layout.pair(node);
            const wide = window >= BREAKPOINTS.desktop;
            if (place !== (wide ? 'side' : 'under')) {
              fail(place, `${what} are ${place === 'side' ? 'side by side' : 'one under the other'}, expected one under the other under ${BREAKPOINTS.desktop} px and side by side from it: the whole page turns at one width (src/lib/breakpoints.mjs)`);
            }
            const [, slot] = layout.children.get(node);
            if (slot.classes.includes(STAMP_PLACE)) stampProblems(layout, slot, place, widths?.[1] ?? null, fail);
          } catch (e) {
            if (!(e instanceof Unread)) throw e;
            fail(e.message, `${what}: their place cannot be read (${e.message})`);
          }
        }
      }
    }
  }
  return [...failing.values()].map(({ text, widths, scrollbar }) => `${text} — at ${spans(widths)} px${scrollbar ? `, with a ${scrollbar} px scrollbar` : ''}`);
}

/**
 * How the two elements of one of STACKS lie in one window, as stackingProblems reads them.
 * @param {string} html the page, in one language
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} box the class of what holds them
 * @param {number} window the window's width, px, one of WINDOWS
 * @param {number} [scrollbar] what a scrollbar takes of it, px
 * @returns {{ place: 'side' | 'under', widths: (number | null)[] | null }} the width of each, px, where it is read
 */
export function placeAt(html, css, box, window, scrollbar = 0) {
  const layout = new Layout(html, css);
  layout.at(window, scrollbar);
  return layout.pair(layout.nodes.find((n) => n.classes.includes(box)));
}

/** The stamp in its place, `width` px wide: whole (THE RULE, 2), and in the middle of the column under the table. */
function stampProblems(layout, slot, place, width, fail) {
  const stamp = (layout.children.get(slot) ?? []).find((n) => SECTION_STAMPS.some((c) => n.classes.includes(c)));
  if (!stamp) throw new Unread(`${nameOf(slot)} holds no stamp (${SECTION_STAMPS.join(', ')})`);
  if (width === null) throw new Unread(`the width of ${nameOf(slot)}, in a grid`);
  if (place === 'under' && !(layout.value(slot, 'display', 'block') === 'flex' && layout.direction(slot) === 'row' && layout.value(slot, 'justify-content', 'normal') === 'center' && Math.abs(width - layout.inside(slot.parent)) < 0.01)) {
    fail('middle', `the stamp under the table is not in the middle of its column (\`.${STAMP_PLACE}\`: as wide as the column, a flex, justify-content: center)`);
  }
  const most = width - layout.frame(slot, width);
  const own = Math.min(layout.natural(stamp), most);
  const rule = own - SIDES.reduce((sum, side) => sum + layout.border(stamp, side), 0);
  const room = own - layout.frame(stamp, most);
  for (const line of layout.children.get(stamp) ?? []) {
    const needs = layout.natural(line);
    const breaks = layout.inherited(line, 'overflow-wrap')?.value === 'anywhere';
    // A line that breaks anywhere is as wide as its room: the padding parts it from the rule.
    const clear = (rule - (breaks ? Math.min(needs, room) : needs)) / 2;
    if (clear < STAMP_CLEAR - 0.01) {
      fail(`clear ${nameOf(line)}`, `the stamp's ${nameOf(line)} ${JSON.stringify(line.text)} does not hold in its rule, ${STAMP_CLEAR} px from each of its sides at least (${px(needs)} in ${px(rule)} at ${layout.window} px)`);
    }
  }
}
