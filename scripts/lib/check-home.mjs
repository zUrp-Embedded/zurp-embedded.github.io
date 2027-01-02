// What the home page of dist/ must be: the zUrp Embedded plate as its visible title; under it, in
// <main>, its exhibit — the certificate of the Nyan Cat on its clipboard, the larger part, enlarged
// in the page by a click, its registration slip beside it, the pitch and the link to the GitHub
// organisation in the slip — before the catalog, two tiles wide; the pitch in vermilion.
//
// Pure checks, called by scripts/check-dist.mjs on dist/index.html and its CSS, and tested by
// test/home.test.mjs (the plate, the exhibit, the certificate's style) and test/block.test.mjs (the
// pitch). Each returns the list of its problems, empty when the page keeps its rule. No import but
// the other guards of scripts/lib/ (none with a dependency): the tests run without the site's
// dependencies.
//
// THE PLATE (charte rév. C, § 2 and § 5): the page has exactly one <h1>, visible (no `hidden`,
// no `aria-hidden`, and no rule of its CSS that hides it: homeTitleShownProblems), before the page's
// <main> (the exhibit and the shelves stay under it) — the shell's full header holds it (src/components/v2/SiteHeader.astro;
// its order, plate, motto, small print, bands, is scripts/lib/check-shell.mjs's). In it, exactly one image, the
// one marked `data-home-plate`, inside a link to `/`; its alt text is the site's name
// (content/site.yml `name`); every file of it — its `src` and each `srcset` candidate — is a WebP
// re-encoded by Astro from the plate, the source file named HOME_PLATE
// (src/assets/brand/zurp-embedded-plaque.png): Astro names its variants
// `/_astro/<source name>.<hash>.webp`, and WebP keeps the plate's transparency. Its `sizes` gives it,
// on a wide screen (the last length of the list), the width the full header shows it at there,
// that of its whole picture for a plate that shows PLATE_SHOWN.wide px (plateShown and PLATE_DRAWN of
// scripts/lib/check-shell.mjs, which checks the CSS that sets it, ticket #177): never a width the plate
// is not shown at — within the charter's home page width, 760 px at most —, and so at every width from
// 320 px, each side of the step between the header's two versions (ticket #168) included, SIZES_SLACK px
// either way.
//
// THE EXHIBIT (tickets #84 and #90, homeExhibitProblems), read as the reader of one language sees the
// page (scripts/check-dist.mjs reads it once per language of the site): in <main>, before its first
// block (the catalog), exactly one exhibit (`data-home="exhibit"`) holding, in this order, the
// clipboard (`data-home-clipboard`, bare since ticket #105: clipboardStyleProblems) — its brass clip (`data-home-clip`) and the certificate — and the
// registration slip (`data-home-slip`): its head, the Bureau of Measures, then its list
// (`data-home="registry"`). The certificate is the page's one image marked
// `data-home-certificate`; every file of it is a WebP the build re-encoded from HOME_CERTIFICATE's
// source (`/_astro/nyan-cat-certificate.<hash>.webp`), its `width` and `height` the source's
// proportions (1089 × 1444) to the pixel, its alt text the site's words of the reader's language
// (`home.certificateAlt`). On a wide screen (CERTIFICATE_WIDE: a window of 1280 px) it is announced
// at CERTIFICATE_WIDE.min px at least: the length of its `sizes` that window matches, and its `width`.
// It is the content of a <button> (`data-home-certificate-open`) on the clipboard, whose accessible
// name (ticket #126: accessibleNameOf, by accname — `aria-labelledby`, then `aria-label`, then its
// content) holds both the reader's `home.certificateView.open` and the certificate's alt text, the
// reader's `home.certificateAlt`: an `aria-label` alone would hide the image from a screen reader;
// whose `popovertarget` names the page's one
// element of that id: the enlarged view, a `popover` (auto: Escape and a click outside close it),
// marked `data-home-certificate-view`. The view holds one image marked `data-home-certificate-full`,
// a WebP re-encoded from the same source at its native width (its `width` and `height`, 1089 × 1444),
// fetched only when shown (`loading="lazy"`), the same alt text; and a button that hides it
// (`popovertarget` its id, `popovertargetaction="hide"`, `data-home-certificate-close`), its text the
// reader's `home.certificateView.close`. The slip has one head, before its list (`data-home="bureau"`,
// ticket #174, the human's choice of 2026-12-28): the Bureau's title (`data-home="bureau-title"`,
// `home.bureau.title`) then its verbs (`data-home="bureau-motto"`, one `data-home="bureau-line"` each,
// `home.bureau.motto`), and no other text. The list holds exactly the boxes of REGISTRY_BOXES, in that
// order — neither ITEM nor CLASS, which the certificate says beside it, in the page nor in the site's
// texts (`home.registry`) —, each a label (<dt>) over its value (<dd>), both the site's words of the reader's language
// (`home.registry`); the OBJECT box's value is the pitch (`data-home="pitch"`), its text the reader's
// content/<lang>/home/pitch.md; the FILED box's (ON FILE AT) is one link, to the organisation
// (`org.url`, exactly), its text the reader's `shell.footer.orgLink`, in the same tab, as the
// footer's.
//
// THE EXHIBIT'S GEOMETRY (exhibitStyleProblems), read in the CSS: every rule that lays the exhibit
// in two columns (`.exhibit`, `grid-template-columns`) gives the certificate's, the first, more
// `fr` than the slip's; one does; and at CERTIFICATE_WIDE.window px the cascade of the base rules
// and of the media queries that window matches — `.home` (its max-width and paddings), `.exhibit`
// (its columns, gaps, paddings), `.stage` (its width, its cap, its paddings), `.clipboard` (bare since
// ticket #105: a padding given it would count all the same) and `.certificate-open` (their paddings) — lays the certificate out CERTIFICATE_WIDE.min px wide at
// least, as its `sizes` announces it (within 2 px). The pitch (`.pitch`) is PITCH_MAX px at most —
// the largest its `font-size` can be, a `clamp()`'s or a `min()`'s bound —, and at least as large
// as every other value of the slip (`.registry-value`) can be.
//
// THE CLIPBOARD BARE (clipboardStyleProblems, ticket #105, the human's decision of 2026-12-08: the
// rusty ground and its ring « ça sert à rien »): the clipboard (`.clipboard`) draws nothing around the
// certificate — no ground, ring, padding, border nor outline, nothing on its ::before or ::after,
// and none of them on the certificate itself (`.certificate`, an `img` or a `picture` in the
// clipboard; the certificate of the enlarged view, `.certificate-view` and `.certificate-full`, aside;
// the focus ring is its button's) (scripts/lib/check-style.mjs, bareProblems) —, and its brass clip (`.clipboard-clip`, absolute)
// still bites the certificate's top edge, by CLIP_JAW px at most (its jaw over the certificate's worn
// border, above any of its text, as before ticket #105) and more than none: at each width of
// CLIP_WIDTHS, the cascade of the base rules and of the media queries that width matches gives the
// clip's `top` and `height` (its top border — the site's brass clip's, `.z2-brass-clip`, or its own —
// added unless `box-sizing: border-box`, its own or `*`'s),
// less the top paddings of the clipboard and of the certificate's button (`.certificate-open`) — the
// certificate's top edge. A value it cannot read is a problem, never a guess.
//
// THE REGISTRATION SLIP'S MATTER (registrySlipProblems): a product page's measurement slip's, on
// perforated paper. The guards of that slip (scripts/lib/check-slip.mjs) read the CSS by class, whatever
// element a rule reaches: they would pass on a slip that lost its own rules, were another element of
// its class styled as theirs. So each element is found in the page first, and only the rules that reach
// it — Astro's scope among their conditions, the cascade applied
// — are given to those guards, at every width the media queries tell apart:
//   - THE PAGE: one slip ([data-home-slip]), holding its head ([data-home="bureau"]) then a box, holding
//     the strip ([data-home-strip], hidden from a screen reader, without a text) then the sheet, the list
//     itself (`data-home="registry"`), and nothing else: no other title, no band, no clip. The list is a valid one:
//     its children the boxes (`data-registry`), theirs a <dt> then a <dd>;
//   - THE STRIP: its three pieces on the manila, its joins covered, its perforations counted by tiers
//     (stripStyleProblems, perforationProblems); on the left edge and as high as the slip: the box a
//     row of flex that stretches its items, the strip without a height, an order, a margin nor an
//     alignment of its own;
//   - THE SHEETS: the list on its paper, the shadow sheet (the slip's ::before) on the same, edged
//     --brown-light (sheetStyleProblems, shadowSheetProblems), absolute, offset down and right;
//   - THE HEAD (bureauProblems, ticket #174): on the shell's brown — the element carries `.shell-ground`,
//     whose matter scripts/lib/check-shell.mjs holds, and no other rule gives it a ground —; as wide as the
//     box under it and touching it: the slip a plain block, its head and its box in its flow, neither
//     with a width, a margin, an offset nor a shift of its own, their side edges alike, no edge at the
//     head's bottom, where the box's own begins; so the strip begins under it. Its double rule BUREAU_RULE:
//     two solid cream lines of 1 px, the border of its one child and that child's ::before, a gap
//     of brown between them, 7 px of brown between the head's edge and the first on every side; never
//     `double`, which WebKit on macOS draws as one thick line. Its title in Archivo at 900, 125 %, on one
//     line at every width from 320 px, with a classic scrollbar too (BUREAU_TITLE_EMS times its size, in
//     what the slip leaves it), and smaller than the header's motto from FULL_FROM px;
//   - SQUARE AND STRAIGHT: no rule, in any state and under any media query, rounds a corner of the
//     slip, its head, its box, its strip, its list or their ::before and ::after; none tilts them, nor what
//     holds them up to <main>. The labels in the boxes keep their small corners.
//
// THE CATALOG, TWO TILES WIDE (catalogLayoutProblems), laid out from the CSS that reaches the page's
// elements, from <main> down to each section's grid of tiles ([data-home="catalog"] > the block > … >
// the sections' grid > a section > `.tiles`):
//   - ITS WIDTH: at each window of CATALOG_WIDE, the page with a classic scrollbar or without, a tile is
//     CATALOG_TILES.min to .max px wide, in a
//     section of one product as in a section of several, the block centred in the page. From 320 px, at
//     the widths of CATALOG_SWEEP, those the media queries tell apart and both sides of CATALOG_SPLIT,
//     the block is as wide as its column or as its width at the widest window, whichever is less,
//     CATALOG_TILES.block px at most; no section and no tile is wider than what holds it;
//   - ITS COLUMNS: from CATALOG_SPLIT px, the sections are on CATALOG_TILES.columns columns, and so are
//     the tiles of a section of several products; under it, both are on one — never the sections side by
//     side while the tiles are stacked, nor the other way round;
//   - ITS ONE COLUMN, under CATALOG_SPLIT px (ticket #246, the human's of 2027-01-02): as wide as the
//     body of the block, CATALOG_NARROW px at most, and then centred in it; a poster as wide as it, and
//     the section's title, the name and the tagline from its left edge;
//   - ITS SECTIONS (ticket #173, the human's choice of 2026-12-28), by the number of their products
//     alone: on two columns, a section of one product takes one case and a section of several the whole
//     width (`grid-column: 1 / -1`), each filling it from its left edge. The grid places them in the order of
//     the page, row by row, and nothing moves one (SECTIONS_FLOW, SECTION_PLACE: no `dense`, no `order`,
//     no row nor place of its own…): two sections of one product that follow one another are then side by
//     side, a third alone on the next row, on the left, and none goes up to fill an empty case. The
//     sections' grid holds the sections and nothing else — no text, no other element, no ::before nor
//     ::after: an empty case stays empty.
// A value it cannot read is a problem, never a guess.
//
// THE POSTERS OF ITS TILES (posterSizesProblems, ticket #197), on the same layout: at every window of
// POSTER_SIZES, one px at a time, the width the `sizes` of a product's own poster ([data-catalog-tile]
// with a `srcset`: a provisional poster is one file) announces is never less than its tile's, within 2 px —
// the browser would take a file too small, shown blurred —, nor more than 15 % over it. The tile is the
// wider of the two the CSS lays out, the page without a scrollbar and with a classic one (SCROLLBAR): `sizes`
// cannot tell them apart.
//
// A TILE UNDER THE POINTER (tileHoverProblems, ticket #207), read from the CSS that reaches the page's
// elements, on each kind of tile (a product's poster, a provisional one), in each state its reader can
// put it in, at every width the media queries tell apart:
//   - HOVERED, wherever the pointer is in the tile (the rules hang on the tile's own `:hover`): a frame
//     TILE_HOVER.frame px wide in --orange around the poster, TILE_HOVER.gap px of the card's paper
//     between them — an outline, whose corners follow the poster's rounded ones —, and the name
//     underlined, TILE_HOVER.underline px in --orange, without a blend: under `mix-blend-mode: multiply`,
//     WebKit multiplies the underline by the shadow of the name's ink and draws it dark brown;
//   - NOTHING ELSE CHANGES: every other property of the tile and of all it holds, ::before and ::after
//     too, keeps the value it has at rest. The outline and the underline take no room: nothing moves;
//   - AT REST: the poster's edge, 1.5 px of --brown, its corners of 6 px, no frame; the name not underlined;
//   - ON A TOUCH SCREEN (no `(hover: hover)`), a tap leaves `:hover` on: the tile is as at rest;
//   - HOVERED AND FOCUSED: no frame — it would cover the ink edge of the focus ring, 3 to 4 px around the
//     tile —, and the tile keeps the outline and the shadow of the focused one;
//   - ITS ROOM: the frame's reach is less than each gap around the poster — to the name, to the section's
//     title, to the next tile, to the next section, to the edges of the block — and nothing from the poster up to
//     <main> clips it.
//
// THE CERTIFICATE WHOLE (certificateStyleProblems): no rule whose subject is the certificate
// (`.certificate`, under any media query or state) crops it or changes its proportions — no
// `object-fit` but `contain`, no `object-position`, `clip-path`, `clip` nor mask, no `height` but
// `auto`, no `max-height`, no `aspect-ratio` but its own (1089 / 1444, to the pixel). THE LIMIT: a
// frame of a fixed height that hides its overflow around it asks for the page laid out.

import { BREAKPOINTS } from '../../src/lib/breakpoints.mjs';
import { FULL_FROM, PLATE_DRAWN, SCROLLBAR, WORDS_WIDTHS, inner, lengthAt, plateShown, tags, textOf } from './check-shell.mjs';
import { bareProblems, cssRules, splitTop, tilts } from './check-style.mjs';
import { PALETTE } from './check-charte.mjs';
import { higher, isToken, outlineOf, selectorMatches, specificity } from './check-a11y.mjs';
import { elementsOf, pathOf, widthsOf } from './check-reflow.mjs';
import { perforationProblems, sheetStyleProblems, shadowSheetProblems, stripStyleProblems } from './check-slip.mjs';

/** The name of the plate's source file, without its extension (src/assets/brand/). */
export const HOME_PLATE = 'zurp-embedded-plaque';
/** How far the plate's `sizes` may be from the width the CSS lays its picture out at, px. */
const SIZES_SLACK = 0.75;

