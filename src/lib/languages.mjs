// The languages of zUrp Embedded's pages: the site's default language, and the engine's mechanism
// of languages (zurp-o-matic/lang/page.mjs) given it. A member may write a field of its sheet once,
// or once per language (zurp-o-matic/catalog/languages.mjs: `tagline: { en: …, fr: … }`); its manual
// is one file per tab and per language. A page holds every language of what it shows, and the reader
// sees one — the one chosen with the button, else their browser's, else the site's default, else a
// language the content has (the engine's rule, zurp-o-matic/lang/page.mjs). Nothing is left out for
// its language, and nothing on the page says a translation is missing (the human's rule of
// 2026-12-04: « on a des sources avec des tags langue, un navigateur qui publie sa langue, on affiche
// ce qu'on a et qui match »): the report of the build says it, in a notice
// (src/lib/expected-languages.mjs).
//
// THE DEFAULT LANGUAGE (SITE_LANG) is English: the language of content/, of <html lang>, and of what a
// page shows without JavaScript — each content in English, or, for one without English, in the first
// language it writes.
//
// THE SITE'S OWN TEXTS (ticket #62, the human's decision of 2026-12-04: the projects of the
// organisation in French and English) are written in each language of the site (SITE_LANGS): English
// in content/, French in content/fr/ (src/lib/content.mjs, SHOWN_TEXTS). A page computes them in each
// (inSiteLangs): a text that differs is a table of languages, which the page renders as a content
// written by language — a group of the mechanism, an attribute the mechanism sets —; the rest (a
// name, a text of a sheet) stays one. The <title>, the meta description and the social cards, which
// cannot change with the reader, stay English (src/lib/content.mjs, UNSHOWN_TEXTS; fixedOf).
//
// WHAT A PAGE HOLDS BY LANGUAGE: the languages of the site, then (pageLangsOf) those of the fields of a
// product it shows (SHOWN_FIELDS) written by language — the three data of the « Bureau of Measures »
// included, each judged language by language (src/lib/interpretation.mjs, sheetDataOf) —, and of each
// tab of its manual written in two languages or more (withSiteLangs). A tab written in one language is
// one content, outside the mechanism: it shows to every reader as it is (src/lib/manual.mjs). Every
// page thus holds two languages at least: the mechanism in its head
// (src/components/v2/LangHead.astro) and the button (src/components/v2/LangChoice.astro), and one
// choice of language for the whole page — the site's texts and the member's fields alike.
//
// Plain JavaScript, so that the pages, the post-build guard (scripts/check-dist.mjs) and the tests
// read the same functions.

import { fixedValue, langAttributes, langHead, langVersions, pageLangs, shownLang } from '../../zurp-o-matic/lang/page.mjs';
import { langEntries } from '../../zurp-o-matic/catalog/languages.mjs';

/** The site's default language. */
export const SITE_LANG = 'en';

/**
 * The languages of the site's own texts — content/ in English, content/fr/ in French
 * (src/lib/content.mjs, SHOWN_TEXTS) —, the default first. Every page holds them.
 */
export const SITE_LANGS = Object.freeze([SITE_LANG, 'fr']);

/** The language of the site's texts a reader of `lang` reads: `lang` when the site writes it, else the default (null: the page without JavaScript). */
export const siteLangOf = (lang) => (lang !== null && lang !== undefined && SITE_LANGS.includes(lang) ? lang : SITE_LANG);

/** `langs` (a page's, in order) after the languages of the site's texts, which every page holds. */
export const withSiteLangs = (langs) => [...SITE_LANGS, ...langs.filter((l) => !SITE_LANGS.includes(l))];

const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isPlainMap = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

/**
 * Values computed in each language as one value: the same in every language, that value; lists of
 * as many items, or mappings of the same keys (not tables of languages), item by item and key by
 * key; otherwise a table of languages (`{ en: …, fr: … }`), which the page renders as a content
 * written by language (versionsOf, attributesOf).
 * @param {Array<[string, unknown]>} entries each language and its value
 */
function zipLangs(entries) {
  const values = entries.map(([, v]) => v);
  if (values.every((v) => sameValue(v, values[0]))) return values[0];
  if (values.every((v) => Array.isArray(v) && v.length === values[0].length)) return values[0].map((_, i) => zipLangs(entries.map(([l, v]) => [l, v[i]])));
  const keys = isPlainMap(values[0]) ? Object.keys(values[0]) : null;
  if (keys && values.every((v) => isPlainMap(v) && langEntries(v) === null && sameValue(Object.keys(v), keys))) return Object.fromEntries(keys.map((k) => [k, zipLangs(entries.map(([l, v]) => [l, v[k]]))]));
  return Object.fromEntries(entries);
}

