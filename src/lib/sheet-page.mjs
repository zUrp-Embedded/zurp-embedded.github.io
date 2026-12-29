// What the page of a product shows, part by part — the « Bureau of Measures » template's page of a
// library (ticket #10): the cartouche, the name and its sentence, the licences, the install command, the measurement slip, the filing tabs, the blocks of its manual, the
// « Measurements » and « File status » sections. Computed from the product of the built catalog (src/data/catalog.ts) and the
// texts of content/ (site.yml `product`, its `manual` the vocabulary of the manuals, catalog.yml
// `statuses`, licences.yml); never a word of its own. The HTML of a block of the manual is
// src/lib/manual.mjs's (manualHtml).
//
// Plain JavaScript, so that the page (src/pages/[slug]/index.astro and its components), the
// post-build guard (scripts/lib/check-page.mjs) and the tests read the same model.
//
// THE DECISIONS (ticket #10):
//   - a part exists only when its datum does: no measurements, no slip, no « Measurements » section
//     nor tab; no file status, no « File status » section nor « Status » tab; no install command, no
//     install block; no file of a tab of the manual shown, no block of that tab nor its filing tab.
//     The link to the repository is in the reference of every block's band (ticket #115, below),
//     never in the head of the file nor a tab: a page without a block has none;
//   - the fields of the organisation are optional (zurp-o-matic.yml, the human's decision of
//     2026-12-03): no tagline, no sentence under the name (`tagline` null); no category, no CLASS
//     box in the cartouche — nothing stands in place of a field the sheet does not write;
//   - a status out of content/catalog.yml (the engine publishes it as the sheet writes it, the
//     human's principle of 2026-12-03): the STATUS box says its value, as written, in the form of
//     a known status's label — no label nor colour of its own;
//   - THE MANUAL (ticket #49, the human's decision of 2026-12-02: the page is the users' documentation):
//     each tab of the vocabulary the product writes is a numbered block, in this order on the page —
//     the blocks of the manual up to the tab that took the place of « About » (`replacesAbout`,
//     content/site.yml: Overview), « Measurements », the other blocks of the manual (Assembly,
//     Setup, Usage), « File status »: what the product is, then the proof, then the how, then the
//     state of the file. No tab is named here: the vocabulary says them and their order. A block
//     holds every file of its tab, one per language (src/lib/manual.mjs); a tab written in one
//     language other than English carries the line that says so (`manual.fallback.<lang>`, when
//     content/site.yml has one for it). The filing tabs are the blocks, one each, in their order, and
//     nothing else (ticket #81, the human's choices of 2026-12-07): the page shows one block at a
//     time, the one its tab opens; « Conditions » is no tab — its sentence stays in « Measurements »,
//     anchored `conditions` —, and the repository link is in each block's band;
//   - the slip shows the FIRST measurement the sheet publishes (the sheet's order decides). With a
//     comparison: the factor, two graduated rules on one scale (the larger value fills it), and who
//     wins, said in words — the factor alone would read as the product winning; without one: the
//     value and its unit, no rule;
//   - the factor is the catalog's (`comparison.factor`, never recomputed), rounded to one decimal, and
//     shown whole when that reaches 10 (ticket #117, the human on 2026-12-09: « ×500 tout court » —
//     past 10 a decimal says nothing of an order of magnitude, and « ×500.0 » broke the slip's line):
//     500 → ×500, 12.4 → ×12, 9.96 → ×10, 9.94 → ×9.9, 2 → ×2.0, 1.449 → ×1.4. Shown as ×1.0, it is a
//     tie, and no side is named (ticket #196: the catalog's `winner`, src/lib/sheet-data.mjs, deducedGap);
//   - the numbers of a measurement — its value, its reference's, the factor — carry the decimal mark of
//     the site's language the page is read in (`decimal` of content/: « 14.31 », « 14,31 » in French;
//     the human, 2026-12-29, ticket #196), and nothing else of them changes: no thousands separator,
//     no rounding. A text the sheet writes (a quantity, a unit, a name, a machine) is never touched;
//   - the sections are numbered in the order of those present — their band says the number, the
//     separator, the title (ticket #29: « 1 / Measurements », the mock-up « Bureau chaleureux ») —,
//     and their reference carries the product's name in capitals, as the template's « ZE-014 / SECT.
//     n » (no file number: « ZE-014 » was a placeholder), then, in place of « SECT. n » (ticket #115,
//     the human's request of 2026-12-09: the number is already in « n / Title »), the link to the
//     product's repository — « GREMLIN / FILE ON GITHUB ↗ »: the template `section.reference` writes
//     `{{product}}` then `{{repo}}`, the link's text `repoLink` and `newTabArrow`, in a new tab. The
//     sheet's band sticks in a window 640 px wide and 720 px high or more (tickets #104, #194): the
//     link stays at hand all through the reading there,
//     where the button of the head (« Full file ↗ », tickets #81 to #113) went at the first scroll —
//     it is gone, and the page holds no other link to the repository;
//   - the head of the product's column in the « Measurements » table is its name in capitals, as
//     the three other heads are written (ticket #14).
//   - measurements the sheet declares test data (`measurements.illustrative`, ticket #19) are shown
//     as any others — the gap still deduced —, but the slip carries the notice
//     `measurements.illustrative` (the charter rév. C, § 8), and the « Measurements » section the
//     SPECIMEN stamp (`specimen`, the word `measurements.specimen` alone) in place of MEASURED
//     (`stamp: null`): test data are never stamped measured (§ 5.1). The SPECIMEN stamp replaced the
//     section's band of the notice (the human, 2026-11-30, ticket #29).
//   - the MEASURED stamp names the commit in its short form, its first SHORT_COMMIT (7) characters,
//     git's convention (ticket #40): a sheet may write the commit whole, 40 characters, which on one
//     unbreakable line widened the page past a 320 px screen. The commit stays whole in the sheet, in
//     the catalog and in the slip's COMMIT field, which the slip's validity line points at.
//   - THE LANGUAGES (zurp-o-matic 7ec8e70, src/lib/languages.mjs): the tagline and the category
//     written by language are in the model as written, a table of languages, which the page renders
//     in a group of the engine's mechanism. The three data written by language make the parts that
//     say them — the install command, the slip, the table, the conditions and the stamp of
//     « Measurements », the entries of « File status » — one version per language (productVariants),
//     each the model of the page in that language, a datum without it in the language the page shows
//     without JavaScript; the reader sees one. Which parts exist, their sections, numbers, anchors
//     and filing tabs are the same in every language (a datum is present in all or none): one of
//     each, the model of the page (productPage).
//   - THE POSTER (ticket #65, the layout « D · Mix » the human validated on 2026-12-05): on top of
//     every page, the product's own poster when the catalog carries one (`posterPath`), else the
//     provisional poster its slug picks (src/lib/placeholder-posters.mjs, placeholderFor) — the one of
//     its tile and of its social card: the page shows what the repository delivers, and its fallback
//     is the site's everywhere else. Its alt text is the sheet's `posterAlt`, as written (a table of
//     languages, or one text), for its own poster; the site's words otherwise (`poster.alt`, or
//     `poster.provisional` with the title drawn on the provisional poster) — never the `posterAlt`
//     of a poster the product lacks (pagePoster);
//   - THE SITE'S WORDS (ticket #62) are the texts of `options`, in one language of the site
//     (pageOptionsIn: content/ in English, content/fr/ in French): the page computes the model in
//     each and renders what differs in a group of the mechanism (src/lib/languages.mjs,
//     inSiteLangs); the versions of the parts the three data make are one per language of the site
//     and of the datum (productVariants), each in the words of its language.