function attributesOf(text) {
  const out = {};
  for (const [, name, , dq, sq, bare] of text.matchAll(/([^\s=/>]+)(\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    out[name.toLowerCase()] = textOf(dq ?? sq ?? bare ?? '');
  }
  return out;
}

/** The file name a URL of the page points to: its last path segment. */
const fileOf = (url) => url.split(/[?#]/)[0].split('/').pop();

/** The last entry of a `sizes` list (the one no media condition limits), commas inside () kept. */
function defaultSize(sizes) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < sizes.length; i++) {
    if (sizes[i] === '(') depth++;
    else if (sizes[i] === ')') depth--;
    else if (sizes[i] === ',' && depth === 0) start = i + 1;
  }
  return sizes.slice(start).trim();
}

/**
 * The problems of the top of the home page.
 * @param {string} html the home page (dist/index.html)
 * @param {string} where the page, for the messages
 * @param {{ name: string, plate?: string }} want the site's name (content/site.yml `name`) and the
 *   plate's source file name without its extension (HOME_PLATE by default)
 * @returns {string[]}
 */
export function homePlateProblems(html, where, { name, plate = HOME_PLATE }) {
  const problems = [];
  const h1s = [...html.matchAll(/<h1\b([^>]*)>([\s\S]*?)<\/h1\s*>/gi)];
  if (h1s.length !== 1) return [`${where}: ${h1s.length} <h1>, expected exactly one, the plate`];
  const [h1] = h1s;
  const attrs = attributesOf(h1[1]);
  if ('hidden' in attrs) problems.push(`${where}: the <h1> is hidden (hidden attribute)`);
  if (attrs['aria-hidden'] === 'true') problems.push(`${where}: the <h1> is hidden from screen readers (aria-hidden)`);
  const main = html.search(/<main\b/i);
  if (main !== -1 && main < h1.index) problems.push(`${where}: the <h1> comes after <main>, expected at the top of the page`);

  const imgs = [...h1[2].matchAll(/<img\b([^>]*)>/gi)].map((m) => ({ at: m.index, attrs: attributesOf(m[1]) }));
  const marked = imgs.filter((i) => 'data-home-plate' in i.attrs);
  if (imgs.length !== 1 || marked.length !== 1) {
    problems.push(`${where}: the <h1> holds ${imgs.length} image(s), ${marked.length} marked data-home-plate; expected exactly one, the plate`);
    return problems;
  }
  const [{ at, attrs: img }] = marked;
  const link = [...h1[2].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)].find((m) => m.index < at && at < m.index + m[0].length);
  if (!link) problems.push(`${where}: the plate is not a link, expected a link to "/"`);
  else if (attributesOf(link[1]).href !== '/') problems.push(`${where}: the plate links to "${attributesOf(link[1]).href ?? ''}", expected "/"`);
  if (img.alt !== name) problems.push(`${where}: the plate's alt text is "${img.alt ?? ''}", expected the site's name "${name}"`);
  const urls = [img.src ?? '', ...(img.srcset ?? '').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean)];
  for (const url of urls) {
    const file = fileOf(url);
    if (!file.startsWith(`${plate}.`) || !file.endsWith('.webp')) {
      problems.push(`${where}: the plate's image "${url}" is not a WebP re-encoded from ${plate} (expected ${plate}.<hash>.webp)`);
    }
  }
  const wide = defaultSize(img.sizes ?? '');
  const px = /^(\d+(?:\.\d+)?)px$/.exec(wide)?.[1];
  const pictureAt = (width) => plateShown(width) / PLATE_DRAWN;
  if (px === undefined || Math.abs(Number(px) - pictureAt(1280)) > SIZES_SLACK) {
    problems.push(`${where}: the plate is shown ${JSON.stringify(wide)} wide on a wide screen (its sizes), expected ${Math.round(pictureAt(1280))}px, the width the full header shows its picture at`);
  }
  for (const width of WORDS_WIDTHS) {
    const announced = lengthAt(sizeEntryAt(img.sizes ?? '', width), width);
    if (announced !== null && Math.abs(announced - pictureAt(width)) <= SIZES_SLACK) continue;
    problems.push(`${where}: the plate's sizes announce ${announced === null ? 'no length that can be read' : `${+announced.toFixed(1)} px`} at a window of ${width} px, where the full header shows its picture ${+pictureAt(width).toFixed(1)} px wide`);
    break;
  }
  return problems;
}

/** The pitch's colour: vermilion (the human's, 2026-11-30; the mock-up had it orange). */
export const PITCH_COLOUR = 'vermilion';

/**
 * The problems of the pitch's style (THE PITCH, src/pages/index.astro): the colour of every rule whose
 * subject is the pitch (`.pitch`, its scope aside), under any media query or state, is vermilion
 * (`var(--vermilion)`, or its value); and one rule outside any at-rule gives it.
 * @param {string} css the stylesheets the home page is served with, and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function pitchProblems(css, where) {
  const problems = [];
  const want = PALETTE[PITCH_COLOUR];
  let set = false;
  for (const { selectors, declarations, at } of cssRules(css)) {
    for (const s of selectors) {
      const subject = s.replace(/\[data-astro-cid-[\w-]+\]/g, '').trim().split(/\s*[\s>+~]\s*/).pop() ?? '';
      if (!/^\.pitch(?![-\w])/.test(subject)) continue;
      for (const d of declarations.filter((x) => x.property === 'color')) {
        const v = d.value.trim().toLowerCase();
        const got = v.match(/^var\(\s*--([\w-]+)\s*\)$/) ? PALETTE[v.slice(4, -1).trim().slice(2)] : v;
        if (got !== want) problems.push(`${where}: the pitch (\`${s.replace(/\[data-astro-cid-[\w-]+\]/g, '')}\`${at.length ? ` ${at.join(' ')}` : ''}) is ${d.value}, expected vermilion (var(--${PITCH_COLOUR}), ${want})`);
        else if (!at.length && subject === '.pitch') set = true;
      }
    }
  }
  if (!set) problems.push(`${where}: no rule gives the pitch (\`.pitch\`) its colour, expected vermilion (var(--${PITCH_COLOUR}))`);
  return problems;
}

/** The certificate of the home page (ticket #84): its source file's name without its extension (src/assets/home/), its size. */
export const HOME_CERTIFICATE = Object.freeze({ name: 'nyan-cat-certificate', width: 1089, height: 1444 });

/** The boxes of the registration slip, in their order: OBJECT (the pitch), MEDIUM, PROVENANCE, ON FILE AT (the link to the organisation). */
export const REGISTRY_BOXES = Object.freeze(['object', 'medium', 'provenance', 'filed']);

/** The double rule of the slip's head (ticket #174), px: the brown between its edge and the first line, a line, the brown between the two. */
export const BUREAU_RULE = Object.freeze({ inside: 7, line: 1, gap: [1, 3] });

/**
 * The width of the head's title on one line, in its own font-size: « BUREAU OF MEASURES », the wider of
 * its two languages, in Archivo 900 at 125 %, as Chromium and WebKit draw it (15.6 to 15.7).
 */
export const BUREAU_TITLE_EMS = 15.7;

/** The certificate on a wide screen (ticket #90): at a window this wide, at least this many px. */
export const CERTIFICATE_WIDE = Object.freeze({ window: 1280, min: 680 });

/** The largest the pitch may be, px (ticket #90). */
export const PITCH_MAX = 22;

/** The most the clip's jaw may cover of the certificate's top edge, px (ticket #105: as before, over its worn border only). */
export const CLIP_JAW = 6;

/** The certificate in its clipboard, bare too (src/pages/index.astro): its class, and those of the enlarged view's certificate, another image. */
export const CLIPBOARD_IMAGE = Object.freeze({ cls: 'certificate', elsewhere: ['certificate-view', 'certificate-full'] });

/** The widths of the window the clip's jaw is read at: each layout of the exhibit (stacked, the slip two by two, side by side). */
export const CLIP_WIDTHS = Object.freeze([320, BREAKPOINTS.desktop - 1, BREAKPOINTS.desktop, BREAKPOINTS.wide, 1280]);

/** The `src` and every `srcset` candidate of an image's attributes. */
const filesOf = (attrs) => [attrs.src ?? '', ...(attrs.srcset ?? '').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean)];

/** The element opened by tag `open` of `html`, with its inner HTML and its offsets in `html`. */
const elementOf = (html, open) => ({ ...open, ...inner(html, open) });

/**
 * The problems of the home page's exhibit (THE EXHIBIT, above), as the reader of one language sees it.
 * @param {string} html the home page, its groups of languages resolved for that reader
 * @param {string} where the page, for the messages
 * @param {{ alt: string, bureau: { title: string, motto: string[] }, registry: Record<string, { label: string, value?: string }>, pitch: string, view: { open: string, close: string }, org: { url: string, link: string }, certificate?: { name: string, width: number, height: number } }} want
 *   the site's words in the reader's language: the certificate's alt text (`home.certificateAlt`),
 *   the slip's head (`home.bureau`), its boxes (`home.registry`), the pitch's text (content/<lang>/home/pitch.md), the names of
 *   the enlarged view's buttons (`home.certificateView`), the organisation's address and link text
 *   (`org.url`, `shell.footer.orgLink`)
 * @returns {string[]}
 */
export function homeExhibitProblems(html, where, { alt, bureau, registry, pitch, view, org, certificate = HOME_CERTIFICATE }) {
  const problems = [];
  const all = tags(html);
  const mainOpen = all.find((t) => t.tag === 'main');
  if (!mainOpen) return [`${where}: no <main>, expected the exhibit in it`];
  const main = elementOf(html, mainOpen);
  const inMain = all.filter((t) => t.at > mainOpen.at && t.at < main.close);
  const firstBlock = inMain.find((t) => t.attrs['data-block'] === 'block')?.at ?? main.close;

  // The certificate: one image on the page, in <main>, before the catalog.
  const certificates = all.filter((t) => t.tag === 'img' && 'data-home-certificate' in t.attrs);
  if (certificates.length !== 1) problems.push(`${where}: ${certificates.length} image(s) marked data-home-certificate, expected exactly one, the certificate`);
  const exhibits = all.filter((t) => t.attrs['data-home'] === 'exhibit');
  if (exhibits.length !== 1) return [...problems, `${where}: ${exhibits.length} exhibit(s) [data-home="exhibit"], expected exactly one`];
  const exhibit = elementOf(html, exhibits[0]);
  if (exhibit.at < mainOpen.at || exhibit.at >= main.close) problems.push(`${where}: the exhibit is not in <main>`);
  else if (exhibit.at > firstBlock) problems.push(`${where}: the exhibit comes after the catalog's block, expected before it`);
  const inside = (t) => t.at > exhibit.at && t.at < exhibit.close;
  const clipboards = all.filter((t) => inside(t) && 'data-home-clipboard' in t.attrs);
  const slips = all.filter((t) => inside(t) && t.attrs['data-home'] === 'registry');
  if (clipboards.length !== 1) problems.push(`${where}: the exhibit holds ${clipboards.length} clipboard(s) [data-home-clipboard], expected exactly one`);
  if (slips.length !== 1) problems.push(`${where}: the exhibit holds ${slips.length} registration slip(s) [data-home="registry"], expected exactly one`);
  if (clipboards.length !== 1 || slips.length !== 1) return problems;
  const clipboard = elementOf(html, clipboards[0]);
  const slip = elementOf(html, slips[0]);
  if (slip.at < clipboard.close) problems.push(`${where}: the registration slip comes before the certificate's clipboard, or in it; expected the clipboard first, the slip beside it`);
  const onBoard = (t) => t.at > clipboard.at && t.at < clipboard.close;
  if (!all.some((t) => onBoard(t) && 'data-home-clip' in t.attrs)) problems.push(`${where}: the clipboard has no clip [data-home-clip]`);
  const img = certificates.find(onBoard);
  if (certificates.length === 1 && !img) problems.push(`${where}: the certificate is not on its clipboard [data-home-clipboard] in the exhibit`);
  if (img) {
    const a = img.attrs;
    for (const url of filesOf(a)) {
      const file = fileOf(url);
      if (!file.startsWith(`${certificate.name}.`) || !file.endsWith('.webp')) problems.push(`${where}: the certificate's image "${url}" is not a WebP re-encoded from ${certificate.name} (expected /_astro/${certificate.name}.<hash>.webp)`);
    }
    if (!alt || a.alt !== textOf(alt)) problems.push(`${where}: the certificate's alt text is ${JSON.stringify(a.alt ?? null)}, expected ${JSON.stringify(alt)}`);
    const [w, h] = [Number(a.width), Number(a.height)];
    const height = (w * certificate.height) / certificate.width;
    if (!(w > 0 && h > 0) || Math.abs(h - height) > 1) problems.push(`${where}: the certificate is ${a.width ?? '?'} × ${a.height ?? '?'}, expected the proportions of its source, ${certificate.width} × ${certificate.height} (${Number.isFinite(height) ? `${height.toFixed(1)} high at ${w}` : 'a width and a height'})`);
    // Large on a wide screen: what its `sizes` announces at that window, and its `width`.
    const wide = sizeAt(a.sizes ?? '', CERTIFICATE_WIDE.window);
    if (wide === null) problems.push(`${where}: the certificate's sizes ${JSON.stringify(a.sizes ?? '')} give no length in px at a window of ${CERTIFICATE_WIDE.window} px, expected ${CERTIFICATE_WIDE.min}px at least`);
    else if (wide < CERTIFICATE_WIDE.min) problems.push(`${where}: the certificate is served ${wide} px wide at a window of ${CERTIFICATE_WIDE.window} px (its sizes), expected ${CERTIFICATE_WIDE.min} px at least`);
    if (!(w >= CERTIFICATE_WIDE.min)) problems.push(`${where}: the certificate's width is ${a.width ?? '?'}, expected ${CERTIFICATE_WIDE.min} at least, its width on a wide screen`);
  }
  problems.push(...viewProblems(html, all, where, { img, onBoard, alt, view, certificate }));

  // The registration slip's head: the Bureau, its title over its verbs, before the list, and nothing else.
  const heads = all.filter((t) => t.attrs['data-home'] === 'bureau');
  if (heads.length !== 1) problems.push(`${where}: ${heads.length} head(s) of the registration slip [data-home="bureau"], expected exactly one, the Bureau ${JSON.stringify(bureau?.title ?? null)}`);
  else {
    const head = elementOf(html, heads[0]);
    if (head.at < clipboard.close || head.close > slip.at) problems.push(`${where}: the Bureau [data-home="bureau"] is not between the certificate and the list of the registration slip: expected at the head of the slip`);
    const said = (value) => all.filter((t) => t.at > head.at && t.at < head.close && t.attrs['data-home'] === value).map((t) => textOf(inner(html, t).html));
    const [title, motto, lines] = ['bureau-title', 'bureau-motto', 'bureau-line'].map(said);
    if (!bureau?.title || JSON.stringify(title) !== JSON.stringify([textOf(bureau.title)])) problems.push(`${where}: the Bureau's title [data-home="bureau-title"] says ${JSON.stringify(title)}, expected ${JSON.stringify([bureau?.title ?? null])}`);
    if (!bureau?.motto?.length || motto.length !== 1 || JSON.stringify(lines) !== JSON.stringify(bureau.motto.map(textOf))) problems.push(`${where}: the Bureau's verbs [data-home="bureau-line"] are ${JSON.stringify(lines)}, expected ${JSON.stringify(bureau?.motto ?? null)}, in one [data-home="bureau-motto"]`);
    const whole = textOf([bureau?.title, ...(bureau?.motto ?? [])].join(' '));
    if (textOf(head.html) !== whole) problems.push(`${where}: the Bureau says ${JSON.stringify(textOf(head.html))}, expected ${JSON.stringify(whole)}, its title then its verbs, and nothing else`);
  }

  // Its boxes, in order, each a label over its value; the site's texts hold no other.
  const written = Object.keys(registry ?? {}).filter((id) => !REGISTRY_BOXES.includes(id));
  if (written.length) problems.push(`${where}: the site's texts hold the box(es) ${written.map((id) => `home.registry.${id}`).join(', ')}, which the registration slip has not`);
  const boxes = all.filter((t) => t.at > slip.at && t.at < slip.close && 'data-registry' in t.attrs).map((t) => elementOf(html, t));
  const ids = boxes.map((b) => b.attrs['data-registry']);
  if (JSON.stringify(ids) !== JSON.stringify(REGISTRY_BOXES)) problems.push(`${where}: the registration slip's boxes are ${JSON.stringify(ids)}, expected ${JSON.stringify(REGISTRY_BOXES)}, in that order`);
  for (const box of boxes) {
    const id = box.attrs['data-registry'];
    const want = registry?.[id];
    if (!REGISTRY_BOXES.includes(id) || !want) continue;
    const parts = tags(box.html).filter((t) => t.tag === 'dt' || t.tag === 'dd');
    const [dt, dd] = [parts.find((t) => t.tag === 'dt'), parts.find((t) => t.tag === 'dd')];
    if (!dt || !dd || parts.indexOf(dt) > parts.indexOf(dd)) {
      problems.push(`${where}: the box ${id} is not a label (<dt>) over its value (<dd>)`);
      continue;
    }
    const label = textOf(inner(box.html, dt).html);
    if (label !== textOf(want.label ?? '')) problems.push(`${where}: the box ${id} is labelled ${JSON.stringify(label)}, expected ${JSON.stringify(want.label)}`);
    const value = textOf(inner(box.html, dd).html);
    if (id === 'filed') problems.push(...filedProblems(inner(box.html, dd).html, where, org));
    else if (id === 'object') {
      if (dd.attrs['data-home'] !== 'pitch') problems.push(`${where}: the value of the box object is not the pitch [data-home="pitch"]`);
      if (value !== textOf(pitch ?? '')) problems.push(`${where}: the pitch says ${JSON.stringify(value)}, expected ${JSON.stringify(pitch)}`);
    } else if (value !== textOf(want.value ?? '')) problems.push(`${where}: the box ${id} says ${JSON.stringify(value)}, expected ${JSON.stringify(want.value)}`);
  }
  const pitches = all.filter((t) => t.attrs['data-home'] === 'pitch');
  if (pitches.length !== 1) problems.push(`${where}: ${pitches.length} pitch(es) [data-home="pitch"], expected exactly one, in the box object`);
  return problems;
}

