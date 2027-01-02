// SOURCE: zurp-astronomics-site — what the built styles of dist/ must hold: nothing tilted but the three chosen exceptions, nothing moving under the pointer but the footer's signature; every link opening a new tab marked ↗, no other
// AUTHOR: engineer
// DATE: 2026-10-21
// STATUS: active — ticket #117
//
// Pure checks, called by scripts/check-dist.mjs on the CSS and the pages of dist/ and tested by
// test/style.test.mjs. Each returns the list of its problems, empty when the build keeps the rules.
//
// THE RULES (ticket #117, the human's, 2026-10-21 — « on est punk mais on est rigoureux »):
//   - STRAIGHT: no rule tilts anything (a `rotate()`, `skew()` or `matrix()` transform, a `rotate`
//     property) other than the ones tilted on purpose, one gesture in one place each:
//     the « MEASURED » stamp of a product page (`.measured-stamp`, ticket #10: the
//     template's stamp, tilted as the human validated it), and its « SPECIMEN » stamp on test data
//     (`.specimen-stamp`, ticket #29: the same stamp, the same tilt); the measurement slip clipped
//     onto the poster on top of a product page (`.pinned-slip`, ticket #65: the slip is the page's
//     joke, filed askew on the drawing — the tilt the human validated with the layout « D · Mix » on
//     2026-12-05, 1.4° wide and 1.2° narrow). (The footer's signature, `.lowtech-panel`,
//     left the list with the sticker when the footer became the « Bureau of Measures » shell, ticket #6.);
//   - STILL UNDER THE POINTER: no `:hover` rule moves anything (transform, translate, rotate, scale).
//     A state is not a hover: the selected tab stays raised;
//   - ↗ FOR A NEW TAB: every link of a page opening a new tab (`target="_blank"`) shows
//     content/site.yml `product.newTabArrow`; no other link the site writes does. The text of a link
//     of a manual (`data-manual-text`) is its project's: an arrow in it promises nothing of the
//     site's, and the link opens as the others of the manual do.
//   - THE INSTALL COMMAND READS WHOLE (ticket #14): the block of a product page's install command
//     (`.install pre`, its <code> inside) wraps a command longer than itself — `white-space` keeping
//     its spaces and wrapping (pre-wrap, break-spaces), a long word (a URL) broken when it must
//     (`overflow-wrap: anywhere | break-word`, or `word-break: break-all`) — and never scrolls
//     (no `overflow` / `overflow-x` auto or scroll); nothing inside it forbids the wrap (`nowrap`,
//     `pre`). Wrapping is the browser's: the command's text, which scripts/lib/check-page.mjs
//     compares to the sheet's, holds no character more. AND IT COPIES ALONE (ticket #197): the prompt
//     before it is drawn by the CSS from its attribute (`.prompt::before`, `content: attr(data-prompt)`),
//     never a text of the page: no browser selects nor copies generated content, Safari included, which
//     knows `user-select` by its prefix only. The prompt keeps its look: its colour (--mustard) and that
//     content are all its rules give it, its size and its place the line's; and nothing keeps the command
//     itself from being selected. The line's text is scripts/lib/check-page.mjs's (installCopyProblems).
//   - THE TOP OF A PRODUCT PAGE (topStyleProblems, ticket #65): the head of the file is centred
//     (`.head`: a column of flex, its items centred, its text centred; `.cartouche` and `.licences`
//     rows centred), the rule between the board and the head is a brown line
//     (`.page-rule`: a top border of 1.5 px at least, solid, --brown), and the poster lies bare
//     (`.mount`, ticket #105, the human's decision of 2026-12-08: the frame is gone — bareProblems,
//     below). A value read on the rules naming exactly the selector (scope aside): every value it is
//     given, under any media query, is the expected one — no width un-centres the head. And no rule
//     names a class of TOP_GONE, under any media query or state: the button « Full file ↗ » of the
//     head (`.file-repo`) is gone, its link in the reference of each block's band (ticket #115); the
//     label of the product's name in the band of the filing tabs (`.file-band-name`) is gone, the
//     sheet's band says the name (ticket #109) — a rule left for an element the page no longer has.
//   - BARE (bareProblems, ticket #105): an element laid bare — the poster's place on a product page
//     (`.mount`), the certificate's clipboard on the home page (`.clipboard`, scripts/lib/check-home.mjs)
//     — draws nothing around what it holds: no rule naming exactly its selector (scope aside), under
//     any media query, gives it a ground (a `background`, `background-color` or `background-image`
//     other than none or transparent), a ring (a `box-shadow` other than none), a padding (a side
//     other than 0), a border or an outline (other than none or 0; `border-radius` is free), and no
//     rule draws on its `::before` or `::after` (the rivets of the frame). Nor on the image it holds
//     (the poster, `.poster`; the certificate, `.certificate`): no rule whose subject is the image —
//     its class, or an `img` or a `picture` inside the bare element — gives it a ground, a ring, a
//     padding, a border nor an outline either, under any media query or state but focus (a focus
//     ring is the button's, the certificate's `.certificate-open`, never a frame); a rule naming a
//     class of elsewhere (the certificate of the enlarged view, `.certificate-view`,
//     `.certificate-full`) is that other image's.
//   - THE ROW OF THE FILING TABS (fileTabsRowProblems, ticket #81, the human's choice of 2026-12-07:
//     one row that scrolls, never wrapping): the row (`.file-tabs`) is a row of flex that never wraps
//     (no `flex-wrap` nor `flex-flow` wrap, under any media query) and scrolls across by itself
//     (`overflow-x` or `overflow` auto or scroll, and no rule giving it visible, hidden or clip); it
//     is centred while it holds by the auto margins of its first and last tab (`.file-tab:first-child`
//     margin-left, `.file-tab:last-child` margin-right, auto) and never by a `justify-content` that
//     would leave its first tabs out of reach once it scrolls (center, space-around, space-evenly,
//     end, right, flex-end, unless `safe`); a tab (`.file-tab`) never breaks inside (`white-space:
//     nowrap`) nor shrinks (`flex: none`, or a `flex-shrink` of 0). Read on the rules naming exactly
//     the selector (scope aside), under any media query.
//   - THE ROOM ON THE LEFT OF THE ROW (fileBandReserveProblems, ticket #109: the label of the
//     product's name is gone, the tabs stay where they were; then ticket #189: the room gives way): the
//     row is centred in the band less a room left empty on its left, R, an element of its own before it
//     (`.file-room`), a length in px of the CSS, never a text's width — RESERVE.min to RESERVE.max px
//     from RESERVE.wideFrom px, none under RESERVE.narrowUnder px, never growing as the screen narrows
//     — AT MOST: once the tabs do not hold beside it, it gives them what they lack, down to nothing,
//     and the row scrolls only when they do not hold in the whole band. Computed at every width from
//     320 to 1920 px.
//   - THE « FILE STATUS » TABLE HOLDS IN ITS FRAME (fileTableProblems): its frame (`.table-wrap`, the
//     table's parent) scrolls across by itself (`overflow-x: auto` or `scroll`), and the table's box
//     holds in it, top to bottom: no rule that reaches the table gives it a negative vertical margin
//     or, its borders separate, a vertical border-spacing — the row of its header cells, of no height
//     of its own, takes one spacing more, which a negative margin does not take back: the frame then
//     scrolled down 10 px and clipped the table's top (the linbench audit of 0a53c90, observation A4);
//     and no rule gives its header cells a vertical padding, border or height. A rule reaches an
//     element of the table when its last compound matches it — its tag, its classes, its attributes
//     (Astro's scope among them: another component's `table` rule does not reach it) —, under any
//     media query.
// The CSS is read as Astro writes it (dist/_astro/*.css, the <style> of each page, minified, the
// scope attribute on each selector): the exceptions are found by their class, the one thing the
// styles name them by.

