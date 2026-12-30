// The tests of the arrival by the address of a heading of a manual, for a reader of the other language
// (ticket #225): which heading answers which, on texts rendered as the page renders them
// (src/lib/manual.mjs); what the script of the page does (src/lib/heading-arrival.mjs), on a window of its
// own — the CI has no browser —; the guard scripts/check-dist.mjs runs on every product page
// (scripts/lib/check-arrival.mjs), on the built pages and on an altered dist/. Run with `npm test`; tests 4
// and 5 read the dist/ the build wrote (the `## Test` sequence of CLAUDE.md builds first): without
// it, they are skipped and say so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { arrivalOf, followAddress } from '../src/lib/heading-arrival.mjs';
import { manualHtml } from '../src/lib/manual.mjs';
import { versionsOf } from '../src/lib/languages.mjs';
import { arrivalCheck, documentOf } from '../scripts/lib/check-arrival.mjs';
import { cascadeOf, elementsOf, pathOf, widthsOf } from '../scripts/lib/check-reflow.mjs';
import { DIST, ROOT, assertRefused } from './support/altered-dist.mjs';

const tag = (attrs) => Object.entries(attrs).map(([k, v]) => ` ${k}="${v}"`).join('');

/** The blocks of a page as src/components/v2/ManualSection.astro writes them, from `{ '<tab>.<lang>': markdown }`. */
function pageOf(files) {
  const byTab = Map.groupBy(Object.entries(files).map(([name, markdown]) => ({ id: name.split('.')[0], lang: name.split('.')[1], file: `9_Assets/manual/${name}.md`, markdown, images: [] })), (f) => f.id);
  const product = { slug: 'mike', repo: 'https://github.com/zUrp-Embedded/mike', manual: { tabs: [...byTab].map(([id, list]) => ({ id, files: list })), images: [] } };
  const text = (id, lang) => `<div class="manual-text" lang="${lang}" data-manual-text>${manualHtml(product, id, [...byTab.keys()], lang)}</div>`;
  return [...byTab].map(([id, list]) => {
    const grouped = list.length > 1 ? versionsOf(Object.fromEntries(list.map((f) => [f.lang, f]))) : null;
    const body = grouped ? `<div${tag(grouped.group)}>${grouped.versions.map((v) => `<div${tag(v.attrs)}>${text(id, v.lang)}</div>`).join('')}</div>` : text(id, list[0].lang);
    return `<section id="${id}" data-manual-block="${id}"><h2 id="${id}-title">${id}</h2><div class="block-body">${body}</div></section>`;
  }).join('') + '<section id="measurements"><p id="conditions">x</p></section>';
}

/** Where a reader in `lang` is taken from the element `id`: the id of the place, `<n>th <tag>` of the text shown for a heading without one, null for nothing to do. */
function taken(html, id, lang) {
  const doc = documentOf(html);
  const to = arrivalOf(doc.getElementById(id), doc.displayIn(lang));
  if (!to || to.id) return to && to.id;
  const headings = to.closest('[data-manual-text]').querySelectorAll('h3, h4, h5, h6');
  return `${headings.indexOf(to) + 1}th ${to.tagName}`;
}

// 1 ------------------------------------------------------------------------------------------------
test('1. the heading of the same place in the version shown, both ways: accents, two headings of the same text, one without an anchor, one in a quote; the levels as the page shows them; three languages', () => {
  const html = pageOf({
    'setup.en': '## Wiring\n\n### Is it plugged?\n\n## …\n\n> ## Wiring\n\n## Last',
    'setup.fr': '## Câblage\n\n### C\'est branché ?\n\n## Étape n° 2\n\n> ## Câblage\n\n## Fin',
  });
  const pairs = [['wiring', 'câblage'], ['is-it-plugged', 'cest-branché-'], ['wiring-1', 'câblage-1'], ['last', 'fin']];
  for (const [en, fr] of pairs) {
    assert.equal(taken(html, `setup.en.${en}`, 'fr'), `setup.fr.${fr}`);
    assert.equal(taken(html, `setup.fr.${fr}`, 'en'), `setup.en.${en}`);
  }
  assert.equal(taken(html, 'setup.fr.étape-n-2', 'en'), '3th H3', 'the heading itself, though it has no anchor: never the start of the tab');

  // Alike on the page, one file starting at `#`.
  assert.equal(taken(pageOf({ 'usage.en': '# Usage\n\n## Focus', 'usage.fr': '## Utilisation\n\n### Mise au point' }), 'usage.en.focus', 'fr'), 'usage.fr.mise-au-point');

  const three = pageOf({ 'usage.de': '## Fokus', 'usage.en': '## Focus', 'usage.fr': '## Mise au point\n\n## Fin' });
  assert.equal(taken(three, 'usage.de.fokus', 'en'), 'usage.en.focus');
  assert.equal(taken(three, 'usage.de.fokus', 'fr'), 'usage');
  assert.equal(taken(three, 'usage.fr.fin', 'es'), 'usage', 'a reader of none of them, in English');
});

