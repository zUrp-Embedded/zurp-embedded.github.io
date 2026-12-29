// What the page of a product must show in dist/ after the build (the « Bureau of Measures » page,
// ticket #10): its parts as the BUILT CATALOG carries the product — each present exactly when its
// datum is, with what it says — the band of its filing tabs, and the product's repository link in
// the head of the file.
//
// Pure checks, called by scripts/check-dist.mjs on every product of the built catalog and tested by
// test/page.test.mjs against pages that pass and pages that do not. Each returns the list of its
// problems, empty when the page is as the catalog says.
//
// A PAGE IN SEVERAL LANGUAGES (zurp-o-matic 7ec8e70): a field the sheet writes by language — the
// tagline, the category, the three data of the « Bureau of Measures » — is in the page in each of its
// languages, in groups of the engine's mechanism. The page must hold every language the catalog writes
// them in (PAGE_FIELDS), and is checked once per language, as its reader sees it
// (scripts/lib/check-languages.mjs, pageInLanguage), against the product in that language — a field
// without it in the language the page shows without JavaScript (src/lib/languages.mjs, inLanguage):
// every rule below holds in each.
//
// THE SITE'S WORDS are in the page in each language of the site (content/ and content/fr/, ticket #62):
// the page read in a language is checked against them in that language (optionsFor).
//
// THE PAGE (src/pages/[slug]/index.astro and its components; the words: src/lib/sheet-page.mjs from
// content/), found by its `data-*` attributes, never by a class (a class is styling):
//   - THE CARTOUCHE: its values ([data-cartouche-value] status, revision, class), each once, and no
//     other: the status label, the latest release's tag or « no release », the category — the class
//     only when the sheet writes a category (an optional field, zurp-o-matic.yml: no box in its place);
//     each labelled ([data-cartouche-label]) by its word of content/site.yml `product.cartouche`;
//   - THE LICENCES: one stamp [data-licence] per licence the product has (software, then hardware),
//     saying its stamp (src/lib/license-stamp.mjs), none for a licence it has not;
//   - THE INSTALL BLOCK: with an install command in the catalog, exactly one [data-install-command]
//     whose [data-command] is that command; without one, none. ITS LINE COPIES AS THE COMMAND
//     (installCopyProblems, ticket #197): the text of its <pre>, every blank kept — those between the
//     elements and around the versions of a command written by language too, which pageInLanguage and
//     textOf drop —, is the sheet's command and nothing else, in each language; the prompt is no text of
//     it but an attribute ([data-prompt], hidden from a screen reader) the CSS draws before the command
//     (scripts/lib/check-style.mjs, installCommandStyleProblems), the blank after it included;
//   - THE MEASUREMENT SLIP: with measurements, exactly one [data-slip], for the first of them: its
//     line, its figure (the factor as src/lib/sheet-page.mjs writes it — one decimal, whole from 10, a
//     decimal comma in French — with a comparison, the value and its unit without), who wins (with a
//     comparison only, `data-winner` the catalog's: `tie`, no side named, beside « ×1.0 »), its two
//     graduated rules — reference, then product, each with its value, unrounded — with a comparison
//     and none without,
//     its four fields (commit, passes, machine, date of the conditions), its validity line; without
//     measurements, none;
//   - « MEASUREMENTS »: with measurements, exactly one [data-measurements] section (id
//     `measurements`) whose table heads [data-head] are the model's four, in capitals (the product's
//     column its name, ticket #14), holding one row [data-measure] per measurement of the catalog,
//     in its order: the quantity linked to its protocol (`protocol.url`), the reference (« — »
//     without a comparison), the value, the gap (the factor, « — » without a comparison) and who wins,
//     `data-winner` the catalog's winner; the conditions' sentence (id `conditions`); the stamp
//     MEASURED ([data-stamp]) with the date and the commit in its short form — its first 7
//     characters, never the whole of a longer one (ticket #40) —, the whole commit in the slip's
//     COMMIT field; without measurements, none of these;
//   - TEST DATA (ticket #19, then #29; the charter rév. C, § 5.1 and § 8): when the catalog's
//     measurements are `illustrative`, exactly one notice [data-illustrative] on the page, in the slip,
//     as text (its text content/site.yml `product.measurements.illustrative`, not hidden, not
//     aria-hidden) — none in the « Measurements » section, nor the notice's words there: its band of
//     the notice was replaced by the SPECIMEN stamp (the human, 2026-11-30) —; exactly one SPECIMEN
//     stamp [data-specimen] on the page, in the « Measurements » section, saying the word
//     `product.measurements.specimen` and nothing else (no line under the word); and no MEASURED
//     stamp at all: no [data-stamp], no element of class `measured-stamp`. Otherwise (measurements,
//     or none), no [data-illustrative] and no [data-specimen] anywhere on the page, and the MEASURED
//     stamp as above;
//   - « FILE STATUS »: with a file status, exactly one [data-file-status] section (id `status`)
//     holding one entry [data-file-entry] per entry of the catalog, in its order, `data-state` its
//     state, its pill the state's label, its text; without one, none;
//   - THE SECTION TITLES: the blocks present — the manual's (ticket #49), « Measurements », « File
//     status » —, in the model's order, each in its block's band (src/components/v2/Block.astro): its
//     title [data-section-title], its number from 1 ([data-block="number"]), and its reference
//     [data-section-ref] (« <PRODUCT> / FILE ON GITHUB ↗ », ticket #115: no « SECT. n »), the
//     product's name in capitals, set apart in an element of its own ([data-block="ref-name"], ticket
//     #109: larger, its style scripts/lib/check-block.mjs's), the reference end to end the model's
//     text in the reader's language — the name, then the link's text and its arrow, the capitals of
//     the link the CSS's (scripts/lib/check-block.mjs) —, never « SECT. » nor the block's number.
//     What a block of the manual holds is scripts/lib/check-manual.mjs's (manualPageProblems);
//   - THE FILING TABS (ticket #81): with one block or more, exactly one band [data-file-tabs] —
//     none without a block —, after the head and before the first block; its tabs [data-file-tab],
//     in order, one per block present, in the blocks' order (the model's), each to the anchor of a
//     block of the page, as many tabs as blocks: no « Conditions » tab, no tab of a part that is no
//     block; no other link in the band (the repository link is in each block's reference); no label of the product's name
//     in it ([data-file-band-name], ticket #109: the sheet's band says the name, in its reference —
//     the label is gone, and a label coming back fails); the folders behind the one shown (ticket #111: a real folder per
//     other block): one slice [data-file-slice] per other block, no cap — N − 1 for N blocks, none
//     for a block alone —, the farthest first (their depths N − 1 … 1), and the band saying their
//     number ([data-file-pile]). Which block the anchor shows, its open tab and the depth of each
//     closed one, is scripts/lib/check-tabs.mjs's; the staircase of the slices,
//     scripts/lib/check-a11y.mjs's;
//   - THE REPOSITORY LINK (repoLinkProblems, ticket #117 then #10, #81, then #115: in the reference
//     of each block's band, in place of « SECT. n »): in the reference [data-section-ref] of each
//     block, after the product's name, exactly one link [data-block="ref-link"], an <a> to the
//     product's repository in a new tab (target="_blank", rel="noopener"), saying content/site.yml
//     `product.repoLink` then `product.newTabArrow` — the arrow hidden from a screen reader —, no
//     role, nothing after it in the reference; and no other link to the repository that the page
//     builds: outside the body of the blocks, as many as blocks, none on a page without a block, none
//     in the head of the file — no [data-repo-link] there, the button « Full file ↗ » of tickets #81
//     to #113 gone —, none in the band of the filing tabs, none anywhere else (between the head and
//     the band, say). The body of a block [data-block="body"] is free (ticket #120): what the product
//     writes there — its manual, its data — may link its repository as often as it likes, and none
//     of those links counts against the page (zurp-o-matic's manual links its repository's root, once
//     per language).
//
// THE TOP OF THE PAGE (pageTopProblems, ticket #65: the layout « D · Mix » the human validated on
// 2026-12-05), read in each language of the page:
//   - THE ORDER: exactly one board [data-page-board], one rule [data-page-rule] and one head
//     [data-page-head], in that order, none inside another;
//   - THE POSTER: in the board, in its frame [data-poster-mount], exactly one image [data-poster] —
//     `own` when the catalog carries the product's poster (`posterPath`), else `placeholder`, the
//     provisional poster its slug picks (src/lib/placeholder-posters.mjs, placeholderFor), served at
//     its stable URL `brand/placeholders/<id>.webp`, the `src` of the image, no `srcset`; its alt
//     text, never empty, the sheet's `posterAlt` in the reader's language for its own poster, else
//     the site's words of that language (content/site.yml `product.poster`: src/lib/sheet-page.mjs,
//     pagePoster) — never the `posterAlt` of a poster the product lacks. That an own poster's image
//     is the product's picture is scripts/check-dist.mjs's, which decodes it (posterPictureProblems);
//   - THE SLIP: the measurement slip [data-slip], exactly when the catalog holds measurements (the
//     rules above), in the board, beside the poster, before the rule — nowhere else;
//   - THE HEAD: in this order, the cartouche [data-cartouche], the name [data-product-name] — the
//     page's only <h1>, saying the product's name —, the sentence [data-tagline] exactly when the
//     sheet writes a tagline (saying it, in the reader's language), the licences [data-licences]
//     exactly when the product has one, and the install block [data-install-command] exactly when
//     the sheet has a command; none of HEAD_GONE — the repository link [data-repo-link] left the head
//     for the reference of each block's band (ticket #115) —; and nothing else said in the head — no
//     label nor frame of a « chapô » around the sentence, no filing tab (their band follows the
//     head).