import { catalogContent, fill, licenseContent, manualContentOf, siteContent, statusLabel } from './content.mjs';
import { licenseStamps } from './license-stamp.mjs';
import { manualTabs } from './manual.mjs';
import { SITE_LANG, inLanguage, pageLangs, siteLangOf, withSiteLangs } from './languages.mjs';
import { SHEET_DATA, factorDigits } from './sheet-data.mjs';
import { placeholderContent, placeholderFor, placeholderPath } from './placeholder-posters.mjs';

/** The four states of a file entry, in the order the template shows them. */
export const FILE_STATES = ['done', 'in-progress', 'not-started', 'out-of-scope'];

/** The characters of a commit the MEASURED stamp shows: git's short form. */
export const SHORT_COMMIT = 7;

/** The anchors of the page's sections of the sheet — the filing tabs point at the blocks' (a block of the manual is anchored by its id) —, and of the conditions' sentence in « Measurements », which opens that block. */
export const ANCHORS = { measurements: 'measurements', status: 'status', conditions: 'conditions' };

/** The keys of content/site.yml `product` the page reads, each a text. */
const TEXT_KEYS = [
  'title',
  'poster.alt',
  'poster.provisional',
  'cartouche.status',
  'cartouche.revision',
  'cartouche.noRelease',
  'cartouche.class',
  'install.label',
  'install.prompt',
  'tabs.label',
  'tabs.measurements',
  'tabs.status',
  'repoLink',
  'newTabArrow',
  'value',
  'factor',
  'decimal',
  'none',
  'wins',
  'tie',
  'slip.title',
  'slip.against',
  'slip.alone',
  'slip.reference',
  'slip.commit',
  'slip.passes',
  'slip.passesValue',
  'slip.machine',
  'slip.date',
  'slip.valid',
  'section.separator',
  'section.reference',
  'measurements.title',
  'measurements.quantity',
  'measurements.reference',
  'measurements.product',
  'measurements.gap',
  'measurements.referenceValue',
  'measurements.conditions',
  'measurements.pass',
  'measurements.passes',
  'measurements.stamp',
  'measurements.stampLine',
  'measurements.specimen',
  'measurements.illustrative',
  'fileStatus.title',
  'fileStatus.state',
  'fileStatus.item',
  ...FILE_STATES.map((s) => `fileStatus.states.${s}`),
];

