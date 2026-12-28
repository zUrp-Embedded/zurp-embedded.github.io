// The not-found page, dist/404.html, and the HTML files of dist/ around it. Pure checks, called by
// scripts/check-dist.mjs and tested by test/not-found.test.mjs; each returns the list of its problems,
// empty when dist/ keeps the rules.
//
// THE PAGE is public/404.html, which Astro copies as it is: the one page the three sites of zUrp
// Industries share, byte for byte. It is not one of the site's own pages — no shell, no text, no
// language, a black ground off the charte, no visible link nor focus ring, an empty icon, all on
// purpose —, so no check of a page reads it. It changes in the three sites at once, never here alone.
//
// THE RULES:
//   - THE FILE (notFoundPageProblems): dist/404.html is there, its SHA-256 the shared page's.
//   - NO LINK TO IT (notFoundLinkProblems): no other HTML file of dist/ leads to /404.html or /404,
//     the two addresses GitHub Pages serves it at by name.
//   - NOTHING ELSE (htmlFileProblems): the HTML files of dist/ are the home page, a page per product,
//     this one at the root, and the web bench of each product the catalog holds one for — a file of its
//     release, served as it is, its path read from the catalog (zurp-o-matic/install/install.mjs).

import { createHash } from 'node:crypto';

import { benchPath } from '../../zurp-o-matic/install/install.mjs';

/** The page's path in dist/: the name GitHub Pages looks for, at the root. */
export const NOT_FOUND_PAGE = '404.html';
/** The SHA-256 of the page the three sites share. */
export const NOT_FOUND_SHA256 = '4bf2eea922112d4bc093f4325df6788aafe56a7517ffafd0c78a85d52856ccd8';

/** Whether a file of dist/ is HTML, by its name. */
export const isHtml = (rel) => /\.html?$/i.test(rel);

/**
 * The problems of the page itself.
 * @param {Buffer | null} bytes dist/404.html, null when there is none
 * @returns {string[]}
 */
export function notFoundPageProblems(bytes) {
  if (bytes === null) return [`missing page: dist/${NOT_FOUND_PAGE}, the not-found page the three sites share`];
  const sum = createHash('sha256').update(bytes).digest('hex');
  return sum === NOT_FOUND_SHA256 ? [] : [`dist/${NOT_FOUND_PAGE} is not the not-found page the three sites share, byte for byte: its SHA-256 is ${sum}, expected ${NOT_FOUND_SHA256}`];
}

/**
 * The HTML files dist/ must hold, and no other.
 * @param {Array<{ slug: string, install?: null | { bench?: null | { id: string, name: string } } }>} products of the built catalog
 * @returns {Set<string>} their paths in dist/
 */
export const expectedHtmlFiles = (products) =>
  new Set(['index.html', NOT_FOUND_PAGE, ...products.map((p) => `${p.slug}/index.html`), ...products.filter((p) => p.install?.bench).map((p) => benchPath(p.slug, p.install.bench))]);

/**
 * The problems of the files of dist/: each HTML file that is none of the expected ones.
 * @param {string[]} files their paths in dist/
 * @param {Parameters<typeof expectedHtmlFiles>[0]} products
 * @returns {string[]}
 */
export function htmlFileProblems(files, products) {
  const expected = expectedHtmlFiles(products);
  return files
    .filter((rel) => isHtml(rel) && !expected.has(rel))
    .map((rel) => `unexpected HTML file: dist/${rel} — neither the home page, a page or a web bench of a product of the catalog, nor the ${NOT_FOUND_PAGE} of the root`);
}

/** The attributes by which an element leads to an address. */
const LEADING = new Set(['href', 'xlink:href', 'src', 'action', 'formaction']);
const decode = (text) => text.replace(/&quot;|&#34;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;|&#38;/g, '&');

/** Each address the elements of a page lead to — a comment, a script and a style left out —, as written. */
function addresses(html) {
  const text = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '');
  const out = [];
  for (const [tag] of text.matchAll(/<[a-z][\w-]*(?:"[^"]*"|'[^']*'|[^"'>])*>/gi)) {
    for (const [, name, a, b, c] of tag.replace(/^<[a-z][\w-]*/i, '').matchAll(/([^\s"'=<>/]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
      const value = decode(a ?? b ?? c);
      if (LEADING.has(name.toLowerCase())) out.push(value);
      // <meta http-equiv="refresh" content="0; url=…">
      else if (/^<meta\b/i.test(tag) && name.toLowerCase() === 'content') out.push(...[...value.matchAll(/^[\s\d.]*[;,]\s*url\s*=\s*["']?([^"']*)/gi)].map((m) => m[1]));
    }
  }
  return out;
}

const SITE = 'https://site.invalid';
/** The path on the site of the address `url` read in the file `from` of dist/, null when it leads elsewhere or nowhere. */
function sitePath(url, from, host) {
  try {
    const at = new URL(url.trim(), `${SITE}/${from}`);
    return /^https?:$/.test(at.protocol) && (at.host === new URL(SITE).host || at.host === host) ? decodeURIComponent(at.pathname) : null;
  } catch {
    return null;
  }
}

/**
 * The problems of an HTML file of dist/ other than the page: each address of it that leads there.
 * @param {string} html
 * @param {string} from its path in dist/
 * @param {string} host the site's host (zurp-o-matic.yml `site`)
 * @returns {string[]}
 */
export const notFoundLinkProblems = (html, from, host) =>
  [...new Set(addresses(html))]
    .filter((url) => ['/404', `/${NOT_FOUND_PAGE}`].includes(sitePath(url, from, host)))
    .map((url) => `dist/${from}: a link to the not-found page, ${url} — no page leads to it`);
