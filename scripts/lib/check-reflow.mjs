// What a product page of dist/ must hold so that no text of its sheet, by its length alone, widens
// the page past a 320 px screen (ticket #40) — read without a browser, from the page and the CSS
// served.
//
// Pure checks, called by scripts/check-dist.mjs on every product page and tested by
// test/reflow.test.mjs. They return the list of their problems, empty when the page holds. The same
// rule reads the home page (tickets #84 and #90, textsReflowCheck): the texts of its registration
// slip, its pitch and its link to the organisation, in the reader's language (homeTexts;
// test/home.test.mjs).
//
// THE CASE (the linbench audit of 9b0d9f0, 2026-12-02): /zurp-o-matic/ was 87 px wider than a 320 px
// screen. Its sheet writes its commit whole, 40 characters, which the contract allows; the MEASURED
// stamp showed it on one unbreakable line of about 322 px; the stamp's place, a flex item of minimum
// width `auto`, took that width, the one column of the block's body, a grid track `auto`, took it in
// turn, the table no longer scrolled in its frame, and the page scrolled instead.
//
// THE RULE, for every element of the page's <main> whose own text holds a text of the product's
// sheet (sheetTexts: the name, the sentence, the category, the release's tag, the install command,
// the conditions, the quantities, the units, the references' names, the texts of the file status —
// in every language a field is written in;
// each looked for, case aside, from SHEET_WORD characters on — a shorter one widens nothing and
// would be found in the site's own words), and for every element with a text of its own inside a
// text of the manual ([data-manual-text], ticket #49: the member writes it, any word of it may be
// long), at every width the CSS's media queries tell apart from 320 px up (widthsOf):
//   1. IT BREAKS, OR SCROLLS IN A FRAME: the white-space it inherits wraps (not `nowrap`, not `pre`,
//      no `text-wrap: nowrap`), and a word longer than its line breaks where it must and counts so in
//      its column's minimum (`overflow-wrap: anywhere`, or `word-break: break-all | break-word`;
//      `overflow-wrap: break-word` breaks the line but leaves the word's width as the minimum of a
//      track, of a stamp centred in its flex, of a table's cell) — or an element between it and
//      <main> is a frame that scrolls across by itself (`overflow-x` or `overflow` auto or scroll:
//      the tables' `.table-wrap`), where the text may stay whole;
//   2. NO TRACK TAKES ITS WIDTH: from the text (or from its frame) up to <main>, each element laid
//      out as the item of a row of flex has a minimum width of its own (`min-width` other than
//      `auto` and the content's keywords) or is a scroll container (`overflow` other than visible
//      and clip: its automatic minimum is 0); each item of a grid has one of those, or every column
//      of its grid has a minimum that is no content's (`minmax(0, 1fr)`, a length — not `auto`, a
//      bare `fr`, `min-content`, `max-content`, `fit-content()`, nor no columns at all, which are
//      tracks `auto`). The items of a column of flex are left: their minimum width is not `min-width`
//      (it is the main axis's), they take the width of their flex, or their content's when centred,
//      which (1) keeps breakable. An element of `display: contents` has no box: it is no item, and
//      its children are the items of its nearest ancestor that has one (the groups of the engine's
//      mechanism of languages and their versions, src/components/v2/LangHead.astro); a text under an
//      element of `display: none` (a version hidden without JavaScript) shows nothing, and is left
//      — scripts/check-dist.mjs reads such a page once per language, each version shown in turn;
//   3. A BLOCK OF CODE OR A TABLE OF THE MANUAL SCROLLS IN A FRAME: each <pre> and each <table> inside
//      a text of the manual, or an element between it and that text, scrolls across by itself — a
//      line of code never wraps, and a table of many columns is as wide as their words;
//   4. NOTHING IS CUT IN A TABLE OF THE MANUAL: in its cells a word is never broken inside
//      (`overflow-wrap` and `word-break` normal, no `hyphens: auto`, no `line-break: anywhere`) and an
//      inline code never wraps (`white-space: nowrap`), at its spaces neither — a command cut in two is
//      copied wrong. The columns are then as wide as their words ask, and (3) scrolls. A text that wraps
//      at a space or after a hyphen is not cut.
// The cascade is the CSS's as written (scripts/lib/check-a11y.mjs: selectorMatches, specificity —
// Astro's scope attribute on each compound, the inherited properties taken from the nearest
// ancestor that sets them, `pre` wrapping as browsers have it); the rules of a state (:hover,
// :focus…) are left out, those of a @media apply at the widths it matches, those of @supports,
// @container and @layer always. The rules that show one block at a time on a product page (ticket
// #81: src/pages/[slug]/index.astro, THE MECHANISM) all name `:target`, a state: left out, every block
// is read as shown — each is, in turn, by its anchor — and its texts held to the rule.