import { elementsWith } from './check-page.mjs';

/**
 * The one width the site goes from its narrow version to its wide one at, px (the human's, 2027-01-02,
 * ticket #246): a window this wide has the wide version of every element, one under it the narrow one of
 * every element. The other step, 1024 px, is the wide screens' alone. test/style.test.mjs holds src/ to the two.
 */
export const WIDE_FROM = 860;

/** The classes allowed to tilt, and those allowed to move under the pointer (none). */
export const TILTED = ['measured-stamp', 'specimen-stamp', 'pinned-slip'];
export const MOVING_ON_HOVER = [];

const MOVES = new Set(['transform', 'translate', 'rotate', 'scale']);

/** `text` split on `sep` outside of quotes, parentheses and brackets. */
export function splitTop(text, sep) {
  const out = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === sep && depth === 0) {
      out.push(text.slice(start, i));
      start = i + 1;
    }
  }
  out.push(text.slice(start));
  return out.map((s) => s.trim()).filter(Boolean);
}

/** Offset of the `}` closing the block opened at `open` (a `{`), quotes and comments-free text. */
export function closing(css, open) {
  let depth = 0;
  let quote = null;
  for (let i = open; i < css.length; i++) {
    const c = css[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return i;
  }
  return css.length;
}

/**
 * The style rules of a stylesheet: each with its selectors and its declarations, through the
 * conditional at-rules (@media, @supports, @layer, @container); @keyframes and @font-face are not
 * rules of an element and are left out.
 * Each rule carries `at`, the preludes of the at-rules it sits in, outermost first (empty at the top).
 * @param {string} css
 * @param {string[]} [at] the at-rules around `css` (the recursion's)
 * @returns {Array<{ selectors: string[], declarations: Array<{ property: string, value: string }>, at: string[] }>}
 */
export function cssRules(css, at = []) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [];
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i);
    if (open < 0) break;
    // A statement at-rule (@import …;) before the block belongs to nothing.
    const prelude = text.slice(i, open).split(';').pop().trim();
    const end = closing(text, open);
    const body = text.slice(open + 1, end);
    if (prelude.startsWith('@')) {
      if (/^@(media|supports|layer|container|scope|document)\b/i.test(prelude)) rules.push(...cssRules(body, [...at, prelude]));
    } else {
      const declarations = splitTop(body, ';')
        .map((d) => d.match(/^([-\w]+)\s*:\s*([\s\S]*)$/))
        .filter(Boolean)
        .map(([, property, value]) => ({ property: property.toLowerCase(), value: value.replace(/\s*!important\s*$/i, '').trim() }));
      rules.push({ selectors: splitTop(prelude, ','), declarations, at });
    }
    i = end + 1;
  }
  return rules;
}

const hasClass = (selector, names) => names.some((n) => new RegExp(`\\.${n}(?![-\\w])`).test(selector));

/** A non-zero angle in a CSS value (`rotate(0)`, `rotate(0deg)` are straight). */
export const tilts = (value) =>
  [...value.matchAll(/\b(rotate[xyz]?|rotate3d|skew[xy]?|matrix(?:3d)?)\(([^)]*)\)/gi)].some(([, fn, args]) => {
    if (/^matrix/i.test(fn)) {
      const n = args.split(',').map(Number);
      return n.length >= 4 && (n[1] !== 0 || n[2] !== 0);
    }
    const angle = /^rotate3d$/i.test(fn) ? args.split(',').pop() : args;
    return angle.split(',').some((a) => parseFloat(a) !== 0);
  });

/** A declaration that moves its element (any transform, translate, rotate or scale but `none`). */
const moves = ({ property, value }) => MOVES.has(property) && !/^(none|initial|unset|inherit|revert)$/i.test(value);

/**
 * The problems of a stylesheet of dist/.
 * @param {string} css
 * @param {string} where its file, for the messages
 * @returns {string[]}
 */
export function styleProblems(css, where) {
  const problems = [];
  for (const { selectors, declarations } of cssRules(css)) {
    for (const d of declarations) {
      const tilted = (d.property === 'transform' && tilts(d.value)) || (d.property === 'rotate' && tilts(`rotate(${d.value.split(/\s+/).pop()})`));
      for (const s of selectors) {
        if (tilted && !hasClass(s, TILTED)) problems.push(`${where}: \`${s}\` tilts (${d.property}: ${d.value}) — only ${TILTED.map((c) => `.${c}`).join(', ')} may`);
        if (/:hover\b/.test(s) && moves(d) && !hasClass(s, MOVING_ON_HOVER)) {
          problems.push(`${where}: \`${s}\` moves under the pointer (${d.property}: ${d.value}) — ${MOVING_ON_HOVER.length ? `only ${MOVING_ON_HOVER.map((c) => `.${c}`).join(', ')} may` : 'nothing may'}`);
        }
      }
    }
  }
  return problems;
}

/** The block of the install command, and the elements inside it that hold the command. */
export const INSTALL_COMMAND = '.install pre';
const INSIDE_INSTALL = ['.install code', '.install pre code'];
/** The prompt before the command, what each of its rules gives it, and nothing else. */
export const INSTALL_PROMPT = Object.freeze({
  '.prompt': { color: /^var\(--mustard\)$/ },
  '.prompt::before': { content: /^attr\(data-prompt\)$/ },
});

