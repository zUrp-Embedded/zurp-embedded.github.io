// What the site makes of a product's manual: the files each tab shows, their Markdown rendered for
// the block of the product page that shows it, what it reports of the manual, the images it serves and
// their paths in dist/, the tabs and their titles of content/site.yml.
//
// The engine (zurp-o-matic/catalog/manual.mjs) reads the manual of a member and delivers it as
// written: every file `<name>.<lang>.md`, whatever its name, in every language it is written in, the
// images they show in their original bytes (beside the snapshot, zurp-o-matic/catalog/loader.mjs
// manualFile), and the problems it finds (a `.md` not named `<name>.<lang>.md`, an image absent or
// outside 9_Assets/: `manual-left-out`). Choosing the names that are tabs, rendering their files, judging its writing and serving its images are the site's: the rules below are zUrp
// Embedded's. Plain JavaScript, so that the page (src/pages/[slug]/index.astro, through
// src/lib/sheet-page.mjs), the route of the images (src/pages/[slug]/manual/[file].ts), the site's
// interpretation (src/lib/interpretation.mjs, for the problems below), the post-build guard
// (scripts/check-dist.mjs) and the tests share it.
//
// THE PAGE SHOWS THE MANUAL (the human's decision of 2026-12-02: the README of a repository is its
// developers' documentation, the page of the site its users'): each tab of the vocabulary the product
// writes is a numbered block of the « Bureau of Measures » page, as « Measurements » and « File
// status » are, anchored by its id (`#overview`), and has its filing tab; the page shows one block at a
// time, the one the anchor of the address chooses — CSS alone, without JavaScript (ticket #81,
// src/pages/[slug]/index.astro) —, so a link to another file of the manual opens its block. Where the
// blocks stand among the sections of the sheet is src/lib/sheet-page.mjs's.
//
// THE NAMES (the vocabulary of the tabs, content/site.yml `product.manual.tabs`): a file the engine
// delivers under a name that is no tab of the vocabulary (`api.en.md`, `notes.en.md`) is no file of
// the manual for the site: never published, nor its images, and reported by the site
// (`org-notice`), as § 7 of the guide promises (« signalé au build »).
//
// THE LANGUAGES (zurp-o-matic 7ec8e70, the human's rule of 2026-12-04): every file of a tab the
// engine delivered is the site's, whatever its language — none is left out for it; a tab without
// English or without French is named in the product's notice (src/lib/expected-languages.mjs). A
// tab written in two languages or more is in its block in each of them, through the engine's
// mechanism of languages (src/lib/languages.mjs: a group, a version per file), and the reader sees
// one: theirs, else English, else the first the tab writes. A tab written in one language is one
// content, shown to every reader as it is; written in another language than English, the line of
// content/site.yml `product.manual.fallback.<lang>` says so above it, when the site has one for that
// language (src/lib/sheet-page.mjs). The images of every file are served.
//
// THE NORM OF WRITING (§ 7 of the guide): no H1, the sections of a manual start at `##`. An H1 of a
// file of a tab is reported by the site's interpretation (`org-notice`: nothing is left out),
// as markdown-it — the renderer of content/ — reads it, and rendered like any other heading, under
// the block's title (THE RENDERING, below). The engine examines no heading.
//
// THE BLOCKS (manualTabs): one per tab of the vocabulary the manual has a file of, with every file of
// it, in the order of the vocabulary; no block without a file. A product with something to install but no setup.*.md has no Setup block:
// only a file makes a block, and the product page builds no Install block today. Their titles are
// the site's (content/site.yml, `product.manual.tabs[].title`), never the product's.
//
// THE RENDERING (manualHtml), the file's Markdown as written (CommonMark and its tables, markdown-it):
//   - its front matter is not there: the engine delivers it without;
//   - NO HTML INTERPRETED (`html: false`): a tag written in a manual shows as text — the manuals are
//     third-party content rendered on the site's origin;
//   - THE HEADINGS fall under the block's title, an <h2>: the first level of the file is an <h3>,
//     and each heading one level under the nearest one above it of a higher level, never skipping a
//     level (`##` then `####` are an <h3> then an <h4>; a `#` then `##`, an <h3> then an <h4>), never
//     past <h6>. The page keeps one <h1>, the product's name;
//   - THE ANCHOR OF A HEADING is GitHub's in the file (fileHeadings, below: `## Câblage` is
//     `#câblage`, a second one `#câblage-1`), so that a link written for GitHub works on the page
//     too. Its id on the page is `<tab>.<lang>.<anchor>` (`setup.fr.câblage`): the page holds every
//     tab in every language, and two files may have the same heading. No other id of the page has a
//     `.`, nor does a tab's name or a language: an id is unique, and the public anchor of a block
//     (`#setup`) stays the block's, whatever heading a file writes;
//   - THE LINKS. An in-page link (`[wiring](#wiring)`): to the heading of its own file that has that
//     anchor, else to the anchor of the page of that name (pageAnchors: a block, the conditions);
//     with neither, its text is shown without a link, and reported (`org-notice`, manualProblems).
//     To another file of the manual (`[Setup](setup.en.md)`, whatever its language), whose tab is a
//     block of the page: the heading its `#fragment` names in that file, else the block (`#setup`) —
//     the block too when no reader of the text sees that file (`setup.fr.md#câblage` in an English
//     text, with a setup.en.md: the French heading is hidden from whoever reads the link). When only
//     some see it (a text written in one language, read by everyone), the heading: the others, from
//     whom it is hidden, arrive as by an address shared in the other language, at the heading of the same
//     place in theirs, else at its block (src/lib/heading-arrival.mjs). Any other
//     relative link — a file of the repository, a file of the manual the page does not show — that
//     file on GitHub (`<repo>/blob/HEAD/<path>`, its `#fragment` kept); one that climbs out of the
//     repository, the repository; an absolute link, as written;
//   - THE IMAGES: each one the engine delivered, at its served path (manualImageUrlPath, below), its
//     size as read, lazily loaded; one the engine left out (absent, outside 9_Assets/: reported by
//     it), not shown — a paragraph left with nothing, dropped, and the link around it if nothing else
//     is in it (below). An image the renderer meets that the
//     engine neither delivered nor reported fails the build, named: shown nowhere and reported
//     nowhere would be a silent loss (the engine's contract, zurp-o-matic/catalog/manual.mjs);
//   - NO EMPTY LINK: a link with neither a text nor an image to show is no link on the page, whatever
//     emptied it — its image left out (`[![view](gone.png)](https://…)`), or its author (`[](https://…)`,
//     a formatting around nothing) —: a stop of the Tab key that says nothing. A link that holds a text
//     too keeps its text and its target; one that shows an image keeps it, whatever its alt text;
//   - A TABLE in a frame of its own (`<div class="manual-frame">`), the table of class `manual-table`,
//     its cells `manual-cell`: the frame scrolls across a table wider than the page, and no rule of
//     the manual reaches another table of the page by its tag (scripts/lib/check-style.mjs,
//     fileTableProblems). A BLOCK OF CODE is its own frame, its <pre>. Each frame is a stop of the Tab
//     key with a role and a name in the reader's language (src/lib/frame-names.mjs).
//
// THE IMAGES SERVED (manualImages): each image a file of a tab of the vocabulary shows, that
// the engine delivered, decoded and re-encoded as WebP under the 600 KB ceiling of
// scripts/check-dist.mjs (encodeManualImage: never wider than MANUAL_IMAGE_WIDTH, never enlarged,
// orientation applied — an original is never served as is). PATHS IN dist/:
// <slug>/manual/<id>.webp, <id> the start of the SHA-256 of the original: it changes as soon as the
// image does (Pages caches 10 minutes).

