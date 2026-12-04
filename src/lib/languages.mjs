// The languages of zUrp Embedded's pages: the site's default language, and the engine's mechanism
// of languages (zurp-o-matic/lang/page.mjs) given it. A member may write a field of its sheet once,
// or once per language (zurp-o-matic/catalog/languages.mjs: `tagline: { en: …, fr: … }`); its manual
// is one file per tab and per language. A page holds every language of what it shows, and the reader
// sees one — the one chosen with the button, else their browser's, else the site's default, else a
// language the content has (the engine's rule, zurp-o-matic/lang/page.mjs). Nothing is left out for
// its language, and nothing says a translation is missing (the human's rule of 2026-12-04: « on a
// des sources avec des tags langue, un navigateur qui publie sa langue, on affiche ce qu'on a et qui
// match »).
//
// THE DEFAULT LANGUAGE (SITE_LANG) is English: the language of the site's own texts (content/), of
// <html lang>, and of what a page shows without JavaScript — each content in English, or, for one
// without English, in the first language it writes.
//
// WHAT A PAGE HOLDS BY LANGUAGE (pageLangsOf): the fields of a product it shows (SHOWN_FIELDS) written
// by language — the three data of the « Bureau of Measures » included, each judged language by
// language (src/lib/interpretation.mjs, sheetDataOf) —, and each tab of its manual written in two
// languages or more. A tab written in one language is one content, outside the mechanism: it shows to
// every reader as it is (src/lib/manual.mjs). A page that holds two languages or more has the
// mechanism in its head (src/components/v2/LangHead.astro) and the button
// (src/components/v2/LangChoice.astro); a page that holds fewer has neither, and is the page it was
// before the languages.
//
// Plain JavaScript, so that the pages, the post-build guard (scripts/check-dist.mjs) and the tests
// read the same functions.

import { fixedValue, langAttributes, langHead, langVersions, pageLangs, shownLang } from '../../zurp-o-matic/lang/page.mjs';
import { langEntries } from '../../zurp-o-matic/catalog/languages.mjs';

/** The site's default language. */
export const SITE_LANG = 'en';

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
