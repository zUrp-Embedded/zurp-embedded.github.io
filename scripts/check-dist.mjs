#!/usr/bin/env node
// SOURCE: zurp-astronomics-site — post-build guard on dist/: the external contracts only — image weight ceiling, one page per product, the files at the stable URLs the READMEs consume, what each product page offers to install
// AUTHOR: engineer
// DATE: 2026-10-03
// REVISED: 2026-10-10 (ticket #79) — cut down to the external contracts: what the human cannot see by
//   looking at the deployed site. Image dimensions and decoding, version and licence stamps, tile
//   order and width, icon declarations on each page are gone: they are visible on the site.
// REVISED: 2026-10-12 (ticket #96) — the firmware TOML of each chip, at its stable URL, and every part
//   it cites, in dist/ at the size the catalog gives
// REVISED: 2026-10-12 (ticket #96, review) — what each product page shows of it: the « Flash » block
//   when the catalog holds a firmware, none (and no firmware/ folder) when it does not
//   (scripts/lib/check-firmware.mjs)
// REVISED: 2026-10-12 (ticket #101) — the ESP Launchpad TOML checks are gone: for a product whose
//   catalog holds an ESP Web Tools publication, its manifest and every file it names in dist/ at the
//   size the catalog gives, and the page's button on that manifest; on every page, the #install block
//   as the catalog says (scripts/lib/check-install.mjs)
// REVISED: 2026-10-16 (ticket #107) — the web bench: its file in dist/<slug>/bench/ byte for byte
//   the catalog's, its button, frame and « new tab » link in the #install block; none without one
// REVISED: 2026-10-20 (ticket #111) — the manual: on every page, its tabs as the built catalog says
//   (none without a manual), the #install block in the Setup tab, its images in dist/<slug>/manual/
// REVISED: 2026-10-21 (ticket #119) — no file of dist/ holds the marker of the simulator's manual
//   files that must not be published; « About » only without the tab that replaces it (site.yml)
//   byte for byte (scripts/lib/check-manual.mjs)
// REVISED: 2026-10-20 (ticket #115) — the two stable URLs of the product READMEs' footer block:
//   brand/zurp-plate.webp (the enamel plate) and brand/signature.png (the signature)
// REVISED: 2026-10-21 (ticket #117) — the GitHub link of every product page, on the row of its
//   manual's tabs (scripts/lib/check-manual.mjs); the site's styles straight but for three chosen
//   exceptions, still under the pointer but for the footer's signature, ↗ on every link opening a new
//   tab (scripts/lib/check-style.mjs)
// STATUS: active
//
// Usage: node scripts/check-dist.mjs [distDir]   (default: dist/ at the repo root)
// Runs after the build, in CI (.gitea/workflows/ci.yml) and in the deploy workflow
// (.github/workflows/deploy.yml). Needs the catalog snapshot the build wrote
// (.zurp-catalog/remote.json): the products are THE CATALOG THE SITE WAS BUILT WITH, assembled by
// the engine (zurp-o-matic/catalog/built.mjs) and read with the site's interpretation
// (src/lib/interpretation.mjs, withInterpretation), as src/data/catalog.ts reads it — never a
// hard-coded list.
//
// Fails (exit 1) when:
//   - an image file in dist/ weighs more than 600 KB (614 400 bytes);
//   - dist/ does not hold exactly `index.html` + `<slug>/index.html` per product of the built catalog;
//   - (scripts/lib/check-not-found.mjs) dist/404.html, the not-found page the three sites of zUrp
//     Industries share, is missing or differs from it by a byte; another HTML file of dist/ links to
//     it; or dist/ holds any other HTML file than those pages, it and the web bench of each product of
//     the built catalog that has one. That page is not one of the site's: no other check of a page reads it;
//   - (ticket #197, scripts/lib/check-document.mjs) a page the site writes — the home page, a page per
//     product, not the not-found page nor a bench — has anything after </html>, or an HTML comment;
//   - a file is missing at a stable URL that the READMEs of the organisation and of the product
//     repositories link (src/lib/brand-images.ts, src/lib/site-icons.ts — mirrored below):
//       brand/avatar.png
//       brand/zurp-plate.webp, brand/signature.png                       the footer (ticket #115)
//       brand/placeholders/<id>.webp, one per provisional poster          (src/lib/placeholder-posters.mjs)
//       brand/posters/<slug>.webp                                      per product with a poster
//       brand/icons/<slug>.webp                                        per product with an icon
//       brand/social/<slug>.jpg                                          per product
//       brand/status/<slug>.json                                          per product
//       brand/badges/<slug>/software.svg, brand/badges/<slug>/hardware.svg per product
//       favicon.ico, favicon-16.png, favicon-32.png, icon-192.png, apple-touch-icon.png
//   - (scripts/lib/check-icons.mjs) the file at brand/icons/<slug>.webp is not the image the sheet of
//     the product names, whole, at its proportions; or one is served for a product without an icon: its
//     sheet names none, or one that cannot be used;
//   - for a product whose built catalog holds an ESP Web Tools publication (ticket #101,
//     src/lib/install.mjs): its manifest <slug>/firmware/<id>/manifest.json is missing, not of the
//     size the catalog gives, or not JSON; a file it names is missing beside it or not of the size
//     the catalog gives; its folder dist/<slug>/firmware/ holds anything else (or exists without an
//     ESP publication) (scripts/lib/check-install.mjs);
//   - for a product whose built catalog holds a web bench (ticket #107): its file
//     <slug>/bench/<id>/<file> is missing or not the catalog's byte for byte, its folder holds
//     anything else; without a bench, the folder exists; any file of dist/ ending in `_bench.html`
//     is not a bench of the catalog;
//   - for EVERY product (ticket #49, scripts/lib/check-manual.mjs, manualPageProblems): its page does
//     not show exactly the blocks of its manual the built catalog gives (one per tab of the vocabulary
//     it writes, none without a manual), each anchored by its tab, titled by the vocabulary, saying
//     its file rendered in its language — the line of a tab written in one language other than
//     English when the model has one —, every language of a tab written in two in its block, read in
//     each, nothing else of it hidden, its headings under the block's, its in-page links to ids of
//     the page, no link of it empty (neither a text nor an image);
//   - for a product whose built catalog holds images of a manual (ticket #111,
//     scripts/lib/check-manual.mjs): dist/<slug>/manual/ is not exactly the images the site serves of
//     it (src/lib/manual.mjs, manualImages), each a WebP, none its original as is (no folder without
//     one);
//   - (scripts/lib/check-manual.mjs) a file of dist/ is the original of an image of a manual the
//     engine delivered, byte for byte;
//   - (ticket #119, scripts/lib/check-manual.mjs) a text file of dist/ holds ZURP-NOT-PUBLISHED, the
//     marker of the simulator's manual files the site reports (outside the vocabulary) or does not
//     walk (a sub-folder): one of them was published;
//   - for EVERY product (ticket #10, scripts/lib/check-page.mjs): its page is not what the built
//     catalog says — the cartouche (status, revision, class), the licence stamps (`data-licence`),
//     the install block with the sheet's command (none without one), the measurement slip of its
//     first measurement (factor or value, the rules only with a comparison, who wins, the
//     conditions), the « Measurements » section (one row per measurement: protocol link, reference,
//     value, gap and who wins; the conditions; the stamp MEASURED — for measurements the sheet
//     declares test data, no MEASURED anywhere, the notice « ILLUSTRATIVE DATA — NOT A MEASUREMENT »
//     once, in the slip, and the SPECIMEN stamp in the section, ticket #19 then #29), the « File
//     status » section (its entries, their states), each present exactly when its datum is; the
//     blocks' titles — the manual's among them, ticket #49 — numbered in order, each in its block's
//     band; the band of the filing tabs (ticket #81) — exactly with a block, after the head, before
//     the blocks — not a tab per block present, each to a block, nothing else in it but the product's
//     name; and not the repository link, « FILE ON GITHUB ↗ » (content/site.yml) in a new tab, in the
//     reference of each block's band after the product's name, in place of « SECT. n » — one per
//     block, none in the head (the button « Full file ↗ » gone, ticket #115), none in the band, none
//     elsewhere the page builds; the body of a block, the product's own content, is free (ticket #120);
//   - for EVERY product (ticket #65, scripts/lib/check-page.mjs, pageTopProblems), read in each
//     language of its page: its top is not the board, then the brown rule, then the head; the board
//     does not hold exactly one poster, laid bare — its own when the catalog carries one, else the provisional
//     poster its slug picks (brand/placeholders/<id>.webp), its alt text never empty, the sheet's
//     `posterAlt` for its own, else the site's words of the reader's language — nor hold the slip
//     exactly when the catalog holds measurements; the head does not hold the cartouche, the name (the
//     page's only <h1>), the sentence, the licences, the install block and the filing tabs in that
//     order, each exactly when its datum is, or says anything else; and (posterPictureProblems) a file
//     the image of its own poster names is not the picture of brand/posters/<slug>.webp;
//   - (zurp-o-matic 7ec8e70, scripts/lib/check-languages.mjs) a page holding a field in several
//     languages (the tagline, the category, the three data) or a tab of its manual in two lacks a
//     language the catalog writes it in, or fails one of the rules of a page as the reader of one of
//     its languages sees it — each group of the engine's mechanism replaced by that reader's version:
//     the page, its manual, its slip, its blocks, its tables, its stamp and its reflow are checked
//     once per language; a page that holds two languages or more has not, in its head after its
//     <title>, the engine's <style> and its inline <script> (no src: no request) given the page's
//     languages and English, a native <button> per language in a named <nav>, each group a version
//     per language it names with English (else its first) shown without JavaScript; a page that holds
//     fewer has any of them (langPageProblems);
//   - (ticket #117, scripts/lib/check-style.mjs) a rule of the site's CSS (dist/_astro/*.css, the
//     <style> and style="" of the pages) tilts anything but the « MEASURED » and « SPECIMEN » stamps
//     of a product page (tickets #10, #29) and its slip
//     clipped onto the poster (ticket #65), or moves anything under the pointer (:hover) (the footer's signature left both lists
//     with the sticker, ticket #6); a link of a page opens a new tab without ↗, or shows ↗ without opening one
//     (but in a text of the manual, whose words are its project's). The
//     benches (*_bench.html) are the product repositories' pages, served as they are: not read;
//   - (ticket #65, scripts/lib/check-style.mjs, topStyleProblems) on a product page, the CSS it is
//     served with does not centre the head of the file (`.head`, `.cartouche`, `.licences`) at every
//     width, draw the rule as a brown line, or lay the poster bare — no ground, ring, padding, border
//     nor rivet around it (`.mount`, ticket #105, bareProblems), nor on the poster itself (`.poster`,
//     an `img` in `.mount`, ticket #127), or a rule of a class gone is left (`.file-repo`,
//     `.file-band-name`: TOP_GONE); (ticket #81, fileTabsRowProblems) the
//     row of the filing tabs wraps, does not scroll
//     across, is not centred by the auto margins of its first and last tab, or a tab breaks or
//     shrinks; (tickets #109, #189, fileBandReserveProblems) the room left empty on its left, at most,
//     a length of the CSS, is out of 180–220 px from 860 px, not none under it, or grows as the
//     screen narrows; or it is fixed: it does not give way to the tabs, down to nothing, before the
//     row scrolls;
//   - (ticket #81, scripts/lib/check-tabs.mjs) on a product page with blocks, read in each language,
//     at every width of WIDTHS: arriving with any anchor — none, a block's, one inside a block (the
//     conditions' sentence among them), one outside the blocks, one the page does not have —, not
//     exactly one block shown (the one the anchor is or lies in, else the first; every block in the
//     HTML), or not exactly its tab open (an orange line on its top, taller than the others and down
//     as low as the nearest: a form, not a colour alone), or a closed tab off the slice of its depth
//     (ticket #111: with the tab k open, the tab i at the depth i before it, i − 1 after it), a depth
//     with no slice, two slices at one level, or a link of the manual to no block; a label of the product's name
//     back in the band (ticket #109: the sheet's band says it), or a rule on the band's states
//     (without JavaScript; with a script, the band not stuck; stuck) that changes the layout of the
//     band or of anything in it — the room on the row's left among them (ticket #100: one layout,
//     nothing moves when the band sticks); (ticket #189, tabArrowsProblems) the band has not its two
//     arrows, one on each side of the row; one shows without JavaScript; or, as the page's script shows
//     them, one is under 24 px, lies over the row (so over a tab, or its ring), is drawn with nothing left
//     on its side, or the two leave the row less, at 320 px, than its widest tab needs; or one is read by a
//     screen reader or stops the Tab key;
//   - (ticket #194, scripts/lib/check-stuck.mjs) on a product page with blocks, read in each language, at
//     every width from 320 to 1920 px and every height of the window its CSS tells apart: the band of the
//     filing tabs, or the sheet's band, still sticks where the whole stuck on top — the bar, the band, the
//     sheet's band as its title and its reference lay it, what parts them — takes more than 40 % of the
//     height; the sheet's band sticks where the band of the tabs does not, or either again in a lower
//     window; the bar does not stick; or a rule of the window's height changes anything but what sticks;
//   - (ticket #14, scripts/lib/check-style.mjs) on a product page with an install command, the CSS
//     it is served with lets the command's block scroll, or does not wrap a command longer than it; or
//     (ticket #197) its prompt is not drawn by the CSS from its attribute, in its colour, or the line,
//     selected whole, would copy anything but the sheet's command, in one of its languages
//     (scripts/lib/check-page.mjs, installCopyProblems);
//   - (ticket #35, scripts/lib/check-style.mjs, fileTableProblems) on a product page with a « File
//     status », its table does not hold in its frame: a rule gives the table a negative vertical margin
//     or a vertical border-spacing, or its header cells a height; or its frame (`.table-wrap`) does not
//     scroll across by itself;
//   - (ticket #40, scripts/lib/check-reflow.mjs) on a product page, a text of the product's sheet (its
//     name, sentence, category, release, install command, conditions, quantities, units, references,
//     file status) or of its manual (ticket #49: every text of a block of it; a block of code and a
//     table of it scroll in a frame of their own) can widen the page past a 320 px screen by its
//     length alone, at a width the CSS's
//     media queries tell apart: it neither breaks inside a word (`overflow-wrap: anywhere`) nor lies
//     in a frame that scrolls, or an element between it and <main> is a flex item of a row, or a grid
//     item in a column, whose minimum width is its content's (`min-width: auto`, no `minmax(0, …)`);
//     on a product page with measurements, the stamp names the commit otherwise than by its first 7
//     characters, or the slip's COMMIT field loses the whole commit (scripts/lib/check-page.mjs);
//     or (ticket #223) in a cell of a table of its manual a word can be cut, or an inline code wrap;
//   - (scripts/lib/check-stacking.mjs) the stamp of the « Measurements » section and its table, or the two
//     sides of the footer, are not one under the other under `desktop` (src/lib/breakpoints.mjs) and side by
//     side from it, in a language, at a width from 320 to 1920 px, with a classic scrollbar or without — a
//     flex that wraps turns where its contents no longer fit, with no media query; the stamp under the table
//     is not in the middle of its column; or its word or its line does not hold in its rule, 8 px off it;
//   - (ticket #223, scripts/lib/check-frames.mjs) on a product page, read in each language, a table or a
//     block of code of a manual has no frame that scrolls across; its frame is not a stop of the Tab key
//     as served, without JavaScript; has not the role `group` (no landmark) or a name in the reader's
//     language; its focus ring would be cut, by an element around it or by what sticks on top; or the
//     page has frames and no script that takes the stop off those whose content holds;
//   - (ticket #225, scripts/lib/check-arrival.mjs) on a product page with a tab of its manual written in
//     two languages, the address of a heading leads the reader of the other to nothing, or no script of
//     the page takes them on from it;
//   - (scripts/lib/check-shell.mjs) a page of the site (index.html, <slug>/index.html) has not the
//     shell of the « Bureau chaleureux » mock-up, laid out as the human validated it on 2026-12-06
//     and on 2026-12-28 (ticket #174): its header — on the brown ground, the zUrp Embedded plate linking to `/` (alt
//     text the site's name), then the site's motto (`header.subtitle` of content/site.yml) and its small
//     print (`header.smallPrint`, to the character), then its bands, and nothing else said, the Bureau
//     of Measures least of all, shown or hidden: the framed full header on the home page,
//     the plate in its <h1>, followed by the inert compact bar that fades in; the square, sticky compact bar
//     on a product page —; the button of the languages in each form of the header, after its brown
//     ground, before its bands, and nowhere else (ticket #79); at its foot the
//     bands reversed, then the framed brown footer in two sides (ticket #35): on its left the site's
//     name, the owner and the link to the GitHub organisation — no filing line, no motto —; on its
//     right the stamp of zurp-o-matic, the build's date and rev
//     (zurp-o-matic/build-stamp.mjs, read as the build read them), its engine's name alone a link to
//     /zurp-o-matic/ exactly when the catalog has that product, the line of the build in one piece of
//     text; nothing else said, « filed with » least of all (its line
//     before ticket #35; elsewhere the words are free); or a page still shows the retired « ZE » badge or its title; or the CSS the page is served with does not lay the page on the paper tile
//     and the shell on the rusty tile, frame and round the full header and the footer, colour and size the bands, stick or fix the compact bar, set
//     the motto in Archivo capitals over its small print in the mono, as written, the bar's shown from
//     860 px; or (headerWordsProblems, ticket #174) those words, in a language of the
//     site, laid out from the CSS at a width from 320 to 1600 px or at 1920, with a classic scrollbar or
//     without: the motto on more than two lines, the small print on more than one from
//     860 px, on more than two under it, either out of its room, a line lower than its letters, the small
//     print no smaller than the motto; or the compact bar is not in two versions and nothing between them
//     (ticket #188): from 860 px its motto 14 px, on two lines in each language, its small print 12 px, the two
//     in the middle of what the plate as it shows and the button leave, 1 px either way (ticket #213), 8 px off either at
//     least, the motto with no tracking and on two lines with a browser's kerning counted, the middle of its plate as it shows and of its words 46 px down, on the
//     line of the button of the languages, 1 px either way (ticket #180); under 860 px its motto 10 px, on one
//     line in English and two in French, 64 and 78 px down; or it does not lay
//     the human's matter of 2026-12-06 on the shell's brown (ticket #76, SHELL_MATTER): the tile at
//     its own size under the veil rgba(62, 38, 21, 0.2), the grain of the setting's SVG in overlay at
//     its opacity, the worn frame at saturate(0.7) brightness(0.9), fully opaque; or it fades or
//     filters a ground of the shell but by those layers, each at its value, or rounds a corner of the
//     shell but the frame's; or the button of the
//     languages is placed against the window (position fixed or sticky, under any selector) and not
//     against its form of the header, or shows without JavaScript (ticket #79), or (ticket #156, the
//     measures common to the three sites of zUrp Industries) is not two choices of 44 × 32 px, 6 px
//     apart, on the right edge of a centred 1140 px column, its top 30 px down (ticket #167), from
//     860 px (34 px from the window's on a narrower
//     one), under it beside the full header's plate and in the bar's corner, or — computed from the
//     CSS at every width from 320 to 1600 px and at 1920 — the full header's covers its worn frame
//     (from 860 px, more than 0.4 px of its top edge as it shows, 4 px in its thickened corner), its
//     plate as it shows or what lies under it, or the bar's lies out of the bar's brown or on its
//     plate or its words; or the full header is not in two versions and nothing between them
//     (ticket #168): from 860 px 365 px high, its plate as it shows — its drawing, the clear margins of
//     its picture not counted, ticket #177 — 450 px wide, its top 50 px down, the same at every width, and
//     under it 240 px high (ticket #180), its plate 300 px wide, its top 30 px down, or what the page
//     leaves beside the button, around the same middle, the
//     plate and the button centred on the page together at every width (ticket #217); or its words are not at their
//     fixed height (the English motto's line 233 px down, ticket #183, its small print 270, the French
//     beginning at the same height, its small print 4 px under it at least, ticket #179; under 860 px 150
//     and 185, ticket #180), or are on
//     the plate or in the worn frame, or its motto from 860 px is not 21 px
//     at every width, or is not on one line in English and two in French in either version (tickets #183, #246); or the bar is not 111 px
//     high with its bands, 92 of brown (ticket #206), 100 under 860 px, 114 with its motto on two lines (ticket #188), or its plate does not show 170 px wide from 860 px,
//     as far from the page's left edge as the button from its right one, 1 px either way, with no jump (ticket #213), or under it,
//     without or with a classic scrollbar, does not show from 12 px down, centred on the page from 356 px
//     of page, on a narrower one 6 px off the button, 1 px either way, with no jump (ticket #184); or (ticket #81) the bar's height the CSS declares (`--shell-bar-h`) is
//     not the bar's at a width, the band of a product page's filing tabs is not sticky right under
//     the bar in a window 568 px high (720 px, from 860 px of width; ticket #194), or does not lie in the
//     flow as if it stuck where it does not, or a product page's anchors would land behind the bar and the band — at that height, and at the
//     114 px the page's script measures —; or (ticket #104)
//     from 860 px of width, in a window 720 px high, the rusty band of the sheet shown does not stick right where it lies when the band
//     of the tabs sticks (the bar, the band, the folder's gap: nothing jumps), or an anchor in the
//     sheet's body would land behind it — its height the CSS declares under its smallest, or the
//     height measured not counted; or (ticket #116, paperProblems, paperPageProblems) the page's paper
//     is not one sheet: the root does not declare the paper tile's size as src/assets/matiere/
//     papier-creme.png is served; the page's ground, and on a product page the band of the filing
//     tabs and the paper outside its folder's corners, is not the paper alone fixed to the window at
//     the page's size and place, under any selector or media query; a copy of the tile — the page's
//     (`body::before`), the band's (the band's first child, `.file-band-paper`, its ::before and its
//     ::after) — is missing, on a colour, not fixed, not half a tile off on both axes from the size
//     the root declares, blurred, blended or faded, unmasked, or its mask computed from the CSS is not
//     full on the first layer's seams or not nothing on its own (out of the fade's reach of a
//     crossing, under a quarter of a tile), on the window's grid at every width from 320 to 2560 px
//     for the band, with and without a scrollbar in `100vw`; the stuck band reaches the copy's first
//     row seam; the corners' copy is not the band's columns intersected with the corners' own mask;
//     a copy over the content or catching the pointer; the band's copy not its first child, empty and
//     hidden from screen readers;
//   - (src/lib/shell-textures.mjs) a texture of the matter (the shell's, the blocks', the pieces of the
//     measurement slip of ticket #29) is not served at texture/<id>.webp, at the size of its source in
//     src/assets/matiere/ — the band at its declared crop, the one exception (ticket #35) —, with an
//     alpha channel exactly when its source has a pixel that is not opaque; or the band served ends on
//     the rim under its cream edge (scripts/lib/check-block.mjs, bandEdgeProblems: each of its last 3
//     rows a blue of 180 at least); or the CSS names a texture it does not serve; or a repeatable tile served there (papier-creme, brun-rouille,
//     papier-carte; ticket #28, scripts/lib/check-texture.mjs) shows its seam — the gap of the
//     neighbouring columns (rows) at its edge more than twice their gap inside it — or lost its grain —
//     the gap inside it under 70 % of its source's;
//   - (scripts/lib/check-block.mjs, ticket #28) a block of a page (the home page's catalog) is not the
//     paper card capped by its band: its band not first, its title (an <h2>) not in its band, the
//     block not named by it; the home page's blocks not titled `site.home.catalogTitle`; or the CSS
//     does not draw the band with its asset (bandeau, its centre filled, its middle repeated across),
//     the card on the paper under its tile with its 1.5 px brown edge and 10 px corners, the title
//     cream, the reference manila; or, on the home page, the spread of the ink is not the human's
//     dosage (0 0 <r> currentColor: the block's title 0.5 px, a tile's name 0.45 px, a shelf's title
//     and the reference 0.25 px, the pitch, the taglines and the cream texts on
//     the shell's brown none), or the pitch is not vermilion (scripts/lib/check-home.mjs); or, on a
//     product page, the spread of the ink is not the same dosage on its parts (ticket #29,
//     PRODUCT_INK: the bands' titles 0.5 px, the name, the slip's figure, the stamp's word 0.45 px,
//     the labels, licences and references 0.25 px, the body and the values none), or (ticket #109,
//     referenceStyleProblems) the product's name in a block's reference is not set apart, larger or
//     bolder, in the reference's mono and manila, on its baseline, the rest 12 px in 500 — and
//     (ticket #115) the repository link in it the reference's mono, 12 px in 500, manila at rest and
//     under the pointer, in capitals, underlined under the pointer only;
//   - (scripts/lib/check-slip.mjs, ticket #29) the measurement slip of a product page is not in its
//     wrap, without its perforated strip (hidden from a screen reader) left of its sheet, its title
//     not first on its sheet; or the CSS does not lay the strip's three pieces on the manila, the
//     perforation repeated `round` down (never cut) where no tier counts it, the sheet on its paper
//     piece, the title on its piece stretched, the bars on their pieces, the shadow sheet on the paper
//     edged --brown-light; or (ticket #35, perforationProblems, with the sizes of the pieces) a piece of
//     the strip leaves a gap at its join with the run of perforations, or covers more than 4 px of it,
//     or the perforations are not counted by container tiers, each the whole number nearest to the run,
//     from 200 px of strip to 1500 px at least; or (ticket #73, pinnedSlipCheck) the slip clipped onto
//     the poster, laid out from the CSS at the widths of the ticket and at every width from 320 to
//     1300 px (without and with a classic scrollbar), its height taken from 200 to 900 px, has a point
//     of its body or its clip inside the poster's protected zone (the image less 44/1200 of its side
//     on each edge, where the drawing's text lies), touches none of the poster's image, or bites it
//     deeper than before its frame left (ticket #105, MAX_BITE: before its tilt, 8 px side by side,
//     6 px stacked), or is not tilted with its clip at its top; or (ticket #117, brassClipProblems)
//     its clip is not drawn as the certificate's on the home page — the same border, gradient and
//     corners, an inner shadow along its bottom, a dark slit centred above it, scaled to its size;
//   - (scripts/lib/check-home.mjs) the home page's title is not the zUrp Embedded plate: not exactly
//     one visible <h1>, before <main>, holding the one image marked data-home-plate inside a link to
//     `/`, its alt text the site's name (content/site.yml `name`), every file of it a WebP re-encoded
//     from src/assets/brand/zurp-embedded-plaque.png, its sizes the widths the full header shows its picture at;
//   - (tickets #84 and #90, scripts/lib/check-home.mjs, homeExhibitProblems) the home page, read in
//     each language of the site, has not in <main>, before its catalog's block, its one exhibit: the
//     clipboard with its clip and the certificate — the page's one image marked
//     data-home-certificate, every file of it a WebP re-encoded from
//     src/assets/home/nyan-cat-certificate.png, its width and height the source's proportions, its alt
//     text `home.certificateAlt` of the reader's language, announced 680 px wide at least at a window
//     of 1280 px, the content of the button, named `home.certificateView.open`, that opens its
//     enlarged view: a popover holding the certificate at its native width, lazy, and its close
//     button, `home.certificateView.close` —, then the registration slip: its head, the Bureau
//     (`home.bureau`, its title then its verbs, ticket #174), then its boxes
//     OBJECT, MEDIUM, PROVENANCE, ON FILE AT in that order and no other, in the page nor in content/, each a label over its value in the
//     reader's words (`home.registry`), the OBJECT's value the pitch of the reader's language, the ON
//     FILE AT's the link to `org.url`, its text `shell.footer.orgLink`; or a rule crops the
//     certificate or changes its proportions (certificateStyleProblems); or (clipboardStyleProblems,
//     ticket #105) the clipboard draws anything around the certificate — a ground, a ring, a padding,
//     a border —, or its clip no longer bites the certificate's top edge, or bites it more than 6 px;
//     or (exhibitStyleProblems) the
//     certificate's column is not the widest, the CSS lays it out under 680 px at a window of 1280 px,
//     or the pitch can pass 22 px; or (check-reflow.mjs, textsReflowCheck) a value of the slip, the
//     pitch or the link can widen the page past 320 px;
//   - (scripts/lib/check-home.mjs) the home page's registration slip is not its head, the
//     Bureau, then its perforated strip
//     (hidden from a screen reader) beside its list, a valid one, and nothing else; or its head is not on
//     the shell's brown, as wide as the slip and touching it, in its double rule — two cream lines of 1 px,
//     7 px inside its edge, never `double` —, its title on one line from 320 px and smaller than the
//     header's motto from 860 px; or the rules that
//     reach these very elements — not the measurement slip's of a product page — do not lay the strip
//     as that slip's (its three pieces, its joins, its tiers), as high as the slip, the sheet and the
//     shadow sheet on their paper; or one of them has a rounded corner or is tilted
//     (registrySlipProblems); or (catalogLayoutProblems) a tile of the catalog is not 370 to 380 px
//     wide, its block centred, at a window of 860, 1024, 1280 and 1920 px, with a classic scrollbar or without, or the block does not take the
//     width it has in a narrower one; or its sections and its tiles do not go from one column to two at
//     the same window, 860 px; or, on one, they are not as wide as the block's body, 576 px at most and centred
//     in it, a title, a name and a tagline on the poster's left edge (ticket #246); or, on two columns, a section of one product takes more than one case,
//     a section of several less than the whole width; or a section may leave its place in the order of
//     the page, or an empty case holds anything; or (ticket #197, posterSizesProblems) at a window of 320
//     to 1920 px the `sizes` of a product's own poster announces less than its tile, by more than 2 px,
//     or more than 15 % over it, the page with or without a classic scrollbar — and so of the poster on top of
//     a product page, with a slip or without (pagePosterSizesProblems, ticket #246); or
//     (tileHoverProblems, ticket #207) a tile under the pointer has not its orange frame of 4 px, 3 px off its poster, and its name underlined, changes
//     anything else, keeps them after a tap on a touch screen or its frame over the focus ring, or the
//     frame has not its room;
//   - the social cards: the og:image of a page is not a file of dist/; the home page's is not the
//     site's card (brand/site-card.jpg, the plate on the rusty brown, src/lib/site-card.mjs), or a product
//     page's is (a product page keeps its poster's card — its own social card without a poster);
//     dist/ serves the retired « Low-Tech & DIY » panel (brand/low-tech-diy.webp) — its name in a text is free, a project may write it;
//   - an image the home page or a product page shows (the `src` or a `srcset` candidate of an <img>
//     or a <source> of the site) is not a file of dist/; a product without a poster (`posterPath`
//     null) has a file at brand/posters/<slug>.webp, or its tile on the home page does not show the
//     provisional poster its slug picks (src/lib/placeholder-posters.mjs, placeholderFor).
//   - (scripts/lib/check-charte.mjs, the charte rév. C § 10, COL-01 and TYPO-01 read without a browser)
//     the CSS a page is served with does not declare the 12 tokens on :root at their values, or gives
//     one another value; the site's CSS (dist/_astro/*.css, the <style> and style="" of the pages) has
//     a dark theme (a @media on prefers-color-scheme: dark, a color-scheme or a <meta name=
//     "color-scheme"> naming dark, light-dark()), a literal colour neither one of the 12 nor an
//     exception of its list at the exception's own selectors, a colour token outside the 12, a family outside the charte's three, a
//     width but 125 % or 112–118 %, a weight outside its family's range; a page does not
//     load by itself — the stylesheets it links, its <style> — the @font-face rules of Archivo up to
//     the width 125 at 800–900, of IBM Plex Sans and Mono at 400–600, for the letters of English and French;
//   - (scripts/lib/check-fonts.mjs) a page or a stylesheet of dist/ loads a stylesheet, a font or any
//     file its CSS names from another host, or a page preconnects to one: the site serves its own
//     fonts (src/assets/fonts/pages/); or a file an @font-face rule names is not a WOFF2 of dist/.
//   - (scripts/lib/check-a11y.mjs, the charte rév. C § 10, A11Y-01 and A11Y-02 read without a browser,
//     ticket #24) the CSS a page is served with does not draw the light grounds' focus ring orange
//     edged with ink, or another focus rule than the brown grounds' redraws a ring, or a brown
//     ground's ring is not a solid ring of 2 px at least 3:1 on the shell's brown as rendered at its
//     lightest — the rusty tile as dist/ serves it, under its veil and its grain at their most opaque
//     and lightest (tickets #28, #76) —, or the ring of the repository link on the band of a block is
//     not a solid ring of 2 px at least 3:1 on its ink edge, else on the band's body at its lightest
//     pixel (ticket #115, bandRingProblems); a text of the footer, its stamp included, is under 4.5:1 on
//     the brown (that rendered brown and the brown token), at rest, under the pointer, focused or
//     pressed, the cascade applied (ticket #35); the line of the build in that stamp loses its selection
//     or the pointer, takes the hand of a link, or something of the stamp may lie over it (ticket #204,
//     stampLineProblems); and so the text of a choice of the button of the
//     languages, the one shown and the others, in each form of the header, on its own tile's lightest
//     pixel (tickets #75, #79); the
//     grain of the shell cannot be read (ticket #76); on a product page,
//     a rule clips a filing tab (or cuts their row), or the band of the filing tabs is not opaque from
//     its top to its bottom, or its ground is not the paper laid on as a texture, or a tab lies on a
//     flat colour or off the manila (tickets #96, #102, #104, fileBandGroundProblems), or the open
//     tab is not one with the folder in front — its ground, its sides, its join down to the folder,
//     no gap, no line —, or a closed tab has a join of its own besides every tab's, or the sheet
//     (`.block`) has a margin over it, off its folder (tickets #102, #104, #111, #127,
//     fileTabJoinProblems), or the folders behind are out of their staircase — a slice off its
//     depth's 4 px step, two at one level —, or a closed tab stands on no slice's top edge, or is not
//     one with its folder — no join over the slice's edge, a line, a gap (tickets #102, #111,
//     filePileProblems), or the folder is not manila under its paper, the sheet off its paper, the
//     gap around it under 12 px from 860 px or not smaller under, or the sheet's band stuck lets the
//     text scrolling under it show — through it, over it, under the band of the tabs (ticket #104,
//     fileFolderProblems), or the folder in front is not edged as the folders behind — its sides, its
//     bottom, its top drawn by the band beside the open tab, under its join, the page's paper outside
//     its corners — nor rounded as they are, in the flow and stuck (ticket #109,
//     fileFolderEdgeProblems); the « MEASURED » or
//     « SPECIMEN » stamp's text, its
//     opacity and mixes resolved, is under 4.5:1 on its ground; a table has no header cell, or the
//     « File status » table has no name of its own; the text of a pill of the file status is under
//     4.5:1 on one of its grounds (the rusty tile at its lightest pixel, ticket #29).

