// What the home page of dist/ must be: the zUrp Embedded plate as its visible title; under it, in
// <main>, its exhibit — the certificate of the Nyan Cat on its clipboard, its registration slip
// beside it, the pitch in the slip — before the catalog; the pitch in vermilion.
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
// THE EXHIBIT (ticket #84, homeExhibitProblems), read as the reader of one language sees the page
// (scripts/check-dist.mjs reads it once per language of the site): in <main>, before its first block
// (the catalog), exactly one exhibit (`data-home="exhibit"`) holding, in this order, the clipboard
// (`data-home-clipboard`) — its brass clip (`data-home-clip`) and the certificate — and the
// registration slip (`data-home="registry"`). The certificate is the page's one image marked
// `data-home-certificate`; every file of it is a WebP the build re-encoded from HOME_CERTIFICATE's
// source (`/_astro/nyan-cat-certificate.<hash>.webp`), its `width` and `height` the source's
// proportions (1089 × 1444) to the pixel, its alt text the site's words of the reader's language
// (`home.certificateAlt`). The slip holds exactly the boxes of REGISTRY_BOXES, in that order, each a
// label (<dt>) over its value (<dd>), both the site's words of the reader's language
// (`home.registry`); the OBJECT box's value is the pitch (`data-home="pitch"`), its text the reader's
// content/<lang>/home/pitch.md.
//
// THE CERTIFICATE WHOLE (certificateStyleProblems): no rule whose subject is the certificate
// (`.certificate`, under any media query or state) crops it or changes its proportions — no
// `object-fit` but `contain`, no `object-position`, `clip-path`, `clip` nor mask, no `height` but
// `auto`, no `max-height`, no `aspect-ratio` but its own (1089 / 1444, to the pixel). THE LIMIT: a
// frame of a fixed height that hides its overflow around it asks for the page laid out.

import { FULL_PLATE_MAX, inner, tags, textOf } from './check-shell.mjs';
import { cssRules } from './check-style.mjs';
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

/** The boxes of the registration slip, in their order: ITEM, CLASS, OBJECT (the pitch), MEDIUM, PROVENANCE. */
export const REGISTRY_BOXES = Object.freeze(['item', 'class', 'object', 'medium', 'provenance']);

/** The `src` and every `srcset` candidate of an image's attributes. */
const filesOf = (attrs) => [attrs.src ?? '', ...(attrs.srcset ?? '').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean)];

/** The element opened by tag `open` of `html`, with its inner HTML and its offsets in `html`. */
const elementOf = (html, open) => ({ ...open, ...inner(html, open) });

/**
 * The problems of the home page's exhibit (THE EXHIBIT, above), as the reader of one language sees it.
 * @param {string} html the home page, its groups of languages resolved for that reader
 * @param {string} where the page, for the messages
 * @param {{ alt: string, registry: Record<string, { label: string, value?: string }>, pitch: string, certificate?: { name: string, width: number, height: number } }} want
 *   the site's words in the reader's language: the certificate's alt text (`home.certificateAlt`),
 *   the slip's boxes (`home.registry`), the pitch's text (content/<lang>/home/pitch.md)
 * @returns {string[]}
 */
export function homeExhibitProblems(html, where, { alt, registry, pitch, certificate = HOME_CERTIFICATE }) {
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
  }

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
    if (id === 'object') {
      if (dd.attrs['data-home'] !== 'pitch') problems.push(`${where}: the value of the box object is not the pitch [data-home="pitch"]`);
      if (value !== textOf(pitch ?? '')) problems.push(`${where}: the pitch says ${JSON.stringify(value)}, expected ${JSON.stringify(pitch)}`);
    } else if (value !== textOf(want.value ?? '')) problems.push(`${where}: the box ${id} says ${JSON.stringify(value)}, expected ${JSON.stringify(want.value)}`);
  }
  const pitches = all.filter((t) => t.attrs['data-home'] === 'pitch');
  if (pitches.length !== 1) problems.push(`${where}: ${pitches.length} pitch(es) [data-home="pitch"], expected exactly one, in the box object`);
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