import { posix } from 'node:path';
import GithubSlugger from 'github-slugger';
import MarkdownIt from 'markdown-it';
import sharp from 'sharp';
import { MANUAL_FILE_NAME, imageTarget, isAbsoluteRef, resolveInRepo, splitRef } from '../../zurp-o-matic/catalog/manual.mjs';
import { ANCHORS, manualContentOf, manualTabIds } from './content.mjs';
import { framesOf } from './frame-names.mjs';
import { readIn } from './languages.mjs';

/** The ceiling of scripts/check-dist.mjs (600 KB), with a margin: every image served stays under it. */
export const MANUAL_IMAGE_MAX_BYTES = 560 * 1024;
/** Widest image served: the manual's column is under 700 px, so twice that covers dense screens. */
export const MANUAL_IMAGE_WIDTH = 1600;
/** Re-encoding attempts, until one is under MANUAL_IMAGE_MAX_BYTES: [max width, WebP quality]. */
const ENCODINGS = [
  [MANUAL_IMAGE_WIDTH, 80],
  [MANUAL_IMAGE_WIDTH, 68],
  [1280, 64],
  [1024, 60],
  [800, 56],
  [640, 50],
];

/**
 * The files of the manual of tab `id`: every file of that name the engine delivered, in its order,
 * one per language — none when it delivered none.
 * @param {null | undefined | { tabs: Array<{ id: string, files: Array<{ lang: string, file: string, markdown: string, images: Array<{ src: string, target: string | null }> }> }> }} manual
 * @param {string} id
 */