import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { loadBuiltCatalog } from '../zurp-o-matic/catalog/built.mjs';
import { readConfig } from '../zurp-o-matic/config.mjs';
import { artifactFile } from '../zurp-o-matic/catalog/loader.mjs';
import { withInterpretation } from '../src/lib/interpretation.mjs';
import { manualImages, manualTabs } from '../src/lib/manual.mjs';
import { iconProblems } from './lib/check-icons.mjs';
import { installArtifactProblems, installDistProblems } from './lib/check-install.mjs';
import { manualDirProblems, manualOriginalProblems, manualPageProblems, unpublishedProblems, UNPUBLISHED_MARKER } from './lib/check-manual.mjs';
import { PICTURE_SIDE, SAME_PICTURE, installCopyProblems, pageTopProblems, posterPictureProblems, productPageProblems, repoLinkProblems } from './lib/check-page.mjs';
import { fileBandReserveProblems, fileTableProblems, fileTabsRowProblems, inlineStyles, installCommandStyleProblems, newTabProblems, styleProblems, topStyleProblems } from './lib/check-style.mjs';
import { SHELL_MATTER, SHELL_TEXTURES as SHELL_TEXTURE_URLS, headerWordsProblems, paperPageProblems, paperProblems, shellPageProblems, shellStyleProblems } from './lib/check-shell.mjs';
import { catalogLayoutProblems, certificateStyleProblems, clipboardStyleProblems, exhibitStyleProblems, homeExhibitProblems, homePlateProblems, homeTitleShownProblems, pitchProblems, posterSizesProblems, registrySlipProblems, tileHoverProblems } from './lib/check-home.mjs';
import { BLOCK_TEXTURES, PRODUCT_INK, PRODUCT_NO_INK, bandEdgeProblems, bandSliceOf, blockPageProblems, blockStyleProblems, inkProblems, referenceStyleProblems } from './lib/check-block.mjs';
import { SLIP_PIECES, brassClipProblems, pagePosterSizesProblems, perforationProblems, pinnedSlipCheck, slipPageProblems, slipStyleProblems } from './lib/check-slip.mjs';
import { homeTexts, reflowCheck, textsReflowCheck } from './lib/check-reflow.mjs';
import { WINDOWS, stackingProblems } from './lib/check-stacking.mjs';
import { arrivalCheck } from './lib/check-arrival.mjs';
import { frameScriptProblems, framesCheck } from './lib/check-frames.mjs';
import { WIDTHS as TAB_WIDTHS, tabArrowsProblems, tabsMechanismProblems } from './lib/check-tabs.mjs';
import { STUCK_SHARE, STUCK_WIDTHS, stuckCheck } from './lib/check-stuck.mjs';
import { langPageProblems, noScriptProblems, pageInLanguage, pageLanguages, problemsInEachLanguage } from './lib/check-languages.mjs';
import { PAGE_FIELDS } from './lib/check-page.mjs';
import { SITE_LANG, SITE_LANGS, inLanguage, siteLangOf } from '../src/lib/languages.mjs';
import { lightestPixel, tileMeasure, tileProblems } from './lib/check-texture.mjs';
import { PALETTE, colourProblems, darkSchemePageProblems, darkThemeProblems, fontProblems, fontRequestProblems, parseColour, tokenProblems } from './lib/check-charte.mjs';
import { NOT_FOUND_PAGE, htmlFileProblems, isHtml, notFoundLinkProblems, notFoundPageProblems } from './lib/check-not-found.mjs';
import { documentProblems } from './lib/check-document.mjs';
import { cssHostProblems, fontFaces, fontFileProblems, fontFiles, hostProblems, pageCss } from './lib/check-fonts.mjs';
import { bandBodyLightest, bandRingProblems, brownRingProblems, contrast, fileBandGroundProblems, fileFolderEdgeProblems, fileFolderProblems, filePileProblems, fileTabClipProblems, fileTabJoinProblems, focusRingProblems, footerContrastProblems, langChoiceContrastProblems, pillContrastProblems, shellGroundLightest, shellWordsContrastProblems, stampContrastProblems, stampLineProblems, tableProblems } from './lib/check-a11y.mjs';
import { BREAKPOINTS } from '../src/lib/breakpoints.mjs';
import { LICENSE_KINDS, inlineMarkdown, readMarkdown, siteContent } from '../src/lib/content.mjs';
import { textOf } from './lib/check-shell.mjs';
import { pageOptionsIn, productPageTexts } from '../src/lib/sheet-page.mjs';
import { licenseBadgePath } from '../src/lib/license-badge.mjs';
import { statusBadgePath } from '../src/lib/status-badge.mjs';
import { SIGNATURE_PATH } from '../src/lib/signature-image.mjs';
import { PLACEHOLDER_IDS, placeholderFor, placeholderPath } from '../src/lib/placeholder-posters.mjs';
import { iconOriginal, iconUrlPath } from '../src/lib/brand-icon.mjs';
import { SHELL_TEXTURES, servedSize, texturePath, textureSource } from '../src/lib/shell-textures.mjs';
import { stampLines } from '../src/lib/stamp-line.mjs';
import { ENGINE_SLUG, builtCommit, shortRev } from '../zurp-o-matic/build-stamp.mjs';

