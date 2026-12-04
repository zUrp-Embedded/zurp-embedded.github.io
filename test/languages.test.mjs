// The languages of zUrp Embedded's pages (zurp-o-matic 7ec8e70, ticket #57), in the dist/ the build
// wrote from the simulator. Basilisk writes its tagline, its category and its three data in English
// and in French, and its manual's Overview in both: its page holds both languages of each, in groups
// of the engine's mechanism (zurp-o-matic/lang/page.mjs), English — the site's default, SITE_LANG —
// shown without JavaScript; its head holds the mechanism after the <title>, given the page's
// languages; the button proposes them. The inline script of the built page, played on a page made for
// the occasion, shows the reader's language — the one chosen with the button, else the browser's,
// else English —, and keeps the choice from page to page (test 5: a mutant of that order, made from
// the page's own script, is caught). A product written once (every other) has no group, no button and
// no mechanism. The three data by language are judged language by language
// (src/lib/interpretation.mjs); a page is checked as the reader of each language sees it, and the
// mechanism by scripts/lib/check-languages.mjs (langPageProblems).
//
// Run with `npm test`, after the build (the `## Test` sequence of CLAUDE.md builds first): without
// dist/, the tests that read it are skipped, saying so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import yaml from 'js-yaml';

import { LANG_BOOT, LANG_STORAGE_KEY, LANG_STYLE } from '../zurp-o-matic/lang/page.mjs';
import { SNAPSHOT_CONTRACT, artifactFile } from '../zurp-o-matic/catalog/loader.mjs';
import { loadBuiltCatalog } from '../zurp-o-matic/catalog/built.mjs';
import { catalogContent, licenseContent, siteContent } from '../src/lib/content.mjs';
import { productPageTexts } from '../src/lib/sheet-page.mjs';
import { productPageProblems } from '../scripts/lib/check-page.mjs';
import { SITE_LANG, fixedOf, pageLangsOf, versionsOf } from '../src/lib/languages.mjs';
import { sheetDataOf, withInterpretation } from '../src/lib/interpretation.mjs';
import { langPageProblems, pageInLanguage, pageLanguages, problemsInEachLanguage } from '../scripts/lib/check-languages.mjs';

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
  assert.match(html, /<nav class="lang-choices" aria-label="Language" data-langs>/);
  assert.equal(text(html.match(/<meta name="description" content="([^"]*)"/)[1]), basilisk.tagline.en, 'the meta description, which cannot change with the reader: English');
  assert.equal(fixedOf(basilisk.tagline), basilisk.tagline.en);
  assert.ok(!html.includes('[object Object]'));
});

