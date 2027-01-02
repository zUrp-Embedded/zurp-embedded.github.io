// The tests of the product page in the matter of the mock-up « Bureau chaleureux » v11 (ticket #29):
// the pieces of the measurement slip — byte for byte the human's, served as textures —, the guard of
// the slip (scripts/lib/check-slip.mjs: its perforated strip, its sheet, its title, its bars; the
// geometry of its perforation, its joins covered and its perforations counted by tiers), the
// spread of the ink on a product page (scripts/lib/check-block.mjs, PRODUCT_INK), the two stamps of
// one size, and what the page's CSS must hold for its top, its table, its pills and a 320 px screen.
// Run with `npm test`; scripts/check-dist.mjs runs the same guards on the real dist/. Tests 8 and 9
// read the dist/ the build wrote (the `## Test` sequence of CLAUDE.md builds first): without dist/,
// they are skipped and say so.
//
// The page and the CSS below are written as Astro builds them (compressed HTML, scope attributes,
// minified CSS); the styles of the sources (src/) are read as well, so that a test fails when a
// source loses a rule.

import { test } from 'node:test';
import { problemsInEachLanguage } from '../scripts/lib/check-languages.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import { MAX_BITE, MAX_OVERLAP, PROTECTED_BAND, SCROLLBARS, SLIP_HEIGHT, SLIP_HEIGHTS, SLIP_PIECES, SLIP_SWEEP, SLIP_WIDTHS, STRIP_HEIGHTS, backgroundOf, brassClipProblems, lengthOf, pagePosterSizesProblems, perforationProblems, pinnedSlipCheck, pinnedSlipGeometry, slipBite, slipPageProblems, slipStyleProblems } from '../scripts/lib/check-slip.mjs';
import { PRODUCT_INK, PRODUCT_NO_INK, inkProblems } from '../scripts/lib/check-block.mjs';
import { cssRules } from '../scripts/lib/check-style.mjs';
import { SHELL_TEXTURES, texturePath, textureSource } from '../src/lib/shell-textures.mjs';
import { assertRefused } from './support/altered-dist.mjs';
import { sourceInPx } from './support/source-css.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
/** The <style> blocks of a source file of src/, its breakpoints in px. */
const styles = (file) => [...sourceInPx(file).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const PAGE_FILES = ['src/pages/[slug]/index.astro', 'src/components/v2/PerforatedStrip.astro', 'src/components/v2/MeasurementSlip.astro', 'src/components/v2/MeasurementsSection.astro', 'src/components/v2/FileStatusSection.astro'];
const SOURCE_CSS = ['src/layouts/V2Layout.astro', 'src/components/v2/Block.astro', ...PAGE_FILES].map(styles).join('\n');
const SLIP_CSS = ['src/components/v2/PerforatedStrip.astro', 'src/components/v2/MeasurementSlip.astro'].map(styles).join('\n');

/** The declarations of the rule `selector` (exactly, outside any at-rule) in `css`, as { property: value }, the last winning. */
const rule = (css, selector) =>
  Object.fromEntries(
    cssRules(css)
      .filter((r) => r.at.length === 0 && r.selectors.includes(selector))
      .flatMap((r) => r.declarations)
      .map((d) => [d.property, d.value]),
  );

// 1 ------------------------------------------------------------------------------------------------
test('1. the pieces of the slip: byte for byte the workshop\'s files (design/matiere/fiche/ of 2026-11-30), served as textures, opaque', async () => {
  // The sha256 of the pieces the human cut in the perforated panel, written here by hand: a piece
  // retouched, re-exported or swapped fails.
  const WORKSHOP = {
    'fiche-perfo-haut.png': 'be595b9b403cf76f53a89af4dfc6bbdd988eb562b9b20acb2847c34e62e8505d',
    'fiche-perfo-pas.png': '0ede6c340ebe0f5e0ec00087fce91572be21cc44a7ac34230574fc79d99b3a55',
    'fiche-perfo-bas.png': '8386f3bc2e52201f7d3e79e6563b7fbbcf4190a81ff0618f98e3f5510485f2d8',
    'fiche-titre.png': '0404128bc384442aaf337418fbe8612b74892ebda5c4e05796463bea064d64ce',
    'fiche-papier.png': 'e609a88689a873dc14bca8532d79bff7dc1127cb89264482c88666666c6b3cad',
    'fiche-barre-brune.png': '31cd3b790f8c2489640edce562dc9f209cf8620fc26c39fd84ee7c64cdd30024',
    'fiche-barre-orange.png': '7947ff6944dce9a6a3598d28a64d28033d40edc63205bf86dc2728b8cded3edf',
  };
  const dir = join(ROOT, 'src', 'assets', 'matiere', 'fiche');
  assert.deepEqual(readdirSync(dir).sort(), Object.keys(WORKSHOP).sort(), 'the seven pieces, nothing else');
  for (const [file, sha256] of Object.entries(WORKSHOP)) {
    assert.equal(createHash('sha256').update(readFileSync(join(dir, file))).digest('hex'), sha256, `src/assets/matiere/fiche/${file}`);
  }
  // Each one a texture of the matter, read in its folder, served at /texture/<id>.webp — the URL the CSS names.
  const pieces = SHELL_TEXTURES.filter((t) => t.dir === 'fiche');
  assert.deepEqual(pieces.map((t) => `${t.id}.png`).sort(), Object.keys(WORKSHOP).sort());
  for (const { id, tile } of pieces) {
    assert.equal(textureSource(id), `src/assets/matiere/fiche/${id}.png`);
    assert.equal(tile, false, `${id}: drawn once, not a tile`);
  }
  assert.deepEqual(Object.values(SLIP_PIECES).sort(), pieces.map((t) => `/${texturePath(t.id)}`).sort());
  // The panel's period: one perforation is 112 px high.
  assert.equal((await sharp(join(dir, 'fiche-perfo-pas.png')).metadata()).height, 112);
  // RGBA files, every pixel opaque: served without an alpha channel (src/pages/texture/[id].webp.ts).
  for (const file of Object.keys(WORKSHOP)) {
    const image = sharp(join(dir, file));
    const [meta, stats] = await Promise.all([image.metadata(), image.stats()]);
    assert.equal(meta.hasAlpha, true, file);
    assert.equal(stats.isOpaque, true, file);
  }
  // Under the weight ceiling of scripts/check-dist.mjs, even the PNG of the sheet.
  assert.ok(statSync(join(dir, 'fiche-papier.png')).size < 600 * 1024);
});

// 2 ------------------------------------------------------------------------------------------------
// The slip's pieces as the build writes them (minified, scoped): the strip on the manila, its two
// pieces on its ::after, its run of perforations, then the tiers that count them (TIERS, below).
const BASE =
  '.slip-wrap[data-astro-cid-s]{min-width:0;position:relative;padding:0 6px 6px 0}' +
  '.slip-wrap[data-astro-cid-s]:before{content:"";position:absolute;inset:6px 0 0 6px;background-color:var(--paper);background-image:url(/texture/fiche-papier.webp);background-position:50%;background-size:cover;border:1.5px solid var(--brown-light)}' +
  '.holes[data-astro-cid-s]{flex:none;width:40px;position:relative;container-type:size;background-color:var(--manila)}' +
  '.holes[data-astro-cid-s]:after{content:"";position:absolute;inset:0;background-image:url(/texture/fiche-perfo-haut.webp),url(/texture/fiche-perfo-bas.webp);background-position:top,bottom;background-size:100% auto;background-repeat:no-repeat}' +
  '.holes-run[data-astro-cid-s]{position:absolute;left:0;right:0;top:31px;bottom:31px;background-image:url(/texture/fiche-perfo-pas.webp);background-position:0 0;background-size:100% auto;background-repeat:no-repeat round}' +
  '.sheet[data-astro-cid-s]{flex:1;min-width:0;background-color:var(--paper);background-image:url(/texture/fiche-papier.webp);background-position:50%;background-size:cover}' +
  '.slip-title[data-astro-cid-s]{padding:7px 16px;background-color:var(--orange);background-image:url(/texture/fiche-titre.webp);background-position:50%;background-size:100% 100%}' +
  '.fill[data-astro-cid-s]{display:block;height:14px;background-position:50%;background-size:100% 100%}' +
  '.fill-reference[data-astro-cid-s]{background-color:var(--brown);background-image:url(/texture/fiche-barre-brune.webp)}' +
  '.fill-product[data-astro-cid-s]{background-color:var(--orange);background-image:url(/texture/fiche-barre-orange.webp)}';
// One tier per number n of perforations, from the strip's height where n is the nearest whole number
// (62 px of joins, a perforation 112 × 40 / 166 px), and the last one back to `round`.
const STEP = (112 * 40) / 166;
const tier = (n) => `@container (min-height:${(62 + STEP * (n - 0.5)).toFixed(2)}px){.holes-run[data-astro-cid-s]{background-size:100% calc(100% / ${n});background-repeat:no-repeat repeat}}`;
const TIERS = [...Array.from({ length: 80 }, (_, i) => tier(i + 1)), `@container (min-height:${(62 + STEP * 80.5).toFixed(2)}px){.holes-run[data-astro-cid-s]{background-size:100% auto;background-repeat:no-repeat round}}`].join('');
const CSS = BASE + TIERS;
const slipCss = (css) => slipStyleProblems(css, 'p').join('\n');
/** The fixture with `from`, written once in its rules outside the tiers, replaced by `to`. */
const without = (from, to = '') => {
  assert.equal(BASE.split(from).length, 2, `once in the fixture: ${from}`);
  return BASE.replace(from, to) + TIERS;
};

// The strip of main before ticket #35: its two pieces on .holes, its run on .holes::before from 32 px
// to 32 px, `round` alone.
const MAIN_STRIP_RULES =
  '.holes[data-astro-cid-s]{flex:none;width:40px;position:relative;background-color:var(--manila);background-image:url(/texture/fiche-perfo-haut.webp),url(/texture/fiche-perfo-bas.webp);background-position:top,bottom;background-size:100% auto;background-repeat:no-repeat}' +
  '.holes[data-astro-cid-s]:before{content:"";position:absolute;left:0;right:0;top:32px;bottom:32px;background-image:url(/texture/fiche-perfo-pas.webp);background-position:0 0;background-size:100% auto;background-repeat:no-repeat round}';
const MAIN_STRIP = BASE.replace(/\.holes\[data-astro-cid-s\]\{[^}]*\}\.holes\[data-astro-cid-s\]:after\{[^}]*\}\.holes-run\[data-astro-cid-s\]\{[^}]*\}/, MAIN_STRIP_RULES);