const MAX_IMAGE_BYTES = 600 * 1024; // 614 400

/** Each URL of an image `html` shows: the `src` and every candidate of the `srcset` of each <img> and <source>. */
function imageUrlsOf(html) {
  const urls = [];
  for (const [, attrs] of html.matchAll(/<(?:img|source)\b([^>]*)>/gi)) {
    const src = attrs.match(/\ssrc="([^"]*)"/i)?.[1];
    if (src) urls.push(src);
    const srcset = attrs.match(/\ssrcset="([^"]*)"/i)?.[1];
    if (srcset) urls.push(...srcset.split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean));
  }
  return urls;
}
const IMAGE_EXT = /\.(webp|jpe?g|png|avif|gif|svg|ico)$/i;
const HOME_PAGE = 'index.html';
// The site's social card: the home page's, and the default of any page (src/lib/brand-images.ts, SITE_CARD_PATH).
const SITE_CARD = 'brand/site-card.jpg';
// The retired « Low-Tech & DIY » panel (its third-party character may not be shown): never served again.
const RETIRED_PANEL = 'brand/low-tech-diy.webp';
// Stable URLs that do not depend on the catalog. Mirror of src/lib/brand-images.ts and src/lib/site-icons.ts.
const FIXED_URLS = [
  'brand/avatar.png',
  // The footer block of the product READMEs (content/readme-kit/product-footer.md, ticket #115).
  'brand/zurp-plate.webp',
  SIGNATURE_PATH,
  // The provisional posters a product repository copies as its poster (content/readme-kit/guide.md, § 2).
  ...PLACEHOLDER_IDS.map(placeholderPath),
  'favicon.ico',
  'favicon-16.png',
  'favicon-32.png',
  'icon-192.png',
  'apple-touch-icon.png',
];
// Stable URLs per product: its poster's and its icon's only when it has one (the engine publishes a
// product without: `posterPath`, `iconPath` and `iconFile` null, zurp-o-matic/catalog/read.mjs — the README
// kit cites none for it).
const productUrls = (p) => [
  ...(p.posterPath === null ? [] : [`brand/posters/${p.slug}.webp`]),
  ...(p.iconFile === null ? [] : [iconUrlPath(p.slug)]),
  `brand/social/${p.slug}.jpg`,
  statusBadgePath(p.slug),
  ...LICENSE_KINDS.map((kind) => licenseBadgePath(p.slug, kind)),
];

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = resolve(process.argv[2] ?? join(repoRoot, 'dist'));

