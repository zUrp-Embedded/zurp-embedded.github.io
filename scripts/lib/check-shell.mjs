// What the shell of every page of dist/ must be: the header and the footer of the « Bureau of
// Measures » template (ticket #6, src/components/v2/SiteHeader.astro and Footer.astro).
//
// Pure checks, called by scripts/check-dist.mjs on every page of the site (index.html and
// <slug>/index.html; the benches, *_bench.html, are the product repositories' pages, not the
// site's) and tested by test/shell.test.mjs. Each returns the list of its problems, empty when the
// page keeps its shell. No import but scripts/lib/check-style.mjs (itself without one): the tests run
// without the site's dependencies.
//
// THE PAGE (shellPageProblems) — found by the `data-shell` attributes, never by a class:
//   - THE HEADER: exactly one <header data-shell="header">, the first element of <body>; in it, the
//     badge — a link to `/` (data-shell="badge") saying content/site.yml `shell.header.badge`, named
//     `header.homeLabel` —, then the title, then the motto (`shell.header`);
//   - right after it, the three bands (data-shell="bands"): orange, mustard, light brown;
//   - THE FOOTER: the three bands again (data-shell="foot-bands"), light brown, mustard, orange, right
//     before exactly one <footer data-shell="footer">, the last element of <body> (scripts aside);
//     in it the filing line (data-shell="filed") — `shell.footer.home`, or `shell.footer.product`
//     with the product's name, then the one link, to `org.url`, saying `shell.footer.orgLink`, in
//     the same tab — and the owner (data-shell="owner", `shell.footer.owner`).
// THE STYLES (shellStyleProblems), on the CSS a page is served with: the bars brown, the badge
// orange, each band its colour and 6 px high, the custom properties resolved through :root; no
// rounded corner on any rule of the shell (a selector naming a `shell-…` class) nor on a rule of
// a bare element the shell is made of.

import { cssRules } from './check-style.mjs';

/** The template's colours of the shell (design/bureau-des-mesures-v1.dc.html). */
export const SHELL_COLOURS = { brown: '#4a2e1b', 'brown-light': '#7a4a26', orange: '#e8641b', mustard: '#d29a2c' };
/** The bands, top to bottom: under the header, then over the footer. */
export const HEADER_BANDS = ['orange', 'mustard', 'brown-light'];
export const FOOTER_BANDS = [...HEADER_BANDS].reverse();
export const BAND_HEIGHT = '6px';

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

function attributesOf(text) {
  const out = {};
  for (const [, name, , dq, sq, bare] of text.matchAll(/([^\s=/>]+)(\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    out[name.toLowerCase()] = textOf(dq ?? sq ?? bare ?? '');
  }
  return out;
}

/** Every opening tag of `html`: its name, attributes, offset and end. */
const tags = (html) =>
  [...html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)].map((m) => ({ tag: m[1].toLowerCase(), attrs: attributesOf(m[2]), at: m.index, end: m.index + m[0].length }));

/** The element opened by `open` (a tag of `tags`): its inner HTML, up to the `</tag>` closing it. */
function inner(html, open) {
  const re = new RegExp(`<(/?)${open.tag}\\b[^>]*>`, 'gi');
  re.lastIndex = open.end;
  let depth = 1;
  for (let m; (m = re.exec(html)); ) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return { html: html.slice(open.end, m.index), close: m.index + m[0].length };
  }
  return { html: html.slice(open.end), close: html.length };
}

/** The bands of a `data-shell` band block: the `shell-band-<name>` of each child, in order. */
const bandsOf = (block) => tags(block).map((t) => (t.attrs.class ?? '').match(/\bshell-band-([a-z-]+)/)?.[1]).filter(Boolean);

/**
 * The problems of the shell of one page.
 * @param {string} html the page
 * @param {string} where the page, for the messages
 * @param {{ badge: string, title: string, motto: string, homeLabel: string, filed: string, orgLink: string, orgUrl: string, owner: string }} want
 *   the texts of content/site.yml (`shell`, `header.homeLabel`, `org.url`); `filed` is the whole
 *   filing line as the reader reads it, link text included (« Filed with zUrp Embedded »,
 *   « <Name> · filed with zUrp Embedded »)
 * @returns {string[]}
 */
