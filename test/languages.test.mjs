// The languages of zUrp Embedded's pages (zurp-o-matic 7ec8e70, ticket #57; the site's own texts,
// ticket #62), in the dist/ the build wrote from the simulator. Every text a page takes from the
// site's sources is written in English and in French (content/ and content/fr/, src/lib/content.mjs
// SHOWN_TEXTS — test 10 enumerates them), so every page holds both, in groups of the engine's
// mechanism (zurp-o-matic/lang/page.mjs), English — the site's default, SITE_LANG — shown without
// JavaScript; its head holds the mechanism after the <title>; the button proposes them. Basilisk
// writes its tagline, its category and its three data in English and in French, and its manual's
// Overview in both: its page holds both languages of each. The inline script of the built page,
// played on a page made for the occasion, shows the reader's language — the one chosen with the
// button, else the browser's, else English —, and keeps the choice from page to page (test 3: a
// mutant of that order, made from the page's own script, is caught; test 11: what a French reader
// sees of the home page and of product pages, the style the script writes applied). The three data
// by language are judged language by language (src/lib/interpretation.mjs); a page is checked as the
// reader of each language sees it, the mechanism by scripts/lib/check-languages.mjs
// (langPageProblems), and no French shows without JavaScript (noScriptProblems, test 12).
//
// Run with `npm test`, after the build (the `## Test` sequence of CLAUDE.md builds first): without
// dist/, the tests that read it are skipped, saying so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import yaml from 'js-yaml';

import { LANG_BOOT, LANG_STORAGE_KEY, LANG_STYLE } from '../zurp-o-matic/lang/page.mjs';
import { SNAPSHOT_CONTRACT, artifactFile } from '../zurp-o-matic/catalog/loader.mjs';
import { loadBuiltCatalog } from '../zurp-o-matic/catalog/built.mjs';
import { SHOWN_PROSE, SHOWN_TEXTS, catalogContent, inlineMarkdown, readMarkdown, sectionTitle, siteContent, siteTexts, translationProblems } from '../src/lib/content.mjs';
import { pageOptionsIn, productPage } from '../src/lib/sheet-page.mjs';
import { PAGE_FIELDS, elementsWith, pageTopProblems, productPageProblems } from '../scripts/lib/check-page.mjs';
import { textOf } from '../scripts/lib/check-install.mjs';
import { shellPageProblems } from '../scripts/lib/check-shell.mjs';
import { blockPageProblems } from '../scripts/lib/check-block.mjs';
import { homeExhibitProblems } from '../scripts/lib/check-home.mjs';
import { SITE_LANG, SITE_LANGS, fixedOf, inLanguage, inSiteLangs, pageLangsOf, siteLangOf, versionsOf, withSiteLangs } from '../src/lib/languages.mjs';
import { sheetDataOf, withInterpretation } from '../src/lib/interpretation.mjs';
import { groupsKept, langPageProblems, noScriptProblems, pageInLanguage, pageLanguages, problemsInEachLanguage } from '../scripts/lib/check-languages.mjs';
import { stampLine, stampLines } from '../src/lib/stamp-line.mjs';
import { ENGINE_SLUG, builtCommit, shortRev } from '../zurp-o-matic/build-stamp.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SIM = join(ROOT, 'catalog-simulator');
const built = !existsSync(join(DIST, 'basilisk', 'index.html')) && 'no dist/: run the build first';

