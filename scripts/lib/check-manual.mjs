// SOURCE: zurp-astronomics-site — what a product's page and its manual/ folder must be in dist/ after the build: the manual's tabs as the catalog says, the Install block in the Setup tab, the images in place; nothing of a manual without one
// AUTHOR: engineer
// DATE: 2026-10-20
// STATUS: active — ticket #111
// REVISED: 2026-10-21 (ticket #117) — the product's GitHub link (repoLinkProblems), on every product
//   page: on the row of the manual's tabs, beside the tab list and never in it; without a manual, the
//   same row with the link alone, under the pitch. The guard of a page without a manual is unchanged:
//   the link is no tab, its row no [data-manual]
// REVISED: 2026-10-21 (ticket #119) — the Setup tab is MANUAL_INSTALL_TAB (src/lib/content.mjs), the
//   tabs and their titles those of the vocabulary of content/site.yml, the tab that replaces « About »
//   the one it marks `replacesAbout` (`texts.aboutTab`); unpublishedProblems: no file of dist/ holds
//   the marker of the simulator's manual files that must not be published
//
// Pure checks, called by scripts/check-dist.mjs on every product of the built catalog and tested by
// test/manual.test.mjs. Each returns the list of its problems, empty when dist/ is as the catalog
// says (src/lib/manual.mjs). The product page shows the manual (ticket #49, the human's decision of
// 2026-12-02), and the site serves its images, checked here:
//   - THE BLOCKS OF THE PAGE (manualPageProblems): exactly the blocks of the manual the catalog
//     gives (src/lib/sheet-page.mjs, `manual`: one per tab of the vocabulary the product writes, in
//     its order), and no other — none without a manual. Each a <section> anchored by its tab's id
//     ([data-manual-block]), titled by the vocabulary, holding the file it shows rendered
//     ([data-manual-text], its text the one src/lib/manual.mjs renders, `lang` its language), the
//     line of a tab written in one language other than English ([data-manual-fallback]) exactly when
//     the model has one (src/lib/sheet-page.mjs); a tab written in two languages or more holds each of
//     them, and the page is checked once per language as its reader sees it
//     (scripts/lib/check-languages.mjs: each group of the engine's mechanism replaced by the version
//     of that language, else the one shown without JavaScript), the block holding the file that
//     reader reads (src/lib/manual.mjs, manualFileIn); nothing of it hidden (`hidden`, a `display: none` or `visibility: hidden` of its own; `aria-hidden="true"`
//     on the block or its text — the band's separator alone is a decoration hidden from a screen
//     reader): each block reads whole without a script once shown — the page shows one block at a
//     time, the one its anchor chooses, by CSS alone (ticket #81, scripts/lib/check-tabs.mjs), never
//     by an attribute of the block —; its headings under the block's <h2>, from
//     an <h3>, never skipping a level; each in-page link of it to an id of the page as its reader sees
//     it, or to one of a block of the manual in another language: a text written in one language is
//     read by everyone, and may link a heading of a file only some of them see (src/lib/manual.mjs,
//     seenTogether) — the others are taken on to its counterpart in theirs, else to its block
//     (src/lib/heading-arrival.mjs, checked by scripts/lib/check-arrival.mjs); no link of it
//     empty — neither a text nor an image: a stop of the Tab key that says nothing. The rendering takes
//     every such link out, its author's too (manualHtml), so that this refuses the site's work alone,
//     never a project's words;
//   - THE manual/ FOLDER (dist/<slug>/manual/): exactly the images the site serves of the manual
//     (manualImages: those the files it shows show, that the engine delivered), each a WebP — the
//     site's re-encoding, never the original the engine delivered, byte for byte; no folder without
//     one;
//   - NO ORIGINAL: no file of dist/ is the original of an image the engine delivered, byte for byte
//     (manualOriginalProblems) — Astro copies the original of an imported image unless it goes
//     through its pipeline (src/pages/[slug]/manual/[file].ts says why);
//   - NOTHING UNPUBLISHED: no text file of dist/ holds the marker of the simulator's manual files
//     the site must not publish.
// The weight of every image of dist/ (600 KB) is checked by scripts/check-dist.mjs, on every image.
// The product's repository link, checked here since ticket #117, is checked with the page
// (scripts/lib/check-page.mjs, repoLinkProblems); the order of every block of the page, their
// numbers and the filing tabs too (productPageProblems).

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { MANUAL_HEADING_TOP, manualHtml, manualImagePath, manualImages, showsText } from '../../src/lib/manual.mjs';
import { productPage } from '../../src/lib/sheet-page.mjs';
import { readIn } from '../../src/lib/languages.mjs';
import { pageLanguages, problemsInEachLanguage } from './check-languages.mjs';
import { attributesOf, textOf } from './check-install.mjs';
import { elementsWith, optionsFor } from './check-page.mjs';

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const show = (v) => JSON.stringify(v);
/** A text as the page shows it, its blanks aside (the build compresses the HTML around it). */
const letters = (html) => textOf(html).replace(/\s+/g, '');