// WHAT THE PAGE DOES NOT BUILD is not checked here: the page comes out of the site's code, so a part
// only appears on it when a ticket writes it, and that ticket is judged. The install of a release (an
// ESP Web Tools button, a #install block, a web bench) is not built on the product page today; the
// catalog still reads it and the site serves its files at their routes (scripts/lib/check-install.mjs).
// The day a ticket builds it, the guard of the engine's install tool checks the page that shows it
// (zurp-o-matic/install/check-dist.mjs, installBlockProblems).

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { SHORT_COMMIT, pagePoster, productPage } from '../../src/lib/sheet-page.mjs';
import { SITE_LANG, inLanguage, pageLangs, siteLangOf } from '../../src/lib/languages.mjs';
import { SHEET_DATA } from '../../src/lib/sheet-data.mjs';
import { pageLanguages, problemsInEachLanguage } from './check-languages.mjs';
import { attributesOf, textOf } from './check-install.mjs';

/** The fields of a product the page shows that a sheet may write by language. */
export const PAGE_FIELDS = Object.freeze(['tagline', 'category', ...SHEET_DATA]);

/**
 * The options of productPage for a reader of `lang` (null: the page without JavaScript): given by
 * language — a function of a language of the site, src/lib/sheet-page.mjs pageOptionsIn —, those of
 * the site's language that reader reads (siteLangOf); given once, the same in every language.
 * @param {any} options
 * @param {string | null} lang
 */
export const optionsFor = (options, lang) => (typeof options === 'function' ? options(siteLangOf(lang)) : options);

/**
 * Every element of `html` whose opening tag carries the attribute `name` (and, when given, the value
 * `value`): its tag, attributes, offset and inner HTML up to its matching closing tag.
 * @param {string} html
 * @param {string} name
 * @param {string} [value]
 * @returns {Array<{ tag: string, attrs: Record<string, string>, at: number, inner: string }>}
 */
export function elementsWith(html, name, value) {
  const out = [];
  for (const m of html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
    const attrs = attributesOf(m[2]);
    if (!(name in attrs) || (value !== undefined && attrs[name] !== value)) continue;
    const tag = m[1].toLowerCase();
    const start = m.index + m[0].length;
    const tags = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
    tags.lastIndex = start;
    let depth = 1;
    let end = html.length;
    for (let t = tags.exec(html); t; t = tags.exec(html)) {
      depth += t[1] ? -1 : 1;
      if (depth === 0) {
        end = t.index;
        break;
      }
    }
    out.push({ tag, attrs, at: m.index, inner: html.slice(start, end) });
  }
  return out;
}

const text = (el) => textOf(el.inner);
/** The text of an element, its parts apart: a tag is a space (a label and its value in two elements). */
const spaced = (el) => textOf(el.inner.replace(/<[^>]*>/g, ' '));
const texts = (html, name, value) => elementsWith(html, name, value).map(text);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const show = (v) => JSON.stringify(v);

/** The problems of the parts that exist only with a datum: `found` elements, expected `want` (0 or 1). */
function once(found, want, where, what, why) {
  if (found.length === want) return [];
  return [`${where}: ${found.length} ${what}, expected ${want} (${why})`];
}

/** The problems of the notice of test data `found` in `part`: exactly one, saying `notice`, as visible text. */
function noticeProblems(found, notice, where, part) {
  if (found.length !== 1) return [`${where}: ${found.length} notice(s) [data-illustrative] in ${part}, expected 1 (the catalog's measurements are illustrative)`];
  const [el] = found;
  const problems = [];
  if (text(el) !== textOf(notice)) problems.push(`${where}: the notice in ${part} says ${show(text(el))}, expected ${show(notice)}`);
  if ('hidden' in el.attrs || el.attrs['aria-hidden'] === 'true') problems.push(`${where}: the notice in ${part} is hidden (hidden or aria-hidden="true"), it must be read`);
  return problems;
}

