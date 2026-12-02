// The stamp of a build, on the right side of every page's footer (src/components/v2/Footer.astro): the
// engine that stamps and files the catalog, zurp-o-matic, with the date of the build and the commit
// built. scripts/check-dist.mjs reads the same commit by the same function, so that the guard of the
// footer (scripts/lib/check-shell.mjs) expects what the build wrote.
//
// THE COMMIT BUILT: on GitHub Actions, `GITHUB_SHA`, the public commit the workflow runs on (the CI of
// the forge sets it too); elsewhere, the commit the repository is at (`git rev-parse HEAD`). Either is
// taken only when it reads as a full commit id (40 hex digits, or 64); when neither does, the stamp
// has no rev — never a value made up. It is shown short, its first 7 digits, as git shows it.
// THE DATE: the day of the build, in UTC (YYYY-MM-DD), read once per build, the same on every page.
//
// No import but node's: scripts/check-dist.mjs reads it, and the tests run it without the site's
// dependencies.
import { execFileSync } from 'node:child_process';

/** The slug of the engine's own page in the catalog: the stamp links to it when the catalog has it. */
export const ENGINE_SLUG = 'zurp-o-matic';

/** A full commit id: SHA-1 (40 hex digits) or SHA-256 (64). */
const COMMIT = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;

/** The digits of a commit the stamp shows. */
export const SHORT = 7;

/** `git rev-parse HEAD` in `cwd`, or null when git or the repository is not there. */
function gitHead(cwd) {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10_000 });
  } catch {
    return null;
  }
}

/**
 * The commit built, full, or null (THE COMMIT BUILT, above).
 * @param {{ env?: Record<string, string | undefined>, cwd?: string, git?: (cwd: string) => string | null }} [from]
 *   where to read it: the environment (`GITHUB_SHA`), and the repository at `cwd` by `git`
 * @returns {string | null}
 */
export function builtCommit({ env = process.env, cwd = process.cwd(), git = gitHead } = {}) {
  const fromEnv = (env.GITHUB_SHA ?? '').trim().toLowerCase();
  if (COMMIT.test(fromEnv)) return fromEnv;
  const head = (git(cwd) ?? '').trim().toLowerCase();
  return COMMIT.test(head) ? head : null;
}

/** The rev the stamp shows: the commit's first SHORT digits, or null without a commit. */
export const shortRev = (commit) => (commit ? commit.slice(0, SHORT) : null);

/** The day of `now` in UTC, YYYY-MM-DD. */
export const buildDate = (now = new Date()) => now.toISOString().slice(0, 10);

let stamp = null;

/**
 * The stamp of this build — { date, rev } —, read once and the same on every page.
 * @returns {{ date: string, rev: string | null }}
 */
export function buildStamp() {
  stamp ??= { date: buildDate(), rev: shortRev(builtCommit()) };
  return stamp;
}