test('2. the perforated strip: its top and bottom pieces on the manila, the perforation repeated round down and never across; a strip without one of its pieces, or a perforation repeated otherwise, fails', () => {
  assert.equal(slipCss(CSS), '');
  assert.equal(slipCss(SLIP_CSS), '', 'the styles of src/ as written');
  // The shorthands the minifier may write pass as well.
  assert.equal(slipCss(without('background-image:url(/texture/fiche-perfo-pas.webp);background-position:0 0;background-size:100% auto;background-repeat:no-repeat round', 'background:url(/texture/fiche-perfo-pas.webp) 0 0/100% auto no-repeat round')), '');
  assert.equal(slipCss(without('background-image:url(/texture/fiche-perfo-haut.webp),url(/texture/fiche-perfo-bas.webp);background-position:top,bottom;background-size:100% auto;background-repeat:no-repeat', 'background:url(/texture/fiche-perfo-haut.webp) top/100% auto no-repeat,url(/texture/fiche-perfo-bas.webp) bottom/100% auto no-repeat')), '');
  assert.deepEqual(backgroundOf([{ property: 'background', value: 'url(/a.webp) 0 0/100% auto no-repeat round' }]).layers, [{ image: 'url(/a.webp)', repeat: ['no-repeat', 'round'], size: '100% auto', position: '0 0' }]);
  // The strip of main before ticket #35 — its pieces on .holes, its run on .holes::before — is still a strip of its three pieces.
  assert.equal(slipCss(MAIN_STRIP), '');
  // A strip without one of its three pieces.
  assert.match(slipCss(without('url(/texture/fiche-perfo-haut.webp),')), /the perforated strip \(`\.holes`, or its ::after\) has no top piece \/texture\/fiche-perfo-haut\.webp: a strip is its three pieces/);
  assert.match(slipCss(without(',url(/texture/fiche-perfo-bas.webp)')), /has no bottom piece \/texture\/fiche-perfo-bas\.webp/);
  assert.match(slipCss(without('background-image:url(/texture/fiche-perfo-pas.webp);')), /\(`\.holes-run`, or `\.holes::before`\) has no perforation \/texture\/fiche-perfo-pas\.webp/);
  assert.match(slipCss(CSS + '.holes-run[data-astro-cid-s]{background:none}'), /has no perforation/, 'a later rule wins');
  assert.match(slipCss(without('background-color:var(--manila)', 'background-color:var(--paper)')), /lies on "#f4ecd8", expected the manila #e3c98f/);
  // The perforation repeated otherwise down: cut (repeat), spaced, alone; or across.
  assert.match(slipCss(without('no-repeat round', 'no-repeat repeat')), /the perforation \(`\.holes-run`\) is repeated down `repeat`, expected `round`: a whole number of perforations, never one cut/);
  assert.match(slipCss(without('no-repeat round', 'repeat-y')), /repeated down `repeat`, expected `round`/);
  assert.match(slipCss(without('no-repeat round', 'no-repeat space')), /repeated down `space`/);
  assert.match(slipCss(without('no-repeat round', 'no-repeat')), /repeated down `no-repeat`/);
  assert.match(slipCss(without(';background-repeat:no-repeat round', '')), /repeated down `repeat`/, 'the default repeat cuts the last one');
  assert.match(slipCss(without('no-repeat round', 'round')), /repeated across `round`, expected `no-repeat`/);
});

test('3. the sheet on its paper piece, the title on its piece stretched, the bars on theirs, the shadow sheet edged --brown-light; each without its piece fails', () => {
  assert.match(slipCss(without('background-image:url(/texture/fiche-papier.webp);background-position:50%;background-size:cover}.slip-title', 'background-position:50%;background-size:cover}.slip-title')), /the slip's sheet \(`\.sheet`\) has no piece \/texture\/fiche-papier\.webp/);
  assert.match(slipCss(CSS + '.sheet[data-astro-cid-s]{background:var(--paper)}'), /the slip's sheet \(`\.sheet`\) has no piece/, 'a shorthand resets the piece');
  assert.match(slipCss(without('flex:1;min-width:0;background-color:var(--paper)', 'flex:1;min-width:0;background-color:var(--cream)')), /lies on "#efe6d0", expected the paper/);
  assert.match(slipCss(without('background-image:url(/texture/fiche-titre.webp);')), /the slip's title \(`\.slip-title`\) has no piece \/texture\/fiche-titre\.webp/);
  assert.match(slipCss(without('url(/texture/fiche-titre.webp);background-position:50%;background-size:100% 100%', 'url(/texture/fiche-titre.webp);background-position:50%;background-size:cover')), /the slip's title piece \(`\.slip-title`\) is sized "cover", expected stretched to the title, 100% 100%/);
  assert.match(slipCss(without('background-image:url(/texture/fiche-barre-brune.webp)', 'background-image:none')), /the bar `\.fill-reference` has no piece \/texture\/fiche-barre-brune\.webp/);
  assert.match(slipCss(without('url(/texture/fiche-barre-orange.webp)', 'url(/texture/fiche-barre-brune.webp)')), /the bar `\.fill-product` has no piece \/texture\/fiche-barre-orange\.webp/);
  assert.match(slipCss(without('height:14px;background-position:50%;background-size:100% 100%', 'height:14px;background-position:50%')), /the bar `\.fill-reference` is sized "auto", expected stretched/);
  assert.match(slipCss(without('background-image:url(/texture/fiche-papier.webp);background-position:50%;background-size:cover;border')), /the shadow sheet \(`\.slip-wrap::before`\) has no piece/);
  assert.match(slipCss(without('border:1.5px solid var(--brown-light)', 'border:1.5px solid var(--brown)')), /the shadow sheet \(`\.slip-wrap::before`\) is edged "1\.5px solid var\(--brown\)", expected --brown-light/);
});

// 3b -----------------------------------------------------------------------------------------------
// The pieces of the strip, their sizes (src/assets/matiere/fiche/, test 1 reads them).
const PIECES = { top: { width: 166, height: 133 }, step: { width: 166, height: 112 }, bottom: { width: 166, height: 132 } };
const perfo = (css) => perforationProblems(css, 'p', PIECES).join('\n');

test('3b. the perforation\'s geometry (ticket #35): both joins covered, by at most 4 px; the perforations counted by tiers, each the whole number nearest to the run, from 200 px to 1500 px at least, closed by `round`; the CSS of main before ticket #35 fails', async () => {
  // The pieces' sizes, read in their files.
  for (const [name, id] of [['top', 'fiche-perfo-haut'], ['step', 'fiche-perfo-pas'], ['bottom', 'fiche-perfo-bas']]) {
    const { width, height } = await sharp(join(ROOT, 'src', 'assets', 'matiere', 'fiche', `${id}.png`)).metadata();
    assert.deepEqual({ width, height }, PIECES[name], id);
  }
  assert.equal(perfo(CSS), '');
  assert.equal(perfo(SLIP_CSS), '', 'the styles of src/ as written');
  assert.equal(MAX_OVERLAP, 4);
  assert.deepEqual(STRIP_HEIGHTS, [200, 1500]);
  // main before ticket #35: the bottom piece (132 × 40 / 166 = 31.81 px) stopped 0.19 px over a run
  // ending 32 px from the bottom — the light seam of the linbench audit —, and `round` counted alone.
  const before = perfo(MAIN_STRIP);
  assert.match(before, /the bottom piece of the strip \(31\.81 px high at 40 px wide\) stops 0\.19 px short of the run's end \(`\.holes::before` bottom: 32px\): a gap where the manila shows/);
  assert.doesNotMatch(before, /the top piece of the strip .* stops/, 'the top piece (32.05 px) covered its join by 0.05 px');
  assert.match(before, /not a size container/);
  assert.match(before, /has no tier \(@container\): its number is left to `round`, which WebKit does not round/);
  // The joins: a gap, or a cover cutting a hole.
  assert.match(perfo(without('top:31px', 'top:33px')), /the top piece of the strip \(32\.05 px high at 40 px wide\) stops 0\.95 px short of the run's start/);
  assert.match(perfo(without('bottom:31px', 'bottom:26px')), /the bottom piece of the strip \(31\.81 px high\) covers 5\.81 px of the run .* more than 4 px: it cuts a hole/);
  assert.match(perfo(without('background-size:100% auto;background-repeat:no-repeat}', 'background-size:100% 30px;background-repeat:no-repeat}')), /the top piece of the strip \(30\.00 px high at 40 px wide\) stops 1\.00 px short[\s\S]*the bottom piece .* stops 1\.00 px short/);
  assert.match(perfo(without('background-position:top,bottom', 'background-position:top,top')), /the bottom piece of the strip \(`\.holes::after`\) lies at "top", expected at the bottom/);
  assert.equal(perfo(without('top:31px;bottom:31px', 'inset:31px 0')), '', 'the run written with inset');
  assert.equal(perfo(without('background-position:top,bottom', 'background-position:50% 0,50% 100%')), '', 'the positions in percentages');
  // The tiers as a minifier may write them: `height>=`, the fraction folded, `repeat-y`.
  const minified = TIERS.replace(/min-height:/g, 'height>=').replace(/calc\(100% \/ (\d+)\)/g, (m, n) => `${+(100 / n).toFixed(4)}%`).replace(/no-repeat repeat\}/g, 'repeat-y}').replace('background-size:100% auto;', 'background-size:100%;');
  assert.match(minified, /background-size:100%;background-repeat:no-repeat round\}\}$/, 'the fallback tier, its `auto` dropped');
  assert.equal(perfo(BASE + minified), '');
  // A tier that is not a whole number, that repeats otherwise, that starts too early; a missing tier;
  // the ladder not closed, stopping short, or out of order; no container.
  assert.match(perfo(CSS.replace('calc(100% / 7)', 'calc(100% / 6.5)')), /sizes the perforation to 15\.3846 % of the run: not a whole number of perforations \(6\.500\), one is cut/);
  assert.match(perfo(CSS.replace(/(calc\(100% \/ 7\);background-repeat:)no-repeat repeat/, '$1no-repeat space')), /repeats the perforation "no-repeat space", expected no-repeat repeat/);
  assert.match(perfo(CSS.replace(tier(10), tier(10).replace(/min-height:[\d.]+px/, 'min-height:300px'))), /the tier of 10 perforation\(s\) \(@container \(min-height:300px\)\) starts at 300 px, where 9 are nearer/);
  assert.match(perfo(CSS.replace(tier(10), '')), /the tier of 9 perforation\(s\) .* holds up to 345\.37 px, where 10 are nearer: a perforation stretched to 31\.49 px/);
  assert.match(perfo(BASE + TIERS.replace(/@container \(min-height:2234\.53px\)\{[^}]*\}\}$/, '')), /the last tier of the perforation .* 80 of them\) holds every taller strip/);
  assert.match(perfo(BASE + Array.from({ length: 40 }, (_, i) => tier(i + 1)).join('') + `@container (min-height:${(62 + STEP * 40.5).toFixed(2)}px){.holes-run[data-astro-cid-s]{background-size:100% auto;background-repeat:no-repeat round}}`), /the tiers of the perforation stop at 1155\.0\d px: a strip up to 1500 px is left to `round`/);
  assert.match(perfo(BASE + Array.from({ length: 70 }, (_, i) => tier(i + 10)).join('') + `@container (min-height:3000px){.holes-run[data-astro-cid-s]{background-size:100% auto;background-repeat:no-repeat round}}`), /the tiers of the perforation start at 318\.\d+ px: a strip from 200 px is left to `round`/);
  assert.match(perfo(BASE + tier(2) + tier(1) + TIERS), /not in increasing order/);
  assert.match(perfo(without('container-type:size;')), /the perforated strip \(`\.holes`\) is not a size container/);
});

// 3c -----------------------------------------------------------------------------------------------
// The slip clipped onto the poster (tickets #73 and #105): the CSS the page is written with — its
// layout's and its own — laid out by scripts/lib/check-slip.mjs (pinnedSlipGeometry) and checked
// (pinnedSlipCheck).
const TOP_CSS = `${styles('src/layouts/V2Layout.astro')}\n${styles('src/pages/[slug]/index.astro')}`;
const SIDE_MARGIN = 'margin-left: -8px;';
const STACKED_MARGIN = 'margin: 8px 0 0;';
/** The poster's frame of before ticket #105 (src/pages/[slug]/index.astro at 6e6a357): 14 px around the poster. */
const FRAME = '\n.mount { padding: 14px; }';
/** The top's CSS of the base of ticket #105 (6e6a357): the slip pulled 22 px, stacked 6 px, over the frame. */
const FRAMED_TOP = `${TOP_CSS.replace(SIDE_MARGIN, 'margin-left: -22px;').replace(STACKED_MARGIN, 'margin: -6px 0 0;')}${FRAME}`;
/** The top's CSS of the base of ticket #73 (9a03738): the slip pulled 46 px, stacked 30 px, over the frame. */
const BASE_SIDE = FRAMED_TOP.replace('margin-left: -22px;', 'margin-left: -46px;');
const BASE_STACKED = FRAMED_TOP.replace('margin: -6px 0 0;', 'margin: -30px 0 0;');
const BASE_TOP = BASE_SIDE.replace('margin: -6px 0 0;', 'margin: -30px 0 0;');
const pinned = (css, options) => pinnedSlipCheck(css, 'p', options).problems.join('\n');
/** How far the slip, tilted, lies inside the image: its body from the right edge side by side, its clip from the bottom edge stacked. */
const bitten = (g) => (g.layout === 'side' ? g.image.x1 - Math.min(...g.body.map((p) => p[0])) : g.image.y1 - Math.min(...g.clip.map((p) => p[1])));

test('3c. the slip on the poster (tickets #73 and #105): at every width, side by side and stacked, the slip and its clip, tilted, stay out of the drawing\'s protected zone, touch the bare poster, and bite it no deeper than over its frame of before; the CSS of the base 9a03738 fails at 860 and 390 px, a slip off the poster, a slip biting deeper, the frame put back fail', () => {
  // The protected band is the provisional posters' inner border, 44 of 1200 px.
  const drawing = readFileSync(join(ROOT, 'src', 'lib', 'placeholder-posters.mjs'), 'utf8');
  const [inner, side] = [drawing.match(/^const IN = (\d+);/m)?.[1], drawing.match(/^export const PLACEHOLDER_SIZE = (\d+);/m)?.[1]];
  assert.equal(PROTECTED_BAND, Number(inner) / Number(side), 'IN / PLACEHOLDER_SIZE');
  assert.deepEqual(SLIP_WIDTHS, [320, 390, 600, 859, 860, 900, 960, 1011, 1280]);
  assert.deepEqual([SLIP_HEIGHT, SLIP_HEIGHTS, SLIP_SWEEP, SCROLLBARS], [490, [200, 900], [320, 1300], [0, 17]]);
  assert.deepEqual(MAX_BITE, { side: 8, stacked: 6 });
  // The lengths the CSS writes.
  assert.equal(lengthOf('max(16px, env(safe-area-inset-right, 0px))'), 16);
  assert.equal(lengthOf('min(400px,calc(100% - 16px))', { basis: 358 }), 342);
  assert.equal(lengthOf('min(620px, 100%)', { basis: 829 }), 620);
  assert.equal(lengthOf('-22px'), -22);
  assert.equal(lengthOf('calc(100%-16px)', { basis: 100 }), null, 'a minus without spaces is no subtraction');
  assert.equal(lengthOf('var(--x)'), null);

  // The page as written: every width, every height, no problem.
  const check = pinnedSlipCheck(TOP_CSS, 'p');
  assert.equal(check.problems.join('\n'), '');
  assert.deepEqual([...check.layouts].sort(), ['side', 'stacked']);
  assert.ok(check.gap >= 3, `the slip stays ${check.gap.toFixed(2)} px from the protected zone`);
  assert.equal(check.depth, 8, 'side by side, 8 px into the image before the tilt');
  for (const width of SLIP_WIDTHS) {
    const g = pinnedSlipGeometry(TOP_CSS, width);
    const bite = slipBite(g);
    assert.equal(g.layout, width < 860 ? 'stacked' : 'side', `${width} px`);
    assert.deepEqual(bite.entering, [], `${width} px`);
    assert.ok(bite.onImage > 0, `${width} px: the slip touches the poster`);
    assert.equal(Math.round(bite.depth * 1000) / 1000, width < 860 ? 6 : 8, `${width} px: its bite before the tilt`);
    // The poster bare: its place is the image.
    assert.deepEqual([g.place.x0, g.place.y0, g.place.x1, g.place.y1], [g.image.x0, g.image.y0, g.image.x1, g.image.y1], `${width} px: no frame`);
    assert.equal(g.tilt, width < 860 ? 1.2 : 1.4, `${width} px`);
    assert.ok(g.clipTop < 0, `${width} px: the clip at the slip's top`);
    // No more than before ticket #105: the slip, tilted, as deep into the image as over the frame.
    const before = pinnedSlipGeometry(FRAMED_TOP, width);
    assert.equal(before.layout, g.layout, `${width} px`);
    assert.equal(slipBite(before).depth, bite.depth, `${width} px: the same bite before the tilt`);
    assert.ok(Math.abs(bitten(g) - bitten(before)) < 0.5, `${width} px: tilted, ${bitten(g).toFixed(2)} px into the image, ${bitten(before).toFixed(2)} over the frame`);
  }
  // The poster's sizes: the column 16 px in on each side, the poster as wide as its place.
  assert.deepEqual([320, 390, 860, 1011, 1280].map((w) => pinnedSlipGeometry(TOP_CSS, w).poster), [288, 358, 468, 619, 620]);
  assert.deepEqual([320, 390, 860, 1011, 1280].map((w) => pinnedSlipGeometry(FRAMED_TOP, w).poster), [260, 330, 440, 591, 592], 'in the frame of before');
  // Side by side, the slip tilted 14 px into the image at its deepest; stacked, its clip 6.
  assert.equal(Math.round(bitten(pinnedSlipGeometry(TOP_CSS, 860))), 14);
  assert.equal(Math.round(bitten(pinnedSlipGeometry(TOP_CSS, 320))), 6);

  // The base of ticket #73: the bite the linbench audit of 1e858a3 measured — at 860 px the slip 32 px
  // into the image, about 38 with its tilt; stacked at 390 px, 16 px over the image's bottom, 19 to 20 with its tilt.
  const side860 = pinnedSlipGeometry(BASE_TOP, 860);
  assert.equal(Math.round(side860.image.x1 - Math.min(...side860.body.map((p) => p[0]))), 38);
  const stacked390 = pinnedSlipGeometry(BASE_TOP, 390);
  assert.equal(Math.round(stacked390.image.y1 - Math.min(...stacked390.body.map((p) => p[1]))), 20);
  const base = pinned(BASE_TOP);
  assert.match(base, /at 860 px, side by side, the poster 440 px, the slip 490 px high: the slip enters the poster's protected zone \(the drawing's text lies there\) over 20\.9 × [\d.]+ px, where it may cover a band of 16\.1 px/);
  assert.match(base, /at 390 px, stacked, the poster 330 px, the slip 490 px high: the slip enters the poster's protected zone/);
  assert.match(base, /at 390 px, stacked, .*: its clip enters the poster's protected zone/);
  assert.match(base, /at 320 px, stacked/);
  assert.match(base, /at 1280 px, side by side/);
  // Each margin of the base fails its own layout only.
  assert.match(pinned(BASE_SIDE), /at 860 px, side by side/);
  assert.doesNotMatch(pinned(BASE_SIDE), /stacked/);
  assert.match(pinned(BASE_STACKED), /at 390 px, stacked/);
  assert.doesNotMatch(pinned(BASE_STACKED), /side by side/);

  // The clip is the slip's: its body clear of the zone, its clip over the drawing's last row fails.
  const clipOnly = pinned(TOP_CSS.replace(STACKED_MARGIN, 'margin: -2px 0 0;'));
  assert.match(clipOnly, /at 390 px, stacked, .*: its clip enters the poster's protected zone/);
  assert.doesNotMatch(clipOnly, /at 390 px, stacked, [^\n]*: the slip enters/);
  // Clipped on: a slip that no longer touches the poster, side by side or stacked, fails.
  assert.match(pinned(TOP_CSS.replace(SIDE_MARGIN, 'margin-left: 10px;')), /at 860 px, side by side, .*: the slip — its body and its clip — touches none of the poster's image: it is no longer clipped on/);
  assert.match(pinned(TOP_CSS.replace(STACKED_MARGIN, 'margin: 30px 0 0;')), /at 390 px, stacked, .*: the slip — its body and its clip — touches none of the poster's image/);
  // The frame put back around the poster (the base of ticket #105, without its margins): the slip no longer reaches the image.
  const framed = pinned(`${TOP_CSS}${FRAME}`);
  assert.match(framed, /at 860 px, side by side, the poster 440 px, [^\n]*: the slip — its body and its clip — touches none of the poster's image/);
  assert.match(framed, /at 320 px, stacked, the poster 260 px, [^\n]*: the slip — its body and its clip — touches none of the poster's image/);
  // No deeper than before: 2 px more side by side, 2 px more stacked, each out of the protected zone, fails on its own.
  const deeperSide = pinned(TOP_CSS.replace(SIDE_MARGIN, 'margin-left: -10px;'));
  assert.match(deeperSide, /at 860 px, side by side, [^\n]*: the slip lies deeper inside the poster's image than before its frame left \(before its tilt, 8 px at most side by side\): 10 px/);
  assert.doesNotMatch(deeperSide, /enters|stacked/);
  const deeperStacked = pinned(TOP_CSS.replace(STACKED_MARGIN, 'margin: 6px 0 0;'));
  assert.match(deeperStacked, /at 320 px, stacked, [^\n]*: the slip lies deeper inside the poster's image than before its frame left \(before its tilt, 6 px at most stacked\): 8 px/);
  assert.doesNotMatch(deeperStacked, /enters|side by side/);
  // A straight slip, a clip not at the top fail.
  assert.match(pinned(TOP_CSS.replace('transform: rotate(1.4deg);', 'transform: none;')), /at 1280 px, side by side, .*: the slip is not tilted/);
  assert.match(pinned(TOP_CSS.replace('top: -14px;', 'top: 0;')), /its clip is not at its top/);
  // The sweep: a width between those named fails as well (the slip pulled 30 px from 870 to 890 px only).
  const narrow = pinned(`${TOP_CSS}\n@media (min-width: 870px) and (max-width: 890px) { .pinned-slip { margin-left: -30px; } }`);
  assert.match(narrow, /^p: at 870–890 px, at one height of the slip at least: the slip enters the poster's protected zone/m);
  assert.match(narrow, /^p: at 870–890 px, at one height of the slip at least: the slip lies deeper inside the poster's image/m);
  assert.doesNotMatch(narrow, /at (860|900) px/);
  // What the geometry cannot read is a problem, never a guess.
  assert.match(pinned(TOP_CSS.replace('width: min(400px, calc(100% - 16px));', '')), /cannot be laid out from the CSS: the slip's width or margins/);
  assert.match(pinned(TOP_CSS.replace('transform: rotate(1.4deg);', 'transform: rotate(1.4deg) translateX(4px);')), /cannot be laid out from the CSS: the slip's transform/);
  // The page's scope: another page's rule of the same class does not reach it.
  const other = `${TOP_CSS}\n.pinned-slip[data-astro-cid-q]{margin-left:-46px}`;
  assert.equal(pinned(other, { scope: 'data-astro-cid-p' }), '');
  assert.match(pinned(other, { scope: 'data-astro-cid-q' }), /at 860 px, side by side, .*: the slip enters/);
});

test('3d. the poster on top of a product page announced at its width (ticket #246): the `sizes` of the page, with the slip and without it, pass at every window from 320 to 1920 px; the one of before, which said 620 px beside the slip, one going over at 860 px included, one too small, none: each fails', () => {
  const page = sourceInPx('src/pages/[slug]/index.astro');
  const [, beside, alone] = page.match(/\ssizes=\{page\.slip \? "([^"]+)" : '([^']+)'\}/);
  const poster = (sizes, slip, css = TOP_CSS) => pagePosterSizesProblems(`<div data-page-board><img srcset="/x.webp 480w" data-poster="own"${sizes === null ? '' : ` sizes="${sizes}"`}>${slip ? '<div data-slip-pinned></div>' : ''}</div>`, css, 'p').join('\n');
  assert.equal(poster(beside, true), '');
  assert.equal(poster(alone, false), '');
  assert.equal(pagePosterSizesProblems('<img data-poster="placeholder">', TOP_CSS, 'p').length, 0, 'a provisional poster, one file');
  // Before: 620 px from 861 px, for a poster of 469 px beside the slip; without a slip it was right.
  const before = '(max-width: 860px) min(calc(100vw - 32px), 620px), 620px';
  assert.match(poster(before, true), /^p: the poster on top of the page is announced \(sizes="[^"]*"\) 620\.0 px wide at a window of 860 px, for a place of 468\.0 px: more than 15 % over — and so at 72 widths, up to 931 px$/);
  assert.equal(poster(before, false), '');
  // The two taken one for the other; too small; none.
  assert.match(poster(alone, true), /for a place of 468\.0 px: more than 15 % over/);
  assert.match(poster(beside, false), /468\.0 px wide at a window of 860 px, for a place of 620\.0 px: they would show blurred/);
  assert.match(poster(beside.replace('859px', '900px'), true), /at a window of 860 px, for a place of 468\.0 px: more than 15 % over — and so at 41 widths, up to 900 px/);
  assert.match(poster(null, true), /at no length that can be read at a window of 320 px/);
  // The CSS changed, the `sizes` not; a CSS it cannot read.
  assert.match(poster(beside, true, TOP_CSS.replace('minmax(0, 620px) minmax(0, 360px)', 'minmax(0, 620px) minmax(0, 300px)')), /for a place of 5\d\d\.0 px: they would show blurred/);
  assert.match(poster(beside, true, TOP_CSS.replace('aspect-ratio: 1 / 1;', '')), /cannot be measured from the CSS: the poster's aspect-ratio/);
});

// 4 ------------------------------------------------------------------------------------------------
const SLIP_PAGE =
  '<main class="file"><div class="slip-wrap" data-astro-cid-s data-slip-wrap><aside class="slip" aria-label="MEASUREMENT SLIP" data-astro-cid-s data-slip>' +
  '<div class="holes" aria-hidden="true" data-astro-cid-s data-slip-strip></div><div class="sheet" data-astro-cid-s data-slip-sheet>' +
  '<p class="slip-title" data-astro-cid-s data-slip-title>MEASUREMENT SLIP</p><div class="slip-sec"><p class="slip-figure" data-slip-figure>×2.5</p></div></div></aside></div></main>';
const slipPage = (html) => slipPageProblems(html, 'p').join('\n');

test('4. the slip on the page: in its wrap, its perforated strip — hidden from a screen reader — left of its sheet, its title first on the sheet', () => {
  assert.equal(slipPage(SLIP_PAGE), '');
  assert.equal(slipPage('<main class="file"></main>'), '', 'a page without a slip has nothing to say');
  assert.match(slipPage(SLIP_PAGE.replace(/<div class="holes"[^>]*><\/div>/, '')), /0 perforated strip\(s\) \[data-slip-strip\], expected 1/);
  assert.match(slipPage(SLIP_PAGE.replace(' aria-hidden="true" data-astro-cid-s data-slip-strip', ' data-astro-cid-s data-slip-strip')), /the perforated strip is not hidden from a screen reader/);
  assert.match(slipPage(SLIP_PAGE.replace(/(<div class="holes"[^>]*><\/div>)(<div class="sheet"[^>]*>)([\s\S]*?<\/div><\/div>)(<\/aside>)/, '$2$3$1$4')), /the perforated strip is not on the left of the sheet/);
  assert.match(slipPage(SLIP_PAGE.replace(' data-slip-sheet', '')), /0 sheet\(s\) \[data-slip-sheet\], expected 1/);
  assert.match(slipPage(SLIP_PAGE.replace(' data-slip-title', '')), /the slip's title \[data-slip-title\] is not the first thing on its sheet \(0 title\(s\)\)/);
  assert.match(slipPage(SLIP_PAGE.replace(' data-slip-wrap', '')), /the slip is not in its wrap \[data-slip-wrap\]/);
});

// 5 ------------------------------------------------------------------------------------------------
const ink = (css) => inkProblems(css, 'p', { ink: PRODUCT_INK, none: PRODUCT_NO_INK }).join('\n');

test('5. the spread of the ink on a product page, at the human\'s dosage: the bands\' titles 0.5 px, the name, the slip\'s figure and the stamp\'s word 0.45 px, the labels, licences and references 0.25 px, the body and the values none', () => {
  assert.deepEqual(
    Object.entries(PRODUCT_INK).filter(([, r]) => r === 0.5).map(([s]) => s),
    ['.block-title', '.block-n', '.slip-title'],
  );
  assert.deepEqual(
    Object.entries(PRODUCT_INK).filter(([, r]) => r === 0.45).map(([s]) => s),
    ['.product-name', '.slip-figure', '.stamp-title'],
  );
  assert.deepEqual(
    Object.entries(PRODUCT_INK).filter(([, r]) => r === 0.25).map(([s]) => s),
    ['.cartouche-label', '.install-label', '.licence', '.slip-line', '.rule-label', '.field-label', '.valid', '.block-ref', '.block-ref-name', '.block-ref-link'],
    'the product\'s name in the reference (ticket #109), the repository link in it (ticket #115): the reference\'s ink',
  );
  assert.equal(ink(SOURCE_CSS), '', 'the styles of src/ as written');
  // Each dose, removed or changed, in the sources.
  const swap = (from, to) => {
    assert.ok(SOURCE_CSS.includes(from), from);
    return SOURCE_CSS.replace(from, to);
  };
  assert.match(ink(swap('line-height: 1;\n    overflow-wrap: anywhere;\n    text-shadow: 0 0 0.45px currentColor;', 'line-height: 1;\n    overflow-wrap: anywhere;')), /`\.product-name` spreads its ink not at all/);
  assert.match(ink(SOURCE_CSS + '.stamp-title[data-astro-cid-m]{text-shadow:0 0 .5px}'), /`\.stamp-title` spreads its ink 0\.5px .* expected a layer 0 0 0\.45px/);
  assert.match(ink(SOURCE_CSS + '.block-n[data-astro-cid-b]{text-shadow:1px 1px 0 var(--ink)}'), /`\.block-n` spreads its ink not at all/);
  assert.match(ink(SOURCE_CSS + '.cartouche-label{text-shadow:none}'), /`\.cartouche-label` spreads its ink not at all/);
  assert.match(ink(SOURCE_CSS + '.licence[data-astro-cid-p]{text-shadow:0 0 .45px currentColor}'), /`\.licence` spreads its ink 0\.45px/);
  // The body and the values: none, whatever the media query.
  assert.match(ink(SOURCE_CSS + '.tagline[data-astro-cid-p]{text-shadow:0 0 .25px}'), /`\.tagline` spreads the ink of running text/);
  assert.match(ink(SOURCE_CSS + '@media (max-width:640px){td.num[data-astro-cid-m]{text-shadow:0 0 .25px currentColor}}'), /`td\.num` spreads the ink of running text/);
  assert.match(ink(SOURCE_CSS + '.stamp-line[data-astro-cid-m]{text-shadow:0 0 .45px currentColor}'), /`\.stamp-line` spreads the ink/);
});

// 6 ------------------------------------------------------------------------------------------------
test('6. the two stamps: SPECIMEN is MEASURED\'s size, rule and tilt, in --brown-light, without a line under its word', () => {
  const css = styles('src/components/v2/MeasurementsSection.astro');
  const measured = rule(css, '.measured-stamp');
  const specimen = rule(css, '.specimen-stamp');
  assert.equal(measured.transform, 'rotate(-6deg)');
  assert.equal(measured.color, 'var(--vermilion)', 'MEASURED stays what it is (ticket #24)');
  assert.equal(specimen.color, 'var(--brown-light)');
  assert.equal(specimen.border, '3px double var(--brown-light)');
  const shape = (r) => ({ ...r, color: undefined, border: r.border.replace(/var\(--[\w-]+\)/, 'C') });
  assert.deepEqual(shape(specimen), shape(measured), 'the same stamp but its colour');
  // The word of each, the same class: one size.
  const source = readFileSync(join(ROOT, 'src/components/v2/MeasurementsSection.astro'), 'utf8');
  assert.match(source, /<div class="specimen-stamp" data-specimen>\s*<span class="stamp-title">\{section\.specimen\.word\}<\/span>\s*<\/div>/, 'the word alone');
  assert.match(source, /<div class="measured-stamp" data-stamp>\s*<span class="stamp-title">\{section\.stamp\.title\}<\/span>\s*<span class="stamp-line" data-stamp-line>/);
  assert.doesNotMatch(source, /\billustrative\b[^\n]*data-illustrative|data-illustrative/, 'no band of the notice in the section');
});

// 7 ------------------------------------------------------------------------------------------------
test('7. the page\'s CSS: the top (cartouche, name, licences, install, tabs), the table, the pills as the mock-up draws them, in tokens; nothing wider than a 320 px screen outside a frame that scrolls', () => {
  const page = styles('src/pages/[slug]/index.astro');
  const sect = styles('src/components/v2/MeasurementsSection.astro');
  const files = styles('src/components/v2/FileStatusSection.astro');
  // The cartouche: a cream label in Archivo 800 13 px on the rusty brown; its value in mono 600 14 px.
  const label = rule(page, '.cartouche-label');
  assert.deepEqual([label.color, label['font-family'], label['font-weight'], label['font-size']], ['var(--cream)', 'var(--font-display)', '800', '13px']);
  assert.equal(rule(page, '.cartouche-label::before')['background-image'], 'url(/texture/brun-rouille.webp)');
  const value = rule(page, '.cartouche-value');
  assert.deepEqual([value['font-family'], value['font-weight'], value['font-size']], ['var(--font-mono)', '600', '14px']);
  // The name: Archivo 900 at 125 %, 40 to 72 px; the licences in mono, --ink-soft.
  const name = rule(page, '.product-name');
  assert.deepEqual([name['font-family'], name['font-stretch'], name['font-weight'], name['font-size']], ['var(--font-display)', '125%', '900', 'clamp(40px, 6vw, 72px)']);
  assert.match(readFileSync(join(ROOT, 'src/pages/[slug]/index.astro'), 'utf8'), /<h1 class="product-name" data-product-name>\{page\.name\}<\/h1>/, 'the page\'s only h1');
  const licence = rule(page, '.licence');
  assert.deepEqual([licence['font-family'], licence.color], ['var(--font-mono)', 'var(--ink-soft)']);
  // The install block: the rusty brown, cream mono 17 px, the prompt in mustard, wrapping.
  const install = rule(page, '.install pre');
  assert.deepEqual([install['background-image'], install.color, install['font-size'], install['white-space'], install['overflow-wrap']], ['url(/texture/brun-rouille.webp)', 'var(--cream)', '17px', 'pre-wrap', 'anywhere']);
  assert.equal(rule(page, '.prompt').color, 'var(--mustard)');
  assert.equal(rule(page, '.prompt::before').content, 'attr(data-prompt)');
  // The tabs: Archivo 800 capitals, a brown edge of 1.5 px, 4 px corners.
  const tab = rule(page, '.file-tab');
  assert.deepEqual([tab['font-weight'], tab['text-transform'], tab.border, tab['border-radius']], ['800', 'uppercase', '1.5px solid var(--brown)', '4px']);
  // The table: its frame --brown-light, 6 px corners, scrolling by itself; its heads on manila with a
  // grain, its rows on the paper, its numbers tabular and right; its rules in tokens.
  const wrap = rule(sect, '.table-wrap');
  assert.deepEqual([wrap['overflow-x'], wrap.border, wrap['border-radius']], ['auto', '1.5px solid var(--brown-light)', '6px']);
  const th = rule(sect, 'th');
  assert.deepEqual([th['background-color'], th['background-image'], th['background-blend-mode']], ['var(--manila)', 'url(/texture/papier-carte.webp)', 'multiply']);
  assert.equal(rule(sect, 'td')['background-color'], 'var(--paper)');
  assert.equal(rule(sect, 'table')['font-variant-numeric'], 'tabular-nums');
  assert.equal(rule(sect, '.num')['text-align'], 'right');
  // The pills: Archivo 800 13 px; done on the rusty brown, in progress on orange, the others dashed.
  const pill = rule(files, '.state');
  assert.deepEqual([pill['font-family'], pill['font-weight'], pill['font-size']], ['var(--font-display)', '800', '13px']);
  assert.equal(rule(files, '.state-done::before')['background-image'], 'url(/texture/brun-rouille.webp)');
  assert.equal(rule(files, '.state-in-progress')['background-color'], 'var(--orange)');
  assert.equal(rule(files, '.state-not-started')['border-style'], 'dashed');
  assert.equal(rule(files, '.state-out-of-scope')['border-style'], 'dashed');
  assert.match(rule(files, '.state-out-of-scope')['background-image'], /^repeating-linear-gradient\(/);
  // No color-mix() on the page: the charte's tokens only.
  for (const file of PAGE_FILES) assert.doesNotMatch(styles(file), /color-mix\(/, file);

  // 320 px: nothing forces the page wider than its column (320 − 2 × 16 px) outside a frame that
  // scrolls by itself (the tables' .table-wrap). Every flex item may shrink — or is its container's
  // width at most and scrolls by itself (the row of the filing tabs, ticket #189) —, every min-width is 0,
  // every fixed width or grid track is narrow, and `nowrap` holds only short words or what lies in a
  // frame that scrolls.
  const all = PAGE_FILES.map(styles).join('\n');
  const bounded = (r) => ['max-width: 100%', 'overflow-x: auto'].every((want) => r.declarations.some((d) => `${d.property}: ${d.value}` === want));
  const declarations = cssRules(all).flatMap((r) => r.declarations.map((d) => ({ ...d, selectors: r.selectors, bounded: bounded(r) })));
  for (const d of declarations.filter((x) => x.property === 'flex')) {
    const [, shrink = '1'] = d.value.split(/\s+/);
    assert.ok(d.value === 'none' || d.value === '1' || shrink !== '0' || d.bounded, `${d.selectors}: flex ${d.value} never shrinks`);
  }
  for (const d of declarations.filter((x) => x.property === 'min-width')) assert.equal(d.value, '0', `${d.selectors}: min-width ${d.value}`);
  for (const d of declarations.filter((x) => x.property === 'width' && /px$/.test(x.value))) assert.ok(parseFloat(d.value) <= 150, `${d.selectors}: width ${d.value}`);
  // A track `minmax(0, <length>)` forces nothing: its minimum is 0 (the board of ticket #65).
  for (const d of declarations.filter((x) => x.property === 'grid-template-columns')) {
    const fixed = [...d.value.replace(/minmax\(\s*0\s*,[^()]*\)/g, '0').matchAll(/(?<![\w(,])(\d+(?:\.\d+)?)px/g)].reduce((n, m) => n + parseFloat(m[1]), 0);
    assert.ok(fixed <= 100, `${d.selectors}: ${fixed} px of fixed tracks`);
  }
  const NOWRAP = ['.file-tab', '.rule-value', '.num', '.state', '.unseen'];
  for (const d of declarations.filter((x) => x.property === 'white-space' && x.value === 'nowrap')) {
    assert.ok(d.selectors.every((s) => NOWRAP.includes(s)), `${d.selectors}: nowrap`);
  }
  // The tables' frames scroll by themselves; the install command wraps (scripts/lib/check-style.mjs).
  assert.equal(rule(files, '.table-wrap')['overflow-x'], 'auto');
  assert.equal(rule(SLIP_CSS, '.slip-figure')['overflow-wrap'], 'anywhere');
  assert.equal(name['overflow-wrap'], 'anywhere');
});

// 8 ------------------------------------------------------------------------------------------------
const built = existsSync(join(DIST, 'gremlin', 'index.html'));

test('8. the pieces dist/ serves: each a WebP at /texture/<id>.webp, the size of its piece, without an alpha channel, under the ceiling; the built pages of Gremlin and Mirage pass the guards of the slip and of the ink', { skip: !built && 'no dist/: run the build first' }, async (t) => {
  for (const { id } of SHELL_TEXTURES.filter((x) => x.dir === 'fiche')) {
    const served = join(DIST, texturePath(id));
    const [out, src] = await Promise.all([sharp(served).metadata(), sharp(join(ROOT, textureSource(id))).metadata()]);
    t.diagnostic(`dist/${texturePath(id)}: ${out.width} × ${out.height}, ${statSync(served).size} bytes`);
    assert.equal(out.format, 'webp', id);
    assert.deepEqual([out.width, out.height], [src.width, src.height], id);
    assert.equal(out.hasAlpha, false, `${id}: opaque`);
    assert.ok(statSync(served).size <= 600 * 1024, id);
  }
  const sheets = readdirSync(join(DIST, '_astro')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, '_astro', f), 'utf8'));
  for (const slug of ['gremlin', 'mirage']) {
    const html = readFileSync(join(DIST, slug, 'index.html'), 'utf8');
    const css = [...sheets, ...[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])].join('\n');
    // A slip per language of the site: each reader's checked.
    assert.equal(problemsInEachLanguage(html, (page) => slipPageProblems(page, slug)).join('\n'), '', slug);
    assert.equal(slipStyleProblems(css, slug).join('\n'), '', slug);
    assert.equal(perforationProblems(css, slug, PIECES).join('\n'), '', slug);
    const scope = html.match(/<[a-z]+\b[^>]*\bdata-page-board\b[^>]*>/i)?.[0].match(/\bdata-astro-cid-[\w-]+/)?.[0];
    assert.ok(scope, `${slug}: the board's scope`);
    const top = pinnedSlipCheck(css, slug, { scope });
    assert.equal(top.problems.join('\n'), '', slug);
    assert.deepEqual([...top.layouts].sort(), ['side', 'stacked'], `${slug}: both layouts read in the built CSS`);
    assert.equal(ink(css), '', slug);
  }
});

test('9. scripts/check-dist.mjs fails when the perforation is repeated otherwise than round or no longer counted by tiers, the slip is pulled into the drawing\'s text, its clip loses the brass clip\'s shadow, the SPECIMEN stamp leaves Mirage, or a band\'s number loses its ink', { skip: !built && 'no dist/: run the build first' }, async () => {
  // The home page's registration slip has the same strip: its guard says the same of dist/index.html, so
  // each of the first two messages is looked for on a page with a measurement slip.
  await assertRefused([
    {
      what: 'the perforation repeated, cut at the bottom of the strip',
      alter: (copy) => copy.editCss(/fiche-perfo-pas\.webp[^}]*no-repeat round/, (css) => css.replace(/(fiche-perfo-pas\.webp[^}]*?)no-repeat round/, '$1no-repeat repeat')),
      said: [/dist\/gremlin\/index\.html: the perforation \(`[^`]*`\) is repeated down `repeat`, expected `round`/],
    },
    {
      what: 'the perforations no longer counted by tiers, left to `round`',
      alter: (copy) => copy.editCss(/@container[^{]*\{[^{}]*holes-run/, (css) => css.replace(/@container[^{]*\{[^{}]*holes-run[^{}]*\{[^}]*\}\}/g, '')),
      said: [/dist\/gremlin\/index\.html: the perforation \(`[^`]*`\) has no tier \(@container\): its number is left to `round`/],
    },
    {
      what: "the slip pulled 46 px over the poster (the base of ticket #73), into the drawing's text",
      alter: (copy) => copy.editCss(/\.pinned-slip\[[^\]]*\]\{[^}]*margin-left:-8px/, (css) => css.replace(/(\.pinned-slip\[[^\]]*\]\{[^}]*?margin-left:)-8px/, '$1-46px')),
      said: [
        /at 860 px, side by side, the poster 468 px, the slip 490 px high: the slip enters the poster's protected zone/,
        /at 860 px, side by side, the poster 468 px, the slip 490 px high: the slip lies deeper inside the poster's image than before its frame left \(before its tilt, 8 px at most side by side\): 46 px/,
      ],
    },
    {
      what: 'the poster on top of a page, its slip beside it, announced 620 px wide from 860 px (ticket #246)',
      alter: (copy) => copy.edit(join('gremlin', 'index.html'), (html) => html.replace('min(calc(100vw - 392px), 620px)', '620px')),
      said: [/dist\/gremlin\/index\.html: the poster on top of the page is announced \(sizes="[^"]*"\) 620\.0 px wide at a window of 860 px, for a place of 468\.0 px: more than 15 % over/],
    },
    {
      what: "the slip's clip without the brass clip's shadow (ticket #117)",
      alter: (copy) => copy.editCss(/\.clip\[[^\]]*\]\{[^}]*--brass-slit-width/, (css) => css.replace(/(\.clip\[[^\]]*\]\{)/, '$1box-shadow:none;')),
      said: [/dist\/gremlin\/index\.html: the slip's clip \(\[data-slip-clip\]\) has no inner shadow along its bottom \(box-shadow none\)/],
    },
    {
      what: 'Mirage without its SPECIMEN stamp',
      alter: (copy) => copy.edit(join('mirage', 'index.html'), (html) => html.replace(/<div class="specimen-stamp"[^>]*data-specimen[^>]*>[\s\S]*?<\/div>/, '')),
      said: ['0 SPECIMEN stamp(s) [data-specimen] on the page, expected 1'],
    },
    {
      what: "a band's number without its ink",
      alter: (copy) => copy.editCss(/\.block-n\[[^\]]*\]\{[^}]*text-shadow/, (css) => css.replace(/(\.block-n\[[^\]]*\]\{[^}]*?)text-shadow:[^;}]*;?/, '$1')),
      said: ['`.block-n` spreads its ink not at all'],
    },
  ]);
});

// 10 ------------------------------------------------------------------------------------------------
test('10. the site\'s one brass clip (ticket #117, brassClipProblems): the styles of src/ draw the slip\'s clip as the certificate\'s — border, gradient, corners, the inner shadow, the slit centred above it, scaled to 70 × 24 px —; a slit or a shadow gone from either, another drawing, a slit off centre, into the shadow or not scaled: each fails', () => {
  const HOME_CSS = `${styles('src/layouts/V2Layout.astro')}\n${styles('src/pages/index.astro')}`;
  const PAGE_CSS = `${styles('src/layouts/V2Layout.astro')}\n${styles('src/pages/[slug]/index.astro')}`;
  // The two clips as the pages write them, in their scopes (src/pages/index.astro, src/pages/[slug]/index.astro).
  const HOME = '<html><body><main><div class="clipboard" data-astro-cid-h data-home-clipboard><span class="clipboard-clip z2-brass-clip" aria-hidden="true" data-astro-cid-h data-home-clip></span></div></main></body></html>';
  const PAGE = '<html><body><main class="file" data-astro-cid-p><section class="top" data-astro-cid-p><div class="board with-slip" data-astro-cid-p data-page-board><div class="pinned-slip" data-astro-cid-p data-slip-pinned><span class="clip z2-brass-clip" aria-hidden="true" data-astro-cid-p data-slip-clip></span></div></div></section></main></body></html>';
  const scoped = (css, cid) => css.replace(/\.(clipboard-clip|clip)(?=[\s{:,])/g, `.$1[data-astro-cid-${cid}]`);
  const check = ({ home = HOME_CSS, page = PAGE_CSS, homeHtml = HOME, pageHtml = PAGE } = {}) =>
    brassClipProblems({ html: homeHtml, css: scoped(home, 'h'), where: 'home' }, { html: pageHtml, css: scoped(page, 'p'), where: 'page' }).join('\n');
  assert.equal(check(), '');
  // The drawing lives in one rule, the site's, and each page keeps only its clip's place and size.
  assert.match(styles('src/layouts/V2Layout.astro'), /\.z2-brass-clip \{[^}]*box-shadow: inset 0 -4px 0 var\(--brown-light\);/);
  assert.match(styles('src/layouts/V2Layout.astro'), /\.z2-brass-clip::before \{[^}]*content: '';[^}]*background-color: var\(--brown\);/);
  assert.match(styles('src/pages/[slug]/index.astro'), /\.clip \{[^}]*width: 70px;\s*height: 24px;/, 'the slip\'s clip keeps its 70 × 24 px');
  // The shadow, or the slit, gone from the slip's clip.
  assert.match(check({ page: `${PAGE_CSS}\n.clip { box-shadow: none; }` }), /page: the slip's clip \(\[data-slip-clip\]\) has no inner shadow along its bottom \(box-shadow none\)/);
  assert.match(check({ page: `${PAGE_CSS}\n.clip::before { content: none; }` }), /page: the slip's clip \(\[data-slip-clip\]\) has no slit: its ::before is not drawn \(content none\)/);
  assert.match(check({ page: `${PAGE_CSS}\n.clip::before { background-color: transparent; }` }), /has a slit with no ground: it does not show/);
  // From the certificate's clip.
  assert.match(check({ home: `${HOME_CSS}\n.clipboard-clip { box-shadow: none; }` }), /home: the certificate's clip \(\[data-home-clip\]\) has no inner shadow along its bottom/);
  assert.match(check({ home: `${HOME_CSS}\n.clipboard-clip:before { content: none; }` }), /home: the certificate's clip \(\[data-home-clip\]\) has no slit/);
  // The slip's clip as it was before ticket #117 (src/pages/[slug]/index.astro at 01da58a): a flat gradient, no shadow, no slit.
  const BEFORE = `${styles('src/layouts/V2Layout.astro').replace(/\.z2-brass-clip(::before)? \{[^}]*\}/g, '')}\n${styles('src/pages/[slug]/index.astro')}
  .clip { border: 3px solid var(--brown-light); border-bottom: 0; border-top-left-radius: 6px; border-top-right-radius: 6px; background-image: linear-gradient(var(--manila), var(--mustard)); }`;
  const before = check({ page: BEFORE });
  assert.match(before, /the slip's clip \(\[data-slip-clip\]\) has no inner shadow along its bottom \(box-shadow unset\)/);
  assert.match(before, /the slip's clip \(\[data-slip-clip\]\) has no slit: its ::before is not drawn \(content unset\)/);
  assert.doesNotMatch(before, /border-top-width|background-image/, 'its border and its gradient were already the certificate\'s');
  // Another drawing: a border, a gradient, a corner, a slit's ground of its own, under a media query too.
  assert.match(check({ page: `${PAGE_CSS}\n.clip { border-color: var(--orange); }` }), /has its border-top-color #[0-9a-f]{6} at a window of 320 px, the certificate's clip #[0-9a-f]{6}: not the same brass clip/);
  assert.match(check({ page: `${PAGE_CSS}\n@media (max-width: 860px) { .clip { background: var(--mustard); } }` }), /has the background none, expected the brass clip's gradient at a window of 320 px/);
  assert.doesNotMatch(check({ page: `${PAGE_CSS}\n@media (max-width: 860px) { .clip { background: var(--mustard); } }` }), /1024 px/, 'one width that fails says it');
  assert.match(check({ page: `${PAGE_CSS}\n.clip { border-radius: 0; }` }), /has its border-top-left-radius 0 .*, the certificate's clip 6px/);
  assert.match(check({ page: `${PAGE_CSS}\n.clip::before { background-color: var(--ink); }` }), /has its slit's background-color/);
  // The slit off centre, into the shadow, out of the clip, not scaled — or the certificate's slit kept as is.
  assert.match(check({ page: `${PAGE_CSS}\n.clip::before { left: 4px; }` }), /has its slit off centre: from 4 to 25 px across an inside of 64 px/);
  assert.match(check({ page: PAGE_CSS.replace('--brass-slit-top: 4px;', '--brass-slit-top: 14px;') }), /has its slit down to 19 px, into its shadow \(from 17 px\)/);
  assert.match(check({ page: PAGE_CSS.replace('--brass-slit-top: 4px;', '--brass-slit-top: -2px;') }), /has its slit out of the clip/);
  assert.match(check({ page: `${styles('src/layouts/V2Layout.astro')}\n${styles('src/pages/[slug]/index.astro').replace(/\s*--brass-slit-(top|width|height|radius): [^;]*;/g, '')}` }), /has a slit of 28 × 7 px in an inside 64 px wide .*not the certificate's clip's \(28 × 7 px in 86 px\) scaled/);
  // The clip not positioned: its slit is not in it.
  assert.match(check({ page: `${PAGE_CSS}\n.clip { position: static; }` }), /is position static: its slit is not placed in it/);
  // Either clip absent from its page.
  assert.match(check({ pageHtml: PAGE.replace(' data-slip-clip', '') }), /page: no slip's clip \(\[data-slip-clip\]\) on the page/);
  assert.match(check({ homeHtml: HOME.replace(' data-home-clip>', '>') }), /home: no certificate's clip \(\[data-home-clip\]\) on the page/);
});