// 2 ------------------------------------------------------------------------------------------------
test('2. not the same series of levels: the start of the tab — a heading more, a level that differs, no heading; nothing to do for a heading in view, a tab written in one language, a tab, its title, the conditions, an unknown anchor', () => {
  for (const [en, fr] of [
    ['## A\n\n## B', '## A'],
    ['## A', '## A\n\n## B'],
    ['## A\n\n## B', '## A\n\n### B'],
    ['## A', 'No heading.'],
  ]) assert.equal(taken(pageOf({ 'usage.en': en, 'usage.fr': fr }), 'usage.en.a', 'fr'), 'usage', `${JSON.stringify(en)} / ${JSON.stringify(fr)}`);

  const html = pageOf({ 'overview.en': '## A', 'overview.fr': '## B', 'setup.fr': '## Câblage' });
  assert.equal(taken(html, 'overview.fr.b', 'fr'), null);
  for (const id of ['setup.fr.câblage', 'overview', 'overview-title', 'conditions', 'overview.en.gone']) for (const lang of ['en', 'fr']) assert.equal(taken(html, id, lang), null, `${id} (${lang})`);
});

// 3 ------------------------------------------------------------------------------------------------
/**
 * A window on a page read in `lang`, at the address `hash`: it has what the script may call and nothing
 * else — reading the reader's choice or the history fails. `log`: what the script did.
 */
function windowOn(html, lang, hash, readyState = 'interactive') {
  const doc = documentOf(html);
  const log = [];
  let listeners = [];
  const fire = (type) => {
    const now = listeners.filter((l) => l.type === type);
    listeners = listeners.filter((l) => !(l.type === type && l.once));
    for (const l of now) l.then();
  };
  // As a browser does: the address percent-encoded, `hashchange` when it changes.
  const go = (to) => {
    location.hash = `#${encodeURIComponent(to.slice(1))}`;
    fire('hashchange');
  };
  const location = { hash, replace: (to) => (log.push(`replace ${to}`), go(to)) };
  const document = { readyState, getElementById: doc.getElementById };
  for (const h of doc.querySelectorAll('h3, h4, h5, h6')) h.scrollIntoView = () => log.push(`scroll to ${h.tagName} ${h.id || 'without an anchor'}`);
  const parts = {
    document,
    location,
    getComputedStyle: (el) => ({ display: doc.displayIn(lang)(el) }),
    addEventListener: (type, then, { once = false } = {}) => listeners.push({ type, then, once }),
  };
  const win = new Proxy(parts, { get: (t, name) => t[name] ?? assert.fail(`the script reads window.${String(name)}`) });
  return { win, log, go, location, load: () => ((document.readyState = 'complete'), fire('load')) };
}

test('3. the script: the address of a hidden heading replaced by that of its place, as the page opens and at each change, once — never an entry pushed, the reader\'s choice never read —; percent-encoded or not; a heading without an anchor scrolled to, the page loaded; every other address left alone', () => {
  const html = pageOf({ 'overview.en': '## A\n\n## B', 'overview.fr': '## A', 'usage.en': '## The cycle\n\n## …', 'usage.fr': '## Le cycle répété\n\n## Fin', 'setup.fr': '## Câblage' });
  const opened = (lang, hash, state) => {
    const w = windowOn(html, lang, hash, state);
    followAddress(w.win);
    return w;
  };
  assert.deepEqual(opened('fr', '#usage.en.the-cycle').log, ['replace #usage.fr.le-cycle-répété'], 'as the page opens, and not twice');
  assert.deepEqual(opened('en', `#usage.fr.${encodeURIComponent('le-cycle-répété')}`).log, ['replace #usage.en.the-cycle']);
  assert.deepEqual(opened('en', '#usage.fr.le-cycle-répété').log, ['replace #usage.en.the-cycle']);
  assert.deepEqual(opened('fr', '#overview.en.b').log, ['replace #overview'], 'the series differ: the start of the tab');

  const later = opened('fr', '');
  assert.deepEqual(later.log, []);
  later.go('#usage.en.the-cycle');
  later.go('#overview.en.a');
  assert.deepEqual(later.log, ['replace #usage.fr.le-cycle-répété', 'replace #overview'], 'at each change of the address');

  const bare = opened('en', '#usage.fr.fin');
  assert.deepEqual(bare.log, [], 'its tab may not be open yet');
  bare.load();
  assert.deepEqual(bare.log, ['scroll to H3 without an anchor']);
  assert.equal(bare.location.hash, '#usage.fr.fin', 'the address as it was');
  bare.go('#usage');
  bare.go('#usage.fr.fin');
  assert.deepEqual(bare.log, ['scroll to H3 without an anchor', 'scroll to H3 without an anchor']);

  for (const hash of ['', '#', '#usage', '#usage-title', '#conditions', '#gone', '#%zz', '#usage.en.the-cycle', '#setup.fr.c%C3%A2blage']) {
    const w = opened('en', hash);
    w.load();
    w.go('#usage.en.the-cycle');
    assert.deepEqual(w.log, [], JSON.stringify(hash));
  }
});

