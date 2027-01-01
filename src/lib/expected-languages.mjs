// The languages zUrp Embedded expects of its members, English and French (the human's decision of
// 2026-12-28), and what the site's interpretation (src/lib/interpretation.mjs) reports of a product
// that misses one: ONE notice per product (`org-notice`), naming its fields and the tabs of its manual
// with the language each misses. Nothing is left out for it, and no mode of the build fails on it: the
// product is published as written, its reader sees the language there is (src/lib/languages.mjs).
//
// WHAT COUNTS:
//   - a field of the organisation (`sheetFields` of zurp-o-matic.yml), but those of NEVER (below),
//     written by language without one of the two;
//   - a field of EXPECTED_BY_LANGUAGE written once: it has no language, and the engine never guesses
//     one (zurp-o-matic/catalog/languages.mjs), so it is said written once, never « no French »;
//   - a tab of the manual, of the vocabulary, without a file in one of the two.
// WHAT DOES NOT:
//   - `installCommand`, a command, written once or by language;
//   - `description`, written once or by language: no page, card nor README shows it, so nobody is asked
//     to translate it (the human's decision of 2026-12-29);
//   - `icon`, a file: written by language, it is left out, and has its own problem
//     (src/lib/interpretation.mjs);
//   - `slogan`, `category`, `basedOn`, `posterAlt` written once: a name or a joke often holds in every
//     language;
//   - a field absent, or a datum of the « Bureau of Measures » the site left out whole, which has its
//     own problem. A datum one language of which was left out is read as the sheet writes it: that
//     language is written, and reported wrong, not missing.
// A regional tag is its language, as it is for the reader (zurp-o-matic/lang/page.mjs): `fr-CA` is
// French.

import { langEntries } from '../../zurp-o-matic/catalog/languages.mjs';

/** The languages expected, each with its name in the notice. */
export const EXPECTED_LANGS = Object.freeze({ en: 'English', fr: 'French' });

/** The fields expected by language: written once, they count. */
export const EXPECTED_BY_LANGUAGE = Object.freeze(['tagline', 'measurements', 'fileStatus']);

/** The fields that never count: a command and a file are no text to translate, and the site shows `description` nowhere. */
const NEVER = Object.freeze(['installCommand', 'description', 'icon']);

/** The names of the expected languages `tags` (language tags) miss, in the order of EXPECTED_LANGS. */
const missingOf = (tags) => {
  const written = new Set(tags.map((tag) => tag.split('-')[0]));
  return Object.entries(EXPECTED_LANGS).filter(([lang]) => !written.has(lang)).map(([, name]) => name);
};

/**
 * The notice of the expected languages a product misses (above), as the one problem of a list; an
 * empty list for a product that misses none.
 * @param {{ origin: string, manual?: null | { tabs: Array<{ id: string, files: Array<{ lang: string }> }> } } & Record<string, unknown>} product
 *   its fields as the sheet writes them
 * @param {{ fields: readonly string[], tabs: readonly string[] }} options `fields` the names of the
 *   organisation's fields to read, `tabs` the ids of the manual's vocabulary; the notice follows their order
 * @returns {Array<{ kind: 'org-notice', release: null, file: null, field: null, message: string }>}
 */
export function languageProblems(product, { fields, tabs }) {
  const once = [];
  const missing = new Map();
  const note = (what, tags) => {
    const names = missingOf(tags);
    if (names.length) missing.set(names.join(' nor '), [...(missing.get(names.join(' nor ')) ?? []), what]);
  };
  for (const field of fields) {
    const value = product[field];
    if (NEVER.includes(field) || value === undefined || value === null) continue;
    const entries = langEntries(value);
    if (entries) note(`field \`${field}\``, entries.map(([lang]) => lang));
    else if (EXPECTED_BY_LANGUAGE.includes(field)) once.push(`field \`${field}\``);
  }
  for (const id of tabs) {
    const files = product.manual?.tabs.find((t) => t.id === id)?.files ?? [];
    if (files.length) note(`tab \`${id}\``, files.map((f) => f.lang));
  }
  const said = [...missing].map(([names, what]) => `no ${names}: ${what.join(', ')}`);
  if (once.length) said.push(`written once, without a language: ${once.join(', ')}`);
  if (!said.length) return [];
  const message = `${product.origin}: ${Object.values(EXPECTED_LANGS).join(' and ')} are expected in the sheet and the manual — ${said.join('; ')} — published as written`;
  return [{ kind: 'org-notice', release: null, file: null, field: null, message }];
}