/**
 * The problems of the page of `product` against the built catalog.
 * @param {string} html the page, dist/<slug>/index.html
 * @param {any} product a product of the built catalog
 * @param {any} options src/lib/sheet-page.mjs productPageTexts(content/site.yml), content/catalog.yml
 *   `statuses`, content/licences.yml — `{ texts, statuses, licences }`, or a function of a language
 *   of the site giving them in that language (pageOptionsIn): the page read in each of its languages
 *   is checked against the site's texts in that language (optionsFor)
 * @returns {string[]}
 */
export function productPageProblems(html, product, options) {
  const where = `dist/${product.slug}/index.html`;
  const written = pageLangs(PAGE_FIELDS.map((f) => product[f]));
  const held = pageLanguages(html);
  const missing = written.filter((lang) => !held.includes(lang));
  const fields = PAGE_FIELDS.filter((f) => pageLangs([product[f]]).some((l) => missing.includes(l)));
  const problems = missing.length ? [`${where}: the page holds no version in ${missing.join(', ')}, a language the catalog writes a field of it in (${fields.join(', ')})`] : [];
  return [...problems, ...problemsInEachLanguage(html, (page, lang) => pageProblems(page, inLanguage(product, lang ?? SITE_LANG, PAGE_FIELDS), optionsFor(options, lang)))];
}

const unescaped = (t) => t.replace(/&quot;|&#34;/g, '"').replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&lt;|&#60;/g, '<').replace(/&gt;|&#62;/g, '>').replace(/&amp;|&#38;/g, '&');

/**
 * The problems of the install command's line as a reader copies it (ITS LINE COPIES AS THE COMMAND,
 * above), read on the page as it is served, its blanks kept.
 * @param {string} html the page, dist/<slug>/index.html
 * @param {any} product a product of the built catalog
 * @param {any} options those of productPageProblems
 * @returns {string[]}
 */
export function installCopyProblems(html, product, options) {
  if (!product.installCommand) return [];
  const where = `dist/${product.slug}/index.html`;
  const lines = elementsWith(html, 'data-install-command').flatMap((el) => [...el.inner.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre\s*>/gi)].map((m) => m[1]));
  if (lines.length !== 1) return [`${where}: ${lines.length} line(s) of an install command (a <pre> in [data-install-command]), expected 1`];
  const [line] = lines;
  const problems = [];
  const langs = pageLanguages(line);
  for (const lang of langs.length ? langs : [null]) {
    // The other versions are not displayed: no browser copies them. What is left is what it copies.
    const shown = line.replace(/<span\b[^>]*\slang="([^"]*)"[^>]*>([^<]*)<\/span>/g, (_, l, said) => (l === lang ? said : ''));
    const copied = unescaped(shown.replace(/<[^>]*>/g, ''));
    const want = inLanguage(product, lang ?? SITE_LANG, ['installCommand']).installCommand;
    if (copied !== want) problems.push(`${where}: the install command's line, selected whole, copies ${show(copied)}, expected ${show(want)}: the command alone, no prompt, no blank${lang ? ` (read in ${lang})` : ''}`);
  }
  // The prompt, drawn from its attribute: before the command, and the blank it was always drawn at —
  // one space, two before a command written by language.
  const prompts = [...line.matchAll(/<[a-z][^>]*\sdata-prompt(?:="([^"]*)")?[^>]*>/gi)];
  const want = `${optionsFor(options, null).texts.install.prompt}${langs.length ? '  ' : ' '}`;
  if (prompts.length !== 1) problems.push(`${where}: ${prompts.length} prompt(s) [data-prompt] on the install command's line, expected 1`);
  else {
    const [[tag, value], attrs] = [prompts[0], attributesOf(prompts[0][0])];
    if (unescaped(value ?? '') !== want) problems.push(`${where}: the prompt of the install command is ${show(value ?? '')}, expected ${show(want)}: it is drawn at another distance, or in other words`);
    if (attrs['aria-hidden'] !== 'true') problems.push(`${where}: the prompt of the install command is not hidden from a screen reader (aria-hidden="true")`);
    if (!(attrs.class ?? '').split(/\s+/).includes('prompt')) problems.push(`${where}: the prompt of the install command has not the class the CSS draws it by (prompt): ${tag}`);
    if (prompts[0].index > line.search(/<[a-z][^>]*\sdata-command\b/i)) problems.push(`${where}: the prompt of the install command is not before the command`);
  }
  return problems;
}