if (!existsSync(distDir) || !statSync(distDir).isDirectory()) {
  console.error(`FAIL: ${distDir} does not exist — run the build first.`);
  process.exit(1);
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (entry.isFile()) out.push(p);
  }
  return out;
}

/**
 * A check of the CSS a page is served with, `check(css, where)`, played once per CSS: the product pages
 * are served with a few, the same from page to page, and such a check reads nothing else of a page.
 * Each page is still given every problem, in its own name.
 * @param {(css: string, where: string) => string[]} check
 * @returns {(css: string, where: string) => string[]}
 */
function oncePerCss(check) {
  const PAGE = '\u0000the page\u0000';
  const known = new Map();
  return (css, where) => {
    if (!known.has(css)) known.set(css, check(css, PAGE));
    return known.get(css).map((problem) => problem.replaceAll(PAGE, where));
  };
}

const files = walk(distDir).map((abs) => ({ abs, rel: relative(distDir, abs).split(sep).join('/') }));
const errors = [];

// --- 1. Image weight ceiling ---------------------------------------------------------------------
const images = files.filter((f) => IMAGE_EXT.test(f.rel)).map((f) => ({ ...f, size: statSync(f.abs).size }));
for (const img of images) {
  if (img.size > MAX_IMAGE_BYTES) errors.push(`image too heavy: dist/${img.rel} is ${img.size} bytes > ${MAX_IMAGE_BYTES} bytes (600 KB)`);
}
console.log(`Images in dist/: ${images.length} (ceiling ${MAX_IMAGE_BYTES} bytes)`);

