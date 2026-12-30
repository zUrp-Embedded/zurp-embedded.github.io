// The tests of the frames that scroll across on a product page (ticket #223): the page's script, which
// takes the stop of the Tab key off a frame whose content holds (src/lib/scroll-frames.mjs), on a page
// and a ResizeObserver of its own — the CI has no browser —; what a frame is served with
// (src/lib/frame-names.mjs, src/lib/manual.mjs); the guard scripts/check-dist.mjs runs on every product page
// (scripts/lib/check-frames.mjs), each fault alone, on the built pages and on an altered dist/. Run with
// `npm test`; tests 4 and 5 read the dist/ the build wrote (the `## Test` sequence of CLAUDE.md builds
// first): without it, they are skipped and say so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { FRAME, followFrames, isStop } from '../src/lib/scroll-frames.mjs';
import { FRAME_KINDS, framesOf } from '../src/lib/frame-names.mjs';
import { manualHtml } from '../src/lib/manual.mjs';
import { frameScriptProblems, framesCheck } from '../scripts/lib/check-frames.mjs';
import { pageInLanguage } from '../scripts/lib/check-languages.mjs';
import { DIST, ROOT, assertRefused } from './support/altered-dist.mjs';

// 1 ------------------------------------------------------------------------------------------------
/** A frame of a page, as the script reads and marks it: served as a stop, its content `scrollWidth` px wide. */
function frameOf(clientWidth, scrollWidth) {
  const attrs = new Map([['tabindex', '0'], ['role', 'group'], ['aria-label', 'Setup, table']]);
  const listeners = {};
  return {
    clientWidth,
    scrollWidth,
    children: [{}],
    attrs,
    setAttribute: (name, value) => attrs.set(name, value),
    removeAttribute: (name) => attrs.delete(name),
    addEventListener: (type, then) => (listeners[type] = then),
    fire: (type) => listeners[type]?.(),
    get stop() {
      return attrs.get('tabindex') === '0';
    },
  };
}
/** A browser: the elements observed, `resize(...els)` says their size changed, `loaded()` a font came in. */
function browser() {
  const observed = new Set();
  const b = { active: null, observed };
  b.ResizeObserver = class {
    constructor(then) {
      b.resize = (...els) => then(els.filter((el) => observed.has(el)).map((target) => ({ target })));
    }
    observe(el) {
      observed.add(el);
    }
  };
  b.fonts = { addEventListener: (type, then) => type === 'loadingdone' && (b.loaded = then) };
  b.focused = () => b.active;
  return b;
}

test('1. the script: a frame whose content holds is no stop of the Tab key, one whose content passes it is one; it follows the width, the block and the language shown, the table in it, a font coming in; its role and its name stay', () => {
  assert.equal(isStop({ scrollWidth: 700, clientWidth: 700, focused: false }), false);
  assert.equal(isStop({ scrollWidth: 701, clientWidth: 700, focused: false }), true, 'one pixel past it');
  assert.equal(isStop({ scrollWidth: 0, clientWidth: 0, focused: false }), true, 'not displayed: as served');

  const [holds, passes, hidden] = [frameOf(700, 700), frameOf(700, 900), frameOf(0, 0)];
  const b = browser();
  followFrames([holds, passes, hidden], b);
  assert.deepEqual([holds.stop, passes.stop, hidden.stop], [false, true, true], 'at load');

  // The window narrower, then wider: both turn.
  holds.clientWidth = passes.clientWidth = 320;
  b.resize(holds, passes);
  assert.deepEqual([holds.stop, passes.stop], [true, true]);
  holds.clientWidth = passes.clientWidth = 1200;
  holds.scrollWidth = passes.scrollWidth = 1200;
  b.resize(holds, passes);
  assert.deepEqual([holds.stop, passes.stop], [false, false]);

  // A filing tab or the button of the languages shows a frame that had no size.
  hidden.clientWidth = hidden.scrollWidth = 700;
  b.resize(hidden);
  assert.equal(hidden.stop, false);

  // The table in it wider, the frame not: an image, a text of another font.
  holds.scrollWidth = 1500;
  assert.ok(b.observed.has(holds.children[0]), 'the table is observed');
  b.resize(holds.children[0]);
  assert.equal(holds.stop, true);
  // The text of a <pre>, which no observer sees: the fonts say it.
  passes.scrollWidth = 1500;
  b.loaded();
  assert.equal(passes.stop, true);

  for (const f of [holds, passes, hidden]) assert.deepEqual([f.attrs.get('role'), f.attrs.get('aria-label')], ['group', 'Setup, table']);
});

