// A page of dist/ as a reader of one language sees it (zurp-o-matic 7ec8e70): what the post-build guards
// check of a page that holds a content in several languages — each in a group of the engine's
// mechanism of languages (zurp-o-matic/lang/page.mjs: an element `data-lang-group`, its versions its
// children marked `lang`, every one but the one shown without JavaScript `data-lang-off`) — is checked
// once per language of the page, on the page reduced to what that reader sees: each group replaced by
// its version of that language, else by the version it shows without JavaScript, as the mechanism
// shows it; each attribute written by language (`data-lang-attrs`: an alt text, an aria-label) set
// to its value in that language, else in English, else its first, as the mechanism sets it. The
// guards of a part (scripts/lib/check-page.mjs, scripts/lib/check-slip.mjs, scripts/lib/check-shell.mjs)
// then read one version of it, as on a page written once.
//
// EVERY PAGE HOLDS TWO LANGUAGES at least (ticket #62): the site's own texts are written in each
// language of the site (src/lib/languages.mjs, SITE_LANGS; content/ and content/fr/), so every page
// holds them all, and the mechanism with them (langPageProblems): in its head, after its <title>, the
// engine's <style> and its inline <script> — no `src`, no request: every language is in the page —,
// given the languages of the page and English as the default; the button, a native <button> per
// language in a named <nav> — one in each form of the shell's header (ticket #79), each offering every
// language of the page; each group, a version per language it names, English (else its first)
// the one shown without JavaScript. A page that misses a language of the site fails.
//
// NO FRENCH WITHOUT JAVASCRIPT (noScriptProblems, ticket #62): without JavaScript a reader sees each
// group in English — its other versions hidden by the engine's <style> (`data-lang-off`) —, each
// attribute in English, and `<html lang="en">`; a content only a member writes in another language
// (a tab of a manual written in French only) is outside the groups, and shows as written.
//
// Pure functions on the HTML, tested by test/languages.test.mjs.

import { LANG_ATTRIBUTES, LANG_BOOT, LANG_STYLE, shownLang } from '../../zurp-o-matic/lang/page.mjs';
import { SITE_LANG, SITE_LANGS } from '../../src/lib/languages.mjs';