// --- 2. One page per product of the built catalog, plus the home page ------------------------------
// What the pages read: each product with the site's interpretation (src/data/catalog.ts does the same).
const built = await loadBuiltCatalog();
const catalog = { ...built, products: built.products.map((p) => withInterpretation(p, (sha256) => readFileSync(artifactFile(repoRoot, sha256)))) };
const slugs = catalog.products.map((p) => p.slug);
if (slugs.length === 0) errors.push('the built catalog holds no product');
console.log(`Catalog source of the build: ${catalog.read} — ${slugs.length} product(s): ${slugs.join(', ')}`);

const expected = new Set([HOME_PAGE, ...slugs.map((s) => `${s}/index.html`)]);
const found = new Set(files.map((f) => f.rel).filter((rel) => rel.endsWith('index.html')));
for (const page of expected) if (!found.has(page)) errors.push(`missing page: dist/${page}`);
console.log(`Pages: ${found.size} found, ${expected.size} expected`);

// --- 2b. The not-found page the three sites share, no link to it, and no other HTML file -----------
const siteHost = new URL(readConfig(repoRoot).site).host;
const htmlFiles = files.filter((f) => isHtml(f.rel));
const notFound = htmlFiles.find((f) => f.rel === NOT_FOUND_PAGE);
errors.push(...notFoundPageProblems(notFound ? readFileSync(notFound.abs) : null));
errors.push(...htmlFileProblems(htmlFiles.map((f) => f.rel), catalog.products));
const linking = htmlFiles.filter((f) => f !== notFound);
for (const f of linking) errors.push(...notFoundLinkProblems(readFileSync(f.abs, 'utf8'), f.rel, siteHost));
console.log(`Not-found page: dist/${NOT_FOUND_PAGE} compared with the page the three sites share; ${linking.length} other HTML file(s) read, only the site's pages and the benches of the catalog allowed, none to link to it`);

// --- 2c. The pages the site writes, as documents: nothing after </html>, no comment (ticket #197) ----
// Not the not-found page nor the benches: served as they are, the site does not write them.
const written = files.filter((f) => expected.has(f.rel));
for (const f of written) errors.push(...documentProblems(readFileSync(f.abs, 'utf8'), `dist/${f.rel}`));
console.log(`Documents: ${written.length} page(s) of the site read, nothing after </html> and no HTML comment`);

// --- 3. Files at the stable URLs the READMEs consume ----------------------------------------------
const stable = [...FIXED_URLS, ...catalog.products.flatMap(productUrls)];
for (const path of stable) {
  const abs = join(distDir, path);
  if (!existsSync(abs) || !statSync(abs).isFile()) errors.push(`missing file at a stable README URL: dist/${path}`);
}
// A product without a poster has no poster URL: nothing served in its name.
const posterless = catalog.products.filter((p) => p.posterPath === null).map((p) => p.slug);
for (const slug of posterless) if (existsSync(join(distDir, `brand/posters/${slug}.webp`))) errors.push(`dist/brand/posters/${slug}.webp is served: ${slug} has no poster`);
console.log(`Stable README URLs: ${stable.length} expected; without a poster, none served: ${posterless.join(', ') || 'no product'}`);
// In its place, the tile of a product without a poster on the home page shows the provisional
// poster its slug picks (src/lib/placeholder-posters.mjs, placeholderFor), never no image.
const homeHtml = found.has(HOME_PAGE) ? readFileSync(join(distDir, HOME_PAGE), 'utf8') : '';
for (const slug of posterless) {
  const tile = homeHtml.match(new RegExp(`<a class="tile"[^>]*href="/${slug}/"[^>]*>([\\s\\S]*?)</a>`))?.[1];
  const want = `/${placeholderPath(placeholderFor(slug))}`;
  const shows = [...(tile ?? '').matchAll(/<img\b[^>]*\ssrc="([^"]*)"/gi)].map((m) => m[1]);
  if (tile === undefined) errors.push(`dist/${HOME_PAGE}: no tile links /${slug}/`);
  else if (shows.length !== 1 || shows[0] !== want) {
    errors.push(`dist/${HOME_PAGE}: the tile of ${slug}, a product without a poster, shows ${shows.length ? shows.join(', ') : 'no image'}, expected the provisional poster its slug picks, ${want}`);
  }
}
console.log(`Without a poster, the provisional poster its slug picks on its tile: ${posterless.map((slug) => `${slug} (${placeholderFor(slug)})`).join(', ') || 'no product'}`);

// --- 3b. The icons of the organisation README ------------------------------------------------------
errors.push(...(await iconProblems(distDir, catalog.products, (file) => readFileSync(iconOriginal(repoRoot, file)))));
const withIcon = catalog.products.filter((p) => p.iconFile !== null).map((p) => p.slug);
console.log(`Icons of the organisation README: ${withIcon.length} compared with the image the sheet names (${withIcon.join(', ') || 'no product'}), none served for another product`);

// --- 4. What each product publishes to install: its ESP folder, its bench, no stray bench ----------
// The guard of the engine's install tool (zurp-o-matic/install/check-dist.mjs).
errors.push(...installArtifactProblems(readConfig(repoRoot).artifacts).map((p) => `zurp-o-matic.yml: ${p}`));
errors.push(...installDistProblems(distDir, catalog.products));
const withEsp = catalog.products.filter((p) => p.install?.esp).map((p) => p.slug);
const withBench = catalog.products.filter((p) => p.install?.bench).map((p) => p.slug);
console.log(`Install: ESP Web Tools manifest: ${withEsp.join(', ') || 'none'}; bench: ${withBench.join(', ') || 'none'}`);

// --- 5. The manual of each product: its images, nothing of a manual file the site does not publish ---
for (const p of catalog.products) errors.push(...manualDirProblems(distDir, p), ...manualOriginalProblems(files, p));
const unpublished = unpublishedProblems(files);
errors.push(...unpublished);
console.log(`Manual files not published: ${unpublished.length ? `${unpublished.length} file(s) of dist/` : 'no file of dist/'} hold ${UNPUBLISHED_MARKER}`);
console.log(`Manual images: ${catalog.products.reduce((n, p) => n + manualImages(p).length, 0)} in dist/<slug>/manual/`);

// --- 6. Each product page as the catalog says: its sheet's data, its licences, its repository link --
const productTexts = productPageTexts(siteContent(repoRoot));
// The site's texts in each language of the site: a page read in a language is checked against them in it.
const pageOptions = (lang) => pageOptionsIn(repoRoot, lang);
for (const p of catalog.products) {
  const page = join(distDir, p.slug, 'index.html');
  if (!existsSync(page)) continue;
  const html = readFileSync(page, 'utf8');
  errors.push(...productPageProblems(html, p, pageOptions));
  errors.push(...pageTopProblems(html, p, pageOptions));
  errors.push(...installCopyProblems(html, p, pageOptions));
  errors.push(...manualPageProblems(html, p, pageOptions));
  errors.push(...repoLinkProblems(html, p, pageOptions));
}
const count = (f) => catalog.products.filter(f).length;
console.log(
  `Product pages: ${catalog.products.length} checked — measurements on ${count((p) => p.measurements)} (test data on ${count((p) => p.measurements?.illustrative)}), ` +
    `file status on ${count((p) => p.fileStatus)}, install command on ${count((p) => p.installCommand)}, the blocks of a manual on ${count((p) => manualTabs(p))}; the repository link in the reference of each block`,
);

// --- 6b. The poster on top of each product page: the product's own picture (ticket #65) ------------
// Its own poster: every file its image names shows the picture of brand/posters/<slug>.webp, compared
// at PICTURE_SIDE px a side; the provisional one of a product without its own is pageTopProblems's.
const { default: sharp } = await import('sharp');
const smallPixels = async (file) => new Uint8Array(await sharp(file).resize(PICTURE_SIDE, PICTURE_SIDE, { fit: 'fill' }).removeAlpha().toColourspace('srgb').raw().toBuffer());
let farthest = 0;
let compared = 0;
for (const p of catalog.products) {
  const page = join(distDir, p.slug, 'index.html');
  if (!existsSync(page)) continue;
  const { problems, distances } = await posterPictureProblems(readFileSync(page, 'utf8'), p, distDir, smallPixels);
  errors.push(...problems);
  compared += distances.length;
  farthest = Math.max(farthest, ...distances);
}
console.log(`Posters on top of the product pages: ${compared} file(s) of their own posters compared with brand/posters/<slug>.webp, the farthest at ${farthest.toFixed(4)} (at most ${SAME_PICTURE}); the provisional poster its slug picks on ${posterless.length} page(s)`);

// --- 7. The styles: straight but for the chosen exceptions, still under the pointer, ↗ for a new tab --
const sheets = files.filter((f) => f.rel.startsWith('_astro/') && f.rel.endsWith('.css'));
for (const f of sheets) errors.push(...styleProblems(readFileSync(f.abs, 'utf8'), `dist/${f.rel}`));
const pages = files.filter((f) => expected.has(f.rel));
const stylesheets = new Map(files.filter((f) => f.rel.endsWith('.css')).map((f) => [f.rel, readFileSync(f.abs, 'utf8')]));
const styleSite = { host: siteHost, read: (path) => stylesheets.get(path) ?? null };
/**
 * The CSS the page `rel` of dist/ is served with: the stylesheets of the site it links, in their order
 * — never one it does not link (pageCss of scripts/lib/check-fonts.mjs) —, then its <style> elements and
 * its style="" attributes.
 */