/**
 * The tags of `html` hidden by an attribute of their own: `hidden`, a style that hides them, and —
 * with `aria` — `aria-hidden="true"` (a decoration of the band, its separator, is hidden from a
 * screen reader on purpose: the band's number and title say it).
 */
function hiddenTags(html, { shown = true, aria = true } = {}) {
  return [...html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)]
    .map(([tag, , text]) => ({ tag, attrs: attributesOf(text) }))
    .filter(({ attrs }) => (shown && ('hidden' in attrs || /(^|;)\s*(display\s*:\s*none|visibility\s*:\s*hidden)/i.test(attrs.style ?? ''))) || (aria && attrs['aria-hidden'] === 'true'))
    .map(({ tag }) => tag);
}
/** The opening tag of an element found by elementsWith, written back. */
const openingOf = (el) => `<${el.tag} ${Object.entries(el.attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}>`;

/**
 * The problems of the blocks of the manual on the page of `product` (THE BLOCKS OF THE PAGE, above).
 * @param {string} html the page, dist/<slug>/index.html
 * @param {any} product a product of the built catalog, with the site's interpretation
 * @param {any} options as scripts/lib/check-page.mjs's productPageProblems: given once, or by language (optionsFor)
 * @returns {string[]}
 */
export function manualPageProblems(html, product, options) {
  const where = `dist/${product.slug}/index.html`;
  const want = productPage(product, optionsFor(options, null)).manual;
  const held = pageLanguages(html);
  const missing = [...new Set(want.filter((b) => b.langs.length > 1).flatMap((b) => b.langs.filter((l) => !held.includes(l)).map((l) => `${b.id}.${l}`)))];
  const problems = missing.length ? [`${where}: the page holds no version of the files ${missing.join(', ')} of the manual: every language of a tab is in its block`] : [];
  const inBlocks = new Set(elementsWith(html, 'data-manual-block').flatMap((b) => elementsWith(b.inner, 'id').map((el) => el.attrs.id)));
  return [...problems, ...problemsInEachLanguage(html, (page, lang) => blockProblems(page, product, productPage(product, optionsFor(options, lang)).manual, lang, inBlocks))];
}