/** A selector as written in the sources: Astro's scope attribute and :where() dropped. */
const unscoped = (selector) =>
  selector
    .replace(/\[data-astro-cid-[\w-]+\]/g, '')
    .replace(/:where\(\.astro-[\w-]+\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * The problems of the install command's block in the CSS a product page is served with: it wraps a
 * long command and never scrolls, its prompt is drawn and not a text (THE INSTALL COMMAND READS WHOLE,
 * above).
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function installCommandStyleProblems(css, where) {
  const problems = [];
  // The last value each property takes on the block, in the order of the rules.
  const block = {};
  let found = false;
  const drawn = new Set();
  for (const { selectors, declarations, at } of cssRules(css)) {
    const bare = selectors.map(unscoped);
    // The prompt: its colour, its content, by a rule outside any at-rule; nothing else, anywhere.
    for (const s of bare.filter((x) => /\.prompt(?![-\w])/.test(x))) {
      const name = s.replace(/(^|[^:]):before$/, '$1::before');
      for (const { property, value } of declarations) {
        if (!INSTALL_PROMPT[name]?.[property]?.test(value)) problems.push(`${where}: the prompt of the install command (\`${name}\`) is given ${property}: ${value}, expected its colour (\`.prompt\`, var(--mustard)) and its content (\`.prompt::before\`, attr(data-prompt)) only`);
        else if (!at.length) drawn.add(`${name} ${property}`);
      }
    }
    const onBlock = bare.includes(INSTALL_COMMAND);
    const inside = bare.some((s) => INSIDE_INSTALL.includes(s));
    if (!onBlock && !inside) continue;
    found ||= onBlock;
    for (const { property, value } of declarations) {
      if (onBlock) block[property] = value;
      const what = onBlock ? `\`${INSTALL_COMMAND}\`` : `the command inside \`${INSTALL_COMMAND}\``;
      if (/^overflow(-x)?$/.test(property) && /\b(auto|scroll)\b/.test(value)) problems.push(`${where}: ${what} scrolls (${property}: ${value}), a long install command must wrap`);
      if ((property === 'white-space' && /^(pre|nowrap)$/.test(value)) || (/^text-wrap(-mode)?$/.test(property) && value === 'nowrap')) {
        problems.push(`${where}: ${what} does not wrap (${property}: ${value}), a long install command must`);
      }
      if (/^(-webkit-)?user-select$/.test(property) && value === 'none') problems.push(`${where}: ${what} cannot be selected (${property}: ${value}), the install command must be copied`);
    }
  }
  if (!found) return [`${where}: no rule styles the install command's block (\`${INSTALL_COMMAND}\`)`];
  if (!/^(pre-wrap|break-spaces)$/.test(block['white-space'] ?? '')) {
    problems.push(`${where}: \`${INSTALL_COMMAND}\` has white-space ${JSON.stringify(block['white-space'] ?? null)}, expected pre-wrap or break-spaces (the command's spaces kept, a long line wrapped)`);
  }
  const breaks = /^(anywhere|break-word)$/.test(block['overflow-wrap'] ?? block['word-wrap'] ?? '') || block['word-break'] === 'break-all';
  if (!breaks) problems.push(`${where}: \`${INSTALL_COMMAND}\` does not break a long word (overflow-wrap: anywhere or break-word, or word-break: break-all): a URL in the command would overflow`);
  for (const [name, given] of Object.entries(INSTALL_PROMPT)) {
    for (const property of Object.keys(given)) if (!drawn.has(`${name} ${property}`)) problems.push(`${where}: no rule gives the prompt of the install command its ${property} (\`${name}\`): it is not drawn as it must`);
  }
  return problems;
}

// --- The top of a product page (ticket #65) -------------------------------------------------------

/**
 * What the top of a product page must be given, by selector (THE TOP OF A PRODUCT PAGE, above): each
 * property its accepted values; `rule` and `mount` are read apart.
 */
export const TOP_CENTRED = Object.freeze({
  '.head': { display: /^flex$/, 'flex-direction': /^column$/, 'align-items': /^center$/, 'text-align': /^center$/ },
  '.cartouche': { 'justify-content': /^center$/ },
  '.licences': { 'justify-content': /^center$/ },
});
export const TOP_RULE = '.page-rule';
export const TOP_MOUNT = '.mount';
/** The poster in its place (src/pages/[slug]/index.astro): bare too (BARE, above). */
export const TOP_POSTER = Object.freeze({ cls: 'poster' });
/** The classes of the top of a product page that are gone, each with why: no rule names them (tickets #109, #115). */
export const TOP_GONE = Object.freeze({
  '.file-repo': 'the button « Full file ↗ » of the head is gone: the repository link is in the reference of each block\'s band (ticket #115)',
  '.file-band-name': 'the label of the product\'s name in the band of the filing tabs is gone: the sheet\'s band says the name, its room is the row\'s reserve (ticket #109)',
});
const BROWN = /^(var\(--brown\)|#4a2e1b)$/i;

/** The properties that draw around an element, and the values that draw nothing (BARE, above). */
const DRAWS = [
  [/^background(-color|-image)?$/, /^(none|transparent)$/],
  [/^box-shadow$/, /^none$/],
  [/^padding(-(top|right|bottom|left|block|inline|block-start|block-end|inline-start|inline-end))?$/, /^(0(px)?\s*)+$/],
  [/^(border|outline)(-(?!radius$|(top|bottom)-(left|right)-radius$|(start|end)-(start|end)-radius$)[-a-z]+)?$/, /^(none|0(px)?|0(px)? none|none 0(px)?|hidden)$/],
];

/**
 * The problems of an element laid bare (BARE, above): a ground, a ring, a padding, a border or an
 * outline given on the rules naming exactly `selector`, or anything drawn on its ::before or ::after;
 * with `image`, the same given on the image it holds.
 * @param {string} css the stylesheets the page is served with, and its own styles
 * @param {string} selector the element's selector, as the source writes it (`.mount`), a class
 * @param {string} where the page, for the messages
 * @param {string} what the element, for the messages
 * @param {{ cls: string, elsewhere?: string[] } | null} [image] the image it holds: its class
 *   (`poster`), and the classes that say a rule is another image's (`certificate-view`)
 * @returns {string[]}
 */
export function bareProblems(css, selector, where, what, image = null) {
  const problems = [];
  const draw = (declarations, on, who = what) => {
    for (const { property, value } of declarations) {
      const draws = DRAWS.find(([p]) => p.test(property));
      if (draws && !draws[1].test(value.trim().toLowerCase())) problems.push(`${where}: ${who} is given ${property}: ${value} (${on}): expected it bare, no ground, ring, padding, border nor outline`);
    }
  };
  for (const { selectors, declarations, at } of cssRules(css)) {
    const named = selectors.map(unscoped);
    const rule = (s) => `\`${s}\`${at.length ? ` (${at.join(' ')})` : ''}`;
    for (const s of named) {
      if (s === `${selector}::before` || s === `${selector}::after` || s === `${selector}:before` || s === `${selector}:after`) {
        problems.push(`${where}: ${what} draws on its ${s.slice(selector.length)} (${rule(s)}): expected nothing around it, no rivet`);
      }
    }
    if (named.includes(selector)) draw(declarations, rule(selector));
    if (!image) continue;
    const onImage = named.find((s) => isImageOf(s, selector, image));
    if (onImage) draw(declarations, rule(onImage), `the image in ${what}`);
  }
  return problems;
}

/** A compound names a class itself (never inside a functional pseudo-class: `:not()`, `:has()`, `:is()`…). */
const namesClass = (compound, cls) => new RegExp(`\\.${cls}(?![-\\w])`).test(compound.replace(/:[\w-]+\((?:[^()]|\([^()]*\))*\)/g, ''));

/**
 * Whether a selector's subject is the image `image` holds inside the bare element `selector` (BARE,
 * above): the image's class, or an `img` or a `picture` with the bare element among its ancestors —
 * not a pseudo-element, not a state of focus, not a rule naming a class of `image.elsewhere`.
 */
function isImageOf(s, selector, image) {
  if (/:focus/.test(s)) return false;
  // Its compounds, each with the combinator before it (' ' a descendant, '>' a child, '+' '~' a sibling).
  const tokens = splitTop(s.replace(/\s*([>+~])\s*/g, ' $1 '), ' ');
  const compounds = [];
  let comb = null;
  for (const t of tokens) {
    if (/^[>+~]$/.test(t)) comb = t;
    else {
      compounds.push({ compound: t, comb: comb ?? ' ' });
      comb = null;
    }
  }
  const subjectOf = compounds[compounds.length - 1];
  if (!subjectOf || /::?(before|after|marker|placeholder|selection|backdrop|first-line|first-letter)\b/i.test(subjectOf.compound)) return false;
  if ((image.elsewhere ?? []).some((cls) => compounds.some((c) => namesClass(c.compound, cls)))) return false;
  if (namesClass(subjectOf.compound, image.cls)) return true;
  if (!/^(img|picture)(?![-\w])/i.test(subjectOf.compound)) return false;
  // Its ancestors: a compound before a descendant's or a child's combinator is one (of the subject's
  // ancestors or siblings, so the subject's); before a sibling's, it is a sibling.
  const bare = selector.replace(/^\./, '');
  for (let i = compounds.length - 1; i > 0; i -= 1) if ((compounds[i].comb === ' ' || compounds[i].comb === '>') && namesClass(compounds[i - 1].compound, bare)) return true;
  return false;
}

/**
 * The problems of the top of a product page in the CSS it is served with: the head centred, the
 * brown rule, the poster bare.
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function topStyleProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  // Every declaration of the rules naming exactly `selector`, in their order, with their at-rules.
  const given = (selector) => rules.flatMap((r) => (r.selectors.map(unscoped).includes(selector) ? r.declarations.map((d) => ({ ...d, at: r.at })) : []));
  const said = (d) => `${d.property}: ${d.value}${d.at.length ? ` (${d.at.join(' ')})` : ''}`;
  for (const [selector, want] of Object.entries(TOP_CENTRED)) {
    const declared = given(selector);
    for (const [property, value] of Object.entries(want)) {
      const set = declared.filter((d) => d.property === property);
      if (!set.length) problems.push(`${where}: \`${selector}\` has no ${property}, expected ${value.source.replace(/[\^$]/g, '')} (the head of the file is centred)`);
      for (const d of set) if (!value.test(d.value)) problems.push(`${where}: \`${selector}\` is given ${said(d)}, expected ${value.source.replace(/[\^$]/g, '')} (the head of the file is centred)`);
    }
  }
  // The rule: a solid brown top border, 1.5 px at least.
  const rule = given(TOP_RULE).filter((d) => /^border-(top|block-start)$/.test(d.property));
  const line = (d) => {
    const parts = splitTop(d.value, ' ');
    const width = parts.map(lengthPx).find((n) => n !== null);
    return width !== null && width !== undefined && width >= 1.5 && parts.includes('solid') && parts.some((t) => BROWN.test(t));
  };
  if (!rule.length) problems.push(`${where}: \`${TOP_RULE}\` draws no line (border-top), expected a brown rule between the board and the head`);
  for (const d of rule) if (!line(d)) problems.push(`${where}: \`${TOP_RULE}\` is given ${said(d)}, expected a solid line of 1.5 px at least in --brown`);
  // The poster, bare: no frame around it (ticket #105).
  problems.push(...bareProblems(css, TOP_MOUNT, where, `the poster's place (\`${TOP_MOUNT}\`)`, TOP_POSTER));
  // What left the top of the page (tickets #109, #115): no rule names it, in any state.
  for (const [cls, why] of Object.entries(TOP_GONE)) {
    const naming = rules.flatMap((r) => r.selectors.map(unscoped)).filter((sel) => new RegExp(`${cls.replace('.', '\\.')}(?![-\\w])`).test(sel));
    if (naming.length) problems.push(`${where}: ${naming.map((sel) => `\`${sel}\``).join(', ')} still styled: ${why}`);
  }
  return problems;
}

/** The CSS a page carries itself: its <style> elements and its style="" attributes. */
export function inlineStyles(html) {
  const blocks = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  const attrs = [...html.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*?\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map((m) => `[style]{${m[2] ?? m[3]}}`);
  return [...blocks, ...attrs].join('\n');
}

/**
 * The problems of the links of a page that open a new tab: each shows `arrow`, no other link does —
 * but in a text of the manual, where the words of a link are its project's.
 * @param {string} html
 * @param {string} where the page, for the messages
 * @param {string} arrow content/site.yml `product.newTabArrow`
 * @returns {string[]}
 */
export function newTabProblems(html, where, arrow) {
  const problems = [];
  const manual = elementsWith(html, 'data-manual-text').map((el) => [el.at, html.indexOf('>', el.at) + 1 + el.inner.length]);
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const blank = /\btarget\s*=\s*["']?_blank\b/i.test(m[1]);
    const shows = m[2].replace(/<[^>]*>/g, '').includes(arrow);
    const href = (m[1].match(/\bhref\s*=\s*"([^"]*)"/i) ?? [])[1] ?? '';
    if (blank && !shows) problems.push(`${where}: the link to ${JSON.stringify(href)} opens a new tab without ${arrow}`);
    const written = manual.some(([from, to]) => from < m.index && m.index < to);
    if (!blank && shows && !written) problems.push(`${where}: the link to ${JSON.stringify(href)} shows ${arrow}, it does not open a new tab`);
    if (blank && !/\brel\s*=\s*["'][^"']*\bnoopener\b/i.test(m[1])) problems.push(`${where}: the link to ${JSON.stringify(href)} opens a new tab without rel="noopener"`);
  }
  return problems;
}

// --- The « File status » table in its frame -----------------------------------------------------------

/** The opening tags of `html`: each { tag, attrs (names lower-cased → values), classes, at, end }. */
function openTags(html) {
  return [...html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)].map((m) => {
    const attrs = Object.fromEntries([...m[2].matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)].map((a) => [a[1].toLowerCase(), a[2] ?? a[3] ?? a[4] ?? '']));
    return { tag: m[1].toLowerCase(), attrs, classes: (attrs.class ?? '').split(/\s+/).filter(Boolean), at: m.index, end: m.index + m[0].length };
  });
}

/** The offset of the `</tag>` closing the element opened by `open` (a tag of openTags). */
function closeOf(html, open) {
  const re = new RegExp(`<(/?)${open.tag}\\b[^>]*>`, 'gi');
  re.lastIndex = open.end;
  let depth = 1;
  for (let m; (m = re.exec(html)); ) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return m.index;
  }
  return html.length;
}

/**
 * Whether the last compound of a selector can match the element { tag, classes, attrs }: its tag,
 * its classes and its attributes the element's (`:where(.x)` read as `.x`, other pseudo-classes
 * passed); a pseudo-element is not the element.
 */
function subjectMatches(selector, el) {
  const compound = selector.trim().split(/\s*[>+~]\s*|\s+/).pop() ?? '';
  if (/::|:(before|after|marker|placeholder|first-line|first-letter)\b/i.test(compound)) return false;
  const c = compound.replace(/:where\(([^()]*)\)/g, '$1').replace(/:[-\w]+(\([^()]*\))?/g, '');
  if (/#/.test(c)) return false;
  const tag = c.match(/^[a-z][a-z0-9-]*/i)?.[0];
  if (tag && tag.toLowerCase() !== el.tag) return false;
  const classes = [...c.matchAll(/\.([-\w]+)/g)].map((m) => m[1]);
  const attrs = [...c.matchAll(/\[\s*([-\w]+)\s*(?:[~|^$*]?=[^\]]*)?\]/g)].map((m) => m[1].toLowerCase());
  if (!tag && !classes.length && !attrs.length && !c.startsWith('*')) return false;
  return classes.every((k) => el.classes.includes(k)) && attrs.every((a) => a in el.attrs);
}

/** A length in px of a value (`0`, `-10px`, `.5rem` at 16 px), or null. */
function lengthPx(token) {
  const m = token.trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+))(px|rem|em)?$/i);
  if (!m || (!m[2] && parseFloat(m[1]) !== 0)) return null;
  return parseFloat(m[1]) * (/r?em/i.test(m[2] ?? '') ? 16 : 1);
}