/**
 * The texts of the product page, from a parsed content/site.yml: its `product`, every key the page
 * reads checked — a missing one fails the build, named.
 * @param {any} site content/site.yml, parsed (siteContent)
 */
export function productPageTexts(site) {
  const texts = site?.product;
  const missing = TEXT_KEYS.filter((key) => {
    const v = key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), texts);
    return typeof v !== 'string' || v.trim() === '';
  });
  if (missing.length) throw new Error(`content: content/site.yml: ${missing.map((k) => `\`product.${k}\``).join(', ')} missing`);
  // The lines of a tab written in one language other than English: optional, each a text.
  const fallback = texts.manual?.fallback ?? {};
  const wrong = Object.entries(fallback).filter(([, v]) => typeof v !== 'string' || v.trim() === '');
  if (wrong.length) throw new Error(`content: content/site.yml: ${wrong.map(([k]) => `\`product.manual.fallback.${k}\``).join(', ')} must be a non-empty text`);
  // The reference of a block writes the name, then the repository link (ticket #115): the page has
  // no other link to the repository.
  const reference = texts.section.reference;
  const [name, repo] = [PRODUCT_MARK, REPO_MARK].map((mark) => reference.search(mark));
  if (name < 0 || repo < 0 || repo < name) throw new Error(`content: content/site.yml: \`product.section.reference\` is ${JSON.stringify(reference)}: it writes {{product}}, then {{repo}} (the link to the product's repository)`);
  manualContentOf(site);
  return texts;
}

/** The digits of a number, with the decimal mark of the texts' language in place of the dot. */
const withDecimal = (digits, texts) => digits.replace('.', texts.decimal);

/** A value and its unit, as the page writes it: the number in the texts' language, the unit as the sheet writes it. */
export const formatValue = (value, unit, texts) => fill(texts.value, { value: withDecimal(String(value), texts), unit });

/** A factor (≥ 1, unrounded, the catalog's), as the page writes it (factorDigits), in the texts' language. */
export const formatFactor = (factor, texts) => fill(texts.factor, { factor: withDecimal(factorDigits(factor), texts) });

/** The number of runs in words, agreeing with it: « 1 pass », « 50 passes ». */
const passesText = (runs, texts) => fill(runs === 1 ? texts.measurements.pass : texts.measurements.passes, { runs });