import { cssRules, splitTop } from './check-style.mjs';
import { attributesOf, textOf } from './check-install.mjs';
import { higher, selectorMatches, specificity } from './check-a11y.mjs';
import { langEntries } from '../../zurp-o-matic/catalog/languages.mjs';

/** The attribute of a text of the manual on a product page (src/components/v2/ManualSection.astro). */
export const MANUAL_TEXT = 'data-manual-text';
/** The elements of a text of the manual that scroll in a frame of their own (THE RULE, 3). */
const FRAMED = new Set(['pre', 'table']);

/** The length, in characters, from which a text of the sheet is looked for on the page. */
export const SHEET_WORD = 8;

/** The narrowest screen the page holds on, and the phone the audit measures too. */
export const NARROWEST = 320;
export const PHONE = 390;

/** The properties the rule reads, by what they decide. */
const INHERITED_WRAP = ['white-space', 'text-wrap', 'text-wrap-mode'];
const INHERITED_BREAK = ['overflow-wrap', 'word-wrap'];
const INHERITED_WORD = ['word-break'];
const PROPERTIES = new Set([
  ...INHERITED_WRAP,
  ...INHERITED_BREAK,
  ...INHERITED_WORD,
  'line-break',
  'hyphens',
  '-webkit-hyphens',
  'display',
  'flex-direction',
  'flex-flow',
  'grid-template-columns',
  'grid-template',
  'grid',
  'min-width',
  'overflow',
  'overflow-x',
]);
/** What keeps a word whole, by property (THE RULE, 4): the values that never break inside one. */
const WHOLE_WORDS = [
  [INHERITED_BREAK, /^normal$/i],
  [INHERITED_WORD, /^(normal|keep-all)$/i],
  [['line-break'], /^(auto|loose|normal|strict)$/i],
  [['hyphens', '-webkit-hyphens'], /^(none|manual)$/i],
];
const USER_STATES = /:(hover|active|focus-visible|focus-within|focus|visited|target)(?![-\w])/;
const WIDE = /^(inherit|unset|revert|revert-layer)$/i;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/** Every value of a field: each language of one written by language, else the value itself. */
const everyLanguage = (value) => langEntries(value)?.map(([, v]) => v) ?? [value];

/**
 * The texts of a product's sheet the page may show, each of SHEET_WORD characters at least, as the
 * catalog carries them (src/lib/sheet-data.mjs reads the three data of the « Bureau of Measures »),
 * in every language a field is written in.
 * @param {any} product a product of the built catalog, with the site's interpretation
 * @returns {string[]}
 */
export function sheetTexts(product) {
  const values = [
    product?.name,
    ...everyLanguage(product?.tagline),
    ...everyLanguage(product?.category),
    product?.release?.tag,
    ...everyLanguage(product?.installCommand),
    ...everyLanguage(product?.measurements).flatMap((m) => {
      const c = m?.conditions;
      return [c?.machine, c?.statistic, c?.date, c?.commit, ...(m?.results ?? []).flatMap((r) => [r.quantity, r.unit, r.comparison?.name])];
    }),
    ...everyLanguage(product?.fileStatus).flatMap((list) => (list ?? []).map((e) => e.text)),
  ];
  return [...new Set(values.filter((v) => typeof v === 'string').map(textOf).filter((v) => v.length >= SHEET_WORD))];
}

/** A length of a media query, in px (an em or a rem is 16 px). */
const mediaPx = (n, unit) => parseFloat(n) * (/^r?em$/i.test(unit) ? 16 : 1);

/** Whether the comparison `a op b` holds. */
const compare = (a, op, b) => (op === '<' ? a < b : op === '<=' ? a <= b : op === '>' ? a > b : op === '>=' ? a >= b : a === b);
const flip = { '<': '>', '<=': '>=', '>': '<', '>=': '<=', '=': '=' };

