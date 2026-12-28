// The fonts of the pages, served by the site itself (src/assets/fonts/pages/): what dist/ must hold of
// them. Pure checks, called by scripts/check-dist.mjs on the pages and the stylesheets of dist/ and
// tested by test/fonts.test.mjs; each returns the list of its problems, empty when dist/ keeps the rules.
//
// THE RULES:
//   - NO OTHER HOST (hostProblems, cssHostProblems): no <link> of a page loads a stylesheet or a font
//     from another host, nor preloads or prefetches from it, nor opens a connection to it in advance
//     (preconnect, dns-prefetch); no stylesheet nor style of a page imports from another host or names
//     a file of it (`@import`, `url()`). The rest of a page — its links a reader follows, its og:* and
//     canonical addresses — is not a load.
//   - THE FILES (fontFileProblems): every file an @font-face rule names is a file of dist/, a WOFF2.
// Which families, weights and widths a page must load is the charte's: scripts/lib/check-charte.mjs,
// fontRequestProblems, on the CSS the page loads itself (pageCss, below).

import { closing, splitTop } from './check-style.mjs';

const withoutComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const unquote = (text) => text.trim().replace(/^(["'])([\s\S]*)\1$/, '$2');
const decode = (text) => text.replace(/&quot;|&#34;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;|&#38;/g, '&');

/** Each URL a piece of CSS names with `url()`, in its order. */
export const cssUrls = (css) =>
  [...withoutComments(css).matchAll(/\burl\(\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^)]*?))\s*\)/gi)].map((m) => m[1] ?? m[2] ?? m[3]);

/** Where the address `url`, read in the file `from` of dist/, leads: a URL, null when it is none. */
const SITE = 'https://site.invalid';
function resolved(url, from) {
  try {
    return new URL(url.trim(), `${SITE}/${from}`);
  } catch {
    return null;
  }
}
/** The path in dist/ of an address of the site, null for another host's or one that is no file (data:). */
function distPath(url, from, host) {
  const at = resolved(url, from);
  if (!at || !/^https?:$/.test(at.protocol) || (at.host !== new URL(SITE).host && at.host !== host)) return null;
  return decodeURIComponent(at.pathname).replace(/^\/+/, '');
}
/** Whether an address leads out of the site: another host's, or one that cannot be read. */
function leaves(url, from, host) {
  const at = resolved(url, from);
  if (!at) return true;
  return /^(https?|wss?|ftp):$/.test(at.protocol) && distPath(url, from, host) === null;
}