export function shellPageProblems(html, where, want) {
  const problems = [];
  const all = tags(html);
  const marked = (value) => all.filter((t) => t.attrs['data-shell'] === value);
  const body = all.find((t) => t.tag === 'body');
  if (!body) return [`${where}: no <body>`];
  const bodyEnd = html.lastIndexOf('</body>');
  const firstInBody = all.find((t) => t.at >= body.end);

  // --- The header ---
  const headers = marked('header');
  if (headers.length !== 1 || headers[0].tag !== 'header') {
    problems.push(`${where}: ${headers.length} shell header(s) <header data-shell="header">, expected 1`);
  } else {
    const head = headers[0];
    if (firstInBody !== head) problems.push(`${where}: the shell header is not the first element of <body>`);
    const { html: headHtml, close } = inner(html, head);
    const inHead = tags(headHtml);
    const badges = inHead.filter((t) => t.attrs['data-shell'] === 'badge');
    if (badges.length !== 1 || badges[0].tag !== 'a') problems.push(`${where}: ${badges.length} badge link(s) <a data-shell="badge"> in the header, expected 1`);
    else {
      const badge = badges[0];
      const text = textOf(inner(headHtml, badge).html);
      if (badge.attrs.href !== '/') problems.push(`${where}: the header's badge links to ${JSON.stringify(badge.attrs.href ?? null)}, expected "/"`);
      if (text !== want.badge) problems.push(`${where}: the header's badge says ${JSON.stringify(text)}, expected ${JSON.stringify(want.badge)}`);
      if (badge.attrs['aria-label'] !== want.homeLabel) problems.push(`${where}: the header's badge is named ${JSON.stringify(badge.attrs['aria-label'] ?? null)}, expected ${JSON.stringify(want.homeLabel)}`);
    }
    const spans = inHead.filter((t) => t.tag === 'span').map((t) => ({ at: t.at, text: textOf(inner(headHtml, t).html) }));
    const title = spans.find((s) => s.text === want.title);
    const motto = spans.find((s) => s.text === want.motto);
    if (!title) problems.push(`${where}: the header does not say ${JSON.stringify(want.title)}`);
    if (!motto) problems.push(`${where}: the header does not say ${JSON.stringify(want.motto)}`);
    if (badges[0] && title && motto && !(badges[0].at < title.at && title.at < motto.at)) problems.push(`${where}: the header is not badge, title, motto, in this order`);
    // The bands, right under it.
    const bands = marked('bands');
    if (bands.length !== 1) problems.push(`${where}: ${bands.length} header band block(s) [data-shell="bands"], expected 1`);
    else if (html.slice(close, bands[0].at).trim() !== '') problems.push(`${where}: the header's bands are not right under the header`);
    else {
      const found = bandsOf(inner(html, bands[0]).html);
      if (JSON.stringify(found) !== JSON.stringify(HEADER_BANDS)) problems.push(`${where}: the header's bands are ${JSON.stringify(found)}, expected ${JSON.stringify(HEADER_BANDS)}`);
    }
  }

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
      const found = bandsOf(bandsHtml);
      if (JSON.stringify(found) !== JSON.stringify(FOOTER_BANDS)) problems.push(`${where}: the footer's bands are ${JSON.stringify(found)}, expected ${JSON.stringify(FOOTER_BANDS)}`);
    }
    const inFoot = tags(footHtml);
    const filed = inFoot.filter((t) => t.attrs['data-shell'] === 'filed');
    if (filed.length !== 1) problems.push(`${where}: ${filed.length} filing line(s) [data-shell="filed"] in the footer, expected 1`);
    else {
      const lineHtml = inner(footHtml, filed[0]).html;
      const text = textOf(lineHtml);
      if (text !== want.filed) problems.push(`${where}: the footer's line says ${JSON.stringify(text)}, expected ${JSON.stringify(want.filed)}`);
      const links = tags(lineHtml).filter((t) => t.tag === 'a');
      if (links.length !== 1) problems.push(`${where}: ${links.length} link(s) in the footer's line, expected 1 (to the organisation)`);
      else {
        const [link] = links;
        const linkText = textOf(inner(lineHtml, link).html);
        if (link.attrs.href !== want.orgUrl) problems.push(`${where}: the footer's link goes to ${JSON.stringify(link.attrs.href ?? null)}, expected ${JSON.stringify(want.orgUrl)}`);
        if (linkText !== want.orgLink) problems.push(`${where}: the footer's link says ${JSON.stringify(linkText)}, expected ${JSON.stringify(want.orgLink)}`);
        if ('target' in link.attrs) problems.push(`${where}: the footer's link opens elsewhere (target=${JSON.stringify(link.attrs.target)}), expected the same tab`);
      }
    }
    const owner = inFoot.filter((t) => t.attrs['data-shell'] === 'owner');
    const ownerText = owner.length === 1 ? textOf(inner(footHtml, owner[0]).html) : null;
    if (ownerText !== want.owner) problems.push(`${where}: the footer's owner says ${JSON.stringify(ownerText)}, expected ${JSON.stringify(want.owner)}`);
  }

  if (headers[0] && footers[0] && headers[0].at > footers[0].at) problems.push(`${where}: the shell footer comes before the header`);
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

