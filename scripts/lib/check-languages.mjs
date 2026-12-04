// A page of dist/ as a reader of one language sees it (zurp-o-matic 7ec8e70): what the post-build guards
// check of a page that holds a content in several languages — each in a group of the engine's
// mechanism of languages (zurp-o-matic/lang/page.mjs: an element `data-lang-group`, its versions its
// children marked `lang`, every one but the one shown without JavaScript `data-lang-off`) — is checked
// once per language of the page, on the page reduced to what that reader sees: each group replaced by
// its version of that language, else by the version it shows without JavaScript, as the mechanism
// shows it. The guards of a part (scripts/lib/check-page.mjs, scripts/lib/check-slip.mjs) then read
// one version of it, as on a page written once.
//
// And the mechanism itself on a page (langPageProblems): a page that holds two languages or more has
// in its head, after its <title>, the engine's <style> and its inline <script> — no `src`, no request:
// every language is in the page —, given the languages of the page and English as the default; the
// button, a native <button> per language in a named <nav>; each group, a version per language it
// names, English (else its first) the one shown without JavaScript. A page that holds fewer has none
// of them: it is the page it was before the languages.
//
// Pure functions on the HTML, tested by test/languages.test.mjs.

import { LANG_ATTRIBUTES, LANG_BOOT, LANG_STYLE, shownLang } from '../../zurp-o-matic/lang/page.mjs';
import { SITE_LANG } from '../../src/lib/languages.mjs';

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

/**
 * `html` as a reader of `lang` sees it: each group replaced by the inner HTML of its version in `lang`
 * — else of its version shown without JavaScript (no `data-lang-off`), else by nothing.
 * @param {string} html
 * @param {string} lang
 * @returns {string}
 */
export function pageInLanguage(html, lang) {
  let out = '';
  let pos = 0;
  for (const g of outermost(html, LANG_ATTRIBUTES.group)) {
    const versions = outermost(html, 'lang', g.open, g.close);
    const pick = versions.find((v) => v.attrs.lang === lang) ?? versions.find((v) => !(LANG_ATTRIBUTES.off in v.attrs));
    out += html.slice(pos, g.at) + (pick ? html.slice(pick.open, pick.close) : '');
    pos = g.end;
  }
  return out + html.slice(pos);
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

  if (langs.length < 2) {
    if (mechanism.length || styles.length) problems.push(`${where}: holds ${langs.length} language(s) and the engine's mechanism of languages (its <style> or its <script>): a page in one language has none`);
    if (choices.length) problems.push(`${where}: holds ${langs.length} language(s) and ${choices.length} choice(s) of language [${LANG_ATTRIBUTES.choice}]: a page in one language has no button`);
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

  // The button: a native <button> per language of the page, in a <nav> named for screen readers.
  const said = choices.map((c) => c.attrs[LANG_ATTRIBUTES.choice]);
  if (JSON.stringify([...said].sort()) !== JSON.stringify([...langs].sort())) problems.push(`${where}: the choices of language are ${JSON.stringify(said)}, the page holds ${JSON.stringify(langs)}`);
  for (const c of choices) {
    const name = c.attrs[LANG_ATTRIBUTES.choice];
    if (c.tag !== 'button' || (c.attrs.type ?? '').toLowerCase() !== 'button') problems.push(`${where}: the choice of ${name} is a <${c.tag}>${c.tag === 'button' ? ` of type ${JSON.stringify(c.attrs.type ?? null)}` : ''}, expected a <button type="button"> (a tab stop, Enter and Space)`);
    if (!textIn(html.slice(c.open, c.close)) && !(c.attrs['aria-label'] ?? '').trim()) problems.push(`${where}: the choice of ${name} has no name (no text, no aria-label)`);
    if (!['true', 'false'].includes(c.attrs['aria-pressed'])) problems.push(`${where}: the choice of ${name} has no aria-pressed`);
  }
  const navs = outermost(html, 'data-langs');
  if (navs.length !== 1 || navs[0].tag !== 'nav' || !(navs[0].attrs['aria-label'] ?? '').trim() || choices.some((c) => c.at < navs[0].open || c.end > navs[0].end)) {
    problems.push(`${where}: the choices of language are not in one <nav data-langs> named by its aria-label`);
  }

  // Each group: a version per language it names, as its children; the one shown without JavaScript English, else its first.
  for (const g of outermost(html, LANG_ATTRIBUTES.group)) {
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