test('2. the home page holds Basilisk\'s tile tagline in both languages, English shown without JavaScript, the button and the mechanism; a product page written once has no group, no button and no mechanism', { skip: built }, () => {
  const home = homePage();
  const tile = home.match(/<a class="tile"[^>]*href="\/basilisk\/"[^>]*>([\s\S]*?)<\/a>/)[1];
  assert.deepEqual(groupLangs(tile), [['en', 'fr']]);
  assert.deepEqual(spans(tile), [
    ['en', false, sheet('basilisk').tagline.en],
    ['fr', true, sheet('basilisk').tagline.fr],
  ]);
  assert.ok(/data-lang-choice="en"/.test(home) && /data-lang-choice="fr"/.test(home), 'the button');
  assert.ok(scriptOf(home), 'the mechanism');
  // Every product page but Basilisk's: written once.
  const slugs = productSlugs();
  assert.ok(slugs.includes('kraken') && slugs.includes('gremlin') && slugs.includes('chimera'));
  for (const slug of slugs.filter((s) => s !== 'basilisk')) {
    const html = page(slug);
    assert.deepEqual(pageLanguages(html), [], `${slug}: no group`);
    assert.ok(!html.includes('data-lang-choice') && !html.includes('lang-choices'), `${slug}: no button`);
    assert.ok(!html.includes(LANG_STYLE) && !scriptOf(html), `${slug}: no mechanism`);
    assert.equal(versionsOf(sheet(slug).tagline), null, `${slug}: its tagline written once`);
  }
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
  const api = runInNewContext(script, { window: { document: doc, navigator: { languages }, localStorage } });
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
  const chosen = '(s !== null && langs.indexOf(s) >= 0 ? s : null) || preferred() || cfg.defaultLang';
  assert.ok(script.includes(chosen), 'the order of the engine, in the page');
  for (const [name, order] of [
    ['the browser before the button', 'preferred() || (s !== null && langs.indexOf(s) >= 0 ? s : null) || cfg.defaultLang'],
    ['no browser', '(s !== null && langs.indexOf(s) >= 0 ? s : null) || cfg.defaultLang'],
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

test('7. the guard of the mechanism (langPageProblems): every built page passes; a page in two languages without its style, its script after the <title>, a script with a src, another default, a choice missing or not a <button>, a group showing French without JavaScript fails; a page written once with the mechanism or a button fails', { skip: built }, () => {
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
  const kraken = page('kraken');
  fails(kraken.replace('</title>', `</title><style>${LANG_STYLE}</style>${script}`), /holds 0 language\(s\) and the engine's mechanism of languages/);
  fails(kraken.replace('</main>', '<nav data-langs aria-label="Language"><button type="button" data-lang-choice="fr" aria-pressed="false">FR</button></nav></main>'), /holds 0 language\(s\) and 1 choice\(s\) of language/);
});

test('8. the snapshot the build wrote is of contract 13 (zurp-o-matic 7ec8e70), Basilisk\'s tagline in it as the sheet writes it; the README kit of the site, from it: the organisation README writes Basilisk\'s tagline in both languages, in the sheet\'s order, never [object Object]; a tagline written once as before', { skip: built }, () => {
  const snapshot = JSON.parse(readFileSync(join(ROOT, '.zurp-catalog', 'remote.json'), 'utf8'));
  assert.equal(SNAPSHOT_CONTRACT, 13);
  assert.equal(snapshot.contract, 13, 'the snapshot of the build: contract 13');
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
  const options = { texts: productPageTexts(siteContent(ROOT)), statuses: catalogContent(ROOT).statuses, licences: licenseContent(ROOT) };
  const problems = (h) => productPageProblems(h, basilisk, options).join('\n');
  const html = page('basilisk');
  assert.equal(problems(html), '', 'as the catalog says, in each language');
  const count = (re) => (html.match(re) ?? []).length;
  for (const part of ['data-file-tabs', 'data-measurements', 'data-file-status', 'data-install-command', 'data-conditions']) assert.equal(count(new RegExp(`\\s${part}[\\s>=]`, 'g')), 1, `${part}: once`);
  for (const [part, n] of [['data-slip', 2], ['data-stamp', 2], ['data-measure', 2], ['data-file-entry', 4]]) assert.equal(count(new RegExp(`\\s${part}[\\s>=]`, 'g')), n, `${part}: one per language`);
  assert.match(problems(html.replace('>Adaptateur<', '>Adapteur<')), /the cartouche's class says \["Adapteur"\], expected "Adaptateur" \(read in fr\)/);
  assert.match(problems(html.replace('Mise au point et ouverture pilotées par USB.', 'Autre chose.')), /: file status .* \(read in fr\)/);
  assert.match(problems(html.replace('pio pkg install -l', 'pio pkg install -x')), /: the install command is .* \(read in fr\)/);
  const quantity = problems(html.replace('Course de mise au point, de bout en bout', 'Course'));
  assert.match(quantity, /\(read in fr\)/);
  assert.doesNotMatch(quantity, /\(read in en\)/, 'the English reader sees the English version, intact');
  assert.match(problems(html.replaceAll(/data-lang-group="en fr"/g, 'data-lang-group="en"')), /the page holds no version in fr, a language the catalog writes a field of it in \(tagline, category, measurements, fileStatus, installCommand\)/);
});
