// What the blocks of a product page and their filing tabs must do in dist/ (ticket #81, the human's
// choices of 2026-12-07): ONE BLOCK SHOWN AT A TIME, chosen by the anchor of the address, WITHOUT
// JAVASCRIPT — read from the page and the CSS it is served with, the way a browser applies it.
//
// Pure checks, called by scripts/check-dist.mjs on every product page (in each language of the page)
// and tested by test/tabs.test.mjs. Each returns the list of its problems, empty when the page holds.
//
// THE RULES (tabsMechanismProblems): the page's blocks ([data-block="block"]) are every child of its
// sheets ([data-file-sheets]) and nothing else, and its band ([data-file-tabs]) holds one tab
// ([data-file-tab]) per block, in their order, each to its block's anchor. Then the page is played
// once per ANCHOR a reader may arrive with — none; each block's id; each id inside a block (the
// conditions' sentence in « Measurements », a heading or a title of a block); each id of the page
// outside the blocks; an id the page does not have; each in-page link of a text of the manual — and,
// for each, with the CSS's rules applied (the cascade: specificity, then order; @supports and
// @container met, @media at the widths of WIDTHS, the user's states — :hover, :focus… — never met;
// inline `style`, and `hidden` as the browser's own rule):
//   1. exactly ONE BLOCK IS SHOWN (its display, and its ancestors' up to <main>, never `none`): the
//      block the anchor is, or lies in; else, with no anchor or an anchor of no block, the first;
//      every other block hidden, in the HTML still;
//   2. exactly ONE TAB IS OPEN, the shown block's: its top an orange line (`--orange`, #e8641b), and
//      it is taller than every other and comes down at least as low as the nearest of them (its
//      height larger, its margin under it no larger) — a form, never a colour alone —; the other tabs
//      alike but for their depth (2b), closed, none
//      orange on top, and on a ground of their own, a tone back from the open tab's (ticket #102, then
//      #104, the folder with a loose sheet: the tabs of the folders behind, drawn back — their
//      background's colour, image or blending not the open tab's, and darker: both papers multiplied
//      over their colour, the closed tab's colour darker, or the same with one more paper multiplied
//      over it, groundBehind); the open tab's join with the folder is scripts/lib/check-a11y.mjs's
//      (fileTabJoinProblems);
//   2b. THE FOLDERS BEHIND (ticket #111, the human's decisions of 2026-12-08): the folder of the tab
//      open in front, the others behind it in the order of the blocks — with the tab k open, the tab
//      i (from 1) at the depth i when i < k, i − 1 when i > k —, each closed tab standing on the slice
//      of its depth ([data-file-slice], 1 the nearest): its bottom (the row's bottom padding and its
//      margin, cascaded) at the slice's height (cascaded); a tab on another slice than its own, or on
//      none, or a depth the band has no slice for, fails; and the slices of the page each higher than
//      the nearer one — never two folders at one level (their step is scripts/lib/check-a11y.mjs's,
//      filePileProblems);
//   3. the same at every width, and in every state of the button of the languages (the root marked by
//      the engine's script, `data-lang-shown`, in each language of the page): changing the language
//      never changes the block shown;
//   4. THE BAND HAS ONE LAYOUT (ticket #100, the human's choice of 2026-12-08: nothing moves when the
//      band sticks): played in its three states — without JavaScript; with a script (the band marked
//      `data-js`), not stuck; with it, stuck under the bar (`data-stuck`) —, no rule written on
//      either mark changes the layout of the band or of anything in it (the row, the tabs, the slices):
//      each of them has, in every state, the cascaded value it has without JavaScript of every
//      property such a rule sets but those that only paint (colours, backgrounds, shadows, opacity,
//      outlines…: the band's ground stays scripts/lib/check-a11y.mjs's). The page's script marks the
//      band with neither now (test/tabs.test.mjs reads it): the states are kept so that a rule written
//      on them fails. THE NAME is no longer in the band (ticket #109, the human's remark of
//      2026-12-08: the sheet's band, stuck, says it): no label of it ([data-file-band-name]) in the
//      band, in any state — the room it held is the row's reserve, a length of the CSS
//      (scripts/lib/check-style.mjs, fileBandReserveProblems), the same in every state.
//
// THE ARROWS (tabArrowsProblems, ticket #189, the human's choice of 2026-12-29: the row scrolls, its
// scrollbar hidden, and nothing said it did): the band holds, on the sides of the row of its tabs —
// never in it —, two arrows ([data-file-arrow], `start` before the row, `end` after it), which the
// page's script shows when the tabs do not hold in the band. Read from the page as it is served, and as
// the script changes it, at every width of WIDTHS:
//   1. THEY ARE THERE, one of each, in that order around the row;
//   2. WITHOUT JAVASCRIPT NONE SHOWS: an arrow would do nothing;
//   3. SHOWN (`hidden` taken off both), each is displayed, ARROW.min px wide and high at least, and
//      COVERS NOTHING: in the band's flow (no `position` that takes it out, no negative margin, no
//      shrinking), the row narrowed to what the two leave it (it shrinks, under its content's width; the
//      room on its left gone) — so no tab brought into the row, open or focused, lies under one, nor its
//      ring. And they leave the row ARROW.row px on a screen of 320 px, what the widest tab and its rings
//      need: every tab can be seen whole. An arrow with nothing left on its side (`data-idle`) is not
//      drawn, its place kept: the row never changes width as it scrolls;
//   4. they are the pointer's: hidden from screen readers, and nothing the Tab key stops at (every tab
//      is reached without them); neither a button without a name nor a link.
// Which arrow shows, and where a click takes the row, is src/lib/file-tabs.mjs's, called by
// test/tabs.test.mjs.
//
// What the rules hold of the band's place, under the bar, is scripts/lib/check-shell.mjs's; the row of
// the tabs, scripts/lib/check-style.mjs's; the rings in it, scripts/lib/check-a11y.mjs's; what the
// tabs and the blocks say, scripts/lib/check-page.mjs's.
// THE LIMIT: the selectors read are those of CSS Selectors 4 the site writes — types, classes, ids,
// attributes, the combinators, :target, :root, :lang(), :first-child, :last-child, :nth-child(an+b),
// :not(), :is(), :where(), :has() —; a rule naming a pseudo-class it does not know does not apply
// (said by the result: the block or the tab it would have shown is missing).

import { cssRules, splitTop } from './check-style.mjs';
import { PALETTE, parseColour } from './check-charte.mjs';
import { attributesOf, textOf } from './check-install.mjs';
import { problemsInEachLanguage } from './check-languages.mjs';
import { LANG_ATTRIBUTES } from '../../zurp-o-matic/lang/page.mjs';

