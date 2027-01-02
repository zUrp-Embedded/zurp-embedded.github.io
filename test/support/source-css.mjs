// A source of src/ as the site serves it, for the tests that read its styles before any build: each name of a
// breakpoint in its media queries, and each `under('<name>')` of its `sizes`, in the value of the table
// (src/lib/breakpoints.mjs). A check reads a media query it does not know as never met: read as written, a
// style would pass with a whole query left out.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { breakpointsInCss, under } from '../../src/lib/breakpoints.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** `text`, the source of a page, of a component or of a stylesheet, its breakpoints in px: the site's own plugin writes them. */
export function inPx(text) {
  const valued = text.replace(/(@media\b)([^{;]*)(?=\{)/gi, (_, media, params) => {
    const rule = { params, error: (message) => new Error(message) };
    breakpointsInCss.Once({ walkAtRules: (name, visit) => visit(rule) });
    return media + rule.params;
  });
  return valued.replace(/`([^`]*\$\{under\('[\w-]+'\)\}[^`]*)`/g, (_, sizes) => `"${sizes.replace(/\$\{under\('([\w-]+)'\)\}/g, (__, name) => under(name))}"`);
}

/** The source `file`, from the root of the repository, its breakpoints in px. */
export function sourceInPx(file) {
  const text = inPx(readFileSync(join(ROOT, file), 'utf8'));
  assert.doesNotMatch(text, /@media[^{]*--|under\('/, `${file}: no name of a breakpoint left`);
  return text;
}
