// How much of the window what sticks on top of a product page takes (ticket #194, the human's of
// 2026-12-29): at most 40 % of its height, so that the text keeps 60 % — whatever the window, a phone
// on its side or a page zoomed in as well as a tall screen.
//
// A pure check, called by scripts/check-dist.mjs on every product page and tested by
// test/stuck.test.mjs. It returns the list of its problems, empty when the page holds.
//
// WHAT STICKS: the bar of the site (.shell-stick), the band of the filing tabs ([data-file-tabs]), the
// rusty band of the sheet shown ([data-block="band"] in [data-file-sheets]). THE WHOLE is the distance
// from the top of the window to the bottom of the lowest of them stuck, what parts them included.
//
// THE RULES (stuckProblems), played on the page as built, in each of its languages, against the CSS it is
// served with (the cascade of scripts/lib/check-tabs.mjs), at every width from 320 to 1920 px, without and
// with a classic scrollbar, in every window the CSS tells apart by its height (heightsOf: the lowest
// of each run is the one that takes the most):
//   1. THE BAR ALWAYS STICKS, at the top of the window: it carries the way home and the languages, and is
//      not held to the 40 % — alone, it passes them in a window under 278 px
//      from 860 px of width, under 250 in a narrower one (285 in French);
//   2. wherever THE BAND OF THE TABS sticks, the whole down to its bottom is STUCK_SHARE of the height at
//      most; and so down to the bottom of THE SHEET'S BAND, wherever it sticks: each has its message;
//   3. THE ORDER: as the height comes down, the sheet's band lets go before the band of the tabs, or
//      with it — it never sticks where the band does not —, and neither sticks again in a lower window;
//   4. NOTHING JUMPS: a rule of the window's height only makes stick or let go (HEIGHT_MAY): any other
//      property would lay the page otherwise in a lower window.
// Where each sticks, and that the anchors land clear of it, is scripts/lib/check-shell.mjs's
// (langButtonProblems), as the bar's own height (barTall), taken here as the page's script measures it.
//
// THE HEIGHT OF THE SHEET'S BAND is its content's, laid out here: its number, its separator, its title and
// its reference on lines that wrap, by the letters' advances — the reference's exact (the mono), the
// title's never under the real ones (a wider cut of its font: TITLE_ADVANCE) —, so its height is never
// under the browser's. A title or a name long enough to make it pass the 40 % fails the build, by name.
// THE LIMIT: the browser's default settings; a reader who enlarges the text may pass the 40 %.

import { cssRules, heightsOf, splitTop, windowMeets } from './check-style.mjs';
import { BAR_HEIGHT, BAR_LINES, DEVISE_ADVANCES, FULL_FROM, MONO_ADVANCE, SCROLLBAR, barTall, lengthAt, spans, textOf } from './check-shell.mjs';
import { PARTS, cascaded, descendants, matches, parseHtml, preludeMeets, readRules } from './check-tabs.mjs';
import { problemsInEachLanguage } from './check-languages.mjs';

/** The most of a window's height what sticks on top may take, once more than the bar sticks (the human's). */
export const STUCK_SHARE = 0.4;
/** The widths the page is played at, px. */
export const STUCK_WIDTHS = Array.from({ length: 1920 - 320 + 1 }, (_, i) => 320 + i);
/** What a rule of the window's height may set: where a part sticks, over what, and where an anchor lands under it. */
export const HEIGHT_MAY = Object.freeze(['position', 'top', 'z-index', 'scroll-margin-top', 'scroll-padding-top']);
/**
 * The most a letter of the title's line is wide, in em: Archivo's capitals at 125 % for the title's at 112 %
 * (DEVISE_ADVANCES), and for a letter they do not say more than the widest of them (W, 1.213).
 */
export const TITLE_ADVANCE = (c) => DEVISE_ADVANCES[c] ?? 1.25;

/** A CSS length as lengthAt reads it, read once when it does not go with the width of the window or of a box. */
const lengths = new Map();
function lengthOf(value, width, basis) {
  if (value === null || /%|vw/i.test(value)) return lengthAt(value, width, basis);
  if (!lengths.has(value)) lengths.set(value, lengthAt(value, width, basis));
  return lengths.get(value);
}