/** The top and bottom of a box property's declaration (`margin`, `padding`, `margin-block`, `margin-top`…), as written. */
function verticalSides(property, value, box) {
  const v = splitTop(value, ' ');
  if (property === box) return [v[0], v[2] ?? v[0]];
  if (property === `${box}-block`) return [v[0], v[1] ?? v[0]];
  if (property === `${box}-top` || property === `${box}-block-start`) return [v[0], null];
  if (property === `${box}-bottom` || property === `${box}-block-end`) return [null, v[0]];
  return [null, null];
}

/**
 * The problems of the « File status » table of a product page in the CSS it is served with (THE
 * « FILE STATUS » TABLE HOLDS IN ITS FRAME, above). A page without one has none.
 * @param {string} html the page
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function fileTableProblems(html, css, where) {
  const all = openTags(html);
  const section = all.find((t) => t.tag === 'section' && 'data-file-status' in t.attrs);
  if (!section) return [];
  const sectionEnd = closeOf(html, section);
  const inside = all.filter((t) => t.at > section.at && t.at < sectionEnd);
  const table = inside.find((t) => t.tag === 'table');
  if (!table) return [`${where}: the « File status » section holds no <table>`];
  const problems = [];
  const tableEnd = closeOf(html, table);
  const heads = inside.filter((t) => t.tag === 'th' && t.at > table.at && t.at < tableEnd);
  const wrap = inside.filter((t) => t.at < table.at && closeOf(html, t) > tableEnd).pop();
  const rules = cssRules(css);
  const on = (el) => rules.flatMap((r) => (r.selectors.some((s) => subjectMatches(s, el)) ? r.declarations.map((d) => ({ ...d, selector: r.selectors.join(','), at: r.at })) : []));
  const said = (d) => `\`${d.selector}\`${d.at.length ? ` (${d.at.join(' ')})` : ''}`;

  // The frame: the table's parent, scrolling across by itself.
  if (!wrap || !wrap.classes.includes('table-wrap')) problems.push(`${where}: the « File status » table is not in its frame (an element of class table-wrap around it)`);
  else {
    const overflow = on(wrap).filter((d) => d.property === 'overflow-x' || d.property === 'overflow').map((d) => splitTop(d.value, ' ')[0]).pop();
    if (!/^(auto|scroll)$/.test(overflow ?? '')) problems.push(`${where}: the frame of the « File status » table (\`.table-wrap\`) has overflow-x ${JSON.stringify(overflow ?? null)}, expected auto: a table wider than a narrow screen scrolls in its frame, the page does not`);
  }

  // The table: no negative vertical margin; its borders separate, no vertical spacing.
  const declared = on(table);
  for (const d of declared) {
    const [top, bottom] = verticalSides(d.property, d.value, 'margin');
    for (const [side, v] of [['top', top], ['bottom', bottom]]) {
      if (v === null) continue;
      const n = lengthPx(v);
      if (n === null && !/^(auto|initial|unset|inherit|revert)$/i.test(v)) problems.push(`${where}: ${said(d)} gives the « File status » table the margin-${side} ${v}, which cannot be read: whether it holds in its frame cannot be checked`);
      else if (n !== null && n < 0) problems.push(`${where}: ${said(d)} gives the « File status » table a negative margin-${side} (${d.property}: ${d.value}): the table stands out of its frame, which scrolls down and clips it`);
    }
  }
  const collapse = declared.filter((d) => d.property === 'border-collapse').pop()?.value === 'collapse';
  if (!collapse) {
    for (const d of declared.filter((x) => x.property === 'border-spacing')) {
      const v = splitTop(d.value, ' ');
      const vertical = lengthPx(v[1] ?? v[0]);
      if (vertical !== 0) problems.push(`${where}: ${said(d)} spaces the rows of the « File status » table vertically (border-spacing: ${d.value}): the row of its header cells, of no height, takes one spacing more — space its entries by their cells' padding`);
    }
  }

  // Its header cells: no height of their own.
  const seen = new Set();
  for (const th of heads) {
    for (const d of on(th)) {
      const key = `${d.selector}|${d.property}|${d.value}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const sides = d.property.startsWith('padding') ? verticalSides(d.property, d.value, 'padding') : [null, null];
      const border = /^border(-top|-bottom|-block(-start|-end)?)?(-width)?$/.test(d.property) && !/^(0|none|0px|hidden)(\s|$)/.test(d.value.trim()) ? [d.value] : [];
      const height = /^(min-)?height$/.test(d.property) && !/^(0|0px|auto)$/.test(d.value.trim()) ? [d.value] : [];
      const padded = sides.filter((v) => v !== null && lengthPx(v) !== 0);
      if (padded.length || border.length || height.length) problems.push(`${where}: ${said(d)} gives the header cells of the « File status » table a height (${d.property}: ${d.value}): their row is for a screen reader only, and takes no room`);
    }
  }
  return problems;
}

// --- The row of the filing tabs (ticket #81) ------------------------------------------------------

/** The row of the filing tabs, a tab, and the tabs that centre the row by their auto margins. */
export const TABS_ROW = '.file-tabs';
export const TAB = '.file-tab';
export const ROW_ENDS = Object.freeze({ '.file-tab:first-child': ['margin-left', 'margin-inline-start'], '.file-tab:last-child': ['margin-right', 'margin-inline-end'] });