export function manualFilesOf(manual, id) {
  return manual?.tabs.find((t) => t.id === id)?.files ?? [];
}

/**
 * The file of tab `id` a reader of `lang` reads: the one in `lang`, else the one the page shows
 * without JavaScript (English, else the first the tab writes; src/lib/languages.mjs, readIn) — or
 * null when the tab has none.
 * @param {Parameters<typeof manualFilesOf>[0]} manual
 * @param {string} id
 * @param {string | null} [lang] null: the page without JavaScript
 */
export function manualFileIn(manual, id, lang = null) {
  const files = manualFilesOf(manual, id);
  if (!files.length) return null;
  const pick = readIn(files.map((f) => f.lang), lang);
  return files.find((f) => f.lang === pick);
}

/**
 * The tabs of a product's manual the page shows, each a block of it, in order: null without a file
 * of a tab of the vocabulary. Each: its id (its anchor) and its files, one per language, in the
 * engine's order — the language and the path of each.
 * @param {{ manual?: Parameters<typeof manualFilesOf>[0] }} product
 * @param {readonly string[]} [order] the ids of the vocabulary (default: content/site.yml's)
 * @returns {null | Array<{ id: string, files: Array<{ lang: string, file: string }> }>}
 */
export function manualTabs(product, order) {
  const shown = (order ?? manualTabIds()).flatMap((id) => {
    const files = manualFilesOf(product.manual, id);
    return files.length ? [{ id, files: files.map((f) => ({ lang: f.lang, file: f.file })) }] : [];
  });
  return shown.length ? shown : null;
}

const markdown = new MarkdownIt({ html: false, linkify: false, typographer: false });
/** Reads the text of a heading as GitHub shows it, for its anchor alone (fileHeadings): a tag in it is no text there. Renders nothing. */
const asOnGitHub = new MarkdownIt({ html: true, linkify: false, typographer: false });

/** The text of a heading as GitHub reads it for its anchor: its code and its links' text, no tag, no image. */
const headingText = (content, env) =>
  asOnGitHub.parseInline(content, env)[0].children.map((t) => (t.type === 'text' || t.type === 'code_inline' ? t.content : t.type.endsWith('break') ? '\n' : '')).join('');

/**
 * The headings of a file of tab `id`, in order: the token that opens each, and its anchor on GitHub
 * — its text in lower case, the punctuation out, each space a `-`, `-1`, `-2`… after one already
 * taken (github-slugger). An anchor may be empty (a heading of punctuation alone): it has no id.
 * @param {string} id
 * @param {{ lang: string }} file
 * @param {any[]} tokens its Markdown, parsed
 * @param {object} env what the parse kept (its link references)
 * @returns {Array<{ token: any, anchor: string, id: string | null }>}
 */
function fileHeadings(id, file, tokens, env) {
  const slugger = new GithubSlugger();
  return tokens.flatMap((token, i) => {
    if (token.type !== 'heading_open') return [];
    const anchor = slugger.slug(headingText(tokens[i + 1].content, env));
    return [{ token, anchor, id: anchor ? `${id}.${file.lang}.${anchor}` : null }];
  });
}