const cssOf = (html, rel) => [...pageCss(html, rel, styleSite).filter(({ from }) => from !== rel).map(({ css }) => css), inlineStyles(html)].join('\n');
const installing = new Set(catalog.products.filter((p) => p.installCommand).map((p) => `${p.slug}/index.html`));
const installCommandOnce = oncePerCss(installCommandStyleProblems);
const productTopOnce = oncePerCss((css, where) => [...topStyleProblems(css, where), ...fileTabsRowProblems(css, where), ...fileBandReserveProblems(css, where)]);
for (const f of pages) {
  const html = readFileSync(f.abs, 'utf8');
  const css = cssOf(html, f.rel);
  errors.push(...styleProblems(inlineStyles(html), `dist/${f.rel} (inline)`));
  errors.push(...newTabProblems(html, `dist/${f.rel}`, productTexts.newTabArrow));
  if (installing.has(f.rel)) errors.push(...installCommandOnce(css, `dist/${f.rel}`));
  if (f.rel !== HOME_PAGE) errors.push(...productTopOnce(css, `dist/${f.rel}`));
  errors.push(...problemsInEachLanguage(html, (page) => fileTableProblems(page, css, `dist/${f.rel}`)));
}
const withFileStatus = catalog.products.filter((p) => p.fileStatus).length;
console.log(`Styles: ${sheets.length} stylesheet(s) and ${pages.length} page(s) read; the install command wraps, and its line copies as the command alone, on ${installing.size} page(s); the « File status » table holds in its frame on ${withFileStatus} page(s); the top of ${pages.length - 1} product page(s) — the head centred, the brown rule, the poster bare —, and the row of their filing tabs, one row that scrolls`);