/** The problems of `html`, the page read in one language, against `product` in that language. */
function pageProblems(html, product, options) {
  const where = `dist/${product.slug}/index.html`;
  const want = productPage(product, options);
  const m = product.measurements;
  const fs = product.fileStatus;
  const problems = [];

  // The cartouche: its boxes, in order, and none for a field the sheet does not write.
  const boxes = elementsWith(html, 'data-cartouche-value').map((el) => el.attrs['data-cartouche-value']);
  const wantBoxes = want.cartouche.map((b) => b.key);
  if (!same(boxes, wantBoxes)) problems.push(`${where}: the cartouche's boxes are ${show(boxes)}, expected ${show(wantBoxes)}${product.category ? '' : ' (no category in the sheet: no class)'}`);
  for (const box of want.cartouche) {
    const got = texts(html, 'data-cartouche-value', box.key);
    if (!same(got, [textOf(box.value)])) problems.push(`${where}: the cartouche's ${box.key} says ${show(got)}, expected ${show(box.value)}`);
    // Its label, the site's word (content/site.yml `product.cartouche`, in the reader's language).
    const label = texts(html, 'data-cartouche-label', box.key);
    if (!same(label, [textOf(box.label)])) problems.push(`${where}: the cartouche's ${box.key} is labelled ${show(label)}, expected ${show(box.label)}`);
  }

  // The licences.
  const stamps = elementsWith(html, 'data-licence').map((el) => ({ kind: el.attrs['data-licence'], text: text(el) }));
  const licences = want.licences.map((l) => ({ kind: l.kind, text: textOf(l.text) }));
  if (!same(stamps, licences)) problems.push(`${where}: licence stamps ${show(stamps)}, the catalog gives ${show(licences)}`);

  // The install block.
  const install = elementsWith(html, 'data-install-command');
  problems.push(...once(install, product.installCommand ? 1 : 0, where, 'install block(s) [data-install-command]', product.installCommand ? 'the sheet has an install command' : 'the sheet has no install command'));
  if (product.installCommand && install.length === 1) {
    const command = texts(install[0].inner, 'data-command');
    if (!same(command, [textOf(product.installCommand)])) problems.push(`${where}: the install command is ${show(command)}, the sheet's is ${show(product.installCommand)}`);
  }

  // The measurement slip.
  const slips = elementsWith(html, 'data-slip');
  const why = m ? 'the catalog holds measurements' : 'the catalog holds no measurement';
  problems.push(...once(slips, m ? 1 : 0, where, 'measurement slip(s) [data-slip]', why));
  if (m && slips.length === 1) {
    const slip = slips[0].inner;
    const s = want.slip;
    const c = m.results[0].comparison;
    const check = (name, expected, label) => {
      const got = texts(slip, name);
      if (!same(got, expected.map(textOf))) problems.push(`${where}: the slip's ${label} is ${show(got)}, expected ${show(expected)}`);
    };
    check('data-slip-line', [s.line], 'line');
    check('data-slip-figure', [s.figure], 'figure');
    const verdicts = elementsWith(slip, 'data-slip-verdict');
    if (!c) {
      if (verdicts.length) problems.push(`${where}: the slip says who wins, its first measurement has no comparison`);
    } else if (verdicts.length !== 1 || verdicts[0].attrs['data-winner'] !== c.winner || text(verdicts[0]) !== textOf(s.verdict.text)) {
      problems.push(`${where}: the slip does not say who wins as the catalog does (${c.winner}: ${show(s.verdict.text)})`);
    }
    const rules = elementsWith(slip, 'data-slip-rule').map((el) => ({
      side: el.attrs['data-slip-rule'],
      label: texts(el.inner, 'data-rule-label').join(' '),
      value: texts(el.inner, 'data-rule-value').join(' '),
    }));
    const wantRules = s.rules.map((r) => ({ side: r.side, label: textOf(r.label), value: textOf(r.value) }));
    if (!same(rules, wantRules)) problems.push(`${where}: the slip's graduated rules are ${show(rules)}, expected ${show(wantRules)}${c ? '' : ' (no comparison: no rule)'}`);
    const fields = elementsWith(slip, 'data-slip-field').map((el) => ({ key: el.attrs['data-slip-field'], text: spaced(el) }));
    const wantFields = s.fields.map((f) => ({ key: f.key, text: textOf(`${f.label} ${f.value}`) }));
    if (!same(fields, wantFields)) problems.push(`${where}: the slip's fields are ${show(fields)}, expected ${show(wantFields)} (the measurement conditions)`);
    check('data-slip-valid', [s.valid], 'validity line');
    // The whole commit stays readable on the page: the slip's COMMIT field (ticket #40).
    const commitField = elementsWith(slip, 'data-slip-field', 'commit');
    if (commitField.length !== 1 || !spaced(commitField[0]).split(' ').includes(textOf(m.conditions.commit))) {
      problems.push(`${where}: the slip's COMMIT field does not show the whole commit ${show(m.conditions.commit)} (the stamp shows its short form only)`);
    }
    if (m.illustrative) problems.push(...noticeProblems(elementsWith(slip, 'data-illustrative'), s.notice, where, 'the slip'));
  }

  // « Measurements ».
  const sections = elementsWith(html, 'data-measurements');
  problems.push(...once(sections, m ? 1 : 0, where, '« Measurements » section(s) [data-measurements]', why));
  const rowsAnywhere = elementsWith(html, 'data-measure');
  if (!m && rowsAnywhere.length) problems.push(`${where}: ${rowsAnywhere.length} measurement row(s), ${why}`);
  if (m && sections.length === 1) {
    const section = sections[0];
    const w = want.measurements;
    if (section.attrs.id !== w.id) problems.push(`${where}: the « Measurements » section's id is ${show(section.attrs.id ?? null)}, expected ${show(w.id)} (the anchor of its tab)`);
    const heads = texts(section.inner, 'data-head');
    if (!same(heads, w.heads.map(textOf))) problems.push(`${where}: the heads of the measurements' table are ${show(heads)}, expected ${show(w.heads)}`);
    const capitals = heads.filter((h) => h !== h.toUpperCase());
    if (capitals.length) problems.push(`${where}: the heads ${show(capitals)} of the measurements' table are not in capitals`);
    const rows = elementsWith(section.inner, 'data-measure');
    if (rows.length !== m.results.length || rowsAnywhere.length !== m.results.length) {
      problems.push(`${where}: ${rows.length} measurement row(s) in the section (${rowsAnywhere.length} on the page), the catalog holds ${m.results.length}`);
    } else {
      m.results.forEach((r, i) => {
        const row = rows[i];
        const at = `${where}: measurement row ${i + 1} (${show(r.quantity)})`;
        const wr = w.rows[i];
        const cell = (name) => texts(row.inner, 'data-cell', name).join(' ');
        const links = elementsWith(row.inner, 'data-protocol');
        if (links.length !== 1 || links[0].attrs.href !== r.protocol.url || text(links[0]) !== textOf(r.quantity)) {
          problems.push(`${at}: the quantity is not one link to its protocol ${r.protocol.url}`);
        }
        if (cell('reference') !== textOf(wr.reference)) problems.push(`${at}: the reference says ${show(cell('reference'))}, expected ${show(wr.reference)}`);
        if (cell('value') !== textOf(wr.value)) problems.push(`${at}: the value says ${show(cell('value'))}, expected ${show(wr.value)}`);
        const gap = texts(row.inner, 'data-gap');
        if (!same(gap, [textOf(wr.gap)])) problems.push(`${at}: the gap is ${show(gap)}, expected ${show(wr.gap)}`);
        const winner = row.attrs['data-winner'] ?? null;
        if (winner !== (r.comparison?.winner ?? null)) problems.push(`${at}: data-winner is ${show(winner)}, the catalog's winner is ${show(r.comparison?.winner ?? null)}`);
        const wins = texts(row.inner, 'data-wins');
        if (!same(wins, wr.wins ? [textOf(wr.wins)] : [])) problems.push(`${at}: says who wins ${show(wins)}, expected ${show(wr.wins ? [wr.wins] : [])}`);
      });
    }
    const conditions = elementsWith(section.inner, 'data-conditions');
    if (conditions.length !== 1 || text(conditions[0]) !== textOf(w.conditions) || conditions[0].attrs.id !== 'conditions') {
      problems.push(`${where}: the conditions' sentence (id "conditions") is not ${show(w.conditions)}`);
    }
    if (m.illustrative) {
      // The SPECIMEN stamp, the word alone; the band of the notice gone from the section.
      const specimens = elementsWith(section.inner, 'data-specimen');
      if (specimens.length !== 1) problems.push(`${where}: ${specimens.length} SPECIMEN stamp(s) [data-specimen] in the « Measurements » section, expected 1 (the catalog's measurements are illustrative)`);
      else if (spaced(specimens[0]) !== textOf(w.specimen.word)) problems.push(`${where}: the SPECIMEN stamp says ${show(spaced(specimens[0]))}, expected ${show(w.specimen.word)} alone (content/site.yml \`product.measurements.specimen\`, no line under the word)`);
      const bands = elementsWith(section.inner, 'data-illustrative');
      if (bands.length) problems.push(`${where}: ${bands.length} notice(s) [data-illustrative] in the « Measurements » section, expected none: the SPECIMEN stamp replaced the band of the notice (the notice is the slip's line)`);
      else if (textOf(section.inner).includes(textOf(want.slip.notice))) problems.push(`${where}: the « Measurements » section says the notice ${show(want.slip.notice)}: the SPECIMEN stamp replaced the band of the notice (the notice is the slip's line)`);
    } else {
      const stamp = elementsWith(section.inner, 'data-stamp');
      if (stamp.length !== 1 || !same(texts(stamp[0].inner, 'data-stamp-line'), [textOf(w.stamp.line)]) || !spaced(stamp[0]).startsWith(textOf(w.stamp.title))) {
        problems.push(`${where}: the stamp does not say ${show(`${w.stamp.title} ${w.stamp.line}`)}`);
      }
      // The commit in its short form, whatever its length in the sheet (ticket #40): read from the
      // catalog, not from the model, so that a model naming the whole commit again fails.
      const commit = m.conditions.commit;
      const short = commit.slice(0, SHORT_COMMIT);
      const line = stamp.length === 1 ? texts(stamp[0].inner, 'data-stamp-line').join(' ') : '';
      if (stamp.length === 1 && (!line.split(' ').includes(short) || (commit.length > SHORT_COMMIT && line.toLowerCase().includes(commit.toLowerCase())))) {
        problems.push(`${where}: the stamp's line ${show(line)} does not name the commit ${show(commit)} in its short form ${show(short)} alone (its first ${SHORT_COMMIT} characters)`);
      }
    }
  }

  // Test data: one notice (the slip's), one SPECIMEN, never MEASURED; real measurements (or none): no
  // notice, no SPECIMEN.
  const notices = elementsWith(html, 'data-illustrative');
  const specimens = elementsWith(html, 'data-specimen');
  if (m?.illustrative) {
    if (notices.length !== 1) problems.push(`${where}: ${notices.length} notice(s) [data-illustrative] on the page, expected 1 (the slip's line; the « Measurements » section carries the SPECIMEN stamp)`);
    if (specimens.length !== 1) problems.push(`${where}: ${specimens.length} SPECIMEN stamp(s) [data-specimen] on the page, expected 1 (in the « Measurements » section)`);
    const stamps = elementsWith(html, 'data-stamp');
    const stamped = [...html.matchAll(/<[a-z][a-z0-9-]*\b([^>]*)>/gi)].filter((t) => (attributesOf(t[1]).class ?? '').split(/\s+/).includes('measured-stamp'));
    if (stamps.length || stamped.length) problems.push(`${where}: ${stamps.length} stamp(s) [data-stamp] and ${stamped.length} element(s) of class measured-stamp, expected none (the catalog's measurements are illustrative: never stamped MEASURED)`);
  } else {
    const reason = m ? "the catalog's measurements are not illustrative" : why;
    if (notices.length) problems.push(`${where}: ${notices.length} notice(s) [data-illustrative] of test data, expected none (${reason})`);
    if (specimens.length) problems.push(`${where}: ${specimens.length} SPECIMEN stamp(s) [data-specimen], expected none (${reason})`);
  }

  // « File status ».
  const files = elementsWith(html, 'data-file-status');
  const fsWhy = fs ? 'the catalog holds a file status' : 'the catalog holds no file status';
  problems.push(...once(files, fs ? 1 : 0, where, '« File status » section(s) [data-file-status]', fsWhy));
  const entriesAnywhere = elementsWith(html, 'data-file-entry');
  if (!fs && entriesAnywhere.length) problems.push(`${where}: ${entriesAnywhere.length} file status entr(ies), ${fsWhy}`);
  if (fs && files.length === 1) {
    if (files[0].attrs.id !== want.fileStatus.id) problems.push(`${where}: the « File status » section's id is ${show(files[0].attrs.id ?? null)}, expected ${show(want.fileStatus.id)} (the anchor of its tab)`);
    const entries = elementsWith(files[0].inner, 'data-file-entry').map((el) => ({
      state: el.attrs['data-state'] ?? null,
      label: texts(el.inner, 'data-state-label').join(' '),
      text: texts(el.inner, 'data-entry-text').join(' '),
    }));
    const wantEntries = want.fileStatus.entries.map((e) => ({ state: e.state, label: textOf(e.label), text: textOf(e.text) }));
    if (entriesAnywhere.length !== fs.length || !same(entries, wantEntries)) problems.push(`${where}: file status ${show(entries)}, the catalog gives ${show(wantEntries)}`);
  }

  // The section titles, numbered in the order of the blocks present.
  const titles = texts(html, 'data-section-title');
  const refs = texts(html, 'data-section-ref');
  const wantSections = want.blocks;
  if (!same(titles, wantSections.map((s) => textOf(s.title))) || !same(refs, wantSections.map((s) => textOf(s.reference)))) {
    problems.push(`${where}: section titles ${show(titles)} and references ${show(refs)}, expected ${show(wantSections.map((s) => s.title))} and ${show(wantSections.map((s) => s.reference))}`);
  }
  for (const w of wantSections) {
    const found = elementsWith(html, 'id', w.id).filter((el) => el.attrs['data-block'] === 'block');
    if (found.length !== 1) continue;
    const numbers = texts(found[0].inner, 'data-block', 'number');
    if (!same(numbers, [String(w.n)])) problems.push(`${where}: the « ${w.title} » section is numbered ${show(numbers)}, expected ${show([String(w.n)])} (its place among the sections present)`);
  }
  const capitals = product.name.toUpperCase();
  for (const ref of refs) if (!ref.includes(capitals)) problems.push(`${where}: the section reference ${show(ref)} does not carry the product's name in capitals (${show(capitals)})`);
  // The name set apart in each reference (ticket #109): one element of its own, saying the name in
  // capitals; the reference, end to end, the same text (above).
  for (const ref of elementsWith(html, 'data-section-ref')) {
    const names = elementsWith(ref.inner, 'data-block', 'ref-name').map((el) => text(el));
    if (names.length !== 1 || names[0] !== capitals) problems.push(`${where}: the section reference ${show(text(ref))} sets apart the name(s) ${show(names)} [data-block="ref-name"], expected one, ${show(capitals)}: the product's name larger, the rest of the reference as it was (ticket #109)`);
    // « SECT. n » is gone (ticket #115): the link to the repository stands in its place.
    if (/\bSECT\./i.test(text(ref))) problems.push(`${where}: the section reference ${show(text(ref))} says « SECT. »: the link to the repository stands in its place (ticket #115)`);
  }

  // The band of the filing tabs (ticket #81): a tab per block present, each to a block, nothing else.
  const bands = elementsWith(html, 'data-file-tabs');
  const blocks = elementsWith(html, 'data-block', 'block');
  const banded = want.blocks.length ? 1 : 0;
  if (bands.length !== banded) problems.push(`${where}: ${bands.length} band(s) of filing tabs [data-file-tabs], expected ${banded} (${banded ? `${want.blocks.length} block(s), a tab each` : 'no block: no tab'})`);
  else if (banded) {
    const [band] = bands;
    const tabs = elementsWith(band.inner, 'data-file-tab').map((el) => ({ href: el.attrs.href ?? null, text: text(el) }));
    const wantTabs = want.tabs.anchors.map((a) => ({ href: a.href, text: textOf(a.text) }));
    if (!same(tabs, wantTabs)) problems.push(`${where}: filing tabs ${show(tabs)}, expected ${show(wantTabs)} (one per block present)`);
    // Read on the page itself, whatever the model says: a tab opens a block, one tab per block.
    const blockIds = blocks.map((b) => b.attrs.id ?? null);
    for (const tab of tabs) {
      const id = textOf((tab.href ?? '').replace(/^#/, ''));
      if (!blockIds.includes(id)) problems.push(`${where}: the filing tab ${show(tab.text)} points at #${id}, which is no block of the page: a tab opens a block`);
    }
    if (tabs.length !== blocks.length) problems.push(`${where}: ${tabs.length} filing tab(s) for ${blocks.length} block(s) [data-block="block"]: one tab per block`);
    const others = [...band.inner.matchAll(/<a\b([^>]*)>/gi)].map((m) => attributesOf(m[1])).filter((a) => !('data-file-tab' in a));
    if (others.length) problems.push(`${where}: ${others.length} link(s) in the band of the filing tabs besides its tabs (${others.map((a) => show(a.href ?? null)).join(', ')}): the band holds the tabs, the repository link is in the reference of each block`);
    // The folders behind (ticket #111): one slice per other block, no cap, the farthest first.
    const pile = Math.max(blocks.length - 1, 0);
    const depths = elementsWith(band.inner, 'data-file-slice').map((el) => el.attrs['data-file-slice'] ?? null);
    const wantDepths = Array.from({ length: pile }, (_, i) => String(pile - i));
    if (!same(depths, wantDepths) || band.attrs['data-file-pile'] !== String(pile)) {
      problems.push(`${where}: the pile of the band of the filing tabs holds the slices ${show(depths)} [data-file-slice], the band says ${show(band.attrs['data-file-pile'] ?? null)} [data-file-pile]: expected ${show(wantDepths)} and ${show(String(pile))} — one folder behind the one shown per other block (${blocks.length} block(s)), the farthest first`);
    }
    // The label of the product's name is gone (ticket #109): the reference of the sheet's band says it.
    const names = elementsWith(band.inner, 'data-file-band-name');
    if (names.length) problems.push(`${where}: ${names.length} label(s) of the name [data-file-band-name] in the band of the filing tabs (${names.map((n) => show(text(n))).join(', ')}), expected none: the label is gone, the reference of the sheet's band says the name (ticket #109)`);
    const heads = elementsWith(html, 'data-page-head');
    const headEnd = heads.length === 1 ? heads[0].at + outerOf(html, heads[0]).length : null;
    if (headEnd === null || band.at < headEnd || (blocks.length && band.at > blocks[0].at)) problems.push(`${where}: the band of the filing tabs is not after the head of the file and before the first block`);
  }
  return problems;
}

/**
 * The problems of the repository link on the page of `product` (THE REPOSITORY LINK, above): in the
 * reference of each block's band, after the product's name — « FILE ON GITHUB ↗ » in place of
 * « SECT. n » (ticket #115) —, and nowhere else the page builds: not in the head of the file, not in
 * the band of the filing tabs, not between them; the body of a block, the product's own content, is
 * free (ticket #120) — read in each language of the page, saying the site's words in it.
 * @param {string} html the page, dist/<slug>/index.html
 * @param {{ slug: string, repo: string }} product from the built catalog
 * @param {any} options `{ texts }`, content/site.yml `product` — or a function of a language of the site giving it (optionsFor)
 * @returns {string[]}
 */
export function repoLinkProblems(html, product, options) {
  return problemsInEachLanguage(html, (page, lang) => repoLinkProblemsIn(page, product, optionsFor(options, lang)));
}

/** The links of `html` to `href`: each <a> whose href it is. */
const linksTo = (html, href) => [...html.matchAll(/<a\b([^>]*)>/gi)].map((m) => attributesOf(m[1])).filter((a) => a.href === href);

/**
 * `html` without what the product writes: the inner HTML of the body [data-block="body"] of each
 * block [data-block="block"] left out (ticket #120), the rest — what the page builds — as it is.
 */
function withoutBlockBodies(html) {
  const cuts = [];
  for (const block of elementsWith(html, 'data-block', 'block')) {
    const start = html.indexOf('>', block.at) + 1;
    for (const body of elementsWith(block.inner, 'data-block', 'body')) {
      const from = start + block.inner.indexOf('>', body.at) + 1;
      cuts.push([from, from + body.inner.length]);
    }
  }
  cuts.sort((a, b) => a[0] - b[0]);
  let out = '';
  let pos = 0;
  for (const [from, to] of cuts) {
    if (from < pos) continue;
    out += html.slice(pos, from);
    pos = to;
  }
  return out + html.slice(pos);
}

/** The problems of the repository link on `html`, the page read in one language. */
function repoLinkProblemsIn(html, product, { texts: t }) {
  const where = `dist/${product.slug}/index.html`;
  const problems = [];
  const expected = textOf(`${t.repoLink} ${t.newTabArrow}`);
  const blocks = elementsWith(html, 'data-block', 'block');
  const refs = elementsWith(html, 'data-section-ref');
  for (const ref of refs) {
    const said = show(text(ref));
    const links = elementsWith(ref.inner, 'data-block', 'ref-link');
    if (links.length !== 1 || links[0].tag !== 'a') {
      problems.push(`${where}: the section reference ${said} holds ${links.length} link(s) [data-block="ref-link"]${links.length === 1 ? ` (a <${links[0].tag}>)` : ''}, expected one <a> to the product's repository, after its name, in place of « SECT. n » (ticket #115)`);
      continue;
    }
    const [link] = links;
    if (link.attrs.href !== product.repo) problems.push(`${where}: the repository link of the section reference ${said} goes to ${show(link.attrs.href ?? null)}, the product's repository is ${show(product.repo)}`);
    if (link.attrs.target !== '_blank' || !/(^|\s)noopener(\s|$)/.test(link.attrs.rel ?? '')) problems.push(`${where}: the repository link of the section reference ${said} does not open a new tab (target="_blank" rel="noopener")`);
    if (text(link) !== expected) problems.push(`${where}: the repository link of the section reference ${said} says ${show(text(link))}, expected ${show(expected)} (content/site.yml \`product.repoLink\`, \`product.newTabArrow\`)`);
    if ('role' in link.attrs) problems.push(`${where}: the repository link of the section reference ${said} has role=${show(link.attrs.role)}, it is a link`);
    const hidden = elementsWith(link.inner, 'aria-hidden', 'true').map(text);
    if (!same(hidden, [textOf(t.newTabArrow)])) problems.push(`${where}: the repository link of the section reference ${said} hides ${show(hidden)} from a screen reader [aria-hidden="true"], expected its arrow alone, ${show(t.newTabArrow)}`);
    // After the name, nothing after it: the link stands where « SECT. n » stood.
    const name = elementsWith(ref.inner, 'data-block', 'ref-name')[0];
    const end = link.at + outerOf(ref.inner, link).length;
    if (!name || name.at > link.at || textOf(ref.inner.slice(end).replace(/<[^>]*>/g, ' ')) !== '') problems.push(`${where}: the repository link of the section reference ${said} is not after the product's name, at the end of the reference`);
  }
  if (refs.length !== blocks.length) problems.push(`${where}: ${refs.length} section reference(s) [data-section-ref] for ${blocks.length} block(s): each block's reference carries the repository link`);
  // No other link to the repository the page builds: one per block, none in the head, none in the
  // band, none elsewhere; the body of each block, written by the product, is not counted (ticket #120).
  const all = linksTo(withoutBlockBodies(html), product.repo);
  if (all.length !== blocks.length) problems.push(`${where}: ${all.length} link(s) to the product's repository built by the page (outside the body of its blocks), expected ${blocks.length}, one in the reference of each block${blocks.length ? '' : ' (no block: none)'} — no button in the head of the file (ticket #115)`);
  for (const head of elementsWith(html, 'data-page-head')) {
    const there = elementsWith(head.inner, 'data-repo-link').length + linksTo(head.inner, product.repo).length;
    if (there) problems.push(`${where}: the head of the file holds the repository link (${elementsWith(head.inner, 'data-repo-link').length} [data-repo-link], ${linksTo(head.inner, product.repo).length} link(s) to ${show(product.repo)}): the button « Full file ↗ » is gone, the link is in the reference of each block's band (ticket #115)`);
  }
  if (elementsWith(html, 'data-file-tabs').some((band) => linksTo(band.inner, product.repo).length || elementsWith(band.inner, 'data-repo-link').length)) {
    problems.push(`${where}: the repository link is in the band of the filing tabs: it is in the reference of each block's band (ticket #115)`);
  }
  return problems;
}

// --- The top of the page (ticket #65) ------------------------------------------------------------

/** The parts of the head, in their order on the page: each its attribute. */
export const HEAD_PARTS = Object.freeze(['data-cartouche', 'data-product-name', 'data-tagline', 'data-licences', 'data-install-command']);

/**
 * What the head no longer holds, each its attribute and why: the repository link left it for the
 * reference of each block's band (ticket #115, the human's request of 2026-12-09).
 */
export const HEAD_GONE = Object.freeze({ 'data-repo-link': 'the button « Full file ↗ » is gone: the repository link is in the reference of each block\'s band (ticket #115)' });

/** The element `el` of `html` (elementsWith) whole: its opening tag, its inner HTML, its closing tag. */
const outerOf = (html, el) => {
  const open = html.indexOf('>', el.at) + 1;
  const close = html.slice(open + el.inner.length).match(new RegExp(`^</${el.tag}\\s*>`, 'i'));
  return html.slice(el.at, open + el.inner.length + (close ? close[0].length : 0));
};

/**
 * The problems of the top of the page of `product` (THE TOP OF THE PAGE, above), read in each
 * language of the page.
 * @param {string} html the page, dist/<slug>/index.html
 * @param {any} product a product of the built catalog
 * @param {any} options as productPageProblems's: a function of a language of the site (pageOptionsIn),
 *   whose options carry the provisional posters' texts (`placeholders`)
 * @returns {string[]}
 */
export function pageTopProblems(html, product, options) {
  return problemsInEachLanguage(html, (page, lang) => topProblems(page, inLanguage(product, lang ?? SITE_LANG, [...PAGE_FIELDS, 'posterAlt']), optionsFor(options, lang)));
}

/** The problems of the top of `html`, the page read in one language, against `product` in that language. */
function topProblems(html, product, options) {
  const where = `dist/${product.slug}/index.html`;
  const want = productPage(product, options);
  const problems = [];
  const [boards, rules, heads] = ['data-page-board', 'data-page-rule', 'data-page-head'].map((name) => elementsWith(html, name));
  if (boards.length !== 1 || rules.length !== 1 || heads.length !== 1) {
    return [`${where}: ${boards.length} board(s) [data-page-board], ${rules.length} rule(s) [data-page-rule] and ${heads.length} head(s) [data-page-head], expected one of each (the poster and the slip, the brown rule, the head of the file)`];
  }
  const [board, rule, head] = [boards[0], rules[0], heads[0]];
  const [boardEnd, ruleEnd] = [board, rule].map((el) => el.at + outerOf(html, el).length);
  if (!(boardEnd <= rule.at && ruleEnd <= head.at)) problems.push(`${where}: the top is not the board, then the rule, then the head (each after the end of the one before)`);

  // The poster, in its frame, in the board.
  const poster = pagePoster(product, options);
  const mounts = elementsWith(board.inner, 'data-poster-mount');
  const images = elementsWith(html, 'data-poster');
  const inBoard = elementsWith(mounts[0]?.inner ?? '', 'data-poster');
  if (mounts.length !== 1 || images.length !== 1 || inBoard.length !== 1) {
    problems.push(`${where}: ${images.length} poster(s) [data-poster] on the page, ${inBoard.length} in the frame [data-poster-mount] of the board (${mounts.length} frame(s)), expected exactly one, framed in the board`);
  } else {
    const [img] = inBoard;
    const kind = poster.own ? 'own' : 'placeholder';
    if (img.tag !== 'img') problems.push(`${where}: the poster [data-poster] is a <${img.tag}>, expected an <img>`);
    if (img.attrs['data-poster'] !== kind) {
      problems.push(`${where}: the poster is ${JSON.stringify(img.attrs['data-poster'])}, expected ${JSON.stringify(kind)} (${poster.own ? 'the catalog carries the product\'s poster' : `the product has no poster: the provisional poster its slug picks, ${poster.id}`})`);
    }
    if (!poster.own && (img.attrs.src !== poster.src || 'srcset' in img.attrs)) {
      problems.push(`${where}: the poster shows ${JSON.stringify(img.attrs.src ?? null)}${'srcset' in img.attrs ? ' with a srcset' : ''}, expected the provisional poster its slug picks, ${poster.src}, alone`);
    }
    const alt = img.attrs.alt ?? '';
    if (!alt.trim()) problems.push(`${where}: the poster has no alt text`);
    else if (alt !== textOf(String(poster.alt))) problems.push(`${where}: the poster's alt text is ${show(alt)}, expected ${show(poster.alt)} (${poster.written ? 'the sheet\'s posterAlt' : 'the site\'s words, content/site.yml product.poster'})`);
  }

  // The slip, exactly with measurements: in the board, nowhere else.
  const slips = elementsWith(board.inner, 'data-slip').length;
  const everywhere = elementsWith(html, 'data-slip').length;
  const m = product.measurements ? 1 : 0;
  if (slips !== m || everywhere !== m) problems.push(`${where}: ${slips} slip(s) [data-slip] in the board (${everywhere} on the page), expected ${m} (${m ? 'the catalog holds measurements: the slip beside the poster, before the rule' : 'the catalog holds no measurement: the poster alone'})`);

  // The head: its parts in their order, each exactly when its datum is; nothing else said.
  const present = {
    'data-cartouche': true,
    'data-product-name': true,
    'data-tagline': Boolean(want.tagline),
    'data-licences': want.licences.length > 0,
    'data-install-command': Boolean(product.installCommand),
  };
  let rest = head.inner;
  let last = -1;
  for (const name of HEAD_PARTS) {
    const found = elementsWith(head.inner, name);
    const expected = present[name] ? 1 : 0;
    if (found.length !== expected) {
      problems.push(`${where}: ${found.length} [${name}] in the head, expected ${expected}`);
      continue;
    }
    if (!expected) continue;
    if (found[0].at < last) problems.push(`${where}: [${name}] is not in its place in the head (${HEAD_PARTS.filter((n) => present[n]).join(', ')})`);
    last = found[0].at;
    rest = rest.replace(outerOf(head.inner, found[0]), ' ');
  }
  for (const [name, why] of Object.entries(HEAD_GONE)) {
    const found = elementsWith(head.inner, name);
    if (found.length) problems.push(`${where}: ${found.length} [${name}] in the head, expected 0: ${why}`);
  }
  const said = textOf(rest.replace(/<[^>]*>/g, ' '));
  if (said) problems.push(`${where}: the head says ${show(said)} beside its parts: nothing else (no label nor frame of a « chapô »)`);
  const name = elementsWith(head.inner, 'data-product-name');
  const h1 = [...html.matchAll(/<h1\b([^>]*)>/gi)];
  if (h1.length !== 1 || !('data-product-name' in attributesOf(h1[0][1])) || name.length !== 1 || name[0].tag !== 'h1' || text(name[0]) !== textOf(product.name)) {
    problems.push(`${where}: ${h1.length} <h1> on the page, expected one, the name [data-product-name] in the head, saying ${show(product.name)}`);
  }
  const tagline = elementsWith(head.inner, 'data-tagline');
  if (want.tagline && tagline.length === 1 && text(tagline[0]) !== textOf(String(want.tagline))) problems.push(`${where}: the sentence says ${show(text(tagline[0]))}, the sheet's tagline is ${show(want.tagline)}`);
  return problems;
}

/** The URLs of the image of the poster on `html`: its `src`, then each candidate of its `srcset`. */
export function posterUrlsOf(html) {
  const [img] = elementsWith(html, 'data-poster');
  if (!img) return [];
  const candidates = (img.attrs.srcset ?? '').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean);
  return [...(img.attrs.src ? [img.attrs.src] : []), ...candidates];
}

/** The side, in pixels, of the square two pictures are compared at, and the most they may differ to be one picture. */
export const PICTURE_SIDE = 16;
export const SAME_PICTURE = 0.02;

/**
 * How far apart two pictures are: the mean of the absolute differences of their channels, 0 (the
 * same pixels) to 1, each picture its raw RGB pixels at PICTURE_SIDE × PICTURE_SIDE. Encodings,
 * sizes and qualities of one picture stay well under SAME_PICTURE; two posters do not.
 * @param {Uint8Array} a
 * @param {Uint8Array} b
 */
export function pictureDistance(a, b) {
  if (a.length !== b.length || a.length === 0) return 1;
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
  return sum / a.length / 255;
}

/**
 * The problems of the picture of the product's own poster on its page: every file the poster's image
 * names (its `src` and each candidate of its `srcset`) is a file of `distDir` showing the same picture
 * as the product's poster at its stable URL, brand/posters/<slug>.webp (src/lib/brand-images.ts) — not
 * another poster. A product without its own poster: none (pageTopProblems holds its provisional one).
 * @param {string} html the page
 * @param {any} product a product of the built catalog
 * @param {string} distDir
 * @param {(file: string) => Promise<Uint8Array>} pixels the raw RGB pixels of an image file at PICTURE_SIDE × PICTURE_SIDE (sharp, in scripts/check-dist.mjs)
 * @returns {Promise<{ problems: string[], distances: number[] }>}
 */
export async function posterPictureProblems(html, product, distDir, pixels) {
  if (product.posterPath === null || product.posterPath === undefined) return { problems: [], distances: [] };
  const where = `dist/${product.slug}/index.html`;
  const stable = join(distDir, 'brand', 'posters', `${product.slug}.webp`);
  if (!existsSync(stable)) return { problems: [`${where}: no dist/brand/posters/${product.slug}.webp to compare the poster with`], distances: [] };
  const own = await pixels(stable);
  const urls = posterUrlsOf(html);
  if (!urls.length) return { problems: [`${where}: the poster's image names no file`], distances: [] };
  const problems = [];
  const distances = [];
  for (const url of urls) {
    const file = join(distDir, decodeURIComponent(new URL(url, 'https://x.invalid').pathname).replace(/^\/+/, ''));
    if (!existsSync(file)) {
      problems.push(`${where}: the poster's image ${url} is not a file of dist/`);
      continue;
    }
    const d = pictureDistance(own, await pixels(file));
    distances.push(d);
    if (d > SAME_PICTURE) problems.push(`${where}: the poster's image ${url} is not the product's poster (${d.toFixed(3)} from brand/posters/${product.slug}.webp, at most ${SAME_PICTURE})`);
  }
  return { problems, distances };
}