/** The problems of the blocks of the manual on `html`, the page read in `lang` (null: written once); `inBlocks`, the ids in the blocks of the manual of the whole page, every language together. */
function blockProblems(html, product, want, lang, inBlocks) {
  const where = `dist/${product.slug}/index.html`;
  const ids = want.map((b) => b.id);
  const problems = [];
  const blocks = elementsWith(html, 'data-manual-block');
  const found = blocks.map((el) => el.attrs['data-manual-block']);
  const why = ids.length ? `the catalog gives ${show(ids)}` : 'the catalog shows no file of a manual for it';
  if (show(found) !== show(ids)) problems.push(`${where}: blocks of the manual ${show(found)} [data-manual-block], expected ${show(ids)} (${why})`);
  const textsAnywhere = elementsWith(html, 'data-manual-text');
  if (textsAnywhere.length !== blocks.length) problems.push(`${where}: ${textsAnywhere.length} text(s) of the manual [data-manual-text] for ${blocks.length} block(s) of the manual: one in each, none elsewhere`);
  for (const b of want) {
    const at = `${where}: the block ${show(b.id)} of the manual`;
    const mine = blocks.filter((el) => el.attrs['data-manual-block'] === b.id);
    if (mine.length !== 1) continue;
    const [el] = mine;
    if (el.tag !== 'section' || el.attrs.id !== b.id) problems.push(`${at} is a <${el.tag}> of id ${show(el.attrs.id ?? null)}, expected a <section> of id ${show(b.id)} (the anchor of its tab)`);
    const title = elementsWith(el.inner, 'data-section-title').map((t) => textOf(t.inner));
    if (show(title) !== show([textOf(b.title)])) problems.push(`${at} is titled ${show(title)}, expected ${show(b.title)} (the vocabulary's)`);
    const text = elementsWith(el.inner, 'data-manual-text');
    // The block hidden in any way; anything in it hidden from the eye; its text, or anything in it, from a screen reader.
    const hidden = [
      ...hiddenTags(openingOf(el)),
      ...hiddenTags(el.inner, { aria: false }),
      ...text.flatMap((t) => [...hiddenTags(openingOf(t), { shown: false }), ...hiddenTags(t.inner, { shown: false })]),
    ];
    if (hidden.length) problems.push(`${at} hides ${hidden.length} element(s) (${hidden.join(', ')}): a block reads whole, without a script — the anchor shows it (the CSS of the tabs), nothing of its own hides it`);
    if (text.length !== 1) {
      problems.push(`${at} holds ${text.length} text(s) [data-manual-text], expected 1`);
      continue;
    }
    const read = readIn(b.langs, lang);
    if ((text[0].attrs.lang ?? null) !== read) problems.push(`${at} is marked lang=${show(text[0].attrs.lang ?? null)}, its file read in ${show(lang ?? 'the page without JavaScript')} is in ${show(read)}`);
    if (letters(text[0].inner) !== letters(manualHtml(product, b.id, ids, lang))) problems.push(`${at} does not say what its file in ${show(read)} says, rendered (src/lib/manual.mjs, manualHtml)`);
    const fallback = elementsWith(el.inner, 'data-manual-fallback');
    if (b.fallback === null && fallback.length) problems.push(`${at} says it is written in another language than English only, its files are in ${show(b.langs)}`);
    if (b.fallback !== null && (fallback.length !== 1 || textOf(fallback[0].inner) !== textOf(b.fallback) || fallback[0].attrs['data-manual-fallback'] !== b.langs[0])) {
      problems.push(`${at} is written in ${show(b.langs[0])} only, and does not say so once: ${show(b.fallback)}`);
    }
    // Its headings under the block's <h2>: from an <h3>, never skipping a level.
    const levels = [...text[0].inner.matchAll(/<h([1-6])\b/gi)].map((h) => Number(h[1]));
    let above = MANUAL_HEADING_TOP - 1;
    for (const level of levels) {
      if (level < MANUAL_HEADING_TOP || level > above + 1) {
        problems.push(`${at}: its headings are ${show(levels.map((l) => `h${l}`))}, expected from an h${MANUAL_HEADING_TOP} under the block's h2, never skipping a level`);
        break;
      }
      above = level;
    }
    // Its links: none empty.
    for (const [, tag, inner] of text[0].inner.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      if (!/<img\b/i.test(inner) && !showsText(textOf(inner))) problems.push(`${at} holds an empty link, to ${show(attributesOf(tag).href ?? null)}: neither a text nor an image, a stop of the Tab key that says nothing`);
    }
    // Its in-page links: each to an id of the page, or of a version of a block this reader does not see.
    for (const [, href] of text[0].inner.matchAll(/<a\b[^>]*\shref="#([^"]*)"/gi)) {
      const id = textOf(href);
      if (!inBlocks.has(id) && !elementsWith(html, 'id', id).length) problems.push(`${at} links #${href}, which is not on the page`);
    }
  }
  return problems;
}