// 4 ------------------------------------------------------------------------------------------------
const built = existsSync(join(DIST, 'basilisk', 'index.html'));
const skip = !built && 'no dist/basilisk/index.html: run the build first';
const page = (slug) => readFileSync(join(DIST, slug, 'index.html'), 'utf8');

test('4. the built page of Basilisk: Example, alike in its two languages, heading to heading; Overview, not alike, to its tab. A heading without an anchor has the scroll margin of the others, at every width. The page calls the script after the marks of its tabs', { skip }, () => {
  const html = page('basilisk');
  for (const [id, lang, to] of [
    ['example.en.the-evening', 'fr', 'example.fr.la-soirée'],
    ['example.fr.la-première-étoile-nette', 'en', 'example.en.the-first-sharp-star'],
    ['overview.en.firmware', 'fr', 'overview'],
    ['overview.fr.firmware', 'en', 'overview'],
    ['setup.fr.câblage', 'en', null],
    ['usage.en.focus', 'fr', null],
  ]) assert.equal(taken(html, id, lang), to, `${id} (${lang})`);

  const css = readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, '_astro', f), 'utf8')).join('\n');
  const headings = (text) => elementsOf(text).filter((n) => /^h[3-6]$/.test(n.tag) && pathOf(n).some((p) => 'data-manual-text' in p.attrs));
  const bare = html.replace(/ id="[a-z]+\.[a-z]+\.[^"]*"/g, '');
  assert.equal(headings(bare).filter((n) => n.attrs.id).length, 0);
  const { winner } = cascadeOf(css, new Set(['scroll-margin-top']));
  const margin = (n, width) => winner(n, ['scroll-margin-top'], width)?.value ?? null;
  for (const width of widthsOf(css)) assert.deepEqual(headings(bare).map((n) => margin(n, width)), headings(html).map((n) => margin(n, width)), `${width} px`);
  assert.match(margin(headings(bare)[0], 1280), /--sheet-gap.*--sheet-band-h/);

  const script = readFileSync(join(ROOT, 'src', 'pages', '[slug]', 'index.astro'), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.match(script, /\n {6}mark\(\);\n {6}followAddress\(window\);/);
});

// 5 ------------------------------------------------------------------------------------------------
test('5. the guard (scripts/lib/check-arrival.mjs): the built pages pass; a page with a tab in two languages without the script, or whose texts the script no longer finds, is refused, by scripts/check-dist.mjs too', { skip }, async () => {
  const html = page('basilisk');
  assert.deepEqual(arrivalCheck(html, [html], 'p'), { problems: [], headings: 8 });
  assert.deepEqual(arrivalCheck(page('chimera'), [], 'p'), { problems: [], headings: 0 }, 'a manual in one language needs nothing');
  assert.match(arrivalCheck(html, ['var a = 1'], 'p').problems.join('\n'), /^p: no script of the page names data-manual-text/);
  assert.equal(arrivalCheck(pageOf({ 'usage.en': 'No heading.', 'usage.fr': 'Aucun titre.' }), [], 'p').problems.length, 1);
  // The version around another element than its text: the script would take it for shown.
  assert.match(arrivalCheck(html.replaceAll(/(<div class="manual-text"[^>]*>)/g, '<div>$1'), [html], 'p').problems.join('\n'), /the address #example\.en\.the-evening leads a reader in "fr" to nothing/);

  await assertRefused([
    {
      what: 'a page without the script',
      alter: (copy) => copy.edit('basilisk/index.html', (t) => t.replace(/<script type="module"[\s\S]*?<\/script>/g, '')),
      said: ['dist/basilisk/index.html: no script of the page names data-manual-text'],
    },
    {
      what: 'a block the script no longer finds',
      alter: (copy) => copy.edit('basilisk/index.html', (t) => t.replace(' data-manual-block="example"', '')),
      said: ['dist/basilisk/index.html: the address #example.fr.la-soirée leads a reader in "en" to nothing'],
    },
  ]);
});
