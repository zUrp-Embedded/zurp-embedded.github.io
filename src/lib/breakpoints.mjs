// The widths of the window, in px, where the layout changes: each has its name and its value here, and no
// style, `sizes` nor script writes one by itself. A width is the first of what it opens: `desktop: 860` is a telephone up to 859 px, a
// computer from 860. Two widths and no more: an element that turned at a width of its own would turn alone.
// - In a stylesheet or the <style> of a component, a media query names it: `@media (width >= --desktop)`,
//   `(--desktop <= width < --wide)`. It is no custom property, which a media query cannot read: PostCSS
//   writes the value in its place (breakpointsInCss, given to Vite by astro.config.mjs), in the build and in the
//   development server alike. The CSS served is plain CSS.
// - In the `sizes` of an image, `under('desktop')` is the condition « narrower than that ». A wrong name would
//   be told without its file once the page is drawn: breakpointsInSizes, given to Vite too, tells it before.
// - In a check of scripts/, `BREAKPOINTS.desktop` is the width itself.
// A name that is not here stops the build, and is told with its file. The module is that of zUrp SoftWorks's site,
// but for the table and breakpointsInSizes.

export const BREAKPOINTS = Object.freeze({
  /** From a telephone to a computer, on every page: every element has its wide version from here, its narrow one under it. */
  desktop: 860,
  /** The home page's alone: the certificate and its slip side by side. Under it the certificate would be too small beside its slip. */
  wide: 1024,
});

/** The value of a breakpoint, in px; throws on a name that is not one. */
function valueOf(name) {
  if (!Object.hasOwn(BREAKPOINTS, name)) throw new Error(`unknown breakpoint « ${name} »: src/lib/breakpoints.mjs has ${Object.keys(BREAKPOINTS).join(', ')}`);
  return BREAKPOINTS[name];
}

/**
 * The media condition of a window narrower than a breakpoint, for the `sizes` of an image.
 * @param {string} name a name of BREAKPOINTS
 * @returns {string} `(max-width: 859px)`
 */
export const under = (name) => `(max-width: ${valueOf(name) - 1}px)`;

/** The PostCSS plugin that writes, in every media query, the value of a breakpoint in the place of its `--name`. */
export const breakpointsInCss = {
  postcssPlugin: 'breakpoints',
  Once(root) {
    root.walkAtRules(/^media$/i, (rule) => {
      try {
        rule.params = rule.params.replace(/--([\w-]+)/g, (_, name) => `${valueOf(name)}px`);
      } catch (e) {
        throw rule.error(e.message); // with the stylesheet and the line
      }
    });
  },
};

/** The Vite plugin that reads the name given to each `under()` of a source: one that is not a breakpoint stops the build with its file. */
export const breakpointsInSizes = {
  name: 'breakpoints-in-sizes',
  enforce: 'pre',
  transform(code, id) {
    if (id.includes('/node_modules/')) return;
    for (const [, name] of code.matchAll(/\bunder\(\s*['"`]([^'"`]*)['"`]\s*\)/g)) {
      try {
        under(name);
      } catch (e) {
        this.error(`${id.split('?')[0]}: ${e.message}`);
      }
    }
  },
};