/** The id on the page of each heading of a file of tab `id`, by its anchor on GitHub. */
function headingIds(id, file) {
  const env = {};
  return idsByAnchor(fileHeadings(id, file, markdown.parse(file.markdown, env), env));
}
const idsByAnchor = (headings) => new Map(headings.filter((h) => h.id).map((h) => [h.anchor, h.id]));

/** The name a `#fragment` gives: percent-decoded, as the browser and GitHub read it. */
function fragmentName(fragment) {
  try {
    return decodeURIComponent(fragment.slice(1));
  } catch {
    return fragment.slice(1);
  }
}

/**
 * The anchors of the page of `product` a manual may link by their name: each block — of the manual
 * (`blocks`), of the sheet —, its title, and the sentence of the conditions of measurement.
 * @param {{ measurements?: unknown, fileStatus?: unknown }} product with the site's interpretation
 * @param {readonly string[]} blocks the ids of the tabs that are blocks of the page
 * @returns {Set<string>}
 */
export function pageAnchors(product, blocks) {
  const all = [...blocks, ...(product.measurements ? [ANCHORS.measurements] : []), ...(product.fileStatus ? [ANCHORS.status] : [])];
  return new Set([...all.flatMap((id) => [id, `${id}-title`]), ...(product.measurements ? [ANCHORS.conditions] : [])]);
}

/** The id an in-page link (`#…`) of a file goes to (THE LINKS, above), or null: neither a heading of the file nor an anchor of the page. */
function inPageTarget(href, headings, anchors) {
  const name = fragmentName(href);
  return headings.get(name) ?? (anchors.has(name) ? name : null);
}

/** Whether a reader of some language sees both files, `file` in the tab `id` and `other` in the tab `otherId`. */
function seenTogether(manual, id, file, otherId, other) {
  const langs = [null, ...[...manualFilesOf(manual, id), ...manualFilesOf(manual, otherId)].map((f) => f.lang)];
  return langs.some((lang) => manualFileIn(manual, id, lang) === file && manualFileIn(manual, otherId, lang) === other);
}

/**
 * What the site reports of a product's manual (the rules above), as problems of its interpretation
 * (zurp-o-matic/catalog/interpretation.mjs), in the order of the manual: a file whose name is no tab
 * of the vocabulary (`org-notice`: never published), an H1 of a file of a tab, in any language
 * (`org-notice`, one per heading), an in-page link of such a file that leads nowhere (`org-notice`,
 * one per anchor of the file: its text is shown without a link). The languages a tab misses are not
 * said here, but in the one notice of the product (src/lib/expected-languages.mjs).
 * @param {{ origin: string, manual?: Parameters<typeof manualFilesOf>[0], measurements?: unknown, fileStatus?: unknown }} product
 *   its measurements and its file status as the site's interpretation judged them: the anchors of their sections
 * @param {readonly string[]} [order] the ids of the vocabulary (default: content/site.yml's)
 * @returns {Array<{ kind: 'org-notice', release: null, file: string, field: null, message: string }>}
 */