/** Who wins a comparison, in words. */
const winsText = (comparison, product, texts) =>
  comparison.winner === 'tie' ? texts.tie : fill(texts.wins, { name: comparison.winner === 'product' ? product.name : comparison.name });

/** The markers of the reference's template (content/site.yml `product.section.reference`): the product's name, the repository link. */
const PRODUCT_MARK = /\{\{\s*product\s*\}\}/;
const REPO_MARK = /\{\{\s*repo\s*\}\}/;

/**
 * The reference of a block cut around the product's name and the link to its repository (ticket
 * #109: the band sets the name apart, larger; ticket #115: the link in place of « SECT. n »): the
 * template's text before its first `{{product}}`, the name, the text up to its first `{{repo}}`
 * after it, the link, and the rest — each text filled with the same view, so that the parts, end to
 * end, the link saying its text and its arrow, are exactly the reference. Without `{{product}}`, all
 * is `before`, the name and the rest empty; without `{{repo}}` after the name, or without a link
 * given, no link.
 * @param {string} template
 * @param {{ product: string, n: number }} view
 * @param {{ href: string, text: string, arrow: string } | null} [link] the repository link
 * @returns {{ before: string, name: string, after: string, link: { href: string, text: string, arrow: string } | null, end: string }}
 */
export function referenceParts(template, view, link = null) {
  const m = template.match(PRODUCT_MARK);
  if (!m) return { before: fill(template, view), name: '', after: '', link: null, end: '' };
  const rest = template.slice(m.index + m[0].length);
  const r = link ? rest.match(REPO_MARK) : null;
  return {
    before: fill(template.slice(0, m.index), view),
    name: view.product,
    after: fill(r ? rest.slice(0, r.index) : rest, view),
    link: r ? link : null,
    end: r ? fill(rest.slice(r.index + r[0].length), view) : '',
  };
}

/** A width on the slip's scale, in percent of the larger value. */
const width = (value, max) => (max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 1000) / 10)) : 0);

/**
 * The model of the page of `product`: its three data in the site's language, else in the first
 * language each is written in (the model of the page without JavaScript; productVariants gives the
 * others).
 * @param {any} written a product of the built catalog
 * @param {{ texts: any, statuses: Record<string, { label: string }>, licences: any }} options
 *   `texts` productPageTexts(content/site.yml), `statuses` content/catalog.yml, `licences` content/licences.yml
 */
