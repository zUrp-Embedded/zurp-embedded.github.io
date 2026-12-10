// What the home page of dist/ must be: the zUrp Embedded plate as its visible title; under it, in
// <main>, its exhibit — the certificate of the Nyan Cat on its clipboard, the larger part, enlarged
// in the page by a click, its registration slip beside it, the pitch and the link to the GitHub
// organisation in the slip — before the catalog; the pitch in vermilion.
//
// Pure checks, called by scripts/check-dist.mjs on dist/index.html and its CSS, and tested by
// test/home.test.mjs (the plate, the exhibit, the certificate's style) and test/block.test.mjs (the
// pitch). Each returns the list of its problems, empty when the page keeps its rule. No import but
// scripts/lib/check-shell.mjs, check-style.mjs and check-charte.mjs (none with a dependency): the
// tests run without the site's dependencies.
//
// THE PLATE (charte rév. C, § 2 and § 5): the page has exactly one <h1>, visible (not the
// `z2-sr-only` class, no `hidden`, no `aria-hidden`), before the page's <main> (the exhibit and the
// shelves stay under it) — the shell's full header holds it (src/components/v2/SiteHeader.astro;
// its order, plate, motto, bands, is scripts/lib/check-shell.mjs's). In it, exactly one image, the
// one marked `data-home-plate`, inside a link to `/`; its alt text is the site's name
// (content/site.yml `name`); every file of it — its `src` and each `srcset` candidate — is a WebP
// re-encoded by Astro from the plate, the source file named HOME_PLATE
// (src/assets/brand/zurp-embedded-plaque.png): Astro names its variants
// `/_astro/<source name>.<hash>.webp`, and WebP keeps the plate's transparency. Its `sizes` gives it,
// on a wide screen (the last length of the list), the width the full header shows it at there,
// FULL_PLATE_MAX px (scripts/lib/check-shell.mjs, which checks the CSS that sets it): never a width
// the plate is not shown at — within the charter's home page width, 760 px at most.
//
// THE EXHIBIT (tickets #84 and #90, homeExhibitProblems), read as the reader of one language sees the
// page (scripts/check-dist.mjs reads it once per language of the site): in <main>, before its first
// block (the catalog), exactly one exhibit (`data-home="exhibit"`) holding, in this order, the
// clipboard (`data-home-clipboard`, bare since ticket #105: clipboardStyleProblems) — its brass clip (`data-home-clip`) and the certificate — and the
// registration slip (`data-home="registry"`). The certificate is the page's one image marked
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
// reader's `home.certificateView.close`. The slip holds exactly the boxes of REGISTRY_BOXES, in that
// order, each a label (<dt>) over its value (<dd>), both the site's words of the reader's language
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
// THE CERTIFICATE WHOLE (certificateStyleProblems): no rule whose subject is the certificate
// (`.certificate`, under any media query or state) crops it or changes its proportions — no
// `object-fit` but `contain`, no `object-position`, `clip-path`, `clip` nor mask, no `height` but
// `auto`, no `max-height`, no `aspect-ratio` but its own (1089 / 1444, to the pixel). THE LIMIT: a
// frame of a fixed height that hides its overflow around it asks for the page laid out.

import { FULL_PLATE_MAX, inner, tags, textOf } from './check-shell.mjs';
import { bareProblems, cssRules, splitTop } from './check-style.mjs';
import { PALETTE } from './check-charte.mjs';

/** The name of the plate's source file, without its extension (src/assets/brand/). */
export const HOME_PLATE = 'zurp-embedded-plaque';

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
  if (/(^|\s)z2-sr-only(\s|$)/.test(attrs.class ?? '')) problems.push(`${where}: the <h1> is hidden (class z2-sr-only)`);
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
  if (px === undefined || Number(px) !== FULL_PLATE_MAX) {
    problems.push(`${where}: the plate is shown ${JSON.stringify(wide)} wide on a wide screen (its sizes), expected ${FULL_PLATE_MAX}px, the width the full header shows it at`);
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

/** The boxes of the registration slip, in their order: ITEM, CLASS, OBJECT (the pitch), MEDIUM, PROVENANCE, ON FILE AT (the link to the organisation). */
export const REGISTRY_BOXES = Object.freeze(['item', 'class', 'object', 'medium', 'provenance', 'filed']);

/** The certificate on a wide screen (ticket #90): at a window this wide, at least this many px. */
export const CERTIFICATE_WIDE = Object.freeze({ window: 1280, min: 680 });

/** The largest the pitch may be, px (ticket #90). */
export const PITCH_MAX = 22;

/** The most the clip's jaw may cover of the certificate's top edge, px (ticket #105: as before, over its worn border only). */
export const CLIP_JAW = 6;

/** The certificate in its clipboard, bare too (src/pages/index.astro): its class, and those of the enlarged view's certificate, another image. */
export const CLIPBOARD_IMAGE = Object.freeze({ cls: 'certificate', elsewhere: ['certificate-view', 'certificate-full'] });

/** The widths of the window the clip's jaw is read at: each layout of the exhibit (stacked, the slip two by two, side by side). */
export const CLIP_WIDTHS = Object.freeze([320, 560, 1024, 1280]);

/** The `src` and every `srcset` candidate of an image's attributes. */
const filesOf = (attrs) => [attrs.src ?? '', ...(attrs.srcset ?? '').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean)];

/** The element opened by tag `open` of `html`, with its inner HTML and its offsets in `html`. */
const elementOf = (html, open) => ({ ...open, ...inner(html, open) });

/**
 * The problems of the home page's exhibit (THE EXHIBIT, above), as the reader of one language sees it.
 * @param {string} html the home page, its groups of languages resolved for that reader
 * @param {string} where the page, for the messages
 * @param {{ alt: string, registry: Record<string, { label: string, value?: string }>, pitch: string, view: { open: string, close: string }, org: { url: string, link: string }, certificate?: { name: string, width: number, height: number } }} want
 *   the site's words in the reader's language: the certificate's alt text (`home.certificateAlt`),
 *   the slip's boxes (`home.registry`), the pitch's text (content/<lang>/home/pitch.md), the names of
 *   the enlarged view's buttons (`home.certificateView`), the organisation's address and link text
 *   (`org.url`, `shell.footer.orgLink`)
 * @returns {string[]}
 */
export function homeExhibitProblems(html, where, { alt, registry, pitch, view, org, certificate = HOME_CERTIFICATE }) {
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

  // The registration slip: its boxes, in order, each a label over its value.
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
  for (const entry of splitTop(sizes, ',')) {
    const m = entry.trim().match(/^(\([\s\S]*\))\s+(\S[\s\S]*)$/);
    const [condition, length] = m ? [m[1], m[2]] : [null, entry.trim()];
    if (condition !== null && !mediaMatchesAt(condition, width)) continue;
    const px = /^(\d+(?:\.\d+)?)px$/.exec(length.trim());
    return px ? Number(px[1]) : null;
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