const OPENING = /<([a-z][a-z0-9-]*)\b([^>]*)>/gi;
const ATTRIBUTE = /([^\s=/>]+)(\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;

/** The attributes of an opening tag's attribute text, names in lower case, values as written. */
function attributes(text) {
  const out = {};
  for (const [, name, , dq, sq, bare] of text.matchAll(ATTRIBUTE)) out[name.toLowerCase()] = dq ?? sq ?? bare ?? '';
  return out;
}

/** Each element of `html` (from `from`) whose opening tag carries `name`, not inside a previous one: its tag, attributes, start, the start and end of its inner HTML, and its end. */
function outermost(html, name, from = 0, to = html.length) {
  const out = [];
  const tags = new RegExp(OPENING.source, 'gi');
  tags.lastIndex = from;
  for (let m = tags.exec(html); m && m.index < to; m = tags.exec(html)) {
    const attrs = attributes(m[2]);
    if (!(name in attrs)) continue;
    const tag = m[1].toLowerCase();
    const open = m.index + m[0].length;
    const same = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
    same.lastIndex = open;
    let depth = 1;
    let close = to;
    let end = to;
    for (let t = same.exec(html); t && t.index < to; t = same.exec(html)) {
      depth += t[1] ? -1 : 1;
      if (depth === 0) {
        close = t.index;
        end = t.index + t[0].length;
        break;
      }
    }
    out.push({ tag, attrs, at: m.index, open, close, end });
    tags.lastIndex = end;
  }
  return out;
}

/**
 * The languages of the groups of `html`, in the order they first appear (none: a page written once).
 * @param {string} html
 * @returns {string[]}
 */
export function pageLanguages(html) {
  const langs = [];
  for (const g of outermost(html, LANG_ATTRIBUTES.group)) for (const lang of g.attrs[LANG_ATTRIBUTES.group].split(/\s+/).filter(Boolean)) if (!langs.includes(lang)) langs.push(lang);
  return langs;
}

/** An attribute's value as the HTML writes it, its entities read. */
const decode = (v) => v.replace(/&quot;|&#34;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
/** A value written in an attribute: its HTML special characters escaped. */
const encode = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * The attributes written by language of an opening tag's attribute text (`data-lang-attrs`): each
 * attribute → its value per language; null when it has none, or when it does not read.
 * @param {Record<string, string>} attrs the tag's attributes, as written
 * @returns {Record<string, Record<string, string>> | null}
 */
export function langAttrsOf(attrs) {
  if (!(LANG_ATTRIBUTES.values in attrs)) return null;
  try {
    return JSON.parse(decode(attrs[LANG_ATTRIBUTES.values]));
  } catch {
    return null;
  }
}

/** The value of an attribute written by language for a reader of `lang`: that language, else English, else the first (the mechanism's rule). */
const attrIn = (values, lang) => (Object.hasOwn(values, lang) ? values[lang] : Object.hasOwn(values, SITE_LANG) ? values[SITE_LANG] : Object.values(values)[0]);

/** `html` with each attribute written by language set to its value for a reader of `lang`, as the mechanism sets it. */
function attributesInLanguage(html, lang) {
  return html.replace(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi, (tag, name, text) => {
    const attrs = attributes(text);
    const values = langAttrsOf(attrs);
    if (!values) return tag;
    let out = text;
    for (const [attr, byLang] of Object.entries(values)) {
      const value = encode(attrIn(byLang, lang));
      const re = new RegExp(`(\\s${attr.replace(/[-]/g, '\\-')}\\s*=\\s*)(?:"[^"]*"|'[^']*'|[^\\s>]+)`, 'i');
      // Set by a function: a `$1`, a `$&` of the value is its text, never a group of the pattern.
      out = re.test(out) ? out.replace(re, (_, name) => `${name}"${value}"`) : `${out} ${attr}="${value}"`;
    }
    return `<${name}${out}>`;
  });
}

/**
 * `html` as a reader of `lang` sees it: each group replaced by the inner HTML of its version in `lang`
 * — else of its version shown without JavaScript (no `data-lang-off`), else by nothing —, the groups
 * in that version read the same way; each attribute written by language set to its value in `lang`.
 * @param {string} html
 * @param {string} lang
 * @returns {string}
 */
export function pageInLanguage(html, lang) {
  return attributesInLanguage(groupsInLanguage(html, lang), lang);
}

/** `html` with each group replaced by its version for a reader of `lang` (pageInLanguage), down the groups it holds. */
function groupsInLanguage(html, lang) {
  let out = '';
  let pos = 0;
  for (const g of outermost(html, LANG_ATTRIBUTES.group)) {
    const versions = outermost(html, 'lang', g.open, g.close);
    const pick = versions.find((v) => v.attrs.lang === lang) ?? versions.find((v) => !(LANG_ATTRIBUTES.off in v.attrs));
    out += html.slice(pos, g.at) + (pick ? groupsInLanguage(html.slice(pick.open, pick.close), lang) : '');
    pos = g.end;
  }
  return out + html.slice(pos);
}

/**
 * `html` with each group replaced by the inner HTML of the versions `kept` keeps, in their order,
 * down the groups they hold: what a browser shows of the groups once a style hides the others
 * (test/languages.test.mjs reads the style the page's own script writes with it).
 * @param {string} html
 * @param {(group: Record<string, string>, version: Record<string, string>) => boolean} kept the attributes of a group and of one of its versions
 * @returns {string}
 */
export function groupsKept(html, kept) {
  let out = '';
  let pos = 0;
  for (const g of outermost(html, LANG_ATTRIBUTES.group)) {
    const versions = outermost(html, 'lang', g.open, g.close).filter((v) => kept(g.attrs, v.attrs));
    out += html.slice(pos, g.at) + versions.map((v) => groupsKept(html.slice(v.open, v.close), kept)).join('');
    pos = g.end;
  }
  return out + html.slice(pos);
}

/**
 * `html` as a reader without JavaScript sees it: each group replaced by its version that is not
 * `data-lang-off` (else by nothing), down the groups it holds; the attributes as written.
 * @param {string} html
 * @returns {string}
 */
export function pageWithoutScript(html) {
  return groupsInLanguage(html, null);
}

/**
 * The problems `check(html)` finds on `html` read in each of its languages (once, as it is, without a
 * group), each said with the language it was found in.
 * @param {string} html
 * @param {(html: string, lang: string | null) => string[]} check
 * @returns {string[]}
 */
export function problemsInEachLanguage(html, check) {
  const langs = pageLanguages(html);
  if (!langs.length) return check(html, null);
  return [...new Set(langs.flatMap((lang) => check(pageInLanguage(html, lang), lang).map((p) => `${p} (read in ${lang})`)))];
}

/** The text of an element's inner HTML: its tags left out, its blanks folded. */
const textIn = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

/**
 * The problems of the engine's mechanism of languages on a page (above): its head, its button, its
 * groups — or their absence on a page that holds fewer than two languages.
 * @param {string} html a page of dist/
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function langPageProblems(html, where) {
  const problems = [];
  const langs = pageLanguages(html);
  const headEnd = html.indexOf('</head>');
  const head = headEnd >= 0 ? html.slice(0, headEnd) : '';
  const boot = `(${LANG_BOOT})(window, `;
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map((m) => ({ at: m.index, attrs: m[1], text: m[2] }));
  const mechanism = scripts.filter((x) => x.text.startsWith(boot));
  const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].filter((m) => m[1] === LANG_STYLE).map((m) => m.index);
  const choices = outermost(html, LANG_ATTRIBUTES.choice);

  // Every page holds the site's texts in each language of the site (ticket #62).
  const missing = SITE_LANGS.filter((l) => !langs.includes(l));
  if (missing.length) problems.push(`${where}: holds ${JSON.stringify(langs)}, no version in ${missing.join(', ')}: every page holds the site's texts in each language of the site (${SITE_LANGS.join(', ')})`);
  if (langs.length < 2) {
    problems.push(`${where}: holds ${langs.length} language(s): every page holds two at least, the mechanism and the button with them`);
    return problems;
  }

  // The head: the <title>, then the style, then the inline script, each once.
  const title = head.search(/<title\b/i);
  if (title < 0) problems.push(`${where}: holds ${langs.join(', ')} and its head has no <title>`);
  if (styles.length !== 1 || styles[0] > headEnd || styles[0] < title) problems.push(`${where}: holds ${langs.join(', ')}: expected the engine's <style> (LANG_STYLE) once in its head, after its <title> (${styles.length} found)`);
  if (mechanism.length !== 1 || mechanism[0].at > headEnd || mechanism[0].at < title) {
    problems.push(`${where}: holds ${langs.join(', ')}: expected the engine's inline <script> (LANG_BOOT) once in its head, after its <title> (${mechanism.length} found)`);
  } else {
    const [script] = mechanism;
    if (/\ssrc\s*=/i.test(script.attrs)) problems.push(`${where}: the script of the languages has a src: it is inline, it makes no request`);
    let cfg = null;
    try {
      cfg = JSON.parse(script.text.slice(boot.length).replace(/\);\s*$/, ''));
    } catch {
      problems.push(`${where}: the configuration of the script of the languages does not read`);
    }
    if (cfg) {
      const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
      if (!Array.isArray(cfg.langs) || !same(cfg.langs, langs)) problems.push(`${where}: the script of the languages is given ${JSON.stringify(cfg.langs)}, the page holds ${JSON.stringify(langs)}`);
      if (cfg.defaultLang !== SITE_LANG) problems.push(`${where}: the script of the languages is given the default ${JSON.stringify(cfg.defaultLang)}, the site's is ${JSON.stringify(SITE_LANG)}`);
    }
  }

  // The button: a native <button> per language of the page, in a <nav> named for screen readers — one
  // per form of the shell's header (ticket #79: the home page's full header and its bar, a product
  // page's bar; scripts/lib/check-shell.mjs counts them), each offering every language of the page.
  const navs = outermost(html, 'data-langs');
  for (const nav of navs.length ? navs : [{ open: 0, end: html.length }]) {
    const said = choices.filter((c) => c.at >= nav.open && c.end <= nav.end).map((c) => c.attrs[LANG_ATTRIBUTES.choice]);
    if (JSON.stringify([...said].sort()) !== JSON.stringify([...langs].sort())) problems.push(`${where}: the choices of language are ${JSON.stringify(said)}, the page holds ${JSON.stringify(langs)}`);
  }
  for (const c of choices) {
    const name = c.attrs[LANG_ATTRIBUTES.choice];
    if (c.tag !== 'button' || (c.attrs.type ?? '').toLowerCase() !== 'button') problems.push(`${where}: the choice of ${name} is a <${c.tag}>${c.tag === 'button' ? ` of type ${JSON.stringify(c.attrs.type ?? null)}` : ''}, expected a <button type="button"> (a tab stop, Enter and Space)`);
    if (!textIn(html.slice(c.open, c.close)) && !(c.attrs['aria-label'] ?? '').trim()) problems.push(`${where}: the choice of ${name} has no name (no text, no aria-label)`);
    if (!['true', 'false'].includes(c.attrs['aria-pressed'])) problems.push(`${where}: the choice of ${name} has no aria-pressed`);
  }
  if (!navs.length || navs.some((nav) => nav.tag !== 'nav' || !(nav.attrs['aria-label'] ?? '').trim()) || choices.some((c) => !navs.some((nav) => c.at >= nav.open && c.end <= nav.end))) {
    problems.push(`${where}: the choices of language are not in <nav data-langs> named by its aria-label`);
  }

  // Each group: a version per language it names, as its children; the one shown without JavaScript English, else its first.
  for (const g of allGroups(html)) {
    const named = g.attrs[LANG_ATTRIBUTES.group].split(/\s+/).filter(Boolean);
    const versions = outermost(html, 'lang', g.open, g.close);
    const between = versions.reduce((acc, v, i) => acc + html.slice(i ? versions[i - 1].end : g.open, v.at), '') + html.slice(versions.length ? versions.at(-1).end : g.open, g.close);
    const at = `${where}: the group ${JSON.stringify(named.join(' '))}`;
    if (JSON.stringify(versions.map((v) => v.attrs.lang)) !== JSON.stringify(named)) problems.push(`${at} holds the versions ${JSON.stringify(versions.map((v) => v.attrs.lang))}`);
    if (between.trim()) problems.push(`${at} holds something else than its versions`);
    const shown = versions.filter((v) => !(LANG_ATTRIBUTES.off in v.attrs)).map((v) => v.attrs.lang);
    const want = named.length ? shownLang(named, SITE_LANG) : null;
    if (JSON.stringify(shown) !== JSON.stringify(want === null ? [] : [want])) problems.push(`${at} shows ${JSON.stringify(shown)} without JavaScript, expected ${JSON.stringify(want)}`);
  }
  return problems;
}

/** Every group of `html` (between `from` and `to`), the groups inside a group's versions too. */
function allGroups(html, from = 0, to = html.length) {
  return outermost(html, LANG_ATTRIBUTES.group, from, to).flatMap((g) => [g, ...allGroups(html, g.open, g.close)]);
}

/**
 * The problems of a page read without JavaScript (NO FRENCH WITHOUT JAVASCRIPT, above): the engine's
 * <style> in its head, which hides every version marked `data-lang-off` until the script runs —
 * without it, every version shows —; `<html lang>` the site's language; in each group that has an
 * English version, that version the one shown (no `data-lang-off`) and every other marked
 * `data-lang-off`; each attribute written by language, written in English as the page is served.
 * @param {string} html a page of dist/
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function noScriptProblems(html, where) {
  const problems = [];
  const headEnd = html.indexOf('</head>');
  const head = headEnd >= 0 ? html.slice(0, headEnd) : '';
  if (![...head.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].some((m) => m[1] === LANG_STYLE)) problems.push(`${where}: its head has not the engine's <style> (LANG_STYLE): without JavaScript, every version of every group shows, French with English`);
  const root = /<html\b([^>]*)>/i.exec(html);
  const lang = root ? attributes(root[1]).lang ?? null : null;
  if (lang !== SITE_LANG) problems.push(`${where}: <html lang=${JSON.stringify(lang)}>, expected ${JSON.stringify(SITE_LANG)}: the page without JavaScript is in English`);
  for (const g of allGroups(html)) {
    const named = g.attrs[LANG_ATTRIBUTES.group].split(/\s+/).filter(Boolean);
    if (!named.includes(SITE_LANG)) continue;
    const versions = outermost(html, 'lang', g.open, g.close);
    const shown = versions.filter((v) => !(LANG_ATTRIBUTES.off in v.attrs));
    const said = textIn(html.slice(g.open, g.close)).slice(0, 80);
    if (shown.length !== 1 || shown[0].attrs.lang !== SITE_LANG) problems.push(`${where}: the group ${JSON.stringify(named.join(' '))} (« ${said} ») shows ${JSON.stringify(shown.map((v) => v.attrs.lang))} without JavaScript, expected its English version alone`);
  }
  for (const m of html.matchAll(OPENING)) {
    const attrs = attributes(m[2]);
    const values = langAttrsOf(attrs);
    if (LANG_ATTRIBUTES.values in attrs && !values) {
      problems.push(`${where}: a <${m[1]}>'s ${LANG_ATTRIBUTES.values} does not read`);
      continue;
    }
    for (const [attr, byLang] of Object.entries(values ?? {})) {
      if (!Object.hasOwn(byLang, SITE_LANG)) continue;
      if (decode(attrs[attr] ?? '') !== byLang[SITE_LANG]) problems.push(`${where}: a <${m[1]}>'s ${attr} is ${JSON.stringify(decode(attrs[attr] ?? ''))} without JavaScript, expected its English ${JSON.stringify(byLang[SITE_LANG])}`);
    }
  }
  return problems;
}