/**
 * The problems of the row of the filing tabs in the CSS a product page is served with (THE ROW OF THE
 * FILING TABS, above): one row, scrolling across, centred while it holds, its tabs whole.
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function fileTabsRowProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  const given = (selector) => rules.flatMap((r) => (r.selectors.map(unscoped).includes(selector) ? r.declarations.map((d) => ({ ...d, at: r.at })) : []));
  const said = (d) => `${d.property}: ${d.value}${d.at.length ? ` (${d.at.join(' ')})` : ''}`;
  const row = given(TABS_ROW);
  if (!row.length) return [`${where}: no rule styles the row of the filing tabs (\`${TABS_ROW}\`)`];
  const top = (property) => row.filter((d) => !d.at.length && d.property === property).pop()?.value ?? null;
  if (top('display') !== 'flex') problems.push(`${where}: \`${TABS_ROW}\` has display ${JSON.stringify(top('display'))}, expected flex: one row of tabs`);
  for (const d of row) {
    if ((d.property === 'flex-wrap' || d.property === 'flex-flow') && /\bwrap(-reverse)?\b/.test(d.value)) problems.push(`${where}: \`${TABS_ROW}\` is given ${said(d)}: the row of the filing tabs never wraps, it scrolls`);
    if (/^overflow(-x)?$/.test(d.property) && !/\b(auto|scroll)\b/.test(splitTop(d.value, ' ')[0])) problems.push(`${where}: \`${TABS_ROW}\` is given ${said(d)}: the row of the filing tabs scrolls across by itself`);
    if (d.property === 'justify-content' && /\b(center|space-around|space-evenly|end|flex-end|right)\b/.test(d.value) && !/\bsafe\b/.test(d.value)) {
      problems.push(`${where}: \`${TABS_ROW}\` is given ${said(d)}: once the row scrolls, its first tabs lie out of reach — the auto margins of its first and last tab centre it`);
    }
  }
  const scrolls = row.filter((d) => !d.at.length && /^overflow(-x)?$/.test(d.property)).pop();
  if (!scrolls || !/\b(auto|scroll)\b/.test(splitTop(scrolls.value, ' ')[0])) problems.push(`${where}: \`${TABS_ROW}\` has overflow-x ${JSON.stringify(scrolls?.value ?? null)}, expected auto or scroll: a row that does not hold scrolls across inside the band`);
  for (const [selector, properties] of Object.entries(ROW_ENDS)) {
    const margins = given(selector).filter((d) => properties.includes(d.property));
    if (!margins.length || margins.some((d) => d.value !== 'auto')) problems.push(`${where}: \`${selector}\` has ${margins.length ? margins.map(said).join(', ') : `no ${properties[0]}`}, expected auto: the row centred while it holds`);
  }
  const tab = given(TAB);
  const value = (property) => tab.filter((d) => !d.at.length && d.property === property).pop()?.value ?? null;
  if (value('white-space') !== 'nowrap') problems.push(`${where}: \`${TAB}\` has white-space ${JSON.stringify(value('white-space'))}, expected nowrap: a tab never breaks inside`);
  const flex = value('flex');
  const shrink = value('flex-shrink') ?? (flex === 'none' ? '0' : flex ? (splitTop(flex, ' ')[1] ?? (/^\d/.test(flex) ? '1' : null)) : null);
  if (shrink !== '0') problems.push(`${where}: \`${TAB}\` has flex ${JSON.stringify(flex)}${value('flex-shrink') ? `, flex-shrink ${value('flex-shrink')}` : ''}: a tab shrinks, expected flex: none (the row scrolls instead)`);
  for (const d of tab) if (d.at.length && (d.property === 'white-space' || /^flex(-shrink)?$/.test(d.property))) problems.push(`${where}: \`${TAB}\` is given ${said(d)}: a tab is whole at every width`);
  return problems;
}

// --- The reserve on the left of the row of the filing tabs (ticket #109) ----------------------------

/** The band of the filing tabs (src/pages/[slug]/index.astro). */
export const TABS_BAND = '.file-band';
/** The room on the left of the row, an empty element of the band before it (ticket #189). */
export const TABS_ROOM = '.file-room';
/**
 * The room left empty on the left of the row at most, R (ticket #109: the label of the product's name
 * is gone, the tabs stay where the human liked them, the label's place for zurp-o-matic; ticket #189:
 * the tabs take of it what they need): between `min` and `max` px from `wideFrom` px; none under
 * `narrowUnder` px, where the row needs the whole band; between the two free, but never growing as the
 * screen narrows.
 */