/** The attributes of a tag: { name: value }, the names in lower case, the values decoded. */
function attributes(tag) {
  const out = {};
  for (const [, name, a, b, c] of tag.replace(/^<[a-z][\w-]*/i, '').matchAll(/([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    out[name.toLowerCase()] ??= decode(a ?? b ?? c ?? '');
  }
  return out;
}
const TAG = (name) => new RegExp(`<${name}\\b(?:"[^"]*"|'[^']*'|[^"'>])*>`, 'gi');
const relOf = (attrs) => (attrs.rel ?? '').toLowerCase().split(/\s+/).filter(Boolean);

// --- No other host --------------------------------------------------------------------------------

/** The `rel` of a <link> that loads, or prepares to load, what it names. */
const LOADING = new Set(['stylesheet', 'preconnect', 'dns-prefetch', 'preload', 'modulepreload', 'prefetch', 'prerender']);

/**
 * The problems of a piece of CSS: each file of another host it loads.
 * @param {string} css
 * @param {string} from its file's path in dist/ (a page's, for its own styles)
 * @param {string} host the site's host (zurp-o-matic.yml `site`)
 * @returns {string[]}
 */
export function cssHostProblems(css, from, host) {
  const text = withoutComments(css);
  const imports = [...text.matchAll(/@import\s+(?:"([^"]*)"|'([^']*)')/gi)].map((m) => m[1] ?? m[2]);
  return [...new Set([...imports, ...cssUrls(text)])]
    .filter((url) => leaves(url, from, host))
    .map((url) => `dist/${from}: its CSS loads ${url} from another host — the site serves its own fonts and styles`);
}

/**
 * The problems of a page: each of its <link> that loads from another host or connects to it in
 * advance — in a <noscript> too —, and each file of another host its own styles load.
 * @param {string} html
 * @param {string} from the page's path in dist/
 * @param {string} host the site's host
 * @returns {string[]}
 */
export function hostProblems(html, from, host) {
  const text = html.replace(/<!--[\s\S]*?-->/g, '');
  const problems = [];
  for (const [tag] of text.matchAll(TAG('link'))) {
    const attrs = attributes(tag);
    const rel = relOf(attrs).filter((r) => LOADING.has(r));
    if (rel.length === 0 || attrs.href === undefined || !leaves(attrs.href, from, host)) continue;
    problems.push(`dist/${from}: a <link rel="${rel.join(' ')}"> goes to another host, ${attrs.href} — the site serves its own fonts and styles`);
  }
  return [...problems, ...cssHostProblems(ownStyles(text), from, host)];
}

// --- The rules a page loads -------------------------------------------------------------------------

/** The CSS of a page's <style> elements and style="" attributes, decoded. */
const ownStyles = (html) =>
  [
    ...[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]),
    ...[...html.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map((m) => decode(m[1] ?? m[2])),
  ].join('\n');

const onScreen = (media) => media === undefined || /^\s*(all|screen)?\s*$/i.test(media);

/**
 * The CSS a page loads by itself for every reader: the stylesheets of the site it links and its
 * <style> elements, one entry each — neither a sheet of dist/ it does not link, nor a preload, an
 * alternate, disabled or print stylesheet, nor what lies in a comment, a <noscript> or a <template>.
 * @param {string} html
 * @param {string} from the page's path in dist/
 * @param {{ host: string, read: (path: string) => string | null }} site `read`: a file of dist/, null when it has none
 * @returns {Array<{ from: string, css: string }>}
 */
export function pageCss(html, from, { host, read }) {
  const text = html.replace(/<!--[\s\S]*?-->|<(noscript|template|script)\b[\s\S]*?<\/\1\s*>/gi, '');
  const out = [];
  for (const [tag] of text.matchAll(TAG('link'))) {
    const attrs = attributes(tag);
    const rel = relOf(attrs);
    if (!rel.includes('stylesheet') || rel.includes('alternate') || attrs.disabled !== undefined || !onScreen(attrs.media)) continue;
    const path = distPath(attrs.href ?? '', from, host);
    const css = path === null ? null : read(path);
    if (css !== null) out.push({ from: path, css });
  }
  for (const [, tag, css] of text.matchAll(/(<style\b[^>]*>)([\s\S]*?)<\/style>/gi)) if (onScreen(attributes(tag).media)) out.push({ from, css });
  return out;
}

const WEIGHTS = { normal: 400, bold: 700 };
const STRETCHES = { 'ultra-condensed': 50, 'extra-condensed': 62.5, condensed: 75, 'semi-condensed': 87.5, normal: 100, 'semi-expanded': 112.5, expanded: 125, 'extra-expanded': 150, 'ultra-expanded': 200 };
/** The range of a descriptor: one value or two, words read by `words`. */
function range(value, words) {
  const [lo, hi = lo] = value.trim().toLowerCase().split(/\s+/).map((v) => words[v] ?? parseFloat(v));
  return [lo, hi];
}

/** The code points of a `unicode-range`: [first, last] each, sorted (`U+??` is U+0-FF); all of them without one. */
function unicodeRange(value) {
  if (value === undefined) return [[0, 0x10ffff]];
  return value
    .split(',')
    .map((part) => part.trim().replace(/^u\+/i, ''))
    .map((part) => {
      const [lo, hi = lo] = part.split('-');
      return [parseInt(lo.replaceAll('?', '0'), 16), parseInt(hi.replaceAll('?', 'f'), 16)];
    })
    .sort((a, b) => a[0] - b[0]);
}

/**
 * The @font-face rules of a stylesheet that hold whatever the screen: those outside any at-rule.
 * @param {string} css as written or as minified
 * @returns {Array<{ family: string, style: string, weight: number[], stretch: number[], display: string, unicodeRange: number[][], urls: string[] }>}
 */
export function fontFaces(css) {
  const text = withoutComments(css);
  const faces = [];
  for (let i = 0, open = text.indexOf('{'); open >= 0; open = text.indexOf('{', i)) {
    const prelude = text.slice(i, open).split(';').pop().trim();
    const end = closing(text, open);
    if (/^@font-face$/i.test(prelude)) {
      const d = {};
      for (const declaration of splitTop(text.slice(open + 1, end), ';')) {
        const [, name, value] = declaration.match(/^([-\w]+)\s*:\s*([\s\S]*)$/) ?? [];
        if (name) d[name.toLowerCase()] = value.trim();
      }
      faces.push({
        family: unquote(d['font-family'] ?? ''),
        style: (d['font-style'] ?? 'normal').toLowerCase(),
        weight: range(d['font-weight'] ?? 'normal', WEIGHTS),
        stretch: range(d['font-stretch'] ?? d['font-width'] ?? 'normal', STRETCHES),
        display: (d['font-display'] ?? 'auto').toLowerCase(),
        unicodeRange: unicodeRange(d['unicode-range']),
        urls: cssUrls(d.src ?? ''),
      });
    }
    i = end + 1;
  }
  return faces;
}

// --- The files --------------------------------------------------------------------------------------

/**
 * The files the @font-face rules of a stylesheet name, by their path in dist/ (null: not the site's).
 * @returns {Array<{ url: string, path: string | null }>}
 */
export const fontFiles = (css, from, host) => [...new Set(fontFaces(css).flatMap((f) => f.urls))].map((url) => ({ url, path: distPath(url, from, host) }));

/**
 * The problems of the files a stylesheet's @font-face rules name: each a WOFF2 of dist/.
 * @param {string} css
 * @param {string} from its path in dist/
 * @param {{ host: string, bytes: (path: string) => Buffer | null }} site `bytes`: a file of dist/, null when it has none
 * @returns {string[]}
 */
export function fontFileProblems(css, from, { host, bytes }) {
  const problems = [];
  for (const { url, path } of fontFiles(css, from, host)) {
    const file = path === null ? null : bytes(path);
    if (file === null) problems.push(`dist/${from}: the font ${url} is not a file of dist/`);
    else if (file.subarray(0, 4).toString('latin1') !== 'wOF2') problems.push(`dist/${path}, a font of dist/${from}, is not a WOFF2`);
  }
  return problems;
}