/**
 * The attributes the mechanism finds its parts by (src/pages/[slug]/index.astro), the label of the
 * product's name the band no longer holds (`name`, ticket #109: found to say it came back), and the two
 * a script would mark the band's states with (`js`, `stuck`: THE RULES, 4).
 */
export const PARTS = Object.freeze({ sheets: 'data-file-sheets', band: 'data-file-tabs', tab: 'data-file-tab', name: 'data-file-band-name', js: 'data-js', stuck: 'data-stuck' });

/** The states of the band (THE RULES, 4): each its label and the marks it puts on the band. */
const BAND_STATES = Object.freeze([
  ['without JavaScript', {}],
  ['with JavaScript, the band not stuck', { [PARTS.js]: '' }],
  ['with JavaScript, the band stuck', { [PARTS.js]: '', [PARTS.stuck]: '' }],
]);

/** A selector that names a mark of the band's state: only its rules differ from one state to another. */
const STATE_MARK = new RegExp(`\\[\\s*(${PARTS.js}|${PARTS.stuck})(?![-\\w])`, 'i');

/** The properties that only paint, never place nor size a box: a state of the band may change them. */
const PAINT = /^(color|opacity|background(-[a-z-]+)?|border(-(top|right|bottom|left))?-color|(box|text)-shadow|(backdrop-)?filter|outline(-[a-z-]+)?|text-decoration(-[a-z-]+)?|cursor|transition(-[a-z-]+)?|animation(-[a-z-]+)?|z-index|will-change|scrollbar-[a-z-]+|accent-color|caret-color|fill|stroke|mix-blend-mode|isolation)$/;

/** The widths a page is played at: the narrowest, either side of the site's media queries, the widest. */
export const WIDTHS = Object.freeze([320, 639, 640, 860, 1280, 1600]);

/** The orange of the open tab's line: the token and its value. */
const ORANGE = /^(var\(--orange\)|#e8641b)$/i;

/**
 * The arrows of the row (THE ARROWS, above): their attribute, its two values, the mark of the one with
 * nothing left on its side; the smallest side of a target, px (WCAG 2.2, 2.5.8); and the width the row
 * keeps at 320 px, px: the widest tab the site writes, « VUE D’ENSEMBLE » (`widest`, measured in
 * Chromium with the site's font), and the row's 6 px on each of its sides, where the ring lies.
 */
export const ARROW = Object.freeze({ attr: 'data-file-arrow', sides: Object.freeze(['start', 'end']), idle: 'data-idle', min: 24, widest: 182, row: 194 });

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);

// --- The page as a tree --------------------------------------------------------------------------

/**
 * The elements of `html` as a tree: each { tag, attrs, children, parent }, under a root of tag
 * `#root`. Raw text (script, style) is skipped; a closing tag closes up to its element.
 * @param {string} html
 */
export function parseHtml(html) {
  const root = { tag: '#root', attrs: {}, children: [], parent: null };
  let node = root;
  const re = /<!--[\s\S]*?-->|<!(?:[^>]*)>|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (!m[2]) continue;
    const tag = m[2].toLowerCase();
    if (m[1]) {
      let open = node;
      while (open && open.tag !== tag) open = open.parent;
      if (open?.parent) node = open.parent;
      continue;
    }
    const el = { tag, attrs: attributesOf(m[3]), children: [], parent: node };
    node.children.push(el);
    if (RAW.has(tag)) {
      const end = html.toLowerCase().indexOf(`</${tag}`, re.lastIndex);
      re.lastIndex = end < 0 ? html.length : end;
      node = el;
    } else if (!VOID.has(tag) && !/\/\s*$/.test(m[3])) node = el;
  }
  return root;
}

const under = new WeakMap();
/** Every element under `node`, in the document's order (read once per node: the tree is not changed). */
export function descendants(node) {
  if (under.has(node)) return under.get(node);
  const out = [];
  const walk = (n) => {
    for (const c of n.children) {
      out.push(c);
      walk(c);
    }
  };
  walk(node);
  under.set(node, out);
  return out;
}

const classesOf = (el) => (el.attrs.class ?? '').split(/\s+/).filter(Boolean);
const siblingsOf = (el) => el.parent?.children ?? [el];

// --- Selectors -----------------------------------------------------------------------------------

/** A complex selector as its compounds, left to right, each with the combinator before it (null first). */
function complexParts(selector) {
  const parts = [];
  let current = '';
  let comb = null;
  let depth = 0;
  let quote = null;
  const s = selector.trim();
  const push = () => {
    if (current) parts.push({ comb, compound: current });
    current = '';
  };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      current += c;
      if (c === '\\') current += s[++i] ?? '';
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    if (c === '(' || c === '[') depth++;
    if (c === ')' || c === ']') depth--;
    if (depth === 0 && /[\s>+~]/.test(c)) {
      let j = i;
      let next = ' ';
      while (j < s.length && /[\s>+~]/.test(s[j])) {
        if (s[j] !== ' ' && !/\s/.test(s[j])) next = s[j];
        j++;
      }
      if (current) {
        push();
        comb = next;
      } else if (!parts.length) comb = next; // a relative selector (:has(> x))
      i = j - 1;
      continue;
    }
    current += c;
  }
  push();
  return parts;
}

/** A compound as its simple selectors: { kind: type|class|id|attr|pseudo|element, … }. */
function simples(compound) {
  const out = [];
  let i = 0;
  const s = compound;
  const name = () => {
    const m = s.slice(i).match(/^-?[_a-zA-Z0-9 -￿-]+|^\\./);
    if (!m) return '';
    i += m[0].length;
    return m[0];
  };
  const group = () => {
    // From an opening parenthesis at i to its match: its inside.
    let depth = 0;
    const start = i + 1;
    for (; i < s.length; i++) {
      if (s[i] === '(') depth++;
      else if (s[i] === ')' && --depth === 0) {
        i++;
        return s.slice(start, i - 1);
      }
    }
    return s.slice(start);
  };
  while (i < s.length) {
    const c = s[i];
    if (c === '*') {
      i++;
      out.push({ kind: 'any' });
    } else if (c === '.') {
      i++;
      out.push({ kind: 'class', name: name() });
    } else if (c === '#') {
      i++;
      out.push({ kind: 'id', name: name() });
    } else if (c === '[') {
      const end = s.indexOf(']', i);
      const body = s.slice(i + 1, end < 0 ? s.length : end);
      i = end < 0 ? s.length : end + 1;
      const m = body.match(/^\s*([-\w:]+)\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))\s*(i|s)?)?\s*$/);
      out.push(m ? { kind: 'attr', name: m[1].toLowerCase(), op: m[2] ?? null, value: m[3] ?? m[4] ?? m[5] ?? '', fold: m[6] === 'i' } : { kind: 'unknown', text: body });
    } else if (c === ':' && s[i + 1] === ':') {
      i += 2;
      const n = name();
      if (s[i] === '(') group();
      out.push({ kind: 'element', name: n.toLowerCase() });
    } else if (c === ':') {
      i++;
      const n = name().toLowerCase();
      const arg = s[i] === '(' ? group() : null;
      // The pseudo-elements of CSS 2, written with one colon.
      if (['before', 'after', 'first-line', 'first-letter'].includes(n)) out.push({ kind: 'element', name: n });
      else out.push({ kind: 'pseudo', name: n, arg });
    } else if (/[a-zA-Z]/.test(c)) {
      out.push({ kind: 'type', name: name().toLowerCase() });
    } else {
      out.push({ kind: 'unknown', text: s.slice(i) });
      break;
    }
  }
  return out;
}