/** What is read of an element: where it sticks, its box, its text. */
const PLACED = ['position', 'top', 'height'];
const BOX = ['max-width', 'padding-left', 'padding-right', 'padding-top', 'padding-bottom', 'border-left-width', 'border-right-width', 'row-gap', 'column-gap', 'gap'];
const TEXT = ['font-size', 'line-height', 'letter-spacing'];
const READ = [...PLACED, ...BOX, ...TEXT];
/** A media condition or a container's that depends on the room there is. */
const OF_SIZE = /width|height|inline-size|block-size|aspect-ratio|orientation|@container/i;

/** `value` with its var() replaced by `props`, their fallback when undeclared. */
function withVars(value, props, depth = 0) {
  if (value === undefined || value === null) return null;
  const next = String(value).replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g, (m, name, fallback) => props[name] ?? fallback ?? m);
  return next === value || depth > 10 ? next.trim() : withVars(next, props, depth + 1);
}

/**
 * How many lines `runs` take in `room` px, each run a text of letters `advance(letter)` px wide: broken at
 * the spaces, and inside a word wider than the room when `anywhere`.
 */
export function linesIn(runs, room, anywhere = false) {
  const words = [[]];
  let space = 0;
  for (const { text, advance } of runs) {
    for (const c of text) {
      if (c === ' ') {
        space = advance(c);
        if (words.at(-1).length) words.push([]);
      } else words.at(-1).push(advance(c));
    }
  }
  let [lines, line] = [1, 0];
  for (const word of words) {
    const width = word.reduce((a, b) => a + b, 0);
    if (!width) continue;
    if (line && line + space + width <= room) line += space + width;
    else {
      if (line) lines++;
      line = width;
      if (anywhere && width > room) {
        line = 0;
        for (const w of word) {
          if (line && line + w > room) [lines, line] = [lines + 1, 0];
          line += w;
        }
      }
    }
  }
  return lines;
}

/** The texts of the bands of the blocks of `html`, in one language: [{ number, separator, title, before, name, after }], in the page's order. */
export function bandTexts(html) {
  const inside = (source, attr) => {
    const open = source.match(new RegExp(`<([a-z0-9]+)\\b[^>]*${attr}[^>]*>`));
    if (!open) return null;
    // Up to the closing tag of the element, those of the same name inside it counted.
    const from = open.index + open[0].length;
    let depth = 1;
    for (const m of source.slice(from).matchAll(new RegExp(`<(/?)${open[1]}\\b[^>]*>`, 'g'))) {
      depth += m[1] ? -1 : 1;
      if (!depth) return { html: source.slice(from, from + m.index), start: open.index, end: from + m.index + m[0].length };
    }
    return null;
  };
  const out = [];
  for (let rest = html, band = inside(rest, 'data-block="band"'); band; rest = rest.slice(band.end), band = inside(rest, 'data-block="band"')) {
    const part = (attr) => textOf(inside(band.html, attr)?.html ?? '');
    const ref = inside(band.html, 'data-block="ref"')?.html ?? '';
    const name = inside(ref, 'data-block="ref-name"');
    out.push({
      number: part('data-block="number"'),
      separator: part('class="block-s'),
      title: part('data-block="title"'),
      before: name ? textOf(ref.slice(0, name.start)) : '',
      name: name ? textOf(name.html) : '',
      after: ` ${textOf(name ? ref.slice(name.end) : ref)}`,
    });
  }
  return out;
}

/**
 * The windows of STUCK_WIDTHS the rules `rules` tell apart, from the highest down: the runs of widths of one
 * height that meet the same of them — [{ height, widths, rules }].
 */
function windowsOf(rules) {
  const preludes = [...new Set(rules.flatMap((r) => r.at))];
  const runs = new Map();
  for (const height of heightsOf(preludes)) {
    for (const width of STUCK_WIDTHS) {
      const key = `${height}|${preludes.map((p) => (preludeMeets(p, width, height) ? 1 : 0)).join('')}`;
      if (!runs.has(key)) runs.set(key, { height, widths: [], rules: rules.filter((r) => r.at.every((p) => preludeMeets(p, width, height))) });
      runs.get(key).widths.push(width);
    }
  }
  return [...runs.values()];
}

/** The conditions of the @media preludes `at`, each apart. */
const conditionsOf = (at) => at.filter((p) => /^@media\b/i.test(p)).flatMap((p) => p.replace(/^@media\s*/i, '').split(/,|\s+and\s+/i).map((c) => c.trim()));