test('2. the script never takes the focus away: a frame focused stays a stop until it is left; without ResizeObserver every frame stays as served', () => {
  const frame = frameOf(320, 700);
  const b = browser();
  followFrames([frame], b);
  b.active = frame;
  frame.clientWidth = 700;
  b.resize(frame);
  assert.equal(frame.stop, true, 'its content holds, the focus on it');
  b.active = null;
  frame.fire('blur');
  assert.equal(frame.stop, false);

  const old = frameOf(700, 700);
  followFrames([old], { focused: () => null });
  assert.equal(old.stop, true);
});

// 3 ------------------------------------------------------------------------------------------------
test('3. what a frame is served with: a stop, the role `group`, a name in each language of the site, numbered only when the block has several of its kind — the reader\'s language, not the text\'s, on a tab written in French only', () => {
  assert.deepEqual(FRAME_KINDS, ['table', 'code']);
  const attributes = framesOf((texts) => texts.fileStatus.title);
  assert.deepEqual(attributes('table'), {
    [FRAME]: 'table',
    role: 'group',
    tabindex: '0',
    'aria-label': 'File status, table',
    'data-lang-attrs': '{"aria-label":{"en":"File status, table","fr":"État du dossier, tableau"}}',
  });
  assert.equal(attributes('code', 3)['aria-label'], 'File status, code 3');

  const table = '| a |\n|---|\n| `$&` |';
  const markdown = `${table}\n\n- one\n\n  ${table.replaceAll('\n', '\n  ')}\n\n\`\`\`sh\necho "$&"\n\`\`\`\n`;
  const product = { slug: 'mike', repo: 'https://github.com/zUrp-Embedded/mike', manual: { tabs: [{ id: 'setup', files: [{ lang: 'fr', file: '9_Assets/manual/setup.fr.md', markdown, images: [] }] }], images: [] } };
  const html = manualHtml(product, 'setup', ['setup']);
  const named = (page) => [...page.matchAll(/<(div|pre)\b[^>]*\srole="group" tabindex="0" aria-label="([^"]*)"/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(named(html), [['div', 'Setup, table 1'], ['div', 'Setup, table 2'], ['pre', 'Setup, code']]);
  assert.deepEqual(named(pageInLanguage(html, 'fr')), [['div', 'Mise en route, tableau 1'], ['div', 'Mise en route, tableau 2'], ['pre', 'Mise en route, code']]);
  assert.match(html, /<code class="language-sh">echo &quot;\$&amp;&quot;\n<\/code><\/pre>/, 'the code as written');
  assert.match(manualHtml({ ...product, manual: { ...product.manual, tabs: [{ id: 'setup', files: [{ ...product.manual.tabs[0].files[0], markdown: '    indented' }] }] } }, 'setup', ['setup']), /^<pre data-scroll-frame="code" role="group" tabindex="0" [^>]*><code>indented/, 'a block of code by its indent');
});

// 4 ------------------------------------------------------------------------------------------------
const built = existsSync(join(DIST, 'chimera', 'index.html'));
const skip = !built && 'no dist/chimera/index.html: run the build first';
const page = (slug) => readFileSync(join(DIST, slug, 'index.html'), 'utf8');
const cssOf = (html) => [...readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, '_astro', f), 'utf8')), ...[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])].join('\n');

