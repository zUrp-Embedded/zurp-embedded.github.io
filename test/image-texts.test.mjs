// The texts the site bakes into its images are set in the fonts of src/assets/fonts/ (ticket #152): the
// site's social card (src/lib/site-card.mjs), the products' (src/lib/social-card.ts), the signature of
// the READMEs (src/lib/signature-image.mjs), the drawn provisional posters
// (src/lib/placeholder-posters.mjs). Pango never fails on a font name it misreads: where fontconfig has
// a family to offer it takes that one, and only a machine without fonts falls back to the right file.
// So each text is measured on the image the site's code makes (test/support/image-texts.mjs) and
// compared to the advances written in its font's file, on this machine and under fontconfig
// configurations that name a default family. Test 2 plays the same check on wrong font names. Run with
// `npm test`; no test here reads dist/.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { FONTS, LETTERS, ROOT, TEXTS, wantedWidth } from './support/image-texts.mjs';

/**
 * How far a rendered width may be from the font's advances. Pango rounds each advance to whole pixels
 * and the visible pixels stop short by the outer side bearings: 4.3 % at most on these texts. A text
 * set in another font of src/assets/fonts/ is 15 % off at least in one of the two LETTERS (test 2).
 */
const TOLERANCE = 0.05;

/** The families fontconfig is given as its default, and the file of each. */
const DEFAULTS = { 'DejaVu Sans Mono': 'DejaVuSansMono.ttf', 'Black Ops One': 'BlackOpsOne-Regular.ttf' };

/** The texts whose width is not their font's, in one letter or the other. */
const refused = (widths) =>
  Object.keys(TEXTS).filter((name) => LETTERS.some((letter) => Math.abs(widths[letter][name] / wantedWidth(TEXTS[name], letter) - 1) > TOLERANCE));

const table = (widths) =>
  Object.keys(TEXTS)
    .map((name) => `${name}: ${LETTERS.map((letter) => `${letter} ${widths[letter][name]} px for ${wantedWidth(TEXTS[name], letter).toFixed(1)}`).join(', ')}`)
    .join('\n');

/** Every width the modules of `lib` give: on this machine, and with each family of DEFAULTS the only one installed. */
async function widthsOf(lib, dir) {
  const measure = async (env) => JSON.parse((await promisify(execFile)(process.execPath, [join(ROOT, 'test', 'support', 'image-texts.mjs'), lib], { cwd: ROOT, env: { ...process.env, ...env } })).stdout);
  const under = Object.entries(DEFAULTS).map(async ([family, file]) => {
    const fonts = mkdtempSync(join(dir, 'fonts-'));
    copyFileSync(join(FONTS, file), join(fonts, file));
    const conf = join(fonts, 'fonts.conf');
    writeFileSync(conf, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${fonts}</dir><cachedir>${fonts}</cachedir><match target="pattern"><edit name="family" mode="append" binding="same"><string>${family}</string></edit></match></fontconfig>`);
    return [family, await measure({ FONTCONFIG_FILE: conf })];
  });
  const [here, ...others] = await Promise.all([measure({}), ...under]);
  return { here, others: Object.fromEntries(others) };
}

/** `run` with a folder of its own, removed after. */
async function inFolder(run) {
  const dir = mkdtempSync(join(tmpdir(), 'zurp-image-texts-'));
  try {
    return await run(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('1. every text of the four kinds of images is as wide as the advances of its font\'s file, letter spacing included: on this machine, and on one whose fontconfig names another family by default', async (t) => {
  const { here, others } = await inFolder((dir) => widthsOf(join(ROOT, 'src', 'lib'), dir));
  t.diagnostic(`on this machine:\n${table(here)}`);
  for (const [name, widths] of Object.entries({ 'on this machine': here, ...others })) {
    assert.deepEqual(refused(widths), [], `${name}:\n${table(widths)}`);
  }
});

/** The font names of src/lib, each with a wrong one: its last words read as a style, or a family no machine has. */
const WRONG_NAMES = {
  'site-card.mjs': [["'Archivo Expanded ExtraBold,'", "'Archivo Expanded ExtraBold'"]],
  'social-card.ts': [["'Black Ops One'", "'Black Ops Absent'"]],
  'signature-image.mjs': [["'Black Ops One'", "'Black Ops Absent'"]],
  'placeholder-posters.mjs': [
    ["'Black Ops One'", "'Black Ops Absent'"],
    ["'DejaVu Sans Mono'", "'DejaVu Absent'"],
  ],
};

test('2. the check of test 1 refuses a text set in another font: the same code with a wrong font name — the comma after « Archivo Expanded ExtraBold » gone, a family no machine has —, every text refused under each default family that is not its own font', async (t) => {
  const { here, others } = await inFolder((dir) => {
    // The site's code, its font names aside: src/lib copied, what it imports linked beside it.
    const lib = join(dir, 'src', 'lib');
    mkdirSync(join(dir, 'src'));
    cpSync(join(ROOT, 'src', 'lib'), lib, { recursive: true });
    for (const name of ['node_modules', 'zurp-o-matic']) symlinkSync(join(ROOT, name), join(dir, name));
    for (const [file, names] of Object.entries(WRONG_NAMES)) {
      let code = readFileSync(join(lib, file), 'utf8');
      for (const [right, wrong] of names) {
        assert.equal(code.split(right).length, 2, `${file} names ${right} once`);
        code = code.replace(right, wrong);
      }
      writeFileSync(join(lib, file), code);
    }
    return widthsOf(lib, dir);
  });
  // What this machine makes of the wrong names depends on its own fonts: said, not judged.
  t.diagnostic(`on this machine, ${refused(here).length} of ${Object.keys(TEXTS).length} refused:\n${table(here)}`);
  for (const [family, file] of Object.entries(DEFAULTS)) {
    t.diagnostic(`${family} by default:\n${table(others[family])}`);
    const elsewhere = Object.keys(TEXTS).filter((name) => TEXTS[name].font !== file);
    assert.deepEqual(refused(others[family]), elsewhere, `${family} by default:\n${table(others[family])}`);
  }
});