/** The problems of the rules of `css` that a height of the window plays (THE RULES, 4), whatever they style. */
function heightRuleProblems(css, where) {
  const problems = [];
  for (const { selectors, declarations, at } of cssRules(css)) {
    if (!conditionsOf(at).some((c) => /\bheight\b/i.test(c))) continue;
    const off = declarations.filter((d) => !HEIGHT_MAY.includes(d.property));
    if (off.length) problems.push(`${where}: \`${selectors.join(', ')}\` (${at.join(' ')}) sets ${off.map((d) => `${d.property}: ${d.value}`).join('; ')} by the height of the window: expected only what makes a part stick or let go (${HEIGHT_MAY.join(', ')}) — the page is laid the same in a low window, nothing jumps (ticket #194)`);
  }
  return problems;
}

/**
 * What sticks on top of a product page (THE RULES, above), in each language of the page: its problems —
 * none on a page without a band of filing tabs, whose bar alone sticks —, and the most of a window's
 * height it takes once more than the bar sticks ({ share, width, height }, null without a band).
 * @param {string} html the page, dist/<slug>/index.html
 * @param {string} css the stylesheets the page links and its own styles
 * @param {{ slug: string }} product a product of the built catalog
 * @returns {{ problems: string[], most: { share: number, width: number, height: number } | null }}
 */
export function stuckCheck(html, css, product) {
  const where = `dist/${product.slug}/index.html`;
  if (!new RegExp(`\\s${PARTS.band}[\\s>=]`).test(html)) return { problems: [], most: null };
  let most = null;
  const problems = problemsInEachLanguage(html, (page, lang) => {
    const read = stuckIn(page, css, where, lang);
    if (read.most && !(most?.share >= read.most.share)) most = read.most;
    return read.problems;
  });
  return { problems: [...heightRuleProblems(css, where), ...problems], most };
}

/** The same, its problems alone. */
export const stuckProblems = (html, css, product) => stuckCheck(html, css, product).problems;

