// What the HTML of a page the site writes — the home page, a page per product — must be as a document
// (ticket #197). Pure checks, called by scripts/check-dist.mjs and tested by test/document.test.mjs;
// each returns the list of its problems, empty when the page keeps the rules.
//
// THE RULES (documentProblems):
//   - NOTHING AFTER </html>: the page ends with it, to the character. Astro serves a script where its
//     template writes it: one written after the layout is served out of the document.
//   - NO COMMENT: a note for the developers stays in the sources ({/* … */} in a template), never in the
//     page served.
// The not-found page and the benches of the products are served as they are, not written by the site:
// scripts/check-dist.mjs does not give them to these checks.
//
// The page is read token by token — a comment, a script or a style with what it holds, a tag with its
// attributes —: `<!--` or `</html>` in a script, a style or an attribute is neither.

const TOKEN = /<!--[\s\S]*?(?:-->|$)|<(script|style|textarea|title)\b(?:"[^"]*"|'[^']*'|[^"'>])*>[\s\S]*?<\/\1\s*>|<\/?[a-z](?:"[^"]*"|'[^']*'|[^"'>])*>/gi;

const short = (text) => {
  const line = text.replace(/\s+/g, ' ').trim();
  return JSON.stringify(line.length > 80 ? `${line.slice(0, 77)}…` : line);
};

/**
 * The problems of a page as a document (THE RULES, above).
 * @param {string} html a page the site writes
 * @param {string} where the page, for the messages
 * @returns {string[]}
 */
export function documentProblems(html, where) {
  const problems = [];
  let end = null;
  for (const m of html.matchAll(TOKEN)) {
    if (m[0].startsWith('<!--')) problems.push(`${where}: an HTML comment is served, ${short(m[0])}: a note stays in the sources`);
    else if (end === null && /^<\/html\s*>$/i.test(m[0])) end = m.index + m[0].length;
  }
  if (end === null) problems.push(`${where}: no </html>`);
  else if (end !== html.length) problems.push(`${where}: ${html.length - end} character(s) after </html>, expected none: ${short(html.slice(end))}`);
  return problems;
}