/**
 * The px length a `sizes` list gives at a window `width` px wide: its first entry whose media
 * condition that window matches (MEDIA, below), or its last; null when that length is not in px.
 */
export function sizeAt(sizes, width) {
  const px = /^(\d+(?:\.\d+)?)px$/.exec(sizeEntryAt(sizes, width) ?? '');
  return px ? Number(px[1]) : null;
}

/** The length of a `sizes` a window `width` px wide matches, as written; null when none does. */
function sizeEntryAt(sizes, width) {
  for (const entry of splitTop(sizes, ',')) {
    const m = entry.trim().match(/^(\([\s\S]*\))\s+(\S[\s\S]*)$/);
    const [condition, length] = m ? [m[1], m[2]] : [null, entry.trim()];
    if (condition !== null && !mediaMatchesAt(condition, width)) continue;
    return length.trim();
  }
  return null;
}

/**
 * MEDIA: whether a media query list (what follows @media, or a `sizes` condition) matches a window
 * `width` px wide. Read: `min-width`, `max-width` and the range syntax the minifier writes
 * (`width>=1024px`, `360px<width<=900px`), in px (an em or a rem 16 px), `screen`, `all`; any other
 * feature (`prefers-reduced-motion`…) is not taken to match: such a rule is not the geometry's.
 */
export function mediaMatchesAt(query, width) {
  const px = (t) => {
    const x = t?.trim().match(/^(\d+(?:\.\d+)?)(px|r?em)$/);
    return x ? parseFloat(x[1]) * (x[2] === 'px' ? 1 : 16) : null;
  };
  const holds = (a, op, b) => ({ '<': a < b, '<=': a <= b, '>': a > b, '>=': a >= b, '=': a === b })[op] ?? false;
  const flip = { '<': '>', '<=': '>=', '>': '<', '>=': '<=', '=': '=' };
  return splitTop(query, ',').some((alt) => {
    const q = alt.trim().toLowerCase().replace(/^only\s+/, '');
    const rest = q.replace(/\([^()]*\)/g, '').replace(/\band\b/g, '').trim();
    if (rest && !/^(screen|all)$/.test(rest)) return false;
    const features = [...q.matchAll(/\(([^()]*)\)/g)].map((m) => m[1].trim());
    return features.every((f) => {
      const classic = f.match(/^(min|max)-width\s*:\s*(\S+)$/);
      if (classic) {
        const v = px(classic[2]);
        return v !== null && (classic[1] === 'min' ? width >= v : width <= v);
      }
      const parts = f.split(/\s*(<=|>=|<|>|=)\s*/);
      const i = parts.indexOf('width');
      if (i < 0 || parts.length < 3) return false;
      let ok = true;
      if (i >= 2) {
        const v = px(parts[i - 2]);
        ok &&= v !== null && holds(width, flip[parts[i - 1]], v);
      }
      if (i + 2 < parts.length) {
        const v = px(parts[i + 2]);
        ok &&= v !== null && holds(width, parts[i + 1], v);
      }
      return ok;
    });
  });
}

/** Whether a rule's at-rules apply at a window `width` px wide (@media read by MEDIA; the others always). */
const appliesAt = (at, width) => at.every((prelude) => !/^@media\b/i.test(prelude) || mediaMatchesAt(prelude.replace(/^@media\s*/i, ''), width));

/** A selector as the sources write it, without Astro's scope attribute. */
const bare = (selector) => selector.replace(/\[data-astro-cid-[\w-]+\]/g, '').replace(/\s+/g, ' ').trim();

/** The tokens of a CSS value, split on its top-level spaces. */
const tokensOf = (value) => splitTop(value.trim().replace(/\s+/g, ' '), ' ').map((t) => t.trim()).filter(Boolean);

/**
 * A length in px (`12px`, `0`, a rem or an em 16 px), or a `min()`, `max()`, `clamp()` of them, an
 * `env()` its fallback (0 without one): null when it cannot be read (a percentage, a viewport unit).
 * `clamp()`'s bounds are what `bound` asks: its `max` (its third), or its `min` (its first).
 */
export function pxOf(value, bound = 'max') {
  const v = value.trim().toLowerCase();
  if (v === '0') return 0;
  const n = v.match(/^(-?\d+(?:\.\d+)?)(px|r?em)$/);
  if (n) return parseFloat(n[1]) * (n[2] === 'px' ? 1 : 16);
  const f = v.match(/^(min|max|clamp|env)\(([\s\S]*)\)$/);
  if (!f) return null;
  const args = splitTop(f[2], ',').map((x) => x.trim());
  if (f[1] === 'env') return args.length > 1 ? pxOf(args[1], bound) : 0;
  if (f[1] === 'clamp') return args.length === 3 ? pxOf(bound === 'max' ? args[2] : args[0], bound) : null;
  const read = args.map((x) => pxOf(x, bound));
  // A min() of lengths, one unreadable: at most the readable ones' least (the largest it can be).
  if (f[1] === 'min') return bound === 'max' && read.some((x) => x !== null) ? Math.min(...read.filter((x) => x !== null)) : read.includes(null) ? null : Math.min(...read);
  return read.includes(null) ? null : Math.max(...read);
}

/** The horizontal sum (left plus right) of a `padding` shorthand, in px; null when unreadable. */
function horizontalPadding(value) {
  const t = tokensOf(value);
  const [right, left] = t.length === 1 ? [t[0], t[0]] : t.length === 2 || t.length === 3 ? [t[1], t[1]] : [t[1], t[3]];
  const [r, l] = [pxOf(right ?? ''), pxOf(left ?? '')];
  return r === null || l === null ? null : r + l;
}

/** The weight in `fr` of a grid track (`2fr`, `minmax(0, 2fr)`), or null. */
const frOf = (track) => {
  const m = track.trim().match(/^(?:minmax\(\s*[^,]+,\s*)?(\d+(?:\.\d+)?)fr\s*\)?$/i);
  return m ? Number(m[1]) : null;
};

/**
 * The problems of the exhibit's geometry and of the pitch's size (THE EXHIBIT'S GEOMETRY, above).
 * @param {string} css the stylesheets the home page is served with, and its own styles
 * @param {string} where the page, for the messages
 * @param {{ sizes?: string }} [img] the certificate's attributes: its `sizes` against the CSS
 * @returns {string[]}
 */