/**
 * Whether the media query list `query` (what follows @media) matches a screen `width` px wide: its
 * widths read (min-width, max-width, and the range syntax), its other features taken as holding,
 * `print` never.
 */
export function mediaMatches(query, width) {
  return splitTop(query, ',').some((q) => {
    let s = q.trim().toLowerCase();
    const not = /^not\s/.test(s);
    s = s.replace(/^(not|only)\s+/, '');
    let ok = !/^print\b/.test(s);
    for (const [, feature] of s.matchAll(/\(([^()]*)\)/g)) {
      const f = feature.trim();
      const range = f.match(/^(min|max)-width\s*:\s*([\d.]+)(px|r?em)$/);
      if (range) {
        const v = mediaPx(range[2], range[3]);
        ok &&= range[1] === 'min' ? width >= v : width <= v;
        continue;
      }
      const parts = f.split(/\s*(<=|>=|<|>|=)\s*/);
      if (parts.includes('width') && parts.length >= 3) {
        const i = parts.indexOf('width');
        const len = (t) => {
          const x = t?.match(/^([\d.]+)(px|r?em)$/);
          return x ? mediaPx(x[1], x[2]) : null;
        };
        if (i >= 2) {
          const v = len(parts[i - 2]);
          if (v !== null) ok &&= compare(width, flip[parts[i - 1]], v);
        }
        if (i + 2 < parts.length) {
          const v = len(parts[i + 2]);
          if (v !== null) ok &&= compare(width, parts[i + 1], v);
        }
      }
    }
    return not ? !ok : ok;
  });
}

/** Whether the rules inside the at-rules `at` apply at `width`. */
const applies = (at, width) => at.every((prelude) => !/^@media\b/i.test(prelude) || mediaMatches(prelude.replace(/^@media\s*/i, ''), width));

/**
 * The widths the page is read at: 320 and 390 px, and each width of a media query of the CSS from
 * 320 px up, with the pixel on each side of it, so that every set of rules is read.
 * @param {string} css
 * @returns {number[]}
 */
export function widthsOf(css) {
  const out = new Set([NARROWEST, PHONE]);
  for (const r of cssRules(css)) {
    for (const prelude of r.at.filter((a) => /^@media\b/i.test(a))) {
      for (const [, n, unit] of prelude.matchAll(/([\d.]+)(px|r?em)\b/gi)) {
        const v = mediaPx(n, unit);
        for (const w of [Math.floor(v) - 1, Math.floor(v), Math.ceil(v), Math.ceil(v) + 1]) if (w >= NARROWEST) out.add(w);
      }
    }
  }
  return [...out].sort((a, b) => a - b);
}

/**
 * The elements of a page, each { tag, classes, attrs, parent, text } — `text` its own text, its
 * children's left out —, in document order.
 */