export function manualProblems(product, order) {
  const tabIds = order ?? manualTabIds();
  const anchors = pageAnchors(product, (manualTabs(product, tabIds) ?? []).map((t) => t.id));
  const problems = [];
  for (const tab of product.manual?.tabs ?? []) {
    if (!tabIds.includes(tab.id)) {
      for (const f of tab.files) {
        problems.push({ kind: 'org-notice', release: null, file: f.file, field: null, message: `${product.origin}, ${f.file}: ${JSON.stringify(tab.id)} is no tab of the manual (${tabIds.join(', ')}) — not published` });
      }
      continue;
    }
    for (const f of tab.files) {
      const env = {};
      const tokens = markdown.parse(f.markdown, env);
      tokens.forEach((t, i) => {
        if (t.type !== 'heading_open' || t.tag !== 'h1') return;
        problems.push({ kind: 'org-notice', release: null, file: f.file, field: null, message: `${product.origin}, ${f.file}: a level-1 heading (# ${tokens[i + 1].content}) — the sections of a manual start at ##` });
      });
      const headings = idsByAnchor(fileHeadings(tab.id, f, tokens, env));
      const nowhere = [...inlineTokens(tokens)]
        .map(({ token }) => (token.type === 'link_open' ? (token.attrGet('href') ?? '') : ''))
        .filter((href) => href.startsWith('#') && inPageTarget(href, headings, anchors) === null)
        .map(fragmentName);
      for (const name of new Set(nowhere)) {
        problems.push({ kind: 'org-notice', release: null, file: f.file, field: null, message: `${product.origin}, ${f.file}: the link to ${JSON.stringify(`#${name}`)} leads to no heading of the file nor anchor of the page — its text is shown without a link` });
      }
    }
  }
  return problems;
}

/** The published name of an image of a manual: it changes as soon as its original does. */
export const manualImageName = (sha256) => `${sha256.slice(0, 16)}.webp`;

/**
 * The images of a product's manual the site serves, in the order the engine delivered them: each
 * image a file of a tab of the vocabulary shows, in any language, that the engine delivered — its published
 * `name`, its path in the repository (`source`), the file and SHA-256 of its original beside the
 * snapshot (`file`, `sha256`).
 * @param {{ manual?: null | { tabs: Array<{ id: string, files: Array<{ lang: string, images: Array<{ target: string | null }> }> }>, images: Array<{ source: string, file: string, sha256: string }> } }} product
 * @param {readonly string[]} [order] the ids of the vocabulary (default: content/site.yml's)
 * @returns {Array<{ name: string, source: string, file: string, sha256: string }>}
 */
export function manualImages(product, order) {
  const manual = product.manual;
  if (!manual) return [];
  const shown = new Set((order ?? manualTabIds()).flatMap((id) => manualFilesOf(manual, id).flatMap((f) => f.images.map((i) => i.target))));
  return manual.images.filter((i) => shown.has(i.source)).map((i) => ({ name: manualImageName(i.sha256), source: i.source, file: i.file, sha256: i.sha256 }));
}

/** The published path of an image of a manual, relative to the site root. */
export const manualImagePath = (slug, image) => `${slug}/manual/${image.name}`;

/** Its URL path on the site. */
export const manualImageUrlPath = (slug, image) => `/${manualImagePath(slug, image)}`;

/** The level of the first heading of a manual's text: the title of its block is an <h2>. */
export const MANUAL_HEADING_TOP = 3;
/** The classes of a table of a manual: its frame, the table, its cells. */
export const MANUAL_FRAME_CLASS = 'manual-frame';
export const MANUAL_TABLE_CLASS = 'manual-table';
export const MANUAL_CELL_CLASS = 'manual-cell';

/** The attributes of a frame (manualHtml gives them to its token, `meta.frame`), written in its tag. */
const frameTag = (token) => Object.entries(token.meta?.frame ?? {}).map(([name, value]) => ` ${name}="${markdown.utils.escapeHtml(value)}"`).join('');
markdown.renderer.rules.table_open = (tokens, idx, options, env, self) => `<div class="${MANUAL_FRAME_CLASS}"${frameTag(tokens[idx])}>\n${self.renderToken(tokens, idx, options)}`;
markdown.renderer.rules.table_close = (tokens, idx, options, env, self) => `${self.renderToken(tokens, idx, options)}</div>\n`;

for (const type of ['fence', 'code_block']) {
  const rule = markdown.renderer.rules[type];
  markdown.renderer.rules[type] = (tokens, idx, options, env, self) => rule(tokens, idx, options, env, self).replace(/^<pre/, () => `<pre${frameTag(tokens[idx])}`);
}

/** Whether a text shows something: a character that is no blank, no control and no format character (a zero-width space). */
export const showsText = (text) => /[^\s\p{Z}\p{Cc}\p{Cf}]/u.test(text);
/** Whether an inline token shows something of its own: an image, a text, a code. */
const shows = (token) => token.type === 'image' || ((token.type === 'text' || token.type === 'code_inline') && showsText(token.content));

/**
 * Takes the links that show nothing out of an inline token list (NO EMPTY LINK, above), with the
 * formatting inside them; their blanks stay.
 * @param {any[]} list changed in place
 * @returns {boolean} whether one was
 */
function dropEmptyLinks(list) {
  let dropped = false;
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i].type !== 'link_open') continue;
    const end = list.findIndex((t, k) => k > i && t.type === 'link_close');
    const inside = list.slice(i + 1, end);
    if (inside.some(shows)) continue;
    list.splice(i, end - i + 1, ...inside.filter((t) => t.nesting === 0));
    dropped = true;
  }
  return dropped;
}