export const RESERVE = Object.freeze({ wideFrom: 1024, min: 180, max: 220, narrowUnder: WIDE_FROM });

/**
 * Whether a window `width` px wide and `height` px high meets one condition of a media query, on its
 * width or on its height, in px: `min-`, `max-`, or the range syntax the minifier writes
 * (`(width<=859.98px)`, `(860px<=width<1024px)`, `(height>=480px)`). Null when it is not such a
 * condition. With no height given (null), a condition on the height is not met: it is not every window
 * of that width that meets it.
 */
export function windowMeets(condition, width, height = null) {
  const f = String(condition).toLowerCase().replace(/\s+/g, '').match(/^\((?:(min|max)-(width|height):([\d.]+)px|(width|height)(<=|>=|<|>)([\d.]+)px|([\d.]+)px(<=|<)(width|height)(<=|<)([\d.]+)px)\)$/);
  if (!f) return null;
  const v = (f[2] ?? f[4] ?? f[9]) === 'width' ? width : height;
  if (v === null) return false;
  if (f[1]) return f[1] === 'min' ? v >= Number(f[3]) : v <= Number(f[3]);
  if (f[4]) {
    const n = Number(f[6]);
    return { '<=': v <= n, '>=': v >= n, '<': v < n, '>': v > n }[f[5]];
  }
  const [lo, hi] = [Number(f[7]), Number(f[11])];
  return (f[8] === '<' ? v > lo : v >= lo) && (f[10] === '<' ? v < hi : v <= hi);
}