export function elementsOf(html) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const out = [];
  const stack = [];
  let at = 0;
  for (const m of clean.matchAll(/<(\/?)([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
    const between = clean.slice(at, m.index);
    at = m.index + m[0].length;
    if (stack.length && between.trim()) stack[stack.length - 1].chunks.push(between);
    const tag = m[2].toLowerCase();
    if (m[1]) {
      const i = stack.map((e) => e.tag).lastIndexOf(tag);
      if (i >= 0) stack.splice(i);
      continue;
    }
    const attrs = attributesOf(m[3]);
    const node = { tag, classes: (attrs.class ?? '').split(/\s+/).filter(Boolean), attrs, parent: stack[stack.length - 1] ?? null, chunks: [] };
    out.push(node);
    if (!VOID.has(tag) && !/\/\s*$/.test(m[3])) stack.push(node);
  }
  for (const node of out) node.text = textOf(node.chunks.join(' '));
  return out;
}

/** The path of a node from the root, the node last. */
export function pathOf(node) {
  if (!node.path) node.path = [...(node.parent ? pathOf(node.parent) : []), node];
  return node.path;
}

/** How a node is named in a message: its tag, its classes but Astro's, its data attributes. */
function nameOf(node) {
  const classes = node.classes.filter((c) => !/^astro-/.test(c)).map((c) => `.${c}`).join('');
  const data = Object.entries(node.attrs)
    .filter(([k]) => k.startsWith('data-') && !k.startsWith('data-astro'))
    .map(([k, v]) => (v ? `[${k}="${v}"]` : `[${k}]`))
    .join('');
  return `<${node.tag}${classes}${data}>`;
}

const short = (text) => (text.length > 48 ? `${text.slice(0, 45)}…` : text);

/**
 * The problems of the page `html` of `product` with its CSS (THE RULE, above).
 * @param {string} html the page, dist/<slug>/index.html
 * @param {string} css the site's stylesheets and the page's own styles
 * @param {any} product the product of the built catalog the page shows
 * @param {string} where the page, for the messages
 * @returns {{ problems: string[], texts: number, widths: number[] }} `texts`: the elements checked
 */
export function reflowCheck(html, css, product, where) {
  return textsReflowCheck(html, css, sheetTexts(product), where);
}

/**
 * The texts of the home page's exhibit the rule reads (tickets #84 and #90): each value of its
 * registration slip, its pitch and the text of its link to the organisation (the ON FILE AT box), as
 * the reader of one language reads them, each of SHEET_WORD characters at least.
 * @param {{ registry: Record<string, { label: string, value?: string }>, pitch: string, org?: { link?: string } }} want the site's words in that language
 * @returns {string[]}
 */
export function homeTexts({ registry, pitch, org }) {
  const values = [...Object.values(registry ?? {}).map((box) => box?.value), pitch, org?.link];
  return [...new Set(values.filter((v) => typeof v === 'string').map(textOf).filter((v) => v.length >= SHEET_WORD))];
}

/**
 * The problems of a page whose texts `texts` (each looked for, case aside, in the own text of an
 * element of <main>) must not widen it (THE RULE, above), with its CSS; the texts of a manual too.
 * @param {string} html a page of dist/
 * @param {string} css the site's stylesheets and the page's own styles
 * @param {string[]} texts the texts to read
 * @param {string} where the page, for the messages
 * @param {string} [kind] what such a text is, for the messages
 * @returns {{ problems: string[], texts: number, widths: number[] }} `texts`: the elements checked
 */
export function textsReflowCheck(html, css, texts, where, kind = 'a text of the sheet') {
  const values = texts.map((v) => v.toLowerCase());
  const nodes = elementsOf(html);
  const inMain = (node) => pathOf(node).some((n) => n.tag === 'main');
  const manualText = (node) => pathOf(node).findLastIndex((n) => MANUAL_TEXT in n.attrs);
  const carriers = nodes.filter((n) => n.text && inMain(n) && (manualText(n) >= 0 || values.some((v) => n.text.toLowerCase().includes(v))));
  const framed = nodes.filter((n) => FRAMED.has(n.tag) && manualText(n) >= 0);
  const widths = widthsOf(css);

  const { winner, inherited, overflowX, scrolls } = cascadeOf(css, PROPERTIES);
  const scrollContainer = (node, width) => /^(auto|scroll|hidden)$/.test(overflowX(node, width));

  // How a text wraps: the declaration that says it, and whether it never does.
  const wrapOf = (node, width) => {
    const wrap = inherited(node, INHERITED_WRAP, width);
    const value = wrap?.value.toLowerCase() ?? (pathOf(node).some((n) => n.tag === 'pre') ? 'pre' : 'normal');
    return { wrap, nowrap: /^(nowrap|pre)$/.test(value) || Boolean(wrap && /^text-wrap/.test(wrap.property) && /\bnowrap\b/.test(value)) };
  };
  const inCell = (node) => manualText(node) >= 0 && pathOf(node).findLastIndex((n) => n.tag === 'td' || n.tag === 'th') > manualText(node);

  const found = new Map();
  const say = (text, width) => {
    if (!found.has(text)) found.set(text, []);
    found.get(text).push(width);
  };

  for (const width of widths) {
    for (const node of carriers) {
      const path = pathOf(node);
      const main = path.findIndex((n) => n.tag === 'main');
      const what = `« ${short(node.text)} » (${nameOf(node)}), ${manualText(node) >= 0 ? 'a text of the manual' : kind},`;
      // 1. It breaks, or scrolls in a frame.
      let frame = -1;
      for (let i = path.length - 1; i > main && frame < 0; i--) if (scrolls(path[i], width)) frame = i;
      if (frame < 0) {
        const breaks = inherited(node, INHERITED_BREAK, width)?.value.toLowerCase() ?? 'normal';
        const word = inherited(node, INHERITED_WORD, width)?.value.toLowerCase() ?? 'normal';
        const { wrap, nowrap } = wrapOf(node, width);
        if (nowrap) say(`${where}: ${what} never wraps (${wrap ? `${wrap.property}: ${wrap.value}, from \`${wrap.selector}\`` : 'white-space: pre, the <pre> of the browser'}) and no frame that scrolls holds it: a long word of it widens the page`, width);
        else if (breaks !== 'anywhere' && !/^(break-all|break-word)$/.test(word)) {
          say(`${where}: ${what} does not break inside a word (overflow-wrap: ${breaks}, word-break: ${word}; expected overflow-wrap: anywhere) and no frame that scrolls holds it: a word longer than its column widens the page`, width);
        }
      }
      // 2. No track takes its width, from it (or its frame) up to <main>.
      // An element of `display: contents` has no box: no item; its children are the items of its
      // nearest boxed ancestor. Under one of `display: none`, the text is not shown.
      const displayOf = (n) => (winner(n, ['display'], width)?.value ?? '').replace(/!\s*important/i, '').trim().toLowerCase();
      if (path.some((n) => displayOf(n) === 'none')) continue;
      const boxed = (n) => displayOf(n) !== 'contents';
      for (let i = frame >= 0 ? frame : path.length - 1; i > main; i--) {
        const item = path[i];
        if (!boxed(item)) continue;
        let up = i - 1;
        while (up > main && !boxed(path[up])) up--;
        const parent = path[up];
        const display = (winner(parent, ['display'], width)?.value ?? '').toLowerCase();
        const own = () => {
          const min = winner(item, ['min-width'], width);
          const value = min?.value.toLowerCase() ?? 'auto';
          return { ok: !/^(auto|initial|unset|revert|revert-layer|inherit|min-content|max-content|fit-content)/.test(value) || scrollContainer(item, width), value };
        };
        if (/^(inline-)?flex\b/.test(display)) {
          const flow = winner(parent, ['flex-direction', 'flex-flow'], width);
          if (flow && /\bcolumn\b/i.test(flow.value)) continue;
          const { ok, value } = own();
          if (!ok) say(`${where}: ${nameOf(item)}, holding ${what} is an item of the row of flex ${nameOf(parent)} with min-width ${value}: its content's width is its minimum, and a long word widens the page (min-width: 0)`, width);
        } else if (/^(inline-)?grid\b/.test(display)) {
          const tracks = winner(parent, ['grid-template-columns', 'grid-template', 'grid'], width);
          const columns = tracks ? columnsOf(tracks) : null;
          if (columns !== null && fixedMinimum(columns)) continue;
          const { ok, value } = own();
          if (!ok) {
            const said = tracks ? `\`${tracks.property}: ${tracks.value}\`` : 'no columns (implicit tracks `auto`)';
            say(`${where}: ${nameOf(item)}, holding ${what} is an item of the grid ${nameOf(parent)}, which has ${said}, a column whose minimum is its content's, and has min-width ${value}: a long word widens the page (minmax(0, 1fr), or min-width: 0)`, width);
          }
        }
      }
    }
    // 4. Nothing is cut in a table of the manual.
    for (const node of carriers.filter(inCell)) {
      const what = `${where}: « ${short(node.text)} » (${nameOf(node)}), in a cell of a table of the manual,`;
      for (const [properties, whole] of WHOLE_WORDS) {
        const d = inherited(node, properties, width);
        if (d && !whole.test(d.value.trim())) say(`${what} may be cut inside a word (${d.property}: ${d.value}, from \`${d.selector}\`): a cell keeps its words whole, its table scrolls in its frame`, width);
      }
      if (pathOf(node).some((n) => n.tag === 'code') && !wrapOf(node, width).nowrap) say(`${what} may wrap (expected white-space: nowrap): a command cut in two is copied wrong, its table scrolls in its frame`, width);
    }
    // 3. A block of code or a table of the manual scrolls in a frame.
    for (const node of framed) {
      const path = pathOf(node);
      const from = manualText(node);
      let frame = false;
      for (let i = path.length - 1; i > from && !frame; i--) frame = scrolls(path[i], width);
      if (!frame) say(`${where}: ${nameOf(node)}, a ${node.tag === 'pre' ? 'block of code' : 'table'} of the manual, scrolls in no frame of its own (overflow-x: auto on it or around it, inside the text of the manual): ${node.tag === 'pre' ? 'a line of code never wraps' : 'a table is as wide as its columns'}, and widens the page`, width);
    }
  }
  const problems = [...found].map(([text, at]) => `${text} — at ${at.length === widths.length ? 'every width read' : `${[...new Set(at)].join(', ')} px`}`);
  return { problems, texts: carriers.length, widths };
}