/** A path of a repository on GitHub, or the repository itself for its root. */
const onGitHub = (repo, path) => (path ? `${repo.replace(/\/+$/, '')}/blob/HEAD/${path.split('/').map(encodeURIComponent).join('/')}` : repo);

/** Every inline token of a token list, with the list that holds it. */
function* inlineTokens(tokens) {
  for (const t of tokens) {
    if (t.children) for (const token of t.children) yield { token, list: t.children };
  }
}

/**
 * The HTML of a file of tab `id` on the page of `product`, rendered (THE RENDERING, above): the one
 * a reader of `lang` reads (manualFileIn). Fails, naming the file and the image, on an image the engine
 * neither delivered nor reported.
 * @param {{ slug: string, repo: string, measurements?: unknown, fileStatus?: unknown, manual?: null | { tabs: Array<{ id: string, files: Array<{ lang: string, file: string, markdown: string, images: Array<{ src: string, target: string | null }> }> }>, images: Array<{ source: string, sha256: string, width: number, height: number }> } }} product
 * @param {string} id a tab the page shows
 * @param {readonly string[]} blocks the ids of the tabs that are blocks of the page: a link to one of their files stays on the page
 * @param {string | null} [lang] the reader's language; null: the file the page shows without JavaScript
 * @returns {string}
 */
export function manualHtml(product, id, blocks, lang = null) {
  const file = manualFileIn(product.manual, id, lang);
  if (!file) throw new Error(`manual: ${product.slug} shows no file of the tab ${JSON.stringify(id)}`);
  const dir = posix.dirname(file.file);
  const env = {};
  const tokens = markdown.parse(file.markdown, env);

  // The headings: their ids, from their text as written.
  const headings = fileHeadings(id, file, tokens, env);
  for (const h of headings) if (h.id) h.token.attrSet('id', h.id);
  const ownIds = idsByAnchor(headings);
  const anchors = pageAnchors(product, blocks);

  // The headings, under the block's title: each one level under the nearest higher one above it.
  const above = [];
  tokens.forEach((t, i) => {
    if (t.type !== 'heading_open') return;
    const level = Number(t.tag.slice(1));
    while (above.length && above.at(-1) >= level) above.pop();
    above.push(level);
    const tag = `h${Math.min(MANUAL_HEADING_TOP + above.length - 1, 6)}`;
    t.tag = tag;
    tokens.slice(i + 1).find((x) => x.type === 'heading_close').tag = tag;
  });

  // A table and its cells: classes of their own.
  for (const t of tokens) {
    if (t.type === 'table_open') t.attrJoin('class', MANUAL_TABLE_CLASS);
    else if (t.type === 'th_open' || t.type === 'td_open') t.attrJoin('class', MANUAL_CELL_CLASS);
  }

  // Their frames, and the blocks of code's: a stop, a role and a name each, numbered when several.
  const attributesOfFrame = framesOf((texts) => texts.manual.tabs.find((t) => t.id === id)?.title ?? id);
  for (const [kind, types] of [['table', ['table_open']], ['code', ['fence', 'code_block']]]) {
    const framed = tokens.filter((t) => types.includes(t.type));
    framed.forEach((t, i) => (t.meta = { ...t.meta, frame: attributesOfFrame(kind, framed.length > 1 ? i + 1 : null) }));
  }

  // The links and the images.
  const drop = [];
  for (const { token, list } of inlineTokens(tokens)) {
    if (token.type === 'link_open') {
      const href = token.attrGet('href') ?? '';
      if (href.startsWith('#')) {
        const to = inPageTarget(href, ownIds, anchors);
        if (to !== null) token.attrSet('href', `#${to}`);
        else drop.push({ token, list }, { token: list.slice(list.indexOf(token)).find((t) => t.type === 'link_close'), list });
        continue;
      }
      if (!href || href.startsWith('?') || isAbsoluteRef(href)) continue;
      const { path, suffix } = splitRef(href);
      const target = resolveInRepo(path, dir);
      const name = target !== null && posix.dirname(target) === dir ? (posix.basename(target).match(MANUAL_FILE_NAME)?.[1] ?? null) : null;
      if (name !== null && blocks.includes(name)) {
        const other = manualFilesOf(product.manual, name).find((f) => f.file === target);
        const fragment = suffix.includes('#') ? fragmentName(suffix.slice(suffix.indexOf('#'))) : '';
        const heading = other && seenTogether(product.manual, id, file, name, other) ? headingIds(name, other).get(fragment) : undefined;
        token.attrSet('href', `#${heading ?? name}`);
      } else token.attrSet('href', target === null ? product.repo : `${onGitHub(product.repo, target)}${target && suffix.startsWith('#') ? suffix : ''}`);
    } else if (token.type === 'image') {
      const src = token.attrGet('src') ?? '';
      const target = imageTarget(src, dir);
      const image = target === null ? null : (product.manual.images.find((i) => i.source === target) ?? null);
      if (!image) {
        if (!file.images.some((i) => i.target === target)) {
          throw new Error(`manual: ${product.slug}, ${file.file}: the image ${JSON.stringify(src)} is neither delivered nor reported by the engine — it would be shown nowhere, and reported nowhere`);
        }
        drop.push({ token, list });
        continue;
      }
      token.attrSet('src', manualImageUrlPath(product.slug, { name: manualImageName(image.sha256) }));
      token.attrSet('width', String(image.width));
      token.attrSet('height', String(image.height));
      token.attrSet('loading', 'lazy');
      token.attrSet('decoding', 'async');
    }
  }
  for (const { token, list } of drop) list.splice(list.indexOf(token), 1);
  const lists = new Set(drop.map((d) => d.list));
  for (const t of tokens) if (t.children && dropEmptyLinks(t.children)) lists.add(t.children);
  // A paragraph left with nothing to show once they are dropped is dropped too.
  const blank = (inline) => inline?.type === 'inline' && lists.has(inline.children) && !inline.children.some(shows);
  const kept = tokens.filter((t, i, all) => {
    if (t.type === 'paragraph_open') return !blank(all[i + 1]);
    if (t.type === 'inline') return !(all[i - 1]?.type === 'paragraph_open' && blank(t));
    if (t.type === 'paragraph_close') return !(all[i - 2]?.type === 'paragraph_open' && blank(all[i - 1]));
    return true;
  });
  return markdown.renderer.render(kept, markdown.options, env);
}