function stuckIn(html, css, where, lang) {
  const all = descendants(parseHtml(html));
  const root = all.find((el) => el.tag === 'html');
  const bar = all.find((el) => (el.attrs.class ?? '').split(/\s+/).includes('shell-stick'));
  const band = all.find((el) => PARTS.band in el.attrs);
  const sheets = all.find((el) => PARTS.sheets in el.attrs);
  const heads = sheets ? descendants(sheets).filter((el) => el.attrs['data-block'] === 'band') : [];
  const texts = bandTexts(html);
  if (!root || !bar || !band || !heads.length || heads.length !== texts.length) {
    return { problems: [`${where}: the bar (.shell-stick), the band of the filing tabs [${PARTS.band}] and the bands of its sheets (${heads.length}, ${texts.length} read) are not all found: what sticks on top cannot be computed`], most: null };
  }
  const problems = [];
  // A failure at some windows: said once, at the one where it is the worst, with every width it holds at.
  const failing = new Map();
  const fail = (kind, width, weight, text) => {
    const known = failing.get(kind);
    if (!known) failing.set(kind, { weight, text, widths: new Set([width]) });
    else {
      known.widths.add(width);
      if (weight > known.weight) Object.assign(known, { weight, text });
    }
  };
  // A condition on the room that is not read, on a rule that places what sticks.
  for (const r of cssRules(css)) {
    if (!r.declarations.some((d) => PLACED.includes(d.property))) continue;
    const unread = [...r.at.filter((p) => /^@container\b/i.test(p)), ...conditionsOf(r.at).filter((c) => OF_SIZE.test(c) && windowMeets(c, 1, 1) === null)];
    if (unread.length && [bar, band, ...heads].some((el) => r.selectors.some((s) => matches(s, el)))) problems.push(`${where}: \`${r.selectors.join(', ')}\` places what sticks on top under ${unread.join(', ')}, which is not read as a width or a height in px: what it takes of the window cannot be computed`);
  }

  // What is read, and the rules that style it.
  const read = new Set([root, bar, band, ...heads.flatMap((el) => descendants(el))]);
  for (const el of heads) for (let n = el; n?.parent; n = n.parent) read.add(n);
  const styled = readRules(css).filter((r) => Object.keys(r.set).some((p) => p.startsWith('--') || READ.includes(p)) && r.selectors.some((s) => [...read].some((el) => matches(s, el))));

  let most = null;
  // Where each stuck at each width, from the highest window down.
  const stuckAt = new Map();
  for (const { height, widths, rules } of windowsOf(styled)) {
    const names = [...new Set(rules.flatMap((r) => Object.keys(r.set).filter((p) => p.startsWith('--'))))];
    const own = new Map();
    const varsOf = (el) => {
      if (!own.has(el)) own.set(el, { ...(el.parent ? varsOf(el.parent) : {}), ...cascaded(rules, el, names, {}) });
      return own.get(el);
    };
    const values = new Map();
    // With the bar's height the page's script measures, when it is given, over the CSS's.
    const valueOf = (el, property, barHeight = null) => {
      if (!values.has(el)) values.set(el, { written: cascaded(rules, el, READ, {}) });
      const known = values.get(el);
      const key = `${property}|${barHeight}`;
      if (!(key in known)) known[key] = withVars(known.written[property], barHeight === null ? varsOf(el) : { ...varsOf(el), [BAR_HEIGHT]: `${barHeight}px` });
      return known[key];
    };
    const sticks = (el) => /^sticky$/i.test(valueOf(el, 'position') ?? '');
    const layouts = heads.map((el, i) => layoutOf(el, texts[i], valueOf));
    for (const width of widths) {
      const lines = BAR_LINES[width >= FULL_FROM ? 'wide' : 'narrow'];
      const barHeight = barTall(width >= FULL_FROM, lines[lang] ?? Math.max(...Object.values(lines)));
      const at = `${where}: at ${width} px`;
      const length = (el, property) => lengthOf(valueOf(el, property, barHeight), width, 0);
      if (!sticks(bar) || length(bar, 'top') !== 0) fail('bar', width, 1 / height, `${at} the bar of the site does not stick on top of a window ${height} px high (\`.shell-stick\` position ${JSON.stringify(valueOf(bar, 'position'))}, top ${JSON.stringify(valueOf(bar, 'top'))}): it always does, it carries the way home and the languages`);
      // The whole, down to the bottom of `what`: 40 % of the lowest window it sticks in at most.
      const held = (kind, what, whole) => {
        if (whole === null) {
          fail(`read ${kind}`, width, 0, `${at} where ${what} sticks, or its height, cannot be read from its CSS: what sticks on top cannot be computed`);
          return;
        }
        const share = whole / height;
        if (share > STUCK_SHARE + 1e-9) {
          const least = Math.ceil(whole / STUCK_SHARE - 1e-6);
          fail(kind, width, least, `${at} ${what} still sticks in a window ${height} px high, the whole stuck on top then ${+whole.toFixed(1)} px high: expected ${STUCK_SHARE * 100} % of the window at most, so ${what} let go under ${least} px of height (ticket #194)`);
        } else if (!most || share > most.share) most = { share, width, height };
      };
      const sum = (...parts) => (parts.includes(null) ? null : parts.reduce((a, b) => a + b, 0));
      const bandSticks = sticks(band);
      if (bandSticks) held('band', 'the band of the filing tabs', sum(length(band, 'top'), length(band, 'height')));
      heads.forEach((el, i) => {
        if (!sticks(el)) return;
        if (!bandSticks) fail('order', width, height, `${at} in a window ${height} px high the sheet's band sticks and the band of the filing tabs does not: as the height comes down the sheet's band lets go first, or with it`);
        // The narrower page, beside a classic scrollbar, takes the most lines.
        const tall = [width, width - SCROLLBAR].map((page) => layouts[i](width, page));
        held('sheet', "the sheet's band", sum(length(el, 'top'), tall.includes(null) ? null : Math.max(...tall)));
      });
      // Neither sticks again in a lower window.
      const now = { 'the band of the filing tabs': bandSticks, "the sheet's band": heads.some(sticks) };
      const over = stuckAt.get(width);
      for (const [what, is] of Object.entries(now)) if (over && is && !over[what]) fail(`again ${what}`, width, height, `${at} ${what} sticks in a window ${height} px high, and not in a higher one: expected it to let go as the height comes down, once`);
      stuckAt.set(width, now);
    }
  }
  for (const { text, widths } of failing.values()) problems.push(widths.size > 1 ? `${text} — and so at ${spans([...widths].sort((a, b) => a - b))} px` : text);
  return { problems, most };
}

/**
 * The height of a sheet's band, laid out from its CSS and its texts: a function of the window's width and
 * of the page's, px, null when a value cannot be read. A row of flex that wraps: its parts at the width of
 * their text, a part that no longer fits on a line of its own, a text wider than the row on several.
 * @param {any} head the band's element
 * @param {ReturnType<typeof bandTexts>[number]} text its texts
 * @param {(el: any, property: string) => string | null} valueOf the cascaded value of a property
 */