/**
 * How the CSS reads on an element of a page (elementsOf), at rest, at a width: the rules that set one
 * of `properties`, the cascade as the browser plays it (THE RULE, above, its last paragraph).
 * @param {string} css
 * @param {Set<string>} properties
 */
export function cascadeOf(css, properties) {
  const rules = cssRules(css).flatMap((r, order) =>
    r.selectors
      .filter((selector) => !USER_STATES.test(selector))
      .map((selector) => ({ selector, at: r.at, order, spec: specificity(selector), declarations: r.declarations.filter((d) => properties.has(d.property)) }))
      .filter((x) => x.declarations.length),
  );
  const matching = new Map();
  const rulesOf = (node) => {
    if (!matching.has(node)) {
      const path = pathOf(node);
      matching.set(node, rules.filter((r) => selectorMatches(r.selector, path, path.length - 1)));
    }
    return matching.get(node);
  };
  // The declaration the cascade gives one of `properties` on `node` at `width`, or null.
  const winner = (node, properties, width) => {
    let best = null;
    for (const r of rulesOf(node)) {
      if (!applies(r.at, width)) continue;
      r.declarations.forEach((d, k) => {
        if (!properties.includes(d.property)) return;
        const c = best ? higher(r.spec, best.spec) : 1;
        if (!best || c > 0 || (c === 0 && (r.order > best.order || (r.order === best.order && k > best.k)))) best = { ...d, spec: r.spec, order: r.order, k, selector: r.selector };
      });
    }
    return best;
  };
  // An inherited property: from the node up, the first that sets it; `initial` its initial value.
  const inherited = (node, properties, width) => {
    for (const n of [...pathOf(node)].reverse()) {
      const w = winner(n, properties, width);
      if (w && !WIDE.test(w.value)) return /^initial$/i.test(w.value) ? null : w;
    }
    return null;
  };
  const overflowX = (node, width) => {
    const w = winner(node, ['overflow', 'overflow-x'], width);
    if (!w || WIDE.test(w.value)) return 'visible';
    const [x] = w.property === 'overflow' ? w.value.split(/\s+/) : [w.value];
    return x.toLowerCase();
  };
  return { winner, inherited, overflowX, scrolls: (node, width) => /^(auto|scroll)$/.test(overflowX(node, width)) };
}