/**
 * Whether a window `width` px wide — and `height` px high, when it is given — meets an at-rule's
 * prelude: @media by its width and its height (windowMeets), any other feature never; every other
 * at-rule always.
 */
export function meetsAt(prelude, width, height = null) {
  const p = prelude.trim().toLowerCase();
  if (!p.startsWith('@media')) return true;
  return p
    .replace(/^@media\s*/, '')
    .split(',')
    .some((query) => query.split(/\s+and\s+/).every((part, i) => (i === 0 && /^(only\s+)?(screen|all)$/.test(part.trim())) || windowMeets(part, width, height) === true));
}

/**
 * The heights of a window, px, the media queries of `preludes` tell apart (a container's height is not the window's): the lowest whole one of each run
 * of heights they do not — 1, and each height a condition starts or stops at —, with those of `more`,
 * from the highest down.
 */
export function heightsOf(preludes, more = []) {
  const out = new Set([1, ...more]);
  for (const prelude of preludes) {
    if (!/^@media\b/i.test(prelude)) continue;
    const p = prelude.toLowerCase().replace(/\s+/g, '');
    // Where a condition starts to hold, or stops: at the height written, or right over it.
    for (const [n, at] of [
      ...[...p.matchAll(/\((min|max)-height:([\d.]+)px\)/g)].map((m) => [m[2], m[1] === 'min']),
      ...[...p.matchAll(/\bheight(<=|>=|<|>)([\d.]+)px/g)].map((m) => [m[2], ['>=', '<'].includes(m[1])]),
      ...[...p.matchAll(/([\d.]+)px(<=|<)height\b/g)].map((m) => [m[1], m[2] === '<=']),
    ]) out.add(Math.max(1, at ? Math.ceil(Number(n)) : Math.floor(Number(n)) + 1));
  }
  return [...out].sort((a, b) => b - a);
}

/** The grow, shrink and basis a `flex` sets, as written; null when it cannot be read. */
function flexOf(value) {
  const v = String(value).trim().toLowerCase();
  if (v === 'none') return { grow: 0, shrink: 0, basis: 'auto' };
  if (v === 'auto') return { grow: 1, shrink: 1, basis: 'auto' };
  if (v === 'initial') return { grow: 0, shrink: 1, basis: 'auto' };
  const numbers = [];
  let basis = null;
  for (const t of splitTop(v, ' ')) {
    if (/^(\d+\.?\d*|\.\d+)$/.test(t) && numbers.length < 2 && !(numbers.length && basis !== null)) numbers.push(parseFloat(t));
    else if (basis === null) basis = t;
    else return null;
  }
  return { grow: numbers[0] ?? 1, shrink: numbers[1] ?? 1, basis: basis ?? '0' };
}

