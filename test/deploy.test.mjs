// The deployment workflow, .github/workflows/deploy.yml, which only GitHub runs: read here as YAML.
// Every job is reserved to the organisation's repository, the owner its condition names is the `org`
// of zurp-o-matic.yml, and its Node is the one of .node-version, the file the CI reads.
//
// Run with `npm test`; nothing here needs a build.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';

import { ROOT } from './support/altered-dist.mjs';

const WORKFLOW = readFileSync(join(ROOT, '.github', 'workflows', 'deploy.yml'), 'utf8');
const { org: ORG } = yaml.load(readFileSync(join(ROOT, 'zurp-o-matic.yml'), 'utf8'));

/**
 * What lets a job of the workflow run under another owner than `org`. The condition is compared whole:
 * one more term (`|| …`, `always() || …`) could open the job again.
 */
function ownerProblems(source, org) {
  const jobs = Object.entries(yaml.load(source).jobs ?? {});
  if (jobs.length === 0) return ['the workflow has no job'];
  const expected = `github.repository_owner == '${org}'`;
  return jobs
    .filter(([, job]) => job.if !== expected)
    .map(([id, job]) => `job ${id}: its condition is ${JSON.stringify(job.if)}, expected ${expected}`);
}

/**
 * What makes the workflow's Node another one than the CI's: a setup-node step that does not read
 * .node-version, or a version of Node written anywhere in the file, comments included.
 */
function nodeProblems(source) {
  const steps = Object.values(yaml.load(source).jobs ?? {}).flatMap((job) => job.steps ?? []);
  const setups = steps.filter((step) => step.uses?.startsWith('actions/setup-node@'));
  const problems = setups.length === 0 ? ['no step sets Node up'] : [];
  for (const { with: inputs = {} } of setups) {
    if (inputs['node-version-file'] !== '.node-version') problems.push('a setup-node step does not read .node-version');
    if ('node-version' in inputs) problems.push('a setup-node step has a node-version');
  }
  source.split('\n').forEach((line, i) => {
    // The version of the action is not one of Node.
    const read = line.replace(/actions\/setup-node@\S+/g, '');
    if (/\bnode(?:js|\.js)?(?:[-_ ]?version)?["']?\s*[:=@-]?\s*["'[]*v?\d/i.test(read)) {
      problems.push(`line ${i + 1}: a version of Node is written: ${line.trim()}`);
    }
  });
  return problems;
}

/** The workflow with one passage replaced; the passage must be there. */
function altered(from, to) {
  assert.ok(WORKFLOW.includes(from), `the workflow no longer has: ${from}`);
  return WORKFLOW.replace(from, () => to);
}

test('1. every job of the workflow is reserved to the repository of the organisation of zurp-o-matic.yml', () => {
  assert.deepEqual(ownerProblems(WORKFLOW, ORG), []);
});

test('2. a job without the condition, one added included, or with another one, is refused', () => {
  const condition = `    if: github.repository_owner == '${ORG}'\n`;
  for (const id of Object.keys(yaml.load(WORKFLOW).jobs)) {
    const problems = ownerProblems(altered(`\n  ${id}:\n${condition}`, `\n  ${id}:\n`), ORG);
    assert.equal(problems.length, 1);
    assert.match(problems[0], new RegExp(`^job ${id}: its condition is undefined`));
  }
  const added = `${WORKFLOW}\n  added:\n    runs-on: ubuntu-latest\n    steps:\n      - run: 'true'\n`;
  assert.match(ownerProblems(added, ORG).join('\n'), /^job added: /);
  for (const other of [`always() || github.repository_owner == '${ORG}'`, `github.repository_owner != '${ORG}'`, `vars.OWNER == '${ORG}'`]) {
    assert.match(ownerProblems(altered(condition, `    if: ${other}\n`), ORG).join('\n'), /^job build: /);
  }
  // The organisation renamed in zurp-o-matic.yml alone: every job is refused.
  assert.equal(ownerProblems(WORKFLOW, 'Acme-Tools').length, Object.keys(yaml.load(WORKFLOW).jobs).length);
  assert.deepEqual(ownerProblems('jobs: {}', ORG), ['the workflow has no job']);
});

test('3. the workflow takes its Node from .node-version, and writes no version of Node', () => {
  assert.deepEqual(nodeProblems(WORKFLOW), []);
});

test('4. a version of Node written in the workflow, or Node set up from elsewhere, is refused', () => {
  const input = 'node-version-file: .node-version';
  for (const other of ['node-version: 24', "node-version: '24.x'", 'node-version: >-\n            24', 'node-version-file: package.json', 'cache-dependency-path: package-lock.json']) {
    assert.notDeepEqual(nodeProblems(altered(input, other)), [], other);
  }
  assert.match(nodeProblems(altered(input, `${input}\n          node-version: lts/*`)).join('\n'), /has a node-version/);
  for (const line of ['    container: node:24', '    env: { NODE_VERSION: 24 }', '    # Built with Node 24.', '    strategy: { matrix: { node: [24] } }']) {
    assert.match(nodeProblems(altered('\n  build:\n', `\n  build:\n${line}\n`)).join('\n'), /a version of Node is written/, line);
  }
  assert.match(nodeProblems(altered('uses: actions/setup-node@v5', 'uses: actions/other@v5')).join('\n'), /no step sets Node up/);
});