const parsed = new Map();
/** A selector list, parsed once: each complex selector its parts and their simples. */
function parseList(list) {
  if (!parsed.has(list)) parsed.set(list, splitTop(list, ',').map((sel) => complexParts(sel).map((p) => ({ comb: p.comb, simples: simples(p.compound) }))));
  return parsed.get(list);
}

/** The user's states a page is read in: none of them (at rest, nothing hovered nor focused). */
const USER_STATES = new Set(['hover', 'focus', 'focus-visible', 'focus-within', 'active', 'visited', 'checked', 'open', 'popover-open', 'modal', 'fullscreen', 'user-invalid', 'autofill']);

/** Whether `an+b` (or odd, even, an integer) holds for the 1-based index `n`. */
function nth(arg, n) {
  const a = String(arg).trim().toLowerCase().replace(/\s+/g, '');
  if (a === 'odd') return n % 2 === 1;
  if (a === 'even') return n % 2 === 0;
  if (/^[+-]?\d+$/.test(a)) return n === Number(a);
  const m = a.match(/^([+-]?\d*)n([+-]\d+)?$/);
  if (!m) return false;
  const step = m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : Number(m[1]);
  const offset = Number(m[2] ?? 0);
  if (step === 0) return n === offset;
  const k = (n - offset) / step;
  return Number.isInteger(k) && k >= 0;
}

function attrMatches(s, el) {
  if (!Object.hasOwn(el.attrs, s.name)) return false;
  if (!s.op) return true;
  let got = el.attrs[s.name];
  let want = s.value;
  if (s.fold) [got, want] = [got.toLowerCase(), want.toLowerCase()];
  switch (s.op) {
    case '=':
      return got === want;
    case '~=':
      return got.split(/\s+/).includes(want);
    case '|=':
      return got === want || got.startsWith(`${want}-`);
    case '^=':
      return want !== '' && got.startsWith(want);
    case '$=':
      return want !== '' && got.endsWith(want);
    case '*=':
      return want !== '' && got.includes(want);
    default:
      return false;
  }
}

/** Whether the simple selector `s` matches `el`, in the state `ctx` ({ target }). */
function simpleMatches(s, el, ctx) {
  switch (s.kind) {
    case 'any':
      return true;
    case 'type':
      return el.tag === s.name;
    case 'class':
      return classesOf(el).includes(s.name);
    case 'id':
      return el.attrs.id === s.name;
    case 'attr':
      return attrMatches(s, el);
    case 'pseudo':
      return pseudoMatches(s, el, ctx);
    default:
      return false;
  }
}