/** A sheet of the simulator, parsed. */
const sheet = (slug) => yaml.load(readFileSync(join(SIM, 'repos', slug, '9_Assets', 'zurp.yml'), 'utf8'));
const page = (slug) => readFileSync(join(DIST, slug, 'index.html'), 'utf8');
const homePage = () => readFileSync(join(DIST, 'index.html'), 'utf8');
/** The product pages of dist/, by slug. */
const productSlugs = () => readdirSync(DIST, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(DIST, d.name, 'index.html'))).map((d) => d.name);
/** The text of an HTML fragment: its tags left out, its entities of Astro decoded, its blanks folded. */
const text = (html) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
/** The languages of each group of the mechanism in `html`. */
const groupLangs = (html) => [...html.matchAll(/\bdata-lang-group="([^"]+)"/g)].map((m) => m[1].split(' '));
/** Each version of a group of inline text in `html` — a <span> marked with its `lang` —: its language, whether it is hidden without JavaScript, its text. */
const spans = (html) => [...html.matchAll(/<span\b([^>]*\blang="([^"]+)"[^>]*)>([^<]*)<\/span>/g)].map((m) => [m[2], /\bdata-lang-off\b/.test(m[1]), text(m[3])]);
/** The inline script of the mechanism in the head of `html`. */
const scriptOf = (html) => {
  const head = html.slice(0, html.indexOf('</head>'));
  return [...head.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.startsWith(`(${LANG_BOOT})(window, `));
};

test('1. Basilisk\'s page holds its tagline and the class of its cartouche in English and in French, each in one group, English shown without JavaScript; the head holds the mechanism after the <title>, given the page\'s languages and English; the button proposes them; the meta description is English', { skip: built }, () => {
  const basilisk = sheet('basilisk');
  assert.deepEqual([Object.keys(basilisk.tagline), Object.keys(basilisk.category)], [['en', 'fr'], ['en', 'fr']], 'the simulator writes them by language');
  assert.equal(SITE_LANG, 'en', 'the default language of the site: English');
  const html = page('basilisk');
  assert.match(html, /<html lang="en"/, '<html lang> without JavaScript: the site\'s language');

  const tagline = html.match(/<p class="tagline"[^>]*>([\s\S]*?)<\/p>/)[1];
  assert.deepEqual(groupLangs(tagline), [['en', 'fr']], 'one group, both languages');
  assert.deepEqual(spans(tagline), [
    ['en', false, basilisk.tagline.en],
    ['fr', true, basilisk.tagline.fr],
  ], 'both values in the HTML, the French one hidden without JavaScript');
  const category = html.match(/<dd\b[^>]*data-cartouche-value="class"[^>]*>([\s\S]*?)<\/dd>/)[1];
  assert.deepEqual(spans(category), [
    ['en', false, 'Adapter'],
    ['fr', true, 'Adaptateur'],
  ]);

  // The head: the <title>, then the style and the script of the mechanism, with the page's languages.
  const head = html.slice(0, html.indexOf('</head>'));
  const title = head.indexOf('<title>');
  const style = head.indexOf(`<style>${LANG_STYLE}</style>`);
  const script = head.indexOf(`<script>(${LANG_BOOT})(window, `);
  assert.ok(title >= 0 && style > title && script > style, `the <title>, then the style, then the script (${title}, ${style}, ${script})`);
  assert.doesNotMatch(head.slice(script, head.indexOf('</script>', script)), /<script\b[^>]*\ssrc=/, 'inline, no request');
  const cfg = JSON.parse(scriptOf(html).slice(`(${LANG_BOOT})(window, `.length).replace(/\);\s*$/, ''));
  assert.deepEqual([cfg.langs, cfg.defaultLang], [['en', 'fr'], 'en']);
  assert.deepEqual(pageLanguages(html), ['en', 'fr'], 'the languages of the page');
  // The button: a native button per language of the page, English pressed without JavaScript, in a named <nav>.
  const choices = [...html.matchAll(/<button\b([^>]*\bdata-lang-choice="([^"]+)"[^>]*)>\s*([^<]*?)\s*<\/button>/g)].map((m) => [m[2], m[1].match(/aria-pressed="([^"]+)"/)[1], m[3]]);
  assert.deepEqual(choices, [['en', 'true', 'EN'], ['fr', 'false', 'FR']]);
  assert.match(html, /<nav class="lang-choices" aria-label="Language" data-lang-attrs="\{&quot;aria-label&quot;:\{&quot;en&quot;:&quot;Language&quot;,&quot;fr&quot;:&quot;Langue&quot;\}\}" data-langs>/, 'named in English without JavaScript, in French for a French reader');
  assert.equal(text(html.match(/<meta name="description" content="([^"]*)"/)[1]), basilisk.tagline.en, 'the meta description, which cannot change with the reader: English');
  assert.equal(fixedOf(basilisk.tagline), basilisk.tagline.en);
  assert.ok(!html.includes('[object Object]'));
});

test('2. every page holds the site\'s texts in English and in French — the home page and every product page, its sheet written once or by language —: a group of the mechanism per text, English shown without JavaScript, the button and the mechanism in its head; the home page holds Basilisk\'s tile tagline in both languages; a field written once stays one text', { skip: built }, () => {
  const home = homePage();
  const tile = home.match(/<a class="tile"[^>]*href="\/basilisk\/"[^>]*>([\s\S]*?)<\/a>/)[1];
  assert.deepEqual(groupLangs(tile), [['en', 'fr']]);
  assert.deepEqual(spans(tile), [
    ['en', false, sheet('basilisk').tagline.en],
    ['fr', true, sheet('basilisk').tagline.fr],
  ]);
  const slugs = productSlugs();
  assert.ok(slugs.includes('kraken') && slugs.includes('gremlin') && slugs.includes('chimera'));
  const [en, fr] = SITE_LANGS.map((lang) => siteContent(ROOT, lang));
  for (const [where, html] of [['index.html', home], ...slugs.map((slug) => [slug, page(slug)])]) {
    assert.deepEqual(pageLanguages(html), ['en', 'fr'], `${where}: the site's languages`);
    assert.ok(/data-lang-choice="en"/.test(html) && /data-lang-choice="fr"/.test(html), `${where}: the button`);
    assert.ok(html.includes(`<style>${LANG_STYLE}</style>`) && scriptOf(html), `${where}: the mechanism`);
    // The header's small print, a text of the site, in every form of the header: both languages, French hidden without JavaScript.
    const prints = [...html.matchAll(/<p class="shell-small-print"[^>]*data-shell="small-print"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
    assert.equal(prints.length, html === home ? 2 : 1, where);
    for (const print of prints) assert.deepEqual(spans(print), [['en', false, en.header.smallPrint], ['fr', true, textOf(fr.header.smallPrint)]], where);
  }
  // A product written once: its fields once, as written — no group of their own.
  const kraken = page('kraken');
  assert.equal(versionsOf(sheet('kraken').tagline), null);
  assert.deepEqual(groupLangs(kraken.match(/<p class="tagline"[^>]*>([\s\S]*?)<\/p>/)[1]), [], 'Kraken\'s tagline, written once: no group');
  assert.equal(text(kraken.match(/<p class="tagline"[^>]*>([\s\S]*?)<\/p>/)[1]), sheet('kraken').tagline);
  assert.equal(text(kraken.match(/data-cartouche-value="class"[^>]*>([\s\S]*?)<\/dd>/)[1]), sheet('kraken').category, 'its category, once');
});

/**
 * The inline script of a page, played as a browser plays it, on a page made for the occasion: the
 * browser's languages, a storage shared between the pages of a visit, the button's choices. Returns
 * the language shown, the root's `lang`, and `click(lang)`, a click on a choice.
 */
function play(script, { languages, storage }) {
  const attributes = {};
  const root = { getAttribute: (n) => attributes[n] ?? null, setAttribute: (n, v) => (attributes[n] = String(v)) };
  const handlers = {};
  const button = (lang) => {
    const own = { 'data-lang-choice': lang };
    const b = { getAttribute: (n) => own[n] ?? null, setAttribute: (n, v) => (own[n] = String(v)), closest: () => b, own };
    return b;
  };
  const buttons = ['en', 'fr'].map(button);
  const doc = {
    documentElement: root,
    head: { appendChild: (c) => c },
    readyState: 'complete',
    createElement: () => ({ textContent: '' }),
    querySelector: () => null,
    querySelectorAll: (q) => (q === '[data-lang-choice]' ? buttons : []),
    addEventListener: (type, fn) => (handlers[type] = fn),
  };
  const localStorage = { getItem: (k) => (k in storage ? storage[k] : null), setItem: (k, v) => (storage[k] = String(v)) };
  const api = runInNewContext(script, { window: { document: doc, navigator: { languages }, localStorage, addEventListener: () => {} } });
  return {
    shown: () => [api.lang(), attributes.lang, attributes['data-lang-shown']],
    pressed: () => buttons.map((b) => [b.own['data-lang-choice'], b.own['aria-pressed']]),
    click: (lang) => handlers.click({ target: buttons.find((b) => b.own['data-lang-choice'] === lang) }),
  };
}

/** The scenarios of the order: the browser's language, else English; a choice with the button prime over the browser, kept from page to page. */
function orderProblems(script, home) {
  const problems = [];
  const expect = (what, got, want) => JSON.stringify(got) !== JSON.stringify(want) && problems.push(`${what}: ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
  expect('a browser announcing French', play(script, { languages: ['fr-FR', 'en'], storage: {} }).shown(), ['fr', 'fr', 'fr']);
  expect('a browser announcing German', play(script, { languages: ['de-DE'], storage: {} }).shown(), ['en', 'en', 'en']);
  expect('a browser announcing nothing', play(script, { languages: [], storage: {} }).shown(), ['en', 'en', 'en']);
  // A visit: a French browser, English chosen with the button; the choice primes, on this page and the next.
  const storage = {};
  const first = play(script, { languages: ['fr'], storage });
  first.click('en');
  expect('the choice of English with the button, on a French browser', first.shown(), ['en', 'en', 'en']);
  expect('the button pressed', first.pressed(), [['en', 'true'], ['fr', 'false']]);
  expect('the choice kept', storage[LANG_STORAGE_KEY], 'en');
  expect('the next page of the visit, on the same French browser', play(home, { languages: ['fr'], storage }).shown(), ['en', 'en', 'en']);
  // French chosen on an English browser: kept as well.
  expect('French chosen before, on an English browser', play(script, { languages: ['en-US'], storage: { [LANG_STORAGE_KEY]: 'fr' } }).shown(), ['fr', 'fr', 'fr']);
  return problems;
}

test('3. the script of the built page shows the reader\'s language: the browser\'s (French for fr-FR), else English; a choice with the button primes over the browser and is kept from page to page — the order button → browser → default; the mutants of that order, made from the page\'s own script, are caught', { skip: built }, () => {
  const script = scriptOf(page('basilisk'));
  const home = scriptOf(homePage());
  assert.ok(script && home, 'the mechanism on Basilisk\'s page and on the home page');
  assert.deepEqual(orderProblems(script, home), []);
  // The French version is the page's: a reader shown French reads Basilisk's French tagline.
  const fr = pageInLanguage(page('basilisk'), 'fr');
  assert.ok(text(fr).includes(sheet('basilisk').tagline.fr), 'the French tagline, read in French');
  // Mutants of the order, made from the page's own script: each is caught by the same scenarios.
  const chosen = '(langs.indexOf(s) >= 0 ? s : null) || preferred() || cfg.defaultLang';
  assert.ok(script.includes(chosen), 'the order of the engine, in the page');
  for (const [name, order] of [
    ['the browser before the button', 'preferred() || (langs.indexOf(s) >= 0 ? s : null) || cfg.defaultLang'],
    ['no browser', '(langs.indexOf(s) >= 0 ? s : null) || cfg.defaultLang'],
    ['no button', 'preferred() || cfg.defaultLang'],
  ]) {
    assert.notDeepEqual(orderProblems(script.replace(chosen, order), home.replace(chosen, order)), [], `the mutant « ${name} » is caught`);
  }
  // Another default than English given to the mechanism is caught too.
  assert.notDeepEqual(orderProblems(script.replace('"defaultLang":"en"', '"defaultLang":"fr"'), home), [], 'a default of French is caught');
});

test('4. a datum of the « Bureau of Measures » written by language is judged language by language: each that is right published in its table of languages, in the sheet\'s order; one that is wrong left out alone, named with its language; none left, the datum null; written once, as before', () => {
  const product = (data) => ({ origin: 'repository gizmo', repo: 'https://github.com/zUrp-Embedded/gizmo', ...data });
  const both = sheetDataOf(product({ installCommand: { fr: ' pio pkg install fr ', en: 'pio pkg install en' } }));
  assert.deepEqual([both.data.installCommand, both.problems], [{ fr: 'pio pkg install fr', en: 'pio pkg install en' }, []], 'every language, judged (trimmed), in its order');
  const status = sheetDataOf(product({ fileStatus: { fr: [{ state: 'done', text: 'Fait' }], de: [{ state: 'finished', text: 'Fertig' }] } }));
  assert.deepEqual(status.data.fileStatus, { fr: [{ state: 'done', text: 'Fait' }] }, 'the German entry, of no state, left out: its language too');
  assert.deepEqual(status.problems.map((p) => [p.kind, p.field, p.message]), [
    ['org-left-out', 'fileStatus', 'repository gizmo (9_Assets/zurp.yml): field `fileStatus.de`, entry 1: `state`: "finished" is not one of: done, in-progress, not-started, out-of-scope — not published'],
  ]);
  const none = sheetDataOf(product({ installCommand: { fr: '', en: 12 } }));
  assert.deepEqual([none.data.installCommand, none.problems.map((p) => p.message)], [null, [
    'repository gizmo (9_Assets/zurp.yml): field `installCommand.fr`: must be a non-empty text — not published',
    'repository gizmo (9_Assets/zurp.yml): field `installCommand.en`: must be a non-empty text — not published',
  ]], 'no language left: null');
  const once = sheetDataOf(product({ installCommand: 'pio pkg install' }));
  assert.deepEqual([once.data.installCommand, once.problems], ['pio pkg install', []], 'written once: as before');
});

test('5. a page read in one language (scripts/lib/check-languages.mjs): each group replaced by its version of that language, else the one shown without JavaScript; the languages of a page, those of its groups; the languages of a product page, those of its fields and of its tabs written in two', () => {
  const html = '<p>a<span data-lang-group="en fr"><span lang="en">A</span><span lang="fr" data-lang-off>B</span></span>c<div data-lang-group="de en"><div lang="de"><div>D</div></div><div lang="en" data-lang-off><div>E</div></div></div></p>';
  assert.deepEqual(pageLanguages(html), ['en', 'fr', 'de']);
  assert.equal(pageInLanguage(html, 'en'), '<p>aAc<div>E</div></p>');
  assert.equal(pageInLanguage(html, 'fr'), '<p>aBc<div>D</div></p>');
  assert.equal(pageInLanguage(html, 'ja'), '<p>aAc<div>D</div></p>', 'a language no group has: what each shows without JavaScript');
  assert.deepEqual(problemsInEachLanguage(html, (p) => (p.includes('B') ? ['B seen'] : [])), ['B seen (read in fr)']);
  assert.deepEqual(problemsInEachLanguage('<p>x</p>', (p, lang) => [String(lang)]), ['null'], 'a page written once: read once, as it is');
  const tabs = (...langs) => [{ files: langs.map((lang) => ({ lang })) }];
  assert.deepEqual(pageLangsOf({ tagline: 'once' }, tabs('fr')), [], 'a tab in one language: one content, no language of the page');
  assert.deepEqual(pageLangsOf({ tagline: 'once' }, tabs('en', 'fr')), ['en', 'fr'], 'a tab in two');
  assert.deepEqual(pageLangsOf({ category: { fr: 'x', de: 'y' }, measurements: { en: {} } }, []), ['fr', 'de', 'en'], 'the fields, in their order');
});

test('6. Basilisk\'s three data by language (dist/): the install command, the slip, the measurements and the file status hold a version per language, English shown without JavaScript, each its language\'s words; the conditions\' sentence, its anchor and the sections once', { skip: built }, () => {
  const html = page('basilisk');
  const command = html.match(/<code\b[^>]*data-command[^>]*>([\s\S]*?)<\/code>/)[1];
  assert.deepEqual(spans(command), [
    ['en', false, 'pio pkg install --library "zurp-embedded/basilisk"'],
    ['fr', true, 'pio pkg install -l "zurp-embedded/basilisk"'],
  ]);
  const conditions = html.match(/<p\b[^>]*data-conditions[^>]*>([\s\S]*?)<\/p>/)[1];
  assert.deepEqual(spans(conditions).map(([lang, off, said]) => [lang, off, /médiane/.test(said)]), [['en', false, false], ['fr', true, true]]);
  for (const [lang, words] of [['en', 'Focus travel, end to end'], ['fr', 'Course de mise au point, de bout en bout']]) {
    const reader = pageInLanguage(html, lang);
    assert.ok(reader.includes(words), `${lang}: its measurement`);
    assert.equal((reader.match(/\bdata-slip[\s>=]/g) ?? []).length, 1, `${lang}: one slip`);
    assert.equal((reader.match(/\bdata-file-entry\b/g) ?? []).length, 2, `${lang}: its two entries`);
  }
  assert.equal((html.match(/\bid="conditions"/g) ?? []).length, 1, 'one anchor of the conditions');
  for (const id of ['measurements', 'status']) assert.equal((html.match(new RegExp(`<section\\b[^>]*\\bid="${id}"`, 'g')) ?? []).length, 1, `one section #${id}`);
});

test('7. the guard of the mechanism (langPageProblems): every built page passes; a page in two languages without its style, its script after the <title>, a script with a src, another default, a choice missing or not a <button>, a group showing French without JavaScript fails; a page without the French of the site\'s texts, or without its button, fails', { skip: built }, () => {
  assert.deepEqual(langPageProblems(homePage(), 'index.html'), [], 'the home page');
  for (const slug of productSlugs()) assert.deepEqual(langPageProblems(page(slug), slug), [], slug);
  const html = page('basilisk');
  const fails = (h, re) => assert.match(langPageProblems(h, 'p').join('\n'), re);
  fails(html.replace(`<style>${LANG_STYLE}</style>`, ''), /expected the engine's <style> \(LANG_STYLE\) once in its head/);
  const script = `<script>${scriptOf(html)}</script>`;
  fails(html.replace(script, '').replace('<title>', `${script}<title>`), /expected the engine's inline <script> \(LANG_BOOT\) once in its head, after its <title>/);
  fails(html.replace(script, '').replace('</body>', `${script}</body>`), /expected the engine's inline <script> \(LANG_BOOT\) once in its head/);
  fails(html.replace(script, script.replace('<script>', '<script src="/lang.js">')), /has a src: it is inline, it makes no request/);
  fails(html.replace('"defaultLang":"en"', '"defaultLang":"fr"'), /given the default "fr", the site's is "en"/);
  fails(html.replace(/<button\b[^>]*data-lang-choice="fr"[^>]*>[\s\S]*?<\/button>/, ''), /the choices of language are \["en"\], the page holds \["en","fr"\]/);
  fails(html.replace(/<button type="button"([^>]*data-lang-choice="fr"[^>]*)>([\s\S]*?)<\/button>/, '<span$1>$2</span>'), /the choice of fr is a <span>/);
  fails(html.replace('<span class="lang-version" lang="fr" data-lang-off>', '<span class="lang-version" lang="fr">').replace('<span class="lang-version" lang="en">', '<span class="lang-version" lang="en" data-lang-off>'), /shows \["fr"\] without JavaScript, expected "en"/);
  // Every page holds the languages of the site: Kraken's page — its sheet written once — reduced to
  // its English texts fails, and so does it without its button.
  const kraken = page('kraken');
  assert.deepEqual(langPageProblems(kraken, 'p'), []);
  fails(pageInLanguage(kraken, 'en'), /holds \[\], no version in en, fr: every page holds the site's texts in each language of the site \(en, fr\)/);
  fails(kraken.replace(/<nav class="lang-choices"[\s\S]*?<\/nav>/, ''), /the choices of language are \[\], the page holds \["en","fr"\]/);
  fails(kraken.replaceAll(/data-lang-group="en fr"/g, 'data-lang-group="en"').replaceAll(/<span class="lang-version" lang="fr" data-lang-off>[^<]*<\/span>/g, ''), /no version in fr/);
});

test('8. the snapshot the build wrote is of contract 16 (zurp-o-matic v1.2.0), Basilisk\'s tagline in it as the sheet writes it; the README kit of the site, from it: the organisation README writes Basilisk\'s tagline in both languages, in the sheet\'s order, never [object Object]; a tagline written once as before', { skip: built }, () => {
  const snapshot = JSON.parse(readFileSync(join(ROOT, '.zurp-catalog', 'remote.json'), 'utf8'));
  assert.equal(SNAPSHOT_CONTRACT, 16);
  assert.equal(snapshot.contract, 16, 'the snapshot of the build: contract 16');
  assert.deepEqual(snapshot.products.find((p) => p.slug === 'basilisk').tagline, sheet('basilisk').tagline, 'a table of languages, kept as written');
  const out = mkdtempSync(join(tmpdir(), 'zurp-kit-'));
  try {
    execFileSync(process.execPath, [join(ROOT, 'zurp-o-matic', 'readme-kit.mjs'), '--root', ROOT, '--out', out], { cwd: ROOT, stdio: 'pipe' });
    const org = readFileSync(join(out, 'profile', 'README.md'), 'utf8');
    const html = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const basilisk = sheet('basilisk');
    const line = org.split('\n').find((l) => l.includes('>Basilisk</a>'));
    assert.ok(line, 'Basilisk\'s line');
    assert.ok(line.includes(`${html(basilisk.tagline.en)} / ${html(basilisk.tagline.fr)}`), `both languages, joined, in the sheet's order:\n${line}`);
    assert.ok(org.includes(html(sheet('kraken').tagline)), 'written once: as before');
    assert.ok(!org.includes('[object Object]'));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('9. the guard of a product page read in each language (scripts/lib/check-page.mjs): Basilisk\'s built page passes, a version per language of its class, install command, slip, measurements and file status, its sections, anchors and filing tabs once; a French version wrong is caught in French only, a language missing is caught', { skip: built }, async () => {
  const { products } = await loadBuiltCatalog({ root: ROOT });
  const basilisk = withInterpretation(products.find((p) => p.slug === 'basilisk'), (sha256) => readFileSync(artifactFile(ROOT, sha256)));
  assert.deepEqual(basilisk.category, { en: 'Adapter', fr: 'Adaptateur' });
  assert.deepEqual(['measurements', 'fileStatus', 'installCommand'].map((k) => Object.keys(basilisk[k])), [['en', 'fr'], ['en', 'fr'], ['en', 'fr']], 'the three data, judged, by language');
  const options = (lang) => pageOptionsIn(ROOT, lang);
  const problems = (h) => productPageProblems(h, basilisk, options).join('\n');
  const html = page('basilisk');
  assert.equal(problems(html), '', 'as the catalog says, in each language');
  const count = (re) => (html.match(re) ?? []).length;
  for (const part of ['data-file-tabs', 'data-measurements', 'data-file-status', 'data-install-command', 'data-conditions']) assert.equal(count(new RegExp(`\\s${part}[\\s>=]`, 'g')), 1, `${part}: once`);
  for (const [part, n] of [['data-slip', 2], ['data-stamp', 2], ['data-measure', 4], ['data-file-entry', 4]]) assert.equal(count(new RegExp(`\\s${part}[\\s>=]`, 'g')), n, `${part}: as many in each language`);
  assert.match(problems(html.replace('>Adaptateur<', '>Adapteur<')), /the cartouche's class says \["Adapteur"\], expected "Adaptateur" \(read in fr\)/);
  // A word of the site in French wrong: caught in French only.
  const label = problems(html.replace('>STATUT<', '>STATUS<'));
  assert.match(label, /the cartouche's status is labelled \["STATUS"\], expected "STATUT" \(read in fr\)/);
  assert.doesNotMatch(label, /\(read in en\)/);
  assert.match(problems(html.replace('Mise au point et ouverture pilotées par USB.', 'Autre chose.')), /: file status .* \(read in fr\)/);
  assert.match(problems(html.replace('pio pkg install -l', 'pio pkg install -x')), /: the install command is .* \(read in fr\)/);
  const quantity = problems(html.replace('Course de mise au point, de bout en bout', 'Course'));
  assert.match(quantity, /\(read in fr\)/);
  assert.doesNotMatch(quantity, /\(read in en\)/, 'the English reader sees the English version, intact');
  assert.match(problems(html.replaceAll(/data-lang-group="en fr"/g, 'data-lang-group="en"')), /the page holds no version in fr, a language the catalog writes a field of it in \(tagline, category, measurements, fileStatus, installCommand\)/);
});

// 9b -----------------------------------------------------------------------------------------------
test('9b. an attribute written by language is read as its text, whatever it holds (ticket #195): « $1 », « $10 », « $& » in Basilisk\'s `posterAlt` — in a page made for the occasion, then in the built page, which passes —; an alt text that is wrong is refused still, in its language', { skip: built }, async () => {
  const alts = { en: 'A $10 tag, $1, $&, $$, $`, $\'', fr: 'Une étiquette à $10, $1 & "$&" <3' };
  const attr = (v) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const img = `<img src="x" alt="${attr(alts.en)}" data-lang-attrs="${attr(JSON.stringify({ alt: alts }))}">`;
  for (const lang of ['en', 'fr']) assert.equal(textOf(elementsWith(pageInLanguage(img, lang), 'alt')[0].attrs.alt), alts[lang], lang);

  const { products } = await loadBuiltCatalog({ root: ROOT });
  const basilisk = withInterpretation(products.find((p) => p.slug === 'basilisk'), (sha256) => readFileSync(artifactFile(ROOT, sha256)));
  for (const lang of ['en', 'fr']) for (const written of ['$10', '$1 ', '$&']) assert.ok(basilisk.posterAlt[lang].includes(written), `${lang}: ${written}`);
  const problems = (h) => pageTopProblems(h, basilisk, (lang) => pageOptionsIn(ROOT, lang)).join('\n');
  const html = page('basilisk');
  assert.equal(problems(html), '');
  // Wrong in one language, by the very characters the check once lost.
  const wrong = problems(html.replaceAll('griffonné $1', 'griffonné $2'));
  assert.match(wrong, /the poster's alt text is "Affiche de Basilisk .* griffonné \$2 et \$&\.", expected ".* griffonné \$1 et \$&\." .* \(read in fr\)/);
  assert.doesNotMatch(wrong, /\(read in en\)/);
  assert.match(problems(html.replaceAll('a $10 price tag', 'a $1 price tag')), /a \$1 price tag.* expected .*a \$10 price tag.* \(read in en\)/);
});

// 10 -----------------------------------------------------------------------------------------------
/** The template of an .astro file: what follows its frontmatter, its <style>, <script> and comments left out. */
const templateOf = (source) => {
  const parts = source.split(/^---\s*$/m);
  return parts.slice(2).join('---').replace(/<style\b[\s\S]*?<\/style>/g, '').replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '');
};
/**
 * The words a template writes itself: each run of text between a tag or an expression and the next
 * (`>` or `}` … `<` or `{`) that holds a letter and none of the tokens of the code around JSX
 * (`(`, `)`, `?`, `&&`, `||`, `;`) nor of an attribute (`=`) — a heuristic, which reads the templates of this site.
 */
const wordsOf = (template) => [...template.matchAll(/[>}]([^<>{}]*)(?=[<{])/g)].map((m) => m[1].trim()).filter((w) => /\p{L}/u.test(w) && !/[()?;=]|&&|\|\|/.test(w));
const astroFiles = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? astroFiles(join(dir, d.name)) : d.name.endsWith('.astro') ? [join(dir, d.name)] : []));

test('10. every text a page takes from the site\'s sources is written in English and in French: each text of content/site.yml, content/catalog.yml and content/licences.yml is one a page shows (SHOWN_TEXTS), its French in content/fr/, or one it does not, said why (UNSHOWN_TEXTS); the pitch in content/fr/home/pitch.md; no word written in a template of src/; a French text missing, or one no page shows, fails, named', () => {
  for (const rel of Object.keys(SHOWN_TEXTS)) {
    const { shown, unshown, unclassified } = siteTexts(rel, ROOT);
    assert.deepEqual(unclassified.map((t) => t.at), [], `${rel}: every text said shown on a page or not (SHOWN_TEXTS, UNSHOWN_TEXTS)`);
    assert.ok(shown.length > 0 && unshown.every((t) => t.why.trim()), rel);
    for (const lang of SITE_LANGS.filter((l) => l !== SITE_LANG)) assert.deepEqual(translationProblems(rel, lang, ROOT), [], `content/${lang}/${rel}`);
  }
  const shownAt = (rel) => siteTexts(rel, ROOT).shown.map((t) => t.at);
  // The texts a reader of the pages reads, among them (criterion 2 of ticket #62): the shell, the
  // catalog's title and shelves, the cartouche, the titles of the blocks, the statuses.
  for (const at of ['header.homeLabel', 'header.subtitle', 'header.smallPrint', 'home.bureau.title', 'home.bureau.motto', 'shell.footer.owner', 'shell.footer.stamp.by', 'shell.footer.stamp.line', 'shell.footer.stamp.months', 'languages.label', 'home.catalogTitle', 'home.placeholderAlt', 'product.poster.alt', 'product.poster.provisional', 'product.cartouche.status', 'product.cartouche.revision', 'product.cartouche.noRelease', 'product.cartouche.class', 'product.measurements.title', 'product.fileStatus.title', 'product.manual.tabs[overview].title', 'product.manual.tabs[usage].title', 'product.manual.fallback.fr', 'product.repoLink']) {
    assert.ok(shownAt('site.yml').includes(at), `site.yml: ${at} is shown, and written in French`);
  }
  assert.deepEqual(shownAt('catalog.yml'), ['sections[libraries].title', 'sections[tools].title', 'sections[homologation].title', 'sections[future].title', 'statuses.wip.label', 'statuses.future.label', 'statuses.released.label']);
  assert.deepEqual(shownAt('licences.yml'), ['software.stamp', 'software.unrecognised', 'hardware.stamp', 'hardware.unrecognised']);
  // What stays English, on purpose: the name, the <title>, the meta description, the README kit's, the images'.
  for (const at of ['name', 'tagline', 'product.title', 'signature']) assert.ok(!shownAt('site.yml').includes(at), at);
  // Read in French: the French of each text a page shows, the rest the English file's.
  const [en, fr] = SITE_LANGS.map((lang) => siteContent(ROOT, lang));
  assert.deepEqual([fr.home.bureau.title, fr.home.bureau.motto, fr.home.catalogTitle], ['Bureau des mesures', ['Mesuré.', 'Tamponné.', 'Classé.'], 'Catalogue']);
  // The footer's filing line is gone with its text (ticket #75): no page shows it.
  for (const site of [en, fr]) assert.ok(!Object.hasOwn(site.shell.footer, 'filed'), 'shell.footer.filed is no text of the site any more');
  assert.ok(!shownAt('site.yml').includes('shell.footer.filed'));
  assert.deepEqual([fr.name, fr.tagline, fr.product.title, fr.org.url], [en.name, en.tagline, en.product.title, en.org.url], 'names, address, <title> and meta description: English');
  assert.deepEqual(catalogContent(ROOT, 'fr').sections.map((s) => s.id), catalogContent(ROOT).sections.map((s) => s.id), 'the sections keep their ids and order');
  for (const rel of SHOWN_PROSE) assert.ok(readMarkdown(rel, ROOT, 'fr').trim() && readMarkdown(rel, ROOT, 'fr') !== readMarkdown(rel, ROOT), `content/fr/${rel}`);

  // A copy of content/ whose French misses a text, or writes one no page shows: named, and the build's reader fails.
  const root = mkdtempSync(join(tmpdir(), 'zurp-content-'));
  try {
    cpSync(join(ROOT, 'content'), join(root, 'content'), { recursive: true });
    const frSite = join(root, 'content', 'fr', 'site.yml');
    const written = readFileSync(frSite, 'utf8');
    writeFileSync(frSite, written.replace('    title: Bureau des mesures\n', ''));
    assert.deepEqual(translationProblems('site.yml', 'fr', root), ['`home.bureau.title` missing']);
    assert.throws(() => siteContent(root, 'fr'), /content\/fr\/site\.yml: `home\.bureau\.title` missing/);
    writeFileSync(frSite, written.replace('      - Classé.\n', ''));
    assert.deepEqual(translationProblems('site.yml', 'fr', root), ['`home.bureau.motto` must be a list of 3 non-empty texts']);
    writeFileSync(frSite, `${written}name: zUrp Embarqué\n`);
    assert.deepEqual(translationProblems('site.yml', 'fr', root), ['`name` is no text a page shows in content/site.yml (SHOWN_TEXTS)']);
    const frCatalog = join(root, 'content', 'fr', 'catalog.yml');
    writeFileSync(frCatalog, readFileSync(frCatalog, 'utf8').replace('    title: Outils\n', ''));
    assert.deepEqual(translationProblems('catalog.yml', 'fr', root), ['`sections[tools].title` missing']);
    rmSync(join(root, 'content', 'fr', 'home', 'pitch.md'));
    assert.throws(() => readMarkdown('home/pitch.md', root, 'fr'), /missing file content\/fr\/home\/pitch\.md/);
    // A text added to an English file and said neither shown nor not: unclassified.
    writeFileSync(join(root, 'content', 'site.yml'), `${readFileSync(join(root, 'content', 'site.yml'), 'utf8')}\nfootnote: A new text.\n`);
    assert.deepEqual(siteTexts('site.yml', root).unclassified.map((t) => t.at), ['footnote']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }

  // No word of the site written in a template of src/: every text a page shows comes from content/.
  const offenders = [];
  for (const file of astroFiles(join(ROOT, 'src'))) {
    const template = templateOf(readFileSync(file, 'utf8'));
    for (const w of wordsOf(template)) offenders.push(`${file.slice(ROOT.length + 1)}: « ${w} »`);
    for (const m of template.matchAll(/\s(alt|title|aria-label|placeholder)="([^"]*)"/g)) if (/\p{L}/u.test(m[2])) offenders.push(`${file.slice(ROOT.length + 1)}: ${m[1]}="${m[2]}"`);
  }
  assert.deepEqual(offenders, [], 'a word written in a template');
  // The scan bites: a word and a name written in a template are found.
  const planted = templateOf(readFileSync(join(ROOT, 'src', 'components', 'v2', 'LangChoice.astro'), 'utf8')).replace('{c.name}', '{c.name} language').replace('</nav>', '<span>Choose</span></nav>');
  assert.deepEqual(wordsOf(planted), ['language', 'Choose']);
});

// 11 -----------------------------------------------------------------------------------------------
const OPEN_TAG = /<([a-z][a-z0-9-]*)\b([^>]*)>/gi;
const ATTR = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
const attrsOf = (t) => Object.fromEntries([...t.matchAll(ATTR)].map((a) => [a[1].toLowerCase(), a[2] ?? a[3] ?? a[4] ?? '']));
const decodeAttr = (v) => v.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const encodeAttr = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The rules of the mechanism's styles this test reads: `html` marked or not, a group having or lacking a language, its versions hidden (`data-lang-off`, or not of a language). */
const RULE = /^html(?::not\(\[([\w-]+)\]\)|\[([\w-]+)\]) \[([\w-]+)(?:~="([^"]+)")?\](?::not\(\[([\w-]+)~="([^"]+)"\]\))? > (?:\[([\w-]+)\]|:not\(\[lang="([^"]+)"\]\))$/;
/** Each rule of `css` as a predicate (root, group, version) → hidden; a rule of another form fails the test: it would not be read. */
function hidesOf(css) {
  return css.split('}').map((r) => r.trim()).filter(Boolean).map((rule) => {
    const [selector, declarations] = rule.split('{');
    assert.equal(declarations.replace(/\s/g, ''), 'display:none!important', rule);
    const m = RULE.exec(selector.trim());
    assert.ok(m, `a rule of the mechanism this test reads: ${selector}`);
    const [, rootLacks, rootHas, groupAttr, groupHas, lacksAttr, groupLacks, versionAttr, versionNotLang] = m;
    const langsOf = (group, attr) => (group[attr] ?? '').split(/\s+/).filter(Boolean);
    return (root, group, version) =>
      (rootLacks ? !(rootLacks in root) : rootHas in root) &&
      groupAttr in group &&
      (groupHas === undefined || langsOf(group, groupAttr).includes(groupHas)) &&
      (groupLacks === undefined || !langsOf(group, lacksAttr).includes(groupLacks)) &&
      (versionAttr ? versionAttr in version : version.lang !== versionNotLang);
  });
}

/**
 * A built page in a browser: its own inline script played (or not: `script: false`) on a page made
 * for the occasion — the browser's languages, a storage shared by the pages of a visit, the elements
 * the script reads (the choices of the button, the elements of an attribute written by language) —,
 * then the page as the reader sees it: the engine's <style> of the head and the style the script
 * wrote applied to the groups (groupsKept), the attributes the script set written in. `click(lang)`
 * chooses with the button.
 */
function browse(html, { languages = [], storage = {}, script = true } = {}) {
  const head = html.slice(0, html.indexOf('</head>'));
  const own = [...head.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).filter((css) => css === LANG_STYLE);
  assert.equal(own.length, 1, 'the engine\'s <style> in the head');
  const root = {};
  const styles = [];
  const handlers = {};
  const element = (attrs) => ({ attrs, getAttribute: (n) => attrs[n] ?? null, setAttribute: (n, v) => (attrs[n] = String(v)), closest() { return this; } });
  const tags = [...html.matchAll(OPEN_TAG)].map((m) => ({ at: m.index, end: m.index + m[0].length, name: m[1], el: element(Object.fromEntries(Object.entries(attrsOf(m[2])).map(([k, v]) => [k, decodeAttr(v)]))) }));
  const buttons = tags.filter((t) => 'data-lang-choice' in t.el.attrs).map((t) => t.el);
  const valued = tags.filter((t) => 'data-lang-attrs' in t.el.attrs);
  const doc = {
    documentElement: { getAttribute: (n) => root[n] ?? null, setAttribute: (n, v) => (root[n] = String(v)) },
    head: { appendChild: (c) => c },
    readyState: 'complete',
    createElement: () => {
      const style = { textContent: '' };
      styles.push(style);
      return style;
    },
    querySelector: () => null,
    querySelectorAll: (q) => (q === '[data-lang-choice]' ? buttons : q === '[data-lang-attrs]' ? valued.map((t) => t.el) : []),
    addEventListener: (type, fn) => (handlers[type] = fn),
  };
  const api = script
    ? runInNewContext(scriptOf(html), { window: { document: doc, navigator: { languages }, localStorage: { getItem: (k) => (k in storage ? storage[k] : null), setItem: (k, v) => (storage[k] = String(v)) }, addEventListener: () => {} } })
    : null;
  const view = () => {
    const hides = hidesOf([...own, ...styles.map((s) => s.textContent)].join(''));
    // The attributes the script set, written in their tags.
    let out = '';
    let pos = 0;
    for (const t of valued) {
      const text = Object.entries(t.el.attrs).map(([k, v]) => ` ${k}="${encodeAttr(v)}"`).join('');
      out += `${html.slice(pos, t.at)}<${t.name}${text}>`;
      pos = t.end;
    }
    out += html.slice(pos);
    return groupsKept(out, (group, version) => !hides.some((hidden) => hidden(root, group, version)));
  };
  return {
    lang: () => (api ? api.lang() : null),
    root: () => ({ ...root }),
    view,
    click: (lang, nth = 0) => handlers.click({ target: buttons.filter((b) => b.attrs['data-lang-choice'] === lang)[nth] }),
    pressed: () => buttons.map((b) => [b.attrs['data-lang-choice'], b.attrs['aria-pressed']]),
  };
}

/** The built catalog, with the site's interpretation, by slug. */
const builtProducts = async () => Object.fromEntries((await loadBuiltCatalog({ root: ROOT })).products.map((p) => [p.slug, withInterpretation(p, (sha256) => readFileSync(artifactFile(ROOT, sha256)))]));

/**
 * The problems of `seen`, a page as its reader sees it, against the site's texts in `lang`: its shell
 * (header, footer), on the home page its exhibit (the certificate's alt text, the registration slip and
 * its pitch), the title of its catalog and its shelves, on a
 * product page every part of it — the cartouche and the status, the titles of the blocks — as the
 * guards of check-dist read them, each in that language.
 */
function readerProblems(seen, lang, product) {
  const where = product ? product.slug : 'index.html';
  const site = siteContent(ROOT, lang);
  const { sections } = catalogContent(ROOT, lang);
  const rev = shortRev(builtCommit({ root: ROOT }));
  const problems = shellPageProblems(seen, where, {
    home: !product,
    name: site.name,
    homeLabel: site.header.homeLabel,
    devise: site.header.subtitle,
    smallPrint: site.header.smallPrint,
    bureau: site.home.bureau,
    owner: site.shell.footer.owner,
    orgLink: site.shell.footer.orgLink,
    orgUrl: site.org.url,
    stamp: { by: site.shell.footer.stamp.by, engine: site.shell.footer.stamp.engine, lines: stampLines(site.shell.footer.stamp, { rev }), href: existsSync(join(DIST, ENGINE_SLUG, 'index.html')) ? `/${ENGINE_SLUG}/` : null },
  });
  const nav = elementsWith(seen, 'data-langs')[0];
  if (nav?.attrs['aria-label'] !== site.languages.label) problems.push(`${where}: the button is named ${JSON.stringify(nav?.attrs['aria-label'])}, expected ${JSON.stringify(site.languages.label)}`);
  if (!product) {
    problems.push(...blockPageProblems(seen, where, { titles: [site.home.catalogTitle] }));
    const pitch = textOf(elementsWith(seen, 'data-home', 'pitch')[0]?.inner ?? '');
    const want = textOf(inlineMarkdown(readMarkdown('home/pitch.md', ROOT, lang)));
    if (pitch !== want) problems.push(`${where}: the pitch says ${JSON.stringify(pitch)}, expected ${JSON.stringify(want)}`);
    // The exhibit (tickets #84 and #90): the certificate's alt text, the names of its enlarged view's
    // buttons and the registration slip's boxes, its link to the organisation among them, in the reader's words.
    problems.push(...homeExhibitProblems(seen, where, { alt: site.home.certificateAlt, bureau: site.home.bureau, registry: site.home.registry, pitch: want, view: site.home.certificateView, org: { url: site.org.url, link: site.shell.footer.orgLink } }));
    const shelves = [...seen.matchAll(/<h3 id="shelf-([^"]+)"[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => [textOf(m[2]), sectionTitle(sections, m[1])]);
    for (const [said, title] of shelves) if (said !== title) problems.push(`${where}: a shelf is titled ${JSON.stringify(said)}, expected ${JSON.stringify(title)}`);
    if (!shelves.length) problems.push(`${where}: no shelf`);
  } else {
    // No group left: the page as its reader sees it, checked against the product and the site's texts in `lang`.
    problems.push(...productPageProblems(seen, inLanguage(product, lang, PAGE_FIELDS), pageOptionsIn(ROOT, lang)));
    // The top (ticket #65): the alt text of the poster in the reader's language among the rest.
    problems.push(...pageTopProblems(seen, inLanguage(product, lang, [...PAGE_FIELDS, 'posterAlt']), pageOptionsIn(ROOT, lang)));
  }
  return problems;
}

test('11. a French reader sees the site in French (the script of the built page played, the style it writes applied): on the home page the header, the footer, the exhibit — the certificate\'s alt text, the registration slip, its pitch —, the catalog\'s title and its shelves; on a product page — Kraken, its sheet written once; Basilisk, written by language; Gremlin — the shell, the cartouche, its labels and the status, the titles of the blocks; without JavaScript, all in English; a choice with the button primes over the browser and is kept from page to page; a French version taken out of the page is caught', { skip: built }, async () => {
  const products = await builtProducts();
  // Wyvern, its own poster without `posterAlt`, and Berserker, without a poster: the alt text of the
  // poster on top is the site's words, in each language (ticket #65).
  const pages = [['index.html', homePage(), null], ...['kraken', 'basilisk', 'gremlin', 'wyvern', 'berserker'].map((slug) => [slug, page(slug), products[slug]])];
  for (const [where, html, product] of pages) {
    const french = browse(html, { languages: ['fr-FR', 'fr', 'en'] });
    assert.equal(french.lang(), 'fr', where);
    assert.deepEqual([french.root().lang, french.root()['data-lang-shown']], ['fr', 'fr'], where);
    assert.deepEqual(readerProblems(french.view(), 'fr', product), [], `${where}, a French browser`);
    assert.deepEqual(readerProblems(browse(html, { languages: ['en-GB'] }).view(), 'en', product), [], `${where}, an English browser`);
    assert.deepEqual(readerProblems(browse(html, { languages: ['de-DE'] }).view(), 'en', product), [], `${where}, a German browser: English`);
    assert.deepEqual(readerProblems(browse(html, { script: false }).view(), 'en', product), [], `${where}, without JavaScript: English`);
  }
  // The owner's line of the footer, on every page built: the human's two sentences, written here by
  // hand, their point included, whatever content/ says.
  const ownerSeen = (html, options) => elementsWith(browse(html, options).view(), 'data-shell', 'owner').map((e) => textOf(e.inner));
  for (const [where, html] of [['index.html', homePage()], ...productSlugs().map((slug) => [slug, page(slug)])]) {
    assert.deepEqual(ownerSeen(html, { languages: ['en-GB'] }), ['A division of zUrp Industries.'], `${where}, an English reader`);
    assert.deepEqual(ownerSeen(html, { script: false }), ['A division of zUrp Industries.'], `${where}, without JavaScript`);
    assert.deepEqual(ownerSeen(html, { languages: ['fr'] }), ['Une division de zUrp Industries.'], `${where}, a French reader`);
  }
  // The French words, seen: a few written here by hand.
  const seen = browse(homePage(), { languages: ['fr'] }).view();
  for (const words of ['On n’a pas besoin d’être bon quand on n’abandonne jamais.', 'Ça marche à tous les coups, 60,0\u00a0% du temps.', 'Bureau des mesures', 'Mesuré.', 'Une division de zUrp Industries.', 'Tamponné &amp; classé par', 'Catalogue', 'Bibliothèques', 'Nous construisons des systèmes embarqués']) assert.ok(seen.includes(words), words);
  // (The English motto stays in the home page's meta description, the site's `tagline`, the same words: not a seen text.)
  // The certificate's alt text in French (ticket #84); its English one stays in the store of the
  // mechanism (`data-lang-attrs`), which no reader sees: left out of the words that must not show.
  assert.match(seen, /<img [^>]*alt="Certificat d’homologation du Bureau des mesures/, 'the French alt text of the certificate');
  const shown = seen.replace(/\sdata-lang-attrs="[^"]*"/g, '');
  for (const words of ['Bureau of Measures', 'A division of zUrp Industries.', 'Libraries', 'We build embedded systems', 'Works every time', 'Ink, rust and rainbow on manila', 'Homologation certificate']) assert.ok(!shown.includes(words), `no ${words}`);
  const kraken = browse(page('kraken'), { languages: ['fr'] }).view();
  for (const words of ['>STATUT<', '>RÉVISION<', '>CLASSE<', '>En chantier<', '>Aucune version<']) assert.ok(kraken.includes(words), words);
  // The bar of a product page says the site's motto and its small print, never the Bureau, which is the
  // home page's (ticket #174).
  for (const words of ['On n’a pas besoin d’être bon quand on n’abandonne jamais.', 'Ça marche à tous les coups, 60,0\u00a0% du temps.']) assert.ok(kraken.includes(words), words);
  // No filing line in the footer any more, in either language (ticket #75).
  for (const words of ['classé sous', 'filed under', 'Talent optional.', 'Works every time', 'Bureau des mesures', 'Bureau of Measures']) assert.ok(!kraken.includes(words), `no ${words} on a product page`);

  // The button primes over the browser, and the choice is kept from page to page.
  const storage = {};
  const visit = browse(page('kraken'), { languages: ['fr'], storage });
  visit.click('en');
  assert.equal(visit.lang(), 'en');
  assert.deepEqual(readerProblems(visit.view(), 'en', products.kraken), [], 'English chosen on a French browser');
  assert.equal(storage[LANG_STORAGE_KEY], 'en');
  assert.deepEqual(readerProblems(browse(homePage(), { languages: ['fr'], storage }).view(), 'en', null), [], 'the next page of the visit: English');
  assert.deepEqual(readerProblems(browse(page('gremlin'), { languages: ['en-US'], storage: { [LANG_STORAGE_KEY]: 'fr' } }).view(), 'fr', products.gremlin), [], 'French chosen before, on an English browser');

  // A French version taken out of the page: the French reader sees no title, a label in English — caught.
  const noTitle = homePage().replaceAll('<span class="lang-version" lang="fr" data-lang-off>Bureau des mesures</span>', '');
  assert.match(readerProblems(browse(noTitle, { languages: ['fr'] }).view(), 'fr', null).join('\n'), /title .* says \[""\], expected \["Bureau des mesures"\]/);
  const noLabel = page('kraken').replace('<span class="lang-version" lang="fr" data-lang-off>STATUT</span>', '').replace('data-lang-group="en fr"> <span class="lang-version" lang="en">STATUS</span>', 'data-lang-group="en"> <span class="lang-version" lang="en">STATUS</span>');
  assert.notEqual(noLabel, page('kraken'));
  assert.match(readerProblems(browse(noLabel, { languages: ['fr'] }).view(), 'fr', products.kraken).join('\n'), /the cartouche's status is labelled \["STATUS"\], expected "STATUT"/);
  // The French alt text of a poster taken out (ticket #65): the French reader is given the English one — caught.
  const wyvern = browse(page('wyvern'), { languages: ['fr'] }).view();
  assert.match(wyvern, /<img [^>]*alt="Affiche de Wyvern"/, 'the French reader is given the French alt text');
  const noAlt = page('wyvern').replaceAll('Affiche de Wyvern', 'Poster of Wyvern');
  assert.notEqual(noAlt, page('wyvern'));
  assert.match(readerProblems(browse(noAlt, { languages: ['fr'] }).view(), 'fr', products.wyvern).join('\n'), /the poster's alt text is "Poster of Wyvern", expected "Affiche de Wyvern"/);
});

// 12 -----------------------------------------------------------------------------------------------
test('12. no French without JavaScript (scripts/lib/check-languages.mjs, noScriptProblems): every built page passes — Basilisk\'s Setup, a tab only written in French, outside the groups —; a French version not hidden, the engine\'s <style> gone, <html lang="fr">, or an attribute in French as served fails', { skip: built }, () => {
  for (const [where, html] of [['index.html', homePage()], ...productSlugs().map((slug) => [slug, page(slug)])]) assert.deepEqual(noScriptProblems(html, where), [], where);
  const kraken = page('kraken');
  const fails = (h, re) => assert.match(noScriptProblems(h, 'p').join('\n'), re);
  fails(kraken.replace('<span class="lang-version" lang="fr" data-lang-off>STATUT</span>', '<span class="lang-version" lang="fr">STATUT</span>'), /the group "en fr" \(« STATUS STATUT »\) shows \["en","fr"\] without JavaScript, expected its English version alone/);
  fails(kraken.replace(`<style>${LANG_STYLE}</style>`, ''), /its head has not the engine's <style> \(LANG_STYLE\)/);
  fails(kraken.replace('<html lang="en"', '<html lang="fr"'), /<html lang="fr">, expected "en"/);
  fails(kraken.replace('aria-label="Language"', 'aria-label="Langue"'), /a <nav>'s aria-label is "Langue" without JavaScript, expected its English "Language"/);
  // The guard runs in check-dist on every page.
  assert.match(readFileSync(join(ROOT, 'scripts', 'check-dist.mjs'), 'utf8'), /errors\.push\(\.\.\.noScriptProblems\(html, `dist\/\$\{f\.rel\}`\)\)/);
});

// 12b ----------------------------------------------------------------------------------------------
test('12b. the button of the languages is part of the header (ticket #79): the home page holds one in its full header and one in its bar, a product page one in its bar, each offering every language of the page; a choice from either is the page\'s, every button pressed alike; the guard of the mechanism counts the choices of each button', { skip: built }, () => {
  const home = homePage();
  const navs = [...home.matchAll(/<nav class="lang-choices"[^>]*>([\s\S]*?)<\/nav>/g)].map((m) => [...m[1].matchAll(/data-lang-choice="([^"]+)"/g)].map((c) => c[1]));
  assert.deepEqual(navs, [['en', 'fr'], ['en', 'fr']], 'the full header\'s and the bar\'s');
  assert.equal([...page('kraken').matchAll(/<nav class="lang-choices"/g)].length, 1, "a product page's bar");
  // Chosen from the full header's button, or from the bar's: every button says so.
  for (const nth of [0, 1]) {
    const visit = browse(home, { languages: ['en'] });
    assert.deepEqual(visit.pressed(), [['en', 'true'], ['fr', 'false'], ['en', 'true'], ['fr', 'false']]);
    visit.click('fr', nth);
    assert.equal(visit.lang(), 'fr', `chosen from the ${nth ? "bar's" : "full header's"} button`);
    assert.deepEqual(visit.pressed(), [['en', 'false'], ['fr', 'true'], ['en', 'false'], ['fr', 'true']]);
  }
  // The guard: a button that misses a language of the page fails, even with the other whole.
  assert.deepEqual(langPageProblems(home, 'p'), []);
  const second = home.lastIndexOf('<nav class="lang-choices"');
  const lame = home.slice(0, second) + home.slice(second).replace(/<button\b[^>]*data-lang-choice="fr"[^>]*>[\s\S]*?<\/button>/, '');
  assert.match(langPageProblems(lame, 'p').join('\n'), /the choices of language are \["en"\], the page holds \["en","fr"\]/);
});

// 13 -----------------------------------------------------------------------------------------------
test('13. the site\'s texts in every language of the site as one value (inSiteLangs): a text the same in each stays one, a text that differs a table of languages, lists and mappings item by item; a language the site does not write reads English', () => {
  assert.deepEqual(SITE_LANGS, ['en', 'fr']);
  const v = inSiteLangs((lang) => ({ name: 'Kraken', label: lang === 'en' ? 'STATUS' : 'STATUT', motto: lang === 'en' ? ['Measured.', 'Filed.'] : ['Mesuré.', 'Filed.'], n: 2, tagline: { en: 'a', fr: 'b' } }));
  assert.deepEqual(v, { name: 'Kraken', label: { en: 'STATUS', fr: 'STATUT' }, motto: [{ en: 'Measured.', fr: 'Mesuré.' }, 'Filed.'], n: 2, tagline: { en: 'a', fr: 'b' } });
  assert.deepEqual(versionsOf(v.label).versions.map((x) => [x.lang, x.shown]), [['en', true], ['fr', false]], 'English shown without JavaScript');
  assert.deepEqual(inSiteLangs((lang) => (lang === 'en' ? ['a'] : ['a', 'b'])), { en: ['a'], fr: ['a', 'b'] }, 'lists of another length: a table');
  assert.deepEqual([siteLangOf('fr'), siteLangOf('de'), siteLangOf(null)], ['fr', 'en', 'en']);
  assert.deepEqual(withSiteLangs(['fr', 'de']), ['en', 'fr', 'de']);
  // The page's texts of a product in French: its sections titled by content/fr/site.yml.
  const fr = productPage({ name: 'X', status: 'wip', slug: 'x', repo: 'https://x', release: null, measurements: null, fileStatus: [{ state: 'done', text: 't' }], manual: null }, pageOptionsIn(ROOT, 'fr'));
  assert.deepEqual([fr.blocks.map((b) => b.title), fr.cartouche.map((b) => [b.label, b.value])], [['État du dossier'], [['STATUT', 'En chantier'], ['RÉVISION', 'Aucune version']]]);
});

// 14 -----------------------------------------------------------------------------------------------
/** The footer's stamp in a language of the site, as content/ writes it. */
const stampIn = (lang) => siteContent(ROOT, lang).shell.footer.stamp;

test('14. the date of the footer\'s stamp, as a date stamp prints it: the twelve months in English and in French, a day on two digits, the rev after it, the date alone without a commit; a list of months that is not twelve fails, named', () => {
  // Every line expected here is written by hand.
  const rev = 'b12d8cb';
  const LINES = {
    en: ['05 JAN 2027', '28 FEB 2027', '01 MAR 2027', '09 APR 2027', '10 MAY 2027', '30 JUN 2027', '14 JUL 2027', '31 AUG 2027', '02 SEP 2027', '11 OCT 2027', '20 NOV 2027', '27 DEC 2026'],
    fr: ['05 JANV 2027', '28 FÉVR 2027', '01 MARS 2027', '09 AVR 2027', '10 MAI 2027', '30 JUIN 2027', '14 JUIL 2027', '31 AOÛT 2027', '02 SEPT 2027', '11 OCT 2027', '20 NOV 2027', '27 DÉC 2026'],
  };
  const DAYS = ['2027-01-05', '2027-02-28', '2027-03-01', '2027-04-09', '2027-05-10', '2027-06-30', '2027-07-14', '2027-08-31', '2027-09-02', '2027-10-11', '2027-11-20', '2026-12-27'];
  for (const lang of SITE_LANGS) assert.deepEqual(DAYS.map((date) => stampLine(stampIn(lang), { date, rev: null })), LINES[lang], `${lang}, without a commit: the date alone`);
  assert.equal(stampLine(stampIn('en'), { date: '2026-12-27', rev }), '27 DEC 2026 · rev b12d8cb');
  assert.equal(stampLine(stampIn('fr'), { date: '2026-12-27', rev }), '27 DÉC 2026 · rév. b12d8cb');
  assert.throws(() => stampLine({ ...stampIn('en'), months: ['JAN', 'FEB'] }, { date: '2027-01-05', rev }), /`shell\.footer\.stamp\.months` of site\.yml must list the twelve months, January first \(2\)/);
});

test('15. the guard of the stamp\'s date (scripts/lib/check-shell.mjs, given the lines of src/lib/stamp-line.mjs as scripts/check-dist.mjs gives them): the day of the build or the one before passes; the form YYYY-MM-DD, the English month shown to the French reader, or an older day is refused', () => {
  const rev = 'b12d8cb';
  /** What the guard says of the date of a stamp that reads `line`, on 1 January 2027 at 00:10 UTC, to a reader of `lang`. */
  const dated = (line, lang, commit = rev) => {
    const { by, engine } = stampIn(lang);
    const stamp = { by, engine, lines: stampLines(stampIn(lang), { rev: commit, now: new Date('2027-01-01T00:10:00Z') }), href: null };
    const html = `<html><body><footer data-shell="footer"><div data-shell="stamp"><span data-shell="stamp-by">${by}</span><span data-shell="stamp-engine">${engine}</span><span data-shell="stamp-line">${line}</span></div></footer></body></html>`;
    return shellPageProblems(html, 'p', { home: false, name: 'n', title: 't', motto: ['m'], homeLabel: 'h', devise: 'd', owner: 'o', orgLink: 'l', orgUrl: 'u', stamp }).filter((p) => p.includes('dates the build'));
  };
  // Today, or yesterday — a build just before midnight, here across the year.
  for (const line of ['01 JAN 2027 · rev b12d8cb', '31 DEC 2026 · rev b12d8cb']) assert.deepEqual(dated(line, 'en'), [], line);
  for (const line of ['01 JANV 2027 · rév. b12d8cb', '31 DÉC 2026 · rév. b12d8cb']) assert.deepEqual(dated(line, 'fr'), [], line);
  for (const line of ['01 JAN 2027', '31 DEC 2026']) assert.deepEqual(dated(line, 'en', null), [], `${line}, without a commit`);
  const refused = (line, lang, commit) => {
    const said = dated(line, lang, commit);
    assert.equal(said.length, 1, `${lang}: ${line} is refused`);
    assert.ok(said[0].includes(`the footer's stamp dates the build ${JSON.stringify(line)}, expected `), said[0]);
  };
  // The form of before, in either language, with or without a commit.
  refused('2027-01-01 · rev b12d8cb', 'en');
  refused('2026-12-31 · rev b12d8cb', 'en');
  refused('2027-01-01 · rév. b12d8cb', 'fr');
  refused('2027-01-01', 'en', null);
  // The English month in the French line: the month alone differs, its « rév. » is French.
  refused('01 JAN 2027 · rév. b12d8cb', 'fr');
  refused('31 DEC 2026 · rév. b12d8cb', 'fr');
  // Two days before, and a day on one digit.
  refused('30 DEC 2026 · rev b12d8cb', 'en');
  refused('1 JAN 2027 · rev b12d8cb', 'en');
  // The guard of dist/ reads each page against these lines, in the reader's language.
  assert.match(readFileSync(join(ROOT, 'scripts', 'check-dist.mjs'), 'utf8'), /const s = siteContent\(repoRoot, lang\);[\s\S]*?lines: stampLines\(s\.shell\.footer\.stamp, \{ rev, now \}\), href: engineHref/);
});