/**
 * An image of a manual, as the site serves it: decoded and re-encoded as WebP under
 * MANUAL_IMAGE_MAX_BYTES (orientation applied, never enlarged). The engine delivered it decodable;
 * one that stays over the ceiling even at the smallest encoding fails the build, naming it.
 * @param {Buffer} source its original bytes
 * @param {string} where the image, for the message
 * @returns {Promise<Buffer>}
 */
export async function encodeManualImage(source, where) {
  for (const [width, quality] of ENCODINGS) {
    const data = await sharp(source).rotate().resize({ width, withoutEnlargement: true }).webp({ quality }).toBuffer();
    if (data.length <= MANUAL_IMAGE_MAX_BYTES) return data;
  }
  throw new Error(`manual: ${where} stays over ${MANUAL_IMAGE_MAX_BYTES} bytes even re-encoded at ${ENCODINGS.at(-1)[0]} px`);
}

/**
 * The texts of the tabs, from content/site.yml `product.manual`: `label` (the name the former tab
 * list had for screen readers, `{{product}}` the product's name), `tabs`, each tab's title by its id,
 * and `aboutTab`, the id of the tab that took the place of « About » (null: none). Fails
 * with the key named when the vocabulary is malformed (src/lib/content.mjs, manualContentOf).
 * @param {unknown} site content/site.yml, parsed
 * @returns {{ label: string, tabs: Record<string, string>, aboutTab: string | null }}
 */
export function manualTexts(site) {
  const { label, tabs, aboutTab } = manualContentOf(site);
  return { label, tabs: Object.fromEntries(tabs.map((t) => [t.id, t.title])), aboutTab };
}
