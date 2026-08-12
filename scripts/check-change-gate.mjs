#!/usr/bin/env node
/**
 * PR gate for the spec-driven workflow. Enforces, for pull requests:
 *
 *   1. Spec-required: if the PR changes app/service *behavior* (files under
 *      apps/** or services/** that are not tests), it must reference an active
 *      change under openspec/changes/<id>/ — unless it carries a 'chore' or
 *      'docs' label.
 *   2. Tasks complete: every checkbox in that change's tasks.md — acceptance
 *      criteria, implementation tasks, and the definition of done — must be
 *      checked ("- [x]") before merge. This mirrors archive-changes.mjs's
 *      isComplete(): the archive-on-merge automation skips a change while any box
 *      is unchecked, so a partially-checked tasks.md would otherwise merge and
 *      then silently fail to fold into current truth.
 *
 * Inputs come from the environment so the workflow stays thin:
 *   CHANGED_FILES  newline-separated list of changed paths
 *   CHANGE_REF     free text searched for "Change: <id>" (PR body + branch)
 *   PR_LABELS      comma-separated PR labels
 *
 * See docs/agentic-workflow.md and .github/workflows/spec-check.yml.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const changed = (process.env.CHANGED_FILES ?? '')
  .split('\n')
  .map((s) => s.trim())
  .filter(Boolean);
const changeRef = process.env.CHANGE_REF ?? '';
const labels = (process.env.PR_LABELS ?? '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

const isBehaviorChange = (p) =>
  (p.startsWith('apps/') || p.startsWith('services/')) &&
  !/(_test\.go|\.test\.(t|j)sx?|\.spec\.(t|j)sx?)$/.test(p);

const touchesBehavior = changed.some(isBehaviorChange);
const exempt = labels.includes('chore') || labels.includes('docs');

if (!touchesBehavior) {
  console.log('✓ change gate: no app/service behavior changed — spec not required.');
  process.exit(0);
}
if (exempt) {
  console.log("✓ change gate: exempt via 'chore'/'docs' label.");
  process.exit(0);
}

// Resolve the referenced change id.
function activeChangeIds() {
  const dir = join(ROOT, 'openspec', 'changes');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(
    (n) => !['templates', 'archive'].includes(n) && statSync(join(dir, n)).isDirectory(),
  );
}

const ids = activeChangeIds();
const explicit = changeRef.match(/Change:\s*([a-z0-9][a-z0-9-]*)/i)?.[1];
const referenced =
  (explicit && ids.includes(explicit) && explicit) ||
  ids.find((id) => changeRef.toLowerCase().includes(id.toLowerCase()));

if (!referenced) {
  console.error('✖ change gate: this PR changes app/service behavior but references no active');
  console.error('  change. Create one with /spec, or reference it as "Change: <id>" in the PR');
  console.error(
    `  body, or add a 'chore'/'docs' label. Active changes: ${ids.join(', ') || '(none)'}`,
  );
  process.exit(1);
}

// All AC checkboxes in tasks.md must be checked.
const tasksPath = join(ROOT, 'openspec', 'changes', referenced, 'tasks.md');
if (!existsSync(tasksPath)) {
  console.error(`✖ change gate: change "${referenced}" has no tasks.md.`);
  process.exit(1);
}
const tasks = readFileSync(tasksPath, 'utf8');
// Match archive-changes.mjs's isComplete(): ANY unchecked box (not just AC lines)
// leaves the change un-archivable, so any unchecked box blocks merge.
const unchecked = (tasks.match(/^- \[ \].*$/gim) ?? []).map((l) => l.trim());

if (unchecked.length > 0) {
  console.error(`✖ change gate: change "${referenced}" has unchecked tasks:\n`);
  for (const l of unchecked) console.error(`  ${l}`);
  console.error('\nEvery checkbox in tasks.md — acceptance criteria, implementation tasks,');
  console.error('and the definition of done — must be checked ("- [x]") before merge. The');
  console.error('archive-on-merge automation skips a change while any box is unchecked, so an');
  console.error('incomplete tasks.md would merge and then silently fail to archive.');
  process.exit(1);
}

console.log(`✓ change gate: PR references active change "${referenced}" with every task checked.`);