/** Whether `bytes` are a WebP file: a RIFF container of the form WEBP. */
const isWebp = (bytes) => bytes.length >= 12 && bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP';

/**
 * The problems of dist/<slug>/manual/ for `product`: exactly the images the site serves of its
 * manual, each a WebP that is not its original byte for byte; no folder when there is none.
 * @param {string} distDir
 * @param {Parameters<typeof manualImages>[0] & { slug: string }} product
 * @returns {string[]}
 */
export function manualDirProblems(distDir, product) {
  const dir = join(distDir, product.slug, 'manual');
  const where = `dist/${product.slug}/manual/`;
  const images = manualImages(product);
  if (!images.length) return existsSync(dir) ? [`${where} exists, the catalog holds no image of a manual the site serves for ${product.slug}`] : [];
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [`${where} is missing, the catalog holds ${images.length} image(s) of its manual`];
  const expected = new Map(images.map((i) => [manualImagePath(product.slug, i), i]));
  const found = walk(dir).map((abs) => relative(distDir, abs).split(sep).join('/'));
  const problems = found.filter((rel) => !expected.has(rel)).map((rel) => `dist/${rel}: not an image of the manual of ${product.slug} in the catalog`);
  for (const [rel, image] of expected) {
    const file = join(distDir, rel);
    if (!existsSync(file)) {
      problems.push(`dist/${rel} is missing (${image.source})`);
      continue;
    }
    const bytes = readFileSync(file);
    if (createHash('sha256').update(bytes).digest('hex') === image.sha256) problems.push(`dist/${rel} is the original of ${image.source}, served as is: the site serves its re-encoding`);
    else if (!isWebp(bytes)) problems.push(`dist/${rel} is not a WebP image (${image.source})`);
  }
  return problems;
}

/**
 * The files of dist/ that are the original of an image of `product`'s manual, as the engine delivered
 * it (its size and its SHA-256): the site serves its re-encodings only.
 * @param {Array<{ rel: string, abs: string }>} files every file of dist/
 * @param {{ slug: string, manual?: null | { images: Array<{ source: string, size: number, sha256: string }> } }} product
 * @returns {string[]}
 */
export function manualOriginalProblems(files, product) {
  const problems = [];
  for (const image of product.manual?.images ?? []) {
    for (const f of files) {
      if (statSync(f.abs).size !== image.size) continue;
      if (createHash('sha256').update(readFileSync(f.abs)).digest('hex') === image.sha256) {
        problems.push(`dist/${f.rel} is the original of ${image.source} (manual of ${product.slug}), served as is: the site serves its re-encodings only`);
      }
    }
  }
  return problems;
}

/**
 * The marker every file of the simulator's demo manuals that the site must NOT publish carries
 * (ticket #119: Basilisk's api.en.md, Overview.md, notes.en.md — outside the vocabulary — and
 * drafts/assembly.en.md — in a sub-folder; catalog-simulator/README.md). Never in a page of the
 * site: on a build of the organisation it is simply never there.
 */
export const UNPUBLISHED_MARKER = 'ZURP-NOT-PUBLISHED';
/** The text files of dist/ the marker is looked for in. */
const TEXT_EXT = /\.(html|js|mjs|css|json|md|txt|xml|svg)$/i;

/**
 * The files of dist/ that hold UNPUBLISHED_MARKER: a file of a manual the site reports, or does not
 * walk, published all the same.
 * @param {Array<{ rel: string, abs: string }>} files every file of dist/
 * @returns {string[]}
 */
export function unpublishedProblems(files) {
  return files
    .filter((f) => TEXT_EXT.test(f.rel) && readFileSync(f.abs, 'utf8').includes(UNPUBLISHED_MARKER))
    .map((f) => `dist/${f.rel} holds ${UNPUBLISHED_MARKER}: a file of a manual outside the vocabulary, or in a sub-folder of manual/, is published`);
}
