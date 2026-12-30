// What a product page of dist/ must hold so that the address of a heading of its manual leads to a
// place its reader sees, whatever the language of the address (ticket #225, src/lib/heading-arrival.mjs) —
// read without a browser. Called by scripts/check-dist.mjs on every product page, tested by
// test/heading-arrival.test.mjs.
//
// THE RULE, on a page with a tab of the manual written in two languages or more; the others need nothing:
//   1. a script of the page holds the arrival: it names the mark of the texts of a manual, which no other does;
//   2. played on the page as built — the reader in each language of the tab, the address each heading of
//      its other versions —, it leads to a heading of the version shown or to the block of the tab,
//      never to nothing nor to something hidden: the elements it goes by are there.
// Which of the two, and the right heading, is the test's: a project's headings are its own, never refused.

import { LANG_ATTRIBUTES } from '../../zurp-o-matic/lang/page.mjs';
import { TEXT, arrivalOf } from '../../src/lib/heading-arrival.mjs';
import { elementsOf, pathOf } from './check-reflow.mjs';

/** Whether `node` answers a selector of the arrival: a list of tags or of `[attribute]`. */
const answers = (node, selector) => selector.split(',').some((s) => (s.trim().startsWith('[') ? s.trim().slice(1, -1) in node.attrs : s.trim() === node.tag));

/**
 * A page as the arrival reads it: its elements with the few members of the DOM it calls, each its
 * `node` (elementsOf), and the `display` a reader of a language sees them with, by the engine's rule.
 * @param {string} html
 */
export function documentOf(html) {
  const elements = new Map();
  const all = elementsOf(html);
  for (const node of all) {
    elements.set(node, {
      node,
      id: node.attrs.id ?? '',
      tagName: node.tag.toUpperCase(),
      parentElement: elements.get(node.parent) ?? null,
      closest: (selector) => elements.get(pathOf(node).findLast((n) => answers(n, selector))) ?? null,
      querySelectorAll: (selector) => all.filter((n) => n !== node && answers(n, selector) && pathOf(n).includes(node)).map((n) => elements.get(n)),
    });
  }
  return {
    getElementById: (id) => elements.get(all.find((n) => n.attrs.id === id)) ?? null,
    querySelectorAll: (selector) => all.filter((n) => answers(n, selector)).map((n) => elements.get(n)),
    displayIn: (lang) => ({ node }) => {
      const group = node.parent?.attrs[LANG_ATTRIBUTES.group]?.split(' ');
      if (!group) return 'block';
      return (group.includes(lang) ? node.attrs.lang === lang : !(LANG_ATTRIBUTES.off in node.attrs)) ? 'contents' : 'none';
    },
  };
}

/**
 * The problems of the arrival on a product page (THE RULE, above), and the headings played.
 * @param {string} html the page, every language in it
 * @param {string[]} scripts the text of each of its scripts
 * @param {string} where the page, for the messages
 * @returns {{ problems: string[], headings: number }}
 */
export function arrivalCheck(html, scripts, where) {
  const doc = documentOf(html);
  const problems = [];
  let headings = 0;
  const tabs = [...Map.groupBy(doc.querySelectorAll(`[${TEXT}]`), (text) => text.closest('section'))].filter(([, texts]) => texts.length > 1);
  for (const [block, texts] of tabs) {
    for (const { node } of texts) {
      const lang = node.attrs.lang;
      const displayOf = doc.displayIn(lang);
      for (const target of texts.filter((t) => t.node !== node).flatMap((t) => t.querySelectorAll('h3, h4, h5, h6')).filter((h) => h.id)) {
        headings++;
        const to = arrivalOf(target, displayOf);
        const seen = to && (to.node === block?.node ? to.id : pathOf(to.node).includes(node));
        if (!seen) problems.push(`${where}: the address #${target.id} leads a reader in ${JSON.stringify(lang)} to ${to ? 'a place they do not see' : 'nothing'}: the heading is hidden from them, and neither its counterpart nor its tab is found (src/lib/heading-arrival.mjs)`);
      }
    }
  }
  if (tabs.length && !scripts.some((text) => text.includes(TEXT))) problems.push(`${where}: no script of the page names ${TEXT} (src/lib/heading-arrival.mjs): the address of a heading of its manual written in another language than the reader's leaves them on top of the page`);
  return { problems, headings };
}
