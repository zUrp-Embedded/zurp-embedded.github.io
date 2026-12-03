// The shelves of the home page: one per section of the catalog that holds a product, in display
// order — the sections of content/catalog.yml in their order, then each section a product writes
// out of them, by name (the engine's catalogSections, zurp-o-matic/catalog/assemble.mjs: the order
// of the catalog itself). A section out of content/catalog.yml is published as the sheet writes it
// (the human's principle of 2026-12-03: the site dresses what the members publish, it neither edits
// nor chooses): its shelf is built as a known one's, titled by its value, as written (sectionTitle).
//
// A shelf's anchor (the id of its title, which its <section> is labelled by) is `shelf-<section>`
// when the section is a plain token (letters, digits, `_` and `-`, not starting with `-`) — every
// section of content/catalog.yml is one —, and `shelf--<n>`, n its rank among the shelves, for a
// value written with a space or another character an id would carry badly: `aria-labelledby` reads
// a space as a separator. The two forms never meet: a token never starts with `-`.
//
// Plain JavaScript, so that the page (src/pages/index.astro) and the tests share it.

import { catalogSections } from '../../zurp-o-matic/catalog/assemble.mjs';
import { sectionTitle } from './content.mjs';

const TOKEN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

/**
 * The shelves of `products` (in the catalog's order), `sections` content/catalog.yml's
 * (catalogContent()): each `{ id, anchor, title, products }`, a section without a product left out.
 * @template {{ section: string }} P
 * @param {readonly { id: string, title: string }[]} sections
 * @param {readonly P[]} products
 * @returns {Array<{ id: string, anchor: string, title: string, products: P[] }>}
 */
export function shelvesOf(sections, products) {
  return catalogSections(sections, products)
    .map(({ id }, i) => ({
      id,
      anchor: TOKEN.test(id) ? `shelf-${id}` : `shelf--${i + 1}`,
      title: sectionTitle(sections, id),
      products: products.filter((p) => p.section === id),
    }))
    .filter((shelf) => shelf.products.length > 0);
}
