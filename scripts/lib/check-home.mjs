// What the top of the home page of dist/ must be: the zUrp Embedded badge as its visible title.
//
// Pure check, called by scripts/check-dist.mjs on dist/index.html and tested by test/home.test.mjs.
// It returns the list of its problems, empty when the page keeps its badge. No import but
// scripts/lib/check-shell.mjs (itself without a dependency): the tests run without the site's
// dependencies.
//
// THE RULE (ticket #15): the page has exactly one <h1>, visible (not the `z2-sr-only` class that hid
// it before, no `hidden`, no `aria-hidden`), before the page's <main> (the pitch and the shelves
// stay under it); in it, exactly one image, the one marked `data-home-badge` (src/pages/index.astro),
// whose alt text is the site's name (content/site.yml `name`) and whose every file — its `src` and
// each `srcset` candidate — is a WebP re-encoded by Astro from the badge, the source file named
// HOME_BADGE (src/assets/brand/zurp-embedded-badge.png): Astro names its variants
// `/_astro/<source name>.<hash>.webp`.

import { textOf } from './check-shell.mjs';

/** The name of the badge's source file, without its extension (src/assets/brand/). */
export const HOME_BADGE = 'zurp-embedded-badge';

function attributesOf(text) {
  const out = {};
  for (const [, name, , dq, sq, bare] of text.matchAll(/([^\s=/>]+)(\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    out[name.toLowerCase()] = textOf(dq ?? sq ?? bare ?? '');
  }
  return out;
}

/** The file name a URL of the page points to: its last path segment. */
const fileOf = (url) => url.split(/[?#]/)[0].split('/').pop();

/**
 * The problems of the top of the home page.
 * @param {string} html the home page (dist/index.html)
 * @param {string} where the page, for the messages
 * @param {{ name: string, badge?: string }} want the site's name (content/site.yml `name`) and the
 *   badge's source file name without its extension (HOME_BADGE by default)
 * @returns {string[]}
 */
export function homeBadgeProblems(html, where, { name, badge = HOME_BADGE }) {
  const problems = [];
  const h1s = [...html.matchAll(/<h1\b([^>]*)>([\s\S]*?)<\/h1\s*>/gi)];
  if (h1s.length !== 1) return [`${where}: ${h1s.length} <h1>, expected exactly one, the badge`];
  const [h1] = h1s;
  const attrs = attributesOf(h1[1]);
  if (/(^|\s)z2-sr-only(\s|$)/.test(attrs.class ?? '')) problems.push(`${where}: the <h1> is hidden (class z2-sr-only)`);
  if ('hidden' in attrs) problems.push(`${where}: the <h1> is hidden (hidden attribute)`);
  if (attrs['aria-hidden'] === 'true') problems.push(`${where}: the <h1> is hidden from screen readers (aria-hidden)`);
  const main = html.search(/<main\b/i);
  if (main !== -1 && main < h1.index) problems.push(`${where}: the <h1> comes after <main>, expected at the top of the page`);

  const imgs = [...h1[2].matchAll(/<img\b([^>]*)>/gi)].map((m) => attributesOf(m[1]));
  const marked = imgs.filter((a) => 'data-home-badge' in a);
  if (imgs.length !== 1 || marked.length !== 1) {
    problems.push(`${where}: the <h1> holds ${imgs.length} image(s), ${marked.length} marked data-home-badge; expected exactly one, the badge`);
    return problems;
  }
  const [img] = marked;
  if (img.alt !== name) problems.push(`${where}: the badge's alt text is "${img.alt ?? ''}", expected the site's name "${name}"`);
  const urls = [img.src ?? '', ...(img.srcset ?? '').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean)];
  for (const url of urls) {
    const file = fileOf(url);
    if (!file.startsWith(`${badge}.`) || !file.endsWith('.webp')) {
      problems.push(`${where}: the badge's image "${url}" is not a WebP re-encoded from ${badge} (expected ${badge}.<hash>.webp)`);
    }
  }
  return problems;
}