test('4. the guard (scripts/lib/check-frames.mjs): the built pages pass in each language; a frame unreachable, unmarked, a landmark, without a name, named in one language, not by its block, twice alike, a table without a frame, a ring cut or hidden behind what sticks: each refused', { skip }, () => {
  for (const slug of ['chimera', 'basilisk', 'gremlin', 'kraken']) {
    for (const lang of ['en', 'fr']) assert.deepEqual(framesCheck(pageInLanguage(page(slug), lang), cssOf(page(slug)), slug).problems, [], `${slug} (${lang})`);
  }
  const served = page('chimera');
  const css = cssOf(served);
  const html = pageInLanguage(served, 'en');
  assert.equal(framesCheck(html, css, 'p').frames, 6, 'measurements, status, two blocks of code, two tables');
  const said = (h, c = css) => framesCheck(h, c, 'p').problems.join('\n');
  const fails = (h, re, c) => {
    assert.ok(h !== html || c !== css, `${re}: the alteration finds what it changes`);
    assert.match(said(h, c), re);
  };
  /** The page with the opening tag of the frame named `name` edited. */
  const retag = (name, edit) => html.replace(new RegExp(`<(?:div|pre)\\b[^>]*aria-label="${name}"[^>]*>`), edit);

  for (const name of ['Usage, table 1', 'Usage, code', 'Measurements, table', 'File status, table']) {
    const what = `the frame of a ${name.includes('code') ? 'block of code' : 'table'} of the block "${name.split(',')[0]}"`;
    assert.ok(said(retag(name, (t) => t.replace(' tabindex="0"', ''))).includes(`${what} has the tabindex null as served, expected "0"`), name);
    assert.ok(said(retag(name, (t) => t.replace(/ aria-label="[^"]*"/, ''))).includes(`${what} has no name (aria-label)`), name);
  }
  fails(retag('Usage, code', (t) => t.replace('tabindex="0"', 'tabindex="-1"')), /has the tabindex "-1" as served/);
  fails(retag('Usage, code', (t) => t.replace(/ data-scroll-frame="[^"]*"/, '')), /has no data-scroll-frame/);
  fails(retag('Usage, code', (t) => t.replace('role="group"', 'role="region"')), /has the role "region", expected "group"/);
  fails(retag('Usage, code', (t) => t.replace(/ data-lang-attrs="[^"]*"/, '')), /"Usage, code", is not written in en, fr/);
  fails(retag('Usage, code', (t) => t.replace('aria-label="Usage, code"', 'aria-label="Code"')), /"Code", does not say the title of its block/);
  fails(retag('Usage, table 2', (t) => t.replace('aria-label="Usage, table 2"', 'aria-label="Usage, table 1"')), /two frames of a block have the same name, "Usage, table 1"/);
  // A name left in English for the French reader.
  assert.match(framesCheck(pageInLanguage(served, 'fr').replace('aria-label="Utilisation, code"', 'aria-label="Usage, code"'), css, 'p').problems.join('\n'), /"Usage, code", does not say the title of its block in the reader's language/);
  // The CSS: a frame that no longer scrolls, a ring cut, or behind the band.
  fails(html, /a table of the block "Usage" has no frame that scrolls across at every width/, css.replace(/(\.manual-frame\{)overflow-x:auto/, '$1overflow-x:hidden'));
  fails(html, /the ring of the frame of a table of the block "Usage" is cut by an element around it \(<div>, overflow hidden\)/, `${css}.block-body{overflow:hidden}`);
  fails(html, /is cut by `\.table-wrap` \(clip-path: inset\(0\)\)/, `${css}.table-wrap{clip-path:inset(0)}`);
  fails(html, /would land behind the sheet's band stuck, reached backwards: its scroll-margin-top is "6px"/, css.replace(/\.file-sheets>\.block>\.block-body \[data-scroll-frame\]\{scroll-margin-top:calc[^}]*\}/, ''));
  fails(html, /would be cut at the bottom of what the reader sees: its scroll-margin-bottom is null/, css.replace('scroll-margin-bottom:6px', ''));
  // The script.
  assert.deepEqual(frameScriptProblems(served, [served], 'p'), []);
  assert.match(frameScriptProblems(served, ['var a = 1'], 'p').join('\n'), /no script of the page names data-scroll-frame/);
  assert.deepEqual(frameScriptProblems('<main></main>', [], 'p'), [], 'a page without a frame');
});

// 5 ------------------------------------------------------------------------------------------------
test('5. scripts/check-dist.mjs refuses, on a copy of dist/, a frame no keyboard reaches without JavaScript, a frame without a name, a cell where a word is cut, an empty link in a manual, a page without the script', { skip }, async () => {
  await assertRefused([
    {
      what: 'a block of code that is no stop',
      alter: (copy) => copy.edit('chimera/index.html', (t) => t.replace(/(<pre data-scroll-frame="code" role="group") tabindex="0"( aria-label="Usage, code")/, '$1$2')),
      said: ['dist/chimera/index.html: the frame of a block of code of the block "Usage" has the tabindex null as served, expected "0"'],
    },
    {
      what: 'a table without a name',
      alter: (copy) => copy.edit('gremlin/index.html', (t) => t.replaceAll(/ aria-label="File status, table" data-lang-attrs="[^"]*"/g, '')),
      said: ['dist/gremlin/index.html: the frame of a table of the block "File status" has no name (aria-label)'],
    },
    {
      what: 'a cell that breaks its words',
      alter: (copy) => copy.editCss(/\.manual-cell\{[^}]*overflow-wrap:normal/, (t) => t.replace(/(\.manual-cell\{[^}]*)overflow-wrap:normal/, '$1overflow-wrap:anywhere')),
      said: ['(<td.manual-cell>), in a cell of a table of the manual, may be cut inside a word (overflow-wrap: anywhere'],
    },
    {
      what: 'an empty link',
      alter: (copy) => copy.edit('basilisk/index.html', (t) => t.replace('Neither image above is shown', '<a href="https://example.org/basilisk/view"></a>Neither image above is shown')),
      said: ['dist/basilisk/index.html: the block "usage" of the manual holds an empty link, to "https://example.org/basilisk/view"'],
    },
    {
      what: 'a page without the script',
      alter: (copy) => copy.edit('mirage/index.html', (t) => t.replace(/<script type="module"[\s\S]*?<\/script>/g, '')),
      said: ['dist/mirage/index.html: no script of the page names data-scroll-frame'],
    },
  ]);
});