/** The problems of reflowCheck alone. */
export const reflowProblems = (html, css, product, where) => reflowCheck(html, css, product, where).problems;

/** The column tracks a grid declaration gives, as written (null when it gives none of its own). */
function columnsOf({ property, value }) {
  const v = value.trim();
  if (/^none$/i.test(v)) return null;
  if (property === 'grid-template-columns') return v;
  if (!v.includes('/')) return null;
  const columns = v.slice(v.lastIndexOf('/') + 1).trim();
  return /\bauto-flow\b/.test(columns) ? null : columns;
}

/** Whether every track of `columns` has a minimum that is no content's: a length, a percentage, minmax(<length>, …). */
export function fixedMinimum(columns) {
  const tracks = [];
  const expand = (text) => {
    for (const token of splitTop(text, ' ')) {
      if (/^\[.*\]$/.test(token)) continue;
      const repeat = token.match(/^repeat\((.*)\)$/i);
      if (repeat) {
        const [, ...rest] = splitTop(repeat[1], ',');
        expand(rest.join(','));
      } else tracks.push(token);
    }
  };
  expand(columns);
  const fixed = (t) => /^(0|[-+]?(\d+\.?\d*|\.\d+)(px|r?em|%|vw|vh|vmin|vmax|ch|ex|cm|mm|in|pt|pc))$/i.test(t) || (/^calc\(/i.test(t) && !/(auto|content|fr)/i.test(t));
  return (
    tracks.length > 0 &&
    tracks.every((t) => {
      const minmax = t.match(/^minmax\((.*)\)$/i);
      return fixed(minmax ? splitTop(minmax[1], ',')[0] : t);
    })
  );
}