/**
 * The problems of the room on the left of the row of the filing tabs in the CSS a product page is
 * served with (RESERVE, above), at every width from 320 to 1920 px. The band is a row of flex: the room
 * (`.file-room`), then the row (`.file-tabs`). R, the room while the tabs hold beside it, is the room's
 * flex-basis; the row then centres its tabs (the auto margins of ROW_ENDS) in the band less R.
 * IT GIVES WAY (ticket #189), which these values make true whatever the tabs' width C, in a band W wide
 * inside — the row at max(0, min(R, W − C)) from its left, the tabs scrolling only when C > W:
 *   - nothing on the row's left stays when the room is gone: the band's paddings and the row's margins
 *     the same on both sides — a margin or a padding of the left alone never shrinks, a fixed room;
 *   - the room shrinks (flex-shrink over 0), to nothing (no min-width), and never grows;
 *   - the row is as wide as its tabs at least (flex-basis auto, or max-content, flex-shrink 0), takes
 *     what is left (flex-grow over 0), and is the band's width at most (max-width 100 %).
 * Each value is read on the rules naming exactly `.file-band`, `.file-room` or `.file-tabs` (scope
 * aside) that the width meets, the last one winning, a custom property resolved on the root's rules
 * (`:root`, `html…`) the width meets; every one a length in px (or 0): a value of the CSS, never a
 * text's width (no `auto`, no percentage, no em).
 * The same stuck or not is scripts/lib/check-tabs.mjs's (THE RULES, 4).
 * @param {string} css the stylesheets the page links and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function fileBandReserveProblems(css, where) {
  const rules = cssRules(css);
  const failing = new Map();
  const fail = (key, text, width) => {
    if (!failing.has(key)) failing.set(key, { text, widths: [] });
    failing.get(key).widths.push(width);
  };
  const pxOnly = (v) => {
    const m = String(v).trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+))(px)?$/i);
    return !m || (!m[2] && parseFloat(m[1]) !== 0) ? null : parseFloat(m[1]);
  };
  const four = (v) => {
    const t = splitTop(v, ' ');
    return { left: t[3] ?? t[1] ?? t[0], right: t[1] ?? t[0] };
  };
  const reserveAt = (width) => {
    const met = rules.filter((r) => r.at.every((p) => meetsAt(p, width)));
    const props = {};
    for (const r of met) if (r.selectors.some((sel) => /^(:root|html)\b/.test(unscoped(sel)))) for (const d of r.declarations) if (d.property.startsWith('--')) props[d.property] = d.value;
    const resolve = (value, depth = 0) => {
      const next = String(value).replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g, (m, name, fallback) => props[name] ?? fallback ?? m);
      return next === value || depth > 10 ? next.trim() : resolve(next, depth + 1);
    };
    const sidesOf = (selector, box) => {
      const out = { left: '0', right: '0' };
      for (const r of met) {
        if (!r.selectors.some((sel) => unscoped(sel) === selector)) continue;
        for (const d of r.declarations) {
          if (d.property === box) Object.assign(out, four(d.value));
          else if (d.property === `${box}-left` || d.property === `${box}-inline-start`) out.left = d.value;
          else if (d.property === `${box}-right` || d.property === `${box}-inline-end`) out.right = d.value;
          else if (d.property === `${box}-inline`) {
            const t = splitTop(d.value, ' ');
            [out.left, out.right] = [t[0], t[1] ?? t[0]];
          }
        }
      }
      return { left: resolve(out.left), right: resolve(out.right) };
    };
    const parts = { 'the band\'s padding': sidesOf(TABS_BAND, 'padding'), 'the row\'s margin': sidesOf(TABS_ROW, 'margin') };
    const unread = Object.entries(parts).flatMap(([what, v]) => ['left', 'right'].filter((side) => pxOnly(v[side]) === null).map((side) => `${what}-${side} ${JSON.stringify(v[side])}`));
    if (unread.length) return { r: null, unread };
    const { left: pl, right: pr } = parts["the band's padding"];
    const { left: ml, right: mr } = parts["the row's margin"];
    // The room and the row as items of the band (ticket #189).
    const last = (selector, property) => {
      const v = met.filter((r) => r.selectors.some((sel) => unscoped(sel) === selector)).flatMap((r) => r.declarations).filter((d) => d.property === property).pop()?.value;
      return v === undefined ? null : resolve(v);
    };
    const itemOf = (selector) => {
      const all = met.filter((r) => r.selectors.some((sel) => unscoped(sel) === selector)).flatMap((r) => r.declarations);
      let flex = { grow: 0, shrink: 1, basis: 'auto' };
      for (const d of all) {
        if (d.property === 'flex') flex = flexOf(resolve(d.value));
        else if (flex && /^flex-(grow|shrink)$/.test(d.property)) flex = { ...flex, [d.property.slice(5)]: parseFloat(d.value) };
        else if (flex && d.property === 'flex-basis') flex = { ...flex, basis: resolve(d.value) };
        if (!flex) return null;
      }
      return flex;
    };
    const room = itemOf(TABS_ROOM);
    const row = itemOf(TABS_ROW);
    // A basis of `auto` without a width is the empty element's own: nothing.
    const basis = room === null ? null : room.basis === 'auto' ? (last(TABS_ROOM, 'width') ?? '0') : room.basis;
    if (basis === null || pxOnly(basis) === null) return { r: null, unread: [`the room's flex-basis ${JSON.stringify(basis)}`] };
    const R = pxOnly(basis);
    const still = pxOnly(pl) + pxOnly(ml) - pxOnly(pr) - pxOnly(mr);
    const fixed = [];
    if (still > 0.01) fixed.push(`${+still.toFixed(2)} px of it a padding of the band or a margin of the row, which never shrinks`);
    const min = last(TABS_ROOM, 'min-width');
    if (R > 0.01 && !(room.shrink > 0)) fixed.push(`\`${TABS_ROOM}\` has flex-shrink ${room.shrink}`);
    if (min !== null && min !== 'auto' && pxOnly(min) !== 0) fixed.push(`\`${TABS_ROOM}\` has min-width ${min}`);
    const loose = [];
    if (room.grow > 0) loose.push(`\`${TABS_ROOM}\` has flex-grow ${room.grow}, expected 0`);
    if (!row || !(row.grow > 0)) loose.push(`\`${TABS_ROW}\` has flex-grow ${row?.grow ?? null}, expected 1: it takes what the room leaves`);
    if (row && !(row.shrink === 0 && /^(auto|content|max-content)$/.test(row.basis))) loose.push(`\`${TABS_ROW}\` has flex-shrink ${row.shrink} and flex-basis ${row.basis}, expected 0 and auto: as wide as its tabs before the room is gone`);
    if (last(TABS_ROW, 'max-width') !== '100%') loose.push(`\`${TABS_ROW}\` has max-width ${JSON.stringify(last(TABS_ROW, 'max-width'))}, expected 100%: past the band, it scrolls`);
    return { r: R + still, unread, fixed, loose };
  };
  // The widths that meet the same at-rules have the same reserve: it is read once for them all.
  const preludes = [...new Set(rules.flatMap((r) => r.at))];
  const known = new Map();
  const reserve = (width) => {
    const met = preludes.map((p) => (meetsAt(p, width) ? 1 : 0)).join('');
    if (!known.has(met)) known.set(met, reserveAt(width));
    return known.get(met);
  };
  let before = null;
  for (let width = 320; width <= 1920; width++) {
    const { r, unread, fixed, loose } = reserve(width);
    if (r === null) {
      fail(`unread ${unread.join()}`, `${where}: the room on the left of the row of the filing tabs cannot be read (${unread.join(', ')}): expected lengths in px — a value of the CSS, never the width of a text`, width);
      before = null;
      continue;
    }
    const at = +r.toFixed(2);
    if (fixed.length) fail(`fixed ${fixed.join()}`, `${where}: the room on the left of the row of the filing tabs is fixed (${fixed.join('; ')}): it gives way to the tabs, down to nothing, before the row scrolls (ticket #189)`, width);
    if (loose.length) fail(`loose ${loose.join()}`, `${where}: the row of the filing tabs does not take the room on its left as its tabs need it (${loose.join('; ')}) (ticket #189)`, width);
    if (width >= RESERVE.wideFrom && (r < RESERVE.min - 0.01 || r > RESERVE.max + 0.01)) fail(`wide ${at}`, `${where}: the room on the left of the row of the filing tabs is ${at} px, expected ${RESERVE.min} to ${RESERVE.max} px from ${RESERVE.wideFrom} px — where the label of the name left the tabs (ticket #109)`, width);
    if (width < RESERVE.narrowUnder && Math.abs(r) > 0.01) fail(`narrow ${at}`, `${where}: the room on the left of the row of the filing tabs is ${at} px under ${RESERVE.narrowUnder} px, expected none: the row needs the whole band`, width);
    if (r < -0.01) fail(`negative ${at}`, `${where}: the row of the filing tabs has ${at} px of room on its left: more on its right — expected the room on its left, or none`, width);
    if (before !== null && before.r > r + 0.01) fail(`grows ${before.width}`, `${where}: the room on the left of the row of the filing tabs is ${+before.r.toFixed(2)} px at ${before.width} px, ${at} px at ${width} px: it grows as the screen narrows`, before.width);
    before = { r, width };
  }
  const runs = (widths) => {
    const out = [];
    for (const w of widths) {
      const last = out[out.length - 1];
      if (last && w === last[1] + 1) last[1] = w;
      else out.push([w, w]);
    }
    return out.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');
  };
  return [...failing.values()].map(({ text, widths }) => `${text} — at ${runs(widths)} px`);
}