// --- 8. The shell of every page: the header and the footer of the template, their colours, no rounded corner --
const site = siteContent(repoRoot);
const productOf = new Map(catalog.products.map((p) => [`${p.slug}/index.html`, p]));
// The footer's stamp: the build's day (today's, or yesterday's for a build just before midnight, UTC)
// and the commit built, read as the build read it (zurp-o-matic/build-stamp.mjs); its engine's name, and
// it alone, a link to the engine's page exactly when the catalog has one.
const rev = shortRev(builtCommit({ root: repoRoot }));
// One clock for every page and language of this check.
const now = new Date();
const engineHref = slugs.includes(ENGINE_SLUG) ? `/${ENGINE_SLUG}/` : null;
// The paper tile's size, read at its source as it is served (ticket #116): the period the page's
// paper and the copy over its seams are checked at.
const paperTile = servedSize('papier-creme', await sharp(join(repoRoot, textureSource('papier-creme'))).metadata());
/** What the shell of a page says to a reader of `lang`, a language of the site (content/ and content/fr/). */
const shellWant = (lang, home) => {
  const s = siteContent(repoRoot, lang);
  return {
    home,
    name: s.name,
    homeLabel: s.header.homeLabel,
    devise: s.header.subtitle,
    smallPrint: s.header.smallPrint,
    bureau: s.home.bureau,
    owner: s.shell.footer.owner,
    orgLink: s.shell.footer.orgLink,
    orgUrl: s.org.url,
    stamp: { by: s.shell.footer.stamp.by, engine: s.shell.footer.stamp.engine, lines: stampLines(s.shell.footer.stamp, { rev, now }), href: engineHref },
  };
};
// The header's words, in each language of the site, laid out from the CSS (ticket #174).
const headerWords = Object.fromEntries(SITE_LANGS.map((lang) => {
  const { subtitle, smallPrint } = siteContent(repoRoot, lang).header;
  return [lang, { devise: subtitle, smallPrint }];
}));
const shellOnce = oncePerCss((css, where) => [...shellStyleProblems(css, where), ...headerWordsProblems(css, where, headerWords)]);
const paperOnce = oncePerCss((css, where) => paperProblems(css, where, paperTile));
for (const f of pages) {
  const html = readFileSync(f.abs, 'utf8');
  const css = cssOf(html, f.rel);
  // The shell as each reader reads it, in the site's words of their language.
  errors.push(...problemsInEachLanguage(html, (page, lang) => shellPageProblems(page, `dist/${f.rel}`, shellWant(siteLangOf(lang), f.rel === HOME_PAGE))));
  errors.push(...shellOnce(css, `dist/${f.rel}`));
  // The page's paper as one sheet (ticket #116): one grid fixed to the window, the copy over its seams.
  errors.push(...paperOnce(css, `dist/${f.rel}`), ...paperPageProblems(html, `dist/${f.rel}`));
}
// The textures the shell's CSS names: each served, at its source's size, its transparency kept.
const served = new Set(SHELL_TEXTURES.map(({ id }) => `/${texturePath(id)}`));
for (const url of [...Object.values(SHELL_TEXTURE_URLS), ...Object.values(BLOCK_TEXTURES), ...Object.values(SLIP_PIECES)]) if (!served.has(url)) errors.push(`the CSS names the texture ${url}, which src/lib/shell-textures.mjs does not serve`);
/** The raw pixels of an image file: { data, width, height, channels }. */
const pixels = async (file) => {
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels };
};
const measured = [];
let brownGround = null;
let shellGround = null;
// The band of a block as dist/ serves it (ticket #115: the ring of the repository link on its body).
let bandImage = null;
let setGround = null;
/** The shell's brown as rendered, as the messages name it. */
const SHELL_GROUND_NAME = "the shell's brown as rendered at its lightest (the rusty tile, its veil, its grain)";
/** A colour { r, g, b } as #rrggbb. */
const hexOf = (c) => (c ? `#${['r', 'g', 'b'].map((k) => Math.round(c[k]).toString(16).padStart(2, '0')).join('')}` : '?');
for (const { id, tile } of SHELL_TEXTURES) {
  const abs = join(distDir, texturePath(id));
  if (!existsSync(abs)) {
    errors.push(`missing texture of the matter: dist/${texturePath(id)}`);
    continue;
  }
  const [source, out, stats] = await Promise.all([sharp(join(repoRoot, textureSource(id))).metadata(), sharp(abs).metadata(), sharp(join(repoRoot, textureSource(id))).stats()]);
  if (out.format !== 'webp') errors.push(`dist/${texturePath(id)} is ${out.format}, expected webp`);
  // At its source's size; the band at its declared crop, the one exception (src/lib/shell-textures.mjs).
  const want = servedSize(id, source);
  const cropped = want.height !== source.height ? `, the declared crop of ${textureSource(id)}` : `, the size of ${textureSource(id)}`;
  if (out.width !== want.width || out.height !== want.height) errors.push(`dist/${texturePath(id)} is ${out.width} × ${out.height}, expected ${want.width} × ${want.height}${cropped}`);
  // The band: it ends on its cream edge, never on the rim under it (scripts/lib/check-block.mjs).
  if (`/${texturePath(id)}` === BLOCK_TEXTURES.band) {
    bandImage = await pixels(abs);
    errors.push(...bandEdgeProblems(bandImage, `dist/${texturePath(id)}`));
  }
  // Its transparency: an alpha channel exactly when its source has a pixel that is not opaque.
  const transparent = source.hasAlpha && !stats.isOpaque;
  if (out.hasAlpha !== transparent) errors.push(`dist/${texturePath(id)} ${out.hasAlpha ? 'has' : 'has no'} alpha channel, ${textureSource(id)} ${transparent ? 'has transparent pixels' : 'is opaque'}`);
  // A repeatable tile: its seam and its grain, served against its source (ticket #28).
  if (tile) {
    const [got, want] = await Promise.all([pixels(abs), pixels(join(repoRoot, textureSource(id)))]);
    const [m, src] = [tileMeasure(got), tileMeasure(want)];
    errors.push(...tileProblems(m, src, `dist/${texturePath(id)}`));
    measured.push(`${id} R ${m.columns.ratio.toFixed(2)}/${m.rows.ratio.toFixed(2)}, G ${m.grain.toFixed(2)} (source ${src.grain.toFixed(2)})`);
    if (id === 'brun-rouille') {
      brownGround = lightestPixel(got);
      // The shell's brown as rendered, at the lightest its grain can make it (ticket #76): the ground
      // of the shell's texts and rings; and the same at the human's setting, for the log.
      shellGround = shellGroundLightest(got);
      setGround = shellGroundLightest(got, { ...SHELL_MATTER, grain: { ...SHELL_MATTER.grain, opacity: SHELL_MATTER.grain.set } });
    }
  }
}
console.log(`Shell: header and footer checked on ${pages.length} page(s), the header's words laid out in ${SITE_LANGS.join(' and ')} at every width, the Bureau in none, the footer's stamp ${JSON.stringify(stampLines(site.shell.footer.stamp, { rev, now })[0])}${engineHref ? `, its engine's name alone a link to ${engineHref}` : ', no link (the catalog has no page of the engine)'}; ${SHELL_TEXTURES.length} texture(s) served; the tiles: ${measured.join('; ')}; the page's paper one sheet on ${pages.length} page(s), its tile ${paperTile.width} × ${paperTile.height} px fixed to the window, the copy over its seams half a tile off`);

// --- 8b. The blocks: the paper card capped by its band; on the home page, the spread of the ink, the pitch --
const blockOnce = oncePerCss(blockStyleProblems);
const productInkOnce = oncePerCss((css, where) => inkProblems(css, where, { ink: PRODUCT_INK, none: PRODUCT_NO_INK }));
const referenceOnce = oncePerCss(referenceStyleProblems);
for (const f of pages) {
  const html = readFileSync(f.abs, 'utf8');
  const home = f.rel === HOME_PAGE;
  const css = cssOf(html, f.rel);
  errors.push(...problemsInEachLanguage(html, (page, lang) => blockPageProblems(page, `dist/${f.rel}`, home ? { titles: [siteContent(repoRoot, siteLangOf(lang)).home.catalogTitle] } : {})));
  if (/\bdata-block="block"/.test(html)) errors.push(...blockOnce(css, `dist/${f.rel}`));
  if (home) {
    errors.push(...inkProblems(css, `dist/${f.rel}`));
    errors.push(...pitchProblems(css, `dist/${f.rel}`));
  } else {
    errors.push(...productInkOnce(css, `dist/${f.rel}`));
    if (/\bdata-section-ref\b/.test(html)) errors.push(...referenceOnce(css, `dist/${f.rel}`));
  }
}
console.log(`Blocks: checked on ${pages.length} page(s); the ink at the human's dosage on every page, the home page's pitch`);

// --- 8c. The measurement slip of a product page: its perforated strip, its sheet, its pieces ----------
// The sizes of the strip's three pieces, their sources' (served at that size): the joins are computed with them.
const piece = async (url) => {
  const { id } = SHELL_TEXTURES.find((t) => `/${texturePath(t.id)}` === url);
  const { width, height } = await sharp(join(repoRoot, textureSource(id))).metadata();
  return { width, height };
};
const stripPieces = { top: await piece(SLIP_PIECES.top), step: await piece(SLIP_PIECES.step), bottom: await piece(SLIP_PIECES.bottom) };
let slipped = 0;
let pinned = 0;
let brassed = 0;
let pinnedGap = Infinity;
let pinnedTouch = Infinity;
let pinnedDepth = 0;
for (const f of pages) {
  const html = readFileSync(f.abs, 'utf8');
  // Its own poster, with a slip or without, announced at the width the CSS lays it out at (ticket #246).
  const board = html.match(/<[a-z]+\b[^>]*\bdata-page-board\b[^>]*>/i)?.[0];
  const scope = board?.match(/\bdata-astro-cid-[\w-]+/)?.[0] ?? null;
  errors.push(...pagePosterSizesProblems(html, cssOf(html, f.rel), `dist/${f.rel}`, { scope }));
  if (!/\bdata-slip\b/.test(html)) continue;
  slipped++;
  const css = cssOf(html, f.rel);
  // A slip per language of the measurements: its structure checked as each reader sees it.
  errors.push(...problemsInEachLanguage(html, (page) => slipPageProblems(page, `dist/${f.rel}`)));
  errors.push(...slipStyleProblems(css, `dist/${f.rel}`));
  errors.push(...perforationProblems(css, `dist/${f.rel}`, stripPieces));
  // The slip clipped onto the poster (ticket #73): laid out in the page's own scope.
  if (!board || !/\bdata-slip-pinned\b/.test(html)) {
    errors.push(`dist/${f.rel}: a page with a slip has no slip clipped onto its poster (a [data-page-board] holding a [data-slip-pinned])`);
    continue;
  }
  // Its clip, the site's one brass clip: the certificate's drawing, slit and shadow (ticket #117).
  if (homeHtml) {
    errors.push(...brassClipProblems({ html: homeHtml, css: cssOf(homeHtml, HOME_PAGE), where: `dist/${HOME_PAGE}` }, { html, css, where: `dist/${f.rel}` }));
    brassed++;
  }
  const pinnedCheck = pinnedSlipCheck(css, `dist/${f.rel}`, { scope });
  errors.push(...pinnedCheck.problems);
  pinned++;
  pinnedGap = Math.min(pinnedGap, pinnedCheck.gap);
  pinnedTouch = Math.min(pinnedTouch, pinnedCheck.onImage);
  pinnedDepth = Math.max(pinnedDepth, pinnedCheck.depth);
}
console.log(`Measurement slip: its strip, its sheet and its pieces on ${slipped} page(s); the joins of the perforated strip covered and its perforations counted by tiers; clipped onto the poster on ${pinned} page(s), outside the drawing's protected zone by ${pinnedGap.toFixed(1)} px at least, over ${pinnedTouch.toFixed(0)} px² of the poster at least, ${pinnedDepth.toFixed(1)} px deep at most before its tilt; its clip drawn as the certificate's on the home page, slit and shadow, on ${brassed} page(s)`);

// --- 8d. No text of a sheet widens a product page past 320 px (ticket #40) --------------------------
// Nor a text of the home page's registration slip, its pitch among them (ticket #84).
/** What the home page's exhibit says to a reader of `lang`, a language of the site (content/ and content/fr/). */
const homeWant = (lang) => {
  const s = siteContent(repoRoot, lang);
  return {
    alt: s.home.certificateAlt,
    bureau: s.home.bureau,
    registry: s.home.registry,
    pitch: textOf(inlineMarkdown(readMarkdown('home/pitch.md', repoRoot, lang))),
    view: s.home.certificateView,
    org: { url: s.org?.url, link: s.shell.footer.orgLink },
  };
};
let reflowTexts = 0;
let reflowWidths = [];
let homeReflowTexts = 0;
if (found.has(HOME_PAGE)) {
  const html = readFileSync(join(distDir, HOME_PAGE), 'utf8');
  const langs = pageLanguages(html);
  for (const lang of langs.length ? langs : [null]) {
    const page = lang === null ? html : pageInLanguage(html, lang);
    const { problems, texts } = textsReflowCheck(page, cssOf(html, HOME_PAGE), homeTexts(homeWant(siteLangOf(lang))), `dist/${HOME_PAGE}`, 'a text of the registration slip');
    errors.push(...problems.map((p) => (lang === null ? p : `${p} (read in ${lang})`)));
    homeReflowTexts += texts;
  }
  if (!homeReflowTexts) errors.push(`dist/${HOME_PAGE}: no text of the registration slip found in <main>: its reflow cannot be read`);
}
for (const f of pages) {
  const product = productOf.get(f.rel);
  if (!product) continue;
  const html = readFileSync(f.abs, 'utf8');
  // Each language of the page as its reader sees it, against the product in that language.
  const langs = pageLanguages(html);
  for (const lang of langs.length ? langs : [null]) {
    const page = lang === null ? html : pageInLanguage(html, lang);
    const { problems, texts, widths } = reflowCheck(page, cssOf(html, f.rel), inLanguage(product, lang ?? SITE_LANG, PAGE_FIELDS), `dist/${f.rel}`);
    errors.push(...problems.map((p) => (lang === null ? p : `${p} (read in ${lang})`)));
    reflowTexts += texts;
    reflowWidths = widths;
  }
}
console.log(`Reflow: ${reflowTexts} text(s) of the sheets read on ${productOf.size} product page(s), ${homeReflowTexts} of the registration slip on the home page — each to break or scroll in a frame, no flex or grid track to take its width — at ${reflowWidths.join(', ')} px`);

// --- 8d1. What is beside what: the stamps and the footer's sides turn with the whole page --------------
let stampedSections = 0;
for (const f of pages) {
  const html = readFileSync(f.abs, 'utf8');
  const css = cssOf(html, f.rel);
  errors.push(...problemsInEachLanguage(html, (page) => stackingProblems(page, css, `dist/${f.rel}`)));
  if (/\bdata-(stamp|specimen)\b/.test(html)) stampedSections++;
}
console.log(`Side by side: the two sides of the footer on ${pages.length} page(s), the stamp and its table on ${stampedSections}, one under the other under ${BREAKPOINTS.desktop} px and side by side from it, in each language, from ${WINDOWS.from} to ${WINDOWS.to} px, the stamp whole in its rule`);

// --- 8d2. The frames that scroll across: reached with a keyboard, named, their ring whole (ticket #223) --
// --- and the address of a heading of a manual, for the reader of its other language (ticket #225) ----
let framed = 0;
let arrivals = 0;
for (const f of pages) {
  if (!productOf.has(f.rel)) continue;
  const html = readFileSync(f.abs, 'utf8');
  const css = cssOf(html, f.rel);
  errors.push(...problemsInEachLanguage(html, (page, lang) => {
    const { problems, frames } = framesCheck(page, css, `dist/${f.rel}`);
    if (lang === null || lang === SITE_LANG) framed += frames;
    return problems;
  }));
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(([, tag, text]) => {
    const file = files.find((x) => `/${x.rel}` === tag.match(/\ssrc="([^"]*)"/i)?.[1]);
    return file ? readFileSync(file.abs, 'utf8') : text;
  });
  errors.push(...frameScriptProblems(html, scripts, `dist/${f.rel}`));
  const arrival = arrivalCheck(html, scripts, `dist/${f.rel}`);
  errors.push(...arrival.problems);
  arrivals += arrival.headings;
}
console.log(`Scroll frames: ${framed} around the tables and the blocks of code of ${productOf.size} product page(s), each a stop of the Tab key without JavaScript, named in each language, its focus ring whole`);
console.log(`Addresses of headings: ${arrivals} of a manual written in two languages, each leading the reader of the other to a place they see`);

// --- 8e. One block shown at a time, chosen by the anchor, without JavaScript (ticket #81) -----------
let tabbed = 0;
let mostStuck = null;
for (const f of pages) {
  const product = productOf.get(f.rel);
  if (!product) continue;
  const html = readFileSync(f.abs, 'utf8');
  errors.push(...tabsMechanismProblems(html, cssOf(html, f.rel), product));
  errors.push(...tabArrowsProblems(html, cssOf(html, f.rel), product));
  if (/\sdata-file-tabs[\s>=]/.test(html)) tabbed++;
  // What sticks on top of it, against the height of the window (ticket #194).
  const stuck = stuckCheck(html, cssOf(html, f.rel), product);
  errors.push(...stuck.problems);
  if (stuck.most && !(mostStuck?.share >= stuck.most.share)) mostStuck = { ...stuck.most, slug: product.slug };
}
console.log(`Tabs: on ${tabbed} product page(s) with blocks, every anchor played against the CSS at ${TAB_WIDTHS.join(', ')} px, in each language — one block shown, its tab open, each closed tab on the folder of its depth, no label of the name in the band, its layout the same in every state of the band, an arrow on each side of the row, in the page's flow, none shown without JavaScript; ${productOf.size - tabbed} page(s) without a block, without a band`);
console.log(`Stuck on top: on ${tabbed} product page(s) with blocks, from ${STUCK_WIDTHS[0]} to ${STUCK_WIDTHS.at(-1)} px wide and at every height, in each language, once more than the bar sticks the whole takes ${STUCK_SHARE * 100} % of the window at most${mostStuck ? ` (the most: ${(mostStuck.share * 100).toFixed(1)} %, ${mostStuck.slug} at ${mostStuck.width} × ${mostStuck.height} px)` : ''}, the sheet's band letting go first, the bar never`);

// --- 9. The top of the home page: the plate, its visible title -----------------------------------
if (found.has(HOME_PAGE)) {
  const html = readFileSync(join(distDir, HOME_PAGE), 'utf8');
  errors.push(...homePlateProblems(html, `dist/${HOME_PAGE}`, { name: site.name }));
  errors.push(...homeTitleShownProblems(html, cssOf(html, HOME_PAGE), `dist/${HOME_PAGE}`));
}
// --- 9b. Under it, the exhibit: the certificate on its clipboard, its registration slip, in each language (ticket #84) --
if (found.has(HOME_PAGE)) {
  const html = readFileSync(join(distDir, HOME_PAGE), 'utf8');
  errors.push(...problemsInEachLanguage(html, (page, lang) => homeExhibitProblems(page, `dist/${HOME_PAGE}`, homeWant(siteLangOf(lang)))));
  errors.push(...certificateStyleProblems(cssOf(html, HOME_PAGE), `dist/${HOME_PAGE}`));
  errors.push(...clipboardStyleProblems(cssOf(html, HOME_PAGE), `dist/${HOME_PAGE}`));
  const sizes = html.match(/<img\b[^>]*\sdata-home-certificate(?=[\s>=])[^>]*>/)?.[0].match(/\ssizes="([^"]*)"/)?.[1];
  errors.push(...exhibitStyleProblems(cssOf(html, HOME_PAGE), `dist/${HOME_PAGE}`, { sizes }));
  // --- 9c. The slip on perforated paper, square and straight; the catalog two tiles wide, its sections in it --
  errors.push(...registrySlipProblems(html, cssOf(html, HOME_PAGE), `dist/${HOME_PAGE}`, stripPieces));
  errors.push(...catalogLayoutProblems(html, cssOf(html, HOME_PAGE), `dist/${HOME_PAGE}`));
  errors.push(...posterSizesProblems(html, cssOf(html, HOME_PAGE), `dist/${HOME_PAGE}`));
  // --- 9d. A tile of the catalog under the pointer: its frame, its name underlined (ticket #207) --
  errors.push(...tileHoverProblems(html, cssOf(html, HOME_PAGE), `dist/${HOME_PAGE}`));
}
console.log('Home page: its title, the plate; its exhibit — the certificate whole, bare under its clip, the larger part, its enlarged view, its registration slip headed by the Bureau, one line of title at every width, with the pitch and the link to the organisation, in each language, on perforated paper, square and straight —; its catalog two tiles wide, centred, a section of one product in one case, one of several across; its posters announced at their tile\'s width at every window — checked');

