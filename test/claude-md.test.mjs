// CLAUDE.md stays short: every agent that works on the site is given it whole. Run with `npm test`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MAX_BYTES = 15_000;

test(`1. CLAUDE.md weighs ${MAX_BYTES} bytes at most`, () => {
  const { size } = statSync(fileURLToPath(new URL('../CLAUDE.md', import.meta.url)));
  assert.ok(size <= MAX_BYTES, `CLAUDE.md weighs ${size} bytes, ${MAX_BYTES} at most: put the detail in the code, as a comment where it applies, or at the head of the check that holds it (scripts/lib/), and keep CLAUDE.md to the stack, the map, the commands, the conventions and the gotchas`);
});