/**
 * What a page makes of the site's texts, in every language of the site, as one value
 * (zipLangs): `of(lang)` is computed in each language of SITE_LANGS; a text that differs becomes a
 * table of languages, the rest stays as it is — a name, a text of a sheet, a whole number.
 * @template T
 * @param {(lang: string) => T} of
 * @returns {T}
 */
export const inSiteLangs = (of) => zipLangs(SITE_LANGS.map((lang) => [lang, of(lang)]));

/** The classes of a group of the mechanism and of each of its versions: neither has a box of its own (LangHead.astro). */
export const LANG_GROUP_CLASS = 'lang-group';
export const LANG_VERSION_CLASS = 'lang-version';

/**
 * A content written by language as the page places it: the attributes of its group and its
 * versions, each with its value and its attributes (its `lang`, `data-lang-off` but for the one
 * shown without JavaScript, the class of a version) — or null for a value written once.
 * @param {unknown} value
 * @returns {null | { langs: string[], group: Record<string, string>, versions: Array<{ lang: string, value: any, shown: boolean, attrs: Record<string, string> }> }}
 */
export function versionsOf(value) {
  const grouped = langVersions(value, SITE_LANG);
  if (grouped === null) return null;
  return {
    langs: grouped.langs,
    group: { class: LANG_GROUP_CLASS, ...grouped.group },
    versions: grouped.versions.map((v) => ({ ...v, attrs: { class: LANG_VERSION_CLASS, ...v.attrs } })),
  };
}

/** The value of an output that cannot change with the reader (a <meta>, an image drawn at the build). */
export const fixedOf = (value) => fixedValue(value, SITE_LANG);

/** The attributes of an element whose values may be written by language (an image's `alt`). */
export const attributesOf = (values) => langAttributes(values, SITE_LANG);

/** What the <head> of a page holding `langs` holds for them: the <style> and the inline <script> (langHead). */
export const headOf = (langs) => langHead({ langs, defaultLang: SITE_LANG });

/** The fields of a product a page shows that a sheet may write by language. */
export const SHOWN_FIELDS = Object.freeze(['tagline', 'category', 'measurements', 'fileStatus', 'installCommand']);

/** The fields of a product its tile on the home page shows. */
export const TILE_FIELDS = Object.freeze(['tagline', 'posterAlt']);

/**
 * The files of a tab of a manual as a table of languages (`{ <lang>: <file> }`), for a tab written in
 * two languages or more; null for one written in one (one content, outside the mechanism).
 * @param {ReadonlyArray<{ lang: string }>} files
 */
export const filesByLang = (files) => (files.length > 1 ? Object.fromEntries(files.map((f) => [f.lang, f])) : null);

/**
 * The languages of the page of a product: those of the fields it shows written by language, then
 * those of the tabs of its manual written in two languages or more, in the order they first appear.
 * @param {Record<string, unknown>} product
 * @param {ReadonlyArray<{ files: ReadonlyArray<{ lang: string }> }>} [tabs] the tabs of its manual the page shows (src/lib/manual.mjs, manualTabs)
 * @returns {string[]}
 */
export const pageLangsOf = (product, tabs = []) => pageLangs([...SHOWN_FIELDS.map((f) => product[f]), ...tabs.map((t) => filesByLang(t.files))]);

/**
 * The name of each language on the button: content/site.yml `languages.names`, else the tag itself
 * in capitals (a language no text of the site names).
 * @param {readonly string[]} langs
 * @param {{ names?: Record<string, string> }} texts content/site.yml `languages`
 */
export const langChoices = (langs, texts) => langs.map((lang) => ({ lang, name: texts?.names?.[lang] ?? lang.toUpperCase() }));

/**
 * A product as a reader of `lang` sees it: each of `fields` written by language in that language —
 * else in the one the page shows without JavaScript (the site's language, else the first written),
 * as the engine's mechanism shows a content without the reader's language. The other fields as they are.
 * @template {Record<string, unknown>} P
 * @param {P} product
 * @param {string} lang
 * @param {readonly string[]} fields
 * @returns {P}
 */
export function inLanguage(product, lang, fields) {
  const out = { ...product };
  for (const field of fields) {
    const entries = langEntries(product[field]);
    if (entries === null) continue;
    const langs = entries.map(([l]) => l);
    const pick = langs.includes(lang) ? lang : shownLang(langs, SITE_LANG);
    out[field] = entries.find(([l]) => l === pick)[1];
  }
  return out;
}

/**
 * The language a content written in `langs` is read in by a reader of `lang`: `lang` when it has it,
 * else the one it shows without JavaScript.
 * @param {readonly string[]} langs
 * @param {string | null} lang null: the page without JavaScript
 */
export const readIn = (langs, lang) => (lang !== null && langs.includes(lang) ? lang : shownLang(langs, SITE_LANG));

export { pageLangs };