/** A rule's selector, without Astro's scope attributes: what a class check reads. */
const bare = (selector) => selector.replace(/\[data-astro-cid-[\w-]+\]/g, '').replace(/:where\(\.astro-[\w-]+\)/g, '').trim();

/** The bare elements the shell is made of: a rounded corner on one of them rounds the shell. */
const SHELL_ELEMENTS = /^(\*|html|body|header|footer|div|span|a|a:[\w-]+)$/i;

/**
 * The problems of the CSS a page is served with, for its shell.
 * @param {string} css every stylesheet of the page, concatenated (dist/_astro/*.css and its own <style>)
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function shellStyleProblems(css, where) {
  const problems = [];
  const rules = cssRules(css);
  const props = customProperties(rules);
  // The last value a rule whose selector is exactly `selector` (scope aside) gives `properties`.
  const valueOf = (selector, properties) => {
    let found = null;
    for (const r of rules) {
      if (!r.selectors.some((s) => bare(s) === selector)) continue;
      for (const d of r.declarations) if (properties.includes(d.property)) found = resolve(d.value, props);
    }
    return found;
  };
  const colourOf = (selector) => {
    const v = valueOf(selector, ['background', 'background-color']);
    return v && v.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/)?.[0];
  };
  const expect = (selector, what, colour) => {
    const got = colourOf(selector);
    if (got !== SHELL_COLOURS[colour]) problems.push(`${where}: ${what} (\`${selector}\`) is ${JSON.stringify(got ?? null)}, expected ${colour} ${SHELL_COLOURS[colour]}`);
  };
  expect('.shell-bar', 'the bars of the header and the footer', 'brown');
  expect('.shell-badge', "the header's badge", 'orange');
  for (const band of HEADER_BANDS) expect(`.shell-band-${band}`, `the ${band} band`, band);
  const height = valueOf('.shell-bands>div', ['height']) ?? valueOf('.shell-bands > div', ['height']);
  if (height !== BAND_HEIGHT) problems.push(`${where}: the bands (\`.shell-bands > div\`) are ${JSON.stringify(height)} high, expected ${BAND_HEIGHT}`);

  // No rounded corner in the shell.
  for (const { selectors, declarations } of rules) {
    const round = declarations.filter((d) => /^border(-[a-z]+)*-radius$/.test(d.property) && !/^0(px|%|em|rem)?(\s+0(px|%|em|rem)?)*$/.test(resolve(d.value, props)));
    if (!round.length) continue;
    for (const s of selectors) {
      const b = bare(s);
      if (/\.shell-[\w-]/.test(b) || SHELL_ELEMENTS.test(b)) {
        for (const d of round) problems.push(`${where}: \`${s}\` rounds a corner of the shell (${d.property}: ${d.value})`);
      }
    }
  }
  return problems;
}