export function productPage(written, { texts, statuses, licences }) {
  const product = inLanguage(written, SITE_LANG, SHEET_DATA);
  const t = texts;
  const name = product.name;
  const m = product.measurements;
  const c = m?.results[0]?.comparison ?? null;
  const first = m?.results[0] ?? null;
  const conditions = m?.conditions ?? null;
  const illustrative = m?.illustrative === true;
  const notice = illustrative ? t.measurements.illustrative : null;

  // The blocks of the manual, in the order of the vocabulary; those up to the tab that took the place
  // of « About » before « Measurements ».
  const vocabulary = manualContentOf({ product: t });
  const ids = vocabulary.tabs.map((x) => x.id);
  const lead = vocabulary.aboutTab ? ids.slice(0, ids.indexOf(vocabulary.aboutTab) + 1) : [];
  const manual = (manualTabs(product, ids) ?? []).map((x) => {
    const one = x.files.length === 1 ? x.files[0].lang : null;
    return {
      kind: 'manual',
      id: x.id,
      title: vocabulary.tabs.find((v) => v.id === x.id).title,
      langs: x.files.map((f) => f.lang),
      fallback: one !== null && one !== SITE_LANG ? (t.manual.fallback?.[one] ?? null) : null,
    };
  });
  const present = [
    ...manual.filter((b) => lead.includes(b.id)),
    m && { kind: 'measurements', id: ANCHORS.measurements, title: t.measurements.title, tab: t.tabs.measurements },
    ...manual.filter((b) => !lead.includes(b.id)),
    product.fileStatus && { kind: 'fileStatus', id: ANCHORS.status, title: t.fileStatus.title, tab: t.tabs.status },
  ].filter(Boolean);
  // The link to the product's repository, in the reference of each block (ticket #115), in a new tab.
  const repo = { href: product.repo, text: t.repoLink, arrow: t.newTabArrow };
  const blocks = present.map((s, i) => ({
    ...s,
    n: i + 1,
    separator: t.section.separator,
    reference: fill(t.section.reference, { product: name.toUpperCase(), n: i + 1, repo: `${repo.text} ${repo.arrow}` }),
    referenceParts: referenceParts(t.section.reference, { product: name.toUpperCase(), n: i + 1 }, repo),
  }));
  const sections = blocks.map(({ id, n, separator, title, reference, referenceParts: parts }) => ({ id, n, separator, title, reference, referenceParts: parts }));
  const numberOf = (id) => sections.find((s) => s.id === id) ?? null;

  const stamps = licenseStamps(product, licences);
  const max = c ? Math.max(first.value, c.value) : 0;

  return {
    name,
    tagline: product.tagline ?? null,
    cartouche: [
      // A status out of content/catalog.yml: its value, as the sheet writes it (statusLabel).
      { key: 'status', label: t.cartouche.status, value: statusLabel(statuses, product.status) },
      { key: 'revision', label: t.cartouche.revision, value: product.release?.tag ?? t.cartouche.noRelease },
      product.category && { key: 'class', label: t.cartouche.class, value: product.category },
    ].filter(Boolean),
    licences: ['software', 'hardware'].filter((kind) => stamps[kind]).map((kind) => ({ kind, text: stamps[kind].text, title: stamps[kind].title })),
    install: product.installCommand ? { label: t.install.label, prompt: t.install.prompt, command: product.installCommand } : null,
    // Every block, in the order of the page: `kind` (manual, measurements, fileStatus), its id (its
    // anchor), number, title and reference; a block of the manual the languages of its files, in the
    // engine's order, and the line of a tab written in one language other than English.
    blocks: blocks.map(({ tab, ...b }) => b),
    manual: blocks.filter((b) => b.kind === 'manual').map(({ tab, kind, ...b }) => b),
    // The filing tabs: one per block, in the blocks' order, each to its block's anchor.
    tabs: {
      label: fill(t.tabs.label, { product: name }),
      anchors: blocks.map((b) => ({ href: `#${b.id}`, text: b.tab ?? b.title })),
      // The folders behind the one shown, a slice each at the bottom of the band (ticket #111: one per
      // other block, no cap — none for a block alone).
      slices: Math.max(blocks.length - 1, 0),
    },
    slip: first && {
      title: t.slip.title,
      notice,
      line: c ? fill(t.slip.against, { quantity: first.quantity, reference: c.name }) : fill(t.slip.alone, { quantity: first.quantity }),
      figure: c ? formatFactor(c.factor, t) : formatValue(first.value, first.unit, t),
      verdict: c && { winner: c.winner, text: winsText(c, product, t) },
      rules: c
        ? [
            { side: 'reference', label: t.slip.reference, value: formatValue(c.value, first.unit, t), width: width(c.value, max) },
            { side: 'product', label: name, value: formatValue(first.value, first.unit, t), width: width(first.value, max) },
          ]
        : [],
      fields: [
        { key: 'commit', label: t.slip.commit, value: conditions.commit },
        { key: 'passes', label: t.slip.passes, value: fill(t.slip.passesValue, { runs: conditions.runs, statistic: conditions.statistic }) },
        { key: 'machine', label: t.slip.machine, value: conditions.machine },
        { key: 'date', label: t.slip.date, value: conditions.date },
      ],
      valid: t.slip.valid,
    },
    measurements: m && {
      ...numberOf(ANCHORS.measurements),
      heads: [t.measurements.quantity, t.measurements.reference, fill(t.measurements.product, { product: name.toUpperCase() }), t.measurements.gap],
      rows: m.results.map((r) => ({
        quantity: r.quantity,
        protocol: r.protocol.url,
        reference: r.comparison ? fill(t.measurements.referenceValue, { name: r.comparison.name, value: formatValue(r.comparison.value, r.unit, t) }) : t.none,
        value: formatValue(r.value, r.unit, t),
        gap: r.comparison ? formatFactor(r.comparison.factor, t) : t.none,
        winner: r.comparison?.winner ?? null,
        wins: r.comparison ? winsText(r.comparison, product, t) : null,
      })),
      conditions: fill(t.measurements.conditions, { machine: conditions.machine, passes: passesText(conditions.runs, t), statistic: conditions.statistic }),
      stamp: illustrative ? null : { title: t.measurements.stamp, line: fill(t.measurements.stampLine, { date: conditions.date, commit: conditions.commit.slice(0, SHORT_COMMIT) }) },
      specimen: illustrative ? { word: t.measurements.specimen } : null,
    },
    fileStatus: product.fileStatus && {
      ...numberOf(ANCHORS.status),
      heads: [t.fileStatus.state, t.fileStatus.item],
      entries: product.fileStatus.map((e) => ({ state: e.state, label: t.fileStatus.states[e.state], text: e.text })),
    },
  };
}

