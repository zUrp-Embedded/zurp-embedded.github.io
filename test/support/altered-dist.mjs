// scripts/check-dist.mjs on an altered copy of dist/: what the tests that prove a check bites share.
// The script runs as the CI runs it — its own process, every check —, on the copy it is given. A pass
// reads the whole site, so the alterations that do not hide one another go into one copy, read once:
// each is still refused by its own message, looked for in that pass. Two alterations of one element
// (two images for one tile) take a copy each. That dist/ passes as it is, and every line the script
// prints, is test/check-dist.test.mjs's.

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DIST = join(ROOT, 'dist');

/** scripts/check-dist.mjs, with these arguments: its exit status, what it prints. */
export function checkDist(...args) {
  return new Promise((done, failed) => {
    const child = spawn(process.execPath, [join(ROOT, 'scripts', 'check-dist.mjs'), ...args], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
    const out = { stdout: '', stderr: '' };
    for (const name of ['stdout', 'stderr']) child[name].setEncoding('utf8').on('data', (text) => (out[name] += text));
    child.on('error', failed);
    child.on('close', (status) => done({ status, ...out }));
  });
}

/** The files of a copy of dist/, as an alteration changes them. */
class Copy {
  constructor(root) {
    this.root = root;
  }

  path(file) {
    return join(this.root, file);
  }

  /** `file` rewritten by `change(text)`, which must change it. */
  edit(file, change) {
    const text = readFileSync(this.path(file), 'utf8');
    const changed = change(text);
    assert.notEqual(changed, text, `dist/${file}: the alteration finds what it changes`);
    writeFileSync(this.path(file), changed);
  }

  /** The files holding the site's CSS: its stylesheets, then the pages' own <style>. */
  styled() {
    const sheets = readdirSync(this.path('_astro')).filter((f) => f.endsWith('.css')).map((f) => join('_astro', f));
    const pages = ['index.html', ...readdirSync(this.root).map((dir) => join(dir, 'index.html'))].filter((f) => existsSync(this.path(f)));
    return [...sheets, ...pages];
  }

  /** The first file of the site's CSS that `pattern` matches, rewritten by `change`. */
  editCss(pattern, change) {
    const file = this.styled().find((f) => pattern.test(readFileSync(this.path(f), 'utf8')));
    assert.ok(file, `${pattern} found in the built CSS`);
    this.edit(file, change);
  }
}

/**
 * One copy of dist/ with every alteration made, in order, read once by scripts/check-dist.mjs: it
 * exits 1, and says of each alteration every message of its `said`.
 * @param {Array<{ what: string, alter: (copy: Copy) => void | Promise<void>, said: Array<string | RegExp> }>} alterations
 */
export async function assertRefused(alterations) {
  const root = mkdtempSync(join(tmpdir(), 'zurp-dist-'));
  try {
    cpSync(DIST, root, { recursive: true });
    const copy = new Copy(root);
    for (const { alter } of alterations) await alter(copy);
    const { status, stdout, stderr } = await checkDist(root);
    assert.equal(status, 1, `${alterations.map((a) => a.what).join('; ')}: refused\n${stdout}${stderr}`);
    for (const { what, said } of alterations) {
      assert.ok(said.length, `${what}: a message is expected`);
      for (const message of said) assert.ok(typeof message === 'string' ? stderr.includes(message) : message.test(stderr), `${what}: expected ${message}\n${stderr}`);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