export function exhibitStyleProblems(css, where, img = {}) {
  const problems = [];
  const rules = cssRules(css);
  // The value the cascade gives `property` (or one of `properties`, the last set winning) on the
  // element of class `subject` alone at a window `width` px wide: base rules and matching media.
  const valueOf = (subject, properties, width) => {
    let got = null;
    for (const { selectors, declarations, at } of rules) {
      if (!appliesAt(at, width) || !selectors.some((s) => bare(s) === subject)) continue;
      for (const d of declarations) if (properties.includes(d.property)) got = d;
    }
    return got;
  };

  // The columns: the certificate's the widest, wherever the exhibit has two.
  let sideBySide = 0;
  for (const { selectors, declarations, at } of rules) {
    if (!selectors.some((s) => bare(s) === '.exhibit')) continue;
    for (const d of declarations.filter((x) => x.property === 'grid-template-columns')) {
      const tracks = tokensOf(d.value);
      if (tracks.length < 2) continue;
      sideBySide++;
      const rule = `\`.exhibit\`${at.length ? ` ${at.join(' ')}` : ''}`;
      const [a, b] = tracks.map(frOf);
      if (tracks.length !== 2 || a === null || b === null) problems.push(`${where}: the exhibit's columns (${rule}) are \`${d.value}\`: expected two, the certificate's and the slip's, each in fr`);
      else if (!(a > b)) problems.push(`${where}: the certificate's column is not the widest (${rule}: \`${d.value}\`, ${a}fr for the certificate, ${b}fr for the slip)`);
    }
  }
  if (!sideBySide) problems.push(`${where}: no rule lays the exhibit in two columns (\`.exhibit\`, grid-template-columns), expected the certificate beside its slip on a wide screen`);

  // The certificate's width at a wide window, laid out from the CSS.
  const W = CERTIFICATE_WIDE.window;
  const read = (subject, properties, parse, fallback) => {
    const d = valueOf(subject, properties, W);
    if (!d) return fallback;
    const v = parse(d);
    if (v === null) problems.push(`${where}: \`${subject}\` ${d.property}: ${d.value} cannot be read at a window of ${W} px`);
    return v;
  };
  const homeMax = read('.home', ['max-width'], (d) => pxOf(d.value), W);
  const homePad = read('.home', ['padding', 'padding-left', 'padding-right'], (d) => (d.property === 'padding' ? horizontalPadding(d.value) : null), 0);
  const columns = read('.exhibit', ['grid-template-columns'], (d) => {
    const t = tokensOf(d.value).map(frOf);
    return t.length === 2 && !t.includes(null) ? t : null;
  }, null);
  const gap = read('.exhibit', ['gap', 'column-gap'], (d) => pxOf(tokensOf(d.value).pop() ?? ''), 0);
  const exhibitPad = read('.exhibit', ['padding'], (d) => horizontalPadding(d.value), 0);
  const stageWidth = valueOf('.stage', ['width'], W);
  const stageMax = read('.stage', ['max-width'], (d) => (d.value.trim() === 'none' ? Infinity : pxOf(d.value)), Infinity);
  const stagePad = read('.stage', ['padding'], (d) => horizontalPadding(d.value), 0);
  const boardPad = read('.clipboard', ['padding'], (d) => horizontalPadding(d.value), 0);
  const openPad = read('.certificate-open', ['padding'], (d) => horizontalPadding(d.value), 0);
  if (columns === null) problems.push(`${where}: the exhibit is not in two columns at a window of ${W} px: the certificate's width there cannot be read`);
  else if ([homeMax, homePad, gap, exhibitPad, stageMax, stagePad, boardPad, openPad].every((x) => x !== null)) {
    const content = Math.min(W, homeMax) - homePad - exhibitPad;
    const column = ((content - gap) * columns[0]) / (columns[0] + columns[1]);
    // The stage: its column, or a cap of its own (`min(100%, Npx)`, a max-width).
    const sw = stageWidth?.value.trim().toLowerCase() ?? '100%';
    const cap = sw === '100%' || sw === 'auto' ? Infinity : /^min\(/.test(sw) ? pxOf(sw) : pxOf(sw);
    if (cap === null) problems.push(`${where}: \`.stage\` width: ${stageWidth.value} cannot be read at a window of ${W} px`);
    else {
      const width = Math.min(column, cap, stageMax) - stagePad - boardPad - openPad;
      if (width < CERTIFICATE_WIDE.min) problems.push(`${where}: the CSS lays the certificate out ${width.toFixed(1)} px wide at a window of ${W} px, expected ${CERTIFICATE_WIDE.min} px at least`);
      const announced = img.sizes === undefined ? null : sizeAt(img.sizes, W);
      if (announced !== null && Math.abs(announced - width) > 2) problems.push(`${where}: the certificate's sizes announce ${announced} px at a window of ${W} px, where the CSS lays it out ${width.toFixed(1)} px wide`);
    }
  }

  // The pitch: PITCH_MAX px at most, and the largest value of the slip.
  let pitchMin = Infinity;
  let valueMax = 0;
  for (const { selectors, declarations, at } of rules) {
    for (const s of selectors) {
      const subject = bare(s).split(/\s*[\s>+~]\s*/).pop() ?? '';
      const pitch = /^\.pitch(?![-\w])/.test(subject);
      const value = /^\.registry-value(?![-\w])/.test(subject);
      if (!pitch && !value) continue;
      for (const d of declarations.filter((x) => x.property === 'font-size')) {
        const [max, min] = [pxOf(d.value, 'max'), pxOf(d.value, 'min')];
        const rule = `\`${bare(s)}\`${at.length ? ` ${at.join(' ')}` : ''}`;
        if (pitch) {
          if (max === null) problems.push(`${where}: the pitch's font-size (${rule}) is ${d.value}: its largest cannot be read, expected ${PITCH_MAX}px at most`);
          else if (max > PITCH_MAX) problems.push(`${where}: the pitch (${rule}) is up to ${max} px (font-size: ${d.value}), expected ${PITCH_MAX} px at most`);
          if (min !== null) pitchMin = Math.min(pitchMin, min);
        } else if (max !== null) valueMax = Math.max(valueMax, max);
      }
    }
  }
  if (pitchMin < Infinity && pitchMin <= valueMax) problems.push(`${where}: the pitch can be ${pitchMin} px, a value of the slip ${valueMax} px: expected the pitch the largest value of the slip`);
  return problems;
}

/** The text an element's content gives its name: its text, each image's alt text in its place. */
const contentNameOf = (html) => textOf(html.replace(/<img\b[^>]*>/gi, (img) => ` ${tags(img)[0]?.attrs.alt ?? ''} `));

/** An attribute's value as a name: null when it holds no text (accname ignores it then). */
const nameAttribute = (value) => (value !== undefined && value.trim() ? value.trim() : null);

/**
 * The accessible name of an element (`open`, an element of `elementOf`) as accname computes it, for
 * what the page builds: its `aria-labelledby` first — each element it names, in its order, by its
 * `aria-label`, an image by its alt text, else by its content, the element itself included (accname
 * does not follow `aria-labelledby` again from an element it names, so the element's own
 * `aria-label` counts there), joined by a space —, else its `aria-label`, else its content.
 */
export function accessibleNameOf(html, all, open) {
  const nameOf = (el) => nameAttribute(el.attrs['aria-label']) ?? (el.tag === 'img' ? (el.attrs.alt ?? '') : contentNameOf(elementOf(html, el).html));
  const ids = (open.attrs['aria-labelledby'] ?? '').split(/\s+/).filter(Boolean);
  const named = ids.map((id) => all.find((t) => t.attrs.id === id)).filter(Boolean);
  if (named.length) return named.map(nameOf).map((n) => n.trim()).filter(Boolean).join(' ');
  return nameOf(open).trim();
}

/**
 * The problems of the certificate's enlarged view (THE EXHIBIT, above): the button the certificate
 * is, the view it opens, its image, its close button.
 */
function viewProblems(html, all, where, { img, onBoard, alt, view, certificate }) {
  const problems = [];
  if (!view?.open || !view?.close) problems.push(`${where}: the names of the enlarged view's buttons are missing (home.certificateView: open ${JSON.stringify(view?.open ?? null)}, close ${JSON.stringify(view?.close ?? null)})`);
  // The button the certificate is, on the clipboard.
  const opener = img && all.filter((t) => t.tag === 'button' && onBoard(t)).map((t) => elementOf(html, t)).find((b) => b.at < img.at && img.at < b.close);
  if (!opener) {
    if (img) problems.push(`${where}: the certificate is not in a <button> on its clipboard, expected the button that opens its enlarged view`);
    return problems;
  }
  if (!('data-home-certificate-open' in opener.attrs)) problems.push(`${where}: the certificate's button is not marked data-home-certificate-open`);
  const parts = [[view?.open, 'home.certificateView.open'], [alt, "the certificate's alt text, home.certificateAlt"]].filter(([text]) => text);
  if (parts.length) {
    const name = accessibleNameOf(html, all, opener);
    const missing = parts.filter(([text]) => !name.includes(textOf(text)));
    if (missing.length) problems.push(`${where}: the certificate's button is named ${JSON.stringify(name)}, expected a name holding ${missing.map(([text, what]) => `${JSON.stringify(text)} (${what})`).join(' and ')}`);
  }
  const id = opener.attrs.popovertarget;
  const targets = id ? all.filter((t) => t.attrs.id === id) : [];
  const target = targets.length === 1 ? targets[0] : null;
  if (!id || !target || !('popover' in target.attrs)) {
    problems.push(`${where}: the certificate's button is not tied to its enlarged view: popovertarget ${JSON.stringify(id ?? null)} names ${targets.length} element(s)${targets.length === 1 ? ' without popover' : ''}, expected the one popover [data-home-certificate-view]`);
    return problems;
  }
  if ((opener.attrs.popovertargetaction ?? 'toggle') === 'hide') problems.push(`${where}: the certificate's button only hides its enlarged view (popovertargetaction="hide"), expected it to open it`);
  if (!('data-home-certificate-view' in target.attrs)) problems.push(`${where}: the enlarged view #${id} is not marked data-home-certificate-view`);
  if (!['', 'auto'].includes(target.attrs.popover)) problems.push(`${where}: the enlarged view is popover="${target.attrs.popover}", expected auto: Escape and a click outside close it`);
  const box = elementOf(html, target);
  const within = (t) => t.at > box.at && t.at < box.close;
  // Its image: the certificate at its native width, a WebP of its source, fetched when shown.
  const fulls = all.filter((t) => t.tag === 'img' && within(t) && 'data-home-certificate-full' in t.attrs);
  if (fulls.length !== 1) problems.push(`${where}: the enlarged view holds ${fulls.length} image(s) marked data-home-certificate-full, expected exactly one, the certificate`);
  else {
    const a = fulls[0].attrs;
    for (const url of filesOf(a)) {
      const file = fileOf(url);
      if (!file.startsWith(`${certificate.name}.`) || !file.endsWith('.webp')) problems.push(`${where}: the enlarged certificate's image "${url}" is not a WebP re-encoded from ${certificate.name} (expected /_astro/${certificate.name}.<hash>.webp)`);
    }
    const [w, h] = [Number(a.width), Number(a.height)];
    if (w !== certificate.width || Math.abs(h - certificate.height) > 1) problems.push(`${where}: the enlarged certificate is ${a.width ?? '?'} × ${a.height ?? '?'}, expected its native size, ${certificate.width} × ${certificate.height}`);
    if (a.loading !== 'lazy') problems.push(`${where}: the enlarged certificate is loading=${JSON.stringify(a.loading ?? null)}, expected "lazy": fetched only when the view opens`);
    if (!alt || a.alt !== textOf(alt)) problems.push(`${where}: the enlarged certificate's alt text is ${JSON.stringify(a.alt ?? null)}, expected ${JSON.stringify(alt)}`);
  }
  // Its close button, shown, named in the reader's words.
  const closers = all.filter((t) => t.tag === 'button' && within(t) && 'data-home-certificate-close' in t.attrs).map((t) => elementOf(html, t));
  if (closers.length !== 1) problems.push(`${where}: the enlarged view holds ${closers.length} close button(s) [data-home-certificate-close], expected exactly one`);
  else {
    const [close] = closers;
    if (close.attrs.popovertarget !== id || close.attrs.popovertargetaction !== 'hide') problems.push(`${where}: the close button does not hide the enlarged view (popovertarget ${JSON.stringify(close.attrs.popovertarget ?? null)}, popovertargetaction ${JSON.stringify(close.attrs.popovertargetaction ?? null)}), expected "${id}" and "hide"`);
    const text = textOf(close.html);
    if (view?.close && text !== textOf(view.close)) problems.push(`${where}: the close button says ${JSON.stringify(text)}, expected ${JSON.stringify(view.close)}`);
  }
  return problems;
}

/** The problems of the ON FILE AT box's value: one link, to the organisation, its text the reader's, in the same tab. */
function filedProblems(value, where, org) {
  const links = tags(value).filter((t) => t.tag === 'a');
  if (links.length !== 1) return [`${where}: the box filed holds ${links.length} link(s), expected one, to the organisation ${JSON.stringify(org?.url ?? null)}`];
  const link = elementOf(value, links[0]);
  const problems = [];
  if (!org?.url || link.attrs.href !== org.url) problems.push(`${where}: the box filed links to ${JSON.stringify(link.attrs.href ?? null)}, expected the organisation, org.url ${JSON.stringify(org?.url ?? null)}`);
  const text = textOf(link.html);
  if (!org?.link || text !== textOf(org.link)) problems.push(`${where}: the box filed's link says ${JSON.stringify(text)}, expected ${JSON.stringify(org?.link ?? null)}`);
  if (link.attrs.target !== undefined) problems.push(`${where}: the box filed's link opens target="${link.attrs.target}", expected the same tab, as the footer's link to the organisation`);
  return problems;
}

/**
 * The problems of the certificate's clipboard (THE CLIPBOARD BARE, above): drawing anything around
 * the certificate, or its clip not biting the certificate's top edge, or biting it more than CLIP_JAW px.
 * @param {string} css the stylesheets the home page is served with, and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function clipboardStyleProblems(css, where) {
  const problems = [...bareProblems(css, '.clipboard', where, 'the certificate\'s clipboard (`.clipboard`)', CLIPBOARD_IMAGE)];
  const rules = cssRules(css);
  // The value the cascade gives `property` (the last of `properties` set) on `subject` at `width` —
  // a selector, or those of an element's classes, in their order of rank.
  const valueOf = (subject, properties, width) => {
    const subjects = [subject].flat();
    let got = null;
    for (const { selectors, declarations, at } of rules) {
      if (!appliesAt(at, width) || !selectors.some((x) => subjects.includes(bare(x)))) continue;
      for (const d of declarations) if (properties.includes(d.property)) got = d;
    }
    return got;
  };
  // The top of a value: a padding's first length, a border's width (none: 0).
  const topOf = (d) => (d === null ? 0 : d.property === 'border' ? pxOf(tokensOf(d.value).find((t) => pxOf(t) !== null) ?? '0') : pxOf(tokensOf(d.value)[0] ?? ''));
  for (const width of CLIP_WIDTHS) {
    const at = `at a window of ${width} px`;
    const position = valueOf('.clipboard-clip', ['position'], width)?.value.trim();
    if (position !== 'absolute') {
      problems.push(`${where}: the certificate's clip (\`.clipboard-clip\`) is position ${position ?? 'static'} ${at}, expected absolute: on the certificate's top edge`);
      continue;
    }
    const top = valueOf('.clipboard-clip', ['top'], width);
    const height = valueOf('.clipboard-clip', ['height'], width);
    const [t, h] = [top && pxOf(top.value), height && pxOf(height.value)];
    const sizing = (valueOf('.clipboard-clip', ['box-sizing'], width) ?? valueOf('*', ['box-sizing'], width))?.value.trim();
    // Its border is the site's brass clip's (ticket #117, `.z2-brass-clip`), unless its own.
    const border = sizing === 'border-box' ? 0 : topOf(valueOf(['.z2-brass-clip', '.clipboard-clip'], ['border', 'border-top', 'border-top-width'], width));
    const boardPad = topOf(valueOf('.clipboard', ['padding', 'padding-top'], width));
    const openPad = topOf(valueOf('.certificate-open', ['padding', 'padding-top'], width));
    if ([t, h, border, boardPad, openPad].some((v) => v === null || v === undefined)) {
      problems.push(`${where}: the certificate's clip cannot be laid out ${at}: its top, its height, or the top paddings of \`.clipboard\` and \`.certificate-open\` (in px)`);
      continue;
    }
    const jaw = t + h + border - boardPad - openPad;
    if (!(jaw > 0)) problems.push(`${where}: the certificate's clip ends ${(-jaw).toFixed(1)} px above the certificate ${at}: it no longer bites its top edge`);
    else if (jaw > CLIP_JAW + 1e-6) problems.push(`${where}: the certificate's clip bites ${jaw.toFixed(1)} px into the certificate ${at}, expected ${CLIP_JAW} px at most (over its worn border, above its text)`);
  }
  return problems;
}

/** The properties that crop an image, and those that set its proportions. */
const CROPS = ['object-position', 'clip-path', 'clip', 'mask', 'mask-image', '-webkit-mask', '-webkit-mask-image'];

/**
 * The problems of the certificate's style (THE CERTIFICATE WHOLE, above).
 * @param {string} css the stylesheets the home page is served with, and its own styles
 * @param {string} where the page, for the messages
 * @param {{ width: number, height: number }} [certificate] the size of its source
 * @returns {string[]}
 */
export function certificateStyleProblems(css, where, certificate = HOME_CERTIFICATE) {
  const problems = [];
  const ratio = certificate.width / certificate.height;
  for (const { selectors, declarations, at } of cssRules(css)) {
    for (const s of selectors) {
      const subject = s.replace(/\[data-astro-cid-[\w-]+\]/g, '').trim().split(/\s*[\s>+~]\s*/).pop() ?? '';
      if (!/\.certificate(?![-\w])/.test(subject)) continue;
      const rule = `\`${s.replace(/\[data-astro-cid-[\w-]+\]/g, '')}\`${at.length ? ` ${at.join(' ')}` : ''}`;
      for (const { property, value } of declarations) {
        const v = value.replace(/!\s*important/i, '').trim().toLowerCase();
        if (property === 'object-fit' && v !== 'contain') problems.push(`${where}: the certificate (${rule}) has object-fit: ${value}, which may crop it: expected it whole (none, or contain)`);
        if (CROPS.includes(property) && !/^(none|auto|initial|unset|50% 50%|center|center center)$/.test(v)) problems.push(`${where}: the certificate (${rule}) has ${property}: ${value}: it is cropped`);
        if (property === 'height' && v !== 'auto') problems.push(`${where}: the certificate (${rule}) has height: ${value}, expected auto: its height is its proportions'`);
        if (property === 'max-height' && v !== 'none') problems.push(`${where}: the certificate (${rule}) has max-height: ${value}: it changes its proportions on a short screen`);
        if (property === 'aspect-ratio' && v !== 'auto') {
          const n = v.replace(/^auto\s+/, '').split('/').map((x) => parseFloat(x));
          const r = n.length === 2 ? n[0] / n[1] : n[0];
          if (!(Math.abs(r - ratio) <= ratio / certificate.height)) problems.push(`${where}: the certificate (${rule}) has aspect-ratio: ${value}, expected its own, ${certificate.width} / ${certificate.height}`);
        }
      }
    }
  }
  return problems;
}

// --- The rules that reach an element of the page ---------------------------------------------------

/** A state of an element, or of the page: such a rule is not the layout at rest. */
const STATE = /:(hover|active|focus-visible|focus-within|focus|visited|target|popover-open)(?![-\w])/;

/**
 * The cascade of `css` on the elements of a page: `reaching(node, pseudo)`, the rules that reach the
 * element (or its `::before`, `::after`), the winner last, each { at, state, declarations }; and
 * `at(node, width, pseudo)`, those of them that apply at rest at a window `width` px wide, their
 * @container kept in `at`.
 */
function cascadeOf(css) {
  const rules = cssRules(css).flatMap(({ selectors, declarations, at }, order) =>
    selectors.map((s) => {
      const pseudo = s.match(/::?(before|after)$/i)?.[1].toLowerCase() ?? '';
      const selector = pseudo ? s.replace(/::?(before|after)$/i, '') : s;
      return { selector: selector || '*', pseudo, declarations, at, order, spec: specificity(s), state: STATE.test(s) };
    }),
  );
  const known = new Map();
  const reaching = (node, pseudo = '') => {
    if (!known.has(node)) known.set(node, new Map());
    const of = known.get(node);
    if (!of.has(pseudo)) {
      const path = pathOf(node);
      const own = rules.filter((r) => r.pseudo === pseudo && selectorMatches(r.selector, path, path.length - 1));
      own.sort((a, b) => higher(a.spec, b.spec) || a.order - b.order);
      // A style="" wins over every rule.
      if (!pseudo && node.attrs.style) own.push(...cssRules(`x{${node.attrs.style}}`).map((r) => ({ ...r, state: false })));
      of.set(pseudo, own);
    }
    return of.get(pseudo);
  };
  // Each prelude read once per width; the rules of an element kept for the last width asked.
  const met = new Map();
  const meets = (prelude, width) => {
    const key = `${width} ${prelude}`;
    if (!met.has(key)) met.set(key, appliesAt([prelude], width));
    return met.get(key);
  };
  const last = new Map();
  const at = (node, width, pseudo = '') => {
    const own = reaching(node, pseudo);
    const kept = last.get(own);
    if (kept?.width === width) return kept.rules;
    const applied = own.filter((r) => !r.state && r.at.every((prelude) => meets(prelude, width))).map((r) => (r.at.length ? { ...r, at: r.at.filter((prelude) => /^@container\b/i.test(prelude)) } : r));
    last.set(own, { width, rules: applied });
    return applied;
  };
  /** The value the cascade gives the last set of `properties`, outside any @container, or null. */
  const valueOf = (node, properties, width, pseudo = '') =>
    at(node, width, pseudo).filter((r) => !r.at.length).flatMap((r) => r.declarations).filter((d) => properties.includes(d.property)).pop() ?? null;
  return { reaching, at, valueOf };
}

/** What takes an element out of sight: a property, and its values that do. */
const HIDES = [
  ['display', /^none$/],
  ['visibility', /^(hidden|collapse)$/],
  ['opacity', /^(0*\.)?0+%?$/],
  ['clip', /^(?!auto$)/],
  ['clip-path', /^(?!none$)/],
  ...['width', 'height', 'max-width', 'max-height'].map((property) => [property, /^(0*(\.\d+)?|0*1(\.0+)?)px$|^0+(\.0+)?(%|[a-z]+)?$/]),
];

/**
 * The problems of the home page's title as its CSS shows it (THE PLATE, above): at rest, at every
 * width, no rule that reaches the <h1>, an element around it, the plate or the plate's link takes it
 * out of sight — not displayed, not visible, transparent, clipped, or a box of 1 px at most, the ways
 * a text is kept for screen readers only.
 * @param {string} html the home page
 * @param {string} css the stylesheets the home page is served with, and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function homeTitleShownProblems(html, css, where) {
  const nodes = elementsOf(html);
  const title = nodes.find((n) => n.tag === 'h1');
  if (!title) return []; // homePlateProblems says it
  const plate = nodes.find((n) => 'data-home-plate' in n.attrs && pathOf(n).includes(title));
  const { valueOf } = cascadeOf(css);
  const widths = widthsOf(css);
  const { say, list } = byWidth(widths);
  for (const width of widths) {
    for (const node of pathOf(plate ?? title)) {
      for (const [property, off] of HIDES) {
        const v = lower(valueOf(node, [property], width));
        if (v !== null && off.test(v)) say(`${where}: the <h1> is hidden (${node === title ? '' : `<${node.tag} class="${node.attrs.class ?? ''}">, `}${property}: ${v})`, width);
      }
    }
  }
  return list();
}

/** Problems said once, each with the widths it was found at (every one of `widths`: said so). */
function byWidth(widths) {
  const found = new Map();
  return {
    say: (text, width) => (found.has(text) ? found.get(text).push(width) : found.set(text, [width])),
    list: () => [...found].map(([text, at]) => `${text} — at ${at.length === widths.length ? 'every width read' : `${at.length > 6 ? `${at.length} widths from ${at[0]} to ${at[at.length - 1]}` : at.join(', ')} px`}`),
  };
}

const lower = (d) => d?.value.trim().toLowerCase() ?? null;

/** The four sides of a shorthand (`inset`, `margin`, `padding`): top, right, bottom, left. */
const sidesOf = (value) => {
  const [t, r = t, b = t, l = r] = tokensOf(value);
  return { top: t, right: r, bottom: b, left: l };
};

/**
 * The problems of the registration slip's matter (THE REGISTRATION SLIP'S MATTER, above).
 * @param {string} html the home page
 * @param {string} css the stylesheets the home page is served with, and its own styles
 * @param {string} where the page, for the messages
 * @param {Parameters<typeof perforationProblems>[2]} pieces the sizes of the strip's three pieces
 * @returns {string[]}
 */
export function registrySlipProblems(html, css, where, pieces) {
  const nodes = elementsOf(html);
  const childrenOf = (node) => nodes.filter((n) => n.parent === node);
  const marked = (name) => nodes.filter((n) => name in n.attrs);
  const slips = marked('data-home-slip');
  const strips = marked('data-home-strip');
  const sheets = nodes.filter((n) => n.attrs['data-home'] === 'registry');
  if (slips.length !== 1 || strips.length !== 1 || sheets.length !== 1) return [`${where}: ${slips.length} registration slip(s) [data-home-slip], ${strips.length} perforated strip(s) [data-home-strip], ${sheets.length} sheet(s) [data-home="registry"], expected one of each: the slip is its strip and its sheet`];
  const [[wrap], [strip], [sheet]] = [slips, strips, sheets];
  const box = strip.parent;
  const head = childrenOf(wrap)[0] ?? null;

  // THE PAGE.
  const problems = [];
  const held = childrenOf(box);
  if (box.parent !== wrap || childrenOf(wrap).length !== 2 || head?.attrs['data-home'] !== 'bureau' || childrenOf(wrap)[1] !== box || wrap.text || held.length !== 2 || held[0] !== strip || held[1] !== sheet) {
    return [`${where}: the registration slip does not hold its head [data-home="bureau"] then a box holding its strip then its sheet, and nothing else (it holds ${childrenOf(wrap).map((n) => `<${n.tag} class="${n.attrs.class ?? ''}">`).join(', ')}, the box ${held.map((n) => `<${n.tag} class="${n.attrs.class ?? ''}">`).join(', ')})`];
  }
  if (strip.attrs['aria-hidden'] !== 'true') problems.push(`${where}: the registration slip's strip is not hidden from a screen reader (aria-hidden="true"): it says nothing`);
  if (strip.text || nodes.some((n) => n.text && pathOf(n).includes(strip))) problems.push(`${where}: the registration slip's strip holds a text, expected none`);
  if (sheet.tag !== 'dl') problems.push(`${where}: the registration slip's sheet is a <${sheet.tag}>, expected the list, a <dl>`);
  for (const child of childrenOf(sheet)) {
    if (!('data-registry' in child.attrs)) problems.push(`${where}: the registration slip's list holds <${child.tag} class="${child.attrs.class ?? ''}">, which is not one of its boxes`);
    else if (childrenOf(child).map((n) => n.tag).join() !== 'dt,dd') problems.push(`${where}: the box ${child.attrs['data-registry']} holds ${childrenOf(child).map((n) => `<${n.tag}>`).join(', ') || 'nothing'}, expected a <dt> then a <dd>: the list is not a valid one`);
  }

  // THE STRIP and THE SHEETS, on the rules that reach them, named as the slip's guards read them.
  const { reaching, at, valueOf } = cascadeOf(css);
  const run = childrenOf(strip)[0] ?? null;
  const sheetName = '.registry';
  const shadowName = '.registry-wrap::before';
  const parts = [
    [strip, '', '.holes'],
    [strip, 'before', '.holes::before'],
    [strip, 'after', '.holes::after'],
    ...(run ? [[run, '', '.holes-run']] : []),
    [sheet, '', sheetName],
    [wrap, 'before', shadowName],
  ];
  const widths = widthsOf(css);
  const { say, list } = byWidth(widths);
  for (const width of widths) {
    const rules = parts.flatMap(([node, pseudo, name]) => at(node, width, pseudo).map((r) => ({ selectors: [name], declarations: r.declarations, at: r.at })));
    const what = `${where}: the registration slip`;
    for (const p of [...stripStyleProblems(rules, what), ...perforationProblems(rules, what, pieces), ...sheetStyleProblems(rules, what, sheetName), ...shadowSheetProblems(rules, what, shadowName)]) say(p, width);
    for (const [node, name] of [[wrap, 'slip'], [box, 'box'], [strip, 'strip'], ...(run ? [[run, 'run of perforations']] : []), [sheet, 'sheet']]) {
      for (const [property, off] of [['display', /^none$/], ['visibility', /^(hidden|collapse)$/], ['opacity', /^(0*\.)?0+%?$/]]) {
        const v = lower(valueOf(node, [property], width));
        if (v !== null && off.test(v)) say(`${what}'s ${name} is not shown (${property}: ${v})`, width);
      }
    }
    // On the left edge, as high as the slip.
    const flow = lower(valueOf(box, ['flex-direction', 'flex-flow'], width)) ?? 'row';
    const items = lower(valueOf(box, ['align-items', 'place-items'], width)) ?? 'normal';
    if (lower(valueOf(box, ['display'], width)) !== 'flex' || /column|reverse|\bwrap\b/.test(flow) || !/^(normal|stretch)$/.test(items)) say(`${what}'s box is not a row of flex that stretches its items (display: ${lower(valueOf(box, ['display'], width))}, ${flow}, align-items: ${items}): the strip is not as high as the slip, on its left edge`, width);
    for (const [properties, rest] of [[['height', 'block-size'], /^auto$/], [['max-height', 'max-block-size'], /^none$/], [['align-self', 'place-self'], /^(auto|normal|stretch)$/], [['order'], /^0$/], [['margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'margin-block', 'margin-inline'], /^0(px)?$/]]) {
      const d = valueOf(strip, properties, width);
      if (d && !rest.test(lower(d))) say(`${what}'s strip has ${d.property}: ${d.value}: it is not as high as the slip, on its left edge`, width);
    }
    // The shadow sheet, offset down and right, behind.
    const inset = { top: null, left: null };
    for (const d of at(wrap, width, 'before').filter((r) => !r.at.length).flatMap((r) => r.declarations)) {
      if (d.property === 'inset') Object.assign(inset, { top: sidesOf(d.value).top, left: sidesOf(d.value).left });
      else if (d.property in inset) inset[d.property] = d.value;
    }
    const placed = lower(valueOf(wrap, ['position'], width, 'before'));
    if (placed !== 'absolute' || !(pxOf(inset.top ?? '') > 0) || !(pxOf(inset.left ?? '') > 0)) say(`${what}'s shadow sheet (\`${shadowName}\`) is not offset down and right behind it (position: ${placed}, top: ${inset.top}, left: ${inset.left})`, width);
  }
  problems.push(...list());
  problems.push(...bureauProblems({ nodes, wrap, head, box, widths }, { reaching, valueOf }, css, where));

  // SQUARE AND STRAIGHT, in every state, under every media query.
  const matter = [[wrap, 'slip'], [head, 'head'], ...childrenOf(head).map((n) => [n, 'double rule']), [box, 'box'], [strip, 'strip'], ...childrenOf(strip).map((n) => [n, 'run of perforations']), [sheet, 'sheet']];
  const ruleName = (r, pseudo) => `\`${bare(r.selector ?? 'style=""')}${pseudo ? `::${pseudo}` : ''}\`${r.at.length ? ` ${r.at.join(' ')}` : ''}`;
  for (const [node, name] of matter) {
    for (const pseudo of ['', 'before', 'after']) {
      const what = pseudo && node === wrap ? 'shadow sheet' : name;
      for (const r of reaching(node, pseudo)) {
        for (const d of r.declarations) {
          if (/^border-([a-z]+-)*radius$/.test(d.property) && !tokensOf(d.value.replace(/\//g, ' ')).every((t) => /^(0*\.?0+(px|%|r?em)?|initial|unset|revert)$/i.test(t))) problems.push(`${where}: the registration slip's ${what} (${ruleName(r, pseudo)}) has ${d.property}: ${d.value}, expected square corners`);
        }
      }
    }
  }
  const path = pathOf(sheet);
  const main = path.findIndex((n) => n.tag === 'main');
  const standing = [...path.slice(Math.max(main, 0)).filter((n) => !matter.some(([p]) => p === n)).map((n) => [n, `holder <${n.tag} class="${n.attrs.class ?? ''}">`]), ...matter];
  for (const [node, name] of standing) {
    for (const pseudo of ['', 'before', 'after']) {
      if (pseudo && !matter.some(([p]) => p === node)) continue;
      for (const r of reaching(node, pseudo)) {
        for (const d of r.declarations) {
          const turned = (d.property === 'transform' && (tilts(d.value) || /var\(/.test(d.value))) || (d.property === 'rotate' && (/var\(/.test(d.value) || tilts(`rotate(${tokensOf(d.value).pop()})`)));
          if (turned) problems.push(`${where}: the registration slip's ${pseudo && node === wrap ? 'shadow sheet' : name} (${ruleName(r, pseudo)}) has ${d.property}: ${d.value}, expected it straight`);
        }
      }
    }
  }
  return problems;
}

/**
 * The problems of the slip's head, the Bureau (THE HEAD, above), on the rules that reach it, its slip and
 * its box.
 */
function bureauProblems({ nodes, wrap, head, box, widths }, { reaching, valueOf }, css, where) {
  const childrenOf = (node) => nodes.filter((n) => n.parent === node);
  const what = `${where}: the head of the registration slip`;
  const problems = [];
  const ruleName = (r) => `\`${bare(r.selector ?? 'style=""')}\`${r.at.length ? ` ${r.at.join(' ')}` : ''}`;
  // On the shell's brown, by its class, and by nothing else.
  if (!(head.attrs.class ?? '').split(/\s+/).includes('shell-ground')) problems.push(`${what} is not on the shell's brown (class shell-ground)`);
  for (const r of reaching(head)) {
    if (/(^|[\s>+~])\.shell-ground$/.test(bare(r.selector ?? ''))) continue;
    for (const d of r.declarations) {
      if (/^background(-|$)/.test(d.property)) problems.push(`${what} (${ruleName(r)}) has ${d.property}: ${d.value}, expected the shell's brown (\`.shell-ground\`) and nothing over it`);
      if (['opacity', 'filter', 'mix-blend-mode'].includes(d.property)) problems.push(`${what} (${ruleName(r)}) has ${d.property}: ${d.value}, which changes the shell's brown: expected none`);
    }
  }
  const frames = childrenOf(head);
  if (frames.length !== 1) return [...problems, `${what} holds ${frames.length} element(s), expected one, its double rule around its title and its verbs`];
  const [frame] = frames;
  const titles = nodes.filter((n) => n.attrs['data-home'] === 'bureau-title');
  if (titles.length !== 1 || titles[0].parent !== frame) return [...problems, `${what} has not its one title [data-home="bureau-title"] in its double rule`];
  const [title] = titles;
  // Never `double`, in any state, under any media query: on the head, its rule, or their pseudo-elements.
  for (const node of [head, frame]) for (const pseudo of ['', 'before', 'after']) for (const r of reaching(node, pseudo)) for (const d of r.declarations) {
    if (/^(border|outline)/.test(d.property) && /\bdouble\b/i.test(d.value)) problems.push(`${what} (${ruleName(r)}) has ${d.property}: ${d.value}: WebKit on macOS draws \`double\` as one thick line, expected two lines of ${BUREAU_RULE.line} px`);
  }

  const { say, list } = byWidth(widths);
  /** The four sides a box property takes at a width, its shorthand then its longhands: px, null unreadable. */
  const sidesAt = (node, property, width, initial = '0') => {
    const out = { top: initial, right: initial, bottom: initial, left: initial };
    for (const r of reaching(node)) {
      if (r.state || !appliesAt(r.at, width)) continue;
      for (const d of r.declarations) {
        if (d.property === property) Object.assign(out, sidesOf(d.value));
        else if (d.property.startsWith(`${property}-`)) {
          const [first, last = first] = tokensOf(d.value);
          const side = d.property.slice(property.length + 1);
          if (side === 'block') Object.assign(out, { top: first, bottom: last });
          else if (side === 'inline') Object.assign(out, { left: first, right: last });
          else if (side in out) out[side] = d.value;
        }
      }
    }
    return out;
  };
  /** The four edges at a width: { width (px, null unreadable), style, colour } a side. */
  const edgesAt = (node, width, pseudo = '') => {
    const none = { width: 'medium', style: 'none', colour: 'currentcolor' };
    const out = Object.fromEntries(['top', 'right', 'bottom', 'left'].map((side) => [side, { ...none }]));
    const read = (value) => {
      const edge = { ...none };
      for (const t of tokensOf(value)) {
        if (/^(none|hidden|solid|dashed|dotted|double|groove|ridge|inset|outset)$/i.test(t)) edge.style = t.toLowerCase();
        else if (/^(thin|medium|thick)$/i.test(t) || pxOf(t) !== null) edge.width = t;
        else edge.colour = t;
      }
      return edge;
    };
    for (const r of reaching(node, pseudo)) {
      if (r.state || !appliesAt(r.at, width)) continue;
      for (const d of r.declarations) {
        const m = d.property.match(/^border(?:-(top|right|bottom|left))?(?:-(width|style|color))?$/);
        if (!m) continue;
        const [, side, part] = m;
        const key = part === 'color' ? 'colour' : part;
        if (side) out[side] = part ? { ...out[side], [key]: d.value.trim() } : read(d.value);
        else if (part) for (const [s, v] of Object.entries(sidesOf(d.value))) out[s] = { ...out[s], [key]: v };
        else for (const s of Object.keys(out)) out[s] = read(d.value);
      }
    }
    for (const e of Object.values(out)) e.width = /^(none|hidden)$/.test(e.style) ? 0 : pxOf(e.width);
    return out;
  };
  const cream = (colour) => {
    const v = colour.trim().toLowerCase();
    return (/^var\(\s*--([\w-]+)\s*\)$/.test(v) ? PALETTE[v.match(/--([\w-]+)/)[1]] : v) === PALETTE.cream;
  };
  for (const width of widths) {
    const read = (node, properties, pseudo = '') => lower(valueOf(node, properties, width, pseudo));
    // As wide as the box, and touching it: a plain block, its two children in its flow.
    const display = read(wrap, ['display']);
    if (display !== null && display !== 'block') say(`${what}: its slip is display ${display}, expected a plain block, the head over the box and nothing between them`, width);
    for (const [node, name] of [[head, 'head'], [box, 'box under it']]) {
      const margins = Object.entries(sidesAt(node, 'margin', width)).filter(([, v]) => pxOf(v) !== 0);
      if (margins.length) say(`${what}: the ${name} has the margin ${margins.map(([side, v]) => `${side} ${v}`).join(', ')}, expected none: the head is as wide as the box and touches it`, width);
      for (const [properties, rest] of [[['width', 'inline-size'], /^(auto|100%)$/], [['max-width', 'max-inline-size'], /^(none|100%)$/], [['min-width', 'min-inline-size'], /^(auto|0(px)?)$/], [['position'], /^(static|relative)$/], [['float'], /^none$/], [['translate'], /^none$/], [['transform'], /^(none|rotate\(0(deg|turn|rad)?\))$/], [['scale'], /^(none|1)$/], [['inset', 'top', 'right', 'bottom', 'left', 'inset-block', 'inset-inline', 'inset-block-start', 'inset-block-end'], /^(auto|0(px)?)(\s+(auto|0(px)?))*$/]]) {
        const v = read(node, properties);
        if (v !== null && !rest.test(v)) say(`${what}: the ${name} has ${properties[0]}: ${v}: the head is no longer as wide as the box, or no longer touches it`, width);
      }
    }
    for (const [node, name] of [[head, 'it'], [frame, 'its double rule'], [title, 'its title']]) {
      for (const [property, off] of [['display', /^none$/], ['visibility', /^(hidden|collapse)$/], ['opacity', /^(0*\.)?0+%?$/]]) {
        const v = read(node, [property]);
        if (v !== null && off.test(v)) say(`${what}: ${name} is not shown (${property}: ${v})`, width);
      }
    }
    const [mine, theirs] = [edgesAt(head, width), edgesAt(box, width)];
    if (mine.bottom.width !== 0) say(`${what} has a bottom edge of ${mine.bottom.width} px, expected none: the box's own top edge closes it`, width);
    if (!(theirs.top.width > 0)) say(`${what}: the box under it has no top edge, expected the slip's edge under the head`, width);
    for (const side of ['left', 'right']) if (mine[side].width === null || mine[side].width !== theirs[side].width) say(`${what} has a ${side} edge of ${mine[side].width} px, the box under it ${theirs[side].width} px: expected the same, one edge down the slip`, width);
    // The double rule: the brown inside the edge, a line, the brown between, a line.
    for (const [side, v] of Object.entries(sidesAt(head, 'padding', width))) if (pxOf(v) !== BUREAU_RULE.inside) say(`${what} leaves ${v} of brown between its ${side} edge and its double rule (padding), expected ${BUREAU_RULE.inside}px`, width);
    for (const [name, edges] of [['first', edgesAt(frame, width)], ['second', edgesAt(frame, width, 'before')]]) {
      for (const [side, e] of Object.entries(edges)) if (e.width !== BUREAU_RULE.line || e.style !== 'solid' || !cream(e.colour)) say(`${what}: the ${name} line of its double rule is ${e.width}px ${e.style} ${e.colour} on the ${side}, expected ${BUREAU_RULE.line}px solid cream`, width);
    }
    const content = read(frame, ['content'], 'before');
    const placed = read(frame, ['position'], 'before');
    const inset = read(frame, ['inset'], 'before');
    const gaps = inset === null ? [null] : Object.values(sidesOf(inset)).map((v) => pxOf(v));
    const [least, most] = BUREAU_RULE.gap;
    if (content === null || /^(none|normal)$/.test(content) || placed !== 'absolute' || read(frame, ['position']) !== 'relative' || gaps.some((g) => g === null || g !== gaps[0] || g < least || g > most)) say(`${what}: the second line of its double rule is not laid inside the first (its ::before: content ${content}, position ${placed}, inset ${inset}, in a rule of position ${read(frame, ['position'])}): expected ${least} to ${most} px of brown between the two, the same on every side`, width);
    // Its title.
    for (const [property, ok, want] of [['font-family', (v) => /^(var\(--font-display\)|['"]?archivo['"]?(,|$))/.test(v ?? ''), 'Archivo (var(--font-display))'], ['font-weight', (v) => v === '900', '900'], ['font-stretch', (v) => v === '125%' || v === 'expanded', '125%']]) {
      const v = read(title, [property]);
      if (!ok(v)) say(`${what}: its title has the ${property} ${v}, expected ${want}`, width);
    }
  }
  problems.push(...list());

  // The title on one line, laid out from the CSS: the page's column, the exhibit's, the slip's, less every
  // edge and padding on the way to it; and smaller than the header's motto.
  const wraps = new Map();
  const fail = (kind, width, text) => (wraps.has(kind) ? wraps.get(kind).widths.push(width) : wraps.set(kind, { text, widths: [width] }));
  const path = pathOf(title);
  const main = path.findIndex((n) => n.tag === 'main');
  const devise = nodes.find((n) => n.attrs['data-shell'] === 'devise' && pathOf(n).some((p) => p.attrs['data-shell'] === 'header'));
  for (const scrollbar of [0, SCROLLBAR]) {
    for (const width of WORDS_WIDTHS) {
      const px = (v, basis) => lengthAt(v, width, basis);
      let room = width - scrollbar;
      for (const [i, node] of path.entries()) {
        if (i < main || room === null) continue;
        const holder = i > main ? path[i - 1] : null;
        const columns = holder && valueOf(holder, ['display'], width)?.value === 'grid' ? tokensOf(valueOf(holder, ['grid-template-columns'], width)?.value ?? '1fr') : ['1fr'];
        if (columns.length > 1) {
          // Its track, in fr: the exhibit's certificate and slip.
          const fr = columns.map(frOf);
          const gap = px(tokensOf(valueOf(holder, ['gap', 'column-gap'], width)?.value ?? '0').pop());
          const at = childrenOf(holder).indexOf(path[i]);
          room = fr.includes(null) || gap === null || at >= fr.length ? null : ((room - gap * (fr.length - 1)) * fr[at]) / fr.reduce((a, b) => a + b, 0);
          if (room === null) break;
        }
        const own = valueOf(node, ['width'], width)?.value ?? 'auto';
        const cap = valueOf(node, ['max-width'], width)?.value ?? 'none';
        const outer = Math.min(own === 'auto' ? room : (px(own, room) ?? NaN), cap === 'none' ? Infinity : (px(cap, room) ?? NaN));
        const pads = sidesAt(node, 'padding', width);
        const edges = edgesAt(node, width);
        const taken = [px(pads.left, room), px(pads.right, room), edges.left.width, edges.right.width];
        room = Number.isNaN(outer) || taken.includes(null) ? null : outer - taken.reduce((a, b) => a + b, 0);
      }
      const size = px(valueOf(title, ['font-size'], width)?.value ?? null);
      const spacing = valueOf(title, ['letter-spacing'], width)?.value ?? 'normal';
      const at = `at ${width} px${scrollbar ? ` with a ${scrollbar} px scrollbar` : ''}`;
      if (room === null || size === null || !/^(normal|0(px|em)?)$/.test(spacing)) {
        fail(`read ${scrollbar}`, width, `${what}: ${at} the room of its title, its size or its tracking cannot be read: whether it holds on one line is not known`);
        continue;
      }
      if (size * BUREAU_TITLE_EMS > room) fail(`line ${scrollbar}`, width, `${what}: ${at} its title is ${+(size * BUREAU_TITLE_EMS).toFixed(1)} px wide (${+size.toFixed(2)} px), over the ${+room.toFixed(1)} px it has: expected on one line`);
      if (width < FULL_FROM || !devise) continue;
      const motto = px(valueOf(devise, ['font-size'], width)?.value ?? null);
      if (motto === null || motto <= size) fail(`size ${scrollbar}`, width, `${what}: ${at} its title is ${+size.toFixed(2)} px, the motto of the full header ${motto === null ? 'unreadable' : `${+motto.toFixed(2)} px`}: expected the motto larger`);
    }
  }
  if (!devise) problems.push(`${what}: no motto [data-shell="devise"] in the full header to hold its title against`);
  for (const { text, widths: at } of wraps.values()) problems.push(at.length > 1 ? `${text} — and so at ${at.length} widths, up to ${at.at(-1)} px` : text);
  return problems;
}

/** The windows the catalog is held two tiles wide at, px (the human's choice, 2026-12-27), from the narrowest. */
export const CATALOG_WIDE = Object.freeze([BREAKPOINTS.desktop, BREAKPOINTS.wide, 1280, 1920]);

/** The columns of the catalog at those windows, the width of a tile and the widest block, px. */
export const CATALOG_TILES = Object.freeze({ columns: 2, min: 370, max: 380, block: 814 });

/** The narrowest window with two columns, px: the site's step (ticket #246). */
export const CATALOG_SPLIT = BREAKPOINTS.desktop;

/** The widest the one column of the catalog is under it, px: a poster's width on a page of 640 px, less the paddings of the page and of the block's body (64 px). */
export const CATALOG_NARROW = 576;

/** The widths of the window the catalog's fit is read at besides, px: from, to, step — and every one the media queries tell apart. */
export const CATALOG_SWEEP = Object.freeze({ from: 320, to: 1920, step: 10 });

/** What the sections' grid may set of these: anything else would place the sections otherwise than one after the other, row by row, from the left. */
const SECTIONS_FLOW = [
  [['grid-auto-flow'], /^row$/],
  [['grid', 'grid-template', 'grid-template-areas'], /^none$/],
  [['columns', 'column-count', 'column-width'], /^auto$/],
  [['justify-items', 'place-items'], /^(\S+ )?(normal|stretch)$/],
  [['direction'], /^ltr$/],
  [['writing-mode'], /^horizontal-tb$/],
];

/** What a section may set of these: anything else would hide it, or take it out of its place. */
const SECTION_PLACE = [
  [['order'], /^0$/],
  [['grid-area', 'grid-row', 'grid-row-start', 'grid-row-end', 'grid-column-start', 'grid-column-end'], /^auto( ?\/ ?auto)*$/],
  [['justify-self', 'place-self'], /^(\S+ )?(auto|normal|stretch)$/],
  [['display'], /^(block|flow-root|grid|flex)$/],
  [['visibility'], /^visible$/],
  [['position'], /^(static|relative)$/],
  [['inset', 'inset-block', 'inset-inline', 'top', 'right', 'bottom', 'left'], /^(auto|0(px)?)$/],
  [['transform', 'translate', 'scale', 'rotate'], /^none$/],
];

/** The columns of a grid as wide as `width`, its gap `gap` px, from its `grid-template-columns`: { count, tile }, tile the width of one; null when it cannot be read. */
function tracksIn(columns, width, gap, items) {
  const repeat = columns.trim().match(/^repeat\(\s*(auto-fill|auto-fit|\d+)\s*,\s*([\s\S]+)\)$/i);
  const track = (repeat ? repeat[2] : null)?.trim();
  const minimum = track?.match(/^minmax\(\s*([^,]+),\s*1fr\s*\)$/i)?.[1];
  const flexible = (t) => /^(1fr|minmax\(\s*0(px)?\s*,\s*1fr\s*\))$/i.test(t);
  let count;
  let least = 0;
  if (!repeat) {
    const tracks = tokensOf(columns);
    if (!tracks.length || !tracks.every(flexible)) return null;
    count = tracks.length;
  } else if (/^\d+$/.test(repeat[1])) {
    if (!flexible(track)) return null;
    count = Number(repeat[1]);
  } else {
    least = minimum === undefined ? null : lengthAt(minimum, width, width);
    if (!(least > 0)) return null;
    count = Math.max(1, Math.floor((width + gap) / (least + gap)));
    // auto-fit drops the columns no tile is in.
    if (/^auto-fit$/i.test(repeat[1])) count = Math.max(1, Math.min(count, items));
  }
  return { count, tile: Math.max(least, (width - gap * (count - 1)) / count) };
}

/**
 * The catalog of the home page, to lay out from the CSS: its shelves (`grids`, in the order of the
 * page), `layout(W, scrollbar)` — the block, the columns of the sections and each shelf at a window `W`
 * px wide, a classic scrollbar of `scrollbar` px taken from the page (a media query and a `vw` count
 * it); throws on a value it cannot read —, `misplaced(W)`; or { problem } when the page has no such
 * catalog.
 * @param {string} html the home page
 * @param {string} css the stylesheets the home page is served with, and its own styles
 * @param {string} where the page, for the messages
 */
function catalogOf(html, css, where) {
  const nodes = elementsOf(html);
  const catalogs = nodes.filter((n) => n.attrs['data-home'] === 'catalog');
  if (catalogs.length !== 1) return { problem: `${where}: ${catalogs.length} catalog(s) [data-home="catalog"], expected exactly one` };
  const [catalog] = catalogs;
  const blocks = nodes.filter((n) => n.attrs['data-block'] === 'block');
  const grids = nodes.filter((n) => n.classes.includes('tiles') && pathOf(n).includes(catalog));
  if (blocks.length !== 1 || !pathOf(blocks[0]).includes(catalog)) return { problem: `${where}: ${blocks.length} block(s) on the page, expected exactly one, in the catalog [data-home="catalog"]` };
  if (!grids.length) return { problem: `${where}: the catalog holds no shelf of tiles (.tiles)` };
  // The sections, each a shelf: its title over its grid of tiles; their own grid holds nothing else.
  const childrenOf = (node) => nodes.filter((n) => n.parent === node);
  const sections = grids.map((grid) => grid.parent);
  const holder = sections[0].parent;
  const strangers = childrenOf(holder).filter((n) => !sections.includes(n));
  if (new Set(sections).size !== grids.length || sections.some((n) => n.parent !== holder)) return { problem: `${where}: the catalog's sections are not one grid of tiles (.tiles) each, side by side in one element` };
  if (strangers.length || holder.text) return { problem: `${where}: the catalog's sections are held with ${strangers.length ? strangers.map((n) => `<${n.tag} class="${n.attrs.class ?? ''}">`).join(', ') : `the text ${JSON.stringify(holder.text)}`}, expected nothing but them: an empty case stays empty` };
  const products = grids.map((grid) => childrenOf(grid).length);
  const { valueOf } = cascadeOf(css);
  const named = (node) => node.classes.filter((c) => !/^astro-/.test(c)).map((c) => `.${c}`).join('') || node.tag;

  /** The columns of `node`, `width` px wide inside: { count, tile } (tracksIn); one column when it is no grid, or a grid without columns. */
  const columnsOf = (node, width, W, items) => {
    const display = valueOf(node, ['display'], W);
    if (!/^(block|flow-root|grid)$/.test(lower(display) ?? 'block')) throw new Error(`\`${named(node)}\` display: ${display.value}`);
    const columns = valueOf(node, ['grid-template-columns'], W);
    if (lower(display) !== 'grid' || (lower(columns) ?? 'none') === 'none') return { count: 1, tile: width };
    const gap = valueOf(node, ['gap', 'column-gap', 'grid-gap', 'grid-column-gap'], W);
    const tracks = tracksIn(columns.value, width, gap ? (pxOf(tokensOf(gap.value).pop()) ?? NaN) : 0, items);
    if (!tracks || !Number.isFinite(tracks.tile)) throw new Error(`\`${named(node)}\` grid-template-columns: ${columns.value}, gap: ${gap?.value ?? 'none'}`);
    return tracks;
  };

  /** The box of `node` in a column `basis` px wide, `left` px from the window's: { left, width, content: { left, width } }. */
  const boxOf = (node, basis, left, W) => {
    const unread = (d) => {
      throw new Error(`\`${named(node)}\` ${d.property}: ${d.value}`);
    };
    const read = (d, fallback, keywords = {}) => {
      if (!d) return fallback;
      const v = lower(d);
      if (Object.hasOwn(keywords, v)) return keywords[v];
      const px = lengthAt(v, W, basis);
      return typeof px === 'number' && Number.isFinite(px) ? px : unread(d);
    };
    // One side of a shorthand or its longhand, the last set.
    const side = (property, name) => {
      const d = valueOf(node, [property, `${property}-inline`, `${property}-${name}`], W);
      if (!d || d.property === `${property}-${name}`) return d;
      const values = d.property === property ? sidesOf(d.value)[name] : (tokensOf(d.value)[name === 'left' ? 0 : 1] ?? tokensOf(d.value)[0]);
      return { property: d.property, value: values };
    };
    const margins = ['left', 'right'].map((n) => read(side('margin', n), 0, { auto: 'auto' }));
    const free = basis - margins.reduce((sum, m) => sum + (m === 'auto' ? 0 : m), 0);
    const paddings = ['left', 'right'].map((n) => read(side('padding', n), 0));
    const borders = ['left', 'right'].map((n) => {
      const d = valueOf(node, ['border', `border-${n}`, 'border-width', `border-${n}-width`], W);
      return d ? (pxOf(tokensOf(d.value).find((t) => pxOf(t) !== null) ?? '0') ?? 0) : 0;
    });
    if (lower(valueOf(node, ['box-sizing'], W)) !== 'border-box') unread({ property: 'box-sizing', value: lower(valueOf(node, ['box-sizing'], W)) });
    const set = read(valueOf(node, ['width', 'inline-size'], W), null, { auto: null });
    const most = read(valueOf(node, ['max-width', 'max-inline-size'], W), Infinity, { none: Infinity });
    const inGrid = /^(inline-)?grid$/.test(lower(valueOf(node.parent, ['display'], W)) ?? '');
    // `basis` is its column: a section's is given by the sections' grid (layout); any other grid has one.
    const columns = inGrid && node.parent !== holder ? valueOf(node.parent, ['grid-template-columns'], W) : null;
    if ((lower(columns) ?? 'none') !== 'none' && tracksIn(columns.value, basis, 0, 1)?.count !== 1) unread(columns);
    const width = Math.max(Math.min(set ?? free, most), read(valueOf(node, ['min-width', 'min-inline-size'], W), 0, { auto: 0 }));
    // Its place in its column: its margins auto, else its justify-self in a grid.
    const room = free - width;
    const self = inGrid ? (tokensOf(lower(valueOf(node, ['justify-self', 'place-self'], W)) ?? lower(valueOf(node.parent, ['justify-items', 'place-items'], W)) ?? 'normal').pop()) : 'normal';
    const autos = margins.filter((m) => m === 'auto').length;
    const shift = autos ? (margins[0] === 'auto' ? Math.max(room, 0) / autos : 0) : self === 'center' ? room / 2 : /^(end|flex-end|right)$/.test(self) ? room : 0;
    const x = left + (margins[0] === 'auto' ? 0 : margins[0]) + shift;
    return { left: x, width, column: free, content: { left: x + borders[0] + paddings[0], width: width - borders[0] - borders[1] - paddings[0] - paddings[1] } };
  };

  /** Whether a section takes the whole width of the sections' grid (`1 / -1`), or one case (`auto`). */
  const spansAll = (section, W) => {
    const d = valueOf(section, ['grid-column'], W);
    const v = lower(d)?.replace(/\s+/g, '') ?? 'auto';
    if (v !== 'auto' && v !== '1/-1') throw new Error(`\`${named(section)}\` grid-column: ${d.value}`);
    return v === '1/-1';
  };

  /** The catalog, the columns of its sections and its shelves laid out at a window `W` px wide, a scrollbar in it. */
  const layout = (W, scrollbar = 0) => {
    let block = null;
    let cases = null; // the columns of the sections: { count, tile, width }, tile the width of a case
    const boxes = new Map(); // what the shelves share, laid out once
    const whole = sections.map((section) => spansAll(section, W));
    const shelves = grids.map((grid, i) => {
      let at = { left: 0, width: W - scrollbar };
      let fills = true;
      const path = pathOf(grid);
      for (const node of path.slice(path.findIndex((n) => n.tag === 'main'))) {
        if (node === sections[i]) {
          // `auto-fit` keeps every column a section is in: all of them under one of the whole width.
          cases ??= { ...columnsOf(holder, at.width, W, whole.includes(true) ? Infinity : sections.length), width: at.width };
          at = { left: at.left, width: cases.count > 1 && whole[i] ? at.width : cases.tile };
        }
        const box = boxes.get(node) ?? boxOf(node, at.width, at.left, W);
        boxes.set(node, box);
        if (node === catalog) block = { column: box.column };
        if (node === blocks[0]) block = { ...block, left: box.left, width: box.width };
        if (node === sections[i]) fills = Math.abs(box.left - at.left) <= 0.5 && Math.abs(box.width - at.width) <= 0.5;
        at = box.content;
      }
      return { ...columnsOf(grid, at.width, W, products[i]), width: at.width, products: products[i], whole: whole[i], fills };
    });
    return { block, cases, shelves, column: cases.count > 1 ? null : columnOf(boxes, shelves, W) };
  };

  /**
   * The sections' grid of one column in what holds it, { left, width, room: { left, width } }, and `off`, what of a
   * section does not lie from its left edge: a title, a name, a tagline — and a poster, as wide as it.
   */
  const columnOf = (boxes, shelves, W) => {
    const { left, width } = boxes.get(holder).content;
    const off = new Set();
    const aligned = (node, basis, from, whole) => {
      const box = boxOf(node, basis, from, W);
      const set = pathOf(node).slice(pathOf(node).indexOf(holder)).map((n) => valueOf(n, ['text-align'], W)).filter(Boolean).pop();
      const placed = [valueOf(node, ['justify-self', 'place-self'], W), valueOf(node.parent, ['justify-items', 'place-items'], W)];
      const moved = [set, ...placed].some((d) => d && !/^(\S+ )?(auto|normal|stretch|start|left|justify)$/.test(lower(d)));
      if (moved || Math.abs(box.content.left - box.left) > 1.5 + 0.01 || Math.abs(box.left - left) > 0.5 || (whole && Math.abs(box.width - width) > 0.5)) off.add(`\`${named(node)}\``);
      return box;
    };
    for (const [i, section] of sections.entries()) {
      for (const title of childrenOf(section).filter((n) => n !== grids[i])) aligned(title, width, left, false);
      // Tiles side by side are said by their columns.
      for (const tile of shelves[i].count > 1 ? [] : childrenOf(grids[i])) {
        const { content } = aligned(tile, width, left, true);
        for (const part of childrenOf(tile)) aligned(part, content.width, content.left, 'data-catalog-tile' in part.attrs);
      }
    }
    return { left, width, room: boxes.get(holder.parent).content, off };
  };

  /** What takes a section out of its place, or draws in an empty case, at a window `W` px wide. */
  const misplaced = (W) => {
    const out = new Set();
    for (const [nodesOf, allowed] of [[[holder], SECTIONS_FLOW], [sections, SECTION_PLACE]]) {
      for (const node of nodesOf) {
        for (const [properties, rest] of allowed) {
          const d = valueOf(node, properties, W);
          if (d && !rest.test(lower(d))) out.add(`${where}: \`${named(node)}\` has ${d.property}: ${d.value}: the catalog's sections are no longer one after the other, row by row, in the order of the page`);
        }
      }
    }
    for (const pseudo of ['before', 'after']) {
      const d = valueOf(holder, ['content'], W, pseudo);
      if (d && !/^(none|normal)$/.test(lower(d))) out.add(`${where}: \`${named(holder)}::${pseudo}\` is drawn among the catalog's sections: an empty case stays empty`);
    }
    return out;
  };

  return { nodes, grids, layout, misplaced };
}

/**
 * The problems of the catalog's width, of its place, of its columns and of its sections (THE CATALOG,
 * TWO TILES WIDE, above).
 * @param {string} html the home page
 * @param {string} css the stylesheets the home page is served with, and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function catalogLayoutProblems(html, css, where) {
  const { problem, layout, misplaced } = catalogOf(html, css, where);
  if (problem) return [problem];
  const { from, to, step } = CATALOG_SWEEP;
  const widths = [...new Set([...widthsOf(css), CATALOG_SPLIT - 1, CATALOG_SPLIT, ...Array.from({ length: (to - from) / step + 1 }, (_, i) => from + i * step)])].filter((W) => W <= to).sort((a, b) => a - b);
  const { say, list } = byWidth(widths);
  const problems = [];
  for (const W of widths) for (const p of misplaced(W)) say(p, W);
  const several = (s) => s.products > 1;
  try {
    const most = layout(CATALOG_WIDE[CATALOG_WIDE.length - 1]).block.width;
    if (most > CATALOG_TILES.block + 0.01) problems.push(`${where}: the catalog's block is ${most.toFixed(1)} px wide, expected ${CATALOG_TILES.block} px at most`);
    for (const [W, scrollbar] of CATALOG_WIDE.flatMap((w) => [[w, 0], [w, SCROLLBAR]])) {
      const { block, shelves } = layout(W, scrollbar);
      const window = `a window of ${W} px${scrollbar ? ` with a ${scrollbar} px scrollbar` : ''}`;
      const right = W - scrollbar - block.left - block.width;
      if (Math.abs(block.left - right) > 1) problems.push(`${where}: the catalog's block is not centred at ${window}: ${block.left.toFixed(1)} px on its left, ${right.toFixed(1)} px on its right`);
      const said = new Set();
      for (const s of shelves) {
        const columns = several(s) ? CATALOG_TILES.columns : 1;
        if (s.count !== columns || s.tile < CATALOG_TILES.min || s.tile > CATALOG_TILES.max) said.add(`${where}: a shelf of the catalog has ${s.count} column(s) of ${s.tile.toFixed(1)} px at ${window} (the block ${block.width.toFixed(1)} px wide), expected, for ${several(s) ? 'several products' : 'one product'}, ${columns} of ${CATALOG_TILES.min} to ${CATALOG_TILES.max} px`);
      }
      problems.push(...said);
    }
    for (const W of widths) {
      const { block, cases, shelves, column } = layout(W);
      const columns = W >= CATALOG_SPLIT ? CATALOG_TILES.columns : 1;
      const expected = `expected ${columns}: ${CATALOG_TILES.columns} from a window of ${CATALOG_SPLIT} px, for the sections and for the tiles, one under it`;
      if (Math.abs(block.width - Math.min(block.column, most)) > 1) say(`${where}: the catalog's block does not take the width it has, up to ${most.toFixed(1)} px`, W);
      if (shelves.some((s) => s.tile > s.width + 0.01)) say(`${where}: a tile of the catalog is wider than its shelf: it widens the page`, W);
      if (cases.tile > cases.width + 0.01) say(`${where}: a section of the catalog is wider than the block's body: it widens the page`, W);
      if (cases.count !== columns) say(`${where}: the catalog's sections are on ${cases.count} column(s), ${expected}`, W);
      if (shelves.some((s) => several(s) && s.count !== columns)) say(`${where}: the tiles of a section of several products are on ${shelves.find((s) => several(s) && s.count !== columns).count} column(s), ${expected}`, W);
      if (!shelves.every((s) => s.fills)) say(`${where}: a section of the catalog does not fill its case, from its left edge`, W);
      if (cases.count > 1 && shelves.some((s) => !several(s) && s.whole)) say(`${where}: a section of one product takes the whole width, expected one case`, W);
      if (cases.count > 1 && shelves.some((s) => several(s) && !s.whole)) say(`${where}: a section of several products is held in one case, expected the whole width`, W);
      if (columns > 1 || !column) continue;
      for (const scrollbar of [0, SCROLLBAR]) {
        const { left, width, room, off } = scrollbar ? layout(W, scrollbar).column : column;
        const narrow = scrollbar ? ` (the page with a ${scrollbar} px scrollbar)` : '';
        if (Math.abs(width - Math.min(room.width, CATALOG_NARROW)) > 0.5) say(`${where}: the one column of the catalog is not as wide as the block's body, ${CATALOG_NARROW} px at most, under a window of ${CATALOG_SPLIT} px${narrow}`, W);
        if (Math.abs(2 * (left - room.left) + width - room.width) > 1) say(`${where}: the one column of the catalog is not centred in the block's body${narrow}`, W);
        if (off.size) say(`${where}: ${[...off].join(', ')} of the catalog ${off.size > 1 ? 'do' : 'does'} not lie on the column of the posters, from its left edge${narrow}`, W);
      }
    }
  } catch (e) {
    problems.push(`${where}: the catalog cannot be laid out from the CSS (${e.message} is not read)`);
  }
  return [...problems, ...list()];
}

/** What the `sizes` of a tile's poster may be off, from the narrowest window to the widest: `under` px less than the tile, `over` times it at most. */
export const POSTER_SIZES = Object.freeze({ from: 320, to: 1920, under: 2, over: 1.15 });

/**
 * The problems of the width the products' own posters are announced at (THE POSTERS OF ITS TILES, above).
 * @param {string} html the home page
 * @param {string} css the stylesheets the home page is served with, and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function posterSizesProblems(html, css, where) {
  const { problem, nodes, grids, layout } = catalogOf(html, css, where);
  if (problem) return [problem];
  // Each `sizes` with the shelves it is on: the posters of a shelf share its tile's width.
  const announced = new Map();
  for (const img of nodes.filter((n) => 'data-catalog-tile' in n.attrs && 'srcset' in n.attrs)) {
    const sizes = img.attrs.sizes ?? '';
    const shelf = grids.findIndex((grid) => pathOf(img).includes(grid));
    if (shelf < 0) return [`${where}: a poster of the catalog [data-catalog-tile] is in no shelf of tiles (.tiles)`];
    announced.set(sizes, (announced.get(sizes) ?? new Set()).add(shelf));
  }
  const shown = [];
  try {
    for (let W = POSTER_SIZES.from; W <= POSTER_SIZES.to; W++) shown[W] = [0, SCROLLBAR].map((scrollbar) => layout(W, scrollbar).shelves);
  } catch (e) {
    return [`${where}: the posters of the catalog cannot be measured from the CSS (${e.message} is not read)`];
  }
  // The widest tile showing it, the page with a classic scrollbar or without.
  return [...announced].flatMap(([sizes, shelves]) => announcedProblems(sizes, (W) => Math.max(...shown[W].flatMap((all) => [...shelves].map((i) => all[i].tile))), `${where}: the posters of the catalog are`, 'a tile'));
}

/**
 * The problems of a `sizes` against the width its image is shown at, `shownAt(W)`, at every window of
 * POSTER_SIZES and within what it allows: `what` the images are (the head of the messages), `place` what shows them.
 */
export function announcedProblems(sizes, shownAt, what, place) {
  const { from, to, under, over } = POSTER_SIZES;
  const found = new Map();
  const say = (kind, W, text) => (found.has(kind) ? found.get(kind).widths.push(W) : found.set(kind, { text, widths: [W] }));
  const said = `${what} announced (sizes=${JSON.stringify(sizes)})`;
  for (let W = from; W <= to; W++) {
    const width = lengthAt(sizeEntryAt(sizes, W), W);
    const shown = shownAt(W);
    if (width === null) say('none', W, `${said} at no length that can be read at a window of ${W} px`);
    else if (width < shown - under) say('under', W, `${said} ${width.toFixed(1)} px wide at a window of ${W} px, for ${place} of ${shown.toFixed(1)} px: they would show blurred`);
    else if (width > shown * over) say('over', W, `${said} ${width.toFixed(1)} px wide at a window of ${W} px, for ${place} of ${shown.toFixed(1)} px: more than ${Math.round((over - 1) * 100)} % over`);
  }
  return [...found.values()].map(({ text, widths }) => (widths.length > 1 ? `${text} — and so at ${widths.length} widths, up to ${widths.at(-1)} px` : text));
}

/** A tile under the pointer, px: its frame, the paper between the frame and the poster, the name's underline. */
export const TILE_HOVER = Object.freeze({ frame: 4, gap: 3, underline: 3 });

/** What a hovered tile may change, by the class of the element: the frame, the underline. */
const HOVER_PAINTS = { 'tile-poster': /^outline(-|$)/, 'tile-name': /^(text-decoration(-|$)|text-underline-offset$|mix-blend-mode$)/ };

const DECORATION_STYLES = /^(solid|double|dotted|dashed|wavy)$/i;

/** The text-decoration of an element's declarations, in the cascade's order: { line, style, color, thickness }. */
function decorationOf(declarations) {
  const initial = { line: 'none', style: 'solid', color: 'currentcolor', thickness: 'auto' };
  const o = { ...initial };
  for (const { property, value } of declarations) {
    if (property === 'text-decoration') {
      Object.assign(o, initial);
      for (const token of tokensOf(value)) {
        if (/^(none|underline|overline|line-through)$/i.test(token)) o.line = token.toLowerCase();
        else if (DECORATION_STYLES.test(token)) o.style = token.toLowerCase();
        else if (pxOf(token) !== null) o.thickness = token;
        else o.color = token;
      }
    } else if (/^text-decoration-(line|style|color|thickness)$/.test(property)) o[property.slice(16)] = value.toLowerCase();
  }
  return o;
}

/**
 * The problems of a tile of the catalog under the pointer (A TILE UNDER THE POINTER, above).
 * @param {string} html the home page
 * @param {string} css the stylesheets the home page is served with, and its own styles
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function tileHoverProblems(html, css, where) {
  // The states as attributes, set on the tile and on what holds it, as the pointer and the focus do; the
  // device as a width every window has, or none.
  const onDevice = (hovers) =>
    css
      .replace(/\(\s*hover\s*:\s*hover\s*\)/gi, `(${hovers ? 'min' : 'max'}-width:0px)`)
      .replace(/\(\s*hover\s*:\s*none\s*\)/gi, `(${hovers ? 'max' : 'min'}-width:0px)`)
      .replace(/:hover(?![-\w])/g, '[data-x-hover]')
      .replace(/:focus(-visible|-within)?(?![-\w])/g, '[data-x-focus]');
  const sheets = { pointer: onDevice(true), touch: onDevice(false) };
  const widths = widthsOf(css);
  const { say: sayOnce, list } = byWidth(widths);
  // Two kinds of tiles may have the same problem: said once a width.
  const said = new Set();
  const say = (text, width) => {
    if (said.has(`${width} ${text}`)) return;
    said.add(`${width} ${text}`);
    sayOnce(text, width);
  };

  /** The page in a state: its nodes, and the declarations that reach each at a width, `var()` read. */
  const pageIn = (device, states) => {
    const nodes = elementsOf(html);
    for (const tile of nodes.filter((n) => n.classes.includes('tile'))) for (const n of pathOf(tile)) for (const s of states) if (s !== 'focus' || n === tile) n.attrs[`data-x-${s}`] = '';
    const { at, valueOf } = cascadeOf(sheets[device]);
    const declared = (node, width, pseudo = '') => {
      const custom = (name) => [...pathOf(node)].reverse().map((n) => valueOf(n, [name], width)).find(Boolean)?.value;
      const read = (value) => value.replace(/var\(\s*(--[\w-]+)\s*,\s*([^()]*)\)/g, (_, name, fallback) => custom(name) ?? fallback);
      return at(node, width, pseudo).flatMap((r) => r.declarations.map((d) => ({ property: d.property, value: read(d.value), at: r.at.join(' ') })));
    };
    return { nodes, valueOf, declared };
  };
  const rest = pageIn('pointer', []);
  const touchRest = pageIn('touch', []);
  const states = {
    hovered: pageIn('pointer', ['hover']),
    tapped: pageIn('touch', ['hover']),
    focused: pageIn('pointer', ['focus']),
    both: pageIn('pointer', ['hover', 'focus']),
  };

  // One tile of each kind, by the poster it shows and the section it is in.
  const kinds = new Map();
  rest.nodes.forEach((tile, i) => {
    if (!tile.classes.includes('tile')) return;
    const held = rest.nodes.flatMap((n, k) => (n !== tile && pathOf(n).includes(tile) ? [k] : []));
    const of = (cls) => held.filter((k) => rest.nodes[k].classes.includes(cls));
    const [posters, names] = [of('tile-poster'), of('tile-name')];
    if (posters.length !== 1 || names.length !== 1) {
      say(`${where}: a tile of the catalog holds ${posters.length} poster(s) (.tile-poster) and ${names.length} name(s) (.tile-name), expected one of each`, widths[0]);
      return;
    }
    const provisional = 'data-placeholder-tile' in rest.nodes[posters[0]].attrs;
    const key = [provisional, tile.parent?.parent?.attrs.class, held.map((k) => rest.nodes[k].attrs.class)].join('|');
    if (!kinds.has(key)) kinds.set(key, { what: `${where}: a tile of the catalog${provisional ? ' (a provisional poster)' : ''}`, tile: i, poster: posters[0], name: names[0], held: [i, ...held] });
  });
  if (!kinds.size) return [...list(), `${where}: no tile of the catalog to read under the pointer`];

  const last = (declarations) => new Map(declarations.map((d) => [`${d.at}${d.property}`, d]));
  /** What an element's values become from one state to another: [property, before, after]. */
  const changes = (from, to, k, width, pseudo) => {
    const [a, b] = [from, to].map((page) => last(page.declared(page.nodes[k], width, pseudo)));
    return [...new Set([...a.keys(), ...b.keys()])].filter((key) => a.get(key)?.value !== b.get(key)?.value).map((key) => [(b.get(key) ?? a.get(key)).property, a.get(key)?.value, b.get(key)?.value]);
  };
  const named = (n) => n.classes.filter((c) => !/^astro-/.test(c)).map((c) => `.${c}`).join('') || n.tag;
  const frameOf = (page, k, width) => {
    const o = outlineOf(page.declared(page.nodes[k], width));
    return { ...o, drawn: o.style !== undefined && !/^(none|hidden)$/.test(o.style) && o.width !== 0 };
  };

  for (const { what, tile, poster, name, held } of kinds.values()) {
    for (const width of widths) {
      const own = (page, k) => page.declared(page.nodes[k], width);
      // At rest.
      const edge = own(rest, poster).filter((d) => d.property === 'border').pop()?.value ?? 'none';
      const [thick, style, colour] = tokensOf(edge);
      const corners = own(rest, poster).filter((d) => d.property === 'border-radius').pop()?.value ?? '0';
      if (pxOf(thick) !== 1.5 || style !== 'solid' || !isToken(colour ?? '', 'brown') || pxOf(corners) !== 6) say(`${what}: at rest its poster has the edge ${edge} and corners of ${corners}, expected 1.5px solid var(--brown) and 6px`, width);
      if (frameOf(rest, poster, width).drawn) say(`${what}: a frame is drawn around its poster at rest`, width);
      if (decorationOf(own(rest, name)).line !== 'none') say(`${what}: its name is underlined at rest`, width);

      // Hovered: the frame, the underline.
      const frame = frameOf(states.hovered, poster, width);
      const reach = (frame.width ?? 0) + (frame.offset ?? 0);
      if (!frame.drawn || frame.style !== 'solid' || frame.width !== TILE_HOVER.frame || frame.offset !== TILE_HOVER.gap || !isToken(frame.color ?? '', 'orange')) {
        say(`${what}: under the pointer its poster has the frame ${frame.drawn ? `${frame.width}px ${frame.style} ${frame.color}, ${frame.offset ?? 0} px from it` : 'none'}, expected ${TILE_HOVER.frame}px solid var(--orange), ${TILE_HOVER.gap} px from it`, width);
      }
      const line = decorationOf(own(states.hovered, name));
      if (line.line !== 'underline' || line.style !== 'solid' || pxOf(line.thickness) !== TILE_HOVER.underline || !isToken(line.color, 'orange')) {
        say(`${what}: under the pointer its name has the text-decoration ${line.line} ${line.style} ${line.thickness} ${line.color}, expected underline solid ${TILE_HOVER.underline}px var(--orange)`, width);
      }
      const blend = own(states.hovered, name).filter((d) => d.property === 'mix-blend-mode').pop()?.value.toLowerCase() ?? 'normal';
      if (blend !== 'normal') say(`${what}: under the pointer its name has mix-blend-mode: ${blend}, expected normal: WebKit draws its underline dark brown, not orange`, width);

      for (const k of held) {
        const paints = HOVER_PAINTS[rest.nodes[k].classes.find((c) => Object.hasOwn(HOVER_PAINTS, c))];
        for (const pseudo of ['', 'before', 'after']) {
          const part = `\`${named(rest.nodes[k])}${pseudo ? `::${pseudo}` : ''}\``;
          for (const [property, before, after] of changes(rest, states.hovered, k, width, pseudo)) {
            if (pseudo || !paints?.test(property)) say(`${what}: ${part} changes under the pointer (${property}: ${before ?? 'none'} → ${after ?? 'none'}), expected the frame and the underline alone`, width);
          }
          for (const [property, before, after] of changes(touchRest, states.tapped, k, width, pseudo)) {
            say(`${what}: ${part} stays changed after a tap on a touch screen (${property}: ${before ?? 'none'} → ${after ?? 'none'}), expected the tile as at rest without (hover: hover)`, width);
          }
        }
      }

      // Hovered and focused: the ring alone, as focused.
      if (frameOf(states.both, poster, width).drawn) say(`${what}: focused under the pointer, its poster keeps its frame, over the ink edge of the focus ring: expected none`, width);
      for (const [property, before, after] of changes(states.focused, states.both, tile, width, '')) {
        if (/^(outline|box-shadow)/.test(property)) say(`${what}: its focus ring changes under the pointer (${property}: ${before ?? 'none'} → ${after ?? 'none'})`, width);
      }

      // Its room.
      const node = rest.nodes[poster];
      const path = pathOf(node);
      const [tiles, shelf, shelves] = [rest.nodes[tile].parent, rest.nodes[tile].parent?.parent, rest.nodes[tile].parent?.parent?.parent];
      const body = path.filter((n) => n.attrs['data-block'] === 'body').pop();
      const gaps = (n) => {
        const [row, column = row] = tokensOf(rest.valueOf(n, ['gap'], width)?.value ?? '0');
        return { row: pxOf(row), column: pxOf(column) };
      };
      const padding = body ? sidesOf(rest.valueOf(body, ['padding'], width)?.value ?? '0') : {};
      const rooms = [
        ['the name', gaps(rest.nodes[tile]).row],
        ["the section's title", gaps(shelf).row],
        ['the tile under it', gaps(tiles).row],
        ['the tile beside it', gaps(tiles).column],
        ['the section under it', gaps(shelves).row],
        ['the section beside it', gaps(shelves).column],
        ["the block's left edge", pxOf(padding.left ?? '0')],
        ["the block's right edge", pxOf(padding.right ?? '0')],
      ];
      for (const [to, room] of rooms) if (!(room > reach)) say(`${what}: its frame reaches ${reach} px from the poster, ${room === null ? 'an unreadable distance' : `${room} px`} from ${to}: it touches it`, width);
      for (const n of path.slice(path.findIndex((x) => x.tag === 'main'), -1)) {
        for (const [property, free] of [['overflow', /^visible$/], ['overflow-x', /^visible$/], ['overflow-y', /^visible$/], ['clip-path', /^none$/], ['mask', /^none$/], ['mask-image', /^none$/], ['contain', /^(none|size|inline-size|style|layout)$/]]) {
          const d = rest.valueOf(n, [property], width);
          if (d && !free.test(lower(d))) say(`${what}: \`${named(n)}\` has ${property}: ${d.value}, which clips its frame`, width);
        }
      }
    }
  }
  return list();
}