/**
 * The models of the page per language — those of the site's texts (SITE_LANGS) and those `fields`
 * (some of the three data) are written in, in that order: each the page as a reader of that language
 * reads it, each datum in that language (else in the language the page shows without JavaScript),
 * the site's texts in that language (else in English: `optionsIn(siteLangOf(lang))`). The page
 * groups the parts of a datum, which say both the datum and the site's words, by these languages:
 * the slip and « Measurements » by those of `measurements`, « File status » by those of `fileStatus`.
 * @param {any} product a product of the built catalog
 * @param {(lang: string) => Parameters<typeof productPage>[1]} optionsIn the options of productPage, in a language of the site
 * @param {readonly string[]} [fields]
 * @returns {Array<{ lang: string, page: ReturnType<typeof productPage> }>}
 */
export function productVariants(product, optionsIn, fields = SHEET_DATA) {
  const langs = withSiteLangs(pageLangs(fields.map((k) => product[k])));
  return langs.map((lang) => ({ lang, page: productPage(inLanguage(product, lang, SHEET_DATA), optionsIn(siteLangOf(lang))) }));
}

/**
 * The poster on top of the page of `product` (THE POSTER, above): its own when the catalog carries
 * one (`own`), else the provisional poster its slug picks (`id`, served at `src`), and its alt text
 * — the sheet's `posterAlt` as written for its own poster (`written`), else the site's words.
 * @param {any} product a product of the built catalog
 * @param {{ texts: any, placeholders: { posters: Array<{ id: string, title: string }> } }} options
 *   `texts` productPageTexts(content/site.yml), `placeholders` content/placeholders.yml
 *   (placeholderContent): pageOptionsIn gives both, in a language of the site
 * @returns {{ own: boolean, id: string | null, src: string | null, alt: unknown, written: boolean }}
 */
export function pagePoster(product, { texts, placeholders }) {
  const name = product.name;
  if (product.posterPath !== null && product.posterPath !== undefined) {
    const written = product.posterAlt !== null && product.posterAlt !== undefined && product.posterAlt !== '';
    return { own: true, id: null, src: null, alt: written ? product.posterAlt : fill(texts.poster.alt, { product: name }), written };
  }
  const id = placeholderFor(product.slug);
  const title = placeholders.posters.find((p) => p.id === id)?.title;
  if (!title) throw new Error(`content: content/placeholders.yml has no title for the provisional poster ${JSON.stringify(id)}`);
  return { own: false, id, src: `/${placeholderPath(id)}`, alt: fill(texts.poster.provisional, { product: name, title }), written: false };
}

/**
 * The options of productPage in `lang`, a language of the site: content/site.yml `product`,
 * content/catalog.yml `statuses` and content/licences.yml in that language (src/lib/content.mjs), and
 * the texts of the provisional posters (content/placeholders.yml: the titles drawn on them, English
 * in every language — an image's text), which pagePoster reads.
 * @param {string | undefined} root
 * @param {string} lang
 */
export const pageOptionsIn = (root, lang) => ({
  texts: productPageTexts(siteContent(root, lang)),
  statuses: catalogContent(root, lang).statuses,
  licences: licenseContent(root, lang),
  placeholders: placeholderContent(root),
});