// --- 10. The charte rév. C, § 10, read without a browser: COL-01 (palette), TYPO-01 (fonts) -------
const charte = (css, where) => [...colourProblems(css, where), ...darkThemeProblems(css, where), ...fontProblems(css, where)];
for (const f of sheets) errors.push(...charte(readFileSync(f.abs, 'utf8'), `dist/${f.rel}`));
const tokensOnce = oncePerCss(tokenProblems);
for (const f of pages) {
  const html = readFileSync(f.abs, 'utf8');
  errors.push(...charte(inlineStyles(html), `dist/${f.rel} (inline)`));
  errors.push(...tokensOnce(cssOf(html, f.rel), `dist/${f.rel}`));
  errors.push(...darkSchemePageProblems(html, `dist/${f.rel}`));
  errors.push(...fontRequestProblems(html, f.rel, styleSite));
}
console.log(`Charte: the 12 tokens, no dark theme, no colour outside the palette and its exceptions, the three families, their widths and weights, loaded by each page — ${sheets.length} stylesheet(s), ${pages.length} page(s)`);

// --- 10a. The fonts, the site's own: nothing from another host, every file of theirs in dist/ -------
const bytes = (path) => {
  const abs = join(distDir, path);
  return existsSync(abs) && statSync(abs).isFile() ? readFileSync(abs) : null;
};
const fontStyles = [...stylesheets].map(([rel, css]) => ({ rel, css }));
for (const { rel, css } of fontStyles) errors.push(...cssHostProblems(css, rel, siteHost));
for (const f of pages) {
  const html = readFileSync(f.abs, 'utf8');
  errors.push(...hostProblems(html, f.rel, siteHost));
  fontStyles.push({ rel: f.rel, css: inlineStyles(html) });
}
for (const { rel, css } of fontStyles) errors.push(...fontFileProblems(css, rel, { host: siteHost, bytes }));
const fontRules = fontStyles.reduce((n, { css }) => n + fontFaces(css).length, 0);
const fontPaths = new Set(fontStyles.flatMap(({ rel, css }) => fontFiles(css, rel, siteHost).map(({ path }) => path)));
console.log(`Fonts: ${fontRules} @font-face rule(s), ${fontPaths.size} file(s) of dist/; no stylesheet, no font and no connection of another host in ${stylesheets.size} stylesheet(s) and ${pages.length} page(s)`);

// --- 10b. The charte rév. C, § 10, read without a browser: A11Y-01 and A11Y-02 (the linbench audit) --
let stamped = 0;
let specimens = 0;
let pilled = 0;
// The band's brown body at its lightest: the centre of its 9 parts (ticket #115), cut as the page's CSS cuts it.
let bandBody = null;
const ringsOnce = oncePerCss((css, where) => [...focusRingProblems(css, where), ...(shellGround ? brownRingProblems(css, { ...shellGround, name: SHELL_GROUND_NAME }, where) : [])]);
const bandRingOnce = oncePerCss((css, where) => {
  const slice = bandSliceOf(css);
  const body = bandImage && slice ? bandBodyLightest(bandImage, slice) : null;
  if (!body) return [`${where}: the body of the band of a block (dist${BLOCK_TEXTURES.band}, inside its border-image-slice ${JSON.stringify(slice)}) was not read: the ring of the repository link on it cannot be measured`];
  bandBody = body;
  return bandRingProblems(css, body, where);
});
const fileOnce = oncePerCss((css, where) => [
  ...fileTabClipProblems(css, where),
  ...fileBandGroundProblems(css, where),
  ...fileTabJoinProblems(css, where),
  ...filePileProblems(css, where),
  ...fileFolderProblems(css, where),
  ...fileFolderEdgeProblems(css, where),
]);
const pillsOnce = oncePerCss((css, where) => pillContrastProblems(css, { r: brownGround[0], g: brownGround[1], b: brownGround[2] }, where));
for (const f of pages) {
  const html = readFileSync(f.abs, 'utf8');
  const css = cssOf(html, f.rel);
  errors.push(...ringsOnce(css, `dist/${f.rel}`));
  errors.push(...stampLineProblems(html, css, `dist/${f.rel}`));
  if (shellGround) errors.push(...footerContrastProblems(html, css, { ...shellGround, name: SHELL_GROUND_NAME }, `dist/${f.rel}`));
  if (shellGround) errors.push(...shellWordsContrastProblems(html, css, { ...shellGround, name: SHELL_GROUND_NAME }, `dist/${f.rel}`, { bureau: f.rel === HOME_PAGE }));
  if (brownGround) errors.push(...langChoiceContrastProblems(html, css, { r: brownGround[0], g: brownGround[1], b: brownGround[2] }, `dist/${f.rel}`));
  if (f.rel === HOME_PAGE) continue;
  errors.push(...bandRingOnce(css, `dist/${f.rel}`));
  errors.push(...fileOnce(css, `dist/${f.rel}`));
  errors.push(...problemsInEachLanguage(html, (page) => stampContrastProblems(page, css, `dist/${f.rel}`)));
  errors.push(...problemsInEachLanguage(html, (page) => tableProblems(page, `dist/${f.rel}`)));
  if (/\bdata-stamp\b/.test(html)) stamped++;
  if (/\bdata-specimen\b/.test(html)) specimens++;
  if (/\bdata-file-status\b/.test(html)) {
    pilled++;
    if (brownGround) errors.push(...pillsOnce(css, `dist/${f.rel}`));
  }
}
if (!brownGround) errors.push('the rusty tile (dist/texture/brun-rouille.webp) was not read: the rings on the brown cannot be measured');
if (brownGround && !shellGround) errors.push(`the grain of the shell's brown (SHELL_MATTER of scripts/lib/check-shell.mjs) cannot be read: the shell's texts and rings cannot be measured on its brown as rendered`);
const creamOn = (ground) => contrast(parseColour(PALETTE.cream), ground).toFixed(2);
console.log(`Accessibility: the focus ring orange edged with ink on ${pages.length} page(s), every text of the header, of the footer and of the Bureau at 4.5:1 in every state on ${pages.length} page(s), the footer's texts and the rings on the shell's brown as rendered at its lightest ${shellGround ? `${hexOf(shellGround)} (the grain at ${SHELL_MATTER.grain.opacity}: cream ${creamOn(shellGround)}:1; at the setting's ${SHELL_MATTER.grain.set}, ${hexOf(setGround)}: cream ${creamOn(setGround)}:1)` : '?'}, the button's texts and the pills on the rusty tile's lightest pixel ${brownGround ? `#${brownGround.map((c) => c.toString(16).padStart(2, '0')).join('')}` : '?'}; the ring of the repository link on the band of a block cream on its ink edge (the band's body at its lightest ${bandBody ? `${hexOf(bandBody)}: cream ${creamOn(bandBody)}:1` : '?'}); the filing tabs never clipped, their band opaque on the paper's texture and every tab on the manila under a texture, the open tab one with the folder in front, the folders behind in a staircase and each closed tab one with its folder, the loose sheet in its manila folder and its band stuck opaque over its body, every table with its header cells, the « File status » table named, on ${pages.length - 1} product page(s); the « MEASURED » stamp at 4.5:1 on ${stamped}, the « SPECIMEN » stamp on ${specimens}; the pills of the file status at 4.5:1 on ${pilled}`);

// --- 10c. The languages: every page in each language of the site, the mechanism, no French without JavaScript --
let multilingual = 0;
for (const f of pages) {
  const html = readFileSync(f.abs, 'utf8');
  if (pageLanguages(html).length > 1) multilingual++;
  errors.push(...langPageProblems(html, `dist/${f.rel}`));
  errors.push(...noScriptProblems(html, `dist/${f.rel}`));
}
console.log(`Languages: ${multilingual} of ${pages.length} page(s) in two languages or more, each language of the site among them, the mechanism in the head after the <title>, the button and the groups; without JavaScript, English on every page (no version of a group but its English one shown, every attribute in English, <html lang="en">)`);

// --- 11. The social cards: each page's in dist/, the plate's on the home page; no panel anywhere ----
// And every image a page shows — each `src` and each candidate of a `srcset` of an <img> or a
// <source> of the site — a file of dist/: a product without a poster shows none, never a broken one.
const siteUrl = new URL(`/${SITE_CARD}`, 'https://x.invalid');
let shown = 0;
for (const f of pages) {
  const html = readFileSync(f.abs, 'utf8');
  for (const url of imageUrlsOf(html)) {
    const at = new URL(url, siteUrl);
    if (at.protocol === 'data:' || (at.host !== siteUrl.host && at.host !== siteHost)) continue;
    shown++;
    const path = decodeURIComponent(at.pathname).replace(/^\/+/, '');
    if (!existsSync(join(distDir, path)) || !statSync(join(distDir, path)).isFile()) errors.push(`dist/${f.rel}: its image ${url} is not a file of dist/`);
  }
  const og = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/i)?.[1];
  if (!og) {
    errors.push(`dist/${f.rel}: no og:image`);
    continue;
  }
  const path = decodeURIComponent(new URL(og, siteUrl).pathname).replace(/^\/+/, '');
  if (!existsSync(join(distDir, path))) errors.push(`dist/${f.rel}: its og:image ${og} is not a file of dist/`);
  if (f.rel === HOME_PAGE && path !== SITE_CARD) errors.push(`dist/${f.rel}: its og:image is ${og}, expected the site's card /${SITE_CARD} (the plate on the rusty brown)`);
  if (f.rel !== HOME_PAGE && path === SITE_CARD) errors.push(`dist/${f.rel}: its og:image is the site's card, expected its product's poster card`);
}
if (!existsSync(join(distDir, SITE_CARD))) errors.push(`missing file: dist/${SITE_CARD}, the site's social card`);
if (existsSync(join(distDir, RETIRED_PANEL))) errors.push(`dist/${RETIRED_PANEL} is served: the « Low-Tech & DIY » panel is retired`);
console.log(`Social cards: ${pages.length} page(s), the plate's card on the home page; the retired panel not served; ${shown} image(s) of the site shown by the pages, each a file of dist/`);

// --- Verdict ---------------------------------------------------------------------------------------
if (errors.length) {
  console.error(`\nFAIL: ${errors.length} problem(s)`);
  for (const e of errors) console.error(`  - ${e}`);
  // Not process.exit(): on a pipe it would drop what is not written yet, past some 64 KB of problems.
  process.exitCode = 1;
} else console.log('\nOK: every image ≤ 600 KB, one page per product + home page, the shared not-found page and no other HTML file but the benches, every stable README URL in place, every ESP manifest and its files in place, every bench in place, every manual image in place, every product page as the catalog says, every repository link in the reference of each block, every style straight and still but for the chosen exceptions, every page in its shell, the plate as the home page\'s title, the charte\'s palette and fonts, every social card in place.');