function pseudoMatches(s, el, ctx) {
  const elements = siblingsOf(el);
  const index = elements.indexOf(el);
  switch (s.name) {
    case 'target':
      return el === ctx.target;
    case 'root':
      return el.tag === 'html';
    case 'first-child':
      return index === 0;
    case 'last-child':
      return index === elements.length - 1;
    case 'only-child':
      return elements.length === 1;
    case 'nth-child':
      return nth(s.arg, index + 1);
    case 'nth-last-child':
      return nth(s.arg, elements.length - index);
    case 'not':
      return !parseList(s.arg).some((parts) => complexMatches(parts, parts.length - 1, el, ctx));
    case 'is':
    case 'where':
    case 'matches':
      return parseList(s.arg).some((parts) => complexMatches(parts, parts.length - 1, el, ctx));
    case 'has': {
      // Read once per element and argument in a state: the state's cache.
      ctx.has ??= new Map();
      if (!ctx.has.has(el)) ctx.has.set(el, new Map());
      const known = ctx.has.get(el);
      if (!known.has(s.arg)) known.set(s.arg, parseList(s.arg).some((parts) => hasMatches(parts, el, ctx)));
      return known.get(s.arg);
    }
    case 'lang': {
      let n = el;
      while (n && !n.attrs?.lang) n = n.parent;
      const lang = (n?.attrs?.lang ?? '').toLowerCase();
      return splitTop(s.arg ?? '', ',').some((want) => {
        const w = want.replace(/["']/g, '').trim().toLowerCase();
        return lang === w || lang.startsWith(`${w}-`);
      });
    }
    case 'link':
    case 'any-link':
      return el.tag === 'a' && 'href' in el.attrs;
    case 'empty':
      return el.children.length === 0;
    default:
      if (USER_STATES.has(s.name)) return false;
      return false;
  }
}

const compoundMatches = (simplesOf, el, ctx) => el.tag !== '#root' && simplesOf.every((s) => s.kind !== 'element' && s.kind !== 'unknown' && simpleMatches(s, el, ctx));

/** Whether parts[0..i] match with parts[i] on `el` (right to left, every way the combinators allow). */
function complexMatches(parts, i, el, ctx) {
  const part = parts[i];
  if (part.scope ? el !== ctx.scope : !compoundMatches(part.simples, el, ctx)) return false;
  if (i === 0) return true;
  const comb = part.comb ?? ' ';
  if (comb === '>') return Boolean(el.parent) && complexMatches(parts, i - 1, el.parent, ctx);
  if (comb === ' ') {
    for (let a = el.parent; a; a = a.parent) if (complexMatches(parts, i - 1, a, ctx)) return true;
    return false;
  }
  const sibs = siblingsOf(el);
  const at = sibs.indexOf(el);
  if (comb === '+') return at > 0 && complexMatches(parts, i - 1, sibs[at - 1], ctx);
  if (comb === '~') {
    for (let k = at - 1; k >= 0; k--) if (complexMatches(parts, i - 1, sibs[k], ctx)) return true;
    return false;
  }
  return false;
}

/** Whether the relative selector `parts` (:has()'s argument) matches from `el`. */
function hasMatches(parts, el, ctx) {
  const anchored = [{ scope: true }, { ...parts[0], comb: parts[0].comb ?? ' ' }, ...parts.slice(1)];
  const inner = { target: ctx.target, scope: el };
  const first = anchored[1].comb;
  const candidates = first === '+' || first === '~' ? siblingsOf(el).slice(siblingsOf(el).indexOf(el) + 1).flatMap((s) => [s, ...descendants(s)]) : descendants(el);
  return candidates.some((c) => complexMatches(anchored, anchored.length - 1, c, inner));
}

/** Whether the selector list `selector` matches `el` in the state `ctx`. */
export function matches(selector, el, ctx = {}) {
  return parseList(selector).some((parts) => complexMatches(parts, parts.length - 1, el, ctx));
}

/** The specificity of a complex selector's parts: [ids, classes + attributes + pseudo-classes, types]. */
function specificityOf(parts) {
  const total = [0, 0, 0];
  const add = (s) => {
    for (let k = 0; k < 3; k++) total[k] += s[k];
  };
  for (const part of parts) {
    for (const s of part.simples ?? []) {
      if (s.kind === 'id') add([1, 0, 0]);
      else if (s.kind === 'class' || s.kind === 'attr') add([0, 1, 0]);
      else if (s.kind === 'type' || s.kind === 'element') add([0, 0, 1]);
      else if (s.kind === 'pseudo') {
        if (s.name === 'where') continue;
        if (['is', 'not', 'has', 'matches'].includes(s.name)) {
          add(parseList(s.arg).map(specificityOf).reduce((a, b) => (higher(a, b) >= 0 ? a : b), [0, 0, 0]));
        } else add([0, 1, 0]);
      }
    }
  }
  return total;
}
const higher = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

// --- The cascade ---------------------------------------------------------------------------------

/** Whether a width meets an at-rule's prelude: @supports, @container, @layer always; @media by its widths (any other feature, never). */
export function preludeMeets(prelude, width) {
  const p = prelude.trim().toLowerCase();
  if (!p.startsWith('@media')) return true;
  return p
    .replace(/^@media\s*/, '')
    .split(',')
    .some((query) =>
      query.split(/\s+and\s+/).every((part, i) => {
        const t = part.trim();
        if (i === 0 && /^(only\s+)?(screen|all)$/.test(t)) return true;
        const f = t.replace(/\s+/g, '').match(/^\((?:(min|max)-width:([\d.]+)px|width(<=|>=|<|>)([\d.]+)px|([\d.]+)px(<=|<)width(<=|<)([\d.]+)px)\)$/);
        if (!f) return false;
        if (f[1]) return f[1] === 'min' ? width >= Number(f[2]) : width <= Number(f[2]);
        if (f[3]) {
          const v = Number(f[4]);
          return { '<=': width <= v, '>=': width >= v, '<': width < v, '>': width > v }[f[3]];
        }
        const [lo, hi] = [Number(f[5]), Number(f[8])];
        return (f[6] === '<' ? width > lo : width >= lo) && (f[7] === '<' ? width < hi : width <= hi);
      }),
    );
}

/** The longhands a declaration sets, each its value (the few the mechanism reads; other properties as they are). */
function longhands({ property, value }) {
  const sides = ['top', 'right', 'bottom', 'left'];
  const four = (v) => {
    const t = splitTop(v, ' ');
    return [t[0], t[1] ?? t[0], t[2] ?? t[0], t[3] ?? t[1] ?? t[0]];
  };
  const border = (v) => {
    const out = {};
    for (const t of splitTop(v, ' ')) {
      if (/^(none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset)$/i.test(t)) out.style = t;
      else if (/^(-?[\d.]+(px|em|rem)?|thin|medium|thick)$/i.test(t)) out.width = t;
      else out.color = t;
    }
    return out;
  };
  if (property === 'margin' || property === 'padding') return Object.fromEntries(four(value).map((v, k) => [`${property}-${sides[k]}`, v]));
  if (property === 'border-color' || property === 'border-width' || property === 'border-style') {
    const kind = property.slice(7);
    return Object.fromEntries(four(value).map((v, k) => [`border-${sides[k]}-${kind}`, v]));
  }
  if (property === 'border') {
    const b = border(value);
    return Object.fromEntries(sides.flatMap((side) => ['width', 'style', 'color'].map((k) => [`border-${side}-${k}`, b[k] ?? 'initial'])));
  }
  const side = property.match(/^border-(top|right|bottom|left)$/);
  if (side) {
    const b = border(value);
    return Object.fromEntries(['width', 'style', 'color'].map((k) => [`border-${side[1]}-${k}`, b[k] ?? 'initial']));
  }
  if (property === 'background') return { 'background-color': value };
  if (property === 'margin-block-end') return { 'margin-bottom': value };
  if (property === 'margin-block-start') return { 'margin-top': value };
  if (property === 'block-size') return { height: value };
  return { [property]: value };
}

/**
 * The rules of `css` that a width meets, each with its selectors' parts and specificities and its
 * longhands, in their order — read once per stylesheet and width.
 */
function rulesAt(css, width) {
  return cssRules(css)
    .filter((r) => r.at.every((p) => preludeMeets(p, width)))
    .map((r, order) => ({
      order,
      selectors: r.selectors,
      specificities: r.selectors.map((sel) => specificityOf(parseList(sel)[0] ?? [])),
      set: Object.assign({}, ...r.declarations.map(longhands)),
    }));
}

/**
 * The cascaded value of each of `properties` on `el`, in the state `ctx`: the declaration of the
 * highest specificity, then the last; an inline style over every rule; `hidden` the browser's own
 * `display: none`, under every rule.
 */
function cascaded(rules, el, properties, ctx) {
  const out = {};
  const best = {};
  if ('hidden' in el.attrs && properties.includes('display')) out.display = 'none';
  for (const r of rules) {
    const wanted = properties.filter((p) => p in r.set);
    if (!wanted.length) continue;
    let spec = null;
    r.selectors.forEach((sel, k) => {
      if (complexMatches(parseList(sel)[0], parseList(sel)[0].length - 1, el, ctx) && (spec === null || higher(r.specificities[k], spec) > 0)) spec = r.specificities[k];
    });
    if (spec === null) continue;
    for (const p of wanted) {
      if (!best[p] || higher(spec, best[p]) >= 0) {
        best[p] = spec;
        out[p] = r.set[p];
      }
    }
  }
  const inline = Object.assign({}, ...splitTop(el.attrs.style ?? '', ';').map((d) => d.match(/^([-\w]+)\s*:\s*([\s\S]*)$/)).filter(Boolean).map(([, p, v]) => longhands({ property: p.toLowerCase(), value: v.trim() })));
  for (const p of properties) if (p in inline) out[p] = inline[p];
  return out;
}

/** Whether `el` is displayed: neither it nor an ancestor up to `top` of display `none`. */
function displayed(rules, el, top, ctx) {
  for (let n = el; n && n !== top.parent; n = n.parent) if ((cascaded(rules, n, ['display'], ctx).display ?? '').trim().toLowerCase() === 'none') return false;
  return true;
}

/** The form of a tab, from its cascaded values: its top line orange, the room under it, its height. */
const TAB_FORM = ['border-top-color', 'margin-bottom', 'height', 'background-color', 'background-image', 'background-blend-mode', 'color'];
/** What the mechanism reads: the display of the blocks, the form of the tabs, the height of the slices and the row's bottom padding (where a tab stands, ticket #111). */
const READ = ['display', ...TAB_FORM, 'padding-bottom'];
/** The attributes of the folders behind (ticket #111): a slice, its depth (1 the nearest), and the row of the tabs. */
const SLICE_DEPTH = 'data-file-slice';
const ROW = 'data-file-tabs-row';
const px = (v) => (v === undefined || v === null ? 0 : /^-?[\d.]+px$/.test(v.trim()) ? parseFloat(v) : v.trim() === '0' ? 0 : NaN);
function formOf(values) {
  return { orange: ORANGE.test((values['border-top-color'] ?? '').trim()), under: px(values['margin-bottom']), height: px(values.height), values };
}

/** The relative luminance of a colour the CSS writes (a token's variable or a literal), opaque; null otherwise. */
function luminanceOf(value) {
  const t = String(value ?? '').trim().toLowerCase();
  const variable = t.match(/^var\(\s*--([\w-]+)\s*\)$/);
  const c = parseColour(variable ? PALETTE[variable[1]] ?? '' : t);
  if (!c || c.a !== 1) return null;
  const lin = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}

/**
 * Whether the ground of a closed tab is a tone back from the open tab's (ticket #104: the folders
 * behind, a darker manila), from their cascaded background-color, -image and -blend-mode: both lay
 * their images multiplied over their colour (in a normal blend the opaque tile alone shows, and the
 * colour says nothing), the closed tab's images are the open tab's and more, and its colour is darker
 * than the open tab's — or the same, with at least one more image multiplied over it: a paper's tile
 * multiplied never lightens.
 */
export function groundBehind(closed, open) {
  const layers = (v) => (!v || /^none$/i.test(v.trim()) ? [] : splitTop(v, ',').map((x) => x.replace(/\s+/g, '').replace(/["']/g, '')));
  const multiplied = (f) => splitTop(f['background-blend-mode'] ?? 'normal', ',').every((b) => /^multiply$/i.test(b.trim()));
  const [c, o] = [luminanceOf(closed['background-color']), luminanceOf(open['background-color'])];
  if (c === null || o === null || !multiplied(closed) || !multiplied(open)) return false;
  const rest = layers(closed['background-image']);
  for (const l of layers(open['background-image'])) {
    const k = rest.indexOf(l);
    if (k < 0) return false;
    rest.splice(k, 1);
  }
  return c < o - 1e-6 || (Math.abs(c - o) <= 1e-6 && rest.length > 0);
}

// --- The check -----------------------------------------------------------------------------------

/**
 * The problems of the blocks and the tabs of a product page (THE RULES, above), in each language of
 * the page.
 * @param {string} html the page, dist/<slug>/index.html
 * @param {string} css the site's stylesheets and the page's own styles
 * @param {{ slug: string, name: string }} product a product of the built catalog
 * @returns {string[]}
 */
export function tabsMechanismProblems(html, css, product) {
  return problemsInEachLanguage(html, (page, lang) => mechanismProblemsIn(page, mechanismRules(css), bandStateRules(css), product, lang));
}

const byCss = new Map();
/**
 * The rules that decide what the mechanism shows (those setting `display` or a tab's form), by width:
 * the widths that meet the same rules played once, together — [rules, widths].
 */
function mechanismRules(css) {
  if (byCss.has(css)) return byCss.get(css);
  const groups = new Map();
  for (const width of WIDTHS) {
    const rules = rulesAt(css, width).filter((r) => READ.some((p) => p in r.set));
    const key = rules.map((r) => r.order).join(',');
    if (!groups.has(key)) groups.set(key, [rules, []]);
    groups.get(key)[1].push(width);
  }
  const out = [...groups.values()];
  byCss.clear();
  byCss.set(css, out);
  return out;
}

const byState = new Map();
/**
 * The rules that decide the band's layout in its states (THE RULES, 4), by width: when a rule's
 * selector names a mark of the band's state, the properties such rules set that do not only paint, and
 * every rule setting one of them — [rules, properties, widths]; none when no rule names a mark (every
 * other selector matches alike in every state).
 */
function bandStateRules(css) {
  if (byState.has(css)) return byState.get(css);
  const groups = new Map();
  for (const width of WIDTHS) {
    const all = rulesAt(css, width);
    const marked = all.filter((r) => r.selectors.some((sel) => STATE_MARK.test(sel)));
    const properties = [...new Set(marked.flatMap((r) => Object.keys(r.set)))].filter((p) => !PAINT.test(p)).sort();
    if (!properties.length) continue;
    const rules = all.filter((r) => properties.some((p) => p in r.set));
    const key = `${properties.join(',')}|${rules.map((r) => r.order).join(',')}`;
    if (!groups.has(key)) groups.set(key, [rules, properties, []]);
    groups.get(key)[2].push(width);
  }
  const out = [...groups.values()];
  byState.clear();
  byState.set(css, out);
  return out;
}

function mechanismProblemsIn(html, groups, stateGroups, product, lang) {
  const where = `dist/${product.slug}/index.html`;
  const root = parseHtml(html);
  const all = descendants(root);
  const docRoot = all.find((el) => el.tag === 'html') ?? root;
  // The button of the languages in this language: the root marked as the engine's script marks it.
  if (lang) docRoot.attrs[LANG_ATTRIBUTES.root] = lang;
  const main = all.find((el) => el.tag === 'main') ?? docRoot;
  const blocksAnywhere = all.filter((el) => el.attrs['data-block'] === 'block');
  const sheets = all.filter((el) => PARTS.sheets in el.attrs);
  const bands = all.filter((el) => PARTS.band in el.attrs);
  if (!blocksAnywhere.length) {
    return sheets.length || bands.length ? [`${where}: ${sheets.length} sheet(s) [${PARTS.sheets}] and ${bands.length} band(s) [${PARTS.band}] on a page without a block, expected none`] : [];
  }
  if (sheets.length !== 1 || bands.length !== 1) return [`${where}: ${sheets.length} sheet(s) [${PARTS.sheets}] and ${bands.length} band(s) of filing tabs [${PARTS.band}], expected one of each (the page has ${blocksAnywhere.length} block(s))`];
  const problems = [];
  const blocks = sheets[0].children;
  if (blocks.length !== blocksAnywhere.length || blocks.some((b) => !blocksAnywhere.includes(b))) {
    problems.push(`${where}: the sheets [${PARTS.sheets}] hold ${blocks.length} element(s), the page ${blocksAnywhere.length} block(s): every block, and nothing else, is a child of the sheets`);
    return problems;
  }
  const tabs = descendants(bands[0]).filter((el) => PARTS.tab in el.attrs);
  const ids = blocks.map((b) => b.attrs.id ?? null);
  const hrefs = tabs.map((t) => t.attrs.href ?? null);
  if (tabs.length !== blocks.length || hrefs.some((h, i) => h !== `#${ids[i]}`)) {
    problems.push(`${where}: the tabs go to ${JSON.stringify(hrefs)}, the blocks are ${JSON.stringify(ids.map((id) => `#${id}`))}: one tab per block, in their order`);
    return problems;
  }

  // The anchors a reader may arrive with: [label, target element or null, the block expected].
  const blockOf = (el) => blocks.find((b) => b === el || descendants(b).includes(el)) ?? null;
  const arrivals = [['no anchor', null, 0]];
  for (const el of all) {
    if (!el.attrs.id) continue;
    const b = blockOf(el);
    arrivals.push([`#${el.attrs.id}`, el, b ? blocks.indexOf(b) : 0]);
  }
  arrivals.push(['an anchor the page does not have', null, 0]);
  // Each in-page link of a text of the manual opens the block of its target.
  for (const text of all.filter((el) => 'data-manual-text' in el.attrs)) {
    for (const a of descendants(text).filter((el) => el.tag === 'a' && /^#/.test(el.attrs.href ?? ''))) {
      const id = a.attrs.href.slice(1);
      const target = all.find((el) => el.attrs.id === id);
      if (!target) continue; // scripts/lib/check-manual.mjs says it
      if (!blockOf(target)) problems.push(`${where}: a link of the manual goes to ${a.attrs.href}, which is no block nor in one: it opens no tab`);
    }
  }

  // The label of the name is gone (ticket #109): none in the band, whatever it says.
  const name = descendants(bands[0]).filter((el) => PARTS.name in el.attrs);
  if (name.length) problems.push(`${where}: ${name.length} label(s) of the name [${PARTS.name}] in the band (${name.map((el) => JSON.stringify(textOf(nameText(html, el)))).join(', ')}), expected none: the room it held is the row's reserve, the sheet's band says the name (ticket #109)`);

  const failing = new Map();
  const fail = (key, text, widths) => {
    if (!failing.has(key)) failing.set(key, { text, widths: [] });
    failing.get(key).widths.push(...widths);
  };
  // The folders behind (ticket #111): the slices of the band, each at the height of its depth.
  const sliceEls = descendants(bands[0]).filter((el) => SLICE_DEPTH in el.attrs);
  const rowEl = descendants(bands[0]).find((el) => ROW in el.attrs) ?? null;
  for (const [rules, width] of groups) {
    const levels = new Map(sliceEls.map((el) => [Number(el.attrs[SLICE_DEPTH]), px(cascaded(rules, el, ['height'], {}).height)]));
    const staircase = [...levels].sort((a, b) => a[0] - b[0]);
    staircase.forEach(([d, h], k) => {
      const prev = staircase[k - 1];
      if (Number.isNaN(h) || (prev && !(h > prev[1] + 0.01))) fail(`slice ${d}`, `${where}: the slice of depth ${d} [${SLICE_DEPTH}="${d}"] is ${Number.isNaN(h) ? 'of a height that cannot be read' : `${h} px high`}${prev ? `, the slice of depth ${prev[0]} ${prev[1]} px` : ''}: each folder farther behind stands higher — never two at one level (ticket #111)`, width);
    });
    const rowPad = rowEl ? px(cascaded(rules, rowEl, ['padding-bottom'], {})['padding-bottom']) : null;
    if (rowEl && Number.isNaN(rowPad)) fail('row pad', `${where}: the bottom padding of the row of the tabs [${ROW}] cannot be read: where the tabs stand is not known`, width);
    for (const [label, target, want] of arrivals) {
      const ctx = { target };
      const shown = blocks.map((b) => displayed(rules, b, main, ctx));
      const shownIds = ids.filter((_, i) => shown[i]);
      if (shown.filter(Boolean).length !== 1 || !shown[want]) {
        fail(`shown ${label}`, `${where}: arriving with ${label}, the blocks shown are ${JSON.stringify(shownIds)}, expected ${JSON.stringify([ids[want]])} alone${target ? '' : ' (no anchor of a block: the first)'}`, width);
      }
      const forms = tabs.map((t) => formOf(cascaded(rules, t, TAB_FORM, ctx)));
      const closed = forms.filter((_, i) => i !== want);
      const open = forms[want];
      const reference = closed[0];
      const ground = (f) => ['background-color', 'background-image', 'background-blend-mode'].map((p) => (f.values[p] ?? '').replace(/\s+/g, ' ').trim()).join(' | ');
      // The closed tabs alike but for their depth (ticket #111: each stands on its own folder, so the
      // room under it is its depth's — THE FOLDERS BEHIND, below).
      const alike = closed.every((f) => f.height === reference.height && f.values['border-top-color'] === reference.values['border-top-color'] && ground(f) === ground(reference));
      if (!open.orange) fail(`orange ${label}`, `${where}: arriving with ${label}, the open tab (${hrefs[want]}) has no orange line on its top (border-top-color ${JSON.stringify(open.values['border-top-color'] ?? null)})`, width);
      if (closed.some((f) => f.orange)) fail(`closed ${label}`, `${where}: arriving with ${label}, ${closed.filter((f) => f.orange).length} tab(s) other than the open one (${hrefs[want]}) have the orange line: one tab is open, the shown block's`, width);
      if (reference && !(open.height > Math.max(...closed.map((f) => f.height)) && open.under <= Math.min(...closed.map((f) => f.under)))) {
        fail(`form ${label}`, `${where}: arriving with ${label}, the open tab (${hrefs[want]}) does not stand out of the others: ${open.height} px high, ${open.under} px over the row's bottom, the others ${Math.max(...closed.map((f) => f.height))} px high at most and ${Math.min(...closed.map((f) => f.under))} px over it at least — taller, and down to the folder at least as low as the nearest of them: its form marks it, not a colour alone`, width);
      }
      // THE FOLDERS BEHIND (ticket #111): the folder of the tab open in front, the others behind it in
      // the order of the blocks — the tab i (from 1) at the depth i before the open one, i − 1 after
      // it —, each standing on the top edge of the slice of its depth: its bottom, the row's bottom
      // padding and its margin over the band's bottom, at the slice's height.
      if (rowPad !== null && reference) {
        tabs.forEach((t, i) => {
          if (i === want) return;
          const depth = i < want ? i + 1 : i;
          const stands = rowPad + forms[i].under;
          const level = levels.get(depth);
          const on = [...levels].find(([, h]) => Math.abs(h - stands) < 0.01)?.[0] ?? null;
          const said = on === null ? 'on no slice' : `on the slice of depth ${on}`;
          if (level === undefined) fail(`depth ${label} ${i}`, `${where}: arriving with ${label}, the tab ${hrefs[i]} is at the depth ${depth}, and the band has no slice of that depth [${SLICE_DEPTH}="${depth}"] (${levels.size} folder(s) behind): its folder is missing`, width);
          else if (Number.isNaN(stands) || Math.abs(stands - level) > 0.01) fail(`depth ${label} ${i}`, `${where}: arriving with ${label}, the tab ${hrefs[i]} stands ${Number.isNaN(stands) ? '?' : +stands.toFixed(2)} px over the band's bottom, ${said}, expected on the slice of depth ${depth} (its top edge ${level} px over it): with ${hrefs[want]} open, the tabs before it at their own depth, those after it one depth nearer — each on its own folder (ticket #111)`, width);
        });
      }
      if (reference && ground(reference) === ground(open)) {
        fail(`ground ${label}`, `${where}: arriving with ${label}, the tabs other than the open one (${hrefs[want]}) lie on its ground (${ground(open)}): a closed tab is a folder behind, drawn back (tickets #102, #104)`, width);
      } else if (reference && !groundBehind(reference.values, open.values)) {
        fail(`behind ${label}`, `${where}: arriving with ${label}, the tabs other than the open one (${hrefs[want]}) lie on ${ground(reference)}, the open one on ${ground(open)}: expected a tone back from it — a darker colour, or the same with one more paper multiplied over it (ticket #104: the folders behind, a darker manila)`, width);
      }
      if (reference && !alike) fail(`alike ${label}`, `${where}: arriving with ${label}, the tabs other than the open one (${hrefs[want]}) are not all alike: one is marked besides the open one`, width);
    }
  }
  // The band's layout: the same in every state.
  const band = bands[0];
  const parts = [band, ...descendants(band)];
  const partName = (el) => {
    if (el === band) return 'the band';
    if (PARTS.name in el.attrs) return 'the label of the name [data-file-band-name]';
    if (PARTS.tab in el.attrs) return `the tab ${el.attrs.href ?? `#${tabs.indexOf(el) + 1}`}`;
    if ('data-file-tabs-row' in el.attrs) return 'the row of the tabs';
    return `<${el.tag}${el.attrs.class ? ` class="${el.attrs.class}"` : ''}> in the band`;
  };
  for (const [rules, properties, widths] of stateGroups) {
    // A custom property set on a mark of the band's state (the row's reserve, ticket #109, or any
    // length the band's layout reads) moves what reads it, wherever it is read: none is set there.
    for (const p of properties.filter((x) => x.startsWith('--'))) {
      const marked = rules.filter((r) => p in r.set && r.selectors.some((sel) => STATE_MARK.test(sel)));
      if (marked.length) fail(`var ${p}`, `${where}: \`${marked[0].selectors.join(', ')}\` sets ${p} on a state of the band: a length its layout reads changes with the state — the band has one, stuck or not, nothing moves (ticket #100)`, widths);
    }
    const saved = { ...band.attrs };
    const layout = (attrs) => {
      band.attrs = { ...saved, ...attrs };
      const out = parts.map((el) => cascaded(rules, el, properties, {}));
      band.attrs = saved;
      return out;
    };
    const [[, none], ...others] = BAND_STATES;
    const reference = layout(none);
    for (const [state, attrs] of others) {
      layout(attrs).forEach((values, k) => {
        for (const p of properties) {
          const was = reference[k][p] ?? null;
          const is = values[p] ?? null;
          if (was !== is) fail(`moves ${state} ${k} ${p}`, `${where}: ${state}, ${partName(parts[k])} has ${p} ${JSON.stringify(is)}, without JavaScript ${JSON.stringify(was)}: a rule on the band's state changes its layout — the band has one, stuck or not, nothing moves (ticket #100)`, widths);
        }
      });
    }
  }
  for (const { text, widths } of failing.values()) problems.push(widths.length === WIDTHS.length ? text : `${text} — at ${widths.sort((a, b) => a - b).join(', ')} px`);
  return problems;
}

/** The inner HTML of the element `el` of the tree, found again in `html` by its attribute (a label of the name that came back): its text. */
function nameText(html, el) {
  const m = html.match(new RegExp(`<${el.tag}\\b[^>]*\\s${PARTS.name}(?:=(?:"[^"]*"|'[^']*'))?[^>]*>([\\s\\S]*?)</${el.tag}>`));
  return m ? m[1] : '';
}

// --- The arrows of the row (ticket #189) -----------------------------------------------------------

const ROOM = 'data-file-room';
const ARROW_READS = ['display', 'visibility', 'position', 'width', 'height', 'flex', 'min-width', 'margin-left', 'margin-right', 'padding-left', 'padding-right'];
const arrowsByCss = new Map();
/** The rules that decide the arrows and what they leave the row, by width (as mechanismRules: [rules, widths]). */
function arrowRules(css) {
  if (arrowsByCss.has(css)) return arrowsByCss.get(css);
  const groups = new Map();
  for (const width of WIDTHS) {
    const rules = rulesAt(css, width).filter((r) => ARROW_READS.some((p) => p in r.set));
    const key = rules.map((r) => r.order).join(',');
    if (!groups.has(key)) groups.set(key, [rules, []]);
    groups.get(key)[1].push(width);
  }
  const out = [...groups.values()];
  arrowsByCss.clear();
  arrowsByCss.set(css, out);
  return out;
}

/**
 * The problems of the arrows on the sides of the row of the filing tabs of a product page (THE ARROWS,
 * above); none on a page without a band.
 * @param {string} html the page, dist/<slug>/index.html
 * @param {string} css the site's stylesheets and the page's own styles
 * @param {{ slug: string }} product a product of the built catalog
 * @returns {string[]}
 */
export function tabArrowsProblems(html, css, product) {
  const where = `dist/${product.slug}/index.html`;
  const root = parseHtml(html);
  const all = descendants(root);
  const band = all.find((el) => PARTS.band in el.attrs);
  if (!band) return [];
  const inBand = descendants(band);
  const row = inBand.find((el) => ROW in el.attrs);
  const arrows = all.filter((el) => ARROW.attr in el.attrs);
  const order = band.children.filter((el) => el === row || arrows.includes(el)).map((el) => (el === row ? 'the row' : el.attrs[ARROW.attr]));
  const want = [ARROW.sides[0], 'the row', ARROW.sides[1]];
  if (arrows.length !== 2 || order.join('|') !== want.join('|')) {
    return [`${where}: the band of the filing tabs holds ${JSON.stringify(order)}, ${arrows.length} arrow(s) [${ARROW.attr}] on the page, expected ${JSON.stringify(want)}: without them nothing says the row scrolls, and a mouse does not reach its last tabs (ticket #189)`];
  }
  const problems = [];
  for (const el of arrows) {
    const said = `the arrow [${ARROW.attr}="${el.attrs[ARROW.attr]}"]`;
    if (el.attrs['aria-hidden'] !== 'true') problems.push(`${where}: ${said} is not hidden from screen readers (aria-hidden="true"): it has no name, and they reach every tab without it`);
    if (['a', 'button', 'input', 'summary'].includes(el.tag) || 'tabindex' in el.attrs) problems.push(`${where}: ${said} is a <${el.tag}>${'tabindex' in el.attrs ? ` with a tabindex` : ''}: the Tab key would stop at it, between the tabs — it is the pointer's alone`);
  }
  const failing = new Map();
  const fail = (key, text, widths) => {
    if (!failing.has(key)) failing.set(key, { text, widths: [] });
    failing.get(key).widths.push(...widths);
  };
  const main = all.find((el) => el.tag === 'main') ?? root;
  const room = band.children.find((el) => ROOM in el.attrs) ?? null;
  const side = (el) => `the arrow [${ARROW.attr}="${el.attrs[ARROW.attr]}"]`;
  const length = (v) => (/^calc|^var|%|em$/.test(String(v ?? '').trim()) ? NaN : px(v));
  for (const [rules, widths] of arrowRules(css)) {
    // As served, without JavaScript.
    for (const el of arrows) {
      if (displayed(rules, el, main, {})) fail(`served ${side(el)}`, `${where}: without JavaScript, ${side(el)} shows: it would do nothing — only the page's script shows it (ticket #189)`, widths);
    }
    // As the script shows them.
    const saved = arrows.map((el) => el.attrs);
    arrows.forEach((el) => {
      const { hidden, ...rest } = el.attrs;
      el.attrs = rest;
    });
    let taken = 0;
    for (const el of arrows) {
      const v = cascaded(rules, el, ARROW_READS, {});
      if (!displayed(rules, el, main, {}) || /^(hidden|collapse)$/.test(v.visibility ?? '')) fail(`shown ${side(el)}`, `${where}: ${side(el)}, shown by the page's script (\`hidden\` taken off), does not show (display ${JSON.stringify(v.display ?? null)}, visibility ${JSON.stringify(v.visibility ?? null)})`, widths);
      const [w, h, ml, mr] = [length(v.width), length(v.height), length(v['margin-left']), length(v['margin-right'])];
      if (!(w >= ARROW.min && h >= ARROW.min)) fail(`size ${side(el)}`, `${where}: ${side(el)} is ${JSON.stringify([v.width ?? null, v.height ?? null])} wide and high, expected ${ARROW.min} px each way at least: a target the pointer finds`, widths);
      if (!/^(static|relative)$/.test(v.position ?? 'static') || v.flex !== 'none' || !(ml >= 0 && mr >= 0)) {
        fail(`over ${side(el)}`, `${where}: ${side(el)} is not in the band's flow beside the row (position ${JSON.stringify(v.position ?? 'static')}, flex ${JSON.stringify(v.flex ?? null)}, margins ${JSON.stringify([v['margin-left'] ?? '0', v['margin-right'] ?? '0'])}): laid over the row, it covers the open tab or a tab focused, or its ring`, widths);
      }
      taken += w + ml + mr;
      el.attrs = { ...el.attrs, [ARROW.idle]: '' };
      if (cascaded(rules, el, ['visibility'], {}).visibility !== 'hidden' || !displayed(rules, el, main, {})) fail(`idle ${side(el)}`, `${where}: ${side(el)} with nothing left on its side ([${ARROW.idle}]) is not left undrawn in its place (visibility: hidden): an arrow that leads nowhere, or a row that changes width as it scrolls`, widths);
      const { [ARROW.idle]: gone, ...rest } = el.attrs;
      el.attrs = rest;
    }
    const r = cascaded(rules, row, ['flex', 'min-width'], {});
    const roomLeft = room && displayed(rules, room, main, {});
    if (!/^(auto|1|(\d*\.?\d+) 0*[1-9]\d*( .+)?)$/.test((r.flex ?? '').trim()) || px(r['min-width']) !== 0 || r['min-width'] === undefined || roomLeft) {
      fail('narrowed', `${where}: with the arrows shown, the row of the tabs does not take what they leave it (flex ${JSON.stringify(r.flex ?? null)}, min-width ${JSON.stringify(r['min-width'] ?? null)}${roomLeft ? ', the room on its left still there' : ''}): it runs under an arrow, or out of the band`, widths);
    }
    if (widths.includes(WIDTHS[0])) {
      const b = cascaded(rules, band, ['padding-left', 'padding-right'], {});
      const m = cascaded(rules, main, ['padding-left', 'padding-right'], {});
      // The page's sides: `max(16px, env(…))`, 16 px without a notch.
      const pad = (v) => length(String(v ?? '0').replace(/^max\(\s*([\d.]+px)\s*,\s*env\([^)]*\)\s*\)$/, '$1'));
      const left = WIDTHS[0] - pad(m['padding-left']) - pad(m['padding-right']) - pad(b['padding-left']) - pad(b['padding-right']) - taken;
      if (!(left >= ARROW.row)) fail('row', `${where}: at ${WIDTHS[0]} px the arrows leave the row of the tabs ${Number.isNaN(left) ? 'a width that cannot be read' : `${+left.toFixed(2)} px`}, expected ${ARROW.row} px at least: the widest tab, ${ARROW.widest} px, with the room of its ring on each side`, [WIDTHS[0]]);
    }
    arrows.forEach((el, k) => {
      el.attrs = saved[k];
    });
  }
  for (const { text, widths } of failing.values()) problems.push(widths.length === WIDTHS.length ? text : `${text} — at ${widths.sort((a, b) => a - b).join(', ')} px`);
  return problems;
}