function layoutOf(head, text, valueOf) {
  const inside = descendants(head);
  const by = (test) => inside.find(test) ?? null;
  const number = by((el) => el.attrs['data-block'] === 'number');
  const separator = by((el) => (el.attrs.class ?? '').split(/\s+/).includes('block-s'));
  const title = by((el) => el.attrs['data-block'] === 'title');
  const ref = by((el) => el.attrs['data-block'] === 'ref');
  const name = by((el) => el.attrs['data-block'] === 'ref-name');
  const link = by((el) => el.attrs['data-block'] === 'ref-link');
  const px = (value) => lengthAt(value, 0, 0);
  // An element's letters: their size, what parts them, the line's height — each its parent's when it writes none.
  const lettersOf = (el, from = null) => {
    const size = valueOf(el, 'font-size') === null ? from?.size ?? null : px(valueOf(el, 'font-size'));
    const spacing = valueOf(el, 'letter-spacing');
    const em = spacing?.match(/^(-?[\d.]+)em$/);
    const tracking = spacing === null ? from?.tracking ?? 0 : spacing === 'normal' ? 0 : em ? Number(em[1]) * size : px(spacing);
    const written = valueOf(el, 'line-height') ?? from?.written ?? null;
    const line = written === null || size === null ? null : /^[\d.]+$/.test(written) ? Number(written) * size : px(written);
    return { size, tracking, written, line };
  };
  const item = (runs, line, anywhere = false) => ({ runs, line, anywhere, natural: runs.reduce((sum, r) => sum + [...r.text].reduce((n, c) => n + r.advance(c), 0), 0) });
  const items = [];
  let unread = false;
  const say = (letters) => {
    if ([letters.size, letters.tracking, letters.line].includes(null)) unread = true;
    return letters;
  };
  for (const [el, said] of [[number, text.number], [separator, text.separator], [title, text.title]]) {
    if (!el || !said) continue;
    const t = say(lettersOf(el));
    items.push(item([{ text: said.toUpperCase(), advance: (c) => TITLE_ADVANCE(c) * t.size + t.tracking }], t.line));
  }
  if (ref) {
    const r = say(lettersOf(ref));
    const [n, l] = [name, link].map((el) => (el ? say(lettersOf(el, r)) : r));
    const mono = (t) => () => MONO_ADVANCE * t.size + t.tracking;
    const spaced = (before) => (before ? `${before} ` : '');
    items.push(item([{ text: spaced(text.before), advance: mono(r) }, { text: text.name, advance: mono(n) }, { text: text.after, advance: mono(l.size > r.size ? l : r) }], Math.max(r.line, n.line, l.line), true));
  }
  // What parts the band from the page's sides: the paddings and the edges of all it lies in, up to <main>, whose own width is held.
  const boxes = [];
  for (let el = head; el; el = el.parent) {
    const max = valueOf(el, 'max-width');
    boxes.unshift({ max: max === 'none' ? null : max, sides: ['padding-left', 'padding-right', 'border-left-width', 'border-right-width'].map((p) => valueOf(el, p)).filter((v) => v !== null) });
    if (el.tag === 'main') break;
  }
  const gaps = splitTop(valueOf(head, 'gap') ?? '0', ' ');
  const [rowGap, gap, over, under] = [valueOf(head, 'row-gap') ?? gaps[0], valueOf(head, 'column-gap') ?? gaps.at(-1), valueOf(head, 'padding-top') ?? '0', valueOf(head, 'padding-bottom') ?? '0'].map(px);
  if (unread || [rowGap, gap, over, under].includes(null)) return () => null;
  // The parts on their lines, in a row `room` px wide.
  const heightIn = (room) => {
    const rows = [];
    let taken = null;
    for (const it of items) {
      const tall = it.line * (it.natural <= room ? 1 : linesIn(it.runs, room, it.anywhere));
      if (taken !== null && taken + gap + it.natural <= room) {
        taken += gap + it.natural;
        rows[rows.length - 1] = Math.max(rows.at(-1), tall);
      } else {
        taken = it.natural;
        rows.push(tall);
      }
    }
    return over + under + rows.reduce((a, b) => a + b, 0) + rowGap * Math.max(0, rows.length - 1);
  };
  return (width, page) => {
    let room = page;
    for (const { max, sides } of boxes) {
      const cap = max === null ? Infinity : lengthOf(max, width, room);
      const taken = sides.map((v) => lengthOf(v, width, room));
      if (cap === null || taken.includes(null)) return null;
      room = Math.min(room, cap) - taken.reduce((a, b) => a + b, 0);
    }
    return room > 0 ? heightIn(room) : null;
  };
}
